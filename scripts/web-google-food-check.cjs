// Exercise the real web interception and button handlers with no network or user data.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')

const field = 'googleFoodPhotoConsent'
const meal = '/api/analyze-food'
const fridge = '/api/chat/fridge'
const recipe = '/api/recipe-import'
const tick = () => new Promise(done => setImmediate(done))

function load(path, context = {}) {
  const code = ts.transpileModule(fs.readFileSync(path, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText
  const exports = {}
  vm.runInNewContext(code, { exports, ...context })
  return exports
}
const consent = load('lib/ai-consent-text.ts')
function mount(settings = {}) {
  const sent = []
  const permission = { version: consent.AI_SHARING_CONSENT_VERSION, granted: true, googleFoodPhotos: true, googleChatPhotos: true, ...settings }
  const window = {
    location: { href: 'https://helfi.ai/food', origin: 'https://helfi.ai' },
    fetch: async (url, init) => {
      if (url === '/api/ai-consent') {
        assert.equal(init.cache, 'no-store')
        return Response.json(permission)
      }
      sent.push({ url, body: init.body })
      return Response.json({ ok: true })
    },
  }
  let effect, index
  const hooks = []
  const jsx = (type, props) => ({ type, props })
  const imports = {
    'react/jsx-runtime': { jsx, jsxs: jsx },
    react: {
      useEffect: callback => { effect = callback },
      useRef: current => hooks[index++] ??= { current },
      useState(value) {
        const i = index++
        if (!(i in hooks)) hooks[i] = value
        return [hooks[i], next => { hooks[i] = next }]
      },
    },
    'next-auth/react': { useSession: () => ({ data: { user: { id: 'synthetic' } } }) },
    '@/lib/ai-consent-text': consent,
    '@/components/AiConsentModal': {
      default: 'AiConsentModal', hasSavedAiConsent: async () => permission.granted,
      saveAiConsent: async () => { permission.granted = true },
    },
  }
  const provider = load('components/providers/AiConsentProvider.tsx', {
    require: id => imports[id], URL, Request, Response, FormData, AbortController, setTimeout, clearTimeout,
    window, fetch: (...args) => window.fetch(...args),
  })
  const render = () => { index = 0; return provider.AiConsentProvider({ children: null }).props.children }
  render()
  const cleanup = effect()
  const modal = () => render().find(node => node?.type === 'dialog')
  function choose(label) {
    const dialog = modal()
    assert.ok(dialog, 'expected one-photo permission dialog')
    const [title, disclosure, buttons] = dialog.props.children
    assert.match(title.props.children, /Google Gemini/)
    assert.match(disclosure.props.children, /OpenAI Sol/)
    assert.match(disclosure.props.children, /this upload only/)
    assert.equal(buttons.props.children[0].props.children, 'Use Google Gemini')
    buttons.props.children.find(b => b.props.children === label).props.onClick()
  }
  const post = (url, body, signal) => window.fetch(url, { method: 'POST', body, signal })
  return { sent, permission, cleanup, choose, modal, post, globalDialog: () => render()[1].props }
}
function photo(url, values = {}, count = 1) {
  const form = new FormData()
  for (let i = 0; i < count; i++) {
    form.append(url === recipe ? 'images' : 'image', new Blob(['sample'], { type: 'image/jpeg' }), 'food.jpg')
  }
  for (const [key, value] of Object.entries(values)) form.set(key, value)
  return form
}

async function main() {
  const a = mount()
  for (const [url, fields] of [
    [meal, { analysisMode: 'meal', analysisRequestId: 'unique' }],
    [meal, { analysisMode: 'packaged', labelScan: '1' }],
    [fridge, { photoMode: 'menu', message: 'example' }],
    [recipe, {}],
  ]) {
    const original = photo(url, fields)
    const before = a.sent.length
    const first = a.post(url, original)
    await tick()
    assert.equal(a.sent.length, before, 'nothing uploaded while waiting')
    a.choose('Use Google Gemini')
    assert.equal((await first).status, 200)
    assert.deepEqual(a.sent.at(-1).body.getAll(field), ['2026-12-17'])
    assert.equal(original.has(field), false, 'never store consent on original upload')
    if (fields.analysisRequestId) {
      await a.post(url, original)
      assert.equal(a.sent.at(-1).body.get(field), '2026-12-17', 'lost-reply retry of same scan')
      original.set('analysisRequestId', 'next')
    }
    original.set(field, '2026-12-17')
    const next = a.post(url, original)
    await tick()
    a.choose('Use OpenAI only')
    await next
    assert.equal(a.sent.at(-1).body.has(field), false, 'never inherit prior consent')
  }
  const before = a.sent.length
  const one = a.post(recipe, photo(recipe))
  const two = a.post(fridge, photo(fridge))
  await tick()
  a.choose('Cancel')
  const cancelled = await one
  assert.equal(cancelled.status, 204)
  assert.equal(cancelled.headers.get('X-Helfi-Photo-Cancelled'), '1')
  await tick()
  a.choose('Use OpenAI only')
  await two
  assert.equal(a.sent.length, before + 1)
  assert.equal(a.sent.at(-1).url, fridge)
  assert.equal(a.sent.at(-1).body.has(field), false)

  for (const [url, body] of [
    [meal, photo(meal, { analysisHint: 'hint' })], [meal, photo(meal, { feedbackDown: 1 })],
    [meal, photo(meal, { barcode: '001234567890' })],
    [meal, photo(meal, { isReanalysis: true })], [fridge, photo(fridge, {}, 2)], [recipe, photo(recipe, {}, 2)],
    [recipe, '{"url":"example"}'], [meal, '{"text":"example"}'], ['/api/medical-images/chat', photo(meal)],
    ['/api/analyze-supplement-image', photo(meal)], ['/api/health-journal/extract-media', photo(meal)],
    ['/api/mood/journal/extract-media', photo(meal)], ['https://example.test/api/analyze-food', photo(meal)],
  ]) {
    await a.post(url, body)
    assert.equal(a.sent.at(-1).url, url)
    if (body instanceof FormData) assert.equal(a.sent.at(-1).body.has(field), false)
  }
  a.permission.googleChatPhotos = false
  await a.post(fridge, photo(fridge))
  assert.equal(a.sent.at(-1).body.has(field), false, 'diary rollout leaves chat alone')
  for (const flag of [false, undefined, 'true']) {
    a.permission.googleFoodPhotos = flag
    await a.post(meal, photo(meal, { [field]: '2026-12-17' }))
    assert.equal(a.sent.at(-1).body.has(field), false, 'only enabled by explicit boolean true')
  }
  a.cleanup()

  const b = mount({ granted: false })
  const denied = b.post(recipe, photo(recipe))
  await tick()
  assert.ok(b.globalDialog().open)
  assert.ok(!b.modal())
  b.globalDialog().onCancel()
  assert.equal((await denied).status, 403)
  const controller = new AbortController()
  const aborted = b.post(meal, photo(meal), controller.signal)
  await tick()
  await b.globalDialog().onAgree()
  await tick()
  assert.ok(b.modal())
  controller.abort()
  assert.equal((await aborted).status, 204)
  const switched = b.post(meal, photo(meal))
  await tick()
  assert.ok(b.modal())
  b.cleanup()
  assert.equal((await switched).status, 204)
  assert.equal(b.sent.length, 0)
  console.log('PASS: web one-photo choice, disabled feature, retries, exclusions, queued choices, global permission, cancellation and account changes.')
}
const timeout = setTimeout(() => { throw Error('Unexpected pending upload or prompt') }, 5000)
main().catch(error => { console.error(error); process.exitCode = 1 }).finally(() => clearTimeout(timeout))
