#!/usr/bin/env node
// Execute the full production report handler and metering path with in-memory
// answers, synthetic provider replies and no network or application secrets.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const deps = { crypto: require('node:crypto') }
const env = {SCHEDULER_SECRET:'synthetic-scheduler'}
const quiet = { warn(){}, error(){}, log(){} }
function load(file) {
  const module = { exports: {} }
  const code = ts.transpileModule(fs.readFileSync(file,'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText
  vm.runInNewContext(code, {
    module, exports: module.exports, process: { env }, console: quiet, Date, setTimeout:fn=>fn(),
    require(name) {
      if (!(name in deps)) throw Error('Unexpected dependency '+name)
      return deps[name]
    },
  }, { filename: file })
  return module.exports
}
deps['./health-setup-routine'] = load('lib/health-setup-routine.ts')
deps['./interaction-review'] = load('lib/interaction-review.ts')
deps['@/lib/weekly-report-review'] = load('lib/weekly-report-review.ts')
deps['@/lib/cost-meter'] = deps['./cost-meter'] = load('lib/cost-meter.ts')
deps['./ai-models'] = load('lib/ai-models.ts')
deps['./food-photo-model'] = {}
deps['./run-context'] = { getRunContext: () => null }
deps['@/lib/error-reporter'] = { reportCriticalError() {} }
deps['@/lib/ai-safety'] = { assertAiUsageAllowed: async () => { checks++ } }
deps['@/lib/metered-openai'] = load('lib/metered-openai.ts')
deps['@/lib/ai-usage-logger'] = { logAIUsage: async () => {} }
let pending,queue,ready,reads,flags, checks, input, called, saved, failed, notified, charged, errors
const row = (name, data) => ({ name, category: JSON.stringify(data), currentRating: 4 })
const products = name => Array.from({ length: 12 }, (_,i) => ({
  name: i === 11 ? name : name.slice(0,3) + ' item ' + i,
  dosage: (i+1)+' mg', timing:['morning','evening'], id:name + i, imageUrl:'private-image',
}))
const supplements = products('Vitamin K')
const medications = products('Warfarin')
const allergies = Array.from({length:11},(_,i)=>'allergy '+i)
const goals = [
  ...Array.from({length:11},(_,i)=>row('Goal '+i, {})),
  row('__ALLERGIES_DATA__', { allergies, diabetesType:'type 2' }),
  row('__ALLERGIES_DATA__', { allergies:['stale'] }),
  row('__HEALTH_SITUATIONS_DATA__',{ healthIssues:'A'.repeat(880)+' FINAL WARNING', healthProblems:'Concern',additionalInfo:'Restriction' }),
  row('__DIET_PREFERENCE__', { dietType:'vegan' }),
  row('__PROFILE_INFO_DATA__',{ dateOfBirth:'1985-01-01',email:'private-email' }),
  row('__BLOOD_RESULTS_DATA__',{ notes:'Blood note', reportIds:['private-report'], images:['private-image'] }),
  row('__PRIMARY_GOAL__',{goalChoice:'maintain', goalSugarMax:0,goalMacroSplit:{proteinPct:30},goalCalorieTarget:2200}),
  row('__HEALTH_SETUP_ROUTINE__',{schedules:{Warfarin11:'Tuesdays'},exerciseDurations:{walk:'45'}}),
  row('__SELECTED_ISSUES__',Array.from({length:10},(_,i)=>'Concern '+i)),
]
const prisma = {
  user:{findUnique:async()=>({weight:80,height:175,gender:'MALE',exerciseTypes:['walk'],exerciseFrequency:'3'})},
  healthGoal:{findMany:async()=>flags.corrupt ? [row('Goal',{}),{name:'__ALLERGIES_DATA__',category:'{'}] : flags.minimal ? [row('Goal',{})] : goals},
  supplement:{findMany:async()=>flags.minimal ? [] : supplements},
  medication:{findMany:async()=>{if(flags.readError)throw Error('unavailable');return flags.minimal ? [] : medications}},
  interactionAnalysis:{findFirst:async args=>{
    assert.equal(args.where.userId,'tester')
    return {
      medicationsAnalyzed:medications.map(p=>({...p,scheduleInfo:p.id==='Warfarin11' ? flags.stale ? 'Daily' : 'Tuesdays' : ''})),
      supplementsAnalyzed:supplements,
      analysisData:{reviewVersion:2,reviewComplete:true,interactions:[
        {substance1:medications[0].name,substance2:supplements[0].name,severity:'medium',description:'Saved caution'},
      ]},
    }
  }},
  $queryRawUnsafe:async()=>[],
}
for(const name of ['foodLog','waterLog','healthLog','healthJournalEntry','medicalImageAnalysis','exerciseLog','exerciseEntry','symptomAnalysis','report','labResult']) {
  prisma[name]={findMany:async()=>flags[name]||[]}
}
deps['@/lib/prisma']={prisma}
deps['next/server']={NextResponse:{json:(data,init)=>({data,status:init?.status||200})}}
deps['@/lib/ai-consent']={hasAiSharingConsent:async()=>true}
deps['@/lib/weekly-report-request-auth']={
  getWeeklyReportRequestUser:async()=>({id:'tester',email:'info@sonicweb.com.au'}),
  isWeeklyReportHealthSetupComplete:async()=>true,
}
deps['@/lib/credit-system']={CreditManager:class {
  async getWalletStatus(){if(flags.walletError) throw Error('wallet');return {totalAvailableCents:405}}
}}
deps['@/app/api/mood/_db']={ensureMoodTables:async()=>{}}
deps['@/lib/talk-to-ai-chat-store']={ensureTalkToAITables:async()=>{}}
deps['@/lib/encryption']={}
deps['@/lib/qstash']={publishWithQStash:async (path,body)=>{
  assert.equal(path,'/api/reports/weekly/run')
  assert.equal(JSON.stringify(body),JSON.stringify({userId:'tester',resumeReportId:'current'}))
  queue=body; return {ok:!flags.queueError}
}}
deps['@/lib/weekly-health-report']={
  savePendingReview:async (u,id,review)=>{pending={...JSON.parse(JSON.stringify(review)),started:new Date()}},
  getPendingReview:async (u,id)=>u==='tester'&&id==='current'&&!saved&&!failed?pending:null,
  getWeeklyReportState:async()=>({reportsEnabled:true,nextReportDueAt:new Date().toISOString()}),
  getWeeklyReportByPeriod:async()=>null,
  createWeeklyReportRecord:async()=>({id:'current',status:'RUNNING',alreadyClaimed:flags.busy}),
  updateWeeklyReportRecord:async(u,id,update)=>{failed=update.status;return update},
  resolveWeeklyReportTimezone:async()=>'Australia/Melbourne',
  summarizeCoverage:()=>null,
  queueWeeklyReportNotification:async()=>{notified++},
  finalizeWeeklyReport:async(u,id,update)=>{
    if(flags.finalError)throw Error('save')
    if(flags.spent)return null
    if(flags.revoked)throw Object.assign(Error('withdrawn'),{code:'ai_consent_required'})
    charged+=update.creditsCharged
    saved=update
    return update
  },
}
async function provider(params){
  called++
  try {
    assert.equal(params.model,'gpt-6.3-astra')
    assert.equal(params.reasoning.effort,'medium')
    assert.equal(params.service_tier,'default')
    assert.ok(params.instructions && params.background && params.store===false)
    assert.ok(!('temperature' in params) && !('max_tokens' in params))
    assert.equal(params.text.format.strict,true)
    input=JSON.parse(params.input)
    const schema=params.text.format.schema.properties
    assert.equal(schema.setupReview.required.join(),Object.keys(input.requiredReview).join())
    const sections=Object.fromEntries(schema.sections.required.map(k=>[k,{working:[],suggested:[],avoid:[]}]))
    const setupReview={}
    for(const key of Object.keys(input.requiredReview)){
      const pair=/^(supplements|medications)\[(\d+)\]$/.exec(key)
      setupReview[key]={name:pair?input[pair[1]][Number(pair[2])].name:key,reason:'Consider '+key}
    }
    if(flags.omission)delete setupReview['medications[11]']
    if(flags.wrong)setupReview['supplements[0]'].name='Other product'
    if(flags.bad)sections.nutrition.working=[{}]
    const content=flags.invalid?'not-json':JSON.stringify({summary:'Your week',wins:[],gaps:[],sections,setupReview})
    ready={id:'resp_test',model:flags.other?'other':params.model,status:flags.cut?'incomplete':'completed',output:[{
      type:'message',status:'completed',content:[{type:flags.refused?'refusal':'output_text',text:content}]
    }],usage:flags.noUsage?{}:{input_tokens:10000,output_tokens:1000,input_tokens_details:{cached_tokens:5000}}}
    return flags.async?{id:'resp_test',status:'queued'}:ready
  } catch(e){errors.push(e);throw e}
}
deps.openai=class {constructor(){this.responses={create:provider,cancel:async()=>{},retrieve:async id=>{
  reads++;assert.equal(id,ready.id)
  if(flags.mismatch)return {...ready,id:'different'}
  return reads===1?{id,status:'in_progress'}:ready
}}}}
deps['@/lib/weekly-nutrition'] = load('lib/weekly-nutrition.ts')
const api=load('app/api/reports/weekly/run/route.ts')
let count=0
async function run(scenario,expected){
  flags=scenario;pending=queue=ready=null;reads=0;checks=called=charged=notified=0;saved=input=failed=null;errors=[]
  let res=await api.POST({headers:new Headers(),json:async()=>({triggerSource:'manual'})})
  if(errors.length)throw errors[0]
  if(flags.async && !flags.queueError){
    const resume=(auth=true,body=queue)=>api.POST({headers:new Headers(auth?{authorization:'Bearer '+env.SCHEDULER_SECRET}:{}),json:async()=>body})
    assert.equal(res.data.status,'running')
    assert.equal(charged+notified,0)
    assert.equal((await resume(false)).data.error,'Unauthorized')
    assert.equal((await resume(true,{...queue,userId:'other'})).data.status,'skipped')
    assert.equal(reads,0)
    if(flags.expired)pending.started=0
    res=await resume()
    if(!flags.expired&&!flags.mismatch){
      assert.equal(res.data.status,'running')
      assert.equal(charged+notified,0)
      res=await resume()
      assert.equal((await resume()).data.status,'skipped')
      assert.equal(reads,2)
    }
    assert.equal(called,1)
  }
  assert.equal(res.data.status||failed,expected,JSON.stringify(scenario))
  assert.equal(called,checks)
  assert.equal(charged,expected==='ready'?17:0)
  assert.equal(notified,['ready','locked'].includes(expected)?1:0)
  if(expected==='FAILED'||expected==='skipped')assert.equal(failed,'FAILED')
  count++
}
;(async()=>{
  await run({},'ready')
  assert.equal(input.profile.ageYears,new Date().getUTCFullYear()-1985)
  assert.equal(input.profile.exerciseDurations.walk,'45')
  assert.equal(input.primaryGoal.goalSugarMax,0)
  assert.equal(input.primaryGoal.goalMacroSplit.proteinPct,30)
  assert.equal(input.dietTypes[0],'vegan')
  assert.equal(input.allergies[10],allergies[10])
  assert.equal(input.bloodResults.notes,'Blood note')
  assert.equal(input.medications[11].scheduleInfo,'Tuesdays')
  assert.equal(input.issues.length,10);assert.equal(input.goals.length,11)
  assert.ok(input.healthSituations.healthIssues.endsWith('FINAL WARNING'))
  assert.doesNotMatch(JSON.stringify(input),/private-|1985-01-01|stale/)
  assert.match(saved.summary,/Warfarin \+ Vitamin K/)
  assert.match(JSON.stringify(saved.report),/Saved caution/)
  assert.equal(saved.report.sections.medications.suggested.length,12)
  assert.ok(saved.dataSummary.reviewedTopics.length>50)
  const record=(ago,props)=>{
    const createdAt=new Date(Date.now()-ago*86400000)
    return {createdAt,localDate:createdAt.toISOString().slice(0,10),...props}
  }
  await run({async:true,foodLog:[
    record(2,{name:'Oats',nutrients:{calories:500,protein_g:20,fiber_g:9}}),
    record(2,{name:'Soup',nutrients:{kcal:300,protein:10}}),
    record(1,{name:'Toast',nutrients:{calories:400,fiber_g:0}}),
  ],waterLog:[record(2,{amountMl:600}),record(2,{amountMl:500}),record(1,{amountMl:700})]},'ready')
  const {nutritionSummary:food,hydrationSummary:water}=saved.dataSummary
  assert.equal(food.dailyAverages.calories,600)
  assert.equal(food.dailyAverages.protein_g,30)
  assert.equal(food.dailyAverages.fiber_g,4.5)
  assert.equal(food.targets.calories,2200)
  assert.equal(food.measuredDays.protein_g,1)
  assert.equal(food.dailyTotals[0].foods[0].name,'Oats')
  assert.equal(input.nutritionSummary.measuredDays.protein_g,1)
  assert.equal(input.nutritionSummary.dailyAverages.calories,600)
  assert.equal(water.dailyAverageMl,900)
  assert.equal(input.hydrationSummary.dailyAverageMl,900)
  await run({async:true},'ready')
  await run({async:true,revoked:true},'skipped')
  await run({async:true,queueError:true},'FAILED')
  await run({async:true,expired:true},'skipped')
  await run({async:true,mismatch:true},'FAILED')
  await run({async:true,wrong:true},'FAILED')
  await run({async:true,noUsage:true},'FAILED')
  await run({stale:true},'ready')
  assert.doesNotMatch(JSON.stringify(saved.report),/Saved caution/)
  assert.match(JSON.stringify(saved.report),/Interaction check needed/)
  await run({minimal:true},'ready')
  assert.doesNotMatch(JSON.stringify(saved.report),/pharmacist|supplement stack|Omega-3/)
  await run({busy:true},'running');assert.equal(called,0)
  await run({spent:true},'locked')
  await run({revoked:true},'skipped')
  for(const key of ['omission','wrong','bad','invalid','other','noUsage','cut','refused','finalError','readError','corrupt','walletError']){
    await run({[key]:true},'FAILED')
    if(['readError','corrupt','walletError'].includes(key))assert.equal(called,0)
  }
  console.log(count+' end-to-end report scenarios passed using synthetic data and simulated AI, wallet and storage.')
})().catch(e=>{console.error(e);process.exitCode=1})
