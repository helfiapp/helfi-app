import assert from 'node:assert/strict'
import { nutritionServingMultiplier } from '../native/src/lib/foodDiaryEntries'
import fs from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import { execFileSync } from 'node:child_process'
import * as nutrients from '../native/src/lib/nutrientValues'

// Run the actual saved meal sum, top summary and responsive six-card
// component. Synthetic render width only; no network, credentials or writes.
const baseline = process.argv.includes('--baseline')
function source(path: string) {
  const text = baseline ? execFileSync('git', ['show', `HEAD:${path}`], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }) : fs.readFileSync(path, 'utf8')
  return ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
}
const screen = source('native/src/screens/TrackCaloriesScreen.tsx')
const cardsSource = source('native/src/components/NutrientCards.tsx')
let width = 369
const context = vm.createContext({ nutritionServingMultiplier, ...nutrients, Text: 'Text', View: 'View', useState: () => [width, () => {}], React: { createElement: (type: any, props: any, ...children: any[]) => ({ type, props, children }) } })
function evaluate(text: string) {
  return vm.runInContext(ts.transpile(text, { target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React }), context)
}
let summaryCards: ts.JsxSelfClosingElement | undefined
let diaryTitle: ts.JsxElement | undefined
let inputValue: ts.Expression | undefined
function bind(name: string) {
  let found: ts.FunctionDeclaration | undefined
  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.text === name) found = node
    if (ts.isJsxElement(node) && node.openingElement.tagName.getText(screen) === 'Text' && node.children.some(child => ts.isJsxExpression(child) && child.expression?.getText(screen) === 'entryName')) diaryTitle = node
    if (!summaryCards && ts.isJsxSelfClosingElement(node) && node.tagName.getText(screen) === 'NutrientCards' && node.getText(screen).includes('values={favoriteEditTotals}')) summaryCards = node
    if (ts.isJsxAttribute(node) && node.name.getText(screen) === 'value' && node.initializer && ts.isJsxExpression(node.initializer) && node.initializer.expression?.getText(screen).includes("total == null ? '' : key === 'calories'")) inputValue = node.initializer.expression
    ts.forEachChild(node, visit)
  }
  visit(screen)
  assert.ok(found, `Actual ${name} exists`)
  evaluate(found.getText(screen))
}
bind('formatNutrientGrams')
bind('diaryEntryName')
assert.ok(diaryTitle, 'Diary row displays a food name')
context.diaryName = {}
for (const name of ['Banana bowl', 'Grilled salmon fillet, Grilled zucchini and Grilled yellow squash', 'Tea with honey (1.5 tsp)']) {
  context.entryName = context.diaryEntryName({ name })
  const title = evaluate('(' + diaryTitle.getText(screen) + ')')
  assert.equal(title.props.numberOfLines, 1, 'Keep diary titles on one line')
  assert.equal(title.props.ellipsizeMode, 'tail')
  assert.equal(title.children[0], name, 'Leave the complete name available to the editor')
}
bind('calculateFavoriteAdjustTotals')
assert.ok(summaryCards, 'Actual meal summary cards exist')
assert.ok(summaryCards.getStart(screen) > screen.text.indexOf('>How much did you eat?</Text>'), 'All six cards follow the portion controls whose values they describe')
assert.ok(inputValue, 'Actual ingredient nutrient field value exists')
evaluate(cardsSource.statements.filter(node => !ts.isImportDeclaration(node)).map(node => node.getText(cardsSource).replace(/^export /, '')).join('\n'))
const item = { id: '2317111', name: 'Sanitarium Crunchy Peanut Butter 500g', servingLabel: 'Serving — 20g', servings: 1.5, calories: 127.2, protein: 5.4, carbs: 2, fat: 10.7, fiber: 1.2, sugar: .8 }
const original = JSON.stringify(item)
context.favoriteEditTotals = context.calculateFavoriteAdjustTotals([item])
context.energyUnit = 'kcal'
const summary = evaluate(`(${summaryCards.getText(screen)})`)
const displayedCards = summary.type(summary.props).children[0]
assert.equal(displayedCards.length, 6)
assert.equal(displayedCards[3].props.accessibilityLabel, 'Fat: 16.1 g', 'Actual reopened summary must agree with the30g preview and precise saved16.05')
if (baseline) throw new Error('Baseline did not reproduce the native rounding mismatch')
assert.equal(context.favoriteEditTotals.fat, item.fat * item.servings, 'Keep precise original source multiplication')
context.total = context.favoriteEditTotals.fat
context.key = 'fat'
assert.equal(evaluate(`(${inputValue.getText(screen)})`), '16.1', 'Actual editable field agrees with summary and colorful card')
assert.equal(JSON.stringify(item), original, 'Rendering does not rewrite original source metadata')
for (const renderWidth of [0, 369, 1024]) {
  width = renderWidth
  const tree = context.NutrientCards({ values: context.favoriteEditTotals })
  const cards = tree.children[0]
  assert.equal(cards.length, 6)
  assert.equal(cards[3].props.accessibilityLabel, 'Fat: 16.1 g')
  assert.equal(cards[0].props.accessibilityLabel, 'Calories: 191 kcal')
  assert.equal(new Set(cards.map((card: any) => card.props.style.backgroundColor)).size, 6, 'All six colors retained')
  assert.ok(cards.every((card: any) => card.props.style.width === (width ? (width - (width >= 600 ? 20 : 10)) / (width >= 600 ? 3 : 2) : '47%')), 'Original phone/tablet responsive grid retained')
}
for (const [value, expected] of [[10.7 * 1.5, '16.1'], [4.9 * 1.5, '7.4'], [10.6999 * 1.5, '16'], [10.7001 * 1.5, '16.1'], [0, '0'], [.05, '0.1'], [null, '—'], [undefined, '—'], [NaN, '—'], [Infinity, '—']] as const) {
  const values = { calories: 190.8, protein: value, carbs: value, fat: value, fiber: value, sugar: value }
  const before = JSON.stringify(values)
  const cards = context.NutrientCards({ values }).children[0]
  assert.equal(context.formatNutrientGrams(value), expected)
  context.total = value
  context.key = 'fat'
  if (value == null || Number.isFinite(value)) assert.equal(evaluate(`(${inputValue.getText(screen)})`), value == null ? '' : expected)
  for (const card of cards.slice(1)) assert.ok(card.props.accessibilityLabel.endsWith(expected === '—' ? expected : `${expected} g`))
  assert.equal(JSON.stringify(values), before)
}
const energy = context.NutrientCards({ values: context.favoriteEditTotals, energyUnit: 'kj' }).children[0]
assert.equal(energy[0].props.accessibilityLabel, 'Kilojoules: 798 kJ')
console.log('PASS actual native meal sum/summary/six-color cards: precise source preserved, decimal ties and boundaries, missing/zero, kcal/kJ, phone/tablet layout; no network or writes')

// Render the existing full-meal caption; this must never change saved amounts or source labels.
bind('favoriteAmountUnitLabel')
let amountSeparator: ts.Expression | undefined
let amountCaption: ts.JsxElement | undefined
function findAmountCaption(node: ts.Node) {
  if (ts.isVariableDeclaration(node) && node.name.getText(screen) === 'amountSeparator') amountSeparator = node.initializer
  if (ts.isJsxElement(node) && node.openingElement.tagName.getText(screen) === 'Text' && node.getText(screen).includes('Full-meal amount:')) amountCaption = node
  ts.forEachChild(node, findAmountCaption)
}
findAmountCaption(screen)
assert.ok(amountSeparator); assert.ok(amountCaption)
for (const [amount, unit, label, expected] of [
  ['1', 'serving', '1 cup', '1 × 1 cup'], ['0.5', 'serving', '1 cup', '0.5 × 1 cup'],
  ['2', 'serving', '2 slices', '2 × 2 slices'], ['1', 'serving', '½ cup', '1 × ½ cup'],
  ['0.5', 'serving', '1/2 cup', '0.5 × 1/2 cup'], ['1', 'serving', '.5 cup', '1 × .5 cup'],
  ['1', 'serving', 'cup', '1 cup'], ['1', 'serving', '', '1 serving'],
  ['100', 'g', '1 cup', '100 g'], ['30', 'ml', '1 cup', '30 ml'],
  ['1', 'oz', '1 cup', '1 oz'], ['2', 'fl oz', '1 cup', '2 fl oz'],
] as const) {
  context.editItem = { amountInput: amount, amountUnit: unit, servingLabel: label, servings: 0.5 }
  const before = JSON.stringify(context.editItem)
  context.amountUnitLabel = context.favoriteAmountUnitLabel(unit, context.editItem)
  context.amountSeparator = evaluate(`(${amountSeparator.getText(screen)})`)
  const caption = evaluate(`(${amountCaption.getText(screen)})`).children.join('')
  assert.ok(caption.endsWith(`Full-meal amount: ${expected}`), caption)
  assert.equal(JSON.stringify(context.editItem), before)
}
console.log('PASS actual food amount captions preserve all source labels and amounts')

const journal = fs.readFileSync('native/src/screens/HealthJournalScreen.tsx', 'utf8')
assert.ok(journal.includes("Microphone and playback use your device's audio settings."))
assert.ok(!journal.includes('Microphone and playback use your iPhone or iPad audio settings.'))
