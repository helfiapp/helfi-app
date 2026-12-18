// Uses only simulated records, local encryption and a fake storage client.
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const read = path => fs.readFileSync(path,'utf8')
function load(path, modules, context = {}) {
  const exports = {}
  vm.runInNewContext(ts.transpileModule(read(path + '.ts'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}
  }).outputText, {exports, require(name) {
    assert(Object.hasOwn(modules, name), name)
    return modules[name]
  }, process: {env:{}}, Buffer, Response, URL, ...context})
  return exports
}
const encryption = load('lib/file-encryption', { crypto }, { process:{env:{ENCRYPTION_MASTER_KEY:crypto.randomBytes(32).toString('base64')}} })
async function run() {
  const aws = {
    S3Client: class {async send() { return {ContentLength:1} }},
    HeadObjectCommand: class {}, GetObjectCommand: class {constructor(input){this.input=input}},
  }
  const storage = load('lib/object-storage',{
    '@aws-sdk/client-s3':aws, '@vercel/blob':{}, crypto,
    '@aws-sdk/s3-request-presigner':{getSignedUrl: async (_, command, options) => {
      assert.equal(options.expiresIn,300)
      return 'signed-' + command.input.Key
    }},
  },{process:{env:{OBJECT_STORAGE_PROVIDER:'aws-s3',HELFI_AWS_S3_BUCKET:'sample',HELFI_AWS_S3_REGION:'sample'}}})
  for (const prefix of ['food-photos','profile-images','supplement-images','medication-images','reports']) {
    const path = prefix + '/sample'
    assert.equal((await storage.head(path)).url, 'signed-' + path)
  }
  console.log('PASS short-lived signed storage reads for all photo prefixes and reports')
  let viewer, record, bytes, fetches=0, fail=false, cleaned=false, provider='aws-s3'
  const source = Buffer.from('synthetic photo')
  const request = {formData: async()=>({get:()=>({name:'personal.png',size:source.length,type:'image/png',arrayBuffer:async()=>source})})}
  const {labelHandlers} = load('lib/private-label-photo',{
    crypto, 'next/server': {NextResponse: Response}, '@/lib/auth':{},
    'next-auth/next':{getServerSession: async()=>viewer && {user:{email:viewer+'@example.invalid'}}},
    '@/lib/prisma':{prisma:{
      user:{findUnique:async()=>({id:viewer})},
      file:{create:async({data})=>{if(fail)throw new Error('offline');record=data},
        findFirst:async({where})=>Object.entries(where).every(([k,v])=>record[k]===v)?record:null},
    }},
    '@/lib/file-encryption':encryption,
    '@/lib/object-storage':{getObjectStorageProviderName:()=>provider,
      head:storage.head,del:async()=>{cleaned=true},put:async(pathname,data,opts)=>{
        assert.equal(opts.access,'private')
        bytes=data
        return {pathname,url:'https://example.invalid/'+pathname}
      }},
  },{fetch:async(url,opts)=>{
    assert.equal(url,'signed-'+record.fileName)
    assert.equal(opts.cache,'no-store')
    fetches++
    return new Response(bytes)
  }})
  for (const kind of ['supplement','medication']) {
    viewer=null
    const route=labelHandlers(kind)
    assert.equal((await route.POST(request)).status,401)
    viewer='owner'
    provider='none'
    assert.equal((await route.POST(request)).status,503)
    provider='aws-s3'
    assert.equal((await route.POST({formData:async()=>({get:()=>({type:'image/svg+xml',size:10})})})).status,400)
    const result=await route.POST(request)
    assert.equal(result.status,200)
    assert(!source.equals(bytes))
    assert.equal(record.isPublic,false)
    assert.doesNotMatch(JSON.stringify(record),/personal.png|@example/)
    const data=await result.json()
    assert.equal(data.imageUrl, record.secureUrl)
    assert.match(data.imageUrl,/^\/api\/upload-(medication|supplement)-image\?id=/)
    const req={url:'https://example.invalid'+data.imageUrl}
    fetches=0
    viewer=null
    assert.equal((await route.GET(req)).status,401)
    viewer='different'
    assert.equal((await route.GET(req)).status,404)
    viewer='owner'
    assert.equal((await labelHandlers(kind==='medication'?'supplement':'medication').GET(req)).status,404)
    assert.equal(fetches,0)
    const response=await route.GET(req)
    assert.equal(response.status,200)
    assert.match(response.headers.get('cache-control'),/no-store/)
    assert(source.equals(Buffer.from(await response.arrayBuffer())))
    bytes[0]^=1
    assert.equal((await route.GET(req)).status,404)
    fail=true;cleaned=false
    assert.equal((await route.POST(request)).status,500)
    assert(cleaned)
    fail=false
    console.log('PASS '+kind+' encryption, owner-only access, tamper rejection, unavailable storage and cleanup')
  }
  assert.doesNotMatch(read('app/api/upload-profile-image/route.ts'), /public_id:.*email|console\./)
  assert.match(read('app/api/debug-upload/route.ts'), /upload-profile-image/)
  console.log('PASS no email in new profile image names and no separate diagnostic upload')
}
run().catch(error=>{console.error(error); process.exitCode=1})
