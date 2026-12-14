import { optionalNutrient, readOptionalNutrient, roundOptionalNutrient } from './nutrientValues'

// Use the same serving and portion calculation as the cards. Never save a subtotal.
export function incompleteNutrition<T extends { name?: string }>(
  items: T[],
  totals: { fiber?: number | null; sugar?: number | null } | null,
  calculate: (items: T[]) => { fiber?: number | null; sugar?: number | null } | null,
) {
  if (!totals || !items.length) return []
  return (['fiber', 'sugar'] as const).flatMap(key => {
    if (totals[key] != null) return []
    const label = key === 'fiber' ? 'Fibre' : 'Sugar'
    const missing: string[] = []
    const known = items.filter(item => {
      if (readOptionalNutrient(item, [key + '_g', key]) != null) return true
      missing.push(item.name || 'Unnamed food')
      return false
    })
    if (!missing.length) return []
    const subtotal = known.length ? optionalNutrient(calculate(known)?.[key]) : null
    const names = missing.join(', ')
    return subtotal == null
      ? [label + ' unavailable for ' + names + '.']
      : [label + ' subtotal: ' + roundOptionalNutrient(subtotal) + ' g, excluding ' + names + '.']
  })
}
