import { prisma } from './prisma'

export type Audience = { group: string; emails?: string[]; query?: string }
export type Person = {
  email: string
  firstName: string
  userId: string | null
  variant: 'starting' | 'setup' | 'once' | 'regular' | 'paying'
  createdAt: Date
}

const DAY = 86400000
const groups = ['all', 'week', 'waitlist', 'custom', 'starting', 'setup', 'once', 'regular', 'paying']
const normalize = (value: string) => value.trim().toLowerCase()

function eligibleAddress(email: string) {
  if (email.length > 254 || !/^[^\s@<>,;:"\\]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(email)) return false
  const [local, host] = email.split('@')
  if (local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false
  if (/(^|\.)(helfi\.ai|sonicweb\.com\.au|example\.(org|com|net)|simulator\.amazonses\.com|test\.com|invalid|local|test|example)$/.test(host)) return false
  if (host === 'gmail.com' && local.split('+')[0].replace(/\./g, '') === 'helfiweb') return false
  return !/(^|[._+-])(test|testing|testuser|testaccount|demo|qa|e2e|sandbox|deleted|no-?reply|helfitest|reviewer|(?:apple|google|appstore)[._-]?review)\d*([._+-]|$)/.test(local)
}

function greeting(name: string | null) {
  const first = name?.trim().split(/\s+/)[0]
  return first && first.length <= 50 && !/[<>{}@&"\\]/.test(first) ? first : 'there'
}

// Resolve again at dispatch, never trust an address list from the browser as eligibility.
// The week window is elapsed time [168h, 192h), independent of server timezone or DST.
export async function audience(filter: Audience, now = new Date()): Promise<Person[]> {
  if (!groups.includes(filter?.group) || !Number.isFinite(now.getTime())) throw new Error('Invalid campaign audience')
  if (filter.query !== undefined && typeof filter.query !== 'string') throw new Error('Invalid campaign search')
  const query = normalize(filter.query || '')
  if (filter.emails !== undefined && (!Array.isArray(filter.emails) || filter.emails.some(e => typeof e !== 'string'))) {
    throw new Error('Invalid campaign recipients')
  }
  const emails = Array.from(new Set((filter.emails || []).map(normalize).filter(eligibleAddress)))
  if ((filter.group === 'custom' || filter.emails !== undefined) && !emails.length) return []
  const week = filter.group === 'week'
  const latest = new Date(now.getTime() - (week ? 7 : 0) * DAY)
  const earliest = new Date(now.getTime() - 8 * DAY)
  const recent = new Date(now.getTime() - 7 * DAY)
  const excluded = new Set((process.env.HELFI_CAMPAIGN_EXCLUDED_EMAILS || '').split(/[\s,;]+/).map(normalize))

  // Keep diary contents, clinical details and payment identifiers inside the database.
  // Only an aggregate category leaves this query. Device imports are not user activity.
  const rows = await prisma.$queryRaw<(Omit<Person, 'firstName'> & { name: string | null })[]>`
    WITH candidates AS (
      SELECT lower(trim(u.email)) AS email, u.id AS "userId", u.name, u."createdAt",
        (u.gender IS NOT NULL AND COALESCE(u.height,0) <> 0 AND COALESCE(u.weight,0) <> 0) AS profile
      FROM "User" u
      WHERE u."emailVerified" IS NOT NULL AND u."emailVerified" <= ${now}
        AND u."createdAt" <= ${latest}
        AND (NOT ${week} OR u."createdAt" > ${earliest})
        AND (${filter.group} <> 'waitlist' OR EXISTS (
          SELECT 1 FROM "Waitlist" w WHERE lower(trim(w.email)) = lower(trim(u.email))))
      UNION ALL
      SELECT lower(trim(w.email)), NULL, w.name, w."createdAt", false
      FROM "Waitlist" w
      WHERE ${filter.group} IN ('waitlist', 'custom') AND NOT w.unsubscribed
        AND NOT EXISTS (SELECT 1 FROM "User" u WHERE lower(trim(u.email)) = lower(trim(w.email)))
    ), eligible AS (
      SELECT c.* FROM candidates c
      WHERE (${emails.length === 0} OR c.email = ANY(${emails}::text[]))
        AND (${query} = '' OR strpos(c.email, ${query}) > 0 OR strpos(lower(c.name), ${query}) > 0)
        AND NOT EXISTS (SELECT 1 FROM "AdminUser" a WHERE lower(trim(a.email)) = c.email)
        AND NOT EXISTS (SELECT 1 FROM "HelfiCampaignStop" s WHERE s.address = encode(sha256(convert_to(c.email,'UTF8')), 'hex'))
        AND NOT EXISTS (SELECT 1 FROM "Waitlist" w WHERE w.unsubscribed AND lower(trim(w.email)) = c.email)
        AND NOT EXISTS (SELECT 1 FROM "PartnerOutreachContact" p WHERE p.unsubscribed AND lower(trim(p.email)) = c.email)
        AND NOT EXISTS (SELECT 1 FROM "PractitionerOutreachContact" p WHERE p.unsubscribed AND lower(trim(p.email)) = c.email)
        AND (NOT ${week} OR NOT EXISTS (
          SELECT 1 FROM "HelfiCampaignMessage" m WHERE (m.recipient = c.email OR m."userId" = c."userId")
            AND m.receipt IS NOT NULL
            AND m."startedAt" >= ${recent}))
    ), entries AS (
      SELECT "userId", "createdAt" FROM "FoodLog"
      UNION ALL SELECT "userId", "createdAt" FROM "WaterLog"
      UNION ALL SELECT "userId", "createdAt" FROM "HealthJournalEntry"
      UNION ALL SELECT "userId", "createdAt" FROM "ExerciseEntry" WHERE source = 'MANUAL'
    ), usage_days AS (
      SELECT a."userId", count(DISTINCT CAST(a."createdAt" AS date)) AS days
      FROM entries a JOIN eligible c ON a."userId" = c."userId"
      WHERE a."createdAt" >= c."createdAt" AND a."createdAt" <= ${now}
      GROUP BY a."userId"
    ), setup AS (
      SELECT g."userId",
        bool_or(trim(g.name) <> '' AND left(trim(g.name),2) <> '__') AS goals,
        bool_or(g.name = '__HEALTH_SETUP_META__') AS started,
        bool_or(g.name = '__HEALTH_SETUP_REMINDER_DISABLED__') AS muted
      FROM "HealthGoal" g JOIN eligible c ON c."userId" = g."userId"
      GROUP BY g."userId"
    )
    SELECT c.email, c."userId", c.name, c."createdAt",
      CASE
        WHEN EXISTS (
          SELECT 1 FROM "CreditTopUp" t WHERE t."userId" = c."userId" AND t."amountCents" > 0
            AND t.source ~ '^(stripe:)?cs_live_[a-zA-Z0-9]+$' AND t."purchasedAt" <= ${now}
            AND t."expiresAt" > ${now})
          OR EXISTS (
            SELECT 1 FROM "Subscription" s WHERE s."userId" = c."userId" AND s.source = 'stripe'
              AND s."stripeSubscriptionId" ~ '^sub_[a-zA-Z0-9]+$' AND s."monthlyPriceCents" > 0
              AND s."startDate" <= ${now} AND (s."endDate" IS NULL OR s."endDate" > ${now}))
          THEN 'paying'
        WHEN d.days >= 2 THEN 'regular'
        WHEN d.days = 1 THEN 'once'
        WHEN NOT (c.profile AND COALESCE(g.goals,false)) AND (c.profile OR g.started OR g.goals)
          AND NOT COALESCE(g.muted,false)
          THEN 'setup'
        ELSE 'starting'
      END AS variant
    FROM eligible c
    LEFT JOIN usage_days d ON d."userId" = c."userId"
    LEFT JOIN setup g ON g."userId" = c."userId"
    ORDER BY c.email, c."createdAt", c."userId"
  `

  // Ignore ambiguous duplicate accounts even when address casing differs.
  return rows.flatMap((row, i) => {
    const { email, userId, createdAt, variant } = row
    if (rows[i - 1]?.email === email || rows[i + 1]?.email === email) return []
    if (!eligibleAddress(email) || excluded.has(email)) return []
    if (!['all', 'week', 'custom', 'waitlist'].includes(filter.group) && variant !== filter.group) return []
    return [{ email, firstName: greeting(row.name), userId, variant, createdAt }]
  })
}
