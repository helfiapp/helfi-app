export const nutrients = {
  calories: ['Energy', 'kcal'],
  fiber_g: ['Fibre', 'g'],
  protein_g: ['Protein', 'g'],
  carbs_g: ['Carbs', 'g'],
  fat_g: ['Fat', 'g'],
  sugar_g: ['Sugars', 'g'],
  sodium_mg: ['Sodium', 'mg'],
} as const
export type Nutrient = keyof typeof nutrients
export const keys = Object.keys(nutrients) as Nutrient[]
type Values = Partial<Record<Nutrient, number | null>>
export type MealDay = Values & {
  date: string
  entries?: number
  samples?: Values
  foods?: { name: string; count: number }[]
}
export type FoodWeek = { dailyTotals?: MealDay[]; targets?: Values; topFoods?: { name: string; count: number }[] }

export function amount(raw: unknown) {
  if (typeof raw !== 'number' && (typeof raw !== 'string' || !raw.trim())) return null
  const n = Number(raw)
  return Number.isFinite(n) && n >= 0 ? n : null
}

export function readNutrients(n: Record<string, unknown>): Values {
  return {
    calories: amount(n.calories ?? n.kcal),
    protein_g: amount(n.protein_g ?? n.protein),
    carbs_g: amount(n.carbs_g ?? n.carbohydrates_g ?? n.carbohydrates ?? n.carbs),
    fat_g: amount(n.fat_g ?? n.total_fat_g ?? n.fat),
    fiber_g: amount(n.fiber_g ?? n.dietary_fiber_g ?? n.fibre_g ?? n.fiber ?? n.fibre),
    sugar_g: amount(n.sugar_g ?? n.sugars_g ?? n.sugar),
    sodium_mg: amount(n.sodium_mg ?? n.sodium),
  }
}

// Older reports stored zero for absent fields. Only include explicit zeroes
// where the report also recorded how many foods supplied the value.
export function measured(day: MealDay, key: Nutrient) {
  const value = amount(day[key])
  return value === 0 && !day.samples?.[key] ? null : value
}

export function nutritionStats(week?: FoodWeek) {
  const dates = new Map<string, MealDay>()
  for (const row of Array.isArray(week?.dailyTotals) ? week.dailyTotals : []) {
    if (
      typeof row?.date === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(row.date) &&
      Number.isFinite(Date.parse(row.date))
    )
      dates.set(row.date, row)
  }
  const sorted = Array.from(dates.values()).sort((a, b) => a.date.localeCompare(b.date))
  return keys.map((key) => {
    const rows = sorted.flatMap((day) => {
      const value = measured(day, key)
      return value === null ? [] : [{ day, value }]
    })
    const count = rows.length
    const sum = rows.reduce((total, r) => total + r.value, 0)
    const average = count ? +(sum / count).toFixed(key === 'calories' || key === 'sodium_mg' ? 0 : 1) : null
    const target = amount(week?.targets?.[key]) || null
    const partial = rows.some((r) => r.day.samples && Number(r.day.samples[key]) < Number(r.day.entries))
    return { key, label: nutrients[key][0], unit: nutrients[key][1], rows, count, average, target, partial }
  })
}

export function averages(week: FoodWeek) {
  const stats = nutritionStats(week)
  return {
    dailyAverages: Object.fromEntries(stats.map((s) => [s.key, s.average])),
    measuredDays: Object.fromEntries(stats.map((s) => [s.key, s.count])),
  }
}

export function waterStats(rows: { date: string; totalMl: number }[]) {
  const days = new Map<string, number>()
  for (const row of rows) {
    const ml = amount(row?.totalMl)
    if (ml && row.date && Number.isFinite(Date.parse(row.date))) days.set(row.date, ml)
  }
  const total = Array.from(days.values()).reduce((a, b) => a + b, 0)
  return { dailyAverageMl: days.size ? +(total / days.size).toFixed(1) : null, measuredDays: days.size }
}

export function readWeek(raw: unknown) {
  let data = raw
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      return null
    }
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null
  const result: any = { ...data }
  const { nutritionSummary: food, hydrationSummary: water } = result
  if (Array.isArray(food?.dailyTotals)) result.nutritionSummary = { ...food, ...averages(food) }
  if (Array.isArray(water?.dailyTotals)) result.hydrationSummary = { ...water, ...waterStats(water.dailyTotals) }
  return result
}
