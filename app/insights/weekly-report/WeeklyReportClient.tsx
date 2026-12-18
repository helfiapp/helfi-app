'use client'

import MedicalNotice from '@/components/MedicalNotice'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline'
import type { WeeklyReportChatActivity, WeeklyReportRecord } from '@/lib/weekly-health-report'
import { readWeek } from '@/lib/weekly-nutrition'
import { Nutrition, ChartReel } from './WeekStories'
import WeeklyPulse from './WeeklyPulse'
import { earlierReport } from './weekly-trends'
import ReportVisuals from './ReportVisuals'
import WeeklyDataExplorer from './WeeklyDataExplorer'

const SECTIONS = [
  { key: 'overview', label: 'Overview' },
  { key: 'supplements', label: 'Supplements' },
  { key: 'medications', label: 'Medications' },
  { key: 'nutrition', label: 'Nutrition' },
  { key: 'hydration', label: 'Hydration' },
  { key: 'exercise', label: 'Exercise' },
  { key: 'lifestyle', label: 'Lifestyle' },
  { key: 'labs', label: 'Labs' },
  { key: 'mood', label: 'Mood' },
  { key: 'symptoms', label: 'Symptoms' },
] as const

type SectionKey = (typeof SECTIONS)[number]['key']

const REPORT_NAV_ITEMS = [
  { key: 'summary', label: 'Summary', target: 'summary' },
  { key: 'visuals', label: 'Charts', target: 'visuals' },
  { key: 'insights', label: 'Insights', target: 'insights' },
  { key: 'sections', label: 'Details', target: 'sections' },
] as const

type ReportNavKey = (typeof REPORT_NAV_ITEMS)[number]['key']

type WeeklyReportClientProps = {
  report: WeeklyReportRecord | null
  reports: WeeklyReportRecord[]
  nextReportDueAt: string | null
  canManualReport: boolean
  reportsEnabled?: boolean
  verifiedChatActivity: WeeklyReportChatActivity | null
}

type DetailBucket = 'working' | 'suggested' | 'avoid'

function SectionBucket({ title, items }: { title: string; items: Array<{ name?: string; reason?: string }> }) {
  if (!items?.length) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 p-4 text-sm text-gray-500">
        No data yet for this area.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {items.map((item, idx) => (
        <div key={`${title}-${idx}`} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="font-semibold text-gray-900">{replaceIsoDates(item.name || 'Insight')}</div>
          <div className="mt-1 space-y-1 text-sm text-gray-600">
            {(splitIntoLines(item.reason || 'Keep logging for more detail.') || []).map((line, lineIdx) => (
              <p key={`${title}-${idx}-line-${lineIdx}`}>{line}</p>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function SectionBucketPanel({
  title,
  items,
  bucket,
  open,
  onToggle,
}: {
  title: string
  items: Array<{ name?: string; reason?: string }>
  bucket: DetailBucket
  open: boolean
  onToggle: () => void
}) {
  const itemCount = items?.length || 0
  const countText = itemCount === 1 ? '1 item' : `${itemCount} items`

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 shadow-sm" data-testid={`weekly-report-${bucket}-panel`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-4 py-4 text-left transition-colors hover:bg-white md:px-5"
      >
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="mt-1 text-xs text-slate-500">{countText}</p>
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700">
          {open ? <ChevronUpIcon className="h-4 w-4" aria-hidden="true" /> : <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />}
        </span>
      </button>
      {open ? (
        <div className="border-t border-slate-200 bg-white p-4 md:p-5">
          <SectionBucket title={bucket} items={items || []} />
        </div>
      ) : null}
    </div>
  )
}

function formatMl(value: number | null | undefined) {
  const ml = Number(value ?? 0)
  if (!Number.isFinite(ml) || ml <= 0) return '0 ml'
  if (ml >= 1000) {
    const liters = Math.round((ml / 1000) * 100) / 100
    return `${liters.toString().replace(/\.0+$/, '').replace(/(\.[1-9])0$/, '$1')} L`
  }
  return `${Math.round(ml)} ml`
}

function formatDateForLocale(value?: string | Date | null) {
  if (!value) return ''
  const date = typeof value === 'string' ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value+'T00:00:00' : value) : value
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat('en-AU', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}

function formatDateRange(start?: string | null, end?: string | null) {
  const startText = start ? formatDateForLocale(start) : ''
  const endText = end ? formatDateForLocale(end) : ''
  if (startText && endText) return `${startText} to ${endText}`
  return startText || endText || ''
}

function replaceIsoDates(text: string) {
  if (!text) return ''
  return text.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (_match, y, m, d) => {
    const date = new Date(Number(y), Number(m) - 1, Number(d))
    if (Number.isNaN(date.getTime())) return `${y}-${m}-${d}`
    return formatDateForLocale(date)
  })
}

function splitIntoLines(text: string) {
  const cleaned = replaceIsoDates(text).replace(/\r/g, '').trim()
  if (!cleaned) return []
  const lines = cleaned.split(/\n+/)
  return lines.map((line) => line.replace(/^[-•]\s*/, '').trim()).filter(Boolean)
}

function toDateKey(value?: string | null) {
  const raw = String(value || '').trim()
  if (!raw) return null
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return null
  return d.toISOString().slice(0, 10)
}

function listReportDays(start?: string | null, end?: string | null) {
  const startKey = toDateKey(start)
  const endKey = toDateKey(end)
  if (!startKey || !endKey || startKey > endKey) return []
  const days: string[] = []
  const cursor = new Date(`${startKey}T00:00:00Z`)
  const last = new Date(`${endKey}T00:00:00Z`)
  if (Number.isNaN(cursor.getTime()) || Number.isNaN(last.getTime())) return []
  for (let index = 0; index < 10; index += 1) {
    const key = cursor.toISOString().slice(0, 10)
    days.push(key)
    if (key === endKey) break
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  // Rolling 168-hour windows can include two partial boundary dates.
  return days.length <= 8 && days[days.length-1] === endKey ? days : []
}

function hasBucketItems(section: any) {
  return ['working', 'suggested', 'avoid'].some((bucket) => Array.isArray(section?.[bucket]) && section[bucket].length > 0)
}

function isReportNavKey(value: string | null): value is ReportNavKey {
  return REPORT_NAV_ITEMS.some((item) => item.key === value)
}

export default function WeeklyReportClient({ report, reports, nextReportDueAt, canManualReport, reportsEnabled = true, verifiedChatActivity }: WeeklyReportClientProps) {
  const [activeTab, setActiveTab] = useState<SectionKey>('overview')
  const [activeReportNav, setActiveReportNav] = useState<ReportNavKey>('summary')
  const [openDetailBucket, setOpenDetailBucket] = useState<DetailBucket | null>(null)
  const router = useRouter()
  const [manualStatus, setManualStatus] = useState<'idle' | 'running' | 'error'>('idle')
  const [manualMessage, setManualMessage] = useState<string | null>(null)
  const [progressPercent, setProgressPercent] = useState(0)
  const [progressStage, setProgressStage] = useState('Getting your data')
  const [progressActive, setProgressActive] = useState(false)
  const progressTimerRef = useRef<number | null>(null)

  const scrollTo = useCallback((id: string) => {
    try {
      const el = document.getElementById(id)
      if (!el) return
      if (el instanceof HTMLDetailsElement) {
        el.open = true
      }
      el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    try {
      const tab = new URLSearchParams(window.location.search).get('tab')
      if (isReportNavKey(tab)) {
        setActiveReportNav(tab)
      }
    } catch {
      // ignore
    }
  }, [])

  const payload = useMemo(() => {
    if (!report || !report.report) return null
    if (typeof report.report === 'string') {
      try {
        return JSON.parse(report.report)
      } catch {
        return null
      }
    }
    if (typeof report.report !== 'object') return null
    return report.report as any
  }, [report])

  const sections = useMemo(() => payload?.sections || {}, [payload])
  const wins = Array.isArray(payload?.wins) ? payload.wins : []
  const gaps = Array.isArray(payload?.gaps) ? payload.gaps : []
  const keyInsights = useMemo(() => {
    const picks: Array<{ label: string; name?: string; reason?: string }> = []
    const tryPick = (sectionKey: SectionKey, label: string, bucket: 'suggested' | 'avoid' | 'working') => {
      const item = sections?.[sectionKey]?.[bucket]?.[0]
      if (item?.name || item?.reason) {
        picks.push({ label, name: item.name, reason: item.reason })
      }
    }
    const priority: Array<{ key: SectionKey; label: string }> = [
      { key: 'overview', label: 'Overview' },
      { key: 'nutrition', label: 'Nutrition' },
      { key: 'hydration', label: 'Hydration' },
      { key: 'exercise', label: 'Exercise' },
      { key: 'mood', label: 'Mood' },
      { key: 'symptoms', label: 'Symptoms' },
      { key: 'labs', label: 'Labs' },
      { key: 'lifestyle', label: 'Lifestyle' },
      { key: 'supplements', label: 'Supplements' },
      { key: 'medications', label: 'Medications' },
    ]
    for (const key of ['medications','supplements'] as const) {
      tryPick(key, key === 'medications' ? 'Medication cautions' : 'Supplement cautions', 'avoid')
    }
    priority.forEach((section) => {
      if (picks.length >= 6) return
      tryPick(section.key, `${section.label} - Suggestion`, 'suggested')
      if (picks.length >= 6) return
      if (!['medications','supplements'].includes(section.key)) tryPick(section.key, `${section.label} - Avoid`, 'avoid')
      if (picks.length >= 6) return
      tryPick(section.key, `${section.label} - Working`, 'working')
    })
    return picks.slice(0, 6)
  }, [sections])
  const parsedSummary = useMemo(() => readWeek(report?.dataSummary), [report])
  const previousReport = useMemo(() => earlierReport(reports, report), [report, reports])
  const previousParsedSummary = useMemo(() => readWeek(previousReport?.dataSummary), [previousReport])

  const dataWarning = (parsedSummary as any)?.dataWarning as string | null
  const talkToAiSummary = verifiedChatActivity?.verified
    ? {
        userMessageCount: verifiedChatActivity.userMessageCount,
        activeDays: verifiedChatActivity.activeDays,
        sourceBreakdown: verifiedChatActivity.sourceBreakdown,
      }
    : undefined
  const chatHistoryUnavailable = Boolean(verifiedChatActivity && !verifiedChatActivity.verified)
  const hasChatSourceBreakdown = Boolean(talkToAiSummary?.sourceBreakdown)
  const generalChatPromptCount = Number(talkToAiSummary?.sourceBreakdown?.general?.userMessageCount || 0)
  const foodChatPromptCount = Number(talkToAiSummary?.sourceBreakdown?.food?.userMessageCount || 0)
  const storedCoverage = (parsedSummary as any)?.coverage as
    | {
        daysActive?: number
        totalEvents?: number
        foodCount?: number
        waterCount?: number
        moodCount?: number
        checkinCount?: number
        symptomCount?: number
        exerciseCount?: number
        labCount?: number
        talkToAiCount?: number
        journalCount?: number
        medicalImageCount?: number
      }
    | undefined
  const coverage = useMemo(() => {
    if (!storedCoverage) return storedCoverage
    const previousChatCount = Number(storedCoverage.talkToAiCount || 0)
    const totalEvents = Number(storedCoverage.totalEvents || 0)
    const verifiedCount = verifiedChatActivity?.verified ? verifiedChatActivity.userMessageCount : 0
    return {
      ...storedCoverage,
      talkToAiCount: verifiedCount,
      totalEvents: Math.max(0, totalEvents - previousChatCount + verifiedCount),
    }
  }, [storedCoverage, verifiedChatActivity])
  const hydrationSummary = (parsedSummary as any)?.hydrationSummary as
    | {
        entries?: number
        totalMl?: number
        dailyAverageMl?: number
        daysWithLogs?: number
        topDrinks?: Array<{ label?: string; count?: number }>
        dailyTotals?: Array<{ date?: string; entries?: number; totalMl?: number }>
      }
    | undefined
  const nutritionSummary = (parsedSummary as any)?.nutritionSummary as
    | {
        entriesWithNutrients?: number
        totals?: any
        dailyAverages?: any
        daysWithLogs?: number
        dailyTotals?: Array<{ date?: string; calories?: number; protein_g?: number; carbs_g?: number; fat_g?: number }>
        topFoods?: Array<{ name?: string; count?: number }>
      }
    | undefined
  const dailyStats = (parsedSummary as any)?.dailyStats as Array<any> | undefined
  const symptomSummary = (parsedSummary as any)?.symptomSummary as any
  const exerciseSummary = (parsedSummary as any)?.exerciseSummary as any
  const supplementsList = (parsedSummary as any)?.supplements as
    | Array<{ name?: string; dosage?: string; timing?: string }>
    | undefined
  const medicationsList = (parsedSummary as any)?.medications as
    | Array<{ name?: string; dosage?: string; timing?: string }>
    | undefined
  const medicalImageSummary = (parsedSummary as any)?.medicalImageSummary as
    | {
        entries?: number
        daysWithScans?: number
        highlights?: Array<{
          date?: string
          time?: string
          summary?: string
          possibleCauses?: string[]
          redFlags?: string[]
          nextSteps?: string[]
        }>
      }
    | undefined

  // Keep historical reports faithful to the saved review. A product list alone
  // is never evidence that a medicine or supplement is working.
  const displaySections = sections

  const availableSections = useMemo(() => {
    const signals = (parsedSummary as any)?.sectionSignals || {}
    return SECTIONS.filter((section) => {
      if (section.key === 'overview') return true
      if (hasBucketItems(displaySections?.[section.key])) return true
      if (section.key === 'supplements') return Array.isArray(supplementsList) && supplementsList.length > 0
      if (section.key === 'medications') return Array.isArray(medicationsList) && medicationsList.length > 0
      if (section.key === 'nutrition') {
        return Boolean(nutritionSummary?.daysWithLogs || nutritionSummary?.entriesWithNutrients || nutritionSummary?.dailyTotals?.length)
      }
      if (section.key === 'hydration') {
        return Boolean(hydrationSummary?.daysWithLogs || hydrationSummary?.entries || hydrationSummary?.dailyTotals?.length)
      }
      if (section.key === 'exercise') {
        return Boolean(exerciseSummary?.sessions || exerciseSummary?.daysActive || coverage?.exerciseCount)
      }
      if (section.key === 'mood') {
        return Boolean((parsedSummary as any)?.moodSummary?.entries || coverage?.moodCount)
      }
      if (section.key === 'symptoms') {
        return Boolean(symptomSummary?.entries || symptomSummary?.uniqueSymptoms || coverage?.symptomCount)
      }
      if (section.key === 'labs') {
        const labs = signals?.labs || {}
        return Boolean(coverage?.labCount || labs?.reports || labs?.trends || labs?.highlights)
      }
      if (section.key === 'lifestyle') {
        return hasBucketItems(displaySections?.lifestyle)
      }
      return false
    })
  }, [
    coverage?.exerciseCount,
    coverage?.labCount,
    coverage?.moodCount,
    coverage?.symptomCount,
    exerciseSummary?.daysActive,
    exerciseSummary?.sessions,
    hydrationSummary?.dailyTotals?.length,
    hydrationSummary?.daysWithLogs,
    hydrationSummary?.entries,
    medicationsList,
    nutritionSummary?.dailyTotals?.length,
    nutritionSummary?.daysWithLogs,
    nutritionSummary?.entriesWithNutrients,
    parsedSummary,
    displaySections,
    supplementsList,
    symptomSummary?.entries,
    symptomSummary?.uniqueSymptoms,
  ])

  useEffect(() => {
    if (!availableSections.some((section) => section.key === activeTab)) {
      setActiveTab(availableSections[0]?.key || 'overview')
    }
  }, [activeTab, availableSections])

  useEffect(() => {
    setOpenDetailBucket(null)
  }, [activeTab])

  const detailComparisons = useMemo(() => {
    const previous = previousParsedSummary as any
    if (!previous) return []
    const rows: Array<{ label: string; text: string }> = []
    const addChange = (label: string, currentRaw: unknown, previousRaw: unknown, unit: string, minChange = 1) => {
      const current = Number(currentRaw ?? 0)
      const prior = Number(previousRaw ?? 0)
      if (!Number.isFinite(current) || !Number.isFinite(prior) || current <= 0 || prior <= 0) return
      const diff = current - prior
      if (Math.abs(diff) < minChange) return
      const rounded = Math.round(Math.abs(diff) * 10) / 10
      rows.push({
        label,
        text: `${rounded.toLocaleString()}${unit ? ` ${unit}` : ''} ${diff > 0 ? 'higher' : 'lower'} than the previous report`,
      })
    }
    addChange('Calories', nutritionSummary?.dailyAverages?.calories, previous?.nutritionSummary?.dailyAverages?.calories, 'kcal/day', 50)
    addChange('Protein', nutritionSummary?.dailyAverages?.protein_g, previous?.nutritionSummary?.dailyAverages?.protein_g, 'g/day', 5)
    addChange('Water', hydrationSummary?.dailyAverageMl, previous?.hydrationSummary?.dailyAverageMl, 'ml/day', 150)
    addChange('Movement', exerciseSummary?.totalMinutes, previous?.exerciseSummary?.totalMinutes, 'min/week', 10)
    addChange('Mood', (parsedSummary as any)?.moodSummary?.averageMood, previous?.moodSummary?.averageMood, 'points', 0.3)
    return rows.slice(0, 5)
  }, [exerciseSummary?.totalMinutes, hydrationSummary?.dailyAverageMl, nutritionSummary?.dailyAverages?.calories, nutritionSummary?.dailyAverages?.protein_g, parsedSummary, previousParsedSummary])
  const journalSummary = (parsedSummary as any)?.journalSummary as
    | {
        entries?: number
        daysWithNotes?: number
        highlights?: Array<{ date?: string; time?: string; note?: string }>
      }
    | undefined
  const labTrends = (parsedSummary as any)?.labTrends as
    | Array<{
        name?: string
        latestValue?: number
        previousValue?: number
        unit?: string | null
        change?: number
        direction?: 'up' | 'down' | 'flat'
        latestDate?: string
        previousDate?: string
      }>
    | undefined
  const pdfHref = useMemo(() => {
    if (!report?.id) return null
    return `/insights/weekly-report/print?id=${encodeURIComponent(report.id)}`
  }, [report])

  const updateProgressStage = (percent: number) => {
    if (percent < 25) return 'Getting your data'
    if (percent < 55) return 'Finding patterns'
    if (percent < 80) return 'Writing your report'
    return 'Final checks'
  }

  const startProgress = () => {
    setProgressActive(true)
    setProgressPercent(10)
    setProgressStage('Getting your data')
    if (progressTimerRef.current) {
      window.clearInterval(progressTimerRef.current)
    }
    progressTimerRef.current = window.setInterval(() => {
      setProgressPercent((prev) => {
        const next = Math.min(prev + 4, 95)
        setProgressStage(updateProgressStage(next))
        return next
      })
    }, 900)
  }

  const stopProgress = (success: boolean) => {
    if (progressTimerRef.current) {
      window.clearInterval(progressTimerRef.current)
      progressTimerRef.current = null
    }
    if (success) {
      setProgressPercent(100)
      setProgressStage('Done')
      window.setTimeout(() => {
        setProgressActive(false)
      }, 1200)
    } else {
      setProgressActive(false)
      setProgressPercent(0)
    }
  }

  const runManualReport = async () => {
    if (manualStatus === 'running') return
    setManualStatus('running')
    setManualMessage('Creating your report now. This can take a minute.')
    startProgress()
    let navigated = false
    let success = false
    try {
      const res = await fetch('/api/reports/weekly/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ triggerSource: 'manual' }),
      })
      success = res.ok
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const raw = String(data?.error || data?.reason || data?.status || '').toLowerCase()
        const friendly =
          raw.includes('reports_disabled') || raw.includes('disabled')
            ? 'Turn on weekly reports first.'
            : raw.includes('unauthorized') || raw.includes('auth')
              ? 'Please sign in again and try.'
              : raw.includes('insufficient_credits')
                ? 'Weekly reports need a subscription or credits before creating a report.'
                : 'Could not start the report. Please try again in a moment.'
        setManualStatus('error')
        setManualMessage(friendly)
        return
      }
      if (data?.reportId) {
        navigated = true
        window.location.href = `/insights/weekly-report?id=${encodeURIComponent(data.reportId)}`
        return
      }
      router.refresh()
    } catch {
      setManualStatus('error')
      setManualMessage('Could not start the report. Please try again in a moment.')
      return
    } finally {
      stopProgress(success && !navigated)
      if (!navigated) {
        setManualStatus('idle')
      }
    }
  }

  useEffect(() => {
    if (!report?.id) return
    const storageKey = `helfi-weekly-report-viewed:${report.id}`
    try {
      if (window.sessionStorage?.getItem(storageKey)) return
      window.sessionStorage.setItem(storageKey, '1')
    } catch {
      // ignore
    }
    fetch('/api/reports/weekly/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportId: report.id, action: 'viewed' }),
    }).catch(() => {})
  }, [report?.id])

  useEffect(() => {
    return () => {
      if (progressTimerRef.current) {
        window.clearInterval(progressTimerRef.current)
        progressTimerRef.current = null
      }
    }
  }, [])

  if (!reportsEnabled) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-10">
          <h1 className="text-3xl font-bold text-gray-900">7-day health report</h1>
          <p className="text-sm text-gray-600 mt-2">
            Weekly reports are turned off for this account. Turn them on to get your weekly insights and PDF.
          </p>
          <div className="mt-4 flex flex-col gap-3">
            <Link
              href="/settings"
              className="inline-flex items-center rounded-lg bg-helfi-green px-4 py-2 text-sm font-medium text-white hover:bg-helfi-green/90"
            >
              Go to settings
            </Link>
            <Link
              href="/billing"
              className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Upgrade to enable reports
            </Link>
          </div>
          <Link
            href="/insights"
            className="inline-flex mt-6 items-center rounded-lg bg-helfi-green px-4 py-2 text-sm font-medium text-white hover:bg-helfi-green/90"
          >
            Back to Insights
          </Link>
        </div>
      </div>
    )
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-10">
          <h1 className="text-3xl font-bold text-gray-900">7-day health report</h1>
          <p className="text-sm text-gray-600 mt-2">
            Your weekly report will appear here once your first 7 days of data are complete.
          </p>
          {nextReportDueAt && (
            <p className="text-sm text-gray-500 mt-4">
              Next report due: {formatDateForLocale(nextReportDueAt)}
            </p>
          )}
          <a
            href="/api/export/pdf"
            target="_blank"
            rel="noreferrer"
            className="inline-flex mt-4 items-center rounded-lg border border-helfi-green px-4 py-2 text-sm font-medium text-helfi-green hover:bg-helfi-green/10"
          >
            Download PDF (current data)
          </a>
          {canManualReport && (
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={runManualReport}
                disabled={manualStatus === 'running'}
                className="inline-flex items-center rounded-lg bg-helfi-green px-4 py-2 text-sm font-medium text-white hover:bg-helfi-green/90 disabled:opacity-60"
              >
                {manualStatus === 'running' ? 'Creating report...' : 'Create report now'}
              </button>
              {progressActive && (
                <div className="w-full max-w-xs">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{progressStage}</span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full rounded-full bg-gray-200">
                    <div
                      className="h-2 rounded-full bg-emerald-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
          {manualMessage && (
            <p className="text-sm text-red-600 mt-3">{manualMessage}</p>
          )}
          <Link
            href="/insights"
            className="inline-flex mt-6 items-center rounded-lg bg-helfi-green px-4 py-2 text-sm font-medium text-white hover:bg-helfi-green/90"
          >
            Back to Insights
          </Link>
        </div>
      </div>
    )
  }

  if (report.status === 'LOCKED') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-10">
          <h1 className="text-3xl font-bold text-gray-900">7-day health report</h1>
          <p className="text-sm text-gray-600 mt-2">
            Your weekly report is ready, but it requires an active subscription or top-up credits.
          </p>
          <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <p className="text-sm text-blue-900">
              Upgrade to unlock your full 7-day report and keep receiving weekly updates.
            </p>
            <Link
              href="/billing"
              className="inline-flex mt-4 items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              View plans
            </Link>
          </div>
          <Link
            href="/insights"
            className="inline-flex mt-6 items-center rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            Back to Insights
          </Link>
        </div>
      </div>
    )
  }

  if (report.status === 'RUNNING') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-10">
          <h1 className="text-3xl font-bold text-gray-900">7-day health report</h1>
          <p className="text-sm text-gray-600 mt-2">
            Your report is being generated in the background. Check back in a few minutes.
          </p>
          <Link
            href="/insights"
            className="inline-flex mt-6 items-center rounded-lg bg-helfi-green px-4 py-2 text-sm font-medium text-white hover:bg-helfi-green/90"
          >
            Back to Insights
          </Link>
        </div>
      </div>
    )
  }

  if (report.status === 'FAILED') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-10">
          <h1 className="text-3xl font-bold text-gray-900">7-day health report</h1>
          <p className="text-sm text-gray-600 mt-2">
            We could not generate this report. Please try again later.
          </p>
          {canManualReport && (
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={runManualReport}
                disabled={manualStatus === 'running'}
                className="inline-flex items-center rounded-lg bg-helfi-green px-4 py-2 text-sm font-medium text-white hover:bg-helfi-green/90 disabled:opacity-60"
              >
                {manualStatus === 'running' ? 'Creating report...' : 'Create report now'}
              </button>
              {progressActive && (
                <div className="w-full max-w-xs">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{progressStage}</span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full rounded-full bg-gray-200">
                    <div
                      className="h-2 rounded-full bg-emerald-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
          {manualMessage && (
            <p className="text-sm text-red-600 mt-3">{manualMessage}</p>
          )}
          <Link
            href="/insights"
            className="inline-flex mt-6 items-center rounded-lg bg-helfi-green px-4 py-2 text-sm font-medium text-white hover:bg-helfi-green/90"
          >
            Back to Insights
          </Link>
        </div>
      </div>
    )
  }

  const hydrationEntries = hydrationSummary?.entries ?? 0
  const hydrationAverage = hydrationSummary?.dailyAverageMl ?? 0
  const summaryText = report.summary || payload?.summary || ''
  const summaryPoints = splitIntoLines(summaryText)
  const periodRangeLabel = formatDateRange(report.periodStart, report.periodEnd)
  const reportDays = listReportDays(report.periodStart, report.periodEnd)
  const reportPageClass = (key: ReportNavKey) => (activeReportNav === key ? 'block' : 'hidden md:block')
  const showReportPage = (key: ReportNavKey) => {
    setActiveReportNav(key)
    try {
      const url = new URL(window.location.href)
      url.searchParams.set('tab', key)
      window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
      window.sessionStorage.setItem('weekly-report-last-tab', key)
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[linear-gradient(180deg,#f8fafc_0%,#ffffff_34%,#eef8f4_100%)]">
      {/* Mobile app-style header */}
      <div className="md:hidden sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <button
            onClick={() => router.push('/insights')}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700"
          >
            <span aria-hidden="true">←</span>
            Back
          </button>
          <div className="text-sm font-semibold text-slate-900">7-day report</div>
          {pdfHref ? (
            <a
              href={pdfHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800"
            >
              PDF
            </a>
          ) : (
            <div className="w-[68px]" />
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-3 py-6 pb-28 sm:px-4 md:py-10">
        {manualMessage && (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {manualMessage}
          </div>
        )}

        {dataWarning && (
          <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {dataWarning}
          </div>
        )}

        <header>
              <div className="hidden items-center justify-between md:flex">
                <button
                  onClick={() => router.push('/insights')}
                  className="inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Back to Insights
                </button>
                {pdfHref && (
                  <a
                    href={pdfHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    Save as PDF
                  </a>
                )}
              </div>

              <div className="mt-2 md:mt-10">
                <p className="text-sm font-semibold text-emerald-700">{periodRangeLabel}</p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">7-day health report</h1>
                <MedicalNotice kind="report" />
              </div>
        </header>
        <div id="summary" className={reportPageClass('summary')}>
          <WeeklyPulse key={report.id} days={reportDays} summary={parsedSummary}
            entries={coverage?.totalEvents} activeDays={coverage?.daysActive} sections={displaySections} />
          {summaryPoints.length === 1 && (
            <p className="mt-6 rounded-2xl border border-emerald-100 bg-white p-5 leading-relaxed text-slate-800">
              {replaceIsoDates(summaryText)}
            </p>
          )}
        {summaryPoints.length > 1 && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Your weekly summary</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {summaryPoints.map((point, idx) => (
                <div key={`summary-point-${idx}`} className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                  {point}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6">
          <WeeklyDataExplorer
            periodStart={report.periodStart}
            periodEnd={report.periodEnd}
            coverage={coverage}
            summary={parsedSummary}
            sections={displaySections}
            talkToAiSummary={talkToAiSummary}
            chatHistoryUnavailable={chatHistoryUnavailable}
          />
        </div>
        </div>

        <div id="visuals" className={`mt-6 ${reportPageClass('visuals')}`}>
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-950">Charts</h2>
              <p className="mt-1 max-w-[21rem] text-sm leading-6 text-slate-600 sm:max-w-none">Open each chart section to compare this week and find what changed.</p>
            </div>
          <ChartReel key={report.id} days={reportDays} summary={parsedSummary} previous={previousParsedSummary}
            previousDates={formatDateRange(previousReport?.periodStart,previousReport?.periodEnd)}
            previousDays={listReportDays(previousReport?.periodStart,previousReport?.periodEnd)} coverage={coverage}/>
          {hydrationEntries > 0 && hydrationAverage>0 && (
            <div className="mt-4 inline-flex rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-900">
              Hydration: {formatMl(hydrationAverage)} average per recorded day
            </div>
          )}
          <div className="mt-4">
            <ReportVisuals
              periodStart={report.periodStart}
              periodEnd={report.periodEnd}
              coverage={coverage}
              nutritionSummary={nutritionSummary as any}
              hydrationSummary={hydrationSummary as any}
              dailyStats={dailyStats as any}
              symptomSummary={symptomSummary as any}
              exerciseSummary={exerciseSummary as any}
              medicalImageSummary={medicalImageSummary as any}
              journalSummary={journalSummary as any}
              previousSummary={
                previousParsedSummary
                  ? {
                      periodLabel: formatDateRange(previousReport?.periodStart, previousReport?.periodEnd),
                      nutritionSummary: previousParsedSummary?.nutritionSummary,
                      hydrationSummary: previousParsedSummary?.hydrationSummary,
                      dailyStats: previousParsedSummary?.dailyStats,
                    }
                  : null
              }
            />
          </div>
          </div>
        </div>

        <div id="insights" className={`mt-6 ${reportPageClass('insights')}`}>
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-950">Insights</h2>
              <p className="mt-1 text-sm text-slate-600">The main takeaways and coaching notes from this report.</p>
            </div>

        <Nutrition week={parsedSummary?.nutritionSummary} days={reportDays} key={report.id} advice={displaySections?.nutrition} />
        {keyInsights.length > 0 && (
          <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">Key insights this week</h2>
            <p className="text-sm text-gray-600 mt-2">
              These are the most important signals from your last 7 days.
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {keyInsights.map((insight, idx) => (
                <div key={`${insight.label}-${idx}`} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {insight.label}
                  </div>
                  <div className="mt-2 font-semibold text-gray-900">{replaceIsoDates(insight.name || 'Insight')}</div>
                  <div className="mt-1 space-y-1 text-sm text-gray-600">
                    {splitIntoLines(insight.reason || '').map((line, lineIdx) => (
                      <p key={`key-insight-${idx}-line-${lineIdx}`}>{line}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(talkToAiSummary || chatHistoryUnavailable) ? (
          <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/40 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-blue-900">Talk to Helfi activity</h2>
            {chatHistoryUnavailable ? (
              <p className="mt-2 text-sm text-blue-800">Saved chat history could not be checked right now.</p>
            ) : talkToAiSummary?.userMessageCount ? (
              <p className="text-sm text-blue-800 mt-2">
                {talkToAiSummary.userMessageCount} chat {talkToAiSummary.userMessageCount === 1 ? 'prompt' : 'prompts'}
                {talkToAiSummary.activeDays ? ` across ${talkToAiSummary.activeDays} days` : ''}
                {hasChatSourceBreakdown
                  ? ` (${generalChatPromptCount} General, ${foodChatPromptCount} Food)`
                  : ''}.
              </p>
            ) : (
              <p className="mt-2 text-sm text-blue-800">No saved chats this week.</p>
            )}
            {!chatHistoryUnavailable && talkToAiSummary?.userMessageCount ? (
              <div className="mt-3 flex flex-wrap gap-2">
              {(!hasChatSourceBreakdown || generalChatPromptCount > 0) && (
                <Link
                  href="/chat?history=1"
                  className="inline-flex items-center rounded-full border border-blue-200 bg-white px-4 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                >
                  Open General chat history
                </Link>
              )}
              {(!hasChatSourceBreakdown || foodChatPromptCount > 0) && (
                <Link
                  href="/chat?context=food&history=1"
                  className="inline-flex items-center rounded-full border border-blue-200 bg-white px-4 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                >
                  Open Food chat history
                </Link>
              )}
              </div>
            ) : null}
          </div>
        ) : null}

        {medicalImageSummary?.entries ? (
          <div className="mt-6 rounded-2xl border border-sky-100 bg-sky-50/40 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-sky-900">Health image notes</h2>
            <p className="text-sm text-sky-800 mt-2">
              {medicalImageSummary.entries} saved image note{medicalImageSummary.entries === 1 ? '' : 's'}
              {medicalImageSummary.daysWithScans ? ` across ${medicalImageSummary.daysWithScans} days` : ''}.
            </p>
            {Array.isArray(medicalImageSummary.highlights) && medicalImageSummary.highlights.length > 0 ? (
              <div className="mt-4 space-y-3">
                {medicalImageSummary.highlights.map((item, idx) => (
                  <div key={`medical-image-${idx}`} className="rounded-xl border border-sky-100 bg-white p-4">
                    <div className="text-xs font-semibold uppercase tracking-wide text-sky-700">
                      {[item.date, item.time].filter(Boolean).join(' • ') || 'Saved image note'}
                    </div>
                    <div className="mt-2 text-sm font-semibold text-slate-900">
                      {replaceIsoDates(item.summary || 'Saved health image note')}
                    </div>
                    {Array.isArray(item.possibleCauses) && item.possibleCauses.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.possibleCauses.map((cause, causeIdx) => (
                          <span
                            key={`${cause}-${causeIdx}`}
                            className="rounded-full border border-sky-100 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900"
                          >
                            {cause}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {Array.isArray(item.nextSteps) && item.nextSteps.length > 0 ? (
                      <div className="mt-3 space-y-1 text-sm text-slate-700">
                        {item.nextSteps.map((step, stepIdx) => (
                          <p key={`medical-step-${idx}-${stepIdx}`}>{step}</p>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {labTrends && labTrends.length > 0 && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Lab results movement</h2>
            <p className="text-sm text-slate-600 mt-2">
              Changes are shown without judging good or bad. Share with your clinician if needed.
            </p>
            <div className="mt-4 space-y-3">
              {labTrends.map((trend, idx) => (
                <div key={`lab-${idx}`} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="font-semibold text-slate-900">{trend.name || 'Lab value'}</div>
                  <div className="text-sm text-slate-700 mt-1">
                    {trend.previousValue ?? '-'} → {trend.latestValue ?? '-'}
                    {trend.unit ? ` ${trend.unit}` : ''} (
                    {trend.direction === 'up' ? 'up' : trend.direction === 'down' ? 'down' : 'flat'})
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(wins.length > 0 || gaps.length > 0) && (
          <div id="wins-gaps" className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-emerald-900">Areas improving</h3>
              <p className="text-xs text-emerald-700 mt-1">What moved in the right direction this week.</p>
              <div className="mt-4 space-y-3">
                {wins.length === 0 && (
                  <div className="text-sm text-emerald-700">Keep logging to highlight real wins here.</div>
                )}
                {wins.map((item: any, idx: number) => (
                  <div key={`win-${idx}`} className="rounded-xl border border-emerald-100 bg-white p-4">
                    <div className="font-semibold text-emerald-900">{replaceIsoDates(item.name || 'Win')}</div>
                    <div className="mt-1 space-y-1 text-sm text-emerald-800">
                      {splitIntoLines(item.reason || '').map((line, lineIdx) => (
                        <p key={`win-${idx}-line-${lineIdx}`}>{line}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-green-100 bg-green-50/40 p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-green-900">Areas to work on</h3>
              <p className="text-xs text-green-700 mt-1">The biggest gaps holding back the report.</p>
              <div className="mt-4 space-y-3">
                {gaps.length === 0 && (
                  <div className="text-sm text-green-700">No big gaps flagged this week.</div>
                )}
                {gaps.map((item: any, idx: number) => (
                  <div key={`gap-${idx}`} className="rounded-xl border border-green-100 bg-white p-4">
                    <div className="font-semibold text-green-900">{replaceIsoDates(item.name || 'Gap')}</div>
                    <div className="mt-1 space-y-1 text-sm text-green-800">
                      {splitIntoLines(item.reason || '').map((line, lineIdx) => (
                        <p key={`gap-${idx}-line-${lineIdx}`}>{line}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

          </div>
        </div>

        <div id="sections" className={`mt-6 ${reportPageClass('sections')}`}>
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-950">Details</h2>
              <p className="mt-1 text-sm text-slate-600">Deeper notes by health area.</p>
            </div>

            {detailComparisons.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {detailComparisons.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{item.label}</div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">{item.text}</div>
                  </div>
                ))}
              </div>
            ) : null}

        <div className="mt-5 flex flex-wrap gap-2">
          {availableSections.map((section) => (
            <button
              key={section.key}
              onClick={() => setActiveTab(section.key)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === section.key
                  ? 'bg-helfi-green text-white'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {section.label}
            </button>
          ))}
        </div>

        {activeTab === 'nutrition' && <Nutrition week={parsedSummary?.nutritionSummary} days={reportDays} key={report.id}/>}
        {activeTab === 'supplements' && Array.isArray(supplementsList) && supplementsList.length > 0 ? (
          <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-emerald-900">Your supplements</h2>
            <p className="mt-2 text-sm text-emerald-800">
              These entries reflect the list at the time of your report. Check changes with a pharmacist or prescriber.
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {supplementsList.map((s, idx) => (
                <div key={`${s?.name || 'supplement'}-${idx}`} className="rounded-xl border border-emerald-100 bg-white p-4">
                  <div className="font-semibold text-emerald-950">{replaceIsoDates(String(s?.name || 'Supplement'))}</div>
                  {(s?.dosage || s?.timing) ? (
                    <div className="mt-1 text-sm text-emerald-900/80">
                      {s?.dosage ? `Dose: ${s.dosage}` : 'Dose: -'}
                      {' • '}
                      {s?.timing ? `Timing: ${s.timing}` : 'Timing: -'}
                    </div>
                  ) : (
                    <div className="mt-1 text-sm text-emerald-900/80">Dose/timing not set</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === 'medications' && Array.isArray(medicationsList) && medicationsList.length > 0 ? (
          <div className="mt-6 rounded-2xl border border-sky-100 bg-sky-50/40 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-sky-900">Your medications</h2>
            <p className="mt-2 text-sm text-sky-800">
              These entries reflect the list at the time of your report. Check changes with a pharmacist or prescriber.
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {medicationsList.map((m, idx) => (
                <div key={`${m?.name || 'medication'}-${idx}`} className="rounded-xl border border-sky-100 bg-white p-4">
                  <div className="font-semibold text-sky-950">{replaceIsoDates(String(m?.name || 'Medication'))}</div>
                  {(m?.dosage || m?.timing) ? (
                    <div className="mt-1 text-sm text-sky-900/80">
                      {m?.dosage ? `Dose: ${m.dosage}` : 'Dose: -'}
                      {' • '}
                      {m?.timing ? `Timing: ${m.timing}` : 'Timing: -'}
                    </div>
                  ) : (
                    <div className="mt-1 text-sm text-sky-900/80">Dose/timing not set</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-6 space-y-3">
          <SectionBucketPanel
            title="What's working"
            bucket="working"
            items={displaySections?.[activeTab]?.working || []}
            open={openDetailBucket === 'working'}
            onToggle={() => setOpenDetailBucket((current) => (current === 'working' ? null : 'working'))}
          />
          <SectionBucketPanel
            title="Suggestions"
            bucket="suggested"
            items={displaySections?.[activeTab]?.suggested || []}
            open={openDetailBucket === 'suggested'}
            onToggle={() => setOpenDetailBucket((current) => (current === 'suggested' ? null : 'suggested'))}
          />
          <SectionBucketPanel
            title="Things to avoid"
            bucket="avoid"
            items={displaySections?.[activeTab]?.avoid || []}
            open={openDetailBucket === 'avoid'}
            onToggle={() => setOpenDetailBucket((current) => (current === 'avoid' ? null : 'avoid'))}
          />
        </div>

          </div>
        </div>

        {reports.length > 1 && (
          <div id="archive" className={`mt-10 ${reportPageClass('summary')}`}>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Previous reports</h3>
            <div className="grid gap-3 md:grid-cols-2">
              {reports.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-700"
                >
                  <Link
                    href={`/insights/weekly-report?id=${encodeURIComponent(item.id)}`}
                    className="block hover:text-helfi-green"
                  >
                    <div className="font-semibold">{formatDateRange(item.periodStart, item.periodEnd)}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Generated {formatDateForLocale(item.createdAt)}
                    </div>
                  </Link>
                  <div className="mt-3 flex items-center gap-3">
                    <a
                      href={`/insights/weekly-report/print?id=${encodeURIComponent(item.id)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center rounded-lg border border-helfi-green px-3 py-1.5 text-xs font-semibold text-helfi-green hover:bg-helfi-green/10"
                    >
                      Save as PDF
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile app-style bottom nav for the report */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white shadow-[0_-12px_32px_rgba(15,23,42,0.10)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 py-2">
          {REPORT_NAV_ITEMS.map((item) => {
            const isActive = activeReportNav === item.key
            return (
              <button
                key={item.key}
                onClick={() => {
                  showReportPage(item.key)
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-1 items-center justify-center px-2 py-3 text-xs font-semibold transition-colors focus-visible:outline-none ${
                  isActive ? 'text-helfi-green' : 'text-slate-700 hover:text-helfi-green'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
