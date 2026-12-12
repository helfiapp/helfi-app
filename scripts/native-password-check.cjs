const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const bcrypt = require('bcryptjs')
const ts = require('typescript')

// Exercise both real handlers with the real password comparison, in-memory account and no real tokens.
async function check(file) {
  const script = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText
  let passwordHash, issued = 0, reads = 0
  const email = 'member@example.invalid'
  const modules = {
    'next/server': { NextResponse: Response },
    'next-auth/jwt': { encode: async () => { issued++; return 'fixture' } },
    bcryptjs: bcrypt,
    '@/lib/prisma': { prisma: { user: { findUnique: async ({ where }) => {
      reads++
      assert.equal(where.email, email)
      return { id: 'fixture', email, emailVerified: true, passwordHash }
    } } } },
  }
  const api = {}
  vm.runInNewContext(script, {
    exports: api, process: { env: { NEXTAUTH_SECRET: 'fixture' } },
    require: id => { assert.ok(Object.hasOwn(modules, id)); return modules[id] },
  })
  const login = password => api.POST({ json: async () => ({ email: ' Member@Example.invalid ', password }) })
  for (const invalid of ['', undefined, null, 123]) assert.equal((await login(invalid)).status, 400)
  assert.equal(reads, 0)
  for (const stored of ['synthetic', ' synthetic', 'synthetic ', '  synthetic  ', 'syn thetic']) {
    passwordHash = await bcrypt.hash(stored, 4)
    const before = issued
    const ok = await login(stored)
    assert.equal(ok.status, 200, file)
    assert.equal(ok.headers.get('cache-control'), 'no-store')
    assert.equal(issued, before + 1)
    const other = stored === stored.trim() ? stored + ' ' : stored.trim()
    assert.equal((await login(other)).status, 401, file)
    assert.equal(issued, before + 1, 'a different password must never create a session')
  }
  console.log('PASS', file, 'exact password, email normalization, missing inputs, rejected mismatch and no-store')
}
Promise.all(['app/api/native-auth/login/route.ts', 'app/api/auth/native/login/route.ts'].map(check))
  .catch(error => { console.error(error); process.exitCode = 1 })
