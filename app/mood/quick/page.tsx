'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import PageHeader from '@/components/PageHeader'
import MoodPicker from '@/components/mood/MoodPicker'
import InfluenceChips from '@/components/mood/InfluenceChips'
import MoodTagChips from '@/components/mood/MoodTagChips'
import ExpandableContextRow from '@/components/mood/ExpandableContextRow'
import FivePointScale from '@/components/mood/FivePointScale'
import InsightsBottomNav from '@/app/insights/InsightsBottomNav'
import { ArrowTrendingUpIcon, BeakerIcon, BoltIcon, MoonIcon, SparklesIcon } from '@heroicons/react/24/outline'

type ContextResponse = {
  localDate: string
  meals: { todayCount: number; last: { name: string; meal: string | null; at: string } | null }
  supplements: { count: number }
  activity: { stepsToday: number | null; exerciseMinutesToday: number | null; exerciseCaloriesToday: number | null }
  sleep: { minutes: number | null; date: string | null }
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

export default function QuickMoodCheckInPage() {
  const [mood, setMood] = useState<number | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const [feelings, setFeelings] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const pendingIdRef = useRef<string | null>(
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('notificationId')?.trim() || null
      : null
  )

  const localDate = useMemo(() => localDateToday(), [])

  const [context, setContext] = useState<ContextResponse | null>(null)
  const [energyLevel, setEnergyLevel] = useState<number | null>(null)
  const [sleepQuality, setSleepQuality] = useState<number | null>(null)
  const [nutrition, setNutrition] = useState<number | null>(null)
  const [supplements, setSupplements] = useState<number | null>(null)
  const [physicalActivity, setPhysicalActivity] = useState<number | null>(null)

  useEffect(() => {
    if (!pendingIdRef.current) return
    try {
      sessionStorage.setItem('helfi:pending-notification-id', pendingIdRef.current)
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
            ...(feelings.length ? { feelings } : {}),
            ...(energyLevel == null ? {} : { energyLevel }),
            ...(sleepQuality == null ? {} : { sleepQuality }),
            ...(nutrition == null ? {} : { nutrition }),
            ...(supplements == null ? {} : { supplements }),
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
      setTimeout(() => window.location.assign('/dashboard'), 400)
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

  return (
    <div className="min-h-screen bg-[#F5F9F6] dark:bg-gray-900 pb-28">
      <PageHeader title="Quick Check‑In" backHref="/dashboard" />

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
        <button type="button" onClick={() => window.history.back()} className="min-h-11 w-full text-sm font-semibold text-[#267245] dark:text-green-300">
          Not now
        </button>

        <p className="mt-3 px-2 text-sm text-[#49655A] dark:text-gray-300">Just a mood is enough. All details are optional.</p>

      </main>
      <InsightsBottomNav />
    </div>
  )
}
