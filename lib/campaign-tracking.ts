import { createHash, randomUUID } from 'node:crypto'
import type { Prisma } from '@prisma/client'
import { prisma } from './prisma'
import { getEmailProviderName, type EmailSendOptions, type Resend } from './email-client'
import { campaignHtml, readEvent } from './campaign-events'

const digest = (email: string) => createHash('sha256').update(email.trim().toLowerCase()).digest('hex')

export async function stopCampaigns(email: string, reason = 'Unsubscribed', db: Prisma.TransactionClient = prisma) {
  await db.$executeRaw`INSERT INTO "HelfiCampaignStop" (address, reason) VALUES (${digest(email)}, ${reason})
    ON CONFLICT (address) DO NOTHING`
}

export async function stopped(address: string) {
  const email = address.trim().toLowerCase()
  const [result] = await prisma.$queryRaw<{ stop: boolean }[]>`
    SELECT EXISTS (SELECT 1 FROM "HelfiCampaignStop" WHERE address = ${digest(email)})
      OR EXISTS (SELECT 1 FROM "Waitlist" WHERE lower(email) = ${email} AND unsubscribed)
      OR EXISTS (SELECT 1 FROM "PartnerOutreachContact" WHERE lower(email) = ${email} AND unsubscribed)
      OR EXISTS (SELECT 1 FROM "PractitionerOutreachContact" WHERE lower(email) = ${email} AND unsubscribed) AS stop`
  return result.stop
}

export class CampaignStopped extends Error {
  constructor(message: string) {
    super(message)
    Object.setPrototypeOf(this, CampaignStopped.prototype)
  }
}

export async function startCampaign(address: string, subject: string, campaign: string) {
  const email = address.trim().toLowerCase()
  if (!/^[^\s<>,;@]+@[^\s<>,;@]+$/.test(email)) throw new Error('Expected one recipient')
  if (await stopped(email)) throw new CampaignStopped('Skipped by email preferences')
  const id = randomUUID()
  await prisma.$executeRaw`
    INSERT INTO "HelfiCampaignMessage" (id, "userId", recipient, subject, campaign)
    VALUES (${id}::uuid, (SELECT id FROM "User" WHERE lower(email) = ${email} LIMIT 1),
      ${email}, ${subject.slice(0, 200)}, ${campaign})`
  return id
}

export async function recordResult(id: string, receipt: string | null, failed: boolean) {
  await prisma.$executeRaw`UPDATE "HelfiCampaignMessage" SET receipt = ${receipt}, failed = ${failed}
    WHERE id = ${id}::uuid AND receipt IS NULL`
}

// Campaigns are always sent individually. All transactional mail keeps the ordinary client.
export async function sendCampaign(client: Resend, campaign: string, options: EmailSendOptions & { to: string }) {
  if (options.cc || options.bcc) throw new Error('Expected one recipient')
  const id = await startCampaign(options.to, options.subject, campaign)
  const ses = getEmailProviderName() === 'aws-ses'
  try {
    const response = await client.emails.send(ses ? {
      ...options, campaignId: id, html: options.html && campaignHtml(options.html),
    } : options)
    if (response.error || !response.data?.id) throw new Error('Email was not accepted')
    // Never turn a successful send into a resend prompt if the receipt write fails.
    await recordResult(id, response.data.id, false).catch(() => console.error('Campaign receipt pending'))
    return response
  } catch (error) {
    await recordResult(id, null, true)
    throw new Error('Email send could not be confirmed')
  }
}

export async function saveEvent(notification: string, raw: unknown) {
  const e = readEvent(raw)
  if (!e) return
  await prisma.$transaction(async tx => {
    // A signed event can arrive before the send response. Bind the receipt once.
    const matched = await tx.$executeRaw`
      UPDATE "HelfiCampaignMessage" SET receipt = ${e.receipt}, failed = false
      WHERE id = ${e.attempt}::uuid AND recipient = ${e.recipient} AND (receipt IS NULL OR receipt = ${e.receipt})`
    if (!matched) return
    const added = await tx.$executeRaw`
      INSERT INTO "HelfiCampaignEvent" (id, message, kind, at, label)
      VALUES (${notification}, ${e.attempt}::uuid, ${e.kind}, ${e.at}, ${e.label})
      ON CONFLICT (id) DO NOTHING`
    if (added && e.stop) await stopCampaigns(e.recipient, e.kind, tx)
  })
}
