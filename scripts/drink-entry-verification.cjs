// Offline regression check. Exercise the actual save conditions with synthetic data.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
const read = file => fs.readFileSync(file, 'utf8')
function block(source, first, after) {
  const start = source.indexOf(first)
  const end = source.indexOf(after, start)
  assert(start >= 0 && end > start, first)
  return source.slice(start, end)
}
function run(args, source) {
  return new Function(...args, ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  }).outputText)
}
for (const route of ['app/api/water-log/route.ts', 'app/api/water-log/[id]/route.ts']) {
  const src = read(route)
  const convert = run(['value', 'unit'],
    block(src, 'const UNIT_TO_ML', '\n}') + '\n}\n' +
    block(src, 'function normalizeAmount', 'function normalizeLabel') +
    block(src, 'function toMl', '\n}') + '\n}\n' +
    'const amount = normalizeAmount(value, unit); return amount === null ? null : toMl(amount, unit)')
  assert.equal(convert(.375, 'l'), 375)
  assert.equal(convert(.001, 'l'), 1)
  assert.equal(convert(12, 'oz'), 354.9)
  assert.equal(convert(330, 'ml'), 330)
  assert.equal(convert(-1, 'l'), null)
  assert.match(src, /normalizeAmount\(body\?\.amount, unit\)/)
  assert.match(src, /amountMl <= 0 \|\| amountMl > 10000/)
}
const food = read('app/api/food-log/route.ts')
const match = run(['safeNutrition','bodyName','existing','normalizedMeal','normalizeMealCategory','safeItems','isDeepStrictEqual'],
  'const description = bodyName, normalizedDesc = description.toLowerCase();\n' +
  block(food, 'function foodLogTitle', 'const normalizeDrinkTypeLabel') +
  block(food, 'const drinkLink =', "console.log('💾 POST") +
  block(food, 'const duplicate = existing.find', 'if (duplicate)') +
  'return {name,duplicate}')
const title = 'Tea with honey (1.5 tsp)'
const old = {description:title,meal:'lunch',nutrients:{__waterLogId:'one'}}
function save(id, meal='lunch') {
  return match({__waterLogId:id}, title, [old], meal, value=>value)
}
assert.equal(save('two').name,title)
assert.equal(save('two').duplicate,undefined)
assert.equal(save('one').duplicate,old)
assert.equal(save('one','dinner').duplicate,undefined)
assert.equal(save(undefined).duplicate,undefined)
const product = {name:'Beans', description:'100 g • Brand', meal:'dinner', nutrients:{__barcode:'123',calories:100}, items:[{name:'Beans',servings:1}]}
const matchProduct = run(['safeNutrition','bodyName','existing','normalizedMeal','normalizeMealCategory','safeItems','isDeepStrictEqual'],
  "const description='100 g • Brand', normalizedDesc=description.toLowerCase();\n" +
  block(food,'function foodLogTitle','const normalizeDrinkTypeLabel') +
  block(food,'const drinkLink =', "console.log('💾 POST") +
  block(food,'const duplicate = existing.find','if (duplicate)') + 'return duplicate')
const repeat = changed => matchProduct(product.nutrients,product.name,[{...product,...changed}],'dinner',v=>v,product.items,require('node:util').isDeepStrictEqual)
assert.equal(repeat({}).name,product.name)
for (const changed of [{name:'Corn'},{nutrients:{__barcode:'456',calories:100}},{nutrients:{...product.nutrients,calories:200}},{items:[{name:'Beans',servings:2}]}]) assert.equal(repeat(changed),undefined)
console.log('PASS distinct drink IDs, repeat delivery, normal guard, decimal name and volume conversions')

// Run the real web refresh grouping with equal descriptions, calories and times.
const page = read('app/food/page.tsx')
const collapse = run(['rows'], `
  const DUPLICATE_CLEANUP_WINDOW_MS = 120000
  const normalizedDescription = value => value.toLowerCase()
  const normalizeCategory = value => value
  const extractEntryTimestampMs = entry => entry.createdAt
  const getEntryTotals = entry => entry.nutrition || entry.total
  const dateKeyForEntry = entry => entry.localDate
  ${block(page, 'const entryAllowsDuplicate =', 'const markEntryAllowDuplicate')}
  ${block(page, 'const buildDuplicateItemSignature =', 'const handleDeleteItem =')}
  return collapseNearDuplicates(rows, '2026-12-12')`)
const tea = (dbId,link) => ({dbId,description:title,createdAt:10000,meal:'lunch',
  nutrition:{__waterLogId:link,calories:32},items:[{name:'Tea',calories:32}]})
const a=tea('a','1'), b=tea('b','2'), c=tea('c','1')
assert.deepEqual(collapse([a,b]).filtered,[a,b])
assert.deepEqual(collapse([a,b,c]).duplicates,[c])
assert.equal(collapse([tea('a'),tea('b')]).duplicates.length,1)
assert.equal(collapse([tea('a'),{...tea('b'),createdAt:10001}]).duplicates.length,0)
for (const key of ['__barcode','__clientId']) {
  const rows = ['a','b'].map(id => ({...tea(id), nutrition:{calories:32,[key]:id}}))
  assert.equal(collapse(rows).duplicates.length,0)
}
assert.equal(collapse([a,tea('b')]).duplicates.length,0)
assert.equal(collapse([a,{...b,total:b.nutrition,nutrition:null}]).duplicates.length,0)
assert.match(block(page,"if (options?.mode === 'manual' && duplicateCandidates", 'const merged = mergeServerEntries'), /JSON.stringify\(\{ id, exactIdOnly: true \}\)/)
const del = read('lib/food/delete-entry.ts')
const swept = run(['existing','duplicates','isDeepStrictEqual'],`
  const normalizeMealCategory = value => value
  ${block(del, 'const mealOf =', 'export async function deleteDiaryEntry').replace('export function sameFoodDelivery', 'function sameFoodDelivery')}
  return duplicates.filter(row => sameFoodDelivery(existing, row)).map(r=>r.id)`)
const sweptIds = (existing,duplicates) => swept(existing,duplicates,require('node:util').isDeepStrictEqual)
const asLog = row => ({...row,id:row.dbId,nutrients:row.nutrition})
assert.deepEqual(sweptIds(asLog(a),[a,b,c,tea('d')].map(asLog)),['a','c'])
assert.deepEqual(sweptIds(asLog(tea('d')),[a,b,c,tea('d')].map(asLog)),['d'])
console.log('PASS refresh keeps different drink links and limits duplicate cleanup to the selected rows')
