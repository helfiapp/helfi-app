// Offline only. Synthetic image, fake time, in-memory encrypted store and no live services.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const crypto = require('node:crypto')
const fs = require('node:fs')
const sharp = require('sharp')
const ts = require('typescript')
const read = path => fs.readFileSync(path,'utf8')
let now = 1797552000000
class Clock extends Date { static now() { return now } }
const env = { ENCRYPTION_MASTER_KEY: crypto.randomBytes(32).toString('base64'), SCHEDULER_SECRET:'test' }
const store = new Map()
let actor = 'owner', purged = 0, reads=0, cleared=0
const service = {
  isObjectStorageConfigured:()=>true, getObjectStorageProviderName:()=> 'aws-s3',
  put:async(path,bytes,options)=>{assert.equal(options.access,'private');store.set(path,bytes)},
  head:async path=>{reads++; return {url:path,size:store.get(path).length}},
  list:async()=>({blobs:[...store.keys()].map(pathname=>({pathname,url:pathname}))}),
  del:async paths=>{for(const path of paths) store.delete(path)},
}
const mocks = {
  crypto, sharp: {default:sharp}, 'next/server':{NextResponse:Response},
  'next-auth': {getServerSession:async()=>actor?{user:{id:actor}}:null}, '@/lib/auth':{},
  '@/lib/object-storage':service,
  '@/lib/signed-blob': {createSignedBlobToken:()=> 'demo',verifySignedBlobToken:token=>token==='demo'?{scope:'food-photo',path:current}:null},
  '@/lib/food-analysis-jobs':{purgeExpiredFoodJobs:async()=>purged++},
  '@/lib/prisma':{prisma:{foodLog:{updateMany:async({data})=>{assert.equal(data.imageUrl,null);assert.equal(Object.keys(data).length,1);cleared++}}}},
}
let current
function load(path, code=read(path+'.ts')) {
  const exports={}
  vm.runInNewContext(ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,
    {exports,Buffer,URL,Headers,Date:Clock,Response,process:{env},console,require:id=>{assert(Object.hasOwn(mocks,id),id);return mocks[id]},
    fetch:async path=>new Response(store.get(path))})
  return exports
}
async function main(){
  for(const name of ['file-encryption','blob-paths','blob-access','diary-photo'])mocks['@/lib/'+name]=load('lib/'+name)
  const api=load('app/api/blob/route')
  const cleanup=load('app/api/cron/food-photo-cleanup/route')
  const input=await sharp(crypto.randomBytes(1300*900*3),{raw:{width:1300,height:900,channels:3}}).jpeg().withMetadata().toBuffer()
  const form=new FormData()
  form.append('photo',new Blob([input],{type:'image/jpeg'}),'private.jpg')
  const request={headers:new Headers(),formData:async()=>form}
  assert.equal((await api.POST(request)).status,403)
  assert.equal(store.size,0)
  request.headers.set('x-helfi-diary-photo','keep-seven-days')
  actor=null
  assert.equal((await api.POST(request)).status,401)
  actor='owner'
  const saved=await api.POST(request)
  assert.equal(saved.status,200)
  const {url,expiresAt}=await saved.json()
  assert.equal(expiresAt,now+7*86400000)
  current=new URL(url,'https://example.invalid').searchParams.get('path')
  const get=()=>api.GET({url:'https://example.invalid'+url})
  assert(!current.includes('private.jpg'))
  assert.equal(store.size,1)
  const bytes=store.get(current)
  assert(bytes.length<=72*1024+28)
  assert(!bytes.includes(Buffer.from('WEBP')))
  assert(!bytes.equals(input))
  const food=read('app/api/food-log/route.ts')
  const code=food.slice(food.indexOf('const normalizeFoodPhotoInput ='),food.indexOf('const stripNutritionFromServingSize ='))
  const helpers=load('',"import { diaryPhotoInfo, extractScopedBlobPath, mapToSignedBlobUrl } from '@/lib/blob-access'; const FOOD_PHOTO_SCOPE='food-photo', FOOD_PHOTO_URL_TTL_SECONDS=3600; const isRemoteUrl=(x:string)=>x.startsWith('https://'); "+code+";export {normalizeFoodPhotoInput,withSignedFoodPhoto}")
  assert.equal(helpers.normalizeFoodPhotoInput('owner',url),current)
  assert.equal(helpers.normalizeFoodPhotoInput('owner','data:image/jpeg;base64,AAAA'),'')
  assert.equal(helpers.normalizeFoodPhotoInput('other',url),'')
  assert.equal(helpers.withSignedFoodPhoto({userId:'owner',imageUrl:current}).imageUrl,url)
  actor='other'
  assert.equal((await get()).status,404)
  actor=null
  assert.equal((await get()).status,401)
  assert.equal(reads,0)
  actor='owner'
  const res=await get()
  assert.equal(res.status,200)
  assert.match(res.headers.get('cache-control'),/no-store/)
  const meta=await sharp(Buffer.from(await res.arrayBuffer())).metadata()
  assert(meta.width<=640 && meta.height<=640 && !meta.exif && !meta.icc && meta.format==='webp')
  console.log('PASS opted-in private preview. Synthetic bytes before and after', input.length,bytes.length)
  bytes[40]^=1
  assert.equal((await get()).status,404)
  bytes[40]^=1
  const timer={headers:new Headers({'x-vercel-cron':'1'})}
  assert.equal((await cleanup.GET(timer)).status,401)
  assert.equal(purged,0)
  timer.headers.set('authorization','Bearer test')
  now=expiresAt-1
  assert.equal((await get()).status,200)
  assert.equal((await (await cleanup.GET(timer)).json()).deleted,0)
  const before=reads
  now=expiresAt
  assert.equal((await get()).status,404)
  assert.equal(helpers.withSignedFoodPhoto({userId:'owner',imageUrl:current}).imageUrl,null)
  assert.equal(reads,before)
  store.set('food-photos/demo/legacy.jpg',Buffer.from('held'))
  const later=current.replace(/diary-v1-\d{13}/,'diary-v1-'+now)
  store.set(later,Buffer.from('later'))
  assert.equal((await (await cleanup.GET(timer)).json()).deleted,1)
  assert.equal(store.size,2)
  assert(!store.has(current))
  assert.equal(cleared,1)
  assert.equal((await (await cleanup.GET(timer)).json()).deleted,0)
  console.log('PASS owner access, clock boundary, tamper, delayed and repeated cleanup, no legacy or nutrition removal')
  const ui=read('app/food/page.tsx')
  const fragment=ui.slice(ui.indexOf('let diaryPreview: string'),ui.indexOf('const newEntry = ensureEntryLoggedAt(',ui.indexOf('let diaryPreview: string')))
  const simulate=ts.transpileModule('(async () => {'+fragment+';return diaryPreview})()', {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
  let uploads=0, notices=0
  const file=form.get('photo')
  const run=(choice,overrides={})=>vm.runInNewContext(simulate,{
    method:'photo',photoFile:file,photoForHistory:choice,photoPreview:'temporary',
    manualMealBuildMode:false,savingDiaryPreview:{current:false},setIsSavingEntry:()=>{},
    FormData,AbortSignal,showQuickToast:()=>notices++,
    fetch:async(path,options)=>{
      uploads++
      assert.equal(path,'/api/blob')
      assert.equal(options.headers['X-Helfi-Diary-Photo'],'keep-seven-days')
      assert.equal(options.body.get('photo').name,'meal')
      return Response.json({url})
    }, ...overrides
  })
  assert.equal(await run(null),null)
  assert.equal(await run(new Blob([input])),null)
  assert.equal(await run(file,{manualMealBuildMode:true}),null)
  assert.equal(await run(file,{method:'text'}),null)
  assert.equal(await run(file,{savingDiaryPreview:{current:true}}),undefined)
  assert.equal(uploads,0)
  assert.equal(await run(file),url)
  assert.equal(uploads,1)
  assert.equal(await run(file,{fetch:async()=>new Response(null,{status:503})}),null)
  assert.equal(notices,1)
  console.log('PASS default off, changed file, manual/text meals, duplicate click, consent and unavailable storage')
  assert.match(ui,/checked=\{photoForHistory === photoFile\}/)
  assert.match(ui,/photo: diaryPreview,/)
  assert.doesNotMatch(ui,/photo: (method === 'photo' \? )?photoPreview/)
  assert.doesNotMatch(read('app/onboarding/page.tsx'),/upload-(supplement|medication)-image/)
  console.log('PASS retention controls and separation of photo, label and nutrition data')
}
main().catch(err=>{console.error(err);process.exitCode=1})
