'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import PageHeader from '@/components/PageHeader'
import MoodFaceIcon from '@/components/mood/MoodFaceIcon'
import { useSession } from 'next-auth/react'
import MoodPicker from '@/components/mood/MoodPicker'
import IntensitySlider from '@/components/mood/IntensitySlider'
import InfluenceChips from '@/components/mood/InfluenceChips'
import ExpandableContextRow from '@/components/mood/ExpandableContextRow'
import FivePointScale from '@/components/mood/FivePointScale'
import MoodTabs from '@/components/mood/MoodTabs'
import MoodTagChips from '@/components/mood/MoodTagChips'
import InsightsBottomNav from '@/app/insights/InsightsBottomNav'
import { ArrowTrendingUpIcon, BeakerIcon, BoltIcon, MoonIcon, SparklesIcon } from '@heroicons/react/24/outline'

type ContextResponse = {
  localDate: string
  meals: { todayCount: number; last: { name: string; meal: string | null; at: string } | null }
  supplements: { count: number }
  medications: { count: number }
  activity: { stepsToday: number | null; exerciseMinutesToday: number | null; exerciseCaloriesToday: number | null }
  sleep: { minutes: number | null; date: string | null }
}

type SuggestedAction = {
  kind: 'breath' | 'walk' | 'hydrate' | 'journal'
  title: string
  detail: string
}

function localDateToday() {
  const d = new Date()
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function minutesToHours(minutes: number | null) {
  if (!minutes) return null
  const hrs = minutes / 60
  return `${hrs.toFixed(1)} h`
}

function chooseSuggestedAction(params: {
  mood: number | null
  intensityPercent: number
  tags: string[]
  feelings: string[]
}): SuggestedAction {
  const mood = params.mood ?? 4
  const all = [...params.tags, ...params.feelings].map((item) => String(item || '').toLowerCase())
  const hasStress = all.some((item) =>
    ['anxious', 'stress', 'stressed', 'overwhelmed', 'restless', 'irritable'].some((word) => item.includes(word))
  )
  const hasLowEnergy = all.some((item) =>
    ['tired', 'flat', 'low', 'meh'].some((word) => item.includes(word))
  )

  if (mood <= 3 || hasStress || params.intensityPercent >= 70) {
    return {
      kind: 'breath',
      title: 'Try a 60-second reset',
      detail: 'Take six slow breaths. In for 4 seconds, out for 6 seconds.',
    }
  }

  if (hasLowEnergy || mood <= 4) {
    return {
      kind: 'walk',
      title: 'Do a 5-minute walk',
      detail: 'If you like, take a short walk somewhere familiar.',
    }
  }

  if (mood >= 6) {
    return {
      kind: 'journal',
      title: 'Capture what worked today',
      detail: 'What made this moment special?',
    }
  }

  return {
    kind: 'hydrate',
    title: 'Drink a glass of water now',
    detail: 'Take a quiet moment for yourself.',
  }
}

function MoodWeek({ today }: { today: string }) {
  const [entries, setEntries] = useState<{ localDate: string; mood: number }[] | null>(null)
  const dates = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today + 'T12:00:00Z')
    date.setUTCDate(date.getUTCDate() - 6 + index)
    return date.toISOString().slice(0, 10)
  }), [today])

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/mood/entries?start=${dates[0]}&end=${today}`, { signal: controller.signal, cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        if (!controller.signal.aborted && Array.isArray(result?.entries)) setEntries(result.entries)
      }).catch(() => {})
    return () => controller.abort()
  }, [dates, today])

  if (!entries) return null
  return (
    <section className="mt-4 rounded-[22px] bg-white dark:bg-gray-800 px-3 py-4 text-[#142F25] dark:text-gray-100">
      <div className="flex items-center justify-between gap-2 px-2">
        <h3 className="font-semibold">Last 7 days</h3>
        <span className="text-sm">{entries.length} check-in{entries.length === 1 ? '' : 's'}</span>
      </div>
      <div className="mt-3 grid grid-cols-7">
        {dates.map(date => {
          const moods = entries.filter(entry => entry.localDate.slice(0, 10) === date)
          const average = moods.length ? moods.reduce((sum, entry) => sum + Number(entry.mood), 0) / moods.length : null
          return (
            <div key={date} className={`flex flex-col items-center gap-2 rounded-xl py-2 text-xs ${date === today ? 'bg-[#E8F5EB] text-[#267245]' : ''}`}>
              <span>{new Date(date + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' })}</span>
              {average ? <MoodFaceIcon level={Math.round(average)} size={24} /> : <span className="h-6 flex items-center">—</span>}
              <span className="sr-only">{average ? `Average mood ${average.toFixed(1)} of 7` : 'No entry'}</span>
              <strong>{Number(date.slice(-2))}</strong>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default function MoodCheckInPage() {
  const {data: session} = useSession()
  const [mood, setMood] = useState<number | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const [feelings, setFeelings] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [intensityPercent, setIntensityPercent] = useState<number>(35)
  const pendingIdRef = useRef<string | null>(
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('notificationId')?.trim() || null
      : null
  )

  const [context, setContext] = useState<ContextResponse | null>(null)
  const [energyLevel, setEnergyLevel] = useState<number | null>(null)
  const [sleepQuality, setSleepQuality] = useState<number | null>(null)
  const [nutrition, setNutrition] = useState<number | null>(null)
  const [supplements, setSupplements] = useState<number | null>(null)
  const [medicationEffect, setMedicationEffect] = useState<number | null>(null)
  const [physicalActivity, setPhysicalActivity] = useState<number | null>(null)

  const localDate = useMemo(() => localDateToday(), [])

  useEffect(() => {
    if (!pendingIdRef.current) return
    try {
      sessionStorage.setItem('helfi:pending-notification-id', pendingIdRef.current)
    } catch {}
  }, [])

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('moodActivitySelections')
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) return
      setTags((prev) => {
        const next = new Set<string>(prev || [])
        for (const t of parsed) {
          const s = String(t ?? '').trim()
          if (!s) continue
          next.add(s)
        }
        return Array.from(next).slice(0, 12)
      })
      sessionStorage.removeItem('moodActivitySelections')
    } catch {}
  }, [])

  useEffect(() => {
    let ignore = false
    const load = async () => {
      try {
        const res = await fetch(`/api/mood/context?localDate=${encodeURIComponent(localDate)}`, { cache: 'no-store' as any })
        if (!res.ok) return
        const j = (await res.json()) as ContextResponse
        if (!ignore) setContext(j)
      } catch {}
    }
    load()
    return () => { ignore = true }
  }, [localDate])

  const save = async () => {
    if (mood == null || saving || banner?.type === 'success') return
    setSaving(true)
    setBanner(null)
    const pendingId =
      pendingIdRef.current ||
      (typeof window !== 'undefined' ? sessionStorage.getItem('helfi:pending-notification-id') : null)
    try {
      const res = await fetch('/api/mood/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mood,
          tags,
          note,
          localDate: localDateToday(),
          notificationId: pendingId || undefined,
          context: {
            localHour: new Date().getHours(),
            intensityPercent,
            ...(feelings.length ? { feelings } : {}),
            ...(energyLevel == null ? {} : { energyLevel }),
            ...(sleepQuality == null ? {} : { sleepQuality }),
            ...(nutrition == null ? {} : { nutrition }),
            ...(supplements == null ? {} : { supplements }),
            ...(medicationEffect == null ? {} : { medicationEffect }),
            ...(physicalActivity == null ? {} : { physicalActivity }),
          },
        }),
      })
      if (!res.ok) throw new Error('save failed')
      if (pendingId) {
        try {
          sessionStorage.removeItem('helfi:pending-notification-id')
        } catch {}
        pendingIdRef.current = null
      }
      setBanner({ type: 'success', message: 'Saved.' })
      setMood(null)
      setTags([])
      setFeelings([])
      setNote('')
      setIntensityPercent(35)
      setEnergyLevel(null)
      setSleepQuality(null)
      setNutrition(null)
      setSupplements(null)
      setMedicationEffect(null)
      setPhysicalActivity(null)
      const action = chooseSuggestedAction({ mood, intensityPercent, tags, feelings })
      const nextUrl = `/mood/history?saved=1&action=${encodeURIComponent(action.kind)}`
      setTimeout(() => { window.location.assign(nextUrl) }, 300)
    } catch {
      setBanner({ type: 'error', message: 'Could not save. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  const sleepValue = context?.sleep?.minutes ? minutesToHours(context.sleep.minutes) : null
  const activityValue =
    context?.activity?.stepsToday != null ? `${context.activity.stepsToday.toLocaleString()} steps` :
    context?.activity?.exerciseMinutesToday != null ? `${context.activity.exerciseMinutesToday} min` :
    null
  const nutritionValue =
    context ? `${context.meals.todayCount} meal${context.meals.todayCount === 1 ? '' : 's'} logged` : null
  const supplementsValue = context ? (context.supplements.count > 0 ? 'Saved in Helfi' : 'None saved') : null
  const medicationsValue = context ? (context.medications?.count > 0 ? `${context.medications.count} tracked` : 'None tracked') : null
  const suggestedAction = useMemo(
    () => chooseSuggestedAction({ mood, intensityPercent, tags, feelings }),
    [mood, intensityPercent, tags, feelings]
  )

  return (
    <div className="min-h-screen bg-[#F5F9F6] dark:bg-gray-900 pb-28">
      <PageHeader title="Mood Diary" backHref="/more" />
      <MoodTabs />

      <main className="max-w-3xl mx-auto px-3 sm:px-4 pt-4">
        {banner && (
          <div role="status"
            className={[
              'mb-4 rounded-xl border px-4 py-3 text-sm',
              banner.type === 'success'
                ? 'bg-green-50 border-green-200 text-green-800'
                : 'bg-red-50 border-red-200 text-red-700',
            ].join(' ')}
          >
            {banner.message}
          </div>
        )}

        <MoodPicker value={mood} onChange={setMood} />
        <details className="mt-3 rounded-2xl bg-white dark:bg-gray-800 px-4 sm:px-6 divide-y divide-[#E4EDE7] dark:divide-gray-700">
          <summary className="cursor-pointer py-4 font-semibold text-[#267245] dark:text-green-300">
            {note || tags.length || feelings.length ? 'Review your details' : 'Add a note or details'}
          </summary>
          <div className="py-4">
            <div className="text-sm font-bold text-slate-800 dark:text-white">Note (optional)</div>
            <textarea
              aria-label="Mood note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              maxLength={600}
              placeholder="Write a quick note…"
              className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-4 focus:ring-helfi-green/10"
            />
            <div className="mt-1 text-xs text-slate-400 dark:text-gray-400">
              {note.length}/600
            </div>
          </div>

          <details className="py-4">
            <summary className="cursor-pointer font-semibold text-[#142F25] dark:text-white">
              How would you describe it? {feelings.length ? `(${feelings.length})` : ''}
            </summary>
            <div className="mt-4 space-y-4">
              <IntensitySlider value={intensityPercent} onChange={setIntensityPercent} />

              <MoodTagChips value={feelings} onChange={setFeelings} title="Choose any feelings" />
            </div>
          </details>
          <details className="py-4">
            <summary className="cursor-pointer font-semibold text-[#142F25] dark:text-white">
              What affected your mood? {tags.length ? `(${tags.length})` : ''}
            </summary>
            <div className="mt-4"><InfluenceChips value={tags} onChange={setTags} /></div>
          </details>
          <details className="py-4">
            <summary className="cursor-pointer font-semibold text-[#142F25] dark:text-white">
              Health details
            </summary>
              <div className="mt-4 space-y-3">
                <ExpandableContextRow
                  label="Energy"
                  value={energyLevel ? `Level ${energyLevel}/5` : 'Optional'}
                  icon={<BoltIcon className="w-5 h-5" aria-hidden="true" />}
                >
                  <FivePointScale label="Energy" value={energyLevel} onChange={setEnergyLevel} />
                </ExpandableContextRow>

                <ExpandableContextRow
                  label="Sleep"
                  value={sleepQuality ? `Level ${sleepQuality}/5` : (sleepValue ? `Recent: ${sleepValue}` : 'Optional')}
                  icon={<MoonIcon className="w-5 h-5" aria-hidden="true" />}
                >
                  <div className="mb-3 text-xs text-gray-500 dark:text-gray-400">
                    {sleepValue ? `Recent sleep: ${sleepValue}.` : 'If you connect a device, sleep can fill in automatically.'}
                  </div>
                  <FivePointScale label="Sleep quality" value={sleepQuality} onChange={setSleepQuality} />
                </ExpandableContextRow>

                <ExpandableContextRow
                  label="Nutrition"
                  value={nutrition ? `Level ${nutrition}/5` : (nutritionValue || 'Optional')}
                  icon={<SparklesIcon className="w-5 h-5" aria-hidden="true" />}
                >
                  {context?.meals?.last && (
                    <div className="mb-3 text-xs text-gray-500 dark:text-gray-400">
                      Last meal: {context.meals.last.name}
                    </div>
                  )}
                  <FivePointScale label="Nutrition quality" value={nutrition} onChange={setNutrition} />
                </ExpandableContextRow>

                <ExpandableContextRow
                  label="Supplements"
                  value={supplements ? `Level ${supplements}/5` : (supplementsValue || 'Optional')}
                  icon={<BeakerIcon className="w-5 h-5" aria-hidden="true" />}
                >
                  <FivePointScale label="Supplements impact" value={supplements} onChange={setSupplements} />
                </ExpandableContextRow>

                <ExpandableContextRow
                  label="Medication"
                  value={medicationEffect ? `Level ${medicationEffect}/5` : (medicationsValue || 'Optional')}
                  icon={<span className="material-symbols-outlined text-[20px]" aria-hidden="true">medication</span>}
                >
                  <div className="mb-3 text-xs text-gray-500 dark:text-gray-400">
                    {medicationsValue ? `Current: ${medicationsValue}.` : 'Add medication details in Health Setup to improve this signal.'}
                  </div>
                  <FivePointScale label="Medication impact" value={medicationEffect} onChange={setMedicationEffect} />
                </ExpandableContextRow>

                <ExpandableContextRow
                  label="Activity"
                  value={physicalActivity ? `Level ${physicalActivity}/5` : (activityValue || 'Optional')}
                  icon={<ArrowTrendingUpIcon className="w-5 h-5" aria-hidden="true" />}
                >
                  <div className="mb-3 text-xs text-gray-500 dark:text-gray-400">
                    {activityValue ? `Today: ${activityValue}.` : 'If you log activity, it can show up here automatically.'}
                  </div>
                  <FivePointScale label="Activity level" value={physicalActivity} onChange={setPhysicalActivity} />
                </ExpandableContextRow>

              </div>
          </details>
        </details>
        <button
          type="button"
          onClick={save}
          disabled={mood == null || saving || banner?.type === 'success'}
          className="mt-3 w-full min-h-[52px] rounded-2xl bg-[#267245] text-base font-semibold text-white hover:bg-[#1C5836] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving…' : 'Save mood'}
        </button>

        {session?.user?.id && <MoodWeek key={session.user.id} today={localDate} />}
        <p className="mt-3 px-2 text-sm text-[#49655A] dark:text-gray-300">Just a mood is enough. All details are optional.</p>
        {mood && (
          <aside className="mt-4 rounded-2xl bg-[#E8F5EB] px-5 py-4 text-[#142F25]">
            <h3 className="font-semibold">{suggestedAction.title}</h3>
            <p className="mt-1 text-sm">{suggestedAction.detail}</p>
          </aside>
        )}

      </main>
      <InsightsBottomNav />
    </div>
  )
}
