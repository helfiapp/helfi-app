// Runs the real handlers against in-memory dependencies. No accounts, AI, storage or DB calls.
// --public also queries the three public product directories with fixed example terms.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
const vm = require('node:vm')
const { test } = require('node:test')

function load(path, deps = {}, globals = {}) {
  // Replace only the client factory with an inert object. The handler and guards run intact.
  const source = fs.readFileSync(path, 'utf8').replace(/function getOpenAIClient\(\) \{[\s\S]*?\n\}/, 'function getOpenAIClient() { return {} }')
  const code = ts.transpileModule(source, { compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true,
  } }).outputText
  const exports = {}
  vm.runInNewContext(code, {
    exports, URL, AbortController, setTimeout, clearTimeout, console: { warn() {}, error() {} },
    process: { env: {} }, ...globals,
    require(name) { assert.ok(name in deps, name); return deps[name] },
  }, { filename: path })
  return exports
}
const review = load('lib/interaction-review.ts')
const consentText = load('lib/ai-consent-text.ts')
class AiConsentError extends Error { code = 'ai_consent_required' }
const next = { NextResponse: { json: (body, init) => ({ status: init?.status || 200, body }) } }
const item = name => ({ name, dosage: '1 unit', timing: ['morning: 1 unit'], scheduleInfo: 'Mon, Wed' })
const inputs = { supplements: [item('Vitamin K2')], medications: [item('Warfarin')] }
const output = { complete: true, products: { p1: 'reviewed', p2: 'reviewed' }, interactions: [] }
const choice = (body = output) => ({ finish_reason: 'stop', message: { content: JSON.stringify(body) } })

for (const [a, b, severity] of [
  ['Marevan', 'Vitamin K2', 'high'], ['Warfarin', 'Vit K-1', 'high'],
  ['St. John’s Wort', 'Coumadin', 'high'], ['Hypericum perforatum', 'Zoloft', 'high'],
  ['Aspirin', 'Warfarin', 'high'], ['Warfarin', 'Ibuprofen', 'high'],
  ['Ferrous sulphate', 'Levothyroxine', 'medium'], ['Synthroid', 'Calcium carbonate', 'medium'],
  ['Calcium citrate', 'Iron', 'medium'], ['Iron', 'Levodopa', 'medium'],
  ['Levothyroxine', 'Atorvastatin calcium', undefined], ['Iron-free tablets', 'Calcium', undefined],
  ['Vitamin D3', 'Warfarin', undefined], ['Vitamin K', 'Warfaring', undefined],
]) test('Selected pair in both directions: ' + a + ' / ' + b, () => {
  for (const [left, right] of [[a, b], [b, a]]) {
    const result = review.knownInteractionCautions([item(left)], [item(right)])
    assert.equal(result.length, severity ? 1 : 0)
    assert.equal(result[0]?.severity, severity)
    if (severity) assert.match(result[0].source, /^https:\/\//)
  }
})

test('Saved review matching includes repeated entries, dose, time, schedule and product category', () => {
  const saved = { supplementsAnalyzed: [item('Calcium'), item('Iron')], medicationsAnalyzed: [item('Levothyroxine')] }
  const matches = (s, m = saved.medicationsAnalyzed) => review.interactionReviewMatches(saved, s, m)
  assert.ok(matches([item('IRON'), { ...item('Calcium'), id: 'changed', imageUrl: 'other' }]))
  for (const change of [{ name: 'Zinc' }, { dosage: '2 units' }, { timing: ['evening'] }, { scheduleInfo: 'Daily' }]) {
    assert.equal(matches([{ ...item('Iron'), ...change }, item('Calcium')]), false)
  }
  assert.equal(matches([item('Iron'), item('Iron')]), false)
  assert.equal(matches(saved.medicationsAnalyzed, saved.supplementsAnalyzed), false)
  assert.equal(review.interactionReviewMatches(null, [], []), false)
})

test('Partial, malformed, truncated, refused or ungrounded results do not become low risk', () => {
  for (const invalid of [
    {}, choice(null), choice('No risk'), choice({}), { ...choice(), finish_reason: 'length' },
    { ...choice(), message: { ...choice().message, refusal: 'declined' } },
    { ...choice(), message: { content: '{' } },
    ...[{ overallRisk: "high" }, { products: {p1:'reviewed'} }, { products:{p1:'reviewed',p3:'reviewed'} }, { products:{p1:'reviewed',p2:'unclear'} }, { complete: false }, { interactions: null },
      ...[{ firstId: 1 }, { secondId: 3 }, { severity: 'important' }, { description: '' }].map(change => ({
        interactions: [{ firstId: 2, secondId: 1, severity: 'high', description: 'Possible interaction', ...change }],
      }))].map(change => choice({ ...output, ...change })),
  ]) assert.equal(review.parseReview(invalid, inputs.supplements, inputs.medications), null)
})

test('Known cautions cannot be suppressed by the model and duplicate pairs do not multiply', () => {
  const pair = { firstId: 2, secondId: 1, description: 'Model answer', severity: 'MEDIUM' }
  const result = review.parseReview(choice({ ...output, interactions: [pair] }), inputs.supplements, inputs.medications)
  assert.equal(result.overallRisk, 'high')
  assert.equal(result.interactions.length, 1)
  assert.match(result.interactions[0].description, /vitamin K/)
  const other = review.parseReview(choice({ ...output, interactions: [pair] }), [item('One')], [item('Two')])
  assert.equal(other.interactions[0].substance1, 'Two')
  assert.equal(other.overallRisk, 'medium')
})

function fixture() {
  let lock = Promise.resolve()
  const state = { premium: true, free: 1, wallet: 10, rows: [], counters: 0, calls: 0, payment: 4, output: choice(), photos: [], consent: true, session: true }
  const recent = async ({ where }) => state.rows.filter(row => row.userId === where.userId && row.createdAt >= where.createdAt.gte)
  const prisma = {
    user: { findUnique: async () => ({ id: 'account', creditTopUps: [], subscription: state.premium }) },
    interactionAnalysis: { findMany: recent },
    file: {
      findMany: async ({ where }) => {
        state.filter = where
        return [{ id: 'owned', cloudinaryId: 'supplement-images/account/owned' }]
      },
      deleteMany: async args => { state.removed = args.where },
    },
    supplement: { updateMany: async args => { state.cleared = args.where } },
    medication: { updateMany: async () => {} }, healthGoal: { findMany: async () => [] },
    $transaction: body => {
      const run = lock.then(async () => {
        const next = { wallet: state.wallet, free: state.free, rows: [...state.rows], counters: state.counters }
        const result = await body({
          $executeRaw: async (query, id) => {
            assert.equal(id, 'account')
            if (query[0].includes('pg_advisory_xact_lock')) return
            assert.match(query[0], /freeInteractionAnalysisRemaining/)
            assert.ok(state.checkedConsent)
            return next.free > 0 ? next.free-- : 0
          },
          $queryRaw: async (query, id) => {
            assert.equal(id, 'account')
            assert.match(query[0], /AiDataSharingConsent/)
            assert.match(query[1], /FOR SHARE/)
            state.checkedConsent = true
            return [{ granted: !state.withdrawn, version: state.oldVersion ? 'old' : consentText.AI_SHARING_CONSENT_VERSION }]
          },
          next,
          user: {
            updateMany: async args => { assert.ok(args.where.OR); return { count: 1 } },
            update: async () => { next.counters++ },
          },
          interactionAnalysis: {
            findMany: recent,
            create: async ({ data }) => {
              if (state.failSave) throw Error('mock failure')
              const row = { ...data, id: 'saved' + next.rows.length, createdAt: new Date() }
              next.rows.push(row)
              return row
            },
          },
        })
        Object.assign(state, next)
        return result
      })
      lock = run.catch(() => {})
      return run
    },
  }
  class CreditManager {
    async getWalletStatus() { return { totalAvailableCents: state.wallet } }
    async chargeFoodJobInTransaction(amount, tx) {
      assert.ok(state.checkedConsent)
      if (state.lostFunds || tx.next.wallet < amount) return false
      tx.next.wallet -= amount
      return true
    }
  }
  const route = load('app/api/analyze-interactions/route.ts', {
    'next/server': next, 'next-auth': { getServerSession: () => state.session && { user: { email: 'test@example.invalid' } } },
    '@/lib/auth': {}, '@/lib/prisma': { prisma }, '@/lib/interaction-review': review,
    '@/lib/ai-consent-text': consentText,
    '@/lib/ai-consent': {
      AiConsentError, getAiConsentRequestUserId: () => state.otherAccount ? 'someone-else' : 'account',
      aiConsentRequiredResponse: () => !state.consent && { status: 403 },
    },
    '@/lib/credit-system': { CreditManager, CREDIT_COSTS: { INTERACTION_ANALYSIS: 3 } },
    '@/lib/free-credits': { hasFreeCredits: () => state.free > 0 }, '@/lib/subscription-utils': { isSubscriptionActive: v => v },
    '@/lib/cost-meter': { capMaxTokensToBudget: () => 2000 }, '@/lib/server-call-tracker': { logServerCall: async () => {} },
    '@/lib/ai-usage-logger': { logAIUsage: async () => {} }, '@/lib/blob-paths': load('lib/blob-paths.ts'),
    '@/lib/object-storage': { isObjectStorageConfigured: () => true, del: async paths => state.photos.push(...paths) },
    cloudinary: {}, openai: class {},
    '@/lib/metered-openai': { chatCompletionWithCost: async (_, params, context) => {
      state.calls++
      state.params = params
      state.context = context
      if (state.unavailable) throw Error('unavailable')
      const usage = state.missingUsage ? undefined : { prompt_tokens: 100, completion_tokens: 300 }
      return { completion: { choices: [state.output], usage }, costCents: state.payment, promptTokens: 100, completionTokens: state.partialUsage ? 0 : 300 }
    } },
  })
  // Evaluate the handler with a dummy client. No process environment or client SDK is used.
  return { state, post: (body = inputs) => route.POST({ json: async () => body }) }
}

test('Paid SDK retries are disabled at construction', () => {
  assert.match(fs.readFileSync('app/api/analyze-interactions/route.ts', 'utf8'), /new OpenAI\(\{\s*maxRetries:\s*0,/)
})

test('Two supplements without medication receive a complete review and one charge on retry', async () => {
  const { state, post } = fixture()
  const data = { supplements: [item('Calcium'), item('Iron')], medications: [] }
  const result = await post(data)
  assert.equal(result.status, 200)
  assert.equal(result.body.analysis.reviewComplete, true)
  assert.equal((await post(data)).body.analysisId, result.body.analysisId)
  assert.equal(state.calls, 1)
  assert.equal(state.counters, 1)
  assert.equal(state.rows.length, 1)
  assert.equal(state.rows[0].supplementsAnalyzed.length, 2)
  assert.equal(state.rows[0].medicationsAnalyzed.length, 0)
})

test('No AI call without consent, login, valid inputs or credits', async () => {
  const { state, post } = fixture()
  state.consent = false
  assert.equal((await post()).status, 403)
  state.consent = true
  state.session = false
  assert.equal((await post()).status, 401)
  state.session = true
  for (const invalid of [null, {}, { supplements: [], medications: [] }, { ...inputs, medications: [null] }, { ...inputs, medications: [item('Unknown medication')] }]) {
    assert.equal((await post(invalid)).status, 400)
  }
  state.otherAccount = true
  assert.equal((await post()).status, 403)
  state.otherAccount = false
  state.wallet = 2
  assert.equal((await post()).status, 402)
  state.premium = false
  state.free = 0
  assert.equal((await post()).status, 402)
  assert.equal(state.calls, 0)
})

test('Withdrawal during generation, outdated consent or missing usage prevents payment, saving and free-use consumption', async () => {
  for (const premium of [true, false]) {
    for (const [change, status] of [[{ withdrawn: true }, 403], [{ oldVersion: true }, 403], [{ missingUsage: true }, 502], [{ partialUsage: true }, 502], [{ payment: NaN }, 502]]) {
      const { state, post } = fixture()
      Object.assign(state, change, { premium })
      assert.equal((await post()).status, status)
      assert.equal(state.calls, 1)
      assert.equal(state.wallet, 10)
      assert.equal(state.free, 1)
      assert.equal(state.counters + state.rows.length, 0)
    }
  }
})

test('Provider error, invalid review, lost funds and failed save do not consume credits or publish', async () => {
  for (const [change, status] of [[{ unavailable: true }, 500], [{ output: choice({}) }, 502], [{ lostFunds: true }, 402], [{ failSave: true }, 500], [{ failSave: true, premium: false }, 500]]) {
    const { state, post } = fixture()
    Object.assign(state, change)
    assert.equal((await post()).status, status)
    assert.equal(state.wallet, 10)
    assert.equal(state.free, 1)
    assert.equal(state.counters + state.rows.length, 0)
  }
})

for (const premium of [false, true]) test('Concurrent requests, retries and changed dose, paid = ' + premium, async () => {
  const { state, post } = fixture()
  state.premium = premium
  const results = await Promise.all([post(), post(), post()])
  assert.ok(results.every(r => r.status === 200 && r.body.analysisId === 'saved0' && r.body.analysis.overallRisk === 'high'))
  assert.equal(state.calls, 1)
  const calls = state.calls
  assert.equal((await post()).body.analysisId, 'saved0')
  assert.equal(state.calls, calls)
  assert.equal(state.rows.length, 1)
  assert.equal(state.wallet, premium ? 6 : 10)
  assert.equal(state.free, premium ? 1 : 0)
  assert.equal(state.counters, 1)
  const changed = await post({ ...inputs, medications: [{ ...item('Warfarin'), dosage: '2 units' }] })
  assert.equal(changed.status, premium ? 200 : 402)
  assert.equal(state.rows.length, premium ? 2 : 1)
})

test('Photo cleanup only addresses owned submitted records, and never sends image URLs to AI or history', async () => {
  const { state, post } = fixture()
  const imageUrl = JSON.stringify({ front: 'supplement-images/account/owned', back: 'supplement-images/other/foreign' })
  const response = await post({ ...inputs, supplements: [{ ...item('Vitamin K2'), imageUrl }] })
  assert.equal(response.status, 200)
  assert.equal(state.context.userId, 'account')
  assert.match(state.params.messages[1].content, /Mon, Wed/)
  assert.doesNotMatch(JSON.stringify([state.params, state.rows]), /supplement-images/)
  assert.deepEqual(state.photos, ['supplement-images/account/owned'])
  assert.equal(state.filter.uploadedById, 'account')
  assert.equal(state.removed.uploadedById, 'account')
  assert.equal(state.cleared.imageUrl.in[0], imageUrl)
})

function searchFixture(fetch) {
  const names = load('lib/health-intake-review-match.ts', {
    '@/lib/prisma': {}, '@/lib/supplement-catalog-db': {}, '@/lib/medication-catalog-db': {},
  }, { fetch })
  return kind => {
    const route = load('app/api/' + kind + '-search/route.ts', {
      'next/server': next, '@/lib/health-intake-review-match': names,
    })
    return async q => (await route.GET({ url: 'https://example.invalid/?q=' + encodeURIComponent(q) })).body.results
  }
}
const response = data => ({ ok: true, json: async () => data })

test('Duplicate RxNorm names trigger fallback, preserving unique names and sources', async () => {
  const urls = []
  const search = searchFixture(async url => {
    urls.push(url)
    if (url.includes('approximateTerm')) return response({ approximateGroup: { candidate: Array(8).fill({ name: 'warfarin' }) } })
    if (url.includes('drugs.json')) return response({ drugGroup: { conceptGroup: [{ conceptProperties: [{ name: 'warfarin sodium' }] }] } })
    return response({ results: [{ openfda: { generic_name: ['warfarin'], brand_name: ['Coumadin'] } }] })
  })('medication')
  assert.equal((await search('w')).length, 0)
  const rows = await search('warfarin')
  assert.equal(rows.length, 3)
  assert.equal(rows[2].source, 'openfda')
  await search('warfarin')
  assert.equal(urls.length, 3)
})

test('Supplement outages and brands without products do not poison retries', async () => {
  let attempt = 0
  const search = searchFixture(async () => {
    if (++attempt === 1) return { ok: false }
    if (attempt === 2) return response({ hits: [{ _source: { brandName: 'Brand' } }] })
    return response({ hits: { hits: [{ _source: { brandName: 'Brand', fullName: 'Calcium' } }] } })
  })('supplement')
  assert.equal((await search('calcium')).length, 0)
  assert.equal((await search('calcium')).length, 0)
  assert.equal((await search('calcium'))[0].name, 'Brand - Calcium')
})

if (process.argv.includes('--public')) {
  for (const [kind, query, source, pattern] of [
    ['medication', 'warfarin', 'rxnorm', /warfarin/i],
    ['medication', 'levothyroxine', 'rxnorm', /levothyroxine/i],
    ['medication', 'warfarin', 'openfda', /warfarin/i],
    ['supplement', 'magnesium', 'dsld', /magnesium/i],
    ['supplement', 'vitamin K2', 'dsld', /vitamin K2/i],
    ['supplement', "St John's wort", 'dsld', /john.*wort/i],
  ]) test('Public name search: ' + source + ' ' + query, async () => {
    const search = searchFixture((url, options) => {
      const host = new URL(url).hostname
      assert.ok(['rxnav.nlm.nih.gov', 'api.fda.gov', 'api.ods.od.nih.gov'].includes(host))
      // Simulate unavailable RxNorm only to exercise the actual live FDA fallback.
      if (host === 'rxnav.nlm.nih.gov' && source === 'openfda') return Promise.resolve({ ok: false })
      return fetch(url, options)
    })(kind)
    const rows = await search(query)
    assert.ok(rows.some(row => row.source === source && pattern.test(row.name)))
    assert.ok(rows.length <= 10)
  })
}

for (const kind of ['supplement', 'medication']) test(kind + ' suggestions and photo or voice review use only the signed-in catalog', async () => {
  let owner, reads=0
  const rows = [{ fullName: 'Test product', updatedAt: new Date() }]
  const adapters = {
    'next/server': next, '@/lib/auth': {},
    'next-auth': { getServerSession: async () => owner === 'web' ? { user: { id: owner } } : null },
    '@/lib/native-auth': { getUserIdFromNativeAuth: async () => owner === 'phone' ? owner : null },
    '@/lib/supplement-catalog-db': { ensureSupplementCatalogSchema: async () => {} },
    '@/lib/medication-catalog-db': { ensureMedicationCatalogSchema: async () => {} },
    '@/lib/prisma': { prisma: {
      supplementCatalog: { findMany: async ({where}) => {
        assert.equal(where.userId,owner); assert.ok(where.OR.length); reads++; return rows
      } },
      $queryRawUnsafe: async (sql,...values) => {
        assert.ok(sql.includes('WHERE "userId" = $' + values.length + ' AND ('))
        assert.equal(values.at(-1),owner); reads++; return rows
      },
    } },
  }
  const route = load('app/api/'+kind+'-catalog-search/route.ts', adapters)
  const names = load('lib/health-intake-review-match.ts', adapters)
  const request = { url: 'https://example.invalid/?q=test+product&userId=other' }
  assert.equal((await route.GET(request)).status,401)
  assert.equal(reads,0)
  for (owner of ['web','phone']) {
    assert.equal((await route.GET(request)).body.results[0].name,'Test product')
    assert.equal((await names.findHealthIntakeReviewMatch(kind,'Test product',owner)).name,'Test product')
  }
  assert.equal(reads,4)
})

for (const kind of ['medication','supplement']) test(kind+' labels reject guesses and settle once per account after a clear read',async()=>{
  let free=1,paid=0,granted=true,failWrite=false,label='Unknown Medication',finish='stop'
  const field=kind==='medication'?'freeMedicationImageRemaining':'freeSupplementImageRemaining'
  const events=[{userId:'other',feature:kind+'s:image-name',scanId:'pair',success:true}]
  const db={
    $executeRaw:async()=>1,
    $queryRaw:async()=>[{granted,version:consentText.AI_SHARING_CONSENT_VERSION}],
    $transaction:async cb=>{
      const prior=[free,paid]
      try{return await cb(db)}catch(e){[free,paid]=prior;throw e}
    },
    aIUsageEvent:{
      findFirst:async({where})=>events.find(row=>Object.entries(where).every(([k,v])=>row[k]===v)),
      findMany:async()=>Array(10).fill({}),count:async()=>0,
      create:async({data})=>{if(failWrite)throw Error('offline');events.push(data)},
    },
    user:{findUnique:async()=>({id:'self',[field]:free}), updateMany:async({data})=>{
      assert.equal(data[field].decrement,1);free--;return {count:1}
    }},
    medication:{count:async()=>0},supplement:{count:async()=>0},
  }
  const route=load('app/api/analyze-supplement-image/route.ts',{
    '@/lib/ai-consent':{aiConsentRequiredResponse:async()=>null},'@/lib/ai-consent-text':consentText,
    'next/server':next,'next-auth':{getServerSession:async()=>({user:{id:'self'}})},'@/lib/auth':{},
    openai:{},crypto:require('node:crypto'),'@/lib/rate-limit':{consumeRateLimit:async()=>({allowed:true})},
    '@/lib/image-metadata':{getImageMetadata:()=>({width:50,height:50})},'@/lib/prisma':{prisma:db},
    '@/lib/free-credits':{ensureFreeCreditColumns:async()=>{}},'@/lib/cost-meter':{capMaxTokensToBudget:()=>50},
    '@/lib/credit-system':{CreditManager:class{
      async getWalletStatus(){return{totalAvailableCents:200}}
      async chargeFoodJobInTransaction(n){paid+=n;return true}
    }},
    '@/lib/native-auth':{},'@/lib/native-voice-review-token':{},'@/lib/health-intake-review-match':{},
    '@/lib/metered-openai':{chatCompletionWithCost:async(_,params,ctx)=>{
      assert.equal(ctx.userId,'self')
      assert.doesNotMatch(params.messages[0].content[0].text,/BEST GUESS/)
      return {promptTokens:500,completionTokens:6,costCents:2,completion:{choices:[{finish_reason:finish,message:{content:label}}]}}
    }},
  },{Buffer})
  const scan=scanId=>route.POST({headers:{get:()=>null},formData:async()=>new Map([
    ['scanType',kind],['scanId',scanId],['image',{type:'image/jpeg',arrayBuffer:async()=>new ArrayBuffer(12)}],
  ])})
  for(label of ['Unknown Medication','Unknown Supplement','Patient name and pharmacy','']) {
    assert.equal((await scan('pair')).body.success,false)
  }
  label='Brand - Product';finish='length'
  assert.equal((await scan('pair')).body.success,false)
  finish='stop';granted=false
  assert.equal((await scan('pair')).status,403)
  assert.deepEqual([free,paid,events.length],[1,0,1])
  granted=true
  assert.equal((await scan('pair')).body.supplementName,label)
  assert.equal((await scan('pair')).body.success,true)
  assert.deepEqual([free,paid,events.length],[0,0,2])
  failWrite=true
  assert.equal((await scan('paid')).status,500)
  assert.equal(paid,0)
  failWrite=false
  assert.equal((await scan('paid')).body.success,true)
  assert.equal((await scan('paid')).body.success,true)
  assert.deepEqual([free,paid,events.length],[0,2,3])
})

test('Every one of 14 products is required, without examples that encourage a two-item answer', async () => {
  const {state,post}=fixture()
  const body={supplements:Array.from({length:13},(_,i)=>item('Ingredient '+i)),medications:[item('Medication')]}
  const products=Object.fromEntries(Array.from({length:14},(_,i)=>['p'+(i+1),'reviewed']))
  state.output=choice({...output,products})
  assert.equal((await post(body)).status,200)
  const format=state.params.response_format.json_schema
  assert.equal(format.strict,true)
  assert.equal(format.schema.properties.products.required.length,14)
  assert.equal(state.rows[0].supplementsAnalyzed.length,13)
  delete products.p10
  assert.equal(review.parseReview(choice({...output,products}),body.supplements,body.medications),null)
})
test('Unclear items are named without billing, while valid pairs remain visible', async () => {
  for(const complete of [true,false]) {
    const {state,post}=fixture()
    const body={supplements:[item('Vitamin K2'),item('Unknown blend'),item('Other ingredient')],medications:[item('Warfarin')]}
    state.output=choice({complete,products:{p1:'reviewed',p2:'unclear',p3:'reviewed',p4:'reviewed'},interactions:[
      {firstId:2,secondId:4,severity:'high',description:'Not grounded'},
      {firstId:3,secondId:4,severity:'medium',description:'Potential concern'}
    ]})
    const res=await post(body)
    assert.equal(res.status,502)
    assert.match(res.body.details,/Unknown blend/)
    assert.equal(res.body.cautions.length,2)
    assert.match(res.body.cautions[0].description,/vitamin K/)
    assert.equal(res.body.cautions[1].description,'Potential concern')
    assert.equal(state.wallet,10)
    assert.equal(state.rows.length,0)
    assert.equal(state.free,1)
  }
})
