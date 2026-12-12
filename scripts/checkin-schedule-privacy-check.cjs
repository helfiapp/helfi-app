#!/usr/bin/env node
'use strict'
// Exercise only the real route's read contract, with two fictional accounts.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript')
const code=ts.transpileModule(fs.readFileSync(path.resolve(__dirname,'../app/api/push/scheduler-debug/route.ts'),'utf8'),
  {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText
let actor=null, reads=0
const prisma={
  user:{findUnique:async({where})=>({id:where.email.split('@')[0]})},

  $queryRawUnsafe:async(sql,...args)=>{
    reads++
    assert.match(sql,/WHERE userId = \$1/);assert.equal(args[0],actor)
    if(sql.includes('FROM SchedulerLogs'))return /debugInfo|usersProcessed|errors|notificationsSent/.test(sql)?[{debugInfo:'other member'}]:[{timestamp:42}]
    if(sql.includes('FROM QstashScheduleLog')){
      assert.doesNotMatch(sql,/responseSnippet|callbackUrl|reason/)
      return [{userId:args[0]}]
    }
    return []
  }
}
const deps={'next/server':{NextResponse:{json:(body,opts)=>({status:opts?.status??200,body,headers:opts?.headers})}},
  'next-auth':{getServerSession:async()=>actor?{user:{email:actor+'@example.invalid'}}:null},
  '@/lib/prisma':{prisma},'@/lib/auth':{},'@/lib/push-subscriptions':{normalizeSubscriptionList:()=>[]},
  '@/lib/subscription-utils':{isSubscriptionActive:()=>false}}
const route={exports:{}}
vm.runInNewContext(code,{module:route,exports:route.exports,require:key=>{assert(Object.hasOwn(deps,key));return deps[key]}})
async function main(){
  assert.equal((await route.exports.GET({})).status,401);assert.equal(reads,0)
  for(actor of ['one','two']){
    const response=await route.exports.GET({})
    assert.equal(response.status,200);assert.doesNotMatch(JSON.stringify(response.body),/other member/)
    assert.equal(response.body.recentQstashScheduleLogs[0].userId,actor)
    assert.equal(response.body.recentSchedulerLogs.length,0)
    assert.equal(response.body.nextCronRuns.length,0)
    assert.equal(response.headers['Cache-Control'],'private, no-store')
  }
  console.log('PASS signed-out and two independent synthetic accounts')
}
main().catch(error=>{console.error(error);process.exitCode=1})
