import { prisma } from './prisma'
import { addressKey, enqueue, live, type Item } from './studio'
import { Resend } from './email-client'
import { sendCampaign } from './campaign-tracking'
import { audience, type Person } from './campaign-audience'
import { compose } from './studio-content'

type Job = { item: string; round: number; address: string; member: string | null }
export function allowedResend(kinds: string[]) {
  return (
    kinds.includes('Delivered') &&
    !kinds.some((k) =>
      ['Opened', 'Clicked', 'Bounced', 'Rejected', 'Complaint', 'Unsubscribed', 'Failed'].includes(k),
    )
  )
}

async function processJob(item: Item, job: Job, person: Person | undefined, now: Date) {
  const { id, data } = item
  const { round, address } = job
  if (!live()) return
  // Conditional claim happens BEFORE any provider call. A timeout requires inspection, never an automatic retry.
  const claimed = await prisma.$executeRaw`UPDATE "HelfiStudioJob" j SET state='Sending',claimed=now()
  WHERE j.item=${id} AND j.address=${address} AND j.round=${round} AND state='Queued' AND due<=${now}
  AND EXISTS(SELECT 1 FROM "HelfiStudio" WHERE id=${id} AND state='Active' AND revision=${item.revision})`
  if (!claimed) return
  const setState = (state: string) =>
    prisma.$executeRaw`UPDATE "HelfiStudioJob" SET state=${state} WHERE item=${id} AND address=${address} AND round=${round}`
  try {
    if (!person || person.userId !== job.member || addressKey(person) !== address)
      return await setState('Skipped')
    if (round) {
      const events = await prisma.$queryRaw<{ kind: string }[]>`SELECT kind FROM "HelfiStudioJob" j
     JOIN "HelfiCampaignEvent" e ON e.message=j.message
     WHERE j.item=${id} AND j.address=${address} AND j.round<${round}`
      if (!allowedResend(events.map((e) => e.kind))) return await setState('Skipped')
    }
    const design = data.frozen[item.kind === 'automation' ? person.variant : 'default']
    const email = compose(design, person.firstName, person.email, false)
    const stillOn =
      (await prisma.$queryRaw`SELECT id FROM "HelfiStudio" WHERE id=${id} AND state='Active' AND revision=${item.revision}`) as unknown[]
    if (!stillOn.length || !live()) return await setState('Queued')
    const response = await sendCampaign(new Resend(undefined, true), data.name, {
      from: 'The Helfi Team <support@helfi.ai>',
      replyTo: 'The Helfi Team <support@helfi.ai>',
      to: person.email,
      ...email,
    })
    const receipt = response.data!.id!
    await prisma.$transaction(async (tx) => {
      const linked = await tx.$executeRaw`UPDATE "HelfiStudioJob" j SET state='Sent',message=m.id
    FROM "HelfiCampaignMessage" m WHERE j.item=${id} AND j.address=${address} AND j.round=${round}
    AND m.receipt=${receipt} AND m.recipient=${person.email}`
      if (!linked) throw new Error('Check receipt')
      const next = data.days?.[round]
      if (next) {
        const due = new Date(Date.now() + (next - (data.days[round - 1] || 0)) * 86400000)
        await tx.$executeRaw`INSERT INTO "HelfiStudioJob" (item,address,member,round,due)
     VALUES (${id},${address},${person.userId},${round + 1},${due}) ON CONFLICT DO NOTHING`
      }
    })
  } catch {
    await setState('Review')
  }
}

export async function dispatch(now = new Date()) {
  if (!live()) return { held: true, processed: 0 }
  const items = await prisma.$queryRaw<
    Item[]
  >`SELECT * FROM "HelfiStudio" WHERE state='Active' AND kind IN ('automation','campaign') ORDER BY updated`
  let processed = 0
  for (const item of items) {
    const automation = item.kind === 'automation'
    const people = await audience(automation ? { group: 'week' } : item.data.audience, now)
    if (automation) {
      // Starting the automation never backfills people who had already reached day seven.
      const eligible = people.filter(
        (p) => p.createdAt.getTime() + 7 * 86400000 >= Date.parse(item.data.started),
      )
      if (eligible.length) await enqueue(prisma, item.id, eligible, now)
    }
    const permitted = item.data.mode === 'manual' ? item.data.round || 0 : 2
    const jobs = await prisma.$queryRaw<Job[]>`SELECT item,address,member,round FROM "HelfiStudioJob"
   WHERE item=${item.id} AND state='Queued' AND due<=${now} AND round<=${permitted}
   ORDER BY due,address LIMIT ${10 - processed}`
    const lookup = new Map(people.map((p) => [addressKey(p), p]))
    for (const job of jobs) {
      await processJob(item, job, lookup.get(job.address), now)
      processed++
    }
    if (!automation)
      await prisma.$executeRaw`UPDATE "HelfiStudio" SET state='Complete',updated=now(),revision=revision+1
   WHERE id=${item.id} AND state='Active' AND NOT EXISTS
   (SELECT 1 FROM "HelfiStudioJob" WHERE item=${item.id} AND state IN ('Queued','Sending','Review'))`
    if (processed >= 10) break
  }
  return { held: false, processed }
}
