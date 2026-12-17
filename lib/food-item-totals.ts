import { foodNumberOrNull } from './food/openfoodfacts'

export type FoodItemTotals = {
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number | null
  sugar_g: number | null
}

// Meal-photo cards describe the entire visible portion. Neither the piece
// count nor the displayed serving count is another nutrition multiplier.
// Keep packaged labels and other per-serving inputs on their own path.
export function calculateFoodItemTotals(items: unknown): FoodItemTotals | null {
  if (!Array.isArray(items) || items.length === 0) return null

  const sum = (field: keyof FoodItemTotals): number | null => {
    let total = 0
    let lost = 0
    for (const item of items) {
      const raw = item?.[field]
      if (typeof raw === 'string' && !/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw.trim())) return null
      const value = foodNumberOrNull(raw)
      if (value === null) return null
      // Keep the small remainder from each addition until the final round.
      const adjusted = value - lost
      const next = total + adjusted
      lost = (next - total) - adjusted
      total = next
    }
    const factor = field === 'calories' ? 1 : 10
    const rounded = Math.round((total + total * Number.EPSILON) * factor)
    return Number.isSafeInteger(rounded) ? rounded / factor : null
  }

  const calories = sum('calories')
  const protein_g = sum('protein_g')
  const carbs_g = sum('carbs_g')
  const fat_g = sum('fat_g')
  if (calories === null || protein_g === null || carbs_g === null || fat_g === null) return null

  return { calories, protein_g, carbs_g, fat_g, fiber_g: sum('fiber_g'), sugar_g: sum('sugar_g') }
}
