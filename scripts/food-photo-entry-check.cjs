// Run the real Add by photo handlers offline. No React mount, accounts, network or diary writes.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const read = file => fs.readFileSync(file, 'utf8')
const run = (source, context) => vm.runInContext(ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText, context)

function handlers(file, names, includeOpenMenu = false) {
  const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true)
  const found = new Map()
  function visit(node) {
    if (ts.isVariableDeclaration(node) && names.includes(node.name.getText(source))) {
      found.set(node.name.text, node.initializer.getText(source))
    }
    if (includeOpenMenu && ts.isCallExpression(node) && node.expression.getText(source) === 'useEffect') {
      const callback = node.arguments[0].getText(source)
      if (callback.includes('takeFoodPhoto(')) found.set('openMenu', callback)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  for (const name of [...names, ...(includeOpenMenu ? ['openMenu'] : [])]) {
    assert.ok(found.has(name), file + ' needs ' + name)
  }
  return [...found].map(([name, value]) => 'const ' + name + ' = ' + value).join('\n')
}

const add = handlers('app/food/add-ingredient/AddIngredientClient.tsx', ['addByPhoto'])
const diary = handlers('app/food/page.tsx', [
  'normalizeCategory', 'normalizeDrinkUnit', 'parseDrinkOverrideFromParams',
  'parseDrinkTypeFromParams', 'parseDrinkWaterLogIdFromParams', 'normalizeDrinkSweetenerChoice',
  'parseDrinkSweetenerFromParams', 'normalizeSweetenerUnit', 'parseDrinkSweetenerContextFromParams',
  'handlePhotoUpload', 'loadDiaryPhoto', 'buildFeedbackHint', 'analyzePhoto',
], true)
const handoff = read('lib/food-photo-handoff.ts')
const transport = read('native/src/lib/foodAnalysisRequest.ts')
const noop = () => {}
const selectedDate = '2026-12-16'
const category = 'dinner'

async function check(drink) {
  const file = new File(['sample'], 'private-fixture.jpg', { type: 'image/jpeg' })
  const received = []
  const locations = []
  const calls = []
  const jobId = 'photo-synthetic-001'
  const items = [{ name: 'Rice', calories: 180 }, { name: 'Parsley', calories: 1 }]
  const state = {}
  let now = 1000
  const context = vm.createContext({
    URL, URLSearchParams, File, FormData, Response, Headers, crypto: globalThis.crypto, exports: {}, selectedDate, category,
    searchParams: new URLSearchParams({ date: selectedDate, category, ...drink }),
    router: { push: path => locations.push(path) },
    triggerHaptic: noop, setError: noop, setPhotoLoading: noop, photoInputRef: { current: null },
    isAnalysisRoute: false, autoAnalyzeLabelPhoto: false, barcodeLabelFlow: null, analysisMode: 'auto',
    setSelectedDate: date => { state.date = date }, setSelectedAddCategory: meal => { state.meal = meal },
    openMenuKeyRef: {}, pendingDrinkOverrideRef: {}, pendingDrinkTypeRef: {},
    pendingDrinkWaterLogIdRef: {}, pendingDrinkSweetenerRef: {},
    setShowCategoryPicker: noop, setShowPhotoOptions: noop, setPhotoOptionsAnchor: noop,
    setPhotoOptionsPosition: noop, setPendingPhotoPicker: noop, setShowBarcodeScanner: noop,
    setShowFavoritesPicker: noop, setAnalysisMode: mode => { context.analysisMode = mode }, setAnalysisHint: noop,
    showQuickToast: message => { state.message = message },
    resetAnalysisFeedbackState: noop, setShowAiResult: noop, setIsEditingDescription: noop,
    setShowAddFood: value => { state.open = value },
    setPhotoPreview: preview => { state.preview = preview },
    setPhotoFile: photo => received.push(photo),
    setShowAnalysisModeModal: value => { state.choose = value },
    compressImage: async photo => photo,
    FileReader: class { readAsDataURL() { this.onload({ target: { result: 'preview' } }) } },
    window: { history: { replaceState: (_, __, url) => { state.next = url } } },
    // Let the real analysis request wait for two pending responses. Only the network is simulated.
    Date: { now: () => now }, setTimeout: (fn, ms) => { if (ms < 60_000) queueMicrotask(fn) }, clearTimeout: noop,
    fetch: async (path, init) => {
      calls.push({ path, init })
      if (calls.length <= 2) return Response.json({ status: 'pending', jobId }, { status: 202 })
      return Response.json({ success: true, analysis: 'Rice and parsley', items, healthWarning: 'Fixture warning' })
    },
    analysisHint: '', analysisSequenceRef: { current: 0 }, setIsAnalyzing: noop, setAnalysisPhase: noop,
    setAnalysisStartedAt: noop, setAnalysisElapsedSeconds: noop, setLastAnalysisDurationSeconds: noop,
    setAiDescription: noop, setAnalysisId: noop, setAnalysisFeedbackOverall: noop, setAnalysisFeedbackItems: noop,
    setFeedbackPrompt: noop, setFeedbackReasons: noop, setFeedbackComment: noop, setFeedbackError: noop,
    setHealthWarning: warning => { state.warning = warning },
    setHealthAlternatives: noop, setDietWarning: noop, setDietAlternatives: noop, setAnalyzedNutrition: noop,
    buildAnalysisHealthCheckKey: noop, maybeShowHealthCheckPromptFromAnalysis: noop,
    applyStructuredItems: result => { state.review = result; return { items: result } },
  })
  run(handoff, context)
  run(transport, context)
  run(add + '\n' + diary + '\nObject.assign(exports, { addByPhoto, openMenu, analyzePhoto, handlePhotoUpload })', context)
  const { addByPhoto, openMenu, stageFoodPhoto, takeFoodPhoto, analyzePhoto, handlePhotoUpload } = context.exports
  await addByPhoto(file)
  assert.equal(locations.length, 1)
  const location = new URL(locations[0], 'https://fixture.invalid')
  assert.equal(location.pathname, '/food')
  assert.equal(location.searchParams.get('open'), 'photo')
  assert.ok(!location.href.includes(file.name), 'the image stays in memory')
  const id = location.searchParams.get('photoId')
  assert.ok(id)
  assert.equal(takeFoodPhoto('wrong-id'), null)
  assert.equal(takeFoodPhoto(null), null)
  context.window.location = location
  await openMenu()
  await new Promise(resolve => setImmediate(resolve)) // the menu starts loadDiaryPhoto without awaiting it
  assert.deepEqual(received, [file])
  assert.equal(state.date, selectedDate)
  assert.equal(state.meal, category)
  assert.equal(state.open, true)
  assert.equal(state.choose, true, 'let the user choose and review before analysis')
  assert.equal(state.preview, 'preview')
  assert.equal(calls.length, 0, 'navigation must not analyze or save')
  assert.equal(takeFoodPhoto(id), null, 'a URL replay must never submit the same photo twice')
  assert.ok(state.next && !/[?&](open|photoId)=/.test(state.next))
  for (const [name, value] of Object.entries(drink)) assert.equal(location.searchParams.get(name), value, name)
  if (drink.waterLogId) {
    assert.equal(context.pendingDrinkWaterLogIdRef.current, drink.waterLogId)
    assert.equal(context.pendingDrinkOverrideRef.current.amountMl, 375)
    assert.equal(context.pendingDrinkSweetenerRef.current.grams, 10.5)
  }
  context.photoFile = received[0]
  await analyzePhoto()
  assert.deepEqual(calls.map(({ path, init }) => [path, init.method]), [
    ['/api/analyze-food', 'POST'], ...Array(2).fill(['/api/analyze-food/jobs/' + jobId, 'GET']),
  ])
  const form = calls[0].init.body
  assert.equal(form.get('forceFresh'), '1')
  assert.equal(form.get('analysisMode'), 'meal')
  assert.ok(form.get('analysisRequestId'))
  assert.equal(form.get('image').name, file.name)
  assert.deepEqual(state.review, items, 'only the complete result goes to review')
  assert.equal(state.warning, 'Fixture warning')
  const second = new File(['another'], 'another.jpg', { type: 'image/jpeg' })
  await handlePhotoUpload({ target: { files: [second] } })
  assert.deepEqual(received, [file, second], 'the original photo picker still works')
  const expired = stageFoodPhoto(file)
  now += 60_001
  context.openMenuKeyRef.current = null
  location.searchParams.set('photoId', expired)
  await openMenu()
  assert.ok(state.message, 'prompt for a new selection after an expired handoff')
  assert.equal(received.length, 2)
}

async function main() {
  await check({})
  await check({ drinkType: 'Tea', drinkAmount: '0.375', drinkUnit: 'l', waterLogId: 'test-water',
    drinkSweetener: 'honey', drinkSweetenerAmount: '1.5', drinkSweetenerUnit: 'tsp', drinkSweetenerGrams: '10.5' })
  console.log('PASS web Add by photo opens review once, retains meal, date and drink details, and does not save or analyze automatically.')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
