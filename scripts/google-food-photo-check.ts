import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
import ts from 'typescript'
import sharp from 'sharp'
import { calculateFoodItemTotals } from '../lib/food-item-totals'

// Test with a synthetic image and a local transport only. The sandbox has no
// credentials, process environment, network or external storage.
function load(path:string, env:any, mocks:Record<string,any>, transport:any) {
  const src = ts.transpileModule(fs.readFileSync(path,'utf8'), {compilerOptions:{
    target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS, esModuleInterop:true
  }}).outputText
  const box:any = {exports:{}, process:{env}, Buffer, Date, AbortSignal, fetch:transport, require:(name:string)=>{
    if (!(name in mocks)) throw Error('Unexpected module '+name)
    return mocks[name]
  }}
  vm.runInNewContext(src,box)
  return box.exports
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
  console.log('PASS Google photo decisions, no free-mode sends, withdrawal, safety, low mode, metadata removal, usage, totals and fallback eligibility')
}
main().catch(e=>{console.error(e);process.exitCode=1})
