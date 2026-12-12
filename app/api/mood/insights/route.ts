import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ensureMoodTables } from '@/app/api/mood/_db'

export const dynamic = 'force-dynamic'

type Insight = {
  id: string
  title: string
  detail: string
  confidence: 'low' | 'medium' | 'high'
  sampleSize: number
}

type MoodEntryRow = {
  localDate: string
  mood: number
  context: Record<string, unknown> | null
}

function pearson(pairs: [number, number][]): number | null {
  const n = pairs.length
  if (n < 3) return null
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0, sumYY = 0
  for (const [x, y] of pairs) {
    sumX += x
    sumY += y
    sumXY += x * y
    sumXX += x * x
    sumYY += y * y
  }
  const cov = sumXY - (sumX * sumY) / n
  const varX = sumXX - (sumX * sumX) / n
  const varY = sumYY - (sumY * sumY) / n
  if (varX <= 0 || varY <= 0) return null
  return cov / Math.sqrt(varX * varY)
}

function confidenceFromSample(sampleSize: number): 'low' | 'medium' | 'high' {
  if (sampleSize >= 21) return 'high'
  if (sampleSize >= 7) return 'medium'
  return 'low'
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

// Use the exact same pairs for the comparison, the displayed count and confidence.
function comparison(id: string, title: string, pairs: [number, number][], unit: 'day' | 'check-in'): Insight {
  const sampleSize = pairs.length
  const r = pearson(pairs)
  const hasPattern = r != null && Math.abs(r) >= 0.2
  const pattern = hasPattern
    ? `Higher values tended to go with ${r > 0 ? 'higher' : 'lower'} mood ratings.`
    : 'No clear pattern yet.'
  return {
    id,
    title,
    detail: `${sampleSize} ${unit}${sampleSize === 1 ? '' : 's'} with both records. ${pattern}`,
    confidence: hasPattern ? confidenceFromSample(sampleSize) : 'low',
    sampleSize,
  }
}

function ratingInsight(entries: MoodEntryRow[], key: string, id: string, title: string) {
  const pairs: [number, number][] = []
  for (const entry of entries) {
    const value = toFiniteNumber(entry.context?.[key])
    if (value != null && Number.isInteger(value) && value >= 1 && value <= 5) pairs.push([value, entry.mood])
  }
  return comparison(id, title, pairs, 'check-in')
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = await prisma.user.findUnique({ where: { email: session.user.email } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { searchParams } = new URL(req.url)
  const period = (searchParams.get('period') || 'month').toLowerCase()

  const end = new Date().toISOString().slice(0, 10)
  const start = (() => {
    const d = new Date()
    if (period === 'week') d.setDate(d.getDate() - 6)
    else if (period === 'today') d.setDate(d.getDate() - 0)
    else d.setDate(d.getDate() - 29)
    return d.toISOString().slice(0, 10)
  })()

  try {
    await ensureMoodTables()
    const rows = await prisma.$queryRawUnsafe<MoodEntryRow[]>(
      `SELECT localDate AS "localDate", mood, context
       FROM MoodEntries
       WHERE userId = $1 AND localDate BETWEEN $2 AND $3
       ORDER BY timestamp ASC`,
      user.id,
      start,
      end,
    )

    const entries = rows.filter(entry => Number.isInteger(entry.mood) && entry.mood >= 1 && entry.mood <= 7)

    // Compare only recorded local times. The server timezone may differ from the user’s.
    const buckets = new Map<'morning' | 'afternoon' | 'evening' | 'night', number[]>()
    const bucketOfHour = (h: number) => {
      if (h >= 5 && h <= 11) return 'morning' as const
      if (h >= 12 && h <= 17) return 'afternoon' as const
      if (h >= 18 && h <= 23) return 'evening' as const
      return 'night' as const
    }
    for (const e of entries) {
      const hour = toFiniteNumber(e.context?.localHour)
      if (hour == null || !Number.isInteger(hour) || hour < 0 || hour > 23) continue
      const b = bucketOfHour(hour)
      if (!buckets.has(b)) buckets.set(b, [])
      buckets.get(b)!.push(e.mood)
    }
    const bucketAverages = Array.from(buckets.entries()).map(([bucket, arr]) => ({
      bucket,
      avg: arr.reduce((a, b) => a + b, 0) / arr.length,
      n: arr.length,
    })).filter(bucket => bucket.n >= 3)
    bucketAverages.sort((a, b) => b.avg - a.avg)
    const [bestBucket, nextBucket] = bucketAverages

    // Per-day mood average
    const byDay = new Map<string, number[]>()
    for (const e of entries) {
      if (!byDay.has(e.localDate)) byDay.set(e.localDate, [])
      byDay.get(e.localDate)!.push(e.mood)
    }
    const dayKeys = Array.from(byDay.keys()).sort()
    const moodDailyAvg = dayKeys.map((d) => {
      const arr = byDay.get(d) || []
      const avg = arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length)
      return { date: d, avg }
    })

    // Join with steps/sleep and meals count
    const dates = dayKeys
    const dateObjects = dates.map((d) => new Date(`${d}T00:00:00.000Z`))
    const fitbit = await prisma.fitbitData.findMany({
      where: { userId: user.id, date: { in: dateObjects }, dataType: { in: ['steps', 'sleep'] } },
      select: { date: true, dataType: true, value: true },
    }).catch(() => [])

    const mealsCounts = await prisma.foodLog.groupBy({
      by: ['localDate'],
      where: { userId: user.id, localDate: { in: dates } },
      _count: { _all: true },
    }).catch(() => [])

    const stepsByDate = new Map<string, number>()
    const sleepByDate = new Map<string, number>()
    for (const row of fitbit as any[]) {
      const d = new Date(row.date).toISOString().slice(0, 10)
      if (row.dataType === 'steps') {
        const steps = toFiniteNumber(row.value?.steps ?? row.value?.summary?.steps ?? row.value)
        if (steps != null && steps >= 0) stepsByDate.set(d, steps)
      }
      if (row.dataType === 'sleep') {
        const value = row.value
        if (toFiniteNumber(value?.summary?.totalSleepRecords ?? value?.totalSleepRecords) === 0) continue
        const minutes = toFiniteNumber(value?.minutes ?? value?.totalMinutesAsleep ?? value?.sleepMinutes ?? value?.summary?.totalMinutesAsleep ?? value)
        if (minutes != null && minutes >= 0 && minutes <= 1440) sleepByDate.set(d, minutes)
      }
    }

    const mealsByDate = new Map<string, number>()
    for (const row of mealsCounts) {
      const count = toFiniteNumber(row._count?._all)
      if (count != null && count >= 0) mealsByDate.set(String(row.localDate), count)
    }

    const dailyInsight = (id: string, title: string, values: Map<string, number>) => {
      const pairs: [number, number][] = []
      for (const day of moodDailyAvg) {
        const value = values.get(day.date)
        if (value != null) pairs.push([value, day.avg])
      }
      return comparison(id, title, pairs, 'day')
    }

    const medicationsTracked = await prisma.medication.count({
      where: { userId: user.id },
    }).catch(() => 0)

    const insights: { sleep: Insight[]; nutrition: Insight[]; supplements: Insight[]; activity: Insight[]; stress: Insight[]; medication: Insight[] } =
      { sleep: [], nutrition: [], supplements: [], activity: [], stress: [], medication: [] }

    if (bestBucket && nextBucket && bestBucket.avg > nextBucket.avg) {
      insights.stress.push({
        id: 'time-of-day',
        title: `You tend to feel best in the ${bestBucket.bucket}`,
        detail: `Based on ${bestBucket.n} check-ins, your average mood is highest in the ${bestBucket.bucket}.`,
        confidence: confidenceFromSample(bestBucket.n),
        sampleSize: bestBucket.n,
      })
    }

    insights.sleep.push(dailyInsight('sleep-vs-mood', 'Sleep duration and mood', sleepByDate))
    insights.activity.push(dailyInsight('steps-vs-mood', 'Step count and mood', stepsByDate))
    insights.nutrition.push(dailyInsight('meals-vs-mood', 'Food diary entries and mood', mealsByDate))

    const sleepQuality = ratingInsight(entries, 'sleepQuality', 'sleep-quality-vs-mood', 'Sleep quality and mood')
    if (sleepQuality.sampleSize >= 4) insights.sleep.push(sleepQuality)

    const activityQuality = ratingInsight(entries, 'physicalActivity', 'activity-rating-vs-mood', 'Activity ratings and mood')
    if (activityQuality.sampleSize >= 4) insights.activity.push(activityQuality)

    const nutritionQuality = ratingInsight(entries, 'nutrition', 'nutrition-rating-vs-mood', 'Nutrition ratings and mood')
    if (nutritionQuality.sampleSize >= 4) insights.nutrition.push(nutritionQuality)

    const supplementsImpact = ratingInsight(entries, 'supplements', 'supplements-vs-mood', 'Supplement ratings and mood')
    if (supplementsImpact.sampleSize >= 4) {
      insights.supplements.push(supplementsImpact)
    } else {
      insights.supplements.push({
        id: 'supplements-more-data',
        title: 'Supplement ratings and mood',
        detail: 'Add a supplement rating to at least four check-ins to compare them.',
        confidence: 'low',
        sampleSize: supplementsImpact.sampleSize,
      })
    }

    const medicationImpact = ratingInsight(entries, 'medicationEffect', 'medication-vs-mood', 'Medication ratings and mood')
    if (medicationImpact.sampleSize >= 4) {
      insights.medication.push(medicationImpact)
    } else if (medicationsTracked > 0 || medicationImpact.sampleSize > 0) {
      insights.medication.push({
        id: 'medication-track-more',
        title: 'Medication ratings and mood',
        detail: 'Add a medication rating to at least four check-ins to compare them.',
        confidence: 'low',
        sampleSize: medicationImpact.sampleSize,
      })
    } else {
      insights.medication.push({
        id: 'medication-not-tracked',
        title: 'No medication data linked yet',
        detail: 'If you track medications and rate their daily impact, mood pattern analysis becomes much more useful.',
        confidence: 'low',
        sampleSize: 0,
      })
    }

    return NextResponse.json({
      range: { start, end },
      insights,
      meta: { sampleSize: moodDailyAvg.length },
    })
  } catch (e) {
    console.error('mood insights error', e)
    return NextResponse.json({ error: 'Failed to load insights' }, { status: 500 })
  }
}
