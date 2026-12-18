// Offline checks using the actual policies and request handlers. Never contact a provider.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const ts = require('typescript')
const React = require('react')
const {renderToStaticMarkup} = require('react-dom/server')
const read = path => fs.readFileSync(path, 'utf8')
function load(path, mocks = {}) {
  const exports = {}
  const { outputText } = ts.transpileModule(read(path), {
    fileName: path, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  })
  new Function('exports', 'require', 'process', outputText)(exports, name => {
    if (name === 'react/jsx-runtime') return require(name)
    if (name === 'next/server') return { NextResponse: Response }
    if (name === 'next/link') return 'a'
    assert.ok(name in mocks, 'Unexpected import ' + name)
    return mocks[name]
  }, { env: {} })
  return exports
}

async function check() {
  const docs = load('native/src/content/legal.ts')
  const page = load('components/marketing/LegalPage.tsx', { './PublicHeader': () => null, './PublicFooter': () => null })
  const render = path => renderToStaticMarkup(React.createElement(load(path, {
    '@/components/marketing/LegalPage': page, '@/native/src/content/legal': docs,
  }).default))
  const terms = render('app/terms/page.tsx')
  const privacy = render('app/privacy/page.tsx')
  const health = render('app/consumer-health-data/page.tsx')
  for (const pattern of [/emergency number/, /Australian Consumer Law/, /Limited indemnity for business users/, /allergy safety/, /doctor or pharmacist/]) assert.match(terms, pattern)
  for (const pattern of [/OpenAI/, /Google Gemini/, /United States/, /Automated decisions/, /withdraw/i, /Complaints Commissioner/, /cleanup/]) assert.match(privacy, pattern)
  assert.match(health, /Health data appeal/)
  assert.match(read('app/page.tsx'), /href="\/consumer-health-data"/)
  assert.doesNotMatch(terms + privacy, /defend, indemnify|solely responsible for any decisions|deletes original uploaded media|expressly waive/i)
  assert.doesNotMatch(read('app/onboarding/page.tsx'), /helfi-terms-agreed/)
  const records = []
  const prisma = {
    user: { findUnique: async () => ({id:'one'}) },
    consentRecord: {
      findFirst: async ({where}) => records.find(row => Object.keys(where).every(key => row[key] === where[key])),
      create: async ({data}) => { records.push(data); return {id:'record'} },
    },
    report: { create: async () => ({id:'report'}) },
  }
  let current = 'one'
  const auth = {getServerSession: async () => current ? {user:{id:current, email:'example@example.invalid'}} : null}
  const deps = {'@/lib/prisma':{prisma}, 'next-auth':auth, 'next-auth/next':auth, '@/lib/auth':{}}
  const post = (body, headers={}) => new Request('https://example.invalid', {
    method:'POST', headers:{'content-type':'application/json',...headers}, body: JSON.stringify(body),
  })
  const version = load('lib/terms-version.ts', {'@/native/src/content/legal':docs})
  const agreement = load('app/api/terms/route.ts', {...deps,'@/lib/terms-version':version})
  const body = {accepted:true,version:version.termsVersion,userId:'one'}
  for (const patch of [{accepted:'true'}, {accepted:false}, {userId:'two'}, {version:'old'}]) {
    assert.equal((await agreement.POST(post({...body,...patch}))).status,400)
  }
  assert.equal((await agreement.POST(post(body,{'sec-fetch-site':'cross-site'}))).status,403)
  assert.equal(records.length,0)
  for(let n=0;n<2;n++) assert.equal((await agreement.POST(post(body))).status,200)
  assert.equal(records.length,1)
  assert.equal((await (await agreement.GET()).json()).accepted,true)
  current = 'two'
  assert.equal((await (await agreement.GET()).json()).accepted,false)
  current = null
  assert.equal((await agreement.POST(post(body))).status,401)
  current = 'one'

  const signupTerms = load('lib/terms-version.ts', {'@/native/src/content/legal':docs})
  const created = []
  let mockedMail = 0
  const signup = load('app/api/auth/signup/route.ts', {
    '@/lib/terms-version':signupTerms,
    '@/lib/prisma':{prisma:{user:{findUnique: async()=>null, create:async({data})=>{created.push(data); return data}},
      verificationToken:{create:async()=>{}}}},
    'bcryptjs':{hash:async()=>''},'@/lib/free-credits':{ensureFreeCreditColumns:async()=>{}},
    '@/lib/owner-notifications':{notifyOwner:async()=>{}},'@/lib/admin-alerts':{sendOwnerSignupEmail:async()=>{}},
    '@/lib/email-footer':{getEmailFooter:()=>''},'@/lib/email-client':{isEmailConfigured:()=>true, Resend:class { emails = {send:async()=>{mockedMail++;return {}}} }},
  })
  const register = async fields => (await signup.POST(post({email:'sample@example.invalid',password:'synthetic-only',...fields}))).status
  assert.equal(await register({termsAccepted:true,termsVersion:'old'}),400)
  assert.equal(await register({termsVersion:signupTerms.termsVersion,termsAccepted:'true'}),400)
  assert.equal(created.length,0)
  assert.equal(await register({}),200)
  assert.equal(created[0].consentRecords,undefined)
  assert.equal(await register({termsAccepted:true,termsVersion:signupTerms.termsVersion}),200)
  assert.equal(created[1].consentRecords.create.consentText,signupTerms.signupTermsNotice)
  assert.equal(mockedMail,2)
  assert.notEqual(signupTerms.signupTermsNotice,signupTerms.termsNotice)
  console.log('PASS email sign-up records current explicit acceptance only')

  const consent = load('lib/report-consent.ts')
  const lab = load('app/api/reports/presign/route.ts', {
    ...deps, '@/lib/report-consent':consent,'@/lib/encryption': {hashPasswordForVerification:async()=>({hash:'example',salt:'example'})},
    '@/lib/audit':{createAuditEvent:async()=>{}},'@prisma/client':{AuditEventType:{}},
  })
  const report = {fileName:'sample.pdf',fileSize:45,processingConsent:true,isPasswordProtected:false,version:consent.reportConsentVersion}
  for (const patch of [{version:'old'}, {processingConsent:false}, {processingConsent:'true'}, {isPasswordProtected:true}, {isPasswordProtected:true,passwordConsent:'true',decryptionConsent:true}]) {
    assert.equal((await lab.POST(post({...report,...patch}))).status,400)
  }
  assert.equal(records.length,1)
  assert.equal((await lab.POST(post(report))).status,200)
  assert.equal(records[1].consentType,'DATA_PROCESSING')
  assert.ok(!records[1].consentText.includes(consent.passwordConsentText))
  assert.equal((await lab.POST(post({...report,isPasswordProtected:true,password:'example',passwordConsent:true,decryptionConsent:true}))).status,200)
  assert.ok(records[2].consentText.includes(consent.passwordConsentText))

  const pdf = Buffer.from('%PDF-test')
  const uploadRecord = {id:'report',userId:'one',status:'PENDING',fileSize:pdf.length,originalFileName:'private.pdf',isPasswordProtected:false,consentRecord:records[1]}
  const audits = []
  let writes = 0
  prisma.report.findUnique = async () => uploadRecord
  prisma.report.update = async ({data}) => {Object.assign(uploadRecord,data)}
  const upload = load('app/api/reports/[id]/upload/route.ts', {
    ...deps,'@/lib/report-consent':consent,'@/lib/file-encryption':{encryptBuffer:()=>({encrypted:'encrypted'})},
    '@/lib/object-storage':{put:async()=>{writes++;return {url:'private-storage-url',pathname:'private-path'}}},
    '@/lib/audit':{createAuditEvent:async e=>audits.push(e)},'@prisma/client':{AuditEventType:{}},
  })
  const submit = (name='private.pdf',bytes=pdf) => upload.POST({formData:async()=>({get:()=>({name,size:bytes.length,arrayBuffer:async()=>bytes})})},{params:{id:'report'}})
  uploadRecord.consentRecord = {...records[1], consentText:'outdated'}
  assert.equal((await submit()).status,403)
  uploadRecord.consentRecord = {...records[1], userId:'different'}
  assert.equal((await submit()).status,403)
  uploadRecord.consentRecord = records[1]
  assert.equal((await submit('other.pdf')).status,400)
  assert.equal((await submit('private.pdf', Buffer.from('bad-input'))).status,400)
  assert.equal(writes,0)
  const ok = await submit()
  assert.equal(ok.status,200)
  assert.doesNotMatch(JSON.stringify([await ok.json(),audits]),/private-/)
  assert.equal((await submit()).status,409)
  assert.equal(writes,1)
  console.log('PASS lab file, owner, permission, repeat upload and audit privacy')

  const events = []
  const analytics = load('app/api/analytics/route.ts', {
    ...deps, 'openai': {}, '@/lib/ai-usage-logger': {},
    '@/lib/admin-auth':{extractAdminFromHeaders:()=>null},
    '@/lib/prisma':{prisma:{$executeRawUnsafe:async (sql,...args)=>{ if (sql.includes('INSERT INTO')) events.push(args) }}},
  })
  const sample = {action:'setting_changed_darkMode',userId:'synthetic',data:{newValue:true},deviceInfo:{browser:'synthetic'}}
  await analytics.POST(post(sample))
  await analytics.POST(post({...sample,optionalSettings:true,action:'unsupported'}))
  assert.equal(events.length,0)
  await analytics.POST(post({...sample,optionalSettings:true}))
  assert.equal(events.length,1)
  assert.equal(events[0][4],null)
  assert.deepEqual(Object.keys(JSON.parse(events[0][5])).sort(),['action','id','timestamp'])
  assert.doesNotMatch(read('app/settings/page.tsx'),/getItem\('dataAnalytics'\)|userId: session.user.email/)
  const affiliate = load('lib/affiliate-terms.ts')
  let screening = false, allowed = false
  const apply = load('app/api/affiliate/apply/route.ts', {
    '@/lib/prisma':{prisma:{affiliate:{findFirst:async()=>null},affiliateApplication:{findFirst:async()=>null,create:async()=>({id:'a'}),update:async()=>{}}}},
    '@/lib/affiliate-auth':{getAffiliateUser:async()=>({id:'one',email:'fake@example.invalid'})},
    '@/lib/affiliate-admin-email':{}, '@/lib/affiliate-code':{},'@/lib/affiliate-terms':affiliate,
    '@/lib/ai-consent':{hasAiSharingConsent:async()=>allowed},
    '@/lib/affiliate-screening':{screenAffiliateApplication:async input=>{screening=input;return {riskLevel:'MEDIUM',recommendedAction:'MANUAL_REVIEW'}}},
  })
  const details = {name:'Example',primaryChannel:'WEBSITE',promotionMethod:'Fictional review blog',termsVersion:affiliate.AFFILIATE_TERMS_VERSION,termsAccepted:true}
  assert.equal((await apply.POST(post({...details,termsAccepted:'false'}))).status,400)
  assert.equal((await apply.POST(post({...details,termsVersion:'old'}))).status,400)
  for (const [accountPermission,formPermission] of [[false,true],[true,false],[true,true]]) {
    allowed=accountPermission
    screening=false
    assert.equal((await apply.POST(post({...details,screeningPermission:formPermission}))).status,200)
    assert.equal(Boolean(screening),accountPermission && formPermission)
    if (screening) {assert.equal(screening.email,'');assert.equal(screening.name,'');assert.equal(screening.ip,undefined)}
  }
  console.log('PASS settings data minimisation, affiliate permission and manual review')
  const stored = {status:'READY',dataSummary:{dataWarning:'Original warning',coverage:{totalEvents:3}}}
  const weekly = load('app/api/reports/weekly/list/route.ts', {
    '@/lib/weekly-health-report':{listWeeklyReports:async()=>[stored]},
    '@/lib/weekly-report-request-auth':{getWeeklyReportRequestUser:async()=>({id:'one'}),isWeeklyReportHealthSetupComplete:async()=>true},
  })
  const response = await weekly.GET(new Request('https://example.invalid/?preview=1',{headers:{'x-native-token':'example'}}))
  const summary = (await response.json()).reports[0].dataSummary
  assert.match(summary.dataWarning,/Not medical advice.*Original warning/)
  assert.equal(summary.coverage.totalEvents,3)
  assert.equal(stored.dataSummary.dataWarning,'Original warning')
  console.log('PASS shared policies, agreement versions and account separation, lab permission, native report notices')
}
check().catch(error=>{console.error(error); process.exitCode=1})
