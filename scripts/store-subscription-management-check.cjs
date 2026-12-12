// Exercise the real subscription handlers and billing controls without external services.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
function load(file, dependencies) {
  const exports = {}
  const source = fs.readFileSync(file, 'utf8')
  const compiled = ts.transpileModule(source, {
    fileName: file, reportDiagnostics: true,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React, esModuleInterop: true },
  })
  assert.equal(compiled.diagnostics.length, 0, file)
  vm.runInNewContext(compiled.outputText, {
    exports, process: { env: { STRIPE_SECRET_KEY: 'synthetic', STRIPE_PRICE_30_MONTHLY: 'synthetic' } },
    require: id => { assert.ok(id in dependencies, id); return dependencies[id] },
  }, { filename: file })
  return exports
}

async function run() {
  const user = { id: 'fixture', email: 'user@example.invalid' }
  let plan
  const calls = []
  const prisma = {
    user: { findUnique: async () => ({ ...user, subscription: plan }) },
    $queryRawUnsafe: async () => [{ ...plan }],
    $executeRawUnsafe: async sql => { if (!sql.startsWith('ALTER TABLE')) calls.push('write') },
  }
  const store = load('lib/native-billing/subscription-store.ts', { '@/lib/prisma': { prisma } })
  const deps = {
    'next/server': { NextResponse: { json: (body, options) => ({ body, status: options?.status ?? 200 }) } },
    'next-auth': { getServerSession: async () => ({ user }) }, crypto: {},
    '@/lib/prisma': { prisma }, '@/lib/auth': {}, '@/lib/native-auth': {},
    '@/lib/native-billing/subscription-store': store,
    stripe: class {
      customers = { list: async () => { calls.push('lookup'); return { data: [{ id: 'web-customer' }] } } }
      billingPortal = { sessions: { create: async () => ({ url: 'https://example.invalid/manage' }) } }
      subscriptions = {
        retrieve: async () => { calls.push('retrieve'); return { status: 'active' } },
        update: async () => { calls.push('update'); return {} },
      }
    },
  }
  const api = load('app/api/billing/subscription/route.ts', deps)
  const portal = load('app/api/billing/portal/route.ts', deps)
  const request = action => ({ json: async () => ({ action, newPlan: 'plan_30_monthly' }) })
  for (const [source, url] of [['apple_iap', 'https://apps.apple.com/account/subscriptions'], ['google_iap', 'https://play.google.com/store/account/subscriptions']]) {
    for (const stripeSubscriptionId of [null, 'old-stripe-plan']) {
      plan = { source, stripeSubscriptionId, monthlyPriceCents: 1000, endDate: new Date(Date.now() + 3600000) }
      const { body } = await api.GET({})
      assert.equal(body.subscription.isStripeManaged, false)
      assert.equal(body.subscription.stripeSubscriptionId, null)
      assert.equal(body.subscription.managementStore.url, url)
      for (const action of ['cancel', 'upgrade', 'downgrade']) {
        const response = await api.POST(request(action))
        assert.equal(response.status, 409)
        assert.equal(response.body.message, body.subscription.managementStore.message)
      }
      assert.equal((await portal.POST({})).status, 409)
      assert.deepEqual(calls, [])
    }
  }
  plan = { source: 'stripe', stripeSubscriptionId: 'active-web-plan', monthlyPriceCents: 1000 }
  assert.equal((await api.GET({})).body.subscription.isStripeManaged, true)
  assert.equal((await api.POST(request('cancel'))).body.success, true)
  assert.equal((await portal.POST({ nextUrl: { origin: 'https://example.invalid' } })).body.url, 'https://example.invalid/manage')
  assert.deepEqual(calls, ['retrieve', 'update', 'lookup'])
  console.log('PASS Apple and Google plan management, stale Stripe IDs, web cancellation and plan controls. Offline only.')
}

run().catch(error => { console.error(error); process.exitCode = 1 })
