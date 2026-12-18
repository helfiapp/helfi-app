'use client'

import MedicalNotice from '@/components/MedicalNotice'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Cog6ToothIcon } from '@heroicons/react/24/outline'
import { usePathname, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useUserData } from '@/components/providers/UserDataProvider'
import MaterialSymbol from '@/components/MaterialSymbol'
import MobileMoreMenu from '@/components/MobileMoreMenu'
import RollerTimePicker from '@/components/food/RollerTimePicker'
import { computeHydrationGoal } from '@/lib/hydration-goal'

type WaterEntry = {
  id: string
  amount: number
  unit: string
  amountMl: number
  label?: string | null
  category?: string | null
  localDate: string
  createdAt: string
}

type WaterSnapshot = {
  entries: WaterEntry[]
  savedAt: number
}

type WaterSnapshotStore = Record<string, WaterSnapshot>

type GoalResponse = {
  targetMl: number
  recommendedMl: number
  source: 'auto' | 'custom'
  exerciseBonusMl?: number
  updatedAt?: string | null
}

const DRINK_TYPES = [
  { id: 'Water', icon: '/mobile-assets/MOBILE%20ICONS/WATER.png' },
  { id: 'Coffee', icon: '/mobile-assets/MOBILE%20ICONS/COFFEE.png' },
  { id: 'Tea', icon: '/mobile-assets/MOBILE%20ICONS/TEA.png' },
  { id: 'Juice', icon: '/mobile-assets/MOBILE%20ICONS/JUICE.png' },
  { id: 'Hot Chocolate', icon: '/mobile-assets/MOBILE%20ICONS/HOT%20CHOCOLATE.png' },
  { id: 'Soft Drink', icon: '/mobile-assets/MOBILE%20ICONS/SOFT%20DRINK.png' },
  { id: 'Alcohol', icon: '/mobile-assets/MOBILE%20ICONS/ALCOHOL.png' },
] as const

const QUICK_PRESETS = [
  { amount: 250, unit: 'ml' },
  { amount: 330, unit: 'ml' },
  { amount: 500, unit: 'ml' },
  { amount: 1, unit: 'l' },
] as const

const SUGAR_UNITS = ['g', 'tsp', 'tbsp'] as const
type SugarUnit = (typeof SUGAR_UNITS)[number]

const HONEY_TBSP_GRAMS = 21
const HONEY_TSP_GRAMS = 7
const HONEY_CAL_PER_GRAM = 64 / HONEY_TBSP_GRAMS
const HONEY_CARBS_PER_GRAM = 17.3 / HONEY_TBSP_GRAMS
const HONEY_SUGAR_PER_GRAM = 17.2 / HONEY_TBSP_GRAMS
const WATER_SNAPSHOT_KEY = 'foodDiary:waterSnapshot'

const sugarToGrams = (amount: number, unit: SugarUnit): number => {
  if (!Number.isFinite(amount) || amount <= 0) return 0
  if (unit === 'g') return amount
  if (unit === 'tbsp') return amount * 12
  return amount * 4
}

const honeyToGrams = (amount: number, unit: SugarUnit): number => {
  if (!Number.isFinite(amount) || amount <= 0) return 0
  if (unit === 'g') return amount
  if (unit === 'tbsp') return amount * HONEY_TBSP_GRAMS
  return amount * HONEY_TSP_GRAMS
}

const sweetenerToMacros = (grams: number, type: 'sugar' | 'honey') => {
  if (!Number.isFinite(grams) || grams <= 0) {
    return { calories: 0, carbs: 0, sugar: 0 }
  }
  if (type === 'honey') {
    const calories = Math.round(grams * HONEY_CAL_PER_GRAM * 10) / 10
    const carbs = Math.round(grams * HONEY_CARBS_PER_GRAM * 10) / 10
    const sugar = Math.round(grams * HONEY_SUGAR_PER_GRAM * 10) / 10
    return { calories, carbs, sugar }
  }
  const calories = Math.round(grams * 4 * 10) / 10
  const carbs = Math.round(grams * 10) / 10
  const sugar = carbs
  return { calories, carbs, sugar }
}

function todayLocalDate() {
  return formatLocalDate(new Date())
}

function formatLocalDate(value: Date) {
  const y = value.getFullYear()
  const m = String(value.getMonth() + 1).padStart(2, '0')
  const d = String(value.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function isValidDate(value: string | null | undefined) {
  if (!value) return false
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function formatNumber(value: number) {
  if (Number.isInteger(value)) return String(value)
  return value.toFixed(3).replace(/\.?0+$/, '')
}

function formatAmount(entry: WaterEntry) {
  const unit = entry.unit === 'l' ? 'L' : entry.unit
  return `${formatNumber(entry.amount)} ${unit}`
}

function sweetenedDrinkCaloriesFromLabel(label: string | null | undefined) {
  const text = String(label || '').toLowerCase()
  const match = text.match(/\b(sugar|honey)\b[^\d]*(\d+(?:\.\d+)?)\s*(g|tsp|tbsp)\b/i)
  if (!match) return null
  const type = match[1] === 'honey' ? 'honey' : 'sugar'
  const amount = Number(match[2])
  const unit = match[3] as SugarUnit
  if (!Number.isFinite(amount) || amount <= 0) return null
  const grams = type === 'honey' ? honeyToGrams(amount, unit) : sugarToGrams(amount, unit)
  const macros = sweetenerToMacros(grams, type)
  const calories = Math.round(macros.calories)
  return calories > 0 ? calories : null
}

function formatMl(ml: number | null | undefined) {
  const value = Number(ml ?? 0)
  if (!Number.isFinite(value) || value <= 0) return '0 ml'
  if (value >= 1000) {
    const liters = Math.round((value / 1000) * 100) / 100
    return `${formatNumber(liters)} L`
  }
  return `${Math.round(value)} ml`
}

function formatTime(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

function formatTimeInput(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

function buildCreatedAtIso(localDate: string, timeValue: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(localDate || ''))) return null
  if (!/^\d{2}:\d{2}$/.test(String(timeValue || ''))) return null
  const [year, month, day] = String(localDate).split('-').map((value) => parseInt(value, 10))
  const [hours, minutes] = String(timeValue).split(':').map((value) => parseInt(value, 10))
  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    !Number.isFinite(day) ||
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes)
  ) {
    return null
  }
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
  const local = new Date(year, month - 1, day, hours, minutes, 0, 0)
  if (Number.isNaN(local.getTime())) return null
  return local.toISOString()
}

function formatDateLabel(value: string) {
  const today = todayLocalDate()
  if (value === today) return 'Today'
  const d = new Date(`${value}T00:00:00`)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

function goalToInput(targetMl: number) {
  if (targetMl >= 1000) {
    return { amount: formatNumber(Math.round((targetMl / 1000) * 100) / 100), unit: 'l' as const }
  }
  return { amount: formatNumber(Math.round(targetMl)), unit: 'ml' as const }
}

function normalizeLabel(value: string | null | undefined) {
  const cleaned = String(value || '').trim()
  return cleaned || 'Water'
}

function readWaterSnapshot(dateKey: string): WaterSnapshot | null {
  if (typeof window === 'undefined') return null
  if (!isValidDate(dateKey)) return null
  try {
    const raw = sessionStorage.getItem(WATER_SNAPSHOT_KEY)
    const parsed = raw ? (JSON.parse(raw) as WaterSnapshotStore) : {}
    const snap = parsed?.[dateKey]
    if (!snap || !Array.isArray(snap.entries)) return null
    return {
      entries: snap.entries,
      savedAt: Number(snap.savedAt) || 0,
    }
  } catch {
    return null
  }
}

function writeWaterSnapshot(dateKey: string, entries: WaterEntry[]) {
  if (typeof window === 'undefined') return
  if (!isValidDate(dateKey)) return
  try {
    const raw = sessionStorage.getItem(WATER_SNAPSHOT_KEY)
    const parsed = raw ? (JSON.parse(raw) as WaterSnapshotStore) : {}
    const nextEntries = Array.isArray(entries)
      ? entries.filter((entry) => String(entry?.localDate || '') === dateKey)
      : []
    const savedAt = Date.now()
    const next: WaterSnapshotStore = {
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
      [dateKey]: {
        entries: nextEntries,
        savedAt,
      },
    }
    sessionStorage.setItem(WATER_SNAPSHOT_KEY, JSON.stringify(next))
    window.dispatchEvent(
      new CustomEvent('foodDiary:waterSnapshotUpdated', {
        detail: { date: dateKey, savedAt },
      }),
    )
  } catch {}
}

function resolveDrinkConfig(label: string) {
  const normalized = normalizeLabel(label)
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
  if (!normalized) return null
  const exact = DRINK_TYPES.find((drink) => drink.id.toLowerCase() === normalized)
  if (exact) return exact
  return DRINK_TYPES.find((drink) => normalized.includes(drink.id.toLowerCase())) || null
}

export default function WaterIntakePage() {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, status } = useSession()
  const { profileImage, userData, refreshData } = useUserData()

  const [selectedDate, setSelectedDate] = useState(todayLocalDate())
  const [entries, setEntries] = useState<WaterEntry[]>([])
  const [sourceCategory, setSourceCategory] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [editingTimeEntry, setEditingTimeEntry] = useState<WaterEntry | null>(null)
  const [editingTimeValue, setEditingTimeValue] = useState('')
  const [editingTimeSaving, setEditingTimeSaving] = useState(false)
  const [editingTimeError, setEditingTimeError] = useState<string | null>(null)
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [drinkDetail, setDrinkDetail] = useState<{ amount: number; unit: string } | null>(null)
  const [drinkSugarChoice, setDrinkSugarChoice] = useState<'free' | 'sugar' | 'honey' | null>(null)
  const [drinkSugarAmount, setDrinkSugarAmount] = useState('')
  const [drinkSugarUnit, setDrinkSugarUnit] = useState<SugarUnit>('tsp')
  const [drinkDetailError, setDrinkDetailError] = useState<string | null>(null)
  const [drinkDetailSaving, setDrinkDetailSaving] = useState(false)
  const [activeDrink, setActiveDrink] = useState<(typeof DRINK_TYPES)[number]['id']>('Water')
  const [lastPresetKey, setLastPresetKey] = useState<string | null>(null)

  const [goalLoading, setGoalLoading] = useState(false)
  const [goalTargetMl, setGoalTargetMl] = useState<number | null>(null)
  const [goalRecommendedMl, setGoalRecommendedMl] = useState<number | null>(null)
  const [goalSource, setGoalSource] = useState<'auto' | 'custom'>('auto')
  const [goalExerciseBonusMl, setGoalExerciseBonusMl] = useState<number>(0)
  const [showGoalEditor, setShowGoalEditor] = useState(false)
  const [goalAmountInput, setGoalAmountInput] = useState('')
  const [goalUnit, setGoalUnit] = useState<'ml' | 'l' | 'oz'>('ml')
  const [goalAutoClear, setGoalAutoClear] = useState(false)
  const [goalSaving, setGoalSaving] = useState(false)
  const [customAmountInput, setCustomAmountInput] = useState('')
  const [customUnit, setCustomUnit] = useState<'ml' | 'l' | 'oz'>('ml')
  const [showCustomUnitPicker, setShowCustomUnitPicker] = useState(false)

  const customUnitRef = useRef<HTMLDivElement | null>(null)
  const savingRef = useRef(false)
  const lastPresetRef = useRef<string | null>(null)
  const goalInputRef = useRef<HTMLInputElement | null>(null)
  // Guard rail: keep requestId gating so stale loads cannot overwrite the latest date (shows 0 ml on first open).
  // Restore by re-adding requestId ref + checks in loadEntries before setState and in finally.
  const entriesRequestIdRef = useRef(0)

  const userImage = (profileImage || session?.user?.image || '') as string
  const hasProfileImage = !!userImage

  const totalMl = useMemo(
    () => entries.reduce((sum, entry) => sum + (Number(entry.amountMl) || 0), 0),
    [entries]
  )
  const entryCount = entries.length
  const effectiveGoalMl = goalTargetMl ?? goalRecommendedMl ?? null
  const progressPercent = effectiveGoalMl ? Math.min(100, Math.round((totalMl / effectiveGoalMl) * 100)) : 0

  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const fromQuery = params.get('date')
    const category = params.get('category')
    if (isValidDate(fromQuery)) {
      setSelectedDate(String(fromQuery))
    }
    if (category) {
      setSourceCategory(String(category))
    }
  }, [])

  useEffect(() => {
    if (status !== 'authenticated') return
    refreshData().catch(() => {})
  }, [refreshData, status])

  const loadEntries = async (localDate: string) => {
    const requestId = ++entriesRequestIdRef.current
    const cached = readWaterSnapshot(localDate)
    if (cached && Array.isArray(cached.entries)) {
      setEntries(cached.entries)
    }
    setLoading(true)
    setBanner(null)
    try {
      const res = await fetch(`/api/water-log?localDate=${encodeURIComponent(localDate)}`, {
        cache: 'no-store' as any,
        credentials: 'include',
      })
      if (requestId !== entriesRequestIdRef.current) return
      if (res.status === 401) {
        setEntries([])
        return
      }
      if (!res.ok) throw new Error('load failed')
      const data = await res.json()
      const nextEntries = Array.isArray(data?.entries) ? data.entries : []
      setEntries(nextEntries)
      writeWaterSnapshot(localDate, nextEntries)
      setLoadError(false)
    } catch {
      if (requestId !== entriesRequestIdRef.current) return
      setEntries([])
      setLoadError(true)
    } finally {
      if (requestId === entriesRequestIdRef.current) setLoading(false)
    }
  }

  const loadGoal = async (localDate?: string) => {
    setGoalLoading(true)
    try {
      const qs = localDate ? `?date=${encodeURIComponent(localDate)}` : ''
      const res = await fetch(`/api/hydration-goal${qs}`, { cache: 'no-store' as any, credentials: 'include' })
      if (!res.ok) throw new Error('goal failed')
      const data = (await res.json()) as GoalResponse
      setGoalTargetMl(typeof data?.targetMl === 'number' ? data.targetMl : null)
      setGoalRecommendedMl(typeof data?.recommendedMl === 'number' ? data.recommendedMl : null)
      setGoalSource(data?.source === 'custom' ? 'custom' : 'auto')
      setGoalExerciseBonusMl(typeof data?.exerciseBonusMl === 'number' ? data.exerciseBonusMl : 0)
    } catch {
      // Keep any goal already loaded from cached user data.
    } finally {
      setGoalLoading(false)
    }
  }

  useEffect(() => {
    if (status !== 'authenticated') return
    loadEntries(selectedDate)
  }, [selectedDate, status])

  useEffect(() => {
    if (status !== 'authenticated') return
    loadGoal(selectedDate)
  }, [selectedDate, status])

  useEffect(() => {
    const hydrated = userData?.hydrationGoal
    if (!hydrated) return
    const target = Number(hydrated?.targetMl)
    const recommended = Number(hydrated?.recommendedMl ?? hydrated?.targetMl)
    if (!goalTargetMl && Number.isFinite(target)) {
      setGoalTargetMl(target)
    }
    if (!goalRecommendedMl && Number.isFinite(recommended)) {
      setGoalRecommendedMl(recommended)
    }
    if (hydrated?.source === 'custom') {
      setGoalSource('custom')
    }
  }, [userData, goalRecommendedMl, goalTargetMl])

  useEffect(() => {
    if (!userData) return
    if (goalTargetMl || goalRecommendedMl) return
    const weightKg = Number(userData.weight)
    const heightCm = Number(userData.height)
    const result = computeHydrationGoal({
      weightKg: Number.isFinite(weightKg) ? weightKg : null,
      heightCm: Number.isFinite(heightCm) ? heightCm : null,
      gender: userData.gender || null,
      bodyType: userData.bodyType || null,
      exerciseFrequency: userData.exerciseFrequency || '',
      exerciseTypes: Array.isArray(userData.exerciseTypes) ? userData.exerciseTypes : [],
      dietTypes: Array.isArray(userData.dietTypes) ? userData.dietTypes : [],
      diabetesType: userData.diabetesType || '',
      goalChoice: userData.goalChoice || '',
      goalIntensity: userData.goalIntensity || '',
      birthdate: userData.birthdate || userData?.profileInfo?.dateOfBirth || '',
    })
    setGoalTargetMl(result.targetMl)
    setGoalRecommendedMl(result.targetMl)
    setGoalSource('auto')
  }, [goalRecommendedMl, goalTargetMl, userData])

  useEffect(() => {
    if (!showCustomUnitPicker) return
    const handlePointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (customUnitRef.current && !customUnitRef.current.contains(target)) {
        setShowCustomUnitPicker(false)
      }
    }
    window.addEventListener('pointerdown', handlePointer)
    return () => window.removeEventListener('pointerdown', handlePointer)
  }, [showCustomUnitPicker])

  const addEntry = async (amount: number, unit: string, labelOverride?: string) => {
    savingRef.current = true
    setSaving(true)
    setBanner(null)
    try {
      const label = labelOverride || activeDrink
      const category =
        sourceCategory ||
        (() => {
          if (typeof window === 'undefined') return null
          const params = new URLSearchParams(window.location.search)
          return params.get('category')
        })()
      const res = await fetch('/api/water-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          amount,
          unit,
          label,
          category,
          localDate: selectedDate,
        }),
      })
      if (!res.ok) throw new Error('save failed')
      const data = await res.json()
      const entry = data?.entry as WaterEntry | undefined
      if (entry) {
        setEntries((prev) => {
          const next = [entry, ...prev].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          )
          writeWaterSnapshot(selectedDate, next)
          return next
        })
      } else {
        await loadEntries(selectedDate)
      }
      setBanner({ type: 'success', message: 'Water entry saved.' })
      return entry || null
    } catch {
      setBanner({ type: 'error', message: 'Could not save. Please try again.' })
      return null
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  const deleteEntry = async (id: string) => {
    setDeletingId(id)
    setBanner(null)
    try {
      const res = await fetch(`/api/water-log/${encodeURIComponent(id)}`, { method: 'DELETE', credentials: 'include' })
      if (!res.ok) throw new Error('delete failed')
      setEntries((prev) => {
        const next = prev.filter((entry) => entry.id !== id)
        writeWaterSnapshot(selectedDate, next)
        return next
      })
      setBanner({ type: 'success', message: 'Entry removed.' })
    } catch {
      setBanner({ type: 'error', message: 'Could not remove entry.' })
    } finally {
      setDeletingId(null)
    }
  }

  const openTimeEditor = (entry: WaterEntry) => {
    setEditingTimeEntry(entry)
    setEditingTimeValue(formatTimeInput(entry.createdAt))
    setEditingTimeError(null)
  }

  const closeTimeEditor = () => {
    if (editingTimeSaving) return
    setEditingTimeEntry(null)
    setEditingTimeValue('')
    setEditingTimeError(null)
  }

  const saveTimeEdit = async () => {
    if (!editingTimeEntry) return
    const createdAt = buildCreatedAtIso(editingTimeEntry.localDate || selectedDate, editingTimeValue)
    if (!createdAt) {
      setEditingTimeError('Please choose a valid time.')
      return
    }
    setEditingTimeSaving(true)
    setEditingTimeError(null)
    setBanner(null)
    try {
      const res = await fetch(`/api/water-log/${encodeURIComponent(editingTimeEntry.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          amount: editingTimeEntry.amount,
          unit: editingTimeEntry.unit,
          label: editingTimeEntry.label,
          category: editingTimeEntry.category,
          localDate: editingTimeEntry.localDate,
          createdAt,
        }),
      })
      if (!res.ok) throw new Error('time update failed')
      const data = await res.json()
      const updated = data?.entry as WaterEntry | undefined
      if (updated?.id) {
        setEntries((prev) => {
          const replaced = prev.map((entry) => (entry.id === updated.id ? updated : entry))
          const next = replaced
            .slice()
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          writeWaterSnapshot(selectedDate, next)
          return next
        })
      } else {
        await loadEntries(selectedDate)
      }
      setBanner({ type: 'success', message: 'Entry time updated.' })
      closeTimeEditor()
    } catch {
      setEditingTimeError('Could not update time. Please try again.')
    } finally {
      setEditingTimeSaving(false)
    }
  }

  const openDrinkDetail = (amount: number, unit: string) => {
    setDrinkDetail({ amount, unit })
    setDrinkSugarChoice(null)
    setDrinkSugarAmount('')
    setDrinkSugarUnit('tsp')
    setDrinkDetailError(null)
  }

  const resetDrinkDetail = () => {
    setDrinkDetail(null)
    setDrinkSugarChoice(null)
    setDrinkSugarAmount('')
    setDrinkDetailError(null)
  }

  const closeDrinkDetail = () => {
    if (drinkDetailSaving) return
    resetDrinkDetail()
  }

  const addDrinkFoodLog = async ({
    label,
    sweetenerType,
    sweetenerGrams = 0,
    displayAmount,
    displayUnit,
    drinkAmount,
    drinkUnit,
    waterLogId,
  }: {
    label: string
    sweetenerType?: 'sugar' | 'honey'
    sweetenerGrams?: number
    displayAmount?: number
    displayUnit?: SugarUnit
    drinkAmount: number
    drinkUnit: string
    waterLogId?: string | null
  }) => {
    const drinkAmountMl =
      drinkUnit === 'l' ? drinkAmount * 1000 : drinkUnit === 'oz' ? drinkAmount * 29.5735 : drinkAmount
    const safeSweetener = Number.isFinite(sweetenerGrams) && sweetenerGrams > 0 ? sweetenerGrams : 0
    const macros =
      safeSweetener > 0 && sweetenerType
        ? sweetenerToMacros(safeSweetener, sweetenerType)
        : { calories: 0, carbs: 0, sugar: 0 }
    const calories = macros.calories
    const carbs = macros.carbs
    const sugar = macros.sugar
    const description =
      safeSweetener > 0 && sweetenerType && displayAmount && displayUnit
        ? `${label} with ${sweetenerType} (${formatNumber(displayAmount)} ${displayUnit})`
        : label
    const item = {
      name: label,
      brand: null,
      serving_size: '1 serving',
      servings: 1,
      calories,
      protein_g: 0,
      carbs_g: carbs,
      fat_g: 0,
      fiber_g: 0,
      sugar_g: sugar,
      ...(safeSweetener > 0 ? { weightAmount: safeSweetener, weightUnit: 'g' } : {}),
    }
    const category =
      sourceCategory ||
      (() => {
        if (typeof window === 'undefined') return null
        const params = new URLSearchParams(window.location.search)
        return params.get('category')
      })()
    const sweetenerMeta =
      safeSweetener > 0 && sweetenerType && displayAmount && displayUnit
        ? {
            __sweetenerType: sweetenerType,
            __sweetenerAmount: displayAmount,
            __sweetenerUnit: displayUnit,
            __sweetenerGrams: safeSweetener,
            __sweetenerCalories: calories,
            __sweetenerCarbs: carbs,
            __sweetenerSugar: sugar,
          }
        : {}
    const nutrition = {
      calories,
      protein: 0,
      carbs,
      fat: 0,
      fiber: 0,
      sugar,
      __drinkType: activeDrink,
      __drinkAmount: drinkAmount,
      __drinkUnit: drinkUnit,
      __drinkAmountMl: Number.isFinite(drinkAmountMl) ? Math.round(drinkAmountMl * 10) / 10 : undefined,
      ...(waterLogId ? { __waterLogId: waterLogId } : {}),
      ...sweetenerMeta,
    }
    const res = await fetch('/api/food-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        description,
        nutrition,
        items: [item],
        localDate: selectedDate,
        meal: category,
        category,
        allowDuplicate: true,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error('food log failed')
    if (data?.deduped && data?.id) {
      await fetch('/api/food-log', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          id: data.id,
          description,
          nutrition,
          items: [item],
          localDate: selectedDate,
          meal: category,
          category,
        }),
      })
    }
  }

  const handleSugarFreeDrink = async () => {
    if (!drinkDetail) return
    setDrinkDetailSaving(true)
    setDrinkDetailError(null)
    try {
      const waterEntry = await addEntry(drinkDetail.amount, drinkDetail.unit, activeDrink)
      if (!waterEntry?.id) {
        setDrinkDetailError('Water intake could not be confirmed. Check the log before trying again.')
        return
      }
      await addDrinkFoodLog({
        label: activeDrink,
        drinkAmount: drinkDetail.amount,
        drinkUnit: drinkDetail.unit,
        waterLogId: waterEntry.id,
      })
      resetDrinkDetail()
    } catch {
      setDrinkDetailError('Water intake was saved. Check the Food Diary before adding this drink again.')
    } finally {
      setDrinkDetailSaving(false)
    }
  }

  const handleSweetenedDrink = async () => {
    if (!drinkDetail) return
    if (drinkSugarChoice !== 'sugar' && drinkSugarChoice !== 'honey') return
    const rawAmount = Number(drinkSugarAmount)
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      setDrinkDetailError('Enter a valid sweetener amount.')
      return
    }
    const sweetenerGrams =
      drinkSugarChoice === 'honey'
        ? honeyToGrams(rawAmount, drinkSugarUnit)
        : sugarToGrams(rawAmount, drinkSugarUnit)
    if (sweetenerGrams <= 0) {
      setDrinkDetailError('Enter a valid sweetener amount.')
      return
    }
    setDrinkDetailSaving(true)
    setDrinkDetailError(null)
    try {
      const sweetenerLabel = `${activeDrink} (${drinkSugarChoice} ${formatNumber(rawAmount)} ${drinkSugarUnit})`
      const waterEntry = await addEntry(drinkDetail.amount, drinkDetail.unit, sweetenerLabel)
      if (!waterEntry?.id) {
        setDrinkDetailError('Water intake could not be confirmed. Check the log before trying again.')
        return
      }
      await addDrinkFoodLog({
        label: activeDrink,
        sweetenerType: drinkSugarChoice,
        sweetenerGrams,
        displayAmount: rawAmount,
        displayUnit: drinkSugarUnit,
        drinkAmount: drinkDetail.amount,
        drinkUnit: drinkDetail.unit,
        waterLogId: waterEntry?.id,
      })
      resetDrinkDetail()
    } catch {
      setDrinkDetailError('Water intake was saved. Check the Food Diary before adding this drink again.')
    } finally {
      setDrinkDetailSaving(false)
    }
  }

  const navigateDrinkNutrition = async (mode: 'barcode' | 'favorites' | 'photo' | 'search') => {
    if (!drinkDetail) return
    setDrinkDetailSaving(true)
    setDrinkDetailError(null)
    try {
      const navigationLabel = (() => {
        if (drinkSugarChoice === 'sugar' || drinkSugarChoice === 'honey') {
          const rawAmount = Number(drinkSugarAmount)
          if (Number.isFinite(rawAmount) && rawAmount > 0) {
            return `${activeDrink} with ${drinkSugarChoice} (${formatNumber(rawAmount)} ${drinkSugarUnit})`
          }
          return `${activeDrink} with ${drinkSugarChoice}`
        }
        return activeDrink
      })()
      const waterEntry = await addEntry(drinkDetail.amount, drinkDetail.unit, navigationLabel)
      if (!waterEntry?.id) {
        setDrinkDetailError('Water intake could not be confirmed. Check the log before trying again.')
        return
      }
      const category = sourceCategory || 'uncategorized'
      const amountParam = String(drinkDetail.amount)
      const unitParam = String(drinkDetail.unit || '')
      const drinkTypeParam = activeDrink
      const waterLogIdParam = waterEntry?.id ? String(waterEntry.id) : ''
      const drinkSweetenerParam = drinkSugarChoice === 'free' || drinkSugarChoice === 'sugar' || drinkSugarChoice === 'honey'
        ? drinkSugarChoice
        : ''
      let drinkSweetenerAmountParam = ''
      let drinkSweetenerUnitParam = ''
      let drinkSweetenerGramsParam = ''
      if (drinkSugarChoice === 'sugar' || drinkSugarChoice === 'honey') {
        const rawAmount = Number(drinkSugarAmount)
        if (Number.isFinite(rawAmount) && rawAmount > 0) {
          const grams =
            drinkSugarChoice === 'honey'
              ? honeyToGrams(rawAmount, drinkSugarUnit)
              : sugarToGrams(rawAmount, drinkSugarUnit)
          if (Number.isFinite(grams) && grams > 0) {
            drinkSweetenerAmountParam = String(rawAmount)
            drinkSweetenerUnitParam = drinkSugarUnit
            drinkSweetenerGramsParam = String(Math.round(grams * 1000) / 1000)
          }
        }
      }
      resetDrinkDetail()
      if (mode === 'photo') {
        const qs = new URLSearchParams({
          date: selectedDate,
          category,
          drinkAmount: amountParam,
          drinkUnit: unitParam,
          drinkType: drinkTypeParam,
          ...(drinkSweetenerParam ? { drinkSweetener: drinkSweetenerParam } : {}),
          ...(drinkSweetenerAmountParam ? { drinkSweetenerAmount: drinkSweetenerAmountParam } : {}),
          ...(drinkSweetenerUnitParam ? { drinkSweetenerUnit: drinkSweetenerUnitParam } : {}),
          ...(drinkSweetenerGramsParam ? { drinkSweetenerGrams: drinkSweetenerGramsParam } : {}),
          ...(waterLogIdParam ? { waterLogId: waterLogIdParam } : {}),
        })
        router.push(`/food/analysis?${qs.toString()}`)
        return
      }
      if (mode === 'search') {
        const qs = new URLSearchParams({
          date: selectedDate,
          category,
          q: activeDrink.toLowerCase(),
          drinkAmount: amountParam,
          drinkUnit: unitParam,
          drinkType: drinkTypeParam,
          ...(drinkSweetenerParam ? { drinkSweetener: drinkSweetenerParam } : {}),
          ...(drinkSweetenerAmountParam ? { drinkSweetenerAmount: drinkSweetenerAmountParam } : {}),
          ...(drinkSweetenerUnitParam ? { drinkSweetenerUnit: drinkSweetenerUnitParam } : {}),
          ...(drinkSweetenerGramsParam ? { drinkSweetenerGrams: drinkSweetenerGramsParam } : {}),
          ...(waterLogIdParam ? { waterLogId: waterLogIdParam } : {}),
        })
        router.push(`/food/add-ingredient?${qs.toString()}`)
        return
      }
      const qs = new URLSearchParams({
        open: mode,
        date: selectedDate,
        category,
        drinkAmount: amountParam,
        drinkUnit: unitParam,
        drinkType: drinkTypeParam,
        ...(drinkSweetenerParam ? { drinkSweetener: drinkSweetenerParam } : {}),
        ...(drinkSweetenerAmountParam ? { drinkSweetenerAmount: drinkSweetenerAmountParam } : {}),
        ...(drinkSweetenerUnitParam ? { drinkSweetenerUnit: drinkSweetenerUnitParam } : {}),
        ...(drinkSweetenerGramsParam ? { drinkSweetenerGrams: drinkSweetenerGramsParam } : {}),
        ...(waterLogIdParam ? { waterLogId: waterLogIdParam } : {}),
      })
      router.push(`/food?${qs.toString()}`)
    } catch {
      setDrinkDetailError('Water intake was saved. Check the Food Diary before adding this drink again.')
    } finally {
      setDrinkDetailSaving(false)
    }
  }

  const handleQuickAdd = (amount: number, unit: string) => {
    const presetKey = `${amount}-${unit}`
    lastPresetRef.current = presetKey
    setLastPresetKey(presetKey)
    if (activeDrink === 'Water') {
      addEntry(amount, unit)
      return
    }
    openDrinkDetail(amount, unit)
  }

  const handleCustomAdd = () => {
    if (savingRef.current) return
    const precision = customUnit === 'l' ? 1000 : 100
    const amount = Math.round(Number(customAmountInput) * precision) / precision
    if (!Number.isFinite(amount) || amount <= 0) {
      if (lastPresetRef.current) {
        setBanner(null)
        return
      }
      setBanner({ type: 'error', message: 'Enter a valid amount first.' })
      return
    }
    lastPresetRef.current = null
    if (activeDrink === 'Water') {
      addEntry(amount, customUnit)
      setCustomAmountInput('')
      return
    }
    openDrinkDetail(amount, customUnit)
    setCustomAmountInput('')
  }

  const shiftDate = (delta: number) => {
    const parts = String(selectedDate).split('-').map(Number)
    const [yy, mm, dd] = parts
    const base = Number.isFinite(yy) && Number.isFinite(mm) && Number.isFinite(dd)
      ? new Date(yy, mm - 1, dd)
      : new Date()
    base.setDate(base.getDate() + delta)
    setSelectedDate(formatLocalDate(base))
  }

  const openGoalEditor = () => {
    if (effectiveGoalMl) {
      const next = goalToInput(effectiveGoalMl)
      setGoalAmountInput(next.amount)
      setGoalUnit(next.unit)
    }
    setGoalAutoClear(true)
    setShowGoalEditor(true)
  }

  const saveGoal = async () => {
    const amount = Number(goalAmountInput)
    if (!Number.isFinite(amount) || amount <= 0) {
      setBanner({ type: 'error', message: 'Enter a valid goal amount.' })
      return
    }
    setGoalSaving(true)
    try {
      const res = await fetch('/api/hydration-goal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, unit: goalUnit }),
      })
      if (!res.ok) throw new Error('goal save failed')
      await loadGoal(selectedDate)
      setShowGoalEditor(false)
    } catch {
      setBanner({ type: 'error', message: 'Could not update goal.' })
    } finally {
      setGoalSaving(false)
    }
  }

  const resetGoal = async () => {
    setGoalSaving(true)
    try {
      const res = await fetch('/api/hydration-goal', { method: 'DELETE' })
      if (!res.ok) throw new Error('goal reset failed')
      await loadGoal(selectedDate)
      setShowGoalEditor(false)
    } catch {
      setBanner({ type: 'error', message: 'Could not reset goal.' })
    } finally {
      setGoalSaving(false)
    }
  }

  const handleBack = () => {
    const params = new URLSearchParams()
    if (isValidDate(selectedDate)) {
      params.set('date', selectedDate)
    }
    if (sourceCategory) {
      params.set('category', sourceCategory)
    }
    params.set('refresh', '1')
    params.set('refreshAt', String(Date.now()))
    const target = params.toString()
    router.push(target ? `/food?${target}` : '/food')
  }

  return (
    <div className="min-h-[100dvh] bg-[#f6f7f6] dark:bg-[#151d15] overflow-x-hidden">
      <div className="max-w-md lg:max-w-6xl w-full mx-auto min-h-[100dvh] flex flex-col shadow-xl lg:shadow-none bg-[#f6f7f6] dark:bg-[#151d15] lg:bg-transparent overflow-x-hidden">
        <div className="flex items-center p-4 pb-2 lg:px-8 lg:pt-6 lg:pb-4 justify-between sticky top-0 z-10 bg-[#f6f7f6] dark:bg-[#151d15]">
          <button
            type="button"
            onClick={handleBack}
            className="text-[#111711] dark:text-white flex size-12 shrink-0 items-center"
            aria-label="Go back"
          >
            <MaterialSymbol name="arrow_back_ios" className="text-2xl" />
          </button>
          <h2 className="text-[#111711] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em] flex-1 text-center">
            Water Intake
          </h2>
          <div className="size-12 flex items-center justify-end">
            <div className="w-8 h-8 rounded-full bg-[#62b763]/20 flex items-center justify-center overflow-hidden border border-[#62b763]/30">
              {hasProfileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="User profile avatar" src={userImage} className="w-full h-full object-cover" />
              ) : (
                <MaterialSymbol name="person" className="text-[#62b763]" />
              )}
            </div>
          </div>
        </div>

        {banner && (
          <div className="px-4">
            <div
              className={[
                'mb-2 rounded-xl border px-4 py-3 text-sm',
                banner.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700',
              ].join(' ')}
            >
              {banner.message}
            </div>
          </div>
        )}

        <div className="flex px-4 py-3 lg:px-8 lg:pt-0 lg:pb-6">
          <div className="flex h-10 flex-1 items-center justify-center rounded-lg bg-gray-200 dark:bg-gray-800 p-1">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              className="flex h-full grow items-center justify-center overflow-hidden rounded-lg px-2 text-gray-500 text-sm font-medium leading-normal hover:text-[#111711] dark:hover:text-white"
            >
              Previous
            </button>
            <label className="relative flex h-full grow cursor-pointer items-center justify-center overflow-hidden rounded-lg px-2 text-sm font-medium leading-normal bg-white dark:bg-gray-700 shadow-[0_0_4px_rgba(0,0,0,0.1)] text-[#111711] dark:text-white">
              <span className="truncate">{formatDateLabel(selectedDate)}</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer"
                aria-label="Select date"
              />
            </label>
            <button
              type="button"
              onClick={() => shiftDate(1)}
              className="flex h-full grow items-center justify-center overflow-hidden rounded-lg px-2 text-gray-500 text-sm font-medium leading-normal hover:text-[#111711] dark:hover:text-white"
            >
              Next
            </button>
          </div>
        </div>

        <div className="px-4 lg:px-10">
          <div className="lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-8 lg:items-start">
            <div className="space-y-6">
              <div className="pt-4 lg:pt-2">
                <div className="flex flex-col items-stretch justify-start rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.05)] bg-white dark:bg-gray-900 overflow-hidden border border-gray-100 dark:border-gray-800">
                  <div className="flex w-full flex-col items-stretch justify-center gap-1 py-4 px-4">
                    <p className="text-gray-500 dark:text-gray-400 text-sm font-normal leading-normal">Daily Hydration Summary</p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-[#111711] dark:text-white text-4xl font-bold leading-tight tracking-[-0.015em]">
                        {formatMl(totalMl)}
                      </p>
                      <p className="text-gray-400 text-lg font-medium">
                        {effectiveGoalMl ? `/ ${formatMl(effectiveGoalMl)}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 mt-4">
                      <div className="flex gap-6 justify-between items-center">
                        <p className="text-[#111711] dark:text-white text-sm font-medium leading-normal">
                          {effectiveGoalMl ? `${progressPercent}% of daily goal` : 'Set a daily goal'}
                        </p>
                        <button
                          type="button"
                          onClick={openGoalEditor}
                          className="text-[#62b763] text-sm font-semibold hover:underline"
                        >
                          Edit Goal
                        </button>
                      </div>
                      <div className="rounded-full bg-gray-200 dark:bg-gray-800 h-2.5 overflow-hidden">
                        <div className="h-full rounded-full bg-[#62b763]" style={{ width: `${progressPercent}%` }}></div>
                      </div>
                    </div>
                    {goalExerciseBonusMl > 0 && goalSource === 'auto' && (
                      <p className="text-xs text-gray-500">Activity bonus: +{formatMl(goalExerciseBonusMl)} today</p>
                    )}
                    <p className="text-gray-500 dark:text-gray-400 text-xs mt-3">
                      {entryCount} {entryCount === 1 ? 'entry' : 'entries'} logged today
                      {goalLoading ? ' - loading goal' : ''}
                    </p>
                    <MedicalNotice kind="hydration" />
                    {goalSource === 'custom' && (
                      <p className="text-xs text-[#62b763] mt-1">Custom goal active</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <h3 className="text-[#111711] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em] pb-3">
                  Quick Add
                </h3>
                <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide lg:flex-wrap lg:overflow-visible">
                  {DRINK_TYPES.map((drink) => (
                    <button
                      key={drink.id}
                      type="button"
                      aria-pressed={activeDrink === drink.id}
                      onClick={() => setActiveDrink(drink.id)}
                      className={`flex items-center gap-2.5 min-h-[46px] px-[15px] py-[9px] rounded-full border text-sm font-semibold whitespace-nowrap ${
                        activeDrink === drink.id
                          ? 'border-[#CBE6D1] bg-[#E8F5EB] text-[#267245]'
                          : 'border-transparent bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <img alt="" width={22} height={22} src={drink.icon} className="shrink-0" />
                      {drink.id}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-4 gap-3">
                  {QUICK_PRESETS.map((preset) => {
                    const key = `${preset.amount}-${preset.unit}`
                    const isActive = lastPresetKey === key
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleQuickAdd(preset.amount, preset.unit)}
                        disabled={saving}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border ${
                          isActive
                            ? 'border-[#62b763] bg-[#62b763]/5'
                            : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-[#62b763]/50'
                        }`}
                      >
                        <span
                          className={`text-sm font-bold ${isActive ? 'text-[#62b763]' : 'text-[#111711] dark:text-white'}`}
                        >
                          {formatNumber(preset.amount)}
                        </span>
                        <span className={`text-[10px] ${isActive ? 'text-[#62b763]' : 'text-gray-500'}`}>
                          {preset.unit === 'l' ? 'L' : preset.unit}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="pt-4">
                <h3 className="text-[#111711] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em] pb-3">
                  Custom Entry
                </h3>
                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <input
                      className="w-full h-12 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg pl-4 pr-24 text-base focus:ring-[#62b763] focus:border-[#62b763] dark:text-white"
                      placeholder="0"
                      type="number"
                      inputMode="decimal"
                      enterKeyHint="done"
                      min="0"
                      step="0.1"
                      value={customAmountInput}
                      onChange={(e) => {
                        lastPresetRef.current = null
                        setCustomAmountInput(e.target.value)
                      }}
                      onFocus={(e) => {
                        lastPresetRef.current = null
                        setCustomAmountInput('')
                        e.currentTarget.select()
                      }}
                    />
                    <div ref={customUnitRef} className="absolute right-8 top-2">
                      <button
                        type="button"
                        onClick={() => setShowCustomUnitPicker((prev) => !prev)}
                        className="h-8 px-2 rounded-md text-xs text-gray-500 hover:text-gray-700 focus:outline-none"
                        aria-expanded={showCustomUnitPicker}
                        aria-haspopup="listbox"
                      >
                        {customUnit === 'ml' ? 'ml' : customUnit === 'l' ? 'L' : 'oz'}
                      </button>
                      {showCustomUnitPicker && (
                        <div className="absolute right-0 mt-1 w-16 rounded-md border border-gray-200 bg-white shadow-lg text-xs text-gray-600 z-10">
                          {(['ml', 'l', 'oz'] as const).map((unit) => (
                            <button
                              key={unit}
                              type="button"
                              onClick={() => {
                                setCustomUnit(unit)
                                setShowCustomUnitPicker(false)
                              }}
                              className="block w-full px-2 py-1 text-left hover:bg-gray-50"
                            >
                              {unit === 'l' ? 'L' : unit}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCustomAdd}
                    disabled={saving}
                    className="h-12 px-6 bg-[#62b763] text-white font-bold rounded-lg text-sm flex items-center justify-center disabled:opacity-60"
                  >
                    Add Entry
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-4 pb-10 lg:pt-2">
              <div className="flex justify-between items-end pb-3">
                <h3 className="text-[#111711] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
                  Recent Logs
                </h3>
                <span className="text-xs text-gray-500 font-medium">History</span>
              </div>
              <div className="space-y-3">
                {loading && (
                  <div className="p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 text-sm text-gray-500">
                    Loading entries...
                  </div>
                )}
                {!loading && loadError && (
                  <button
                    type="button"
                    onClick={() => loadEntries(selectedDate)}
                    className="w-full p-4 bg-white dark:bg-gray-900 rounded-xl border border-red-100 dark:border-red-900 text-sm text-red-600 text-left"
                  >
                    Could not load water entries. Tap to retry.
                  </button>
                )}
                {!loading && entries.length === 0 && (
                  <div className="p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 text-sm text-gray-500">
                    No water entries yet. Add your first drink above.
                  </div>
                )}
                {!loading &&
                  entries.map((entry) => {
                    const label = normalizeLabel(entry.label)
                    const drinkConfig = resolveDrinkConfig(label)
                    const sweetenerCalories = sweetenedDrinkCaloriesFromLabel(label)
                    const amountLabel = formatAmount(entry)
                    const icon = drinkConfig?.icon || '/mobile-assets/MOBILE%20ICONS/WATER.png'
                    const accent =
                      (drinkConfig?.id || '').toLowerCase() === 'coffee'
                        ? 'bg-orange-50 text-orange-500 dark:bg-orange-900/20'
                        : 'bg-blue-50 text-blue-500 dark:bg-blue-900/20'
                    return (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${accent}`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={icon} alt={`${label} icon`} className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#111711] dark:text-white">{label}</p>
                            <p className="text-xs text-gray-500">{formatTime(entry.createdAt)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <p className="whitespace-nowrap text-right text-sm font-bold text-[#111711] dark:text-white">
                            {sweetenerCalories ? `${sweetenerCalories} kcal • ${amountLabel}` : amountLabel}
                          </p>
                          <button
                            type="button"
                            onClick={() => openTimeEditor(entry)}
                            className="text-gray-300 hover:text-[#62b763]"
                            aria-label="Edit entry time"
                          >
                            <MaterialSymbol name="edit" className="text-xl" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEntry(entry.id)}
                            disabled={deletingId === entry.id}
                            className="text-gray-300 hover:text-red-500 disabled:opacity-60"
                            aria-label="Delete entry"
                          >
                            <MaterialSymbol name="delete" className="text-xl" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
              </div>
            </div>
          </div>
        </div>

        <div className="h-20 bg-[#f6f7f6] dark:bg-[#151d15]"></div>
      </div>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-2 z-40">
        <div className="flex items-center justify-around">
          <Link href="/dashboard" className="pressable ripple flex flex-col items-center py-2 px-1 min-w-0 flex-1" onClick={() => { try { const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')?.matches; const pref = localStorage.getItem('hapticsEnabled'); const enabled = pref === null ? true : pref === 'true'; if (enabled && !reduced && 'vibrate' in navigator) navigator.vibrate(10) } catch {} }}>
            <div className={`icon ${pathname === '/dashboard' ? 'text-helfi-green' : 'text-gray-400'}`}>
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>
              </svg>
            </div>
            <span className={`label text-xs mt-1 truncate ${pathname === '/dashboard' ? 'text-helfi-green font-bold' : 'text-gray-400 font-medium'}`}>Dashboard</span>
          </Link>

          <Link href="/insights" className="pressable ripple flex flex-col items-center py-2 px-1 min-w-0 flex-1" onClick={() => { try { const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')?.matches; const pref = localStorage.getItem('hapticsEnabled'); const enabled = pref === null ? true : pref === 'true'; if (enabled && !reduced && 'vibrate' in navigator) navigator.vibrate(10) } catch {} }}>
            <div className={`icon ${pathname === '/insights' ? 'text-helfi-green' : 'text-gray-400'}`}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <span className={`label text-xs mt-1 truncate ${pathname === '/insights' ? 'text-helfi-green font-bold' : 'text-gray-400 font-medium'}`}>Insights</span>
          </Link>

          <Link href="/food" className="pressable ripple flex flex-col items-center py-2 px-1 min-w-0 flex-1" onClick={() => { try { const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')?.matches; const pref = localStorage.getItem('hapticsEnabled'); const enabled = pref === null ? true : pref === 'true'; if (enabled && !reduced && 'vibrate' in navigator) navigator.vibrate(10) } catch {} }}>
            <div className={`icon ${pathname.startsWith('/food') ? 'text-helfi-green' : 'text-gray-400'}`}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <span className={`label text-xs mt-1 truncate ${pathname.startsWith('/food') ? 'text-helfi-green font-bold' : 'text-gray-400 font-medium'}`}>Food</span>
          </Link>

          <MobileMoreMenu />

          <Link href="/settings" className="pressable ripple flex flex-col items-center py-2 px-1 min-w-0 flex-1" onClick={() => { try { const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')?.matches; const pref = localStorage.getItem('hapticsEnabled'); const enabled = pref === null ? true : pref === 'true'; if (enabled && !reduced && 'vibrate' in navigator) navigator.vibrate(10) } catch {} }}>
            <div className={`icon ${pathname === '/settings' ? 'text-helfi-green' : 'text-gray-400'}`}>
              <Cog6ToothIcon className="w-6 h-6 flex-shrink-0" style={{ minWidth: '24px', minHeight: '24px' }} />
            </div>
            <span className={`label text-xs mt-1 truncate ${pathname === '/settings' ? 'text-helfi-green font-bold' : 'text-gray-400 font-medium'}`}>Settings</span>
          </Link>
        </div>
      </nav>
      {editingTimeEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40" onClick={closeTimeEditor} />
          <div className="relative w-full max-w-sm bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 p-5">
            <div className="text-lg font-semibold text-[#111711] dark:text-white mb-1">Edit Time</div>
            <p className="text-xs text-gray-500 mb-4">
              Change when this drink was logged.
            </p>
            <RollerTimePicker value={editingTimeValue} onChange={setEditingTimeValue} />
            {editingTimeError && <div className="mt-2 text-xs text-red-600">{editingTimeError}</div>}
            <div className="mt-4 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeTimeEditor}
                disabled={editingTimeSaving}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveTimeEdit}
                disabled={editingTimeSaving}
                className="px-4 py-2 rounded-lg bg-[#62b763] text-sm font-semibold text-white hover:bg-[#549f55] disabled:opacity-60"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      {drinkDetail && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
          <div className="w-full max-w-md bg-[#f6f7f6] dark:bg-[#151d15] rounded-t-[32px] shadow-2xl max-h-[85vh] overflow-hidden flex flex-col">
            <div className="flex flex-col items-center pt-3 pb-2">
              <div className="h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700"></div>
            </div>
            <div className="min-h-0 px-4 sm:px-6 pb-[calc(env(safe-area-inset-bottom)+24px)] space-y-4 overflow-y-auto overscroll-contain">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-base font-semibold text-[#111711] dark:text-white">
                    {drinkSugarChoice === 'sugar' || drinkSugarChoice === 'honey'
                      ? `How much ${drinkSugarChoice} did you add?`
                      : 'Did you add sugar or honey?'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeDrinkDetail}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                  aria-label="Close"
                >
                  <MaterialSymbol name="close" />
                </button>
              </div>
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-2">
                <div className="text-sm font-semibold text-gray-900 dark:text-white">{activeDrink}</div>
                <div className="text-xs text-gray-500">
                  Amount: {formatNumber(drinkDetail.amount)} {drinkDetail.unit === 'l' ? 'L' : drinkDetail.unit}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {([['free', 'Sugar-free'], ['sugar', 'Sugar'], ['honey', 'Honey']] as const).map(([choice, label]) => (
                  <button key={choice} type="button" onClick={() => setDrinkSugarChoice(choice)}
                    aria-pressed={drinkSugarChoice === choice}
                    className={`grow min-h-11 whitespace-nowrap rounded-[10px] px-2 text-sm font-semibold ${
                      drinkSugarChoice === choice ? 'bg-[#267245] text-white' : 'bg-[#F0F4F2] text-[#16372B]'
                    }`}>
                    {drinkSugarChoice === choice && <span aria-hidden="true">✓ </span>}{label}
                  </button>
                ))}
              </div>

              {(drinkSugarChoice === 'sugar' || drinkSugarChoice === 'honey') && (
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300">
                    {drinkSugarChoice === 'honey' ? 'Honey amount' : 'Sugar amount'}
                    <input
                      type="number" inputMode="decimal" min="0" step="0.1"
                      value={drinkSugarAmount}
                      onChange={(e) => setDrinkSugarAmount(e.target.value)}
                      onFocus={(e) => e.currentTarget.select()}
                      className="mt-1 block w-full h-11 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 text-[16px] text-gray-900 dark:text-white"
                      placeholder="Enter amount"
                    />
                  </label>
                  <div role="group" aria-label="Unit of measure" className="flex flex-wrap bg-[#F0F4F2] p-1 rounded-[14px]">
                    {SUGAR_UNITS.map(unit => (
                      <button key={unit} type="button" aria-pressed={drinkSugarUnit === unit}
                        onClick={() => setDrinkSugarUnit(unit)}
                        className={`grow min-h-11 rounded-[10px] px-1 whitespace-nowrap text-[13px] ${
                          drinkSugarUnit === unit ? 'bg-white font-bold text-[#267245]' : 'font-semibold text-[#465D54]'
                        }`}>
                        {drinkSugarUnit === unit && <span aria-hidden="true">✓ </span>}
                        {unit === 'g' ? 'Grams' : unit === 'tsp' ? 'Teaspoon' : 'Tablespoon'}
                      </button>
                    ))}
                  </div>
                  {(() => {
                    const amount = Number(drinkSugarAmount)
                    if (!Number.isFinite(amount) || amount <= 0) return null
                    const grams = drinkSugarChoice === 'honey' ? honeyToGrams(amount, drinkSugarUnit) : sugarToGrams(amount, drinkSugarUnit)
                    const macros = sweetenerToMacros(grams, drinkSugarChoice)
                    return (
                      <div aria-live="polite" className="text-sm text-[#16372B] dark:text-white">
                        <strong>{macros.calories} calories from {drinkSugarChoice}</strong>
                        <p>Carbs {macros.carbs} g · Sugar {macros.sugar} g</p>
                      </div>
                    )
                  })()}
                  <p className="text-xs text-gray-600 dark:text-gray-300">
                    {activeDrink === 'Tea' || activeDrink === 'Coffee'
                      ? 'Added milk? Log it separately in your Food Diary.'
                      : `To count the calories in your ${activeDrink.toLowerCase()}, add it to your Food Diary.`}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleSweetenedDrink}
                      disabled={drinkDetailSaving}
                      className="col-span-2 min-h-11 rounded-lg bg-[#267245] text-white text-sm font-semibold disabled:opacity-60"
                    >
                      Add with {drinkSugarChoice === 'honey' ? 'honey' : 'sugar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateDrinkNutrition('search')}
                      disabled={drinkDetailSaving}
                      className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-60"
                    >
                      Search food
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateDrinkNutrition('barcode')}
                      disabled={drinkDetailSaving}
                      className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-60"
                    >
                      Scan barcode
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateDrinkNutrition('photo')}
                      disabled={drinkDetailSaving}
                      className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-60"
                    >
                      Add by photo
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateDrinkNutrition('favorites')}
                      disabled={drinkDetailSaving}
                      className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-60"
                    >
                      Add from favorites
                    </button>
                  </div>
                </div>
              )}

              {drinkSugarChoice === 'free' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleSugarFreeDrink}
                    disabled={drinkDetailSaving}
                    className="w-full px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60"
                  >
                    Add drink
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => navigateDrinkNutrition('search')}
                      disabled={drinkDetailSaving}
                      className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-60"
                    >
                      Search food
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateDrinkNutrition('barcode')}
                      disabled={drinkDetailSaving}
                      className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-60"
                    >
                      Scan barcode
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateDrinkNutrition('photo')}
                      disabled={drinkDetailSaving}
                      className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-60"
                    >
                      Add by photo
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateDrinkNutrition('favorites')}
                      disabled={drinkDetailSaving}
                      className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-60"
                    >
                      Add from favorites
                    </button>
                  </div>
                </div>
              )}

              {drinkDetailError && <div className="text-xs text-red-600">{drinkDetailError}</div>}
            </div>
          </div>
        </div>
      )}
      {showGoalEditor && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
          <div className="w-full max-w-md bg-[#f6f7f6] dark:bg-[#151d15] rounded-t-[32px] shadow-2xl max-h-[100dvh] overflow-y-auto">
            <div className="flex flex-col items-center pt-3 pb-2">
              <div className="h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700"></div>
            </div>
            <div className="relative flex items-center justify-between px-6 py-2">
              <button
                type="button"
                onClick={() => setShowGoalEditor(false)}
                className="text-slate-500 hover:text-slate-700 dark:text-slate-400"
                aria-label="Close goal editor"
              >
                <MaterialSymbol name="close" className="text-2xl" />
              </button>
              <h4 className="text-slate-900 dark:text-white text-lg font-semibold leading-normal">Edit Daily Goal</h4>
              <div className="w-6"></div>
            </div>
            <div className="px-6 py-4 flex flex-col gap-6">
              <div className="flex flex-col items-center gap-2">
                <label className="w-full">
                  <p className="text-slate-600 dark:text-slate-400 text-sm font-medium leading-normal pb-3 text-center">
                    Set your daily intake goal
                  </p>
                  <div className="flex w-full items-center justify-center bg-white dark:bg-slate-800 rounded-2xl border-2 border-[#62b763]/20 focus-within:border-[#62b763] px-4 py-6 transition-colors">
                    <input
                      ref={goalInputRef}
                      className="form-input text-center w-full bg-transparent border-none focus:ring-0 text-5xl font-bold text-slate-900 dark:text-white placeholder:text-slate-300"
                      placeholder="0"
                      type="number"
                      inputMode="decimal"
                      enterKeyHint="done"
                      min="0"
                      step="0.1"
                      value={goalAmountInput}
                      onChange={(e) => setGoalAmountInput(e.target.value)}
                      onFocus={(e) => {
                        if (goalAutoClear) {
                          setGoalAmountInput('')
                          setGoalAutoClear(false)
                        } else {
                          e.currentTarget.select()
                        }
                      }}
                    />
                  </div>
                </label>
              </div>
              <div className="flex">
                <div className="flex h-12 flex-1 items-center justify-center rounded-xl bg-slate-200/50 dark:bg-slate-800 p-1.5">
                  {(['ml', 'l', 'oz'] as const).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => setGoalUnit(unit)}
                      className={`flex h-full grow items-center justify-center overflow-hidden rounded-lg px-2 text-sm font-semibold transition-all ${
                        goalUnit === unit
                          ? 'bg-white dark:bg-slate-700 shadow-sm text-[#62b763]'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {unit === 'l' ? 'L' : unit}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <p className="text-slate-500 dark:text-slate-400 text-sm font-normal leading-relaxed text-center max-w-[280px]">
                  Profile and exercise estimates are not medical advice. Follow your clinician’s fluid limits.
                </p>
                <button type="button" onClick={resetGoal} className="text-[#62b763] text-sm font-semibold mt-2 hover:underline">
                  Reset to recommended
                </button>
              </div>
              <div className="flex flex-col gap-3 mt-4 mb-8">
                <button
                  type="button"
                  onClick={saveGoal}
                  disabled={goalSaving}
                  className="w-full bg-[#62b763] hover:bg-[#62b763]/90 text-white font-bold py-4 rounded-2xl shadow-lg shadow-[#62b763]/20 transition-all active:scale-[0.98] disabled:opacity-60"
                >
                  {goalSaving ? 'Saving...' : 'Save Goal'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowGoalEditor(false)}
                  className="w-full bg-transparent text-slate-500 dark:text-slate-400 font-semibold py-2 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
            <div className="h-8 w-full"></div>
          </div>
        </div>
      )}
    </div>
  )
}
