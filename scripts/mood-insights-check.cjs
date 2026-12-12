#!/usr/bin/env node
'use strict'
// Run the real mood insights handler with synthetic records and no database or network.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')

const dates = Array.from({ length: 21 }, (_, i) => new Date(Date.now() - i * 86400000).toISOString().slice(0, 10))
const entries = dates.map((localDate, i) => ({
  localDate, timestamp: localDate + 'T09:00:00Z', mood: 1 + i % 7,
  context: { localHour: 9, sleepQuality: [1, '2', 3, null, '', ' ', false, 0, 6, []][i], nutrition: 3 },
}))
const fitbit = [
  ...dates.slice(0, 7).map((date, i) => ({ date, dataType: 'steps', value: i === 0 ? 0 : { steps: 100 * i } })),
  ...[null, '', false, [4], { steps: -1 }].map((value, i) => ({ date: dates[i + 7], dataType: 'steps', value })),
  { date: dates[0], dataType: 'sleep', value: { summary: { totalMinutesAsleep: 390, totalSleepRecords: 1 } } },
  { date: dates[1], dataType: 'sleep', value: { summary: { totalMinutesAsleep: 0, totalSleepRecords: 0 } } },
  { date: dates[2], dataType: 'sleep', value: null },
]
const meals = dates.map((localDate, i) => ({ localDate, _count: { _all: 7 - i % 7 } }))
let signedIn = true
const prisma = {
  user: { findUnique: async () => ({ id: 'example' }) },
  $queryRawUnsafe: async (_, userId) => { assert.equal(userId, 'example'); return entries },
  fitbitData: { findMany: async () => fitbit },
  foodLog: { groupBy: async () => meals },
  medication: { count: async () => 0 },
}
const modules = {
  'next/server': { NextResponse: { json: (body, options) => ({ body, status: options?.status ?? 200 }) } },
  'next-auth': { getServerSession: async () => signedIn ? { user: { email: 'test@example.invalid' } } : null },
  '@/lib/auth': { authOptions: {} },
  '@/lib/prisma': { prisma },
  '@/app/api/mood/_db': { ensureMoodTables: async () => {} },
}
const source = fs.readFileSync(path.join(__dirname, '../app/api/mood/insights/route.ts'), 'utf8')
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
const handler = {}
vm.runInNewContext(code, { exports: handler, URL, console, require(name) { assert.ok(Object.hasOwn(modules, name)); return modules[name] } })
const read = () => handler.GET({ url: 'https://example.invalid/api/mood/insights' })

async function main() {
  entries.push({ ...entries[0] }) // Two check-ins in one day still count as one device comparison.
  const { body, status } = await read()
  assert.equal(status, 200)
  assert.equal(body.meta.sampleSize, 21)
  const { activity, nutrition, sleep, stress } = body.insights
  assert.equal(sleep[0].sampleSize, 1)
  assert.equal(sleep[0].confidence, 'low')
  assert.match(sleep[0].detail, /1 day\b.*no clear pattern/i)
  assert.equal(activity[0].sampleSize, 7)
  assert.equal(activity[0].confidence, 'medium')
  assert.match(activity[0].detail, /higher mood ratings/)
  assert.equal(nutrition[0].sampleSize, 21)
  assert.equal(nutrition[0].confidence, 'high')
  assert.match(nutrition[0].detail, /lower mood ratings/)
  assert.equal(nutrition[1].sampleSize, 22)
  assert.equal(nutrition[1].confidence, 'low')
  assert.match(nutrition[1].detail, /no clear pattern/i)
  assert.equal(stress.length, 0, 'One time of day offers no comparison')
  entries.pop()
  entries[0].context.medicationEffect = 5
  for (const entry of entries.slice(0, 3)) entry.context.localHour = 15
  entries.push({ ...entries[0], mood: null }, { ...entries[0], mood: 8 })
  fitbit.push({ date: dates[1], dataType: 'sleep', value: { minutes: 415 } }, { date: dates[2], dataType: 'sleep', value: { sleepMinutes: 428 } })
  const next = (await read()).body.insights
  assert.equal(next.sleep[0].sampleSize, 3)
  assert.equal(next.sleep.length, 1, 'Only three valid self-ratings')
  assert.equal(next.medication[0].sampleSize, 1)
  assert.equal(next.nutrition[1].sampleSize, 21)
  assert.match(next.stress[0].title, /morning/)
  entries.length = 0
  const empty = (await read()).body
  assert.equal(empty.meta.sampleSize, 0)
  assert.equal(empty.insights.sleep[0].sampleSize, 0)
  assert.equal(empty.insights.activity[0].confidence, 'low')
  signedIn = false
  assert.equal((await read()).status, 401)
  console.log('PASS mood insights: matched records, missing values, zero steps, rating bounds, flat values, daily grouping, empty history and sign-in')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
