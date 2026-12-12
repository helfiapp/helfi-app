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
const match = run(['safeNutrition','bodyName','existing','normalizedMeal','normalizeMealCategory'],
  'const description = bodyName, normalizedDesc = description.toLowerCase();\n' +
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
assert.equal(save(undefined).duplicate,old)
console.log('PASS distinct drink IDs, repeat delivery, normal guard, decimal name and volume conversions')
