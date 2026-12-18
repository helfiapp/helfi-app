import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'

// Exercise the actual POST handlers with synthetic inputs. Never load an
// application import, server credentials, real wallet or network connection.
function compileRoute(name: string) {
  const file = 'app/api/' + name + '/route.ts'
  const ast = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
  const code = ast.statements
    .filter(node => !ts.isImportDeclaration(node) && !node.getText(ast).includes('getOpenAIClient =') &&
      !(ts.isFunctionDeclaration(node) && node.name?.text === 'getOpenAIClient'))
    .map(node => node.getText(ast).replace(/^export\s+/, '')).join('\n')
  return new vm.Script(ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText)
}

const routes = { recipe: compileRoute('recipe-import'), fridge: compileRoute('chat/fridge') }
const recipe = {
  title: 'Toast', servings: 2, prepMinutes: null, cookMinutes: 3,
  ingredients: ['2 slices of bread', '2 slices of bread', '1/2 tsp butter'], steps: ['Toast the bread.', 'Add butter.'],
}
const label = { status: 'ok', name: 'Toast', brand: null, serving_size: '1 slice',
  per_serving: { calories: 82, protein_g: 3, carbs_g: 15, fat_g: 1, fiber_g: null, sugar_g: 0 } }
class Photo {
  name = 'private-file.jpg'
  type = 'image/jpeg'
  async arrayBuffer() { return Buffer.from('synthetic') }
}

async function exercise(mode: string, scenario: string) {
  const isRecipe = mode === 'recipe'
  const calls: any[] = [], charges: number[] = [], logs: any[] = []
  let solImages = 0, suggestions = 0
  const valid = isRecipe ? recipe : mode === 'label' ? label : { type: mode, items: [{ name: 'Toast' }] }
  const reply = (model: string, value: any) => ({
    completion: { model, choices: [{ message: { content: JSON.stringify(value) } }] },
    promptTokens: 10, completionTokens: 20, costCents: 4,
  })
  const record = async (entry: any) => { logs.push(entry) }
  const noop = async () => {}
  const context: any = {
    Buffer, File: Photo, console: { error() {}, warn() {}, log() {} },
    NextResponse: { json: (data: any, opts: any) => ({ data, status: opts?.status ?? 200 }) },
    authOptions: {}, aiConsentRequiredResponse: async () => scenario === 'denied' ? { status: 403 } : null,
    getServerSession: async () => ({ user: { id: 'account', email: 'private@example.invalid' } }),
    getOpenAIClient: () => ({}), normalizeImageForAi: async (buffer: Buffer) => ({ buffer, mimeType: 'image/jpeg' }),
    resolveImageContentType: () => 'image/jpeg', RECIPE_IMPORT_PHOTO_CREDITS: 15,
    prisma: { user: { findUnique: async () => ({ id: 'account' }) } },
    CreditManager: class {
      async getWalletStatus() { return { totalAvailableCents: scenario === 'insufficient' ? 0 : 100 } }
      async chargeCents(amount: number) { charges.push(amount); return true }
    },
    logAiUsageEvent: record, logAIUsage: record,
    tryGoogleFoodPhoto: async (params: any) => {
      calls.push(params)
      if (scenario === 'safety') throw Object.assign(Error('hidden details'), { code: 'google_food_safety' })
      if (scenario === 'unavailable') return null
      if (scenario === 'invalid') return reply('google-test', isRecipe ? { ...recipe, steps: [] } :
        mode === 'label' ? { ...label, per_serving: { calories: 'bad' } } : { type: mode, items: [null] })
      return reply('google-test', valid)
    },
    runChatCompletionWithLogging: async () => { solImages++; return reply('sol-test', valid).completion },
    chatCompletionWithCost: async (_client: unknown, params: any) => {
      if (JSON.stringify(params).includes('image_url')) { solImages++; return reply('sol-test', valid) }
      suggestions++
      return reply('sol-test', 'Suggestions')
    },
    normalizeChatContext: () => 'context', isSubscriptionActive: () => true, ensureTalkToAITables: noop,
    listThreads: async () => [{ id: 'thread', title: 'title' }], getThreadChargeStatus: async () => true,
    buildFoodDiarySnapshot: async () => ({ hidden: 'private-diary' }), lookupFoodNutrition: async () => [],
    appendMessage: noop, updateThreadFoodContext: noop,
  }
  routes[isRecipe ? 'recipe' : 'fridge'].runInNewContext(context)
  const fields: Record<string, string | null> = {
    message: 'private-note', photoMode: mode, googleFoodPhotoConsent:
      scenario === 'absent' ? null : scenario === 'declined' ? 'no' : '2026-12-17',
  }
  const result = await context.POST({
    headers: { get: () => 'multipart/form-data' },
    formData: async () => ({
      get: (key: string) => fields[key] ?? null,
      getAll: () => scenario === 'multiple' ? [new Photo(), new Photo()] : [new Photo()],
    }),
  })
  const name = mode + ' / ' + scenario
  const code = ({ safety: 422, denied: 403, insufficient: 402 } as Record<string, number>)[scenario] || 200
  assert.equal(result.status, code, name)
  const eligible = !['absent', 'declined', 'denied', 'insufficient', 'multiple'].includes(scenario)
  assert.equal(calls.length, eligible ? 1 : 0, name)
  if (eligible) {
    const call = calls[0]
    assert.deepEqual(Object.keys(call).sort(), ['consent', 'imageDataUrl', 'instruction', 'json', 'maxTokens', 'scope', ...(isRecipe ? [] : ['source']), 'userId'])
    if (!isRecipe) assert.equal(call.source, 'chat')
    assert.equal(call.scope, isRecipe ? 'recipe' : mode === 'label' ? 'label' : 'fridge')
    assert.equal(call.consent, '2026-12-17')
    assert.match(call.imageDataUrl, /^data:image\/jpeg;base64,/)
    assert.doesNotMatch(JSON.stringify(call), /private|https?:\/\//i)
  }
  assert.equal(solImages, code === 200 && scenario !== 'valid' ? 1 : 0, name)
  assert.equal(suggestions, code === 200 && !isRecipe ? 1 : 0, name)
  assert.deepEqual(charges, code === 200 ? [isRecipe ? 15 : scenario === 'multiple' ? 20 : 10] : [], name)
  const attempts = logs.filter(entry => entry.model === 'google-test')
  assert.equal(attempts.length, ['valid', 'invalid'].includes(scenario) ? 1 : 0, name)
  if (attempts.length) {
    assert.equal(attempts[0].costCents, 4)
    assert.equal(attempts[0].success, scenario === 'valid')
    assert.doesNotMatch(JSON.stringify(attempts[0]), /private|base64|hidden details/)
  }
  if (!isRecipe && code === 200) assert.equal(logs.length, scenario === 'invalid' ? 3 : 2, name)
  if (isRecipe && code === 200) assert.equal(result.data.recipe.ingredients.length, 2, name)
}

async function main() {
  for (const mode of ['recipe', 'label', 'meal', 'menu', 'inventory']) {
    for (const scenario of ['valid', 'invalid', 'unavailable', 'safety', 'absent', 'declined', 'denied', 'insufficient', 'multiple']) {
      await exercise(mode, scenario)
    }
  }
  console.log('PASS 45 offline recipe and fridge checks covering privacy, fallback, charges, usage and safety')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
