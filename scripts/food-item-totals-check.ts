import assert from 'node:assert/strict'
import { calculateFoodItemTotals } from '../lib/food-item-totals'
import { isMealPhotoAnalysis } from '../lib/food-photo-model'

// Synthetic already-portioned cards. No provider, database or wallet calls.
const eggs = Object.freeze({
  name: 'Boiled eggs', serving_size: '2 eggs', servings: 2, piecesPerServing: 2,
  calories: 155, protein_g: 12.58, carbs_g: 1.12, fat_g: 10.61, fiber_g: 0, sugar_g: 1.12,
})
const side = Object.freeze({
  name: 'Side', serving_size: '50 g', servings: 0.5, nutritionCoversServing: true,
  calories: ' 100.5 ', protein_g: 3.47, carbs_g: 13.92, fat_g: 4.24, fiber_g: 2.25, sugar_g: 0,
})
const plate = Object.freeze([eggs, side])
const expected = { calories: 256, protein_g: 16.1, carbs_g: 15, fat_g: 14.9, fiber_g: 2.3, sugar_g: 1.1 }
assert.deepEqual(calculateFoodItemTotals(plate), expected)
assert.deepEqual(calculateFoodItemTotals([side, eggs]), expected)
assert.deepEqual(calculateFoodItemTotals(plate), expected, 'repeat use does not alter cards')

const zero = { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0, fiber_g: 0, sugar_g: 0 }
assert.deepEqual(calculateFoodItemTotals([zero]), zero)
assert.equal(calculateFoodItemTotals([{ ...eggs, calories: 0 }])?.calories, 0)
assert.deepEqual(calculateFoodItemTotals(Array(10).fill({ ...zero, calories: .15, protein_g: .035 })), {
  ...zero, calories: 2, protein_g: .4,
}, 'round once after adding all cards')

for (const invalid of [undefined, null, '', ' ', '12 g', '0xff', true, false, -1, NaN, Infinity, [], {}]) {
  for (const key of ['calories', 'protein_g', 'carbs_g', 'fat_g']) {
    assert.equal(calculateFoodItemTotals([eggs, { ...side, [key]: invalid }]), null, key)
  }
  for (const key of ['fiber_g', 'sugar_g']) {
    assert.deepEqual(calculateFoodItemTotals([eggs, { ...side, [key]: invalid }]), { ...expected, [key]: null })
  }
}
assert.deepEqual(calculateFoodItemTotals([{ ...zero, fiber_g: null }, { ...zero, sugar_g: undefined }]), {
  ...zero, fiber_g: null, sugar_g: null,
})
for (const items of [null, [], {}, [undefined], [eggs, null], [eggs, {}], [{ ...eggs, calories: Number.MAX_VALUE }]]) {
  assert.equal(calculateFoodItemTotals(items), null)
}
assert.equal(isMealPhotoAnalysis(true, false, false), true)
assert.equal(isMealPhotoAnalysis(false, false, false), false)
assert.equal(isMealPhotoAnalysis(true, true, false), false)
assert.equal(isMealPhotoAnalysis(true, false, true), false)
console.log('PASS meal photo portion sums, final rounding, zero and unknown values, invalid cards and analysis mode selection')
