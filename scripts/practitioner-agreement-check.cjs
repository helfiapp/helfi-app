// Offline only. Every database, payment, mail and external provider call is a local stub.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const ts = require('typescript')
const fs = require('node:fs')
const read = path => fs.readFileSync(path, 'utf8')
const load = (path, mocks = {}, env = {}) => {
  const exports = {}
  const code = ts.transpileModule(read(path + '.ts'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  vm.runInNewContext(code, {
    exports, URL, process: { env }, require(id) {
      assert(Object.hasOwn(mocks, id), 'Unexpected dependency ' + id)
      return mocks[id]
    },
  })
  return exports
}
const { signupTermsVersion: termsVersion } = load('native/src/content/legal')
const policy = load('lib/practitioner-agreement', { './terms-version': { termsVersion } })
const routes = {
  create: 'listings', edit: 'listings/[id]', review: 'listings/[id]/submit',
  subscription: 'subscription/checkout', boost: 'boost/checkout',
}
async function simulate(action, mode) {
  const id = 'demo', userId = 'signed-in'
  const listing = {
    id, practitionerAccount: {}, status: 'ACTIVE', reviewStatus: action === 'review' ? 'PENDING' : 'APPROVED',
    categoryId: 'test', displayName: 'Example', country: 'AU', lat: 1, lng: 2, addressLine1: 'example address',
    phone: 'private', websiteUrl: 'private', emailPublic: 'private', businessRegistrationNumber: 'private',
  }
  const events = []
  const save = async () => { events.push('save'); return listing }
  const prisma = {
    practitionerAccount: {findUnique: async () => ({ id: 'demo' })},
    practitionerListing: {findFirst: async () => action === 'create' ? null : listing, create: save, update: save},
    practitionerCategory: {findUnique: async () => ({name: 'Example'})},
    practitionerListingSubscription: {upsert: async () => {}},
    practitionerModerationLog: {create: async () => {}},
    consentRecord: {create: async ({data}) => {
      if (mode === 'storage') throw new Error('receipt unavailable')
      assert(data.consentText.includes(policy.practitionerNotice))
      assert(data.consentText.includes(termsVersion))
      assert(data.consentText.includes(policy.practitionerActions[action]))
      assert.equal(data.consentText.includes(policy.screeningNotice), action === 'review' && mode !== 'manual')
      assert.equal(data.userId, userId)
      assert(!data.retentionConsent && !data.passwordConsent && !data.decryptionConsent)
      events.push('receipt')
    }},
  }
  const env = {STRIPE_SECRET_KEY:'mock', STRIPE_PRICE_PRACTITIONER_LISTING:'mock'}
  if (mode === 'other-provider') env.PRACTITIONER_SCREENING_WEBHOOK_URL = 'mock'
  class Checkout {
    checkout = {sessions: {create: async data => {
      assert.equal(data.mode, action === 'boost' ? 'payment' : 'subscription')
      events.push('checkout')
      return {url: 'https://example.invalid/'}
    }}}
  }
  const mocks = {
    'next/server': {NextResponse: {json: (body, options) => ({body, status: options?.status || 200})}},
    'next-auth': {getServerSession: async () => ({user: {id: userId, email: 'test@example.invalid'}})},
    '@/lib/practitioner-agreement': policy, '@/lib/prisma': {prisma}, '@/lib/auth': {}, 'stripe': {default: Checkout},
    '@prisma/client': {Prisma: {DbNull:null, JsonNull:null}},
    '@/lib/practitioner-registration': {validateBusinessRegistrationNumber: () => ({valid:true})},
    '@/lib/practitioner-utils': {slugify: () => 'demo', parseCommaList: () => [], normalizeUrl: () => null,
      geocodeAddress: async () => null, buildGeoKey: () => 'AU'},
    '@/lib/practitioner-emails': new Proxy({}, {get: () => () => {}}),
    '@/lib/practitioner-review': {detectTestSignals: () => [], lookupPlaceMatch: async () => {
      events.push('place')
      return {status:'MATCH',reason:'Example'}
    }},
    '@/lib/ai-consent': {hasAiSharingConsent: async () => {
      if (mode === 'unavailable') throw new Error('unavailable')
      return mode !== 'withdrawn'
    }},
    '@/lib/practitioner-screening': {screenPractitionerListing: async input => {
      events.push('screen')
      assert.doesNotMatch(JSON.stringify(input), /private|example address/)
      return {riskLevel:'LOW',recommendedAction:'AUTO_APPROVE'}
    }},
  }
  const agreement = {action, termsVersion, userId, listingId: action === 'create' ? null : id,
    termsAccepted: true, screeningPermission: mode !== 'manual'}
  const invalid = {old: {termsVersion:'old'}, wrongUser: {userId:'different'}, wrongListing:{listingId:'different'},
    unchecked:{termsAccepted:false}, wrongAction:{action:'unknown'}, missing:{}}
  const body = {displayName:'Example',categoryId:'test',radiusTier:'R5',country:'AU',lat:1,lng:2,
    agreement: mode === 'missing' ? undefined : {...agreement, ...invalid[mode]}}
  const route = load('app/api/practitioner/' + routes[action] + '/route', mocks, env)
  const run = () => (route.POST || route.PUT)({url:'https://example.invalid/',json: async () => body},{params:{id}})
  if (mode === 'storage') {
    await assert.rejects(run, /receipt unavailable/)
    assert.deepEqual(events, [])
    return
  }
  const result = await run()
  if (mode in invalid) {
    assert.equal(result.status,400)
    assert.deepEqual(events, [])
    return
  }
  assert.equal(result.status,200)
  assert.equal(events[0],'receipt')
  assert(events.includes(['subscription','boost'].includes(action) ? 'checkout' : 'save'))
  if (action === 'review') {
    assert.equal(events.includes('screen'),mode === 'ok')
    assert.equal(result.body.reviewStatus, mode === 'ok' ? 'APPROVED' : 'FLAGGED')
  }
}
async function main() {
  let count = 0
  for (const action of Object.keys(routes)) {
    for (const mode of ['old','wrongUser','wrongListing','wrongAction','unchecked','missing','storage','ok',
      ...(action === 'review' ? ['manual','withdrawn','unavailable','other-provider'] : [])]) {
      await simulate(action,mode)
      count++
    }
  }
  const page = read('app/practitioner/page.tsx')
  assert.match(page,/termsAccepted: false, screeningPermission: false/)
  assert.match(page,/href="\/terms"/)
  assert.match(page,/href="\/privacy"/)
  assert.match(page,/disabled=\{!pending.termsAccepted\}/)
  assert.match(page,/onClose=\{\(\) => setPending\(null\)\}/)
  console.log('PASS ' + count + ' practitioner agreement cases and dialog safeguards')
}
main().catch(error => {console.error(error); process.exitCode=1})
