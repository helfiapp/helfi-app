const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
const page = fs.readFileSync('app/food/page.tsx', 'utf8')
const nutrients = fs.readFileSync('lib/food/openfoodfacts.ts','utf8')
const start=page.indexOf('const totals = visibleFoodEntries.reduce(')
const code = [
  'const KCAL_TO_KJ=4.184',
  nutrients.slice(nutrients.indexOf('const foodNumberOrNull'), nutrients.indexOf('// Core nutrition')),
  page.slice(page.indexOf('const displayedEntryEnergy'),page.indexOf('const formatServingSizeDisplay')),
  'function render(visibleFoodEntries, energyUnit) { const getEntryTotals = e => e.calculated, getDrinkMetaFromEntry=()=>null, visibleWaterEntries=[]',
  page.slice(start,page.indexOf('if (waterTotalMl > 0) summaryParts',start)),
  "return summaryParts.join(', ')}"
].join('\n')
const render = new Function(ts.transpile(code,{target:ts.ScriptTarget.ES2022})+';return render')()
const meal={calculated:{calories:123,protein:2.8,carbs:28.7,fat:0.7}}
const missing={calculated:{calories:0}}
assert.equal(render([meal],'kcal'),'123 kcal, 2.8g Protein, 28.7g Carbs, 0.7g Fat')
assert.match(render([meal],'kJ'),/^515 kJ/)
assert.equal(render([missing],'kcal'),'Energy unknown')
assert.match(render([meal,missing],'kcal'),/^123 kcal, partial total/)
for (const row of [{nutrition:{calories:0}},{total:{kcal:'0'}},{items:[{calories:0}]}]) {
  assert.equal(render([{...row,...missing}],'kcal'),'0 kcal')
}
assert.equal(render([{items:[{calories:null}],...missing}],'kcal'),'Energy unknown')
assert.equal(render([],'kcal'),'')
console.log('PASS breakfast precision, kJ, zero, incomplete and empty meal sections')

// Exercise the real third panel with empty, zero-fat and populated summaries.
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
function section(from,to) {
  const first = page.indexOf(from)
  const last = page.indexOf(to,first)
  assert.ok(first >= 0 && last > first, from)
  return page.slice(first,last)
}
const fatDisplay = [
  section('const formatMacroValue =','const KCAL_TO_KJ'),
  section('function TargetRing(', 'type MacroSegment ='),
  'function display(totals, fatSplit, isMobile) {',
  section('const fatConsumed = Math.max(0, totals.fat', 'const fatDetailList ='),
  'const slides = [null, null], fatDetailState = null',
  section('const fatDetailColors =', 'const openFatDetail ='),
  section('slides.push(macroPanel)', 'const totalSlides = slides.length').replace(/^slides\.push\(macroPanel\)\s*}/,''),
  'return slides[2] }',
].join('\n')
const display = new Function('React', ts.transpile(fatDisplay, {target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.React},'summary.tsx') + ';return display')(React)
for (const mobile of [true,false]) {
  for (const [totals,grams] of [[{},[0,0,0]],[{fat:0},[0,0,0]],[{fat:6},[3,2,1]]]) {
    const html = renderToStaticMarkup(display(totals,{good:3,bad:2,unclear:1},mobile))
    assert.match(html,/Fat quality/)
    for (const label of ['Good fat','Bad fat','Unclear']) assert.ok(html.includes(label + ' details'))
    assert.deepEqual([...html.matchAll(/>([\d.]+)g</g)].map(m=>Number(m[1])),grams)
  }
}
console.log('PASS fat rings on empty, zero-fat and populated days')
