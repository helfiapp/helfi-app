// Run with node scripts/check-helfi-studio.cjs. No database, provider or network.
const assert = require('node:assert/strict')
require('ts-node').register({transpileOnly:true,compilerOptions:{module:'commonjs',moduleResolution:'node'}})
const { originals, compose, validateDesign, plan } = require('../lib/studio-content')
const { cleanEditorHtml } = require('../lib/studio-document')
const unexpected = () => { throw new Error('Unexpected external operation') }
for(const [name,exports] of Object.entries({
  prisma:{prisma:new Proxy({}, {get:unexpected})},
  'email-client':{getEmailProviderName:()=> 'none',Resend:unexpected},
  'campaign-tracking':{sendCampaign:unexpected}
})) require.cache[require.resolve('../lib/'+name)]={exports}
global.fetch=unexpected
const { dispatch, allowedResend }=require('../lib/studio-worker')
const { changeStudio }=require('../lib/studio')
async function test(){
 assert.equal(Object.keys(originals).length,6)
 for(const [key,item] of Object.entries(originals)){
   const draft=validateDesign(item)
   const {html,text}=compose(draft,'Alex & <Jen>')
   assert(html.includes('Alex &amp; &lt;Jen&gt;'))
   assert(html.includes('prefers-reduced-motion'))
   assert(html.includes('https://helfi.ai/api/unsubscribe'))
   assert(html.includes('ses:no-track'))
   assert(text.includes('support@helfi.ai'))
   assert(!html.includes('{{'))
   await assert.rejects(changeStudio({action:'testDesign',id:key},'fixture'),/disabled/)
 }
 assert.equal(allowedResend([]),false)
 assert.equal(allowedResend(['Sent','Delivered']),true)
 for(const k of ['Complaint','Clicked','Opened','Bounced','Unsubscribed','Failed','Rejected']){
  assert(!allowedResend(['Delivered',k]))
 }
 const campaign={name:'Review',template:'once',audience:{group:'all'},mode:'automatic',start:null,days:[4,8]}
 assert(plan.safeParse(campaign).success)
 for(const days of [[4,4],[8,4],[-1],[1,4,8],[]])assert(!plan.safeParse({...campaign,days}).success)
 assert(!cleanEditorHtml('<script>run()</script><p onclick="bad()">Hi</p>').includes('bad'))
 assert.throws(()=>cleanEditorHtml('<a href="javascript:bad()">bad</a>'))
 assert.deepEqual(await dispatch(),{held:true,processed:0})
 console.log('Six templates, personalisation, links, markup, reminders, scheduling and no-send hold passed.')
}
test().catch(err=>{console.error(err.message); process.exitCode=1})
