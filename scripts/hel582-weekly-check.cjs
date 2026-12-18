#!/usr/bin/env node
// Isolated PostgreSQL, no real accounts, providers, or application environment.
// Run with @electric-sql/pglite@0.3.14 available in NODE_PATH (test only).
// tmp=$(mktemp -d) && npm install --prefix "$tmp" --ignore-scripts @electric-sql/pglite@0.3.14
// NODE_PATH="$tmp/node_modules" node scripts/hel582-weekly-check.cjs
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const crypto = require('node:crypto')
const ts = require('typescript')
const { PGlite } = require('@electric-sql/pglite')
const db = new PGlite()
const uid = 'paid'
const env = { SCHEDULER_SECRET: 'synthetic-scheduler', QSTASH_TOKEN: 'synthetic-queue' }
const deps = { crypto, 'next/server': { NextResponse: { json: (data, init) => ({ status: init?.status ?? 200, data }) } } }
function load(relative) {
  const module = { exports: {} }
  const source = fs.readFileSync(path.join(__dirname, '..', relative), 'utf8')
  const js = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText
  vm.runInNewContext(js, { module, exports: module.exports, Date, URL, process: { env }, console,
    require: name => { assert(Object.hasOwn(deps, name), 'Unexpected dependency ' + name); return deps[name] },
  }, { filename: relative })
  return module.exports
}
const { AI_SHARING_CONSENT_VERSION: version } = deps['@/lib/ai-consent-text'] = load('lib/ai-consent-text.ts')
deps['@/lib/subscription-utils'] = load('lib/subscription-utils.ts')
deps['@/lib/health-setup-completion'] = load('lib/health-setup-completion.ts')
let failedScheduleWrite = false
function client(connection) {
  const query = (sql, ...args) => connection.query(sql, args)
  return {
    $queryRawUnsafe: async (...args) => (await query(...args)).rows,
    $executeRawUnsafe: async (sql, ...args) => {
      if (failedScheduleWrite && sql.includes('lastReportAt = $3')) return 0
      return (await query(sql, ...args)).affectedRows
    },
    $executeRaw: (strings, id) => {
      assert.equal(strings.join('$1'), 'SELECT pg_advisory_xact_lock(hashtext($1))')
      return query(strings.join('$1'), id)
    },
    aiDataSharingConsent: { findUnique: async ({ where }) =>
      (await query('SELECT * FROM "AiDataSharingConsent" WHERE "userId" = $1', where.userId)).rows[0] },
    subscription: { findUnique: async ({ where }) =>
      (await query('SELECT * FROM "Subscription" WHERE "userId" = $1', where.userId)).rows[0] },
    user: { findUnique: async ({ where }) => {
      const user = (await query('SELECT * FROM "User" WHERE id = $1', where.id)).rows[0]
      if (!user) return null
      const healthGoals = (await query('SELECT name FROM "HealthGoal" WHERE "userId" = $1', where.id)).rows
      const subscription = (await query('SELECT * FROM "Subscription" WHERE "userId" = $1', where.id)).rows[0]
      return { ...user, subscription, healthGoals }
    } },
  }
}
const prisma = { ...client(db), $transaction: fn => db.transaction(tx => fn(client(tx))) }
deps['@/lib/prisma'] = { prisma }
deps['next-auth'] = { getServerSession: async () => ({ user: { id: uid } }) }
deps['@/lib/auth'] = {}
deps['@/lib/native-auth'] = {}
deps['@/lib/talk-to-ai-chat-store'] = {}
deps['@/lib/weekly-report-request-auth'] = load('lib/weekly-report-request-auth.ts')
deps['@/lib/ai-consent'] = { hasAiSharingConsent: async userId => {
  const consent = await prisma.aiDataSharingConsent.findUnique({ where: { userId } })
  return consent?.version === version && consent.granted
} }
const published = [], alerts = []
let publishOk = true, walletAvailable = true, notificationOk = true, displayedCredits = 600
deps['@/lib/qstash'] = {
  publishWithQStash: async (...args) => { published.push(args); return { ok: publishOk } },
  scheduleWeeklyReportNotificationWithQStash: async (...args) => { alerts.push(args); return { scheduled: notificationOk } },
}
deps['@/lib/credit-system'] = { CreditManager: class {
  async getWalletStatus() {
    if (!walletAvailable) throw Error('synthetic outage')
    return { totalAvailableCents: displayedCredits }
  }
} }
const reports = deps['@/lib/weekly-health-report'] = load('lib/weekly-health-report.ts')
const cron = load('app/api/cron/weekly-health-report/route.ts')
const prefs = load('app/api/reports/weekly/preferences/route.ts')
const status = load('app/api/reports/weekly/status/route.ts')
const getStatus = () => status.GET({url:'https://example.invalid/api/reports/weekly/status'})
// Exercise the real generation endpoint up to its credit check.
for (const name of ['openai', '@/lib/ai-usage-logger', '@/app/api/mood/_db', '@/lib/ai-safety', '@/lib/cost-meter', '@/lib/encryption', '@/lib/weekly-report-review']) {
  deps[name] = new Proxy({}, { get: (_, key) => { if (key === '__esModule') return true; throw Error('Unexpected provider dependency: ' + name) } })
}
deps['@/lib/weekly-nutrition'] = load('lib/weekly-nutrition.ts')
const endpoint = load('app/api/reports/weekly/run/route.ts')
const state = () => reports.getWeeklyReportState(uid)
const query = (sql, ...args) => prisma.$queryRawUnsafe(sql, ...args)
const balance = async () => (await query('SELECT balance FROM "User" WHERE id=$1', uid))[0].balance
const request = (headers = {}) => ({ headers: new Headers(headers) })
const toggle = (enabled, source, referer) => prefs.POST({
  headers: new Headers(referer ? { referer } : {}), json: async () => ({ enabled, source })
})
const weeklyRequest = { userId: uid, periodStart: '2026-12-10', periodEnd: '2026-12-17', status: 'RUNNING' }
const create = params => reports.createWeeklyReportRecord({ ...weeklyRequest, ...params })
const wallet = { chargeFoodJobInTransaction: async (amount, tx) => {
  const count = await tx.$executeRawUnsafe('UPDATE "User" SET balance=balance-$1 WHERE id=$2 AND balance >= $1', amount, uid)
  return count === 1
} }
const finalize = (report, args = {}) => reports.finalizeWeeklyReport(uid, report.id, {
  status: 'READY', summary: 'Synthetic summary', report: { sections: { hydration: {} } }, model: 'synthetic',
  creditsCharged: 29, readyAt: new Date().toISOString(), ...args,
}, wallet)
const day = 86400000
const due = async () => query("UPDATE WeeklyHealthReportState SET nextReportDueAt=NOW()-INTERVAL '1 hour',lastAttemptAt=NULL WHERE userId=$1", uid)
const failure = report => reports.updateWeeklyReportRecord(uid, report.id, { status: 'FAILED', error: 'synthetic' })
const lookup = report => reports.getWeeklyReportById(uid, report.id)
let count = 0
async function check(name, fn) { await fn(); count++; console.log('PASS ' + name) }
async function run() {
  await db.exec(`
    CREATE TABLE "User"(id text PRIMARY KEY, gender text, weight float, height float, balance int DEFAULT 600);
    CREATE TABLE "HealthGoal"("userId" text, name text);
    CREATE TABLE "Subscription"("userId" text, plan text, "endDate" timestamptz);
    CREATE TABLE "AiDataSharingConsent"("userId" text PRIMARY KEY, granted boolean, version text);
    CREATE TABLE CheckinSettings(userId text, timezone text);
    CREATE TABLE MoodReminderSettings(userId text, timezone text);
    INSERT INTO CheckinSettings VALUES ('paid','Australia/Melbourne');
    INSERT INTO MoodReminderSettings VALUES ('paid','Europe/Berlin');`)
  for (const user of [uid, 'free', 'expired', 'partial', 'hidden', 'declined', 'outdated', 'eligible']) {
    await query('INSERT INTO "User"(id,gender,weight,height) VALUES ($1,$2,73,180)', user, user === 'partial' ? null : 'male')
    await query('INSERT INTO "HealthGoal" VALUES ($1,$2)', user, user === 'hidden' ? ' __TEST__' : 'Sleep')
    if (user !== 'free') await query('INSERT INTO "Subscription" VALUES ($1,$2,$3)', user, 'PREMIUM', user === 'expired' ? new Date(0) : null)
    await query('INSERT INTO "AiDataSharingConsent" VALUES ($1,$2,$3)', user, user !== 'declined', user === 'outdated' ? 'old' : version)
  }
  await check('only complete, consenting paid profiles automatically start the first seven days', async () => {
    const completed = new Date()
    for (const user of ['hidden', 'partial', 'free', 'expired', 'declined', 'outdated']) {
      assert(!(await reports.markWeeklyReportOnboardingComplete(user, completed))?.nextReportDueAt, user)
    }
    const scheduled = await reports.markWeeklyReportOnboardingComplete(uid, completed)
    assert.equal(Date.parse(scheduled.nextReportDueAt), completed.getTime() + 7 * day)
    assert.equal((await reports.markWeeklyReportOnboardingComplete(uid)).nextReportDueAt, scheduled.nextReportDueAt)
    assert.equal((await toggle(true)).data.nextReportDueAt, scheduled.nextReportDueAt)
    assert.equal((await reports.listDueWeeklyReportUsers()).length, 0)
  })
  await check('opt-out survives status self-healing, onboarding, older schedules and backfill', async () => {
    assert.equal((await toggle(false)).data.nextReportDueAt, null)
    await query("UPDATE WeeklyHealthReportState SET nextReportDueAt=NOW()-INTERVAL '1 hour',reportsEnabledAt=NOW() WHERE userId=$1", uid)
    await reports.setWeeklyReportsEnabled(uid, true)
    await reports.markWeeklyReportOnboardingComplete(uid)
    await reports.backfillWeeklyReportState()
    assert.equal((await state()).reportsEnabled, false)
    assert.equal((await state()).nextReportDueAt, null)
    assert.equal((await reports.listDueWeeklyReportUsers()).length, 0)
    assert((await reports.getWeeklyReportState('eligible')).nextReportDueAt)
    for (const user of ['free', 'expired', 'declined', 'outdated', 'hidden', 'partial']) assert(!(await reports.getWeeklyReportState(user))?.reportsEnabled)
  })
  await check('protected status and billing refreshes cannot override stale opt-outs', async () => {
    for (const lastStatus of ['disabled', 'scheduled', null]) {
      await query('UPDATE WeeklyHealthReportState SET lastStatus=$1 WHERE userId=$2', lastStatus, uid)
      assert.equal((await getStatus()).data.reportsEnabled, false)
      assert.equal((await toggle(true, 'checkout')).data.reportsEnabled, false)
      assert.equal((await toggle(true, undefined, 'https://example.invalid/billing?checkout=success')).data.reportsEnabled, false)
      assert.equal((await reports.listDueWeeklyReportUsers()).length, 0)
    }
  })
  await check('status only repairs a missing paid schedule with current consent', async () => {
    await query('UPDATE WeeklyHealthReportState SET lastStatus=NULL,nextReportDueAt=NULL,reportsEnabledAt=NULL WHERE userId=$1', uid)
    await query('UPDATE "AiDataSharingConsent" SET granted=false WHERE "userId"=$1', uid)
    assert.equal((await getStatus()).data.reportsEnabled, false)
    await query('UPDATE "AiDataSharingConsent" SET granted=true WHERE "userId"=$1', uid)
    assert.equal((await getStatus()).data.reportsEnabled, true)
    await toggle(false)
  })
  await check('wallet outage is not a credit refusal, explicit re-enabling works', async () => {
    walletAvailable = false
    assert.equal((await toggle(true)).status, 503)
    walletAvailable = true
    assert.equal((await toggle(true)).data.reportsEnabled, true)
    await assert.rejects(create(), /not due/)
    await due()
  })
  await check('prior ready report cannot push this due week into the future', async () => {
    const current = await state()
    for (const status of ['READY', 'LOCKED']) {
      await reports.ensureReadyWeeklyReportNextDueInFuture(uid, current, { status, readyAt: new Date(Date.now()-7*day).toISOString() })
      assert.equal((await state()).nextReportDueAt, current.nextReportDueAt)
    }
    const [row] = await reports.listDueWeeklyReportUsers()
    assert.equal(row.userId, uid)
    assert.equal(row.nextReportDueAt, current.nextReportDueAt)
  })
  await check('timer excludes unknown flags and never enrolls an unscheduled account', async () => {
    await query("UPDATE WeeklyHealthReportState SET reportsEnabled=NULL WHERE userId=$1", uid)
    await query("UPDATE WeeklyHealthReportState SET reportsEnabled=FALSE, reportsEnabledAt=NULL, nextReportDueAt=NULL, lastStatus=NULL WHERE userId='eligible'")
    assert.equal((await cron.GET(request({authorization:'Bearer synthetic-scheduler'}))).data.scheduled, 0)
    assert.equal((await reports.getWeeklyReportState('eligible')).nextReportDueAt, null)
    await query("UPDATE WeeklyHealthReportState SET reportsEnabled=TRUE WHERE userId=$1", uid)
    await reports.setWeeklyReportsEnabled('eligible',true)
  })
  await check('only trusted GET and POST schedule correct user and failed queue returns an error', async () => {
    for (const headers of [{}, {'x-vercel-cron':'1'}, {authorization:'Bearer wrong'}]) {
      assert.equal((await cron.GET(request(headers))).status, 401)
      assert.equal((await cron.POST(request(headers))).status, 401)
    }
    assert.equal(published.length, 0)
    const req = request({ authorization: 'Bearer synthetic-scheduler' })
    assert.equal((await cron.GET(req)).data.scheduled, 1)
    assert.equal(published[0][0], '/api/reports/weekly/run')
    assert.equal(published[0][1].userId, uid)
    publishOk = false
    const failed = await cron.POST(req)
    assert.equal(failed.status, 503)
    assert.equal(failed.data.scheduled, 0)
  })
  let report
  await check('eight competing claims create just one live report and one billing opportunity', async () => {
    const attempts = await Promise.all(Array.from({ length: 8 }, () => create()))
    assert.equal(new Set(attempts.map(item => item.id)).size, 1)
    assert.equal(attempts.filter(item => !item.alreadyClaimed).length, 1)
    report = attempts[0]
    assert.equal((await reports.listDueWeeklyReportUsers()).length, 0)
    assert.equal((await reports.getWeeklyReportByPeriod(uid, weeklyRequest.periodStart, weeklyRequest.periodEnd)).id, report.id)
    await assert.rejects(reports.updateWeeklyReportRecord('foreign', report.id, { status: 'FAILED' }), /expired/)
  })
  await check('failed attempt free, scheduled retries cooled down, manual retry given a fresh identity', async () => {
    await failure(report)
    assert.equal((await state()).lastStatus, 'FAILED')
    await assert.rejects(create(), /not due/)
    const retry = await create({ manual: true })
    assert.notEqual(retry.id, report.id)
    await assert.rejects(finalize(report), /expired/)
    assert.equal(await balance(), 600)
    report = retry
  })
  await check('a late worker cannot charge after its timeout or consent withdrawal', async () => {
    await query("UPDATE WeeklyHealthReports SET createdAt=NOW()-INTERVAL '25 minutes' WHERE id=$1", report.id)
    const next = await create({ manual: true })
    assert.notEqual(next.id, report.id)
    await assert.rejects(finalize(report), /expired/)
    await query('UPDATE "AiDataSharingConsent" SET granted=false WHERE "userId"=$1', uid)
    await assert.rejects(finalize(next), /permission/)
    await query('UPDATE "AiDataSharingConsent" SET granted=true WHERE "userId"=$1', uid)
    assert.equal(await balance(), 600)
    report = next
  })
  await check('invalid charge, insufficient balance, and failed save cannot debit or publish a report', async () => {
    for (const amount of [-1, 0, 0.5, NaN]) await assert.rejects(finalize(report, { creditsCharged: amount }), /settlement/)
    assert.equal(await finalize(report, { creditsCharged: 999 }), null)
    failedScheduleWrite = true
    await assert.rejects(finalize(report), /schedule write/)
    failedScheduleWrite = false
    assert.equal(await balance(), 600)
    assert.equal((await lookup(report)).status, 'RUNNING')
    await reports.savePendingReview(uid,report.id,{responseId:'private-response'})
    assert.equal((await reports.getPendingReview(uid,report.id)).responseId,'private-response')
    assert.equal(await reports.getPendingReview('other',report.id),null)
    assert.ok(!JSON.stringify(await lookup(report)).includes('private-response'))
    await assert.rejects(reports.savePendingReview(uid,report.id,{responseId:'second'}))
  })
  await check('the report and debit commit together once, stale failure cannot overwrite ready state', async () => {
    const competed = await Promise.allSettled([finalize(report), finalize(report)])
    assert.equal(competed.filter(x => x.status === 'fulfilled').length, 1)
    await assert.rejects(failure(report), /expired/)
    assert.equal(await balance(), 571)
    report = await lookup(report)
    assert.equal(report.status, 'READY')
    assert.equal(report.creditsCharged, 29)
    assert.equal((await state()).lastStatus, 'READY')
    assert.equal(Date.parse((await state()).nextReportDueAt), Date.parse(report.readyAt) + 7 * day)
    assert.equal((await create({ manual: true })).alreadyClaimed, true)
  })
  await check('noon in check-in zone, once per report even with simultaneous queue requests', async () => {
    notificationOk = false
    assert.equal((await reports.queueWeeklyReportNotification(report)).scheduled, false)
    notificationOk = true
    const attempts = await Promise.all([reports.queueWeeklyReportNotification(report), reports.queueWeeklyReportNotification(report)])
    assert.equal(attempts.filter(item => item.scheduled).length, 1)
    assert.equal(alerts.length, 2)
    assert.deepEqual(alerts[1], [uid, 'Australia/Melbourne', report.id, '12:00'])
    await Promise.all(['shown', 'viewed'].map(action => reports.updateWeeklyReportNotification(uid, report.id, action)))
    const updated = await lookup(report)
    assert(updated.notifyAt && updated.viewedAt && updated.lastShownAt)
    assert.equal(updated.creditsCharged, 29)
  })
  await check('locked report is free, preserved on retry and scheduled for next week', async () => {
    const other = { manual: true, periodStart: '2026-12-17', periodEnd: '2026-12-24' }
    const locked = await create(other)
    await reports.updateWeeklyReportRecord(uid, locked.id, { status: 'LOCKED', readyAt: new Date().toISOString() })
    assert.equal((await create(other)).status, 'LOCKED')
    assert.equal((await state()).lastStatus, 'LOCKED')
    assert.equal((await lookup(locked)).creditsCharged, 0)
    assert.equal(await balance(), 571)
  })
  await check('actual report route rejects unauthorised, incomplete, withdrawn and early scheduled requests', async () => {
    const post = (userId, headers = { authorization: 'Bearer synthetic-scheduler' }) =>
      endpoint.POST({ ...request(headers), json: async () => ({userId}) })
    assert.equal((await post('eligible', { 'x-vercel-cron':'1' })).status, 401)
    assert.equal((await post('hidden')).data.reason, 'health_setup_required')
    assert.equal((await post('declined')).data.reason, 'ai_consent_required')
    assert.equal((await post('eligible')).data.reason, 'not_due')
    assert.equal(await reports.getLatestWeeklyReport('eligible'), null)
  })
  await check('real scheduled request at 399 credits locks once and cannot charge on redelivery', async () => {
    await query("UPDATE WeeklyHealthReportState SET nextReportDueAt=NOW()-INTERVAL '1 hour' WHERE userId=$1", 'eligible')
    const runOnce = () => endpoint.POST({
      ...request({ authorization:'Bearer synthetic-scheduler' }), json: async () => ({userId:'eligible'})
    })
    displayedCredits = 399
    assert.equal((await runOnce()).data.status, 'locked')
    displayedCredits = 600
    assert.equal((await runOnce()).data.reason, 'not_due')
    const report = await reports.getLatestWeeklyReport('eligible')
    assert.equal(report.status, 'LOCKED')
    assert.equal(report.creditsCharged, 0)
    assert.equal(report.report, null)
    assert.equal((await query('SELECT COUNT(*) AS count FROM WeeklyHealthReports WHERE userId=$1', 'eligible'))[0].count, 1)
  })
  console.log('PASS', count, 'weekly groups on isolated PostgreSQL with simulated wallet and queue.')
}
run().catch(error => { console.error(error); process.exitCode = 1 }).finally(() => db.close())
