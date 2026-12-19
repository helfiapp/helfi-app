import { createHash, randomUUID } from 'node:crypto'
import { z } from 'zod'
import type { Prisma } from '@prisma/client'
import { prisma } from './prisma'
import { audience, type Person, type Audience } from './campaign-audience'
import {
  originals,
  title,
  validateDesign,
  plan,
  compose,
  selection,
  variants,
  ReviewError,
  type Design,
} from './studio-content'
import { sendCampaign } from './campaign-tracking'
import { Resend, getEmailProviderName } from './email-client'

type DB = Prisma.TransactionClient
export type Item = {
  id: string
  kind: 'campaign' | 'template' | 'segment' | 'automation'
  state: string
  revision: number
  updated: Date
  data: any
}
export const live = () =>
  process.env.HELFI_CAMPAIGN_DELIVERY === 'enabled' && getEmailProviderName() === 'aws-ses'
export const addressKey = (p: Person) =>
  createHash('sha256')
    .update(JSON.stringify([p.userId, p.email.toLowerCase()]))
    .digest('hex')
const conflict = () => new ReviewError('This item changed. Refresh and check the current version.')
const fingerprint = (input: unknown) =>
  createHash('sha256')
    .update(
      JSON.stringify(input, (_, v) =>
        v && typeof v === 'object' && !Array.isArray(v)
          ? Object.fromEntries(
              Object.keys(v)
                .sort()
                .map((k) => [k, v[k]]),
            )
          : v,
      ),
    )
    .digest('hex')
const groupFor = (row: Item): Audience => (row.kind === 'automation' ? { group: 'week' } : row.data.audience)
const isCampaign = (row: Item) => ['campaign', 'automation'].includes(row.kind)

export async function getItem(id: string, db: DB = prisma) {
  const [item] = await db.$queryRaw<
    Item[]
  >`SELECT id,kind,state,revision,updated,data FROM "HelfiStudio" WHERE id=${id}`
  if (!item) throw new ReviewError('That item is no longer available.')
  return item
}
async function design(id: string) {
  if (Object.prototype.hasOwnProperty.call(originals, id)) return originals[id]
  const row = await getItem(id)
  if (row.kind !== 'template' || row.state === 'Archived')
    throw new ReviewError('Choose an available template.')
  return row.data as Design
}
async function freeze(row: Item) {
  const keys = row.kind === 'automation' ? variants : ['default']
  const result: Record<string, Design> = {}
  for (const key of keys) {
    const item = await design(key === 'default' ? row.data.template : row.data.mapping[key])
    compose(item)
    result[key] = item
  }
  return result
}

async function write(db: DB, item: Item, actor: string, action: string) {
  const { id, kind, state, revision, data } = item
  const body = JSON.stringify(data)
  if (!revision) {
    await db.$executeRaw`INSERT INTO "HelfiStudio" (id,kind,state,data,editor) VALUES (${id},${kind},${state},${body}::jsonb,${actor})`
  } else {
    const n =
      await db.$executeRaw`UPDATE "HelfiStudio" SET revision=revision+1,state=${state},data=${body}::jsonb,updated=now(),editor=${actor}
  WHERE id=${id} AND revision=${revision} AND kind=${kind}`
    if (!n) throw conflict()
  }
  await db.$executeRaw`INSERT INTO "HelfiStudioHistory" (item,revision,action,actor) VALUES (${id},${revision + 1},${action},${actor})`
  return { id, revision: revision + 1 }
}

export async function studioIndex() {
  const items = await prisma.$queryRaw<Item[]>`SELECT id,kind,state,revision,updated,
  CASE WHEN kind='template' THEN (data - 'doc' - 'edits') ||
    jsonb_build_object('edits', jsonb_build_object('heroStill', data->'edits'->'heroStill')) ELSE data - 'frozen' - 'approval' END AS data
  FROM "HelfiStudio" ORDER BY updated DESC`
  const reports = await prisma.$queryRaw`
  SELECT j.item,j.round,count(*)::int AS total,
  COUNT(*) FILTER (WHERE j.state='Queued')::int AS queued,
  COUNT(*) FILTER (WHERE j.state='Skipped')::int AS skipped,
  COUNT(*) FILTER (WHERE j.state IN ('Review','Sending') AND m.receipt IS NULL)::int AS attention,
  COUNT(m.receipt)::int AS accepted,
  COUNT(*) FILTER(WHERE 'Delivered'=ANY(e.kinds))::int AS delivered,
  COUNT(*) FILTER(WHERE 'Opened'=ANY(e.kinds))::int AS opened,
  COUNT(*) FILTER(WHERE 'Clicked'=ANY(e.kinds))::int AS clicked,
  COUNT(*) FILTER(WHERE e.kinds && ARRAY['Complaint','Rejected','Failed','Bounced'])::int AS failed
  FROM "HelfiStudioJob" j LEFT JOIN "HelfiCampaignMessage" m ON m.id=j.message
  LEFT JOIN LATERAL (SELECT array_agg(kind) AS kinds FROM "HelfiCampaignEvent" WHERE message=j.message) e ON true
  GROUP BY j.item,j.round ORDER BY j.round`
  return { items, reports, enabled: live(), originals }
}

async function review(row: Item) {
  const frozen = await freeze(row)
  const people = await audience(groupFor(row))
  const dynamic = row.kind === 'automation'
  const keys = dynamic ? [] : people.map(addressKey).sort()
  // Capture exact content and eligible audience together. Follow-ups opt in to a rolling audience.
  const approval = fingerprint([row.id, row.data.name, frozen, keys])
  return { frozen, people, approval }
}
function summary(people: Person[]) {
  return {
    count: people.length,
    recipients: people.slice(0, 100).map((p) => p.email),
    breakdown: Object.fromEntries(
      variants.map((key) => [key, people.filter((p) => p.variant === key).length]),
    ),
  }
}

// Nothing registers a timer when saving, approving, or previewing a campaign.
// An explicit post-hold activation installs one idempotent five-minute schedule.
async function ensureTimer() {
  const token = process.env.QSTASH_TOKEN,
    secret = process.env.SCHEDULER_SECRET
  if (!live() || !token || !secret) throw new ReviewError('The delivery timer is unavailable.')
  const result = await fetch('https://qstash.upstash.io/v2/schedules/https://helfi.ai/api/cron/campaigns', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(6000),
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
      'Upstash-Forward-Authorization': 'Bearer ' + secret,
      'Upstash-Cron': '*/5 * * * *',
      'Upstash-Schedule-Id': 'helfi-campaign-studio-v1',
      'Upstash-Retries': '0',
    },
    body: '{}',
  })
  if (!result.ok) throw new ReviewError('The delivery timer could not be started. No campaign was activated.')
}

async function sendTest(d: Design, name?: string) {
  if (!live()) throw new ReviewError('Test sending is disabled during the delivery hold.')
  const address = 'info@sonicweb.com.au'
  const message = compose(d, name, address, false)
  await sendCampaign(new Resend(undefined, true), 'Studio test', {
    from: 'The Helfi Team <support@helfi.ai>',
    replyTo: 'The Helfi Team <support@helfi.ai>',
    to: address,
    ...message,
    subject: '[TEST] ' + message.subject,
  })
  return { accepted: true }
}

export async function changeStudio(raw: unknown, actor: string) {
  const b = z
    .object({
      action: z.string(),
      id: z.string().max(64).optional(),
      revision: z.number().int().optional(),
      kind: z.enum(['template', 'campaign', 'segment', 'automation']).optional(),
      data: z.any(),
      approval: z.string().optional(),
      sample: z.string().max(70).optional(),
      variant: z.enum(variants).optional(),
    })
    .parse(raw)
  // No database writes, delivery or real addresses. Validate and compose just like a saved template.
  if (b.action === 'previewDraft') return compose(validateDesign(b.data), b.sample)
  if (b.action === 'audience') return summary(await audience(selection.parse(b.data)))
  if (b.action === 'preview') return compose(await design(z.string().parse(b.id)), b.sample)
  if (b.action === 'testDesign') return sendTest(await design(z.string().parse(b.id)), b.sample)
  if (b.action === 'load') return { design: await design(z.string().parse(b.id)) }
  const item: Item = b.id
    ? await getItem(b.id)
    : {
        id: randomUUID(),
        kind: b.kind || 'template',
        revision: 0,
        state: 'Draft',
        data: {},
        updated: new Date(),
      }
  if (b.action === 'history' && b.id) {
    const history =
      await prisma.$queryRaw`SELECT action,revision,at FROM "HelfiStudioHistory" WHERE item=${item.id} ORDER BY revision DESC LIMIT 40`
    const links =
      await prisma.$queryRaw`SELECT j.round,e.label, count(DISTINCT j.address)::int AS people, count(*)::int AS clicks
    FROM "HelfiStudioJob" j JOIN "HelfiCampaignEvent" e ON j.message=e.message WHERE j.item=${item.id} AND e.kind='Clicked'
    GROUP BY j.round,e.label`
    return { history, links }
  }
  if (item.revision !== (b.revision || 0) || (b.kind && b.kind !== item.kind)) throw conflict()
  const commit = (action: string) => prisma.$transaction((tx) => write(tx, item, actor, action))
  if (b.action === 'save' && item.state === 'Draft') {
    if (item.kind === 'template') item.data = validateDesign(b.data)
    if (item.kind === 'segment') item.data = z.object({ name: title, audience: selection }).parse(b.data)
    if (item.kind === 'campaign') {
      item.data = plan.parse(b.data)
      await design(item.data.template)
    }
    if (item.kind === 'automation') {
      if (item.id !== 'first-week') throw conflict()
      item.data = {
        name: 'First week',
        mapping: Object.fromEntries(variants.map((v) => [v, z.string().max(64).parse(b.data?.mapping?.[v])])),
      }
      await freeze(item)
    }
    return commit('Saved draft')
  }
  if (!b.id) throw conflict()
  if (b.action === 'archive' && item.kind !== 'automation' && ['Draft', 'Complete'].includes(item.state)) {
    item.state = 'Archived'
    return commit('Archived')
  }
  if (b.action === 'restore' && item.state === 'Archived') {
    item.state = item.data.started ? 'Complete' : 'Draft'
    return commit('Restored')
  }
  if (!isCampaign(item)) throw conflict()
  if (b.action === 'sample' || b.action === 'testCampaign') {
    const frozen = item.data.frozen || (await freeze(item))
    const d = frozen[item.kind === 'automation' ? b.variant || 'starting' : 'default']
    return b.action === 'sample' ? compose(d, b.sample) : sendTest(d, b.sample)
  }
  if (b.action === 'review' && item.state === 'Draft') {
    const { people, approval } = await review(item)
    return { ...summary(people), approval }
  }
  if (b.action === 'approve' && item.state === 'Draft') {
    const { frozen, approval, people } = await review(item)
    if (!b.approval || b.approval !== approval)
      throw new ReviewError('The design or list has changed. Review it again.')
    if (item.kind === 'campaign' && !people.length)
      throw new ReviewError('No eligible recipients. Update this audience first.')
    item.data = { ...item.data, approval, frozen, count: people.length }
    item.state = 'Approved'
    return commit('Approved for scheduling')
  }
  if (b.action === 'revise' && item.state === 'Approved') {
    const { approval, frozen, count, ...draft } = item.data
    item.data = draft
    item.state = 'Draft'
    return commit('Returned to draft')
  }
  if (b.action === 'pause' && item.state === 'Active') {
    item.state = 'Paused'
    return commit('Paused')
  }
  if (b.action === 'end' && item.state === 'Paused') {
    item.state = item.kind === 'automation' ? 'Draft' : 'Complete'
    if (item.kind === 'automation') item.data = { name: item.data.name, mapping: item.data.mapping }
    return prisma.$transaction(async (tx) => {
      const saved = await write(tx, item, actor, 'Stopped')
      await tx.$executeRaw`UPDATE "HelfiStudioJob" SET state='Skipped' WHERE item=${item.id} AND state='Queued'`
      return saved
    })
  }
  if (!live()) throw new ReviewError('Sending is disabled. You can still save, review and approve drafts.')
  if (b.action === 'activate' && item.state === 'Approved') {
    const now = new Date()
    const people = item.kind === 'campaign' ? await audience(groupFor(item)) : []
    if (
      item.kind === 'campaign' &&
      fingerprint([item.id, item.data.name, item.data.frozen, people.map(addressKey).sort()]) !==
        item.data.approval
    )
      throw new ReviewError('Recipients changed. Return to draft and review again.')
    const due = item.data.start ? new Date(item.data.start) : now
    if (due.getTime() < now.getTime() - 60000)
      throw new ReviewError('The scheduled time has passed. Choose another time.')
    await ensureTimer()
    item.state = 'Active'
    item.data.started = now.toISOString()
    return prisma.$transaction(async (tx) => {
      const result = await write(tx, item, actor, 'Activated')
      if (people.length) await enqueue(tx, item.id, people, due)
      return result
    })
  }
  if (b.action === 'resume' && item.state === 'Paused') {
    await ensureTimer()
    item.state = 'Active'
    return commit('Resumed')
  }
  if (
    b.action === 'resend' &&
    item.state === 'Active' &&
    item.data.mode === 'manual' &&
    (item.data.round || 0) < item.data.days.length
  ) {
    item.data.round = (item.data.round || 0) + 1
    return commit('Released resend ' + item.data.round)
  }
  throw conflict()
}

export async function enqueue(tx: DB, id: string, people: Person[], due: Date) {
  const rows = JSON.stringify(people.map((p) => ({ address: addressKey(p), member: p.userId })))
  await tx.$executeRaw`INSERT INTO "HelfiStudioJob" (item,address,member,due)
  SELECT ${id},address,member,${due} FROM jsonb_to_recordset(${rows}::jsonb) AS source(address text,member text)
  ON CONFLICT DO NOTHING`
}
