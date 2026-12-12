#!/usr/bin/env node
'use strict'
// Run the actual web request and receipt checks without a browser or a provider.
const assert = require('node:assert/strict')
const fs = require('node:fs'), ts = require('typescript'), vm = require('node:vm')
const source = fs.readFileSync('components/VoiceChat.tsx', 'utf8')
const ast = ts.createSourceFile('VoiceChat.tsx', source, ts.ScriptTarget.Latest, true)
const helper = ast.statements.filter(n => n.name?.text === 'requestDiaryReview' || n.declarationList?.declarations[0]?.name.text === 'isIsoDate')
assert.equal(helper.length, 2)
const code = ts.transpileModule(helper.map(n => n.getText(ast)).join('\n'), { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText
const calls = []
let reply, status = 200
const ctx = vm.createContext({ fetch: async (url, options) => {
  assert.equal(options.headers['x-helfi-voice-capabilities'], 'general-assistant-v1')
  assert.equal(options.method, 'POST')
  calls.push({url, body: JSON.parse(options.body)})
  return {ok:status===200, status, json:async()=>reply}
}})
vm.runInContext(code, ctx)
const entry = {id:'conversation', actorId:'test', localDate:'2026-12-12', timeZone:'Australia/Melbourne'}
const signal = new AbortController().signal
const request = (state,action,text='') => ctx.requestDiaryReview(state,action,text,signal)
function review(operation, id) {
  const summary = operation === 'exercise.create' ? 'Walk 3.75 km, 173 estimated calories' : 'One burger, 451 kcal'
  return {success:true, chargedCredits:3, assistant:{id:entry.id,actorId:entry.actorId,steps:[{kind:'write',operation,status:'review',review:{id,summary}}]},
    draft:{action:'assistant_plan',summary,assistantPlan:{sessionId:entry.id,reviewId:id},reviewToken:'signed-'+id,canConfirm:true,autoSave:false}}
}
async function main() {
  for(const operation of ['food.diary.create','exercise.create']){
    reply = review(operation,'old')
    const first = await request(entry,'prepare','My entry')
    assert.equal(calls.at(-1).url,'/api/native/voice-assistant')
    assert.equal(calls.at(-1).body.aiConsentGranted,true)
    assert.equal(calls.at(-1).body.assistantCommand,undefined)
    assert.equal(calls.at(-1).body.timeZone,entry.timeZone)
    assert.equal(first.charged,3)
    reply = review(operation,'new')
    const next = await request(first,'prepare','yes')
    assert.equal(calls.at(-1).body.assistantSessionId,entry.id)
    assert.notEqual(calls.at(-1).body.transcript,'yes')
    assert.equal(next.draft.assistantPlan.reviewId,'new')
    const count = calls.length
    await assert.rejects(request(next,'save','unsubmitted correction'))
    assert.equal(calls.length,count)
    reply.assistant.steps[0] = {kind:'write',operation,status:'completed',confirmedReviewId:'new',completionId:'receipt',
      completion:{actorId:'test',operation,status:'completed',verified:true,saved:true,localDate:entry.localDate,completionId:'receipt'}}
    const result = await request(next,'save')
    assert.equal(calls.at(-1).url,'/api/native/voice-assistant/confirm')
    assert.equal(calls.at(-1).body.draft.reviewToken,'signed-new')
    assert.equal(result.savedDate,entry.localDate)
    assert.equal(result.draft,undefined)
    await assert.rejects(request(result,'save'))
    reply.assistant.steps[0].completion.verified=false
    await assert.rejects(request(next,'save'))
    reply.assistant.steps[0].completion.verified=true
    reply.assistant.steps[0].confirmedReviewId='old'
    await assert.rejects(request(next,'save'))
    assert.equal(await request(next,'cancel'),null)
    assert.equal(calls.at(-1).body.command.type,'stop')
  }
  reply = review('profile.update','unrelated')
  await assert.rejects(request(entry,'prepare','a walk'))
  reply = review('exercise.create','walk')
  reply.assistant.actorId='another'
  await assert.rejects(request(entry,'prepare','a walk'))
  reply = review('exercise.create','walk')
  reply.assistant.steps[0].review.summary='changed'
  await assert.rejects(request(entry,'prepare','a walk'))
  status=402
  await assert.rejects(request(entry,'prepare','a walk'),/credits/)
  assert.match(source,/const consent = await hasSavedAiConsent\(\)[\s\S]*?if \(!consent\)[\s\S]*?return[\s\S]*?await requestDiaryReview\(diary, action/)
  console.log('Web diary request checks passed for review, correction, cancellation, verified saves, account changes and payment refusal.')
}
main().catch(error=>{ console.error(error); process.exitCode=1 })
