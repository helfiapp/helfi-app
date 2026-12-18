#!/usr/bin/env node
// Offline only. Execute the actual intake, status and persistence handlers with
// synthetic storage. No app bootstrap, credentials, network or paid calls.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const vm = require('node:vm')
const ts = require('typescript')

const raw = path => fs.readFileSync(path, 'utf8')
const clone = data => JSON.parse(JSON.stringify(data))
function load(source, deps = {}, vars = {}) {
  const module = { exports: {} }
  const compiled = ts.transpileModule(source, { compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React,
  } }).outputText
  vm.runInNewContext(compiled, {
    module, exports: module.exports, URL, Response, Request, Headers, crypto, JSON, Date,
    console: { time() {}, timeEnd() {}, log() {}, warn() {}, error() {} },
    process: { env: {} }, ...vars,
    require(name) {
      assert.ok(Object.hasOwn(deps, name), 'Unexpected dependency ' + name)
      return deps[name]
    },
  })
  return module.exports
}

const routines = load(raw('lib/health-setup-routine.ts'), { crypto })
const reports = load(raw('lib/weekly-report-review.ts'), {
  './health-setup-routine': routines,
  './interaction-review': load(raw('lib/interaction-review.ts')),
})
const completion = load(raw('lib/health-setup-completion.ts'))
const user = { id: 'owner', email: 'owner@example.invalid' }
const state = {
  user: { ...user }, healthGoal: [], supplement: [], medication: [],
  mode: 'web', fail: '', claims: [], guardHash: '', guardHit: 0,
}
function matches(row, where) {
  return Object.entries(where).every(([key, condition]) => {
    if (key === 'NOT') return !matches(row, condition)
    if (condition?.in) return condition.in.includes(row[key])
    if (condition?.not) return condition.not !== row[key]
    if (condition?.startsWith && typeof condition !== 'string') return row[key].startsWith(condition.startsWith)
    return row[key] === condition
  })
}
function table(name) {
  const findMany = async ({ where }) => clone(state[name].filter(row => matches(row, where)))
  const create = async ({ data }) => {
    if (state.fail === name || state.fail === data.name) throw Error('Synthetic write failure')
    const item = { id: crypto.randomUUID(), createdAt: new Date(), ...clone(data) }
    assert.equal(item.userId, user.id)
    state[name].unshift(item)
    return item
  }
  return {
    findMany, findFirst: async query => (await findMany(query))[0] || null, create,
    async createMany({ data }) {
      for (const item of data) await create({ data: item })
      return { count: data.length }
    },
    async update({ where, data }) {
      const row = state[name].find(item => matches(item, where))
      if (state.fail === name || state.fail === row.name) throw Error('Synthetic update failure')
      assert.equal(row.userId, user.id)
      return Object.assign(row, clone(data))
    },
    async deleteMany({ where }) {
      assert.equal(where.userId, user.id)
      const n = state[name].length
      state[name] = state[name].filter(row => !matches(row, where))
      return { count: n - state[name].length }
    },
  }
}

const db = {
  healthGoal: table('healthGoal'), supplement: table('supplement'), medication: table('medication'),
  user: {
    async findUnique({ where }) {
      assert.ok(where.id === user.id || where.email === user.email)
      const owned = key => state[key].filter(row => row.userId === user.id)
      return clone({ ...state.user, healthGoals: owned('healthGoal'), supplements: owned('supplement'), medications: owned('medication') })
    },
    async update({ where, data }) {
      assert.equal(where.id, user.id)
      Object.assign(state.user, clone(data))
      return state.user
    },
  },
  async $queryRaw(sql, id) {
    assert.equal(id, user.id)
    assert.match(sql.join('?'), /FOR UPDATE/)
    return [{ id }]
  },
  async $executeRaw(sql, id, hash) {
    assert.match(sql.join('?'), /UPDATE WriteGuard/)
    if (id === user.id && hash === state.guardHash) state.guardHash = ''
  },
  async $executeRawUnsafe() {},
  async $queryRawUnsafe() { return [] },
  async $transaction(run) {
    const before = clone(state)
    try { return await run(db) } catch (error) { Object.assign(state, before); throw error }
  },
}
const deps = {
  'next/server': { NextResponse: Response },
  'next-auth/next': { getServerSession: async () => state.mode === 'web' ? { user } : null },
  'next-auth/jwt': { getToken: async () => state.mode === 'native' ? user : null },
  '@/lib/native-auth': {
    getNativeAuthToken: async () => state.mode === 'native' ? user : null,
    getUserIdFromNativeAuth: async () => state.mode === 'native' ? user.id : null,
  },
  '@/lib/health-setup-routine': routines, '@/lib/health-setup-completion': completion,
  '@/lib/prisma': { prisma: db }, '@/lib/auth': {},
  '@/lib/hydration-goal': { computeHydrationGoal: () => ({ targetMl: 2000 }) },
  '@/lib/write-guard': {
    hashPayload: value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex'),
    createWriteGuard: () => ({ readGuard: async ({ payloadHash }) => {
      const skip = state.guardHash === payloadHash
      state.guardHash = payloadHash
      state.guardHit = skip ? state.guardHit + 1 : 1
      return { skip, hitCount: state.guardHit }
    } }),
  },
  '@/lib/safety-circuit': { getCircuitState: async () => ({ open: false }) },
  '@/lib/weekly-health-report': { markWeeklyReportOnboardingComplete: async id => state.claims.push(id) },
  '@/lib/medication-catalog-db': { ensureMedicationCatalogSchema: async () => {} },
  '@/lib/supplement-catalog-db': { ensureSupplementCatalogSchema: async () => {} },
}
for (const name of ['free-credits', 'credit-system', 'insights/issue-engine', 'insights/regeneration-service',
  'admin-alerts', 'native-voice-record-actions', 'native-voice-health-intake-record-actions']) deps['@/lib/' + name] = {}
const api = load(raw('app/api/user-data/route.ts'), deps)
const status = load(raw('app/api/health-setup-status/route.ts'), deps)
const request = data => new Request('https://example.invalid/api/user-data?scope=health-setup', data && {
  method: 'POST', body: JSON.stringify(data), headers: { 'content-type': 'application/json' },
})
const read = async () => (await (await api.GET(request())).json()).data
const check = async () => (await status.GET(request())).json()
async function nativeStartPath(failure = false) {
  let path = null
  const react = { default: { createElement() {} }, useEffect: fn => fn(), useState: () => [null, next => { path = next }] }
  const screen = load(raw('native/src/screens/HealthSetupScreen.tsx'), {
    react, 'react-native': {}, '../config': { API_BASE_URL: 'https://example.invalid' },
    '../config/nativePageRoutes': {}, './NativeWebToolScreen': {}, '../ui/theme': { theme: { colors: {} } },
    '../state/AppModeContext': { useAppMode: () => ({ mode: 'signedIn', session: { token: 'fake' } }) },
  }, {
    fetch: async url => {
      if (failure) throw Error('Unavailable')
      return status.GET(new Request(url))
    },
  })
  screen.HealthSetupScreen()
  await new Promise(done => setImmediate(done))
  return path
}
const mapped = async saved => reports.weeklyIntake(
  await db.user.findUnique({ where: { id: user.id } }), '2026-12-18', saved,
)
let version = Date.now() + 1000
const save = async (data, code = 200) => {
  const response = await api.POST(request({ healthSetupUpdatedAt: ++version, ...data }))
  assert.equal(response.status, code)
  return response.json()
}
const med = { name: 'Medicine A', dosage: '1 tablet', timing: ['Morning: 1 tablet'], scheduleInfo: 'Monday, Friday' }
const supp = { name: 'Supplement B', dosage: '1 capsule', timing: ['Evening: 1 capsule'], scheduleInfo: 'Tuesday' }
const profile = { weight: '73', height: '170', gender: 'female', birthdate: '1990-07-18' }
let count = 0
async function test(title, run) {
  await run()
  console.log('PASS ' + title)
  count++
}
async function run() {
  await test('Unauthenticated reads and saves fail before writes', async () => {
    state.mode = 'signedOut'
    await save({ medications: [med] }, 401)
    assert.equal((await status.GET(request())).status, 401)
    assert.equal((await api.GET(request())).status, 401)
    assert.equal(state.medication.length, 0)
    state.mode = 'web'
  })
  await test('Fresh profile, incomplete profile, hidden goals and missing basics stay gated', async () => {
    assert.deepEqual(await check(), { complete: false, partial: false, reminderDisabled: false })
    for (const goals of [[], null, ['  '], [{ name: '__SELECTED_ISSUES__' }], [' __PROFILE_INFO_DATA__']]) {
      assert.equal(completion.isHealthSetupComplete({ ...profile, goals }), false)
    }
    for (const field of ['gender', 'weight', 'height']) {
      assert.equal(completion.isHealthSetupComplete({ ...profile, goals: ['Sleep'], [field]: null }), false)
    }
    await save({ gender: 'not specified' })
    assert.equal((await read()).gender, '')
  })
  await test('Empty supplements allow medicines, birthdate and setup version to save without unlocking reports', async () => {
    await save({ ...profile, supplements: [], medications: [med], goals: [] })
    const data = await read()
    assert.equal(data.medications[0].scheduleInfo, med.scheduleInfo)
    assert.equal(data.birthdate, profile.birthdate)
    assert.equal(data.healthSetupUpdatedAt, version)
    assert.deepEqual(await check(), { complete: false, partial: true, reminderDisabled: false })
    assert.equal(state.claims.length, 0)
  })
  await test('Actual native intake screen starts at step one on partial profiles and connection failure', async () => {
    state.mode = 'native'
    assert.equal(await nativeStartPath(), '/onboarding?step=1')
    assert.equal(await nativeStartPath(true), '/onboarding?step=1')
    state.mode = 'web'
  })
  await test('Complete intake survives web-to-phone reload with safety notes, diet, allergies and goals', async () => {
    const details = {
      goals: ['Sleep', 'Energy'], allergies: ['Peanuts', 'Sesame'], diabetesType: 'type1',
      healthSituations: { healthIssues: 'A', healthProblems: 'B', additionalInfo: 'C', skipped: false },
      bloodResults: { reportIds: ['report-1'], notes: 'D', skipped: false },
      dietTypes: ['Vegan', 'Gluten-free'], exerciseTypes: ['Walking', 'Running'],
      exerciseFrequency: '3 days a week', exerciseDurations: { Walking: '35', Running: '20' },
      goalChoice: 'maintain weight', goalIntensity: 'mild',
    }
    await save({ ...profile, ...details, supplements: [], medications: [med] })
    state.mode = 'native'
    const data = await read()
    for (const [key, value] of Object.entries(details)) {
      if (key === 'bloodResults') assert.equal(data[key].notes, value.notes)
      else if (key === 'dietTypes') assert.deepEqual(data[key].sort(), value.sort())
      else assert.deepEqual(data[key], value, key)
    }
    assert.deepEqual(await check(), { complete: true, partial: false, reminderDisabled: false })
    assert.deepEqual(state.claims, [user.id])
  })
  await test('Repeated product on two days retains exact schedules, removes true duplicates and preserves the other list', async () => {
    const current = state.medication[0].id
    await save({ supplements: [supp, { ...supp, scheduleInfo: 'Saturday' }, supp] })
    state.mode = 'web'
    const data = await read()
    assert.deepEqual(data.supplements.map(item => item.scheduleInfo).sort(), ['Saturday', 'Tuesday'])
    assert.equal(state.medication[0].id, current)
    const routine = routines.readHealthSetupRoutine(state.healthGoal)
    for (const row of [...state.medication, ...state.supplement]) assert.ok(routine.schedules[row.id])
    assert.deepEqual(clone(routine.exerciseDurations), { Walking: '35', Running: '20' })
  })
  await test('Actual native review path and weekly report consume the same saved rows without direct identifiers', async () => {
    state.mode = 'native'
    assert.equal(await nativeStartPath(), '/onboarding?step=11')
    const data = await read()
    const review = { analysisData: { reviewVersion: 2, reviewComplete: true, interactions: [] },
      medicationsAnalyzed: data.medications, supplementsAnalyzed: data.supplements }
    const input = clone(await mapped(review))
    assert.equal(input.interactionReview.current, true)
    assert.equal(input.profile.ageYears, 36)
    assert.deepEqual(input.profile.exerciseDurations, data.exerciseDurations)
    assert.equal(input.primaryGoal.goalChoice, data.goalChoice)
    assert.deepEqual(input.allergies, data.allergies)
    assert.equal(input.diabetesType, data.diabetesType)
    assert.deepEqual(input.dietTypes, data.dietTypes)
    assert.equal(input.healthSituations.additionalInfo, 'C')
    assert.equal(input.bloodResults.notes, 'D')
    assert.equal(input.bloodResults.linkedReports, 1)
    assert.equal(input.medications[0].scheduleInfo, med.scheduleInfo)
    assert.deepEqual(input.supplements.map(row => row.scheduleInfo).sort(), ['Saturday', 'Tuesday'])
    for (const value of [profile.birthdate, user.email, 'report-1', state.medication[0].id]) {
      assert.ok(!JSON.stringify(input).includes(value))
    }
    const topics = reports.reviewTopics(input)
    for (const key of ['profile', 'allergies', 'diabetesType', 'healthIssues', 'healthProblems', 'additionalInfo',
      'bloodResults', 'dietTypes', 'exerciseRoutine', 'goals[1]', 'medications[0]', 'supplements[1]']) {
      assert.ok(Object.hasOwn(topics, key), key)
    }
    review.medicationsAnalyzed[0].scheduleInfo = 'Sunday'
    assert.equal((await mapped(review)).interactionReview.current, false)
    state.mode = 'web'
  })
  await test('Invalid items and stale or unversioned empty lists cannot erase saved rows', async () => {
    for (const invalid of [null, [{}], [med, { name: ' ' }], [{ ...med, timing: [null] }]]) {
      await save({ medications: invalid }, 400)
    }
    await save({ medications: [], supplements: [], healthSetupUpdatedAt: undefined })
    const result = await save({ supplements: [], healthSetupUpdatedAt: 1 })
    assert.equal(result.reason, 'stale_health_setup_payload')
    const data = await read()
    assert.equal(data.supplements.length, 2)
    assert.equal(data.medications.length, 1)
  })
  await test('A rejected stale save cannot suppress a fresh removal with identical contents', async () => {
    await save({ supplements: [] })
    assert.deepEqual((await read()).supplements, [])
    await save({ supplements: [supp, { ...supp, scheduleInfo: 'Saturday' }] })
    await save({ medications: [], healthSetupUpdatedAt: undefined })
    assert.equal((await read()).medications.length, 1)
    await save({ medications: [] })
    assert.deepEqual((await read()).medications, [])
    await save({ medications: [med] })
  })
  await test('Failure rolls back both lists and their safety information, identical retry succeeds once', async () => {
    const change = { medications: [{ ...med, name: 'Medicine C' }], supplements: [], allergies: ['Eggs'] }
    state.fail = 'medication'
    await save(change, 500)
    const before = await read()
    assert.equal(before.supplements.length, 2)
    assert.equal(before.medications[0].name, med.name)
    assert.deepEqual(before.allergies, ['Peanuts', 'Sesame'])
    state.fail = ''
    await save(change)
    const after = await read()
    assert.deepEqual(after.allergies, ['Eggs'])
    assert.equal(after.diabetesType, 'type1')
    assert.equal(after.medications[0].name, 'Medicine C')
    assert.equal(after.supplements.length, 0)
    assert.equal((await save(change)).reason, 'repeat_write_guard')
  })
  await test('Versioned removal respects other accounts and removes schedule information', async () => {
    state.medication.push({ ...med, id: 'foreign', userId: 'other' })
    await save({ medications: [] })
    assert.deepEqual((await read()).medications, [])
    assert.equal(state.medication[0].id, 'foreign')
    assert.deepEqual(clone(routines.readHealthSetupRoutine(state.healthGoal).schedules), {})
  })
  await test('Unknown timing stays unknown after reload and removed exercise durations clear', async () => {
    await save({ medications: [{ name: 'Medicine D' }], supplements: [{ name: 'Supplement E' }], exerciseTypes: ['Walking'] })
    const data = await read()
    for (const item of [data.medications[0], data.supplements[0]]) {
      assert.equal(item.scheduleInfo, '')
      assert.deepEqual(item.timing, [])
    }
    assert.deepEqual(data.exerciseDurations, { Walking: '35' })
  })
  await test('A late write cannot restore deleted list data even after the first version check', async () => {
    await assert.rejects(() => routines.saveHealthSetupRoutine(db, user.id, {
      version: version - 1, medications: [med], snapshots: new Map(),
    }), routines.StaleRoutineError)
    assert.equal((await read()).medications[0].name, 'Medicine D')
  })
  await test('Web skip handlers clear supplied notes and selected report references', async () => {
    const source = raw('app/onboarding/page.tsx')
    const skips = [...source.matchAll(/  const handleSkip = \(\) => \{[\s\S]+?\n  \};?/g)]
    assert.equal(skips.length, 2)
    for (const match of skips) {
      let result
      const { handleSkip } = load(match[0] + '\nexport { handleSkip }', {}, {
        requestNavigation: fn => fn(), setSkipped: value => assert.equal(value, true),
        triggerPopup() {}, onNext: value => { result = clone(value) },
      })
      handleSkip()
      await save(result)
    }
    const data = await read()
    assert.deepEqual(data.healthSituations, { skipped: true, healthIssues: '', healthProblems: '', additionalInfo: '' })
    assert.deepEqual(data.bloodResults.reportIds, [])
    assert.equal(data.bloodResults.notes, '')
    assert.equal(data.bloodResults.skipped, true)
    const weekly = await mapped(null)
    assert.equal(weekly.healthSituations, null)
    assert.equal(weekly.bloodResults, null)
  })
  await test('Deferral is scoped to this session and does not grant access', async () => {
    const source = raw('app/onboarding/page.tsx')
    const writes = []
    const { handleDeferFirstTime } = load(source.slice(source.indexOf('  const handleDeferFirstTime = '),
      source.indexOf('  const handleContinueFirstTime = ')) + '\nexport { handleDeferFirstTime }', {}, {
      sessionStorage: { setItem: (...args) => writes.push(args) },
      window: { location: { replace: path => writes.push(path) } }, triggerInsightsUpdateOnExit() {},
    })
    handleDeferFirstTime()
    assert.deepEqual(writes, [['onboardingDeferredThisSession', '1'], '/dashboard?deferred=1'])
    await save({ goals: [] })
    assert.equal((await check()).complete, false)
    const response = await status.POST(request({ disableReminder: true }))
    assert.equal(response.status, 200)
    state.mode = 'native'
    assert.deepEqual(await check(), { complete: false, partial: true, reminderDisabled: true })
  })
  console.log(count + ' offline Health Setup groups passed')
}
run().catch(error => { console.error(error); process.exitCode = 1 })
