// Run the native photo handlers with synthetic files, permission replies and button presses.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const read = file => fs.readFileSync(file, 'utf8')
const run = (source, context) => vm.runInContext(ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022 },
}).outputText, context)

function handlers(file, names) {
  const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true)
  const found = []
  function visit(node) {
    if (ts.isVariableDeclaration(node) && names.includes(node.name.getText(source))) {
      found.push('const ' + node.getText(source))
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  assert.equal(found.length, names.length)
  return found.join('\n')
}

const consent = read('native/src/lib/aiConsent.ts').replace(/^import .*$/gm, '').replace(/^export /gm, '')
const diary = handlers('native/src/screens/TrackCaloriesScreen.tsx', [
  'createFromImage', 'createFromImageForFavoriteEditor', 'doImportRecipeFromPhoto',
])
const ingredient = handlers('native/src/screens/AddIngredientScreen.tsx', ['addByPhoto'])
const noop = () => {}
const image = { uri: 'file:///synthetic.jpg' }
const active = { token: 'fixture' }
const enabled = { version: '2026-10-04', granted: true, googleFoodPhotos: true }
const field = 'googleFoodPhotoConsent'

async function simulate(handler, options = {}) {
  let session = active
  const requests = [], dialogs = [], checks = []
  const send = async (url, { body }) => {
    requests.push({ url, body })
    return { ok: false, json: async () => ({ error: 'End of test upload' }) }
  }
  const context = vm.createContext({
    session, getCurrentNativeAuthSession: () => session,
    AbortController, setTimeout, clearTimeout, API_BASE_URL: '', buildNativeAuthHeaders: () => ({}),
    Alert: { alert: (title, message, buttons, config) => {
      if (!title.includes('Gemini')) return
      dialogs.push({ title, message })
      if (options.switchAccount) session = { ...active }
      if (options.choice === 'dismiss') config.onDismiss()
      else buttons.find(button => button.text === (options.choice || 'Use Google Gemini')).onPress()
    } },
    fetch: async (url, init) => {
      if (url !== '/api/ai-consent') return send(url, init)
      checks.push(init)
      if (options.unavailable) throw Error('Offline')
      return { ok: true, status: 200, json: async () => ({ ...enabled, ...options.data }) }
    },
    FormData: class { fields = []; append(key, value) { this.fields.push([key, value]) } },
    ImagePicker: {
      requestMediaLibraryPermissionsAsync: async () => ({ granted: true }),
      launchImageLibraryAsync: async () => ({ canceled: false, assets: [image] }),
    },
    prepareFoodPhotoForUpload: async asset => asset,
    requestFoodAnalysis: send, favoritesTargetMeal: 'lunch', targetMeal: 'lunch',
    setPhotoPreviewUri: noop, setPhotoLoading: noop, setAnalysingPhoto: noop, setFavoriteEditPhotoLoading: noop,
    importingRecipe: {}, importRecipePhotoAssets: Array(options.count || 1).fill(image),
    setImportRecipeLoading: noop, setImportRecipeError: noop,
  })
  run(consent + '\n' + diary + '\n' + ingredient +
    '\nthis.upload = ' + handler + ';', context)
  // The standard OpenAI gate is independently exercised in ai-consent-check.
  context.requestAiDataSharingPermission = async () => !options.declineAI
  for (let n = 0; n < (options.times || 1); n++) await context.upload('library', 'dinner')
  assert.ok(checks.every(check => !check.body && !check.method), 'choice is never persisted')
  return { requests, dialogs, checks }
}

async function main() {
  for (const name of ['createFromImage', 'createFromImageForFavoriteEditor', 'addByPhoto', 'doImportRecipeFromPhoto']) {
    const recipe = name === 'doImportRecipeFromPhoto'
    const optedIn = await simulate(name, { times: 2 })
    assert.equal(optedIn.requests.length, 2, name)
    assert.equal(optedIn.dialogs.length, 2, 'ask separately for each upload')
    for (const { url, body } of optedIn.requests) {
      assert.equal(url, recipe ? '/api/recipe-import' : '/api/analyze-food')
      assert.deepEqual(body.fields.filter(([key]) => key === field), [[field, '2026-12-17']])
      assert.deepEqual(body.fields.filter(([key]) => key === (recipe ? 'images' : 'image')), [[recipe ? 'images' : 'image', image]])
    }
    for (const options of [{ choice: 'Use OpenAI only' }, { unavailable: true },
      ...[false, undefined, 'true'].map(flag => ({ data: { googleFoodPhotos: flag } }))]) {
      const result = await simulate(name, options)
      assert.equal(result.dialogs.length, options.choice ? 1 : 0)
      assert.equal(result.requests.length, 1)
      assert.ok(!result.requests[0].body.fields.some(([key]) => key === field))
    }
    for (const options of [{ choice: 'Cancel' }, { choice: 'dismiss' }, { switchAccount: true },
      { data: { granted: false } }, { data: { version: 'old' } }, { declineAI: true }]) {
      assert.equal((await simulate(name, options)).requests.length, 0, name)
    }
  }
  const batch = await simulate('doImportRecipeFromPhoto', { count: 2 })
  assert.equal(batch.dialogs.length, 0)
  assert.deepEqual(batch.requests[0].body.fields.map(([key]) => key), ['images', 'images'])
  console.log('PASS native food photos and recipe imports. One-time choice, original permission, fallback, cancellation, account change and multiple photos.')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
