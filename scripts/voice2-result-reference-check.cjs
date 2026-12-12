#!/usr/bin/env node
'use strict'
// Published-result references with actual core update + normal journal routes.
// All auth/tables are synthetic; no providers, app bootstrap or real storage.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),crypto=require('node:crypto'),core=require('./voice2-core-actions-check.cjs'),root=path.resolve(__dirname,'..'),cache=new Map(),clone=value=>JSON.parse(JSON.stringify(value))
function load(name){if(cache.has(name))return cache.get(name);assert(['native-assistant-registry','native-assistant-runtime','native-assistant-catalog','native-assistant-domain-adapters','native-assistant-action-id','native-assistant-record-reads'].includes(name));const exports={},code=ts.transpileModule(fs.readFileSync(path.join(root,'lib',name+'.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;new Function('exports','require',code)(exports,id=>{if(id==='crypto')return crypto;if(id.startsWith('./'))return load(id.slice(2));throw Error('Forbidden import '+id)});cache.set(name,exports);return exports}
const {createAssistantRegistry}=load('native-assistant-registry'),{createAssistantRuntime}=load('native-assistant-runtime'),ctx=()=>({actorId:'owner',localDate:'2026-10-17',capabilities:[]})
function runtime(operations,context=ctx){let saved=null;const registry=createAssistantRegistry(operations),r=createAssistantRuntime({registry,authorize:async()=>{},store:{runExclusive:async(actor,id,work)=>work(saved&&clone(saved),async next=>{assert.equal(next.actorId,actor);assert.equal(next.id,id);saved=clone(next)})}});return{r,registry,handle:command=>r.handle(context(),'projection-session',command),saved:()=>clone(saved)}}
function actual(){core.reset();let reads=0;const normal=core.load('app/api/health-journal/route.ts'),Req=core.request().constructor,catalog=load('native-assistant-catalog').createNativeAssistantCatalog({authenticatedActor:async()=> 'owner',foodRead:async()=>{throw Error('unused')},healthJournal:{create:async()=>{throw Error('unused')},read:async(_context,{localDate})=>{reads++;const url=new URL('/api/health-journal','https://synthetic.invalid');url.searchParams.set('date',localDate);const response=await normal.GET(new Req(url,{headers:{authorization:'Bearer synthetic'}}));assert(response.ok);return response.json()}}}),f=runtime([core.registry.get('journal.health.update'),catalog.get('journal.health.read')]);return{...f,reads:()=>reads}}
const steps=(path=['id'])=>[{id:'edited',operation:'journal.health.update',values:{id:'journal-a',localDate:'2026-10-17',changes:{content:'Exact changed journal content.\nSecond complete line.'}}},{id:'reopened',operation:'journal.health.read',values:{id:{$from:'edited',path},localDate:'2026-10-17'}}]
let groups=0;async function check(name,run){await run();groups++;console.log('PASS '+name)}
async function run(){
 await check('verified exercise search resolves the exact pace for review and asks on ambiguity without saving',async()=>{
  const normal=require('./voice2-normal-actions-check.cjs').setup()
  const items=[{id:91,name:'Walking, uphill'},{id:42,name:'Walking, 5 km/h'},{id:83,name:'Walking, brisk, 6.5 km/h'}]
  const [types]=load('native-assistant-record-reads').createNativeAssistantRecordReadOperations({
   operations:['exercise.types'],authenticatedActor:async()=> normal.ctx().actorId,
   read:async()=>({actorId:normal.ctx().actorId,readOnly:true,data:{items}}),
  })
  normal.type({...items[1],met:3.3})
  const create=core.core.createNativeAssistantCoreActions(normal.dependencies).find(op=>op.id==='exercise.create')
  const fresh=()=>runtime([types,create],normal.ctx)
  const plan=(search='walking',durationMinutes=36,path=['id'])=>({type:'plan',steps:[
   {id:'types',operation:'exercise.types',values:{limit:100,search}},
   {id:'walk',operation:'exercise.create',values:{localDate:ctx().localDate,distanceKm:3,durationMinutes,exerciseTypeId:{$from:'types',path}}},
  ]})
  const f=fresh(),command=plan(),review=await f.handle(command),step=review.steps[1]
  assert.equal(step.status,'review');assert.equal(normal.calls.post,0)
  assert.deepEqual(step.values,command.steps[1].values)
  assert.match(step.prepared.summary,/Walking, 5 km\/h for 36 minutes.*3 km, 139 estimated calories/)
  const confirm={type:'confirm',reviewId:step.reviewId}
  assert.equal((await f.handle(confirm)).steps[1].status,'completed')
  await f.handle(confirm);assert.equal(normal.calls.post,1)
  const [saved]=normal.h.state().exercise
  assert.equal(saved.exerciseTypeId,42);assert.equal(saved.durationMinutes,36)
  assert.equal(saved.distanceKm,3);assert.equal(Math.round(saved.calories),139)
  const distanceOnly=plan('walk')
  delete distanceOnly.steps[1].values.durationMinutes
  const estimate=(await fresh().handle(distanceOnly)).steps[1]
  assert.equal(estimate.status,'review')
  assert.match(estimate.prepared.summary,/36 minutes .*estimated from distance and the selected walking pace/)
  assert.equal(normal.calls.post,1)
  await assert.rejects(()=>fresh().handle(plan('walk',36,['actorId'])),error=>error.code==='invalid_reference')
  const ambiguous=fresh()
  const question=(await ambiguous.handle(plan('walk',31))).steps[1]
  assert.equal(question.status,'needs_details');assert.match(question.clarification.message,/exercise/)
  const corrected=await ambiguous.handle({type:'correct',stepId:'walk',values:{durationMinutes:36}})
  assert.equal(corrected.steps[1].prepared.data.normal.draft.exercise.exerciseTypeId,42)
  items.push({id:12,name:'Walking, 5 km/h'})
  assert.equal((await fresh().handle(distanceOnly)).steps[1].status,'needs_details')
  assert.equal((await fresh().handle(plan())).steps[1].status,'needs_details')
  items.length=0
  assert.equal((await fresh().handle(plan())).steps[1].status,'needs_details')
  assert.equal(normal.calls.post,1)
 })
 await check('actual core top-level published ID chains into exact owned normal journal read',async()=>{
  const f=actual(),review=await f.handle({type:'plan',steps:steps()}),confirmed=await f.handle({type:'confirm',reviewId:review.steps[0].reviewId});assert.equal(confirmed.steps[0].result.id,undefined);assert.equal(confirmed.steps[0].result.normal.id,'journal-a');assert.equal(f.r.plannerSnapshot(ctx(),confirmed).steps[0].result.id,'journal-a')
  const completed=await f.handle({type:'advance'});assert.equal(completed.status,'completed');assert.equal(completed.steps[1].result.entry.id,'journal-a');assert.equal(completed.steps[1].result.entry.content,'Exact changed journal content.\nSecond complete line.');assert.equal(f.reads(),1);assert.equal(core.writes().length,1)
 })
 await check('raw private receipt paths hidden by the projection cannot become later arguments',async()=>{
  const f=actual(),review=await f.handle({type:'plan',steps:steps(['normal','id'])});await f.handle({type:'confirm',reviewId:review.steps[0].reviewId});await assert.rejects(()=>f.handle({type:'advance'}),error=>error.code==='invalid_reference');assert.equal(f.reads(),0);assert.equal(core.writes().length,1);assert.equal(f.saved().steps[1].status,'pending')
 })
 await check('correction dry validation uses the published contract and cannot poison retained reference fields',async()=>{
  const f=actual(),review=await f.handle({type:'plan',steps:steps()});await f.handle({type:'confirm',reviewId:review.steps[0].reviewId});const before=f.saved()
  await assert.rejects(()=>f.handle({type:'correct',stepId:'reopened',values:{id:{$from:'edited',path:['normal','id']}}}),error=>error.code==='invalid_reference');assert.deepEqual(f.saved(),before);assert.equal((await f.handle({type:'advance'})).steps[1].result.entry.id,'journal-a');assert.equal(core.writes().length,1)
 })
 await check('a projected saved object containing $from remains literal data rather than another reference',async()=>{
  const literal={$from:'unavailable',path:['PRIVATE_RAW_FIELD']},schema={type:'object',properties:{payload:{type:'object',properties:{$from:{type:'string',maxLength:100},path:{type:'array',minItems:0,maxItems:10,items:{type:'string',maxLength:100}}},required:['$from','path']}},required:['payload']};let received
  const f=runtime([{id:'saved.read',kind:'read',description:'Synthetic projected source',normalHandler:'synthetic-owned',input:{type:'object',properties:{},required:[]},read:async()=>({rawPayload:literal,privateField:'PRIVATE_HIDDEN'}),verify:async()=>true,plannerResult:result=>({payload:result.rawPayload})},{id:'literal.read',kind:'read',description:'Synthetic literal receiver',normalHandler:'synthetic-owned',input:schema,read:async(_ctx,values)=>{received=clone(values.payload);return{payload:received}},verify:async()=>true,plannerResult:result=>result}])
  const result=await f.handle({type:'plan',steps:[{id:'source',operation:'saved.read',values:{}},{id:'target',operation:'literal.read',values:{payload:{$from:'source',path:['payload']}}}]});assert.equal(result.status,'completed');assert.deepEqual(received,literal);assert.deepEqual(result.steps[1].result.payload,literal)
 })
 await check('operations without a result projection retain the legacy raw reference contract',async()=>{
  let received;const f=runtime([{id:'legacy.read',kind:'read',description:'Legacy fixture',normalHandler:'synthetic',input:{type:'object',properties:{},required:[]},read:async()=>({value:'Legacy exact value'}),verify:async()=>true},{id:'target.read',kind:'read',description:'Receiver',normalHandler:'synthetic',input:{type:'object',properties:{text:{type:'string',maxLength:100}},required:['text']},read:async(_ctx,values)=>{received=values.text;return{text:received}},verify:async()=>true}]);await f.handle({type:'plan',steps:[{id:'legacy',operation:'legacy.read',values:{}},{id:'target',operation:'target.read',values:{text:{$from:'legacy',path:['value']}}}]});assert.equal(received,'Legacy exact value')
 })
 console.log(`VOICE 2 published result references: ${groups} actual-source offline groups passed. No providers, live credits or real database.`)
}
if(require.main===module)run().catch(error=>{console.error(error);process.exitCode=1})
module.exports={run}
