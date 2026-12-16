// Exercise the actual diary handlers with synthetic replies. No network or wallet.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')

const web = fs.readFileSync('app/food/page.tsx', 'utf8')
const native = fs.readFileSync('native/src/screens/TrackCaloriesScreen.tsx', 'utf8')
const nutrients = fs.readFileSync('native/src/lib/nutrientValues.ts', 'utf8')
function block(text, start, end) {
  const a = text.indexOf(start)
  const b = text.indexOf(end, a)
  assert(a >= 0 && b > a, start)
  return text.slice(a, b)
}

const webHandlers =
  block(web, 'const lookupBarcodeAndAdd =', 'const barcodeDetectLockRef =') +
  block(web, 'const handleBarcodeDetected =', 'const toggleTorch =') +
  '\n({lookup: submitManualBarcode, scan: handleBarcodeDetected})'
const phoneHandlers =
  block(nutrients, 'function optionalNutrient(', 'export function readOptionalNutrient') +
  block(native, 'const closeBarcode =', 'const openBarcodeFromFavoritesSearch =') +
  block(native, 'const lookupBarcode =', 'const captureBarcodePhoto =') +
  block(native, 'const saveBarcodeLabel =', 'const createFromImage =') +
  '\n({lookup: lookupBarcode, scan: handleBarcodeScanned, save: saveBarcodeLabel, close: closeBarcode, add:addBarcodeFood, change:changeBarcodePortion})'

function exercise(phone, reply, extra = {}) {
  const requests = [], errors = [], products = [], labels = []
  const code = '1234567890123'
  const noop = () => {}
  const context = {
    barcodeCode: code, barcodeValue: code, barcodeFood: null, barcodeManualInputOpen: false, barcodeLoading: false,
    barcodeRequestRef: { current: null }, barcodeScanLockRef: { current: false },
    barcodeLookupInFlightRef: { current: false }, barcodeDetectLockRef: { current: false },
    barcodeScanArmedRef: { current: true }, barcodeActionRef: { current: null }, barcodeReplaceTargetRef: { current: null },
    barcodeLabelCalories: '120', barcodeLabelProtein: '5', barcodeLabelCarbs: '25', barcodeLabelFat: '0',
    barcodeLabelName: 'Test', barcodeLabelBrand: '', barcodeLabelServing: '100 g', barcodeLabelFiber: '', barcodeLabelSugar: '0',
    session: { token: true }, authHeaders: {}, API_BASE_URL: '', buildNativeAuthHeaders: () => ({}),
    Alert: { alert: (title, message) => errors.push(title + ' ' + message) },
    extractLookupCodeFromScan: raw => raw, buildBarcodeEntrySource: food => food, buildFavoritePreview: item => item,
    window: { dispatchEvent: noop }, Event, stopBarcodeScanner: noop, refreshCreditBalance: noop,
    setBarcodeStatus: noop, setBarcodeStatusHint: noop, setBarcodeOpen: noop, setShowBarcodeScanner: noop,
    setBarcodeError: e => e && errors.push(e), setBarcodeLabelFlow: noop, setShowFavoritesPicker: noop,
    setShowManualBarcodeInput: noop, setBarcodeManualInputOpen: noop, setBarcodeLoading: noop,
    setBarcodeFood: value => value && products.push(value.name), setFavoriteActionModal: value => products.push(value.label),
    setBarcodeLabelOpen: value => value && labels.push(true), setShowBarcodeLabelPrompt: value => value && labels.push(true),
    setBarcodeCode: noop, setBarcodeValue: noop, setBarcodeLabelName: noop, setBarcodeLabelBrand: noop,
    setBarcodeLabelServing: noop, setBarcodeLabelCalories: noop, setBarcodeLabelProtein: noop, setBarcodeLabelCarbs: noop,
    setBarcodeLabelFat: noop, setBarcodeLabelFiber: noop, setBarcodeLabelSugar: noop,
    fetch: async (url, init) => {
      requests.push({ url, body: init?.body && JSON.parse(init.body) })
      return reply(url)
    },
    ...extra,
  }
  const js = ts.transpileModule(phone ? phoneHandlers : webHandlers, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText
  const {lookup, scan, save, close, add, change} = vm.runInNewContext(js, context)
  return { requests, errors, products, labels, lookup, scan: () => scan(phone ? {data: code} : code), save, close, add, change }
}

const success = url => url === '/api/barcode/label' ? Response.json({success:true}) : Response.json({ found: true, food: { name: 'Test' } })
async function main() {
  for (const phone of [false, true]) {
    const first = exercise(phone, success)
    const work = first.lookup()
    first.scan()
    await Promise.all([work, first.lookup()])
    first.scan()
    assert.equal(first.requests.length, 1)
    assert.deepEqual(first.products, ['Test'])
    for (const [status, message] of [[401, /sign in/i], [402, /3 credits/], [503, /check your credits/i], [200, /check your credits/i], [0, /check your credits/i]]) {
      const test = exercise(phone, () => {
        if (!status) throw new Error('Lost reply')
        return Response.json({}, {status})
      })
      test.scan()
      test.scan()
      await new Promise(resolve => setImmediate(resolve))
      test.scan()
      assert.equal(test.requests.length, 1)
      assert.equal(test.labels.length, 0)
      assert.equal(test.errors.length, 1)
      assert.match(test.errors[0], message)
    }
    for (const status of [404, 422]) {
      const test = exercise(phone, () => Response.json({found:false}, {status}))
      await test.lookup()
      assert.equal(test.labels.length, 1)
      assert.equal(test.products.length, 0)
    }
  }
  let draft, posted = 0
  const product = exercise(true, success, {
    barcodeFood:{id:42,name:'Beans',barcode:'12345678'}, barcodeTargetMeal:'dinner', barcodeUsageMode:'diary',
    openNativeMealBuilder:(meal,item) => {draft = {meal,item}}, setFavoriteEditExpandedItemId() {},
    buildFavoriteAdjustItemFromSearchFood: value => value, numberOrZero:v=>Number(v)||0,
    createFoodEntry:async () => { posted++; return true },
  })
  product.change()
  assert.equal(draft.meal,'dinner')
  assert.equal(draft.item.items[0].barcode,'12345678')
  assert.equal(posted,0)
  await Promise.all([product.add(),product.add()])
  assert.equal(posted,1)
  const closed = exercise(true, success)
  const pending = closed.lookup()
  closed.close()
  await pending
  assert.equal(closed.products.length, 0)
  for (const allZero of [false, true]) {
    const test = exercise(true, success, allZero ? { barcodeLabelCalories: '0', barcodeLabelProtein: '0', barcodeLabelCarbs: '0' } : {})
    await Promise.all([test.save(), test.save()])
    assert.equal(test.requests.length, 1)
    assert.equal(test.requests[0].url, '/api/barcode/label')
    const { calories, protein_g, carbs_g, fat_g, fiber_g, sugar_g } = test.requests[0].body.item
    assert.deepEqual([calories, protein_g, carbs_g, fat_g, fiber_g, sugar_g], allZero ? [0,0,0,0,null,0] : [120,5,25,0,null,0])
    assert.match(test.errors[0], /Barcode saved/)
    assert.deepEqual(test.products, ['Test'])
  }
  const unconfirmed = exercise(true, () => Response.json({}))
  await unconfirmed.save()
  assert.equal(unconfirmed.requests.length, 1)
  assert.equal(unconfirmed.errors.length, 1)
  const blank = exercise(true, success, {barcodeLabelFat: ' '})
  await blank.save()
  assert.equal(blank.requests.length, 0)
  assert.equal(blank.errors.length, 1)
  console.log('PASS web and phone barcode handlers, repeated taps and frames, lost replies, error routing, label validation and recorded zeros')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
