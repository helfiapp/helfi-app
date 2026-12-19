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
const {campaignHtml}=require('../lib/campaign-events')
const {inboxHtml,inboxAdvice}=require('../app/admin-panel/studio/inbox')
async function sameEmail(data){
 const name='Alex & <Jen>'
 const draft=await changeStudio({action:'previewDraft',data,sample:name},'fixture')
 const saved=compose(validateDesign(JSON.parse(JSON.stringify(data))),name)
 const ready=compose(validateDesign(data),name,'preview@example.invalid',false)
 assert.deepEqual(draft,saved)
 assert.equal(draft.html,campaignHtml(ready.html))
 assert.equal(draft.text,ready.text)
 assert.equal((draft.html.match(/Helfi records delivery/g)||[]).length,1)
 assert.equal(inboxHtml(draft.html,'normal'),draft.html)
 assert(!inboxHtml(draft.html,'basic').includes('<style'))
 assert(!/<img[^>]+ src=/i.test(inboxHtml(draft.html,'hidden')))
 assert(inboxHtml(draft.html,'hidden').includes('Unsubscribe'))
 return draft.html
}
async function test(){
 const logo='https://helfi.ai/helfi-campaigns/family.png'
 const doc={type:'newsletter',canvasSettings:{width:640},textContent:'Hello {{first_name}}',
    elements:[{id:'banner',type:'image',content:logo,style:{position:{x:0,y:0},width:640,height:230}}],
    htmlContent:`<!DOCTYPE html><html lang="en"><head><title>Email Template</title><style>@media only screen and (max-width:600px){.email-mobile-layout{display:table!important}}</style></head><body><!--[if mso]><table role="presentation"><tr><td><![endif]--><table dir="ltr" width="100%"><tr><td><img width="100%" alt="Healthy meals" style="width:100%;height:auto" src="${logo}">Hello {{first_name}}</td></tr></table><!--[if mso]></td></tr></table><![endif]--><!--[if !mso]><!--><table class="email-mobile-layout" style="display:none;max-height:0;mso-hide:all"><tr><td>Mobile</td></tr></table><!--<![endif]--></body></html>`}
 const free={name:'Freeform',subject:'Hi {{first_name}}',doc}
 const html=await sameEmail(free)
 assert(html.startsWith('<!doctype html><html lang="en">'))
 for(const token of ['<title>Hi Alex &amp; &lt;Jen&gt;</title>','dir="ltr"','width="100%"','height:auto','[if mso]','mso-hide:all','@media only screen','Unsubscribe from emails'])assert(html.includes(token),token)
 assert(!inboxAdvice(html))
 assert(inboxAdvice('<img width="100%" />'))
 assert(inboxAdvice('x'.repeat(91000)))
 await assert.rejects(changeStudio({action:'previewDraft',data:{...free,doc:{...doc,htmlContent:'<script>run()</script>'}}},'fixture'))
 const custom={...originals.returning,subject:'New design',edits:{order:'extra1,report,meal,voice','extra1.heading':'New & yours','voice.hidden':'yes'}}
 const added=await sameEmail(custom)
 assert(added.includes('New &amp; yours') && !added.includes('voice.gif'))
 assert.equal((added.match(/class="pad row"/g)||[]).length,3)
 assert.throws(()=>validateDesign({...custom,edits:{order:'extra1,extra1'}}))
 assert.throws(()=>validateDesign({...custom,edits:{'extra1.image':'https://other.invalid/test.png'}}))
 console.log('Draft, saved and delivery output match for the visual editor and custom sections.')

 assert.equal(Object.keys(originals).length,6)
 for(const [key,item] of Object.entries(originals)){
   const delivered=await sameEmail(item)
   for (const section of ['hero','feedback']) assert(delivered.includes('class="'+section+'" width="100%"'))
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
