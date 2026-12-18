// Offline. Use react-test-renderer@18.3.1 and react@18.3.1 in a temporary NODE_PATH.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const renderer = require('react-test-renderer')
const React = require(require.resolve('react', {paths: [require.resolve('react-test-renderer')]}))
const read = file => fs.readFileSync(file, 'utf8')
const part = (s, a, b) => {
  const start = s.indexOf(a), end = s.indexOf(b, start)
  assert(start >= 0 && end > start, a)
  return s.slice(start, end)
}
function run(source, vars = {}) {
  const exports = {}
  const js = ts.transpileModule(source, {compilerOptions:{
    target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS, jsx:ts.JsxEmit.React
  }}).outputText
  vm.runInNewContext(js, {exports, React, ...React, ...vars})
  return exports
}
const review = run(read('lib/interaction-review.ts'))
const page = read('app/onboarding/page.tsx')
const base = {supplements:[{name:'Vitamin K',dosage:'1',timing:['am'],scheduleInfo:'Mon'}],medications:[{name:'Warfarin'}]}
const low = {reviewVersion:2,reviewComplete:true,overallRisk:'low',interactions:[]}
const pairs = Array.from({length:5}, (_,i)=>({substance1:'A',substance2:'B'+i,severity:'high',description:'Caution '+i}))
const high = {...low,overallRisk:'high',interactions:pairs}
const row = {id:'1',createdAt:'2026-12-10',analysisData:high,supplementsAnalyzed:base.supplements,medicationsAnalyzed:base.medications}
const reply = (payload,status=200)=>({ok:status===200,status,json:async()=>payload})
let count = 0
async function check(title,fn){await fn(); count++; console.log('PASS '+title)}
async function screen(initial,history,post,go=false){
  let tree, calls=0, settled=0, requests=0, next
  const {InteractionAnalysisStep:Step} = run('export '+part(page,'function InteractionAnalysisStep(', 'export default function Onboarding()'), {
    ...review, MedicalNotice: run(read('components/MedicalNotice.tsx')).default, window:{}, CreditPurchaseModal:()=>React.createElement('div',{},'Credit options'),
    fetch:async (path,options)=>{if(path.endsWith('history')) return history(); calls++;return post(JSON.parse(options.body))}
  })
  const props={initial,analysisRequestId:go?1:0,onNext:x=>next=x,onRequestConsumed:()=>requests++,onAnalysisSettled:()=>settled++}
  const view=()=>React.createElement(Step,props)
  await renderer.act(async()=>{ tree=renderer.create(view()) })
  return {
    text:()=>JSON.stringify(tree.toJSON()), calls:()=>[calls,requests,settled],
    update:async changes=>renderer.act(async()=>{Object.assign(props,changes);tree.update(view())}),
    click:async pattern=>renderer.act(async()=>{const button=tree.root.findAllByType('button').find(b=>pattern.test(b.findAllByType('span').flatMap(s=>s.children).concat(b.children).filter(c=>typeof c==='string').join(' ')));assert(button);button.props.onClick({stopPropagation(){},preventDefault(){}})}),
    next:()=>next,
  }
}
async function main(){
  const action = page.slice(0,page.indexOf('Check supplement and medication interactions'))
  const button = action.slice(action.lastIndexOf('<button'))+'Check supplement and medication interactions</button>'
  for(const [name,initial,medications,disabled] of [
    ['no products',{},[],true], ['supplements only',base,[],false],
    ['medication only',{},base.medications,false], ['both lists',base,base.medications,false]
  ]) await check('check button for '+name,async()=>{
    const view=run('export const action='+button,{initial,medications,handleNext:()=>{}})
    assert.equal(view.action.props.disabled,disabled)
  })
  await check('supplements alone request exactly one review with no medication',async()=>{
    const data={supplements:base.supplements,medications:[]}
    let submitted
    const ui=await screen(data,()=>reply({analyses:[]}),body=>{submitted=body;return reply({success:true,analysis:low})},true)
    assert.deepEqual(submitted,data)
    assert.deepEqual(ui.calls(),[1,1,1])
    assert.match(ui.text(),/Safety unconfirmed/)
  })
  for (const [name,initial,data] of [
    ['empty lists',{},[]],['no history',base,[]],['failed history',base,null],
    ['legacy result',base,[{...row,analysisData:{overallRisk:'low'}}]],
    ['partial result',base,[{...row,analysisData:{...low,reviewComplete:false}}]],
    ...['dosage','name','scheduleInfo','timing'].map(k=>['changed '+k,{...base,supplements:[{...base.supplements[0],[k]:k==='timing'?['pm']:'different'}]},[row]])
  ]) await check(name,async()=>{
    const ui=await screen(initial,()=>reply({analyses:data},data?200:500))
    assert.match(ui.text(),/Check needed/)
    assert.doesNotMatch(ui.text(),/Low Risk|No major cautions|Latest Analysis Results/)
    if(initial===base) assert.match(ui.text(),/clotting/)
    await ui.click(/Continue/)
    assert.equal(ui.next().interactionAnalysis,null)
    assert.deepEqual(ui.calls(),[0,0,0])
  })
  await check('an empty check and its history never suggest a safe combination', async()=>{
    const items={supplements:[{name:'Example A'},{name:'Example B'}],medications:[]}
    const ui=await screen(items,()=>reply({analyses:[{...row,analysisData:low,supplementsAnalyzed:items.supplements,medicationsAnalyzed:[]}]}))
    assert.match(ui.text(),/Safety unconfirmed/)
    assert.match(ui.text(),/did not flag a pair/)
    assert.match(ui.text(),/pharmacist/)
    await ui.click(/History/)
    assert.equal(ui.text().split('Safety unconfirmed').length,3)
    assert.doesNotMatch(ui.text(),/Low Risk|LOW|🟢|✅/)
  })
  await check('one product cannot be a pair', async()=>{
    const ui=await screen({supplements:[{name:'Example A'}]},()=>reply({analyses:[]}),()=>reply({success:true,analysis:low}),true)
    assert.match(ui.text(),/At least two products/)
    assert.doesNotMatch(ui.text(),/Low Risk|did not flag a pair/)
  })
  await check('current check lists all five cautions and invalidates immediately on edit',async()=>{
    const ui=await screen(base,()=>reply({analyses:[row]}))
    assert.match(ui.text(),/High priority/)
    for(let i=0;i<5;i++)assert(ui.text().includes('B'+i))
    await ui.update({initial:{...base,supplements:[]}})
    assert.match(ui.text(),/Check needed/)
    assert.doesNotMatch(ui.text(),/High priority/)
  })
  await check('late history cannot replace fresh check or repeat billing',async()=>{
    let resolve
    const wait=new Promise(r=>resolve=r)
    const ui=await screen(base,()=>wait,()=>reply({success:true,analysis:high}),true)
    await renderer.act(async()=>{resolve(reply({analyses:[{...row,analysisData:low}]}))})
    await ui.update({analysisRequestId:0})
    assert.match(ui.text(),/High priority/)
    assert.deepEqual(ui.calls(),[1,1,1])
    assert.match(page,/onRequestConsumed=\{\(\) => setAnalysisRequestId\(0\)\}/)
  })
  for (const [status,message] of [[402,/Credit options/],[502,/Try again/]])await check('failed review '+status+' never revives old result',async()=>{
    const ui=await screen(base,()=>reply({analyses:[row]}),()=>reply({},status),true)
    assert.match(ui.text(),/Check needed/)
    assert.match(ui.text(),message)
    assert.deepEqual(ui.calls(),[1,1,1])
  })
  await check('incomplete label details and reviewed cautions stay bound to the submitted products',async()=>{
    const partial={error:'Incomplete interaction check',details:'Confirm active ingredients. No credits were used.',unclear:['Blend'],cautions:pairs}
    const ui=await screen(base,()=>reply({analyses:[row]}),()=>reply(partial,502),true)
    assert.match(ui.text(),/Check needed/)
    assert.match(ui.text(),/No credits were used/)
    assert.match(ui.text(),/Caution 4/)
    assert.doesNotMatch(ui.text(),/Try again|Low Risk|Latest Analysis Results/)
    await ui.update({initial:{...base,supplements:[]}})
    assert.doesNotMatch(ui.text(),/Caution 4|Confirm active ingredients/)
  })
  await check('new, deferred, partial and complete dashboard and Insights gates',async()=>{
    const helpers=run(read('lib/health-setup-completion.ts'))
    const dashboard=part(read('app/dashboard/page.tsx'),'const hasBasicProfile = hasBasicProfileData(data)','// Load device interest flags')
    const insights=part(read('app/insights/page.tsx'),'async function getFreshOnboardingComplete','  const payload = await getIssueLandingPayload')
    const full={weight:70,height:170,gender:'male',goals:[{name:'Sleep'}]}
    for(const [data,deferred,redirect,complete] of [[{},false,true,false],[{},true,false,false],[{...full,goals:[{name:'__hidden'}]},false,false,false],[full,false,false,true]]){
      const window={location:{}}
      let shown
      const vars={...helpers,window,sessionStorage:{getItem:()=>deferred?'1':'0'},data,allowRedirect:true,setOnboardingData:d=>shown=d}
      run('function display(){'+dashboard+'}display()',vars)
      assert.equal(window.location.href==='/onboarding',redirect)
      if(!redirect)assert.equal(shown.onboardingComplete,complete)
      const gate=run(insights+'return true }',{...helpers,Link:'a',getServerSession:async()=>({user:{id:'test'}}),authOptions:{},prisma:{user:{findUnique:async()=>({...data,healthGoals:data.goals})}}})
      const result=await gate.default()
      if(complete)assert.equal(result,true)
      else assert.match(JSON.stringify(result),/Complete Health Setup/)
    }
  })
  await check('five minute reminder, both actions, dismissal and repeat visits',async()=>{
    const layout=read('components/LayoutWrapper.tsx')
    const effect=part(layout.slice(layout.indexOf('// One-time per-session reminder:')),'useEffect(() => {','// Track the last in-app page')
    const view=part(layout,'{showHealthSetupReminder && (','{children}')
    for(const [complete,reminderDisabled] of [[false,false],[true,false],[false,true]]){
      let fire,shown=false,stored,route,posted
      const vars={status:'authenticated',pathname:'/',session:{},isPublicPage:false,isAdminPanelPath:false,isPractitionerPortalPath:false,
        sessionStorage:{getItem:()=>stored,setItem:(_,v)=>stored=v},router:{push:p=>route=p},
        useEffect:fn=>fn(),setTimeout:(fn,ms)=>{assert.equal(ms,300000);fire=fn},setShowHealthSetupReminder:v=>shown=v,
        fetch:async(p,opts)=>{assert.equal(p,'/api/health-setup-status');if(opts.method==='POST')posted=JSON.parse(opts.body);return reply({complete,reminderDisabled})}}
      run(effect,vars)
      assert(!shown)
      await fire()
      assert.equal(shown,!complete&&!reminderDisabled)
      if(!shown)continue
      fire=null;run(effect,vars);assert.equal(fire,null)
      const {modal}=run('export const modal=<> '+view+' </>',{...vars,showHealthSetupReminder:true})
      const buttons=renderer.create(modal).root.findAllByType('button')
      buttons[0].props.onClick();assert.equal(route,'/onboarding?step=1');assert(!shown)
      shown=true;await buttons[1].props.onClick();assert.equal(posted.disableReminder,true);assert(!shown)
    }
  })
  console.log(count+' offline screen checks passed')
}
main().catch(e=>{console.error(e);process.exitCode=1})
