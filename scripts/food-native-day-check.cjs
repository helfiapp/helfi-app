#!/usr/bin/env node
// Exercise actual mobile handlers with synthetic storage and responses only.
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const source = fs.readFileSync('native/src/screens/TrackCaloriesScreen.tsx', 'utf8')
const ast = ts.createSourceFile('screen.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
assert.equal(ast.parseDiagnostics.length, 0)
const nodes = new Map()
function visit(node) {
  if (ts.isVariableDeclaration(node) && node.initializer) nodes.set(node.name.getText(ast), node.initializer.getText(ast))
  if (ts.isFunctionDeclaration(node) && node.name) nodes.set(node.name.text, node.getText(ast))
  ts.forEachChild(node, visit)
}
visit(ast)
const selected = ['loadAll', 'createFoodEntry', 'addFavoriteToDiary', 'onDayResult', 'runFavoriteEditSearch']
const code = ts.transpileModule([

  ...selected.map(name => 'var ' + name + ' = ' + nodes.get(name)),
].join('\n'), { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText
let state = {}
let activeDate = '2026-12-15'
const alerts = []
const inMemory = {
  useState: initial => {
    const slot = inMemory.slot
    if (!state[slot]) state[slot] = initial
    return [state[slot], next => { state[slot] = typeof next === 'function' ? next(state[slot]) : next }]
  },
  useCallback: fn => fn, session: { token: 'test' }, authHeaders: {},
  healthExerciseRevisionRef: { current: 0 }, refreshCreditBalance: async () => {},
  buildNativeAuthHeaders: () => ({}), API_BASE_URL: '', numberOrZero: v => Number(v) || 0,
  savedMealPortion: () => null, round1: n => n, roundTo: n => n, roundOptionalNutrient: n => n,
  optionalNutrient: n => n, normalizeFoodApiEntry: food => food, normalizeFavoriteList: foods => foods,
  setExpandedMeals() {}, closeFavoritesFlow() {}, markFavoriteAsUsed() {},
  setFoodAnalysisUsageCount() {}, setFoodAnalysisCostPerUse() {}, setFoodAnalysisUsageLabel() {},
  setDailyTargets() {}, setFavorites() {}, buildDailyTargetsFromUserData: d => d,
  Alert: { alert: (...args) => alerts.push(args) }, favoritesTargetMeal: 'dinner',
}
function day(selectedDate) {
  const context = vm.createContext({ ...inMemory, selectedDate, loadRequestIdRef: { current: 0 } })
  vm.runInContext(ts.transpileModule(nodes.get('useDiaryDayValue'), {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText, context)
  for (const [name, initial] of Object.entries({ Entries: [], ExerciseEntries: [], WaterEntries: [], ExerciseCalories: 0, DayStatus: 'loading', Loading: true })) {
    inMemory.slot = name
    context['set' + name] = context.useDiaryDayValue(context.loadRequestIdRef, initial)[1]
  }
  vm.runInContext(code, context)
  return context
}
const result = (body, ok = true) => ({ ok, json: async () => body })
const read = async (ctx, bad = '') => {
  ctx.fetch = async url => {
    if (url.includes(bad) && bad) return result({}, false)
    return result({ logs: [{ id: 'Food', localDate: ctx.selectedDate }], entries: [{ id: 'Water or exercise' }], exerciseCalories: 150 })
  }
  await ctx.loadAll({ onDayResult: ctx.onDayResult })
}
const value = name => state[name].value
async function main() {
  const search = day(activeDate)
  const pending = []
  let shown
  Object.assign(search, {
    editorSearchId: {current:0}, setFavoriteEditSearchResults: items => {shown = items},
    setFavoriteEditSearchLoading() {}, setFavoriteEditSearchError() {}, sortSearchResultsAz: items => items,
    fetch: async () => new Promise(resolve => pending.push(resolve)),
  })
  const old = search.runFavoriteEditSearch('packaged','rice')
  const latest = search.runFavoriteEditSearch('single','rice')
  pending[1](result({items:[{source:'usda'}]}))
  await latest
  pending[0](result({items:[{source:'packaged'}]}))
  await old
  assert.equal(shown[0].source,'usda')
  console.log('PASS delayed search cannot replace current category')
  const first = day(activeDate)
  await read(first)
  assert.equal(value('DayStatus'), 'ready')
  await read(first, 'water-log')
  assert.equal(value('DayStatus'), 'stale')
  assert.equal(value('Entries')[0].localDate, activeDate)
  assert.equal(value('ExerciseCalories'), 150)
  assert.equal(value('WaterEntries').length, 1)
  first.loadRequestIdRef.current = -1
  const second = day('2026-12-16')
  await read(second, 'food-log')
  assert.equal(value('DayStatus'), 'failed')
  first.setEntries([{ id: 'late save' }])
  first.setExerciseCalories(999)
  first.setWaterEntries([{ id: 'late water' }])
  for (const name of ['Entries', 'ExerciseEntries', 'WaterEntries']) assert.equal(value(name).length, 0)
  assert.equal(value('ExerciseCalories'), 0)
  await read(second)
  assert.equal(value('Entries')[0].localDate, second.selectedDate)
  assert.equal(value('DayStatus'), 'ready')
  console.log('PASS same-day refresh, failed date change, stale writes and retry')
  const item = { label: 'Rice', favorite: { id: 'meal', nutrients: { calories: 100 } } }
  for (const kind of ['success', 'offline', 'invalid']) {
    const ctx = day('2026-12-17')
    let post
    ctx.fetch = async () => new Promise((resolve, reject) => { post = { resolve, reject } })
    let refresh = 0
    ctx.loadAll = () => { refresh++ }
    const saving = ctx.addFavoriteToDiary(item)
    assert.equal(value('Entries').length, 1)
    if (kind === 'offline') post.reject(Error('synthetic network error'))
    else post.resolve(result(kind === 'success' ? { id: 'real' } : {}))
    await saving
    assert.equal(refresh, 1)
    assert.equal(value('Entries').length, kind === 'success' ? 1 : 0)
    if (kind === 'success') {
      assert.equal(value('Entries')[0].id, 'real')
      assert.equal(value('Entries')[0].nutrients.calories, 100)
      assert.equal(value('Entries')[0].nutrients.__allowDuplicate, true)
      assert.match(value('Entries')[0].nutrients.__clientId, /^copy-/)
    } else assert.equal(alerts.pop()[0], 'Save not confirmed')
  }
  console.log('PASS one favourite counted once, missing confirmation and network failure')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
