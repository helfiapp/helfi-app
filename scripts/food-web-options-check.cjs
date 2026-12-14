const fs = require('node:fs')
const assert = require('node:assert/strict')
const ts = require('typescript')
const vm = require('node:vm')
const options = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React }
const read = path => fs.readFileSync(path, 'utf8')
function load(path, imports = {}) {
  const values = {}
  const require = key => {
    assert.ok(Object.hasOwn(imports, key), 'Unexpected dependency ' + key)
    return imports[key]
  }
  vm.runInNewContext(ts.transpile(read(path), options), { exports: values, require })
  return values
}
function extract(path, ctx, names) {
  const ast = ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const funcs = {}
  function visit(node) {
    if (ts.isFunctionDeclaration(node) && node.name) funcs[node.name.text] = node
    if (ts.isVariableDeclaration(node) && node.initializer) funcs[node.name.getText(ast)] = node.initializer
    ts.forEachChild(node, visit)
  }
  visit(ast)
  for (const name of names) {
    const code = funcs[name].getText(ast).replace(/^export /, '')
    ctx[name] = vm.runInContext(ts.transpile('(' + code + ')', options), ctx)
  }
}
const nutrients = load('native/src/lib/nutrientValues.ts')
const portions = load('native/src/lib/mealPortions.ts')
const diary = load('native/src/lib/foodDiaryEntries.ts', { './mealPortions': portions, './nutrientValues': nutrients })
const food = { id: 'food-1', name: 'Cheese', serving_size: '100 g', __amount: 100, servings: 1, calories: 100, protein_g: 20, carbs_g: 5, fat_g: 0, fiber_g: null, sugar_g: 0 }
async function combine() {
  let records, requestUser = 'owner', fail = '', library, snapshot
  const body = { ids: ['a','b'], meal: 'lunch', localDate: '2026-12-12', name: 'My lunch' }
  const original = [.5, 2].map((scale, index) => ({
    userId: 'owner', localDate: body.localDate, meal: body.meal, id: body.ids[index], name: food.name,
    images: [{ id: 'photo' }], items: [food], nutrients: { __portionScale: scale }, createdAt: new Date('2026-12-12T01:10:00Z'),
  }))
  function reset() {
    records = structuredClone(original)
    library = []
    snapshot = { id: 'snapshot', category: JSON.stringify({ foods: [{dbId:'a'},{dbId:'b'},{dbId:'other'}] }) }
  }
  const prisma = { $transaction: async (run, config) => {
    assert.equal(config.isolationLevel, 'Serializable')
    const draft = structuredClone(records)
    const nextLibrary = []
    const cached = { ...snapshot }
    const result = await run({
      foodLog: {
        findMany: ({ where }) => draft.filter(r => r.userId === where.userId && r.localDate === where.localDate && where.id.in.includes(r.id)),
        create: ({ data }) => { if (fail === 'create') throw Error(); const row = { ...data, id: 'new' }; draft.push(row); return row },
        deleteMany: ({ where }) => { let count = 0; for (const id of where.id.in) {
          if (fail === 'second removal' && count === 1) break
          draft.splice(draft.findIndex(r => r.id === id), 1); count++
        } return { count } },
      },
      $executeRawUnsafe: async (_, key) => assert.equal(key, 'native-voice-favorites:owner'),
      healthGoal: {
        findFirst: ({ where }) => where.name === '__TODAYS_FOODS_DATA__' ? cached : null,
        create: ({ data }) => {
          if (fail === 'favorite') throw Error()
          assert.equal(data.name, '__FOOD_FAVORITES__')
          nextLibrary.push(...JSON.parse(data.category).favorites)
        },
        update: ({ data }) => { if (fail === 'snapshot') throw Error(); Object.assign(cached, data) },
      },
    })
    records = draft
    library = nextLibrary
    snapshot = cached
    return result
  } }
  const { POST } = load('app/api/food-log/combine/route.ts', {
    'next/server': { NextResponse: { json: (data, options) => ({ data, status: options?.status || 200 }) } },
    'node:crypto': require('node:crypto'), '@/lib/prisma': { prisma },
    '@/lib/native-voice-food-management': { nativeVoiceFoodManagementIo: { userId: async () => requestUser } },
    '@/lib/food-log-categories': load('lib/food-log-categories.ts'),
    '@/lib/native-voice-food-copy': load('lib/native-voice-food-copy.ts', { crypto: { default: require('node:crypto') } }),
    '@/lib/native-voice-record-actions': load('lib/native-voice-record-actions.ts', {
      crypto: { default: require('node:crypto') }, 'next/server': {}, '@/lib/native-voice-resolved-food': {},
      '@/lib/native-voice-drink-label': {}, '@/lib/native-voice-health-intake-record-actions': {},
    }),
    '../../../../native/src/lib/mealPortions': portions, '../../../../native/src/lib/foodDiaryEntries': diary,
    '@/lib/food/nutrient-values': nutrients,
  })
  const submit = (overrides = {}) => POST({ json: async () => ({ ...body, ...overrides }) })
  reset()
  for (fail of ['create','favorite','second removal','snapshot']) {
    assert.equal((await submit()).status, 409)
    assert.deepEqual(records, original)
    assert.equal(library.length, 0)
  }
  fail = ''
  for (const patch of [{ ids: ['a','a'] }, { meal: 'dinner' }, { localDate: '2026-12-11' }]) {
    assert.notEqual((await submit(patch)).status, 200)
  }
  requestUser = 'someone else'
  assert.equal((await submit()).status, 409)
  requestUser = null
  assert.equal((await submit()).status, 401)
  requestUser = 'owner'
  records[0].nutrients.__waterLogId = 'linked'
  assert.equal((await submit()).status, 409)
  reset()
  records[0].items = null
  records[0].nutrients = { ...food, __portionScale: .5 }
  records[1].items = JSON.stringify([food])
  assert.equal((await submit()).status, 200)
  assert.equal(records[0].nutrients.calories, 250)
  reset()
  assert.equal((await submit()).status, 200)
  assert.equal(records.length, 1)
  assert.equal(records[0].images.connect.length, 1)
  assert.equal(records[0].images.connect[0].id, 'photo')
  assert.equal(records[0].items.length, 2)
  assert.equal(records[0].items[0].__amount, 50)
  assert.equal(records[0].items[1].__amount, 200)
  assert.equal(records[0].nutrients.calories, 250)
  assert.equal(records[0].nutrients.fiber, null)
  assert.equal(diary.normalizeFoodApiEntry(records[0]).nutrients.calories, 250)
  assert.equal(library[0].items[1].id, food.id)
  assert.deepEqual(JSON.parse(snapshot.category).foods.map(r => r.dbId), ['other','new'])
  assert.equal((await submit()).status, 409)
  assert.equal(records.length, 1)
}
async function favoriteFailures() {
  const source = read('app/api/user-data/route.ts')
  const block = source.slice(source.indexOf('const savingOnlyFavorites'), source.indexOf('// 7b. Handle food name overrides'))
  const handle = vm.runInNewContext(ts.transpile(`(async (data, prisma) => {
    const user = { id: 'fixture' }
    const request = { headers: { get: () => '' } }
    ${block}
    return 200
  })`, options), { NextResponse: { json: (_, options) => options.status } })
  const rejected = async () => { throw Error('Simulated storage failure') }
  const data = { favorites: [{ id: '1' }] }
  const healthGoal = { findFirst: rejected, findMany: async () => [], create: rejected }
  assert.equal(await handle(data, {healthGoal}), 500)
  healthGoal.findFirst = async () => null
  assert.equal(await handle(data, {healthGoal}), 500)
  healthGoal.create = async () => {}
  assert.equal(await handle(data, {healthGoal}), 200)
  healthGoal.findFirst = async () => ({category: JSON.stringify(data)})
  assert.equal(await handle({favorites: []}, {healthGoal}), 500)
  let confirmations = 0
  const ctx = vm.createContext({ favoriteWritePending: {current:false}, fetch: rejected, showQuickToast() {},
    updateUserData() {}, setFavorites() { confirmations++ } })
  extract('lib/food/save-favorites.ts', ctx, ['saveFoodFavorites'])
  extract('app/food/page.tsx', ctx, ['confirmFavoriteList'])
  assert.equal(await ctx.confirmFavoriteList([]), false)
  ctx.fetch = async () => ({ok:false})
  assert.equal(await ctx.confirmFavoriteList([]), false)
  assert.equal(confirmations, 0)
  ctx.fetch = async () => ({ok:true})
  assert.deepEqual(await Promise.all([ctx.confirmFavoriteList([]),ctx.confirmFavoriteList([])]), [true,false])
  assert.equal(confirmations, 1)
}
favoriteFailures().then(combine).then(() => console.log('PASS web favorite save failures and atomic combination with simulated storage')).catch(error => { console.error(error); process.exitCode = 1 })
