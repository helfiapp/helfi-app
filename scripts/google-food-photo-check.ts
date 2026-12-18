import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
import ts from 'typescript'
import sharp from 'sharp'
import { calculateFoodItemTotals } from '../lib/food-item-totals'

// Test with a synthetic image and a local transport only. The sandbox has no
// credentials, process environment, network or external storage.
function load(path:string, env:any, mocks:Record<string,any>, transport:any, globals:Record<string,any>={}) {
  const src = ts.transpileModule(fs.readFileSync(path,'utf8'), {compilerOptions:{
    target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS, esModuleInterop:true
  }}).outputText
  const box:any = {exports:{}, process:{env}, Buffer, Date, AbortSignal, AbortController, setTimeout, clearTimeout, ...globals, fetch:transport, require:(name:string)=>{
    if (!(name in mocks)) throw Error('Unexpected module '+name)
    return mocks[name]
  }}
  vm.runInNewContext(src,box)
  return box.exports
}

async function checkTrial(mocks:Record<string,any>, transport:any, args:any, sent:()=>number, header:()=>string){
  const env:Record<string,string> = {}
  const config = {apiKey:'synthetic-trial', mode:'paid', userId:'pilot'}
  let secret = JSON.stringify(config)
  let stages = ['AWSCURRENT']
  let now = 0, reads = 0, timeoutMs = 0
  let expire!: () => void
  let lastSignal!: AbortSignal
  let options:any, input:any
  const sdk = {
    GetSecretValueCommand: class { constructor(readonly input:any) {} },
    SecretsManagerClient: class {
      constructor(settings:any) { options = settings }
      async send(command:any, request:any){
        reads++
        input = command.input
        lastSignal = request.abortSignal
        if (secret === 'unavailable') throw new Error('synthetic failure')
        if (secret === 'pending') { expire(); return new Promise(() => {}) }
        return {SecretString:secret, VersionStages:stages}
      }
      destroy(){}
    },
  }
  const adapters = {...mocks, '@aws-sdk/client-secrets-manager':sdk}
  const availability = load('lib/google-food-availability.ts',env,adapters,transport,{
    Date:{now:()=>now}, clearTimeout:()=>{},
    setTimeout:(callback:()=>void,ms:number)=>{
      if (ms !== 60_000) { timeoutMs=ms; expire=callback }
      return {unref(){}}
    },
  })
  const photos = load('lib/google-food-photo.ts',env,{...adapters,'./google-food-availability':availability},transport)
  const upload = (overrides:any={})=>photos.tryGoogleFoodPhoto({...args,scope:'meal',instruction:'read food',json:true,...overrides})
  const enabled = availability.googleFoodPhotosEnabled
  assert.equal(await enabled('pilot'),false)
  env.NODE_ENV='production'
  env.HELFI_GOOGLE_FOOD_MODE='off'
  assert.equal(await enabled('pilot'),false)
  env.HELFI_GOOGLE_FOOD_MODE='paid'
  env.HELFI_GOOGLE_FOOD_KEY='synthetic-env'
  assert.equal(await enabled('pilot'),false,'no trial ID cannot enable every account')
  env.HELFI_GOOGLE_FOOD_USER_ID='pilot'
  assert.equal(await enabled('pilot'),true)
  assert.equal(await enabled('other'),false)
  delete env.HELFI_GOOGLE_FOOD_MODE
  delete env.HELFI_GOOGLE_FOOD_KEY
  delete env.HELFI_GOOGLE_FOOD_USER_ID
  assert.equal(await upload({consent:undefined}),null)
  assert.equal(await enabled(''),false)
  assert.equal(reads,0)
  assert.deepEqual(await Promise.all([enabled('pilot'),enabled('other')]),[true,false])
  assert.equal(reads,1)
  assert.equal(timeoutMs,1100)
  assert.equal(options.region,'ap-southeast-2')
  assert.equal(options.maxAttempts,1)
  assert.ok(!('credentials' in options))
  assert.equal(input.SecretId,'helfi/food/gemini-trial-v1')
  assert.equal(await upload({userId:'other'}),null)
  assert.equal(sent(),0)
  assert.ok(await upload())
  assert.equal(header(),config.apiKey)
  assert.equal(sent(),1)
  now=59_999
  assert.equal(await enabled('pilot'),true)
  assert.equal(reads,1)
  now=60_000
  secret=JSON.stringify({...config,userId:'other'})
  assert.equal(await enabled('pilot'),false)
  assert.equal(await enabled('other'),true)
  assert.equal(reads,2)
  // The explicit production label permits all authenticated diary users.
  // No expansion into fridge chat, reused uploads or a stale credential.
  stages = ['AWSCURRENT','HELFI_FOOD_DIARY_DEFAULT']
  now+=60_000
  assert.equal(await enabled(' '),false)
  assert.equal(await enabled('customer-a'),true)
  assert.equal(await enabled('customer-b'),true)
  assert.equal(await enabled('customer-a','chat'),false)
  assert.equal(await enabled('other','chat'),true)
  assert.equal(await upload({userId:'customer-a', consent:undefined}),null)
  assert.equal(await upload({userId:'customer-a', scope:'fridge'}),null)
  assert.equal(await upload({userId:'customer-a', source:'chat', scope:'label'}),null)
  assert.equal(sent(),1)
  for (const scope of ['meal','label','recipe']) assert.ok(await upload({userId:'customer-b',scope}))
  assert.equal(sent(),4)
  for (const inactive of [['AWSCURRENT'],['AWSPREVIOUS','HELFI_FOOD_DIARY_DEFAULT']]) {
    stages=inactive
    now+=60_000
    assert.equal(await enabled('customer-b'),false)
    assert.equal(await enabled('other'),true)
  }
  stages=['AWSCURRENT','HELFI_FOOD_DIARY_DEFAULT']
  for (const invalid of ['', '{', 'null', JSON.stringify({...config,userId:''}),
      JSON.stringify({...config,mode:'free'}), JSON.stringify({...config,apiKey:42}),
      JSON.stringify({...config,apiKey:' '}), 'unavailable', 'pending']) {
    now+=60_000
    secret=invalid
    const before:number=reads
    assert.equal(await upload(),null)
    assert.equal(await enabled('pilot'),false)
    assert.equal(reads,before+1,'one attempt per cache interval')
    if (invalid==='pending') assert.equal(lastSignal.aborted,true)
  }
  assert.equal(sent(),4,'no Google upload or retry for unavailable trial')
  console.log('PASS production trial lookup, exact account, cache expiry, opt-out, invalid configuration and timeout')
}

async function main(){
  const env:any = {HELFI_GOOGLE_FOOD_KEY:'synthetic-only', HELFI_GOOGLE_FOOD_USER_ID:'pilot'}
  let requests=0, allowed=true, last:any, failed=0
  const item = {name:'rice',serving_size:'60 g',servings:1,isGuess:true,calories:78,carbs_g:17,protein_g:1.6,fat_g:0.2,fiber_g:null,sugar_g:0}
  const valid = {components:['rice'],items:[item],total:{calories:9999}}
  const usageMetadata = {promptTokenCount:1314,candidatesTokenCount:951,thoughtsTokenCount:151,totalTokenCount:2416}
  const good = {candidates:[{finishReason:'STOP',content:{parts:[{thought:true,text:'ignore'},{text:JSON.stringify(valid)}]}}],usageMetadata}
  let reply:any=good
  const transport=async(url:string,opts:any)=>{
    requests++
    last={url,opts}
    if(reply==='timeout')throw new Error('synthetic timeout')
    return {ok: reply!=='limit',json:async()=>reply}
  }
  const mocks:any={'server-only':{}, 'node:crypto':{randomUUID:()=> 'local'},sharp,
    './cost-meter':{getBillingMarkupMultiplier:()=>2}, './food-item-totals':{calculateFoodItemTotals},
    './ai-safety':{assertAiUsageAllowed:async()=>{if(!allowed)throw Error('withdrawn')}},
    './ai-usage-logger':{logAiUsageEvent:async()=>{failed++}}}
  mocks['./google-food-availability']=load('lib/google-food-availability.ts',env,mocks,transport)
  const g=mocks['./google-food-photo']=load('lib/google-food-photo.ts',env,mocks,transport)
  const m=load('lib/google-meal-photo.ts',env,mocks,transport)
  const bytes=await sharp({create:{width:16,height:16,channels:3,background:'green'}}).withMetadata({exif:{IFD0:{Artist:'private'}}}).jpeg().toBuffer()
  assert.ok((await sharp(bytes).metadata()).exif)
  const args={userId:'pilot',consent:'2026-12-17',imageDataUrl:'data:image/jpeg;base64,'+bytes.toString('base64'),maxTokens:4096,label:false,history:'private'}
  assert.equal(await m.readGoogleMeal(args),null)
  env.HELFI_GOOGLE_FOOD_MODE='paid'
  for(const patch of [{consent:undefined},{consent:true},{userId:'other'},{imageDataUrl:'https://example.com/img'},{imageDataUrl:'data:image/jpeg;base64,AAAA'},{maxTokens:99999}])
    assert.equal(await m.readGoogleMeal({...args,...patch}),null)
  allowed=false
  await assert.rejects(m.readGoogleMeal(args),/withdrawn/)
  assert.equal(requests,0)
  allowed=true
  const actual=await m.readGoogleMeal(args)
  assert.equal(actual.completion.model,'gemini-3.8-flash')
  assert.equal(actual.completion.foodMeasurement.estimatedUsd,g.googleFoodUsage(usageMetadata).usd)
  assert.equal(actual.completion.foodMeasurement.cachedInput,0)
  assert.ok(actual.completion.foodMeasurement.elapsedMs >= 0)
  assert.equal(requests,1)
  const content=actual.completion.choices[0].message.content
  assert.match(content,/Calories: 78/)
  assert.doesNotMatch(content,/9999|ignore/)
  assert.equal(actual.completionTokens,1102)
  assert.equal(g.googleFoodUsage(usageMetadata,Date.UTC(2026,11,20)).usd,0.005118)
  assert.equal(g.googleFoodUsage(usageMetadata,Date.UTC(2027,0,2)).usd,0.010236)
  assert.equal(g.googleFoodUsage({...usageMetadata,totalTokenCount:1}),null)
  assert.equal(last.url,'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent')
  const body=JSON.parse(last.opts.body)
  assert.equal(body.generationConfig.thinkingConfig.thinkingLevel,'LOW')
  assert.equal(body.generationConfig.mediaResolution,'MEDIA_RESOLUTION_HIGH')
  assert.doesNotMatch(last.opts.body,/private|pilot|synthetic-only/)
  assert.equal((await sharp(Buffer.from(body.contents[0].parts[1].inlineData.data,'base64')).metadata()).exif,undefined)
  for(const bad of ['limit','timeout',{}, {...good,usageMetadata:{}},{candidates:[{finishReason:'MAX_TOKENS'}]}]){
    reply=bad
    assert.equal(await m.readGoogleMeal(args),null)
  }
  for(const bad of [{promptFeedback:{blockReason:'SAFETY'}},{candidates:[{finishReason:'SAFETY'}]}]){
    reply=bad
    await assert.rejects(m.readGoogleMeal(args),(e:any)=>e.code==='google_food_safety')
  }
  for(const bad of [{items:[]},{...valid,components:['rice','egg']},{...valid,items:[{...item,calories:null}]},{...valid,items:[{...item,servings:2}]},{...valid,items:[{...item,fat_g:-2}]}]){
    reply={...good,candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(bad)}]}}]}
    assert.equal(await m.readGoogleMeal(args),null)
  }
  assert.equal(failed,5)
  reply=good
  requests=0
  await checkTrial(mocks,transport,args,()=>requests,()=>last.opts.headers['x-goog-api-key'])
  console.log('PASS Google photo decisions, no free-mode sends, withdrawal, safety, low mode, metadata removal, usage, totals and fallback eligibility')
}
main().catch(e=>{console.error(e);process.exitCode=1})
