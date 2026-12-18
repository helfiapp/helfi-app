import { prisma } from '@/lib/prisma'
import type { Prisma } from '@prisma/client'
import type { CreditManager } from '@/lib/credit-system'
import { scheduleWeeklyReportNotificationWithQStash } from '@/lib/qstash'
import { randomUUID } from 'crypto'
import { ensureTalkToAITables } from '@/lib/talk-to-ai-chat-store'

const REPORT_PERIOD_DAYS = 7

export type WeeklyReportStatus = 'RUNNING' | 'READY' | 'FAILED' | 'LOCKED'

export type WeeklyReportRecord = {
  id: string
  userId: string
  periodStart: string
  periodEnd: string
  status: WeeklyReportStatus
  summary: string | null
  dataSummary: Record<string, unknown> | null
  report: Record<string, unknown> | null
  model: string | null
  creditsCharged: number | null
  error: string | null
  readyAt: string | null
  notifyAt: string | null
  emailSentAt: string | null
  pushSentAt: string | null
  createdAt: string
  updatedAt: string
  lastShownAt: string | null
  dismissedAt: string | null
  dontShowAt: string | null
  viewedAt: string | null
}

export type WeeklyReportState = {
  userId: string
  onboardingCompletedAt: string | null
  nextReportDueAt: string | null
  lastReportAt: string | null
  lastAttemptAt: string | null
  lastStatus: string | null
  reportsEnabled: boolean
  reportsEnabledAt: string | null
}

export type WeeklyReportChatActivity = {
  verified: boolean
  userMessageCount: number
  activeDays: number
  sourceBreakdown: {
    general: { userMessageCount: number; activeDays: number }
    food: { userMessageCount: number; activeDays: number }
  }
}

export async function getWeeklyReportChatActivity(
  userId: string,
  periodStart: string,
  periodEnd: string
): Promise<WeeklyReportChatActivity> {
  const empty = (verified: boolean): WeeklyReportChatActivity => ({
    verified,
    userMessageCount: 0,
    activeDays: 0,
    sourceBreakdown: {
      general: { userMessageCount: 0, activeDays: 0 },
      food: { userMessageCount: 0, activeDays: 0 },
    },
  })

  const start = new Date(`${periodStart}T00:00:00.000Z`)
  const endExclusive = new Date(`${periodEnd}T00:00:00.000Z`)
  endExclusive.setUTCDate(endExclusive.getUTCDate() + 1)
  if (Number.isNaN(start.getTime()) || Number.isNaN(endExclusive.getTime())) return empty(false)

  try {
    await ensureTalkToAITables()
    const rows = await prisma.$queryRawUnsafe<Array<{ context: string; createdAt: Date }>>(
      `SELECT COALESCE(t."context", 'general') AS "context", m."createdAt"
       FROM "TalkToAIChatMessage" m
       JOIN "TalkToAIChatThread" t ON t."id" = m."threadId"
       WHERE t."userId" = $1
         AND m."role" = 'user'
         AND m."createdAt" >= $2
         AND m."createdAt" < $3
       ORDER BY m."createdAt" ASC
       LIMIT 500`,
      userId,
      start,
      endExclusive
    )

    const result = empty(true)
    const allDays = new Set<string>()
    const sourceDays = { general: new Set<string>(), food: new Set<string>() }
    for (const row of rows) {
      const source = row.context === 'food' ? 'food' : 'general'
      const day = new Date(row.createdAt).toISOString().slice(0, 10)
      result.userMessageCount += 1
      result.sourceBreakdown[source].userMessageCount += 1
      allDays.add(day)
      sourceDays[source].add(day)
    }
    result.activeDays = allDays.size
    result.sourceBreakdown.general.activeDays = sourceDays.general.size
    result.sourceBreakdown.food.activeDays = sourceDays.food.size
    return result
  } catch (error) {
    console.warn('[weekly-report] Failed to verify saved chat activity', error)
    return empty(false)
  }
}

let weeklyTablesEnsured = false

export async function ensureWeeklyReportTables() {
  if (weeklyTablesEnsured) return
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS WeeklyHealthReports (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        periodStart DATE NOT NULL,
        periodEnd DATE NOT NULL,
        status TEXT NOT NULL,
        summary TEXT,
        dataSummary JSONB,
        report JSONB,
        model TEXT,
        creditsCharged INTEGER,
        error TEXT,
        readyAt TIMESTAMPTZ,
        notifyAt TIMESTAMPTZ,
        emailSentAt TIMESTAMPTZ,
        pushSentAt TIMESTAMPTZ,
        createdAt TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updatedAt TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        lastShownAt TIMESTAMPTZ,
        dismissedAt TIMESTAMPTZ,
        dontShowAt TIMESTAMPTZ,
        viewedAt TIMESTAMPTZ
      )
    `)
    await prisma.$executeRawUnsafe(
      'ALTER TABLE WeeklyHealthReports ADD COLUMN IF NOT EXISTS notifyAt TIMESTAMPTZ, ADD COLUMN IF NOT EXISTS pendingReview JSONB'
    ).catch(() => {})
    await prisma.$executeRawUnsafe(
      'ALTER TABLE WeeklyHealthReports ADD COLUMN IF NOT EXISTS emailSentAt TIMESTAMPTZ'
    ).catch(() => {})
    await prisma.$executeRawUnsafe(
      'ALTER TABLE WeeklyHealthReports ADD COLUMN IF NOT EXISTS pushSentAt TIMESTAMPTZ'
    ).catch(() => {})
    await prisma.$executeRawUnsafe(
      'CREATE INDEX IF NOT EXISTS idx_weekly_reports_user_created ON WeeklyHealthReports(userId, createdAt DESC)'
    ).catch(() => {})
    await prisma.$executeRawUnsafe(
      'CREATE INDEX IF NOT EXISTS idx_weekly_reports_status ON WeeklyHealthReports(status)'
    ).catch(() => {})

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS WeeklyHealthReportState (
        userId TEXT PRIMARY KEY,
        onboardingCompletedAt TIMESTAMPTZ,
        nextReportDueAt TIMESTAMPTZ,
        lastReportAt TIMESTAMPTZ,
        lastAttemptAt TIMESTAMPTZ,
        lastStatus TEXT,
        reportsEnabled BOOLEAN DEFAULT FALSE,
        reportsEnabledAt TIMESTAMPTZ
      )
    `)
    await prisma.$executeRawUnsafe(
      'CREATE INDEX IF NOT EXISTS idx_weekly_report_state_due ON WeeklyHealthReportState(nextReportDueAt)'
    ).catch(() => {})
    await prisma.$executeRawUnsafe(
      'ALTER TABLE WeeklyHealthReportState ADD COLUMN IF NOT EXISTS reportsEnabled BOOLEAN DEFAULT FALSE'
    ).catch(() => {})
    await prisma.$executeRawUnsafe(
      'ALTER TABLE WeeklyHealthReportState ADD COLUMN IF NOT EXISTS reportsEnabledAt TIMESTAMPTZ'
    ).catch(() => {})
    await prisma.$executeRawUnsafe(`
      DELETE FROM WeeklyHealthReportState
      WHERE ctid NOT IN (
        SELECT DISTINCT ON (userId) ctid
        FROM WeeklyHealthReportState
        ORDER BY userId, lastAttemptAt DESC NULLS LAST, nextReportDueAt DESC NULLS LAST
      )
    `).catch(() => {})
    await prisma.$executeRawUnsafe(
      'CREATE UNIQUE INDEX IF NOT EXISTS idx_weekly_report_state_user ON WeeklyHealthReportState(userId)'
    ).catch(() => {})
    weeklyTablesEnsured = true
  } catch (error) {
    console.error('[weekly-report] Failed to ensure tables', error)
  }
}

function readRowValue(row: any, key: string) {
  if (!row) return undefined
  if (row[key] !== undefined) return row[key]
  const lower = key.toLowerCase()
  return row[lower]
}

function normalizeReportRow(row: any): WeeklyReportRecord | null {
  if (!row) return null
  const periodStart = readRowValue(row, 'periodStart')
  const periodEnd = readRowValue(row, 'periodEnd')
  const readyAt = readRowValue(row, 'readyAt')
  const notifyAt = readRowValue(row, 'notifyAt')
  const emailSentAt = readRowValue(row, 'emailSentAt')
  const pushSentAt = readRowValue(row, 'pushSentAt')
  const createdAt = readRowValue(row, 'createdAt')
  const updatedAt = readRowValue(row, 'updatedAt')
  const lastShownAt = readRowValue(row, 'lastShownAt')
  const dismissedAt = readRowValue(row, 'dismissedAt')
  const dontShowAt = readRowValue(row, 'dontShowAt')
  const viewedAt = readRowValue(row, 'viewedAt')
  return {
    id: readRowValue(row, 'id'),
    userId: readRowValue(row, 'userId'),
    periodStart: periodStart ? new Date(periodStart).toISOString().slice(0, 10) : '',
    periodEnd: periodEnd ? new Date(periodEnd).toISOString().slice(0, 10) : '',
    status: readRowValue(row, 'status'),
    summary: readRowValue(row, 'summary') ?? null,
    dataSummary: readRowValue(row, 'dataSummary') ?? null,
    report: readRowValue(row, 'report') ?? null,
    model: readRowValue(row, 'model') ?? null,
    creditsCharged: readRowValue(row, 'creditsCharged') ?? null,
    error: readRowValue(row, 'error') ?? null,
    readyAt: readyAt ? new Date(readyAt).toISOString() : null,
    notifyAt: notifyAt ? new Date(notifyAt).toISOString() : null,
    emailSentAt: emailSentAt ? new Date(emailSentAt).toISOString() : null,
    pushSentAt: pushSentAt ? new Date(pushSentAt).toISOString() : null,
    createdAt: createdAt ? new Date(createdAt).toISOString() : new Date().toISOString(),
    updatedAt: updatedAt ? new Date(updatedAt).toISOString() : new Date().toISOString(),
    lastShownAt: lastShownAt ? new Date(lastShownAt).toISOString() : null,
    dismissedAt: dismissedAt ? new Date(dismissedAt).toISOString() : null,
    dontShowAt: dontShowAt ? new Date(dontShowAt).toISOString() : null,
    viewedAt: viewedAt ? new Date(viewedAt).toISOString() : null,
  }
}

function normalizeStateRow(row: any): WeeklyReportState | null {
  if (!row) return null
  const onboardingCompletedAt = readRowValue(row, 'onboardingCompletedAt')
  const nextReportDueAt = readRowValue(row, 'nextReportDueAt')
  const lastReportAt = readRowValue(row, 'lastReportAt')
  const lastAttemptAt = readRowValue(row, 'lastAttemptAt')
  const reportsEnabledAt = readRowValue(row, 'reportsEnabledAt')
  const reportsEnabledRaw = readRowValue(row, 'reportsEnabled')
  const enabledFlag =
    reportsEnabledRaw === true ||
    reportsEnabledRaw === 'true' ||
    reportsEnabledRaw === 1 ||
    reportsEnabledRaw === '1' ||
    reportsEnabledRaw === 't'
  const lastStatus = readRowValue(row, 'lastStatus') ?? null
  // The legacy toggle left a date behind when switched off. Never treat a
  // stale date as permission to resume spending credits.
  const hasSchedule = nextReportDueAt != null || reportsEnabledAt != null
  const optedOut = lastStatus === 'disabled' || (reportsEnabledRaw != null && !enabledFlag && hasSchedule)
  return {
    userId: readRowValue(row, 'userId'),
    onboardingCompletedAt: onboardingCompletedAt ? new Date(onboardingCompletedAt).toISOString() : null,
    nextReportDueAt: !optedOut && nextReportDueAt ? new Date(nextReportDueAt).toISOString() : null,
    lastReportAt: lastReportAt ? new Date(lastReportAt).toISOString() : null,
    lastAttemptAt: lastAttemptAt ? new Date(lastAttemptAt).toISOString() : null,
    lastStatus: optedOut ? 'disabled' : lastStatus,
    reportsEnabled: !optedOut && (enabledFlag || hasSchedule),
    reportsEnabledAt: !optedOut && reportsEnabledAt ? new Date(reportsEnabledAt).toISOString() : null,
  }
}

export function getNextDueAt(fromDate: Date) {
  return new Date(fromDate.getTime() + REPORT_PERIOD_DAYS * 24 * 60 * 60 * 1000)
}

export async function ensureReadyWeeklyReportNextDueInFuture(
  userId: string,
  state: WeeklyReportState | null,
  latestReport: Pick<WeeklyReportRecord, 'status' | 'readyAt'> | null | undefined,
  now = new Date()
): Promise<WeeklyReportState | null> {
  const hasReadyReport = latestReport?.status === 'READY' || latestReport?.status === 'LOCKED'
  if (!state?.nextReportDueAt || !hasReadyReport) return state

  const dueAt = new Date(state.nextReportDueAt)
  if (Number.isNaN(dueAt.getTime()) || dueAt.getTime() > now.getTime()) return state

  // A prior week's report is not evidence that this due cycle completed.
  const readyAt = latestReport.readyAt ? new Date(latestReport.readyAt) : null
  if (!readyAt || !(readyAt >= dueAt)) return state
  return upsertWeeklyReportState(userId, {
    nextReportDueAt: getNextDueAt(readyAt).toISOString(),
    lastStatus: latestReport.status,
  }, { expectedDueAt: state.nextReportDueAt })
}

export async function getWeeklyReportState(userId: string, options?: { readOnly?: boolean }): Promise<WeeklyReportState | null> {
  if (!options?.readOnly) await ensureWeeklyReportTables()
  try {
    const rows: any[] = await prisma.$queryRawUnsafe(
      // If historical duplicates exist (older schema), pick the "most enabled" row deterministically.
      'SELECT * FROM WeeklyHealthReportState WHERE userId = $1 ORDER BY reportsEnabledAt DESC NULLS LAST, nextReportDueAt DESC NULLS LAST, lastAttemptAt DESC NULLS LAST LIMIT 1',
      userId
    )
    return normalizeStateRow(rows?.[0])
  } catch (error) {
    if (options?.readOnly) throw new Error('Existing weekly report state could not be read.')
    console.warn('[weekly-report] Failed to read state', error)
    return null
  }
}

type WeeklyTransaction = Prisma.TransactionClient

async function lockWeeklyUser(tx: WeeklyTransaction, userId: string) {
  // Match the wallet lock. Never hold this across provider/network calls.
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${userId}))`
}

async function readLockedState(tx: WeeklyTransaction, userId: string) {
  const rows: any[] = await tx.$queryRawUnsafe(
    'SELECT * FROM WeeklyHealthReportState WHERE userId = $1 FOR UPDATE', userId
  )
  return normalizeStateRow(rows[0])
}

export async function upsertWeeklyReportState(
  userId: string,
  updates: Partial<WeeklyReportState>,
  options: { explicit?: boolean; expectedDueAt?: string | null } = {}
): Promise<WeeklyReportState | null> {
  await ensureWeeklyReportTables()
  return prisma.$transaction(async (prisma) => {
    await lockWeeklyUser(prisma, userId)
    const existing = await readLockedState(prisma, userId)
    // Self-healing an absent schedule must not undo an explicit opt-out,
    // move an existing deadline, or replace a newer state after a stale read.
    if (!options.explicit && existing?.lastStatus === 'disabled') return existing
    if (options.expectedDueAt !== undefined && (existing?.nextReportDueAt ?? null) !== options.expectedDueAt) return existing
    const merged: WeeklyReportState = {
      userId,
      onboardingCompletedAt: null,
      nextReportDueAt: null,
      lastReportAt: null,
      lastAttemptAt: null,
      lastStatus: null,
      reportsEnabled: false,
      reportsEnabledAt: null,
      ...existing,
      ...updates,
    }
    if (existing) {
      await prisma.$executeRawUnsafe(
        `UPDATE WeeklyHealthReportState SET onboardingCompletedAt = $2::timestamptz,
           nextReportDueAt = $3::timestamptz, lastReportAt = $4::timestamptz, lastAttemptAt = $5::timestamptz,
           lastStatus = $6, reportsEnabled = $7, reportsEnabledAt = $8::timestamptz WHERE userId = $1`,
        userId, merged.onboardingCompletedAt, merged.nextReportDueAt, merged.lastReportAt,
        merged.lastAttemptAt, merged.lastStatus, merged.reportsEnabled, merged.reportsEnabledAt
      )
      return merged
    }
    // PROTECTED: WEEKLY_STATE_INSERT_CASTS START
    await prisma.$executeRawUnsafe(
      `INSERT INTO WeeklyHealthReportState (userId, onboardingCompletedAt, nextReportDueAt, lastReportAt, lastAttemptAt, lastStatus, reportsEnabled, reportsEnabledAt)
       VALUES ($1, $2::timestamptz, $3::timestamptz, $4::timestamptz, $5::timestamptz, $6, $7, $8::timestamptz)`,
      merged.userId,
      merged.onboardingCompletedAt,
      merged.nextReportDueAt,
      merged.lastReportAt,
      merged.lastAttemptAt,
      merged.lastStatus,
      merged.reportsEnabled,
      merged.reportsEnabledAt
    )
    // PROTECTED: WEEKLY_STATE_INSERT_CASTS END
    return merged
  })
}

export async function markWeeklyReportOnboardingComplete(
  userId: string,
  completedAt = new Date(),
  options?: { schedule?: boolean }
) {
  const existing = await getWeeklyReportState(userId)
  if (existing?.nextReportDueAt || existing?.lastStatus === 'disabled') return existing
  // A full save can include only medicines. Confirm the actual persisted
  // profile and visible goal before starting the paid plan's first week.
  const { isWeeklyReportHealthSetupComplete } = await import('@/lib/weekly-report-request-auth')
  if (!(await isWeeklyReportHealthSetupComplete(userId))) return existing
  const { isSubscriptionActive } = await import('@/lib/subscription-utils')
  const subscription = await prisma.subscription.findUnique({
    where: { userId }, select: { plan: true, endDate: true },
  })
  const schedule = options?.schedule ?? isSubscriptionActive(subscription)
  if (schedule) return setWeeklyReportsEnabled(userId, true, { scheduleFrom: completedAt })
  if (existing?.onboardingCompletedAt) return existing
  return upsertWeeklyReportState(userId, {
    onboardingCompletedAt: completedAt.toISOString(),
  }, { expectedDueAt: null })
}

export async function setWeeklyReportsEnabled(
  userId: string,
  enabled: boolean,
  options?: { scheduleFrom?: Date; explicit?: boolean }
): Promise<WeeklyReportState | null> {
  const now = new Date()
  const existing = await getWeeklyReportState(userId)
  if (enabled && existing?.reportsEnabled && existing.nextReportDueAt) return existing
  if (enabled && !options?.explicit) {
    if (existing?.lastStatus === 'disabled') return existing
    const { hasAiSharingConsent } = await import('@/lib/ai-consent')
    if (!(await hasAiSharingConsent(userId))) return existing
  }
  return upsertWeeklyReportState(userId, {
    onboardingCompletedAt: existing?.onboardingCompletedAt ?? now.toISOString(),
    reportsEnabled: enabled,
    reportsEnabledAt: enabled ? now.toISOString() : null,
    nextReportDueAt: enabled ? getNextDueAt(options?.scheduleFrom ?? now).toISOString() : null,
    lastStatus: enabled ? 'scheduled' : 'disabled',
  }, { explicit: options?.explicit || !enabled, expectedDueAt: enabled ? null : undefined })
}

export async function createWeeklyReportRecord(params: {
  userId: string
  periodStart: string
  periodEnd: string
  status: 'RUNNING'
  manual?: boolean
}): Promise<(WeeklyReportRecord & { alreadyClaimed?: true }) | null> {
  await ensureWeeklyReportTables()
  const { userId, periodStart, periodEnd } = params
  return prisma.$transaction(async (tx) => {
    await lockWeeklyUser(tx, userId)
    const state = await readLockedState(tx, userId)
    if (!state?.reportsEnabled || !state.nextReportDueAt) throw new Error('Reports disabled')
    const rows: any[] = await tx.$queryRawUnsafe(
      `SELECT * FROM WeeklyHealthReports WHERE userId = $1
       AND ((periodStart = $2::date AND periodEnd = $3::date) OR status = 'RUNNING')
       AND status IN ('RUNNING','READY','LOCKED')
       ORDER BY createdAt DESC LIMIT 1 FOR UPDATE`, userId, periodStart, periodEnd
    )
    const previous = normalizeReportRow(rows[0])
    if (previous) {
      if (previous.status !== 'RUNNING' || Date.now() - Date.parse(previous.createdAt) < 15 * 60_000) {
        return { ...previous, alreadyClaimed: true as const }
      }
      // A timed-out request must no longer be able to finalize its charge.
      await tx.$executeRawUnsafe(
        "UPDATE WeeklyHealthReports SET pendingReview = NULL, status = 'FAILED', error = 'timeout', updatedAt = NOW() WHERE id = $1 AND userId = $2 AND status = 'RUNNING'",
        previous.id, userId
      )
    }
    if (!params.manual && (Date.parse(state.nextReportDueAt) > Date.now() ||
      (state.lastAttemptAt && Date.now() - Date.parse(state.lastAttemptAt) < 20 * 3_600_000))) {
      throw new Error('Weekly report is not due')
    }
    await tx.$executeRawUnsafe(
      "UPDATE WeeklyHealthReportState SET lastAttemptAt = NOW(), lastStatus = 'RUNNING' WHERE userId = $1", userId
    )
    const inserted: any[] = await tx.$queryRawUnsafe(
      `INSERT INTO WeeklyHealthReports (id, userId, periodStart, periodEnd, status)
       VALUES ($1,$2,$3::date,$4::date,'RUNNING') RETURNING *`,
      randomUUID(), userId, periodStart, periodEnd
    )
    return normalizeReportRow(inserted[0])
  })
}

// This private field is omitted from normalizeReportRow and all queue messages.
export async function savePendingReview(userId: string, id: string, review: object) {
  const count = await prisma.$executeRawUnsafe(
    "UPDATE WeeklyHealthReports SET pendingReview = $3::jsonb WHERE id = $1 AND userId = $2 AND status = 'RUNNING' AND pendingReview IS NULL",
    id, userId, JSON.stringify(review)
  )
  if (count !== 1) throw new Error('Expired weekly report')
}

export async function getPendingReview(userId: string, id: string) {
  const rows = await prisma.$queryRawUnsafe<any[]>(
    "SELECT pendingReview AS pending, createdAt AS started FROM WeeklyHealthReports WHERE id = $1 AND userId = $2 AND status = 'RUNNING'",
    id, userId
  )
  return rows[0]?.pending ? { ...rows[0].pending, started: rows[0].started } : null
}

async function saveWeeklyResult(
  userId: string,
  reportId: string,
  updates: Partial<WeeklyReportRecord>,
  wallet?: Pick<CreditManager, 'chargeFoodJobInTransaction'>
): Promise<WeeklyReportRecord | null> {
  await ensureWeeklyReportTables()
  const { AI_SHARING_CONSENT_VERSION } = await import('@/lib/ai-consent-text')
  return prisma.$transaction(async (tx) => {
    await lockWeeklyUser(tx, userId)
    const state = await readLockedState(tx, userId)
    const records: any[] = await tx.$queryRawUnsafe(
      'SELECT * FROM WeeklyHealthReports WHERE id = $1 AND userId = $2 FOR UPDATE', reportId, userId
    )
    const current = normalizeReportRow(records[0])
    if (current?.status !== 'RUNNING') throw new Error('Weekly report claim expired')
    if (updates.status !== 'FAILED') {
      if (!state?.reportsEnabled) throw new Error('Reports disabled')
      const consent = await tx.aiDataSharingConsent.findUnique({ where: { userId } })
      if (!consent?.granted || consent.version !== AI_SHARING_CONSENT_VERSION) {
        throw Object.assign(new Error('AI permission withdrawn'), { code: 'ai_consent_required' })
      }
    }
    const cost = updates.creditsCharged ?? 0
    if (updates.status === 'READY') {
      if (!wallet || !Number.isSafeInteger(cost) || cost <= 0 || !updates.report || !updates.readyAt) {
        throw new Error('Invalid weekly report settlement')
      }
      // This existing wallet method only debits credits. No food counters are involved.
      if (!(await wallet.chargeFoodJobInTransaction(cost, tx))) return null
    } else if (cost || updates.report || !['LOCKED', 'FAILED'].includes(updates.status ?? '')) {
      throw new Error('Invalid weekly report state')
    }
    const updated: any[] = await tx.$queryRawUnsafe(
      `UPDATE WeeklyHealthReports SET pendingReview = NULL, status = $3, summary = $4, dataSummary = $5::jsonb, report = $6::jsonb,
       model = $7, creditsCharged = $8, error = $9, readyAt = $10::timestamptz, updatedAt = NOW()
       WHERE id = $1 AND userId = $2 AND status = 'RUNNING' RETURNING *`,
      reportId, userId, updates.status, updates.summary ?? null, JSON.stringify(updates.dataSummary ?? null),
      JSON.stringify(updates.report ?? null), updates.model ?? null, cost, updates.error ?? null, updates.readyAt ?? null
    )
    const result = normalizeReportRow(updated[0])
    if (!result) throw new Error('Weekly report write failed')
    if (result.status === 'FAILED') {
      await tx.$executeRawUnsafe(
        "UPDATE WeeklyHealthReportState SET lastStatus = 'FAILED' WHERE userId = $1 AND reportsEnabled = TRUE", userId
      )
    } else {
      const readyAt = result.readyAt ? new Date(result.readyAt) : new Date()
      const count = await tx.$executeRawUnsafe(
        `UPDATE WeeklyHealthReportState SET lastStatus = $2, lastReportAt = $3::timestamptz,
         nextReportDueAt = $4::timestamptz WHERE userId = $1`,
        userId, result.status, readyAt, getNextDueAt(readyAt)
      )
      if (count !== 1) throw new Error('Weekly schedule write failed')
    }
    return result
  }, { maxWait: 10000, timeout: 20000 })
}

export async function finalizeWeeklyReport(
  userId: string,
  reportId: string,
  updates: Partial<WeeklyReportRecord> & { status: 'READY' },
  wallet: Pick<CreditManager, 'chargeFoodJobInTransaction'>
) {
  return saveWeeklyResult(userId, reportId, updates, wallet)
}

export async function updateWeeklyReportRecord(
  userId: string,
  reportId: string,
  updates: Partial<WeeklyReportRecord>
): Promise<WeeklyReportRecord | null> {
  if (updates.status) return saveWeeklyResult(userId, reportId, updates)
  await ensureWeeklyReportTables()
  // Notification bookkeeping may race a save or another notification.
  // Only set new timestamps, never restore stale data from a previous read.
  const rows: any[] = await prisma.$queryRawUnsafe(
    `UPDATE WeeklyHealthReports SET notifyAt = COALESCE(notifyAt, $3::timestamptz),
      emailSentAt = COALESCE(emailSentAt, $4::timestamptz), pushSentAt = COALESCE(pushSentAt, $5::timestamptz),
      lastShownAt = COALESCE($6::timestamptz, lastShownAt), dismissedAt = COALESCE(dismissedAt, $7::timestamptz),
      dontShowAt = COALESCE(dontShowAt, $8::timestamptz), viewedAt = COALESCE(viewedAt, $9::timestamptz), updatedAt = NOW()
     WHERE id = $1 AND userId = $2 RETURNING *`,
    reportId, userId, updates.notifyAt ?? null, updates.emailSentAt ?? null, updates.pushSentAt ?? null,
    updates.lastShownAt ?? null, updates.dismissedAt ?? null, updates.dontShowAt ?? null, updates.viewedAt ?? null
  )
  return normalizeReportRow(rows[0])
}

export async function getWeeklyReportById(userId: string, reportId: string): Promise<WeeklyReportRecord | null> {
  await ensureWeeklyReportTables()
  try {
    const rows: any[] = await prisma.$queryRawUnsafe(
      'SELECT * FROM WeeklyHealthReports WHERE id = $1 AND userId = $2',
      reportId,
      userId
    )
    return normalizeReportRow(rows?.[0])
  } catch (error) {
    console.warn('[weekly-report] Failed to read report by id', error)
    return null
  }
}

export async function getLatestWeeklyReport(userId: string, options?: { readOnly?: boolean }): Promise<WeeklyReportRecord | null> {
  if (!options?.readOnly) await ensureWeeklyReportTables()
  try {
    const rows: any[] = await prisma.$queryRawUnsafe(
      'SELECT * FROM WeeklyHealthReports WHERE userId = $1 ORDER BY createdAt DESC LIMIT 1',
      userId
    )
    return normalizeReportRow(rows?.[0])
  } catch (error) {
    if (options?.readOnly) throw new Error('Existing latest weekly report could not be read.')
    console.warn('[weekly-report] Failed to read latest report', error)
    return null
  }
}

export async function getWeeklyReportByPeriod(
  userId: string,
  periodStart: string,
  periodEnd: string
): Promise<WeeklyReportRecord | null> {
  await ensureWeeklyReportTables()
  try {
    const rows: any[] = await prisma.$queryRawUnsafe(
      'SELECT * FROM WeeklyHealthReports WHERE userId = $1 AND periodStart = $2::date AND periodEnd = $3::date ORDER BY createdAt DESC LIMIT 1',
      userId,
      periodStart,
      periodEnd
    )
    return normalizeReportRow(rows?.[0])
  } catch (error) {
    console.warn('[weekly-report] Failed to read report by period', error)
    return null
  }
}

export async function listWeeklyReports(userId: string, limit = 8, status?: WeeklyReportStatus, options?: { readOnly?: boolean }): Promise<WeeklyReportRecord[]> {
  if (!options?.readOnly) await ensureWeeklyReportTables()
  try {
    const queryLimit = Math.max(limit * 3, limit)
    const rows: any[] = status
      ? await prisma.$queryRawUnsafe(
        'SELECT * FROM WeeklyHealthReports WHERE userId = $1 AND status = $3 ORDER BY createdAt DESC LIMIT $2',
        userId, queryLimit, status
      )
      : await prisma.$queryRawUnsafe(
        'SELECT * FROM WeeklyHealthReports WHERE userId = $1 ORDER BY createdAt DESC LIMIT $2',
        userId, queryLimit
      )
    const unique = new Map<string, WeeklyReportRecord>()
    for (const row of rows) {
      const report = normalizeReportRow(row)
      if (!report) continue
      const key = `${report.periodStart}|${report.periodEnd}`
      if (!unique.has(key)) {
        unique.set(key, report)
      }
    }
    return Array.from(unique.values()).slice(0, limit)
  } catch (error) {
    if (options?.readOnly) throw new Error('Existing weekly reports could not be read.')
    console.warn('[weekly-report] Failed to list reports', error)
    return []
  }
}

// Filter incomplete and non-consenting accounts before applying the batch
// limit, so a handful of overdue ineligible accounts cannot starve the queue.
const weeklyEligibilitySql = `
  JOIN "AiDataSharingConsent" c ON c."userId" = u.id AND c.granted AND c.version = $2
  WHERE u.gender IS NOT NULL AND u.weight <> 0 AND u.height <> 0
    AND EXISTS (
      SELECT 1 FROM "HealthGoal" g WHERE g."userId" = u.id
        AND BTRIM(g.name) <> '' AND LEFT(BTRIM(g.name), 2) <> '__'
    )`

export async function listDueWeeklyReportUsers(limit = 25): Promise<Array<{ userId: string; nextReportDueAt: string | null }>> {
  await ensureWeeklyReportTables()
  const { AI_SHARING_CONSENT_VERSION } = await import('@/lib/ai-consent-text')
  const rows: any[] = await prisma.$queryRawUnsafe(
    `SELECT s.userId AS "userId", s.nextReportDueAt AS "nextReportDueAt"
     FROM WeeklyHealthReportState s JOIN "User" u ON s.userId = u.id
     ${weeklyEligibilitySql}
       AND s.reportsEnabled IS TRUE AND s.lastStatus IS DISTINCT FROM 'disabled'
       AND s.nextReportDueAt <= NOW()
       AND (s.lastAttemptAt IS NULL OR s.lastAttemptAt <= NOW() - INTERVAL '20 hours')
     ORDER BY s.nextReportDueAt ASC LIMIT $1`,
    limit, AI_SHARING_CONSENT_VERSION
  )
  return rows.map(row => ({
    userId: row.userId,
    nextReportDueAt: new Date(row.nextReportDueAt).toISOString(),
  }))
}

export async function backfillWeeklyReportState(limit = 50) {
  await ensureWeeklyReportTables()
  const { AI_SHARING_CONSENT_VERSION } = await import('@/lib/ai-consent-text')
  const rows: any[] = await prisma.$queryRawUnsafe(
    `SELECT u.id AS "userId"
     FROM "User" u JOIN "Subscription" p ON p."userId" = u.id
     ${weeklyEligibilitySql}
       AND (p."endDate" IS NULL OR p."endDate" > NOW())
       AND NOT EXISTS (
         SELECT 1 FROM WeeklyHealthReportState s WHERE s.userId = u.id
           AND (s.nextReportDueAt IS NOT NULL OR s.lastStatus = 'disabled'
                OR (s.reportsEnabled = FALSE AND s.reportsEnabledAt IS NOT NULL))
       )
     ORDER BY u.id LIMIT $1`,
    limit, AI_SHARING_CONSENT_VERSION
  )
  for (const row of rows) {
    await setWeeklyReportsEnabled(row.userId, true)
  }
}

export async function updateWeeklyReportNotification(
  userId: string,
  reportId: string,
  action: 'shown' | 'viewed' | 'dont_show'
): Promise<WeeklyReportRecord | null> {
  const report = await getWeeklyReportById(userId, reportId)
  if (!report) return null
  const now = new Date().toISOString()
  if (action === 'shown') {
    return updateWeeklyReportRecord(userId, reportId, { lastShownAt: now })
  }
  if (action === 'viewed') {
    return updateWeeklyReportRecord(userId, reportId, { viewedAt: now })
  }
  return updateWeeklyReportRecord(userId, reportId, { dontShowAt: now, dismissedAt: now })
}

function safeTimezone(input?: string | null) {
  const tz = (input || '').trim()
  if (!tz) return 'UTC'
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: tz })
    return tz
  } catch {
    return 'UTC'
  }
}

async function readTimezoneFromTable(userId: string, table: string): Promise<string | null> {
  try {
    const rows: Array<{ timezone: string | null }> = await prisma.$queryRawUnsafe(
      `SELECT timezone FROM ${table} WHERE userId = $1`,
      userId
    )
    return rows?.[0]?.timezone ?? null
  } catch {
    return null
  }
}

export async function resolveWeeklyReportTimezone(userId: string): Promise<string> {
  const sources = ['CheckinSettings', 'MoodReminderSettings', 'HealthTipSettings']
  for (const table of sources) {
    const tz = await readTimezoneFromTable(userId, table)
    if (tz) return safeTimezone(tz)
  }
  return 'UTC'
}

export async function queueWeeklyReportNotification(
  report: WeeklyReportRecord | null
): Promise<{ scheduled: boolean; timezone: string; notifyAt?: string; reason?: string }> {
  if (!report || (report.status !== 'READY' && report.status !== 'LOCKED')) {
    return { scheduled: false, timezone: 'UTC', reason: 'missing_report' }
  }
  const timezone = await resolveWeeklyReportTimezone(report.userId)
  const notifyAt = new Date().toISOString()
  const claimed = await prisma.$executeRawUnsafe(
    `UPDATE WeeklyHealthReports SET notifyAt = $3::timestamptz
     WHERE id = $1 AND userId = $2 AND status IN ('READY','LOCKED')
     AND notifyAt IS NULL AND pushSentAt IS NULL AND emailSentAt IS NULL`,
    report.id, report.userId, notifyAt
  )
  if (claimed !== 1) return { scheduled: false, timezone, reason: 'already_scheduled' }
  const result = await scheduleWeeklyReportNotificationWithQStash(report.userId, timezone, report.id, '12:00')
    .catch(() => ({ scheduled: false, reason: 'schedule_error' }))
  if (result.scheduled) return { scheduled: true, timezone, notifyAt }
  await prisma.$executeRawUnsafe(
    `UPDATE WeeklyHealthReports SET notifyAt = NULL WHERE id = $1 AND userId = $2
       AND notifyAt = $3::timestamptz AND pushSentAt IS NULL AND emailSentAt IS NULL`,
    report.id, report.userId, notifyAt
  )
  return { scheduled: false, timezone, reason: result.reason }
}

export function summarizeCoverage(stats: {
  daysActive: number
  totalEvents: number
  foodCount: number
  waterCount?: number
  moodCount: number
  checkinCount: number
  symptomCount: number
}): string | null {
  if (stats.daysActive >= 3 && stats.totalEvents >= 5) return null
  return 'We only captured a small amount of data this week, so this report may look lighter than usual. Keep logging each day for clearer trends.'
}
