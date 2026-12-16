#!/usr/bin/env node
'use strict'

// Execute the phone's real delete callback and both server handlers against
// disposable in-memory rows. No app, database, credentials or network access.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
const compile = source => ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
}).outputText
const screen = read('native/src/screens/TrackCaloriesScreen.tsx')
const start = screen.indexOf('  const deleteFoodEntry = useCallback(')
const end = screen.indexOf('  const closeEntrySwipeMenus = useCallback(', start)
assert(start >= 0 && end > start, 'Locate the real mobile delete handler')
const mobile = compile(screen.slice(start, end) + '\nthis.remove = deleteFoodEntry')
const localDate = '2026-12-16'
const entry = (id, description, hour, extra = {}) => ({
  id, userId: 'test', name: description, description, meal: 'dinner', category: 'dinner',
  localDate, createdAt: new Date(Date.UTC(2026, 11, 16, hour)), nutrients: {}, ...extra,
})

function matches(row, where) {
  return Object.entries(where).every(([key, value]) => {
    if (key === 'AND') return value.every(test => matches(row, test))
    if (key === 'OR') return value.some(test => matches(row, test))
    if (!value || typeof value !== 'object') return row[key] === value
    if (value instanceof Date) return row[key]?.getTime() === value.getTime()
    if ('path' in value) return row[key]?.[value.path[0]] === value.equals
    if ('in' in value) return value.in.includes(row[key])
    if ('contains' in value) return String(row[key] || '').toLowerCase().includes(value.contains.toLowerCase())
    if ('gte' in value && 'lte' in value) return row[key] >= value.gte && row[key] <= value.lte
    throw Error('Unsupported test condition for ' + key)
  })
}

function load(source, imports = {}) {
  const exports = {}
  vm.runInNewContext(compile(source), {
    Date, exports, require(name) {
      assert(Object.hasOwn(imports, name), 'Unexpected import ' + name)
      return imports[name]
    },
    console: { log() {}, warn() {}, error() {} },
  })
  return exports
}
const categories = load(read('lib/food-log-categories.ts'))
const endpoints = ['delete', 'delete-atomic']
const helper = load(read('lib/food/delete-entry.ts'), {
  'node:util': require('node:util'), '@/lib/food-log-categories': categories,
})
async function check(label, rows, options = {}) {
  const { failFirst, payload, expectFailure, remove = [rows[0].id], failSnapshot } = options
  const original = rows[0]
  const expected = rows.filter(row => !remove.includes(row.id)).map(row => row.id)
  const cleanup = []
  const expectedPhotos = rows.filter(row => remove.includes(row.id) && row.imageUrl).map(row => row.imageUrl)
  let snapshots = [{
    id: 'snapshot', userId: 'test', name: '__TODAYS_FOODS_DATA__',
    category: JSON.stringify({ foods: rows.filter(row => row.userId === 'test').map((row, i) =>
      i % 2 ? { id: i, dbId: row.id } : { id: row.id }) }),
  }]
  const errors = []
  const prisma = {
    user: { findUnique: async () => ({ id: 'test' }) },
    $transaction: async operation => {
      const before = structuredClone({ rows, snapshots })
      try { return await operation(prisma) } catch (error) {
        rows = before.rows
        snapshots = before.snapshots
        throw error
      }
    },
    healthGoal: {
      findMany: async ({ where }) => snapshots.filter(row => matches(row, where)),
      updateMany: async ({ where, data }) => {
        if (failSnapshot) throw Error('Synthetic snapshot failure')
        const matching = snapshots.filter(row => matches(row, where))
        matching.forEach(row => Object.assign(row, data))
        return { count: matching.length }
      },
      deleteMany: async ({ where }) => {
        const before = snapshots.length
        snapshots = snapshots.filter(row => !matches(row, where))
        return { count: before - snapshots.length }
      },
    },
    foodLog: {
      findUnique: async ({ where }) => rows.find(row => matches(row, where)) || null,
      findMany: async ({ where, take, select }) => rows.filter(row => matches(row, where)).slice(0, take)
        .map(row => select ? Object.fromEntries(Object.keys(select).map(key => [key, row[key]])) : row),
      delete: async ({ where }) => {
        const index = rows.findIndex(row => matches(row, where))
        assert(index >= 0)
        return rows.splice(index, 1)[0]
      },
      deleteMany: async ({ where }) => {
        const before = rows.length
        rows = rows.filter(row => !matches(row, where))
        return { count: before - rows.length }
      },
    },
  }
  // Production catches some database errors. Surface test-double errors even
  // if a fallback happens to leave the expected rows behind.
  for (const [name, operation] of Object.entries(prisma.foodLog)) {
    prisma.foodLog[name] = async args => {
      try { return await operation(args) } catch (error) { errors.push(error); throw error }
    }
  }
  const imports = {
    'next/server': { NextResponse: { json: (data, opts) => ({ ok: (opts?.status || 200) < 400, json: async () => data }) } },
    'next-auth': { getServerSession: async () => ({ user: { email: 'test@example.invalid' } }) },
    'next-auth/jwt': {}, '@/lib/auth': {}, '@/lib/native-auth': {},
    '@/lib/prisma': { prisma }, '@/lib/food-log-categories': categories,
    '@/lib/food/delete-entry': helper,
    '@/lib/food-photo-storage': { deleteFoodPhotosIfUnused: async urls => cleanup.push(...urls) },
  }
  const handlers = new Map(endpoints.map(name => [
    '/api/food-log/' + name, load(read('app/api/food-log/' + name + '/route.ts'), imports).POST,
  ]))
  const ctx = {
    authHeaders: {}, selectedDate: localDate, session: { token: 'test' },
    API_BASE_URL: '', useCallback: fn => fn, buildNativeAuthHeaders: () => ({}),
    fetch: async (url, options) => {
      if (failFirst && url === '/api/food-log/delete') return { ok: false }
      assert(handlers.has(url), 'Unexpected call ' + url)
      return handlers.get(url)({ json: async () => JSON.parse(options.body) })
    },
  }
  vm.runInNewContext(mobile, ctx)
  const ok = payload
    ? (await handlers.get('/api/food-log/delete-atomic')({ json: async () => payload })).ok
    : await ctx.remove(original)
  if (errors.length) throw errors[0]
  assert.equal(ok, !expectFailure, label + ' should report its actual result')
  assert.deepEqual(cleanup.sort(), expectedPhotos.sort(), label + ' photo cleanup candidates')
  const snapshotIds = snapshots.flatMap(row => JSON.parse(row.category).foods.map(food => food.dbId || food.id))
  assert.deepEqual(snapshotIds, expected.filter(id => id !== 'another-account'), label + ' snapshot')
  assert.deepEqual(rows.map(row => row.id), expected, label + ' must remove only the intended entry')
  console.log('PASS', label)
}

async function run() {
  const rice = () => [
    entry('target', 'Rice', 6, { imageUrl: 'target.jpg' }), entry('pudding', 'Rice pudding', 7), entry('fried', 'Fried rice', 8),
    entry('later', 'Rice', 9), entry('other', 'Rice', 10, { meal: 'uncategorized' }),
    entry('yesterday', 'Rice', 6, { localDate: '2026-12-15' }), entry('another-account', 'Rice', 6, { userId: 'other' }),
  ]
  await check('Phone delete followed by snapshot sync', rice())
  await check('Phone fallback after a failed first request', rice(), { failFirst: true })
  await check('Distinct linked drinks with identical times and names', [
    entry('drink-a', 'Tea with sugar', 6, { nutrients: { __waterLogId: 'a' } }),
    entry('drink-b', 'Tea with sugar', 6, { nutrients: { __waterLogId: 'b' } }),
  ])
  await check('Intentional duplicate with the same timestamp', [
    entry('first', 'Vegetable lasagne', 6),
    entry('second', 'Vegetable lasagne', 6, { nutrients: { __allowDuplicate: true } }),
  ])
  await check('Only one of two independent client IDs', [
    entry('a', 'Vegetable lasagne', 6, { nutrients: { __clientId: 'a' } }),
    entry('b', 'Vegetable lasagne', 6, { nutrients: { __clientId: 'b' } }),
  ])
  await check('Repeated delivery removes both copies and checks both photos', [
    entry('a', 'Shared meal', 6, { nutrients: { __clientId: 'a' }, imageUrl: 'photo-a' }),
    entry('b', 'Shared meal', 6, { nutrients: { __clientId: 'a' }, imageUrl: 'photo-b' }),
  ], { remove: ['a','b'] })
  await check('Already deleted mobile ID cannot match another food', rice(), {
    payload: { id: 'gone', category: 'dinner', description: 'Rice', dates: [localDate] }, remove: [],
  })
  await check('Foreign ID cannot trigger a sweep', rice(), {
    payload: { id: 'another-account', category: 'dinner', description: 'Rice', dates: [localDate] },
    remove: [], expectFailure: true,
  })
  await check('Description alone cannot authorize deletion', rice(), {
    payload: { category: 'dinner', description: 'Rice', dates: [localDate] }, remove: [], expectFailure: true,
  })
  await check('Legacy web exact time and description', rice(), {
    payload: { category: 'dinner', description: 'Rice', dates: [localDate], createdAt: rice()[0].createdAt.toISOString() },
  })
  await check('Web pending ID and stale snapshot', [
    entry('a', 'Rice', 6, { nutrients: { __clientId: 'a' } }),
    entry('b', 'Rice', 6, { nutrients: { __clientId: 'b' } }),
  ], { payload: { category: 'dinner', clientId: 'a', dates: [localDate], snapshotDate: localDate, snapshotFoods: [] } })
  await check('Snapshot failure rolls back and keeps photos', rice(), {
    failSnapshot: true, expectFailure: true, remove: [],
  })
}
run().catch(error => { console.error(error); process.exitCode = 1 })
