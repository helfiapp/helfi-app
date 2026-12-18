// Offline, no user records, billing or provider requests.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const ts = require('typescript')
const lib = {}
const src = file => fs.readFileSync('app/insights/weekly-report/' + file, 'utf8')
const compiled = ts.transpileModule(src('weekly-trends.ts'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
})
new Function('exports',compiled.outputText)(lib)
const days = Array.from({length:7},(_,i) => '2026-12-' + String(i+7).padStart(2,'0'))
const rows = [
  { date: days[0], calories: 1200, waterMl: 900, exerciseMinutes: 30, moodAvg: 0, moodEntries: 1 },
  { date: days[2], calories: 0, waterMl: 0, exerciseMinutes: 0, moodAvg: 0, moodEntries: 0 },
  { date: days[4], calories: 1600, waterMl: -5, exerciseMinutes: 60, moodAvg: null },
  { date: '2026-12-14', calories: 3000, waterMl: 9000, exerciseMinutes: 22, moodAvg: 8 }
]
const [food,water,exercise,mood] = lib.weekData(days,{
  dailyStats:rows, nutritionSummary:{dailyTotals:[{date:days[0], calories:1800}]},
  hydrationSummary:{dailyTotals:[{date:days[1],totalMl:1600}]}
})
assert.deepEqual(food.points,[1800,null,null,null,1600,null,null])
assert.equal(food.average,1700)
assert.equal(water.average,1250)
assert.equal(water.count,2)
assert.equal(exercise.average,45)
assert.equal(exercise.count,2)
assert.equal(mood.count,1)
assert.equal(mood.average,0)
assert.equal(mood.points[2],null)
for(const summary of [null,{}, {coverage:{daysActive:5}}, {dailyStats:'bad'}, {dailyStats:[null,{date:days[0],calories:Infinity, moodAvg:NaN}]}]){
  for(const series of lib.weekData(days,summary)){
    assert.equal(series.count,0)
    assert.equal(series.average,null)
    assert.ok(series.points.every(p => p===null))
  }
}
const mk=(d,status='READY')=>({id:String(d),periodEnd:'2026-12-'+d,status,dataSummary:{}})
const current={id:'21',periodStart:'2026-12-15'}
assert.equal(lib.earlierReport([mk(28),mk(15),mk(11),mk(14,'LOCKED'),mk(13)],current).id,'13')
assert.equal(lib.earlierReport([mk(15),mk(28),mk(14,'FAILED')],current),null)
assert.equal(lib.earlierReport([mk(13)],null),null)
const tips=[{name:'General',reason:'Keep logging.'},{name:'Work',reason:'Compare your 2 late shifts'},{name:'Bad'}]
assert.deepEqual(lib.nextSteps({suggested:tips}),[tips[1]])
assert.equal(tips[0].name,'General')
assert.deepEqual(lib.nextSteps(),[])
assert.equal(lib.useful(Array.from({length:17},()=>({reason:'Important caution'}))).length,17)
const client=src('WeeklyReportClient.tsx')
assert.ok(!client.match(/fallbackActiveDays|currentMedicationReason|currentSupplementReason|summaryPoints\.slice/))
assert.ok(client.indexOf('if (!reportsEnabled')>=0 || client.includes('reportsEnabled === false'))
assert.ok(client.indexOf("report.status === 'LOCKED'")<client.indexOf('<WeeklyPulse'))
assert.ok(client.includes('earlierReport(reports, report)'))
assert.match(src('WeeklyPulse.module.css'),/prefers-reduced-motion:\s*reduce/)
assert.doesNotMatch(src('ReportVisuals.tsx'),/spanGaps: true/)
console.log('PASS Weekly report gaps, averages, dated comparisons, advice, cautions and motion controls')

const diet={}
new Function('exports',ts.transpileModule(fs.readFileSync('lib/weekly-nutrition.ts','utf8'), {
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText)(diet)
const dailyTotals=[
 {date:days[0],calories:1800,fiber_g:0,protein_g:60,samples:{calories:2,fiber_g:1,protein_g:2},entries:2},
 {date:days[1],calories:2000,fiber_g:20},
 {date:days[3],calories:null,protein_g:0},
 {date:days[5],calories:Infinity,protein_g:-4},
]
const foodWeek={dailyTotals,targets:{fiber_g:25}}
const results=diet.averages(foodWeek)
assert.equal(results.dailyAverages.calories,1900)
assert.equal(results.dailyAverages.fiber_g,10)
assert.equal(results.dailyAverages.protein_g,60)
assert.equal(results.measuredDays.protein_g,1)
assert.equal(results.measuredDays.fiber_g,2)
assert.equal(results.dailyAverages.fat_g,null)
assert.equal(diet.nutritionStats(foodWeek).find(r=>r.key==='fiber_g').partial,true)
assert.equal(diet.nutritionStats(foodWeek).find(r=>r.key==='fiber_g').target,25)
assert.equal(diet.nutritionStats(foodWeek).find(r=>r.key==='calories').target,null)
assert.equal(diet.readNutrients({dietary_fiber_g:'13.5'}).fiber_g,13.5)
assert.equal(diet.readNutrients({salt_mg:3000}).sodium_mg,null)
for(const v of [undefined, '  ',NaN,-1,Infinity,true,[],{},null])assert.equal(diet.amount(v),null)
const historical={nutritionSummary:{dailyTotals,dailyAverages:{calories:543}},hydrationSummary:{dailyAverageMl:300,dailyTotals:[{date:days[0],totalMl:1600},{date:days[1],totalMl:1400},{date:days[2],totalMl:0}]}}
assert.equal(diet.readWeek(historical).nutritionSummary.dailyAverages.calories,1900)
assert.equal(diet.readWeek(JSON.stringify(historical)).hydrationSummary.dailyAverageMl,1500)
assert.equal(diet.waterStats([]).dailyAverageMl,null)
assert.equal(diet.readWeek('invalid'),null)
assert.equal(historical.nutritionSummary.dailyAverages.calories,543)
const rolling={...mk(15),periodStart:'2026-12-08'}
assert.equal(lib.earlierReport([rolling],{...current,periodEnd:'2026-12-22'}).id,'15')
assert.equal(lib.weekData([...days,'2026-12-14'],{dailyStats:rows})[0].points[7],3000)
assert.match(src('WeekStories.module.css'),/prefers-reduced-motion:\s*reduce/)
console.log('PASS Per-nutrient coverage, targets, explicit zeroes, historic data, missing records and rolling dates')
