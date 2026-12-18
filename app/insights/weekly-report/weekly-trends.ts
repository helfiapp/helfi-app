export const channels = [
  ['nutrition', 'Food', 'kcal', 'calories'],
  ['hydration', 'Water', 'ml', 'waterMl'],
  ['exercise', 'Movement', 'min', 'exerciseMinutes'],
  ['mood', 'Mood', 'points', 'moodAvg'],
] as const

type Row = Record<string, unknown>
export type Advice = { name: string; reason: string }
export type Section = { working?: Advice[]; suggested?: Advice[]; avoid?: Advice[] }
type Summary = {
  coverage?: { totalEvents?: number; daysActive?: number }
  dailyStats?: Row[]
  hydrationSummary?: { dailyTotals?: Row[] }
  nutritionSummary?: { dailyTotals?: Row[] }
  reviewedTopics?: string[]
}
const rows = (items?: Row[]) =>
  new Map(
    (Array.isArray(items) ? items : [])
      .filter((r) => typeof r?.date === 'string')
      .map((r) => [String(r.date).slice(0, 10), r]),
  )
const valueOf = (v: unknown, allowZero = false) =>
  typeof v === 'number' && Number.isFinite(v) && (allowZero ? v >= 0 : v > 0) ? v : null

export function weekData(days: string[], summary?: Summary | null) {
  const daily = rows(summary?.dailyStats)
  const food = rows(summary?.nutritionSummary?.dailyTotals)
  const water = rows(summary?.hydrationSummary?.dailyTotals)
  return channels.map(([key, label, unit, field]) => {
    const points = days.map((day) => {
      const row = daily.get(day)
      // Stored rollups use 0 for empty dates. A genuine mood rating of 0 is valid.
      if (key === 'nutrition') return valueOf(food.get(day)?.calories) ?? valueOf(row?.calories)
      if (key === 'hydration') return valueOf(water.get(day)?.totalMl) ?? valueOf(row?.waterMl)
      if (key === 'mood' && row?.moodEntries === 0) return null
      return valueOf(row?.[field], key === 'mood')
    })
    const recorded = points.filter((n): n is number => n !== null)
    const count = recorded.length
    const sum = recorded.reduce((a, b) => a + b, 0)
    return { key, label, unit, points, count, average: count ? sum / count : null, peak: Math.max(1, ...recorded) }
  })
}

export function earlierReport<
  T extends { id: string; periodEnd: string; periodStart?: string; status: string; dataSummary: unknown },
>(reports: T[], current?: { id: string; periodStart: string } | null) {
  if (!current) return null
  const start = Date.parse(current.periodStart)
  return (
    reports
      .filter(
        (item) =>
          item.id !== current.id &&
          item.status === 'READY' &&
          item.dataSummary &&
          (Date.parse(item.periodEnd) < start ||
            (Date.parse(item.periodEnd) === start &&
              item.periodStart &&
              Date.parse(item.periodStart) === start - 7 * 86400000)),
      )
      .sort((a, b) => Date.parse(b.periodEnd) - Date.parse(a.periodEnd))[0] ?? null
  )
}

export function useful(items?: Advice[]) {
  return (Array.isArray(items) ? items : []).filter(
    (item) => typeof item?.reason === 'string' && item.reason.trim(),
  )
}

export function nextSteps(section?: Section) {
  // Preserve each complete recommendation with its evidence. Never invent a benefit.
  const items = useful(section?.suggested)
  const specific = items.filter(
    (item) =>
      !/^(keep logging|track more|choose one small action|stay consistent)[.!]?$/i.test(item.reason.trim()),
  )
  return specific.sort((a, b) => Number(/\d/.test(b.reason)) - Number(/\d/.test(a.reason)))
}
