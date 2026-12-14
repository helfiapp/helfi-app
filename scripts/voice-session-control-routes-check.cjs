#!/usr/bin/env node
'use strict'
// Actual route bodies and actual injected control. No normal account/session,
// environment, database, cloud or provider boundary is loaded.
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),assert=require('node:assert/strict')
const fixture=require('./voice-session-control-check.cjs'),root=path.resolve(__dirname,'..')
class Req extends Request{}
const json=(value,init={})=>new Response(JSON.stringify(value),{status:init.status??200,headers:init.headers})
function setup(){
 const f=fixture.setup();let native='owner',web='owner',authReads=0,changeAfter=Infinity
 const nativeAuth=async()=>{authReads++;return authReads>changeAfter?'other':native}
 const load=relative=>{const exports={},code=ts.transpileModule(fs.readFileSync(path.join(root,relative),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;new Function('exports','require','Buffer','URL',code)(exports,name=>{if(name==='next/server')return{NextRequest:Req,NextResponse:{json}};if(name==='next-auth')return{getServerSession:async()=>web?{user:{id:web}}:null};if(name==='@/lib/auth')return{authOptions:{}};if(name==='@/lib/native-auth')return{getUserIdFromNativeAuth:nativeAuth};if(name==='@/lib/voice-session-start')return{liveVoiceEstimate:async id=>{assert.equal(id,'owner');return {available:true,averageCredits:17,holdCredits:100}}};if(name==='@/lib/voice-session-control')return{...fixture.api,getVoiceSessionControl:()=>f.control};throw Error('Forbidden actual route dependency '+name)},Buffer,URL);return exports}
 const internal=load('app/api/internal/voice-session-control/route.ts'),nativeRoute=load('app/api/native/voice-assistant/session/route.ts')
 const request=(route,body,extra={})=>new Req('https://helfi.example.invalid'+route,{method:body===undefined?'GET':'POST',headers:{'content-type':'application/json',...(route.includes('/internal/')?{authorization:'Bearer '+f.token}:{}),...extra.headers},...(body===undefined?{}:{body:typeof body==='string'?body:JSON.stringify(body)}),...(extra.signal?{signal:extra.signal}:{})})
 return{...f,internal,nativeRoute,request,auth:(n,w=n)=>{native=n;web=w;authReads=0},switchAfter:count=>{changeAfter=count;authReads=0}}
}
let groups=0;async function check(name,run){await run();groups++;console.log('PASS '+name)}
async function main(){
 await check('only the signed-in owner can request a private estimate without extra parameters',async()=>{
   const f=setup(), read=(suffix='')=>f.nativeRoute.GET(f.request('/api/native/voice-assistant/session?estimate=1'+suffix))
   const response=await read()
   assert.equal(response.status,200)
   assert.deepEqual(await response.json(),{available:true,averageCredits:17,holdCredits:100})
   assert.equal(response.headers.get('cache-control'),'private, no-store')
   for(const suffix of ['&userId=other','&sessionId=x','&estimate=1'])assert.equal((await read(suffix)).status,400)
   f.auth(null);assert.equal((await read()).status,401)
   f.auth('other','owner');assert.equal((await read()).status,401)
   f.auth('owner');f.switchAfter(1);assert.equal((await read()).status,401)
 })
 await check('actual internal route requires scoped bearer JSON and masks diagnostics without exposing server data',async()=>{const f=setup();const noToken=await f.internal.POST(f.request('/api/internal/voice-session-control',{sessionId:'billing-session',command:'attach'},{headers:{authorization:''}}));assert.equal(noToken.status,401);assert.equal(f.calls.keys,0);const wrongType=await f.internal.POST(f.request('/api/internal/voice-session-control',{sessionId:'billing-session',command:'attach'},{headers:{'content-type':'text/plain'}}));assert.equal(wrongType.status,415);const malformed=await f.internal.POST(f.request('/api/internal/voice-session-control','{'));assert.equal(malformed.status,400);assert(!JSON.stringify(await malformed.json()).includes('SyntaxError'));assert.equal(f.calls.keys,0)})
 await check('actual internal attach returns key only to signed worker request and no-store applies',async()=>{const f=setup(),response=await f.internal.POST(f.request('/api/internal/voice-session-control',{sessionId:'billing-session',command:'attach'})),body=await response.json();assert.equal(response.status,200);assert.equal(body.claimed,true);assert.equal(body.providerKey,'fixture-provider-key-not-real');assert.equal(response.headers.get('cache-control'),'no-store');assert(!JSON.stringify(f.row()).includes('fixture-provider-key'))})
 await check('actual native route requires matching authentication and exact own-session query',async()=>{const f=setup();f.auth(null);assert.equal((await f.nativeRoute.GET(f.request('/api/native/voice-assistant/session?sessionId=billing-session'))).status,401);f.auth('owner','other');assert.equal((await f.nativeRoute.GET(f.request('/api/native/voice-assistant/session?sessionId=billing-session'))).status,401);f.auth('owner');for(const query of['?sessionId=billing-session&userId=owner','?sessionId=billing-session&sessionId=billing-session','?sessionId=foreign'])assert.notEqual((await f.nativeRoute.GET(f.request('/api/native/voice-assistant/session'+query))).status,200);assert.equal(f.calls.keys,0)})
 await check('native GET returns pending fixed jobs only and never worker secrets or backend configuration',async()=>{const f=setup(),a=await f.attach();await fixture.enqueue(f,a.leaseToken);const response=await f.nativeRoute.GET(f.request('/api/native/voice-assistant/session?sessionId=billing-session')),body=await response.json();assert.equal(response.status,200);assert.equal(body.jobs.length,1);for(const value of[f.token,a.leaseToken,'fixture-provider-key-not-real',f.config.instructions])assert(!JSON.stringify(body).includes(value));assert.equal(response.headers.get('cache-control'),'no-store')})
 await check('native POST rejects invented jobs account overrides billing fields and oversized data before verification',async()=>{const f=setup();for(const body of[{sessionId:'billing-session',callId:'fake',result:{saved:true}},{sessionId:'billing-session',callId:'fake',result:{},userId:'owner'},{sessionId:'billing-session',callId:'fake',result:{},actualCostUnits:'0'}])assert.notEqual((await f.nativeRoute.POST(f.request('/api/native/voice-assistant/session',body))).status,200);const large=await f.nativeRoute.POST(f.request('/api/native/voice-assistant/session',{sessionId:'billing-session',callId:'fake',result:{text:'x'.repeat(180000)}}));assert.equal(large.status,413);assert.equal(f.calls.derives,0);assert.equal(f.calls.settles,0)})
 await check('native read rechecks account and abort before returning a private pending job',async()=>{const f=setup(),a=await f.attach();await fixture.enqueue(f,a.leaseToken);f.switchAfter(1);assert.equal((await f.nativeRoute.GET(f.request('/api/native/voice-assistant/session?sessionId=billing-session'))).status,401);const aborted=setup(),b=await aborted.attach();await fixture.enqueue(aborted,b.leaseToken);const controller=new AbortController();controller.abort();const response=await aborted.nativeRoute.GET(aborted.request('/api/native/voice-assistant/session?sessionId=billing-session',undefined,{signal:controller.signal}));assert.equal(response.status,401)})
 console.log(`Voice session control routes: ${groups} actual-source offline groups passed. No real authentication, secret, queue, provider, database or spend.`)
}
if(require.main===module)main().catch(error=>{console.error(error);process.exitCode=1})
module.exports={setup,main}
