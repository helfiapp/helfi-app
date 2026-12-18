import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  DeviceEventEmitter,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native'
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native'
import type { RouteProp } from '@react-navigation/native'

import { API_BASE_URL } from '../config'
import { NutrientCards } from '../components/NutrientCards'
import { buildNativeAuthHeaders } from '../lib/nativeAuthHeaders'
import type { MainStackParamList } from '../navigation/MainNavigator'
import { useAppMode } from '../state/AppModeContext'
import { Screen } from '../ui/Screen'
import { EntryActionsButton, EntryActionsMenu } from '../ui/EntryActionsMenu'
import { theme } from '../ui/theme'
import { createVoiceActionReadGuard } from '../voice/voiceActionReadRefresh'

type WaterEntry = {
  id: string
  amount: number
  unit: string
  amountMl: number
  label: string | null
  category?: string | null
  localDate?: string | null
  createdAt: string
}

type GoalResponse = {
  targetMl: number
  recommendedMl: number
  source: 'auto' | 'custom'
  exerciseBonusMl?: number
}

type SugarUnit = 'g' | 'tsp' | 'tbsp'

type SugarChoice = 'free' | 'sugar' | 'honey' | null

const DRINK_TYPES = ['Water', 'Coffee', 'Tea', 'Juice', 'Hot Chocolate', 'Soft Drink', 'Alcohol'] as const

const QUICK_PRESETS: Array<{ amount: number; unit: 'ml' | 'l' | 'oz' }> = [
  { amount: 250, unit: 'ml' },
  { amount: 330, unit: 'ml' },
  { amount: 500, unit: 'ml' },
  { amount: 1, unit: 'l' },
]

const HONEY_TBSP_GRAMS = 21
const HONEY_TSP_GRAMS = 7
const HONEY_CAL_PER_GRAM = 64 / HONEY_TBSP_GRAMS
const HONEY_CARBS_PER_GRAM = 17.3 / HONEY_TBSP_GRAMS
const HONEY_SUGAR_PER_GRAM = 17.2 / HONEY_TBSP_GRAMS

function formatLocalDate(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function isValidLocalDate(raw: string | null | undefined) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(raw || ''))
}

function normalizeMealParam(raw: string | null | undefined) {
  const value = String(raw || '').trim().toLowerCase()
  if (value === 'breakfast' || value === 'lunch' || value === 'dinner' || value === 'snacks') return value
  if (value === 'snack') return 'snacks'
  if (value === 'other' || value === 'uncategorized') return 'uncategorized'
  return null
}

function parseLocalDate(raw: string) {
  const [y, m, d] = String(raw || '').split('-').map((value) => Number(value))
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return new Date()
  return new Date(y, m - 1, d)
}

function shiftDate(raw: string, deltaDays: number) {
  const base = parseLocalDate(raw)
  base.setDate(base.getDate() + deltaDays)
  return formatLocalDate(base)
}

function isToday(raw: string) {
  return raw === formatLocalDate()
}

function formatDateLabel(raw: string) {
  if (isToday(raw)) return 'Today'
  const d = parseLocalDate(raw)
  if (Number.isNaN(d.getTime())) return raw
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${weekdays[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`
}

function toNumber(value: any) {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return n
}

function normalizeAmount(text: string) {
  const n = Number(text)
  if (!Number.isFinite(n) || n <= 0) return null
  return Math.round(n * 100) / 100
}

function formatNumber(value: number) {
  if (!Number.isFinite(value)) return '0'
  if (Math.abs(value - Math.round(value)) < 0.0001) return String(Math.round(value))
  return value.toFixed(2).replace(/\.0+$/, '').replace(/(\.[1-9])0$/, '$1')
}

function formatAmount(amount: number, unit: string) {
  const label = String(unit || '').toLowerCase() === 'l' ? 'L' : unit
  return `${formatNumber(amount)} ${label}`
}

function formatMl(ml: number | null | undefined) {
  const value = toNumber(ml)
  if (value <= 0) return '0 ml'
  if (value >= 1000) {
    return `${formatNumber(Math.round((value / 1000) * 100) / 100)} L`
  }
  return `${Math.round(value)} ml`
}

function sugarToGrams(amount: number, unit: SugarUnit) {
  if (!Number.isFinite(amount) || amount <= 0) return 0
  if (unit === 'g') return amount
  if (unit === 'tbsp') return amount * 12
  return amount * 4
}

function honeyToGrams(amount: number, unit: SugarUnit) {
  if (!Number.isFinite(amount) || amount <= 0) return 0
  if (unit === 'g') return amount
  if (unit === 'tbsp') return amount * HONEY_TBSP_GRAMS
  return amount * HONEY_TSP_GRAMS
}

function sweetenerToMacros(grams: number, type: 'sugar' | 'honey') {
  if (!Number.isFinite(grams) || grams <= 0) {
    return { calories: 0, carbs: 0, sugar: 0 }
  }
  if (type === 'honey') {
    return {
      calories: Math.round(grams * HONEY_CAL_PER_GRAM * 10) / 10,
      carbs: Math.round(grams * HONEY_CARBS_PER_GRAM * 10) / 10,
      sugar: Math.round(grams * HONEY_SUGAR_PER_GRAM * 10) / 10,
    }
  }
  const carbs = Math.round(grams * 10) / 10
  return {
    calories: Math.round(grams * 4 * 10) / 10,
    carbs,
    sugar: carbs,
  }
}

function goalToInput(targetMl: number) {
  if (targetMl >= 1000) {
    return { amount: formatNumber(Math.round((targetMl / 1000) * 100) / 100), unit: 'l' as const }
  }
  return { amount: formatNumber(Math.round(targetMl)), unit: 'ml' as const }
}

function normalizeUnit(raw: string): 'ml' | 'l' | 'oz' {
  const unit = String(raw || '').toLowerCase().trim()
  if (unit === 'l' || unit === 'oz') return unit
  return 'ml'
}

function formatTime(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function formatTimeInput(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function buildCreatedAtIso(localDate: string, timeValue: string) {
  if (!isValidLocalDate(localDate)) return null
  if (!/^\d{2}:\d{2}$/.test(String(timeValue || ''))) return null
  const [year, month, day] = String(localDate).split('-').map((value) => Number(value))
  const [hours, minutes] = String(timeValue).split(':').map((value) => Number(value))
  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    !Number.isFinite(day) ||
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null
  }
  const local = new Date(year, month - 1, day, hours, minutes, 0, 0)
  if (Number.isNaN(local.getTime())) return null
  return local.toISOString()
}

export function WaterIntakeScreen() {
  const { mode, session } = useAppMode()
  const navigation = useNavigation<any>()
  const route = useRoute<RouteProp<MainStackParamList, 'WaterIntake'>>()
  const routeDate = typeof route.params?.date === 'string' ? route.params.date : ''
  const sourceCategory = normalizeMealParam(typeof route.params?.meal === 'string' ? route.params.meal : null)

  const authHeaders = useMemo(() => {
    if (mode !== 'signedIn' || !session?.token) return null
    return buildNativeAuthHeaders(session.token, { includeCookie: true })
  }, [mode, session?.token])

  const [selectedDate, setSelectedDate] = useState(isValidLocalDate(routeDate) ? routeDate : formatLocalDate())
  const [showDatePicker, setShowDatePicker] = useState(false)

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [entries, setEntries] = useState<WaterEntry[]>([])
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [editingTimeEntry, setEditingTimeEntry] = useState<WaterEntry | null>(null)
  const [entryActions, setEntryActions] = useState<WaterEntry | null>(null)
  const [editingTimeValue, setEditingTimeValue] = useState('')
  const [editingTimeSaving, setEditingTimeSaving] = useState(false)
  const [editingTimeError, setEditingTimeError] = useState<string | null>(null)

  const [goalLoading, setGoalLoading] = useState(false)
  const [goalSaving, setGoalSaving] = useState(false)
  const [goalTargetMl, setGoalTargetMl] = useState<number | null>(null)
  const [goalRecommendedMl, setGoalRecommendedMl] = useState<number | null>(null)
  const [goalSource, setGoalSource] = useState<'auto' | 'custom'>('auto')
  const [goalExerciseBonusMl, setGoalExerciseBonusMl] = useState(0)

  const [activeDrink, setActiveDrink] = useState<(typeof DRINK_TYPES)[number]>('Water')
  const [lastPresetKey, setLastPresetKey] = useState<string | null>(null)
  const [customAmountInput, setCustomAmountInput] = useState('')
  const [customUnit, setCustomUnit] = useState<'ml' | 'l' | 'oz'>('ml')

  const [drinkDetailOpen, setDrinkDetailOpen] = useState(false)
  const [drinkAmount, setDrinkAmount] = useState(0)
  const [drinkUnit, setDrinkUnit] = useState<'ml' | 'l' | 'oz'>('ml')
  const [drinkSugarChoice, setDrinkSugarChoice] = useState<SugarChoice>(null)
  const [drinkSugarAmount, setDrinkSugarAmount] = useState('')
  const [drinkSugarUnit, setDrinkSugarUnit] = useState<SugarUnit>('tsp')

  const [goalEditorOpen, setGoalEditorOpen] = useState(false)
  const [goalAmountInput, setGoalAmountInput] = useState('')
  const [goalUnit, setGoalUnit] = useState<'ml' | 'l' | 'oz'>('ml')

  useEffect(() => {
    if (isValidLocalDate(routeDate)) {
      setSelectedDate(routeDate)
    }
  }, [routeDate])

  const totalMl = useMemo(() => {
    return entries.reduce((sum, item) => sum + toNumber(item.amountMl), 0)
  }, [entries])

  const effectiveGoalMl = useMemo(() => {
    if (goalTargetMl && goalTargetMl > 0) return goalTargetMl
    if (goalRecommendedMl && goalRecommendedMl > 0) return goalRecommendedMl
    return null
  }, [goalRecommendedMl, goalTargetMl])

  const progressPercent = useMemo(() => {
    if (!effectiveGoalMl || effectiveGoalMl <= 0) return 0
    return Math.min(100, Math.round((totalMl / effectiveGoalMl) * 100))
  }, [effectiveGoalMl, totalMl])

  const voiceReadGuardRef = useRef<ReturnType<typeof createVoiceActionReadGuard> | null>(null)
  if (!voiceReadGuardRef.current) voiceReadGuardRef.current = createVoiceActionReadGuard()
  const voiceReadAccount = mode === 'signedIn' && authHeaders && session?.token && session.user?.id ? JSON.stringify([session.user.id, session.token, selectedDate]) : null
  voiceReadGuardRef.current.setAccount(voiceReadAccount)
  const voiceFocusedRef = useRef(false)
  const voiceCompletionsRef = useRef<string[]>([])
  useEffect(() => {
    voiceReadGuardRef.current!.mount()
    return () => voiceReadGuardRef.current!.unmount()
  }, [])
  useEffect(() => {
    voiceCompletionsRef.current = []
    setEntries([]); setGoalTargetMl(null); setGoalRecommendedMl(null); setGoalExerciseBonusMl(0); setGoalSource('auto')
  }, [voiceReadAccount])

  const loadEntries = useCallback(async () => {
    const read = voiceReadGuardRef.current!.begin(voiceReadAccount, 'water-entries')
    if (!authHeaders || !read) { if (!authHeaders) setLoading(false); return }
    try {
      setLoading(true)
      const res = await fetch(`${API_BASE_URL}/api/water-log?localDate=${selectedDate}&voiceReadOnly=1`, { headers: authHeaders, signal: read.signal })
      const data: any = await res.json().catch(() => ({}))
      if (!read.isCurrent()) return
      if (!res.ok || data.readOnly !== true || !Array.isArray(data.entries) || data.entries.some((row: any) => row.localDate !== selectedDate || row.userId !== undefined && row.userId !== session?.user?.id)) throw new Error(String(data?.error || 'Could not load water logs.'))
      setEntries(data.entries); setLoadError(false)
    } catch {
      if (!read.isCurrent()) return
      setEntries([]); setLoadError(true)
    } finally {
      if (read.isCurrent()) setLoading(false)
      read.finish()
    }
  }, [authHeaders, selectedDate, voiceReadAccount, session?.user?.id])

  const loadGoal = useCallback(async () => {
    const read = voiceReadGuardRef.current!.begin(voiceReadAccount, 'water-goal')
    if (!session?.token || !read) return
    try {
      setGoalLoading(true)
      const res = await fetch(`${API_BASE_URL}/api/hydration-goal?date=${selectedDate}&voiceReadOnly=1`, { headers: buildNativeAuthHeaders(session.token, { includeCookie: true }), signal: read.signal })
      const data: GoalResponse = await res.json().catch(() => ({} as any))
      if (!read.isCurrent() || !res.ok) return
      const target = toNumber((data as any)?.targetMl), recommended = toNumber((data as any)?.recommendedMl)
      if (!(target > 0) || !(recommended > 0) || !['auto','custom'].includes((data as any)?.source)) return
      setGoalTargetMl(Math.round(target)); setGoalRecommendedMl(Math.round(recommended)); setGoalSource((data as any).source)
      setGoalExerciseBonusMl(Math.max(0, Math.round(toNumber((data as any)?.exerciseBonusMl))))
    } catch {
      // Keep prior verified goal values if this read fails.
    } finally {
      if (read.isCurrent()) setGoalLoading(false)
      read.finish()
    }
  }, [selectedDate, session?.token, voiceReadAccount])

  const loadAll = useCallback(async () => {
    await Promise.all([loadEntries(), loadGoal()])
  }, [loadEntries, loadGoal])

  useFocusEffect(
    useCallback(() => {
      voiceFocusedRef.current = true
      void loadAll()
      return () => { voiceFocusedRef.current = false }
    }, [loadAll]),
  )
  useEffect(() => {
    const refresh = (payload: any) => {
      if (!voiceFocusedRef.current || !voiceReadAccount || payload?.source !== 'voice-assistant' || !session?.user?.id || payload.accountId !== session.user.id || typeof payload.completionId !== 'string' || !payload.completionId || payload.completionId.length > 200) return
      const preference = payload.kind === 'preference_action' && ['hydration_goal.set','hydration_goal.reset','health_setup.update','goals.update','profile.update'].includes(payload.action)
      const entity = payload.kind === 'record_action' ? payload.entity : payload.kind
      const dated = ['water','exercise'].includes(entity) && payload.localDate === selectedDate
      if (!preference && !dated || voiceCompletionsRef.current.includes(payload.completionId)) return
      voiceCompletionsRef.current = [...voiceCompletionsRef.current, payload.completionId].slice(-100)
      void loadAll()
    }
    const saved = DeviceEventEmitter.addListener('helfi:voice-action-saved', refresh)
    const settings = DeviceEventEmitter.addListener('helfi:settings-changed', refresh)
    return () => { saved.remove(); settings.remove() }
  }, [loadAll, selectedDate, session?.user?.id, voiceReadAccount])

  const addFoodDiaryDrink = async (params: {
    label: string
    calories: number
    carbs: number
    sugar: number
    waterLogId?: string
  }) => {
    if (!session?.token) return
    const drinkAmountMl =
      drinkUnit === 'l' ? drinkAmount * 1000 : drinkUnit === 'oz' ? drinkAmount * 29.5735 : drinkAmount
    const drinkMeta = {
      __drinkType: activeDrink,
      __drinkAmount: drinkAmount,
      __drinkUnit: drinkUnit,
      __drinkAmountMl: Number.isFinite(drinkAmountMl) ? drinkAmountMl : undefined,
      ...(params.waterLogId ? { __waterLogId: params.waterLogId } : {}),
    }

    const res = await fetch(`${API_BASE_URL}/api/food-log`, {
      method: 'POST',
      headers: buildNativeAuthHeaders(session.token, { json: true, includeCookie: true }),
      body: JSON.stringify({
        localDate: selectedDate,
        meal: sourceCategory || 'uncategorized',
        category: sourceCategory || 'uncategorized',
        name: params.label,
        description: params.label,
        calories: Math.max(0, params.calories),
        protein: 0,
        carbs: Math.max(0, params.carbs),
        fat: 0,
        nutrition: {
          calories: Math.max(0, params.calories),
          protein: 0,
          carbs: Math.max(0, params.carbs),
          fat: 0,
          fiber: 0,
          sugar: Math.max(0, params.sugar),
          ...drinkMeta,
        },
        items: [
          {
            name: params.label,
            calories: Math.max(0, params.calories),
            protein_g: 0,
            carbs_g: Math.max(0, params.carbs),
            fat_g: 0,
            fiber_g: 0,
            sugar_g: Math.max(0, params.sugar),
            serving_size: `${formatNumber(drinkAmount)} ${drinkUnit === 'l' ? 'L' : drinkUnit}`,
            ...drinkMeta,
            waterLogId: params.waterLogId || null,
          },
        ],
      }),
    })
    if (!res.ok) {
      const data: any = await res.json().catch(() => ({}))
      throw new Error(String(data?.error || 'Could not save drink to Food Diary.'))
    }
  }

  const addEntry = async (amount: number, unit: 'ml' | 'l' | 'oz', label?: string) => {
    if (!session?.token) return null

    const res = await fetch(`${API_BASE_URL}/api/water-log`, {
      method: 'POST',
      headers: buildNativeAuthHeaders(session.token, { json: true, includeCookie: true }),
      body: JSON.stringify({
        amount,
        unit,
        localDate: selectedDate,
        label: label || `${formatNumber(amount)} ${unit === 'l' ? 'L' : unit}`,
        category: sourceCategory || 'uncategorized',
      }),
    })

    const data: any = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(String(data?.error || 'Could not save water entry.'))

    const created = data?.entry as WaterEntry | null
    if (created?.id) {
      setEntries((prev) =>
        [created, ...prev.filter((entry) => String(entry.id) !== String(created.id))]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      )
    }
    return created
  }

  const handleQuickAdd = async (amount: number, unit: 'ml' | 'l' | 'oz') => {
    setLastPresetKey(`${amount}-${unit}`)

    if (activeDrink === 'Water') {
      try {
        await addEntry(amount, unit)
      } catch (error: any) {
        Alert.alert('Save failed', error?.message || 'Please try again.')
      }
      return
    }

    setDrinkAmount(amount)
    setDrinkUnit(unit)
    setDrinkSugarChoice(null)
    setDrinkSugarAmount('')
    setDrinkSugarUnit('tsp')
    setDrinkDetailOpen(true)
  }

  const handleCustomAdd = async () => {
    const amount = normalizeAmount(customAmountInput)
    if (!amount) {
      Alert.alert('Invalid amount', 'Please enter a valid amount first.')
      return
    }

    if (activeDrink === 'Water') {
      try {
        await addEntry(amount, customUnit)
        setCustomAmountInput('')
      } catch (error: any) {
        Alert.alert('Save failed', error?.message || 'Please try again.')
      }
      return
    }

    setDrinkAmount(amount)
    setDrinkUnit(customUnit)
    setDrinkSugarChoice(null)
    setDrinkSugarAmount('')
    setDrinkSugarUnit('tsp')
    setDrinkDetailOpen(true)
    setCustomAmountInput('')
  }

  const handleSugarFreeDrink = async () => {
    setSaving(true)
    try {
      const label = `${activeDrink}`
      const created = await addEntry(drinkAmount, drinkUnit, label)
      await addFoodDiaryDrink({ label, calories: 0, carbs: 0, sugar: 0, waterLogId: created?.id })
      setDrinkDetailOpen(false)
    } catch (error: any) {
      Alert.alert('Save failed', error?.message || 'Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleSweetenedDrink = async () => {
    if (drinkSugarChoice !== 'sugar' && drinkSugarChoice !== 'honey') return

    const rawAmount = toNumber(drinkSugarAmount)
    if (rawAmount <= 0) {
      Alert.alert('Invalid amount', 'Please enter a valid sweetener amount.')
      return
    }

    const grams =
      drinkSugarChoice === 'honey' ? honeyToGrams(rawAmount, drinkSugarUnit) : sugarToGrams(rawAmount, drinkSugarUnit)
    if (grams <= 0) {
      Alert.alert('Invalid amount', 'Please enter a valid sweetener amount.')
      return
    }

    const macros = sweetenerToMacros(grams, drinkSugarChoice)

    setSaving(true)
    try {
      const label = `${activeDrink} (${drinkSugarChoice} ${formatNumber(rawAmount)} ${drinkSugarUnit})`
      const created = await addEntry(drinkAmount, drinkUnit, label)
      await addFoodDiaryDrink({
        label,
        calories: macros.calories,
        carbs: macros.carbs,
        sugar: macros.sugar,
        waterLogId: created?.id,
      })
      setDrinkDetailOpen(false)
    } catch (error: any) {
      Alert.alert('Save failed', error?.message || 'Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const drinkNutritionLabel = () => {
    if (drinkSugarChoice === 'sugar' || drinkSugarChoice === 'honey') {
      const rawAmount = toNumber(drinkSugarAmount)
      if (rawAmount > 0) return `${activeDrink} with ${drinkSugarChoice} (${formatNumber(rawAmount)} ${drinkSugarUnit})`
      return `${activeDrink} with ${drinkSugarChoice}`
    }
    return activeDrink
  }

  const openDrinkNutrition = async (mode: 'search' | 'barcode' | 'photo' | 'favorites') => {
    setSaving(true)
    try {
      await addEntry(drinkAmount, drinkUnit, drinkNutritionLabel())
      const meal = sourceCategory || 'uncategorized'
      setDrinkDetailOpen(false)

      if (mode === 'search') {
        navigation.navigate('AddIngredient', {
          meal,
          date: selectedDate,
        })
        return
      }

      navigation.navigate('TrackCalories', {
        voiceAction: mode === 'barcode' ? 'openBarcode' : mode === 'photo' ? 'openPhoto' : 'openFavorites',
        voiceMeal: meal,
        voiceActionNonce: Date.now(),
      })
    } catch (error: any) {
      Alert.alert('Save failed', error?.message || 'Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const deleteEntry = async (id: string) => {
    if (!session?.token) return
    const removed = entries.find((entry) => String(entry.id) === String(id)) || null
    setDeletingId(id)
    setEntries((prev) => prev.filter((entry) => String(entry.id) !== String(id)))
    try {
      const res = await fetch(`${API_BASE_URL}/api/water-log/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: buildNativeAuthHeaders(session.token, { includeCookie: true }),
      })
      if (!res.ok) throw new Error('Could not delete this entry.')
    } catch (error: any) {
      if (removed) {
        setEntries((prev) =>
          prev.some((entry) => String(entry.id) === String(id))
            ? prev
            : [...prev, removed].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
        )
      }
      Alert.alert('Delete failed', error?.message || 'Please try again.')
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
    if (!session?.token || !editingTimeEntry) return
    const createdAt = buildCreatedAtIso(editingTimeEntry.localDate || selectedDate, editingTimeValue)
    if (!createdAt) {
      setEditingTimeError('Please choose a valid time.')
      return
    }

    setEditingTimeSaving(true)
    setEditingTimeError(null)
    try {
      const res = await fetch(`${API_BASE_URL}/api/water-log/${encodeURIComponent(editingTimeEntry.id)}`, {
        method: 'PATCH',
        headers: buildNativeAuthHeaders(session.token, { json: true, includeCookie: true }),
        body: JSON.stringify({
          amount: editingTimeEntry.amount,
          unit: editingTimeEntry.unit,
          label: editingTimeEntry.label,
          category: editingTimeEntry.category,
          localDate: editingTimeEntry.localDate,
          createdAt,
        }),
      })
      if (!res.ok) throw new Error('Could not update this entry.')
      const data = await res.json().catch(() => ({}))
      const updated = data?.entry as WaterEntry | undefined
      if (updated?.id) {
        setEntries((prev) =>
          prev
            .map((entry) => (String(entry.id) === String(updated.id) ? updated : entry))
            .slice()
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
        )
      } else {
        await loadEntries()
      }
      closeTimeEditor()
    } catch (error: any) {
      setEditingTimeError(error?.message || 'Could not update time. Please try again.')
    } finally {
      setEditingTimeSaving(false)
    }
  }

  const openGoalEditor = () => {
    if (effectiveGoalMl && effectiveGoalMl > 0) {
      const next = goalToInput(effectiveGoalMl)
      setGoalAmountInput(next.amount)
      setGoalUnit(next.unit)
    } else {
      setGoalAmountInput('')
      setGoalUnit('ml')
    }
    setGoalEditorOpen(true)
  }

  const saveGoal = async () => {
    if (!session?.token) return
    const amount = normalizeAmount(goalAmountInput)
    if (!amount) {
      Alert.alert('Invalid amount', 'Please enter a valid goal amount.')
      return
    }

    setGoalSaving(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/hydration-goal`, {
        method: 'POST',
        headers: buildNativeAuthHeaders(session.token, { json: true, includeCookie: true }),
        body: JSON.stringify({ amount, unit: goalUnit }),
      })
      if (!res.ok) throw new Error('Could not update goal.')
      const targetMl = goalUnit === 'l' ? amount * 1000 : goalUnit === 'oz' ? amount * 29.5735 : amount
      setGoalTargetMl(Math.round(targetMl))
      setGoalSource('custom')
      setGoalEditorOpen(false)
    } catch (error: any) {
      Alert.alert('Save failed', error?.message || 'Please try again.')
    } finally {
      setGoalSaving(false)
    }
  }

  const resetGoal = async () => {
    if (!session?.token) return
    setGoalSaving(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/hydration-goal`, {
        method: 'DELETE',
        headers: buildNativeAuthHeaders(session.token, { includeCookie: true }),
      })
      if (!res.ok) throw new Error('Could not reset goal.')
      setGoalTargetMl(goalRecommendedMl)
      setGoalSource('auto')
      setGoalEditorOpen(false)
    } catch (error: any) {
      Alert.alert('Reset failed', error?.message || 'Please try again.')
    } finally {
      setGoalSaving(false)
    }
  }

  const onDateChange = (_event: DateTimePickerEvent, pickedDate?: Date) => {
    setShowDatePicker(false)
    if (!pickedDate) return
    setSelectedDate(formatLocalDate(pickedDate))
  }

  if (mode !== 'signedIn' || !session?.token) {
    return (
      <Screen style={{ alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <Text style={{ color: theme.colors.text, fontWeight: '600', fontSize: 18 }}>Please sign in</Text>
        <Text style={{ color: theme.colors.muted, marginTop: 6, textAlign: 'center' }}>
          Water Intake is available after sign-in.
        </Text>
      </Screen>
    )
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 28 }}>
        <View style={dateSegment}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous day"
            onPress={() => setSelectedDate((prev) => shiftDate(prev, -1))}
            style={dateSegmentButton}
          >
            <Text style={dateSegmentTextMuted}>Previous</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose water date"
            onPress={() => setShowDatePicker(true)}
            style={[dateSegmentButton, dateSegmentButtonActive]}
          >
            <Text style={dateSegmentText}>{formatDateLabel(selectedDate)}</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next day"
            onPress={() => setSelectedDate((prev) => shiftDate(prev, 1))}
            style={dateSegmentButton}
          >
            <Text style={dateSegmentTextMuted}>Next</Text>
          </Pressable>
        </View>

        <View style={[cardStyle, { marginTop: 12 }]}> 
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: theme.colors.text, flex: 1 }}>
              Daily Hydration Summary
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Edit water goal" onPress={openGoalEditor} style={miniPrimaryButton}>
              <Text style={miniPrimaryText}>Edit goal</Text>
            </Pressable>
          </View>

          <Text style={{ marginTop: 8, color: theme.colors.text, fontSize: 28, fontWeight: '700' }}>
            {formatMl(totalMl)}
            {effectiveGoalMl ? <Text style={{ fontSize: 16, color: theme.colors.muted }}> / {formatMl(effectiveGoalMl)}</Text> : null}
          </Text>

          <Text style={{ marginTop: 4, color: theme.colors.muted, fontWeight: '700' }}>
            {effectiveGoalMl ? `${progressPercent}% of daily goal` : 'Set a daily goal'}
            {goalLoading ? ' • loading goal' : ''}
          </Text>

          <View style={{ marginTop: 10, height: 8, borderRadius: 999, backgroundColor: '#E6EFEC', overflow: 'hidden' }}>
            <View style={{ width: `${progressPercent}%`, height: '100%', backgroundColor: theme.colors.primary }} />
          </View>

          <Text style={{ marginTop: 8, color: theme.colors.muted, fontSize: 12 }}>
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'} logged today
          </Text>

          <Text style={{ marginTop: 8, color: theme.colors.muted, fontSize: 14, lineHeight: 20 }}>
            Water goals are not medical advice. Follow any fluid limits your clinician has set.
          </Text>

          {goalExerciseBonusMl > 0 && goalSource === 'auto' ? (
            <Text style={{ marginTop: 4, color: theme.colors.muted, fontSize: 12 }}>
              Activity bonus: +{formatMl(goalExerciseBonusMl)}
            </Text>
          ) : null}

          {goalSource === 'custom' ? (
            <Text style={{ marginTop: 4, color: theme.colors.primary, fontSize: 12, fontWeight: '700' }}>Custom goal active</Text>
          ) : null}
        </View>

        <View style={[cardStyle, { marginTop: 12 }]}>
          <Text style={{ color: theme.colors.text, fontWeight: '700', fontSize: 18 }}>Quick Add</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 8 }}>
            {DRINK_TYPES.map((drink) => (
              <Pressable
                key={drink}
                accessibilityRole="button"
                accessibilityLabel={`Select ${drink}`}
                onPress={() => setActiveDrink(drink)}
                style={[chip, activeDrink === drink && chipActive]}
              >
                <Text style={[chipText, activeDrink === drink && chipTextActive]}>{drink}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={{ marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {QUICK_PRESETS.map((preset) => {
              const key = `${preset.amount}-${preset.unit}`
              const selected = lastPresetKey === key
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={`Add ${formatAmount(preset.amount, preset.unit)}`}
                  onPress={() => void handleQuickAdd(preset.amount, preset.unit)}
                  style={[
                    {
                      borderWidth: 1,
                      borderColor: selected ? theme.colors.primary : theme.colors.border,
                      borderRadius: 10,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      backgroundColor: selected ? theme.colors.primary : theme.colors.card,
                      minWidth: 78,
                      alignItems: 'center',
                    },
                  ]}
                >
                  <Text style={{ color: selected ? theme.colors.primaryText : theme.colors.text, fontWeight: '700' }}>
                    {formatNumber(preset.amount)}
                  </Text>
                  <Text style={{ color: selected ? theme.colors.primaryText : theme.colors.muted, fontSize: 11 }}>
                    {preset.unit === 'l' ? 'L' : preset.unit}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>

        <View style={[cardStyle, { marginTop: 12 }]}>
          <Text style={{ color: theme.colors.text, fontWeight: '700', fontSize: 18 }}>Custom Entry</Text>

          <View style={{ marginTop: 10, flexDirection: 'row', gap: 8 }}>
            <TextInput
              accessibilityLabel="Custom drink amount"
              value={customAmountInput}
              onChangeText={setCustomAmountInput}
              keyboardType="decimal-pad"
              placeholder="Amount"
              placeholderTextColor="#8AA39D"
              style={[inputStyle, { flex: 1 }]}
            />

            <View style={{ flexDirection: 'row', gap: 6 }}>
              {(['ml', 'l', 'oz'] as const).map((unit) => (
                <Pressable
                  key={unit}
                  accessibilityRole="button"
                  accessibilityLabel={`Use ${unit === 'l' ? 'L' : unit}`}
                  onPress={() => setCustomUnit(unit)}
                  style={[chip, customUnit === unit && chipActive]}
                >
                  <Text style={[chipText, customUnit === unit && chipTextActive]}>{unit === 'l' ? 'L' : unit}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add water entry"
            onPress={() => void handleCustomAdd()}
            style={[primaryButton, { marginTop: 10 }]}
          >
            <Text style={primaryButtonText}>Add Entry</Text>
          </Pressable>
        </View>

        <View style={[cardStyle, { marginTop: 12 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ color: theme.colors.text, fontWeight: '700', fontSize: 18, flex: 1 }}>Recent Logs</Text>
            <Text style={{ color: theme.colors.muted, fontWeight: '700', fontSize: 12 }}>History</Text>
          </View>

          {loading ? (
            <View style={{ paddingVertical: 16, alignItems: 'center' }}>
              <ActivityIndicator color={theme.colors.primary} />
              <Text style={{ color: theme.colors.muted, marginTop: 8 }}>Loading entries...</Text>
            </View>
          ) : loadError ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retry loading water entries"
              onPress={() => void loadEntries()}
              style={{
                marginTop: 10,
                borderWidth: 1,
                borderColor: '#FECACA',
                borderRadius: 10,
                padding: 12,
                backgroundColor: theme.colors.card,
              }}
            >
              <Text style={{ color: '#DC2626', fontWeight: '700' }}>Could not load water entries. Tap to retry.</Text>
            </Pressable>
          ) : entries.length === 0 ? (
            <Text style={{ color: theme.colors.muted, marginTop: 8 }}>No water entries yet. Add your first drink above.</Text>
          ) : (
            <View style={{ marginTop: 10, gap: 8 }}>
              {entries.map((entry) => (
                <View
                  key={entry.id}
                  style={{
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    borderRadius: 10,
                    padding: 10,
                    backgroundColor: '#FBFDFC',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.colors.text, fontWeight: '600' }}>{entry.label || 'Drink'}</Text>
                      <Text style={{ color: theme.colors.muted, marginTop: 2, fontSize: 12 }}>
                        {formatTime(entry.createdAt)}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={{ color: theme.colors.text, fontWeight: '600' }}>
                        {formatAmount(entry.amount, normalizeUnit(entry.unit))}
                      </Text>
                      <EntryActionsButton
                        label={`Actions for ${entry.label || 'drink'}`}
                        onPress={() => setEntryActions(entry)}
                        disabled={deletingId === entry.id}
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {showDatePicker ? (
        <DateTimePicker
          value={parseLocalDate(selectedDate)}
          mode="date"
          display="default"
          onChange={onDateChange}
        />
      ) : null}

      <Modal transparent visible={editingTimeEntry != null} animationType="fade" onRequestClose={closeTimeEditor}>
        <View style={modalBackdrop}>
          <View style={modalCard}>
            <Text style={modalTitle}>Edit Time</Text>
            <Text style={{ color: theme.colors.muted, marginTop: 4, marginBottom: 12 }}>
              Change when this drink was logged.
            </Text>
            <TextInput
              accessibilityLabel="Drink log time"
              value={editingTimeValue}
              onChangeText={setEditingTimeValue}
              keyboardType="numbers-and-punctuation"
              placeholder="HH:MM"
              placeholderTextColor="#8AA39D"
              style={inputStyle}
            />
            {editingTimeError ? (
              <Text style={{ color: '#DC2626', marginTop: 8, fontWeight: '700' }}>{editingTimeError}</Text>
            ) : null}
            <View style={{ marginTop: 14, flexDirection: 'row', gap: 8 }}>
              <Pressable onPress={closeTimeEditor} disabled={editingTimeSaving} style={secondaryButton}>
                <Text style={secondaryButtonText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={() => void saveTimeEdit()} disabled={editingTimeSaving} style={[primaryButton, editingTimeSaving && { opacity: 0.6 }]}>
                <Text style={primaryButtonText}>{editingTimeSaving ? 'Saving...' : 'Save'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={drinkDetailOpen} animationType="fade" onRequestClose={() => setDrinkDetailOpen(false)}>
        <View style={modalSheetBackdrop}>
          <View style={drinkDetailSheet}>
            <View style={sheetHandle} />

            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={[modalTitle, { fontSize: 18 }]}>Drink details</Text>
                <Text style={{ color: theme.colors.muted, marginTop: 3, fontSize: 12 }}>Select a sweetener option.</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close drink details"
                onPress={() => setDrinkDetailOpen(false)}
                style={sheetCloseButton}
              >
                <Text style={sheetCloseText}>X</Text>
              </Pressable>
            </View>

            <View style={drinkDetailSummaryCard}>
              <Text style={{ color: theme.colors.text, fontWeight: '700' }}>{activeDrink}</Text>
              <Text style={{ color: theme.colors.muted, marginTop: 8, fontSize: 12 }}>
                Amount: {formatAmount(drinkAmount, drinkUnit)}
              </Text>
            </View>

            <View style={{ marginTop: 10, flexDirection: 'row', gap: 8 }}>
              <Pressable onPress={() => setDrinkSugarChoice('free')} style={[chip, drinkSugarChoice === 'free' && chipActive]}>
                <Text style={[chipText, drinkSugarChoice === 'free' && chipTextActive]}>Sugar-free</Text>
              </Pressable>
              <Pressable onPress={() => setDrinkSugarChoice('sugar')} style={[chip, drinkSugarChoice === 'sugar' && chipActive]}>
                <Text style={[chipText, drinkSugarChoice === 'sugar' && chipTextActive]}>Sugar</Text>
              </Pressable>
              <Pressable onPress={() => setDrinkSugarChoice('honey')} style={[chip, drinkSugarChoice === 'honey' && chipActive]}>
                <Text style={[chipText, drinkSugarChoice === 'honey' && chipTextActive]}>Honey</Text>
              </Pressable>
            </View>

            {(drinkSugarChoice === 'sugar' || drinkSugarChoice === 'honey') ? (
              <View style={{ marginTop: 10, gap: 8 }}>
                <TextInput
                  value={drinkSugarAmount}
                  onChangeText={setDrinkSugarAmount}
                  keyboardType="decimal-pad"
                  placeholder={drinkSugarChoice === 'honey' ? 'Honey amount' : 'Sugar amount'}
                  placeholderTextColor="#8AA39D"
                  style={inputStyle}
                />
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {(['g', 'tsp', 'tbsp'] as const).map((unit) => (
                    <Pressable key={unit} onPress={() => setDrinkSugarUnit(unit)} style={[chip, drinkSugarUnit === unit && chipActive]}>
                      <Text style={[chipText, drinkSugarUnit === unit && chipTextActive]}>{unit}</Text>
                    </Pressable>
                  ))}
                </View>

                <View style={{ borderWidth: 1, borderColor: theme.colors.border, borderRadius: 10, padding: 10 }}>
                  {(() => {
                    const amount = toNumber(drinkSugarAmount)
                    const grams =
                      drinkSugarChoice === 'honey'
                        ? honeyToGrams(amount, drinkSugarUnit)
                        : sugarToGrams(amount, drinkSugarUnit)
                    const macros = sweetenerToMacros(grams, drinkSugarChoice)
                    return (
                      <NutrientCards values={macros} />
                    )
                  })()}
                </View>
              </View>
            ) : null}

            <View style={{ marginTop: 12 }}>
              <Pressable
                onPress={() => {
                  if (drinkSugarChoice === 'free') {
                    void handleSugarFreeDrink()
                    return
                  }
                  if (drinkSugarChoice === 'sugar' || drinkSugarChoice === 'honey') {
                    void handleSweetenedDrink()
                    return
                  }
                  Alert.alert('Choose an option', 'Please choose Sugar-free, Sugar, or Honey.')
                }}
                style={[primaryButton, { flex: undefined }]}
                disabled={saving}
              >
                <Text style={primaryButtonText}>
                  {saving
                    ? 'Saving...'
                    : drinkSugarChoice === 'sugar'
                    ? 'Add with sugar'
                    : drinkSugarChoice === 'honey'
                    ? 'Add with honey'
                    : 'Add drink'}
                </Text>
              </Pressable>

              <View style={{ marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Pressable
                  onPress={() => void openDrinkNutrition('search')}
                  style={[drinkOptionButton, saving && { opacity: 0.6 }]}
                  disabled={saving}
                >
                  <Text style={drinkOptionText}>Search food</Text>
                </Pressable>
                <Pressable
                  onPress={() => void openDrinkNutrition('barcode')}
                  style={[drinkOptionButton, saving && { opacity: 0.6 }]}
                  disabled={saving}
                >
                  <Text style={drinkOptionText}>Scan barcode</Text>
                </Pressable>
                <Pressable
                  onPress={() => void openDrinkNutrition('photo')}
                  style={[drinkOptionButton, saving && { opacity: 0.6 }]}
                  disabled={saving}
                >
                  <Text style={drinkOptionText}>Add by photo</Text>
                </Pressable>
                <Pressable
                  onPress={() => void openDrinkNutrition('favorites')}
                  style={[drinkOptionButton, saving && { opacity: 0.6 }]}
                  disabled={saving}
                >
                  <Text style={drinkOptionText}>Add from favorites</Text>
                </Pressable>
              </View>

              <Pressable onPress={() => setDrinkDetailOpen(false)} style={[secondaryButton, { flex: undefined, marginTop: 10 }]}>
                <Text style={secondaryButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={goalEditorOpen} animationType="fade" onRequestClose={() => setGoalEditorOpen(false)}>
        <View style={modalBackdrop}>
          <View style={modalCard}>
            <Text style={modalTitle}>Edit daily goal</Text>

            <TextInput
              value={goalAmountInput}
              onChangeText={setGoalAmountInput}
              keyboardType="decimal-pad"
              placeholder="Goal amount"
              placeholderTextColor="#8AA39D"
              style={[inputStyle, { marginTop: 10 }]}
            />

            <View style={{ marginTop: 8, flexDirection: 'row', gap: 8 }}>
              {(['ml', 'l', 'oz'] as const).map((unit) => (
                <Pressable key={unit} onPress={() => setGoalUnit(unit)} style={[chip, goalUnit === unit && chipActive]}>
                  <Text style={[chipText, goalUnit === unit && chipTextActive]}>{unit === 'l' ? 'L' : unit}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={{ marginTop: 10, color: theme.colors.muted, fontSize: 12 }}>
              The automatic goal estimates needs from your profile and exercise. It is not medical advice. Follow your clinician’s fluid limits.
            </Text>

            <Pressable onPress={() => void resetGoal()} style={[miniSecondaryButton, { marginTop: 10, alignSelf: 'flex-start' }]}>
              <Text style={miniSecondaryText}>Reset to recommended</Text>
            </Pressable>

            <View style={{ marginTop: 12, flexDirection: 'row', gap: 8 }}>
              <Pressable onPress={() => void saveGoal()} style={primaryButton} disabled={goalSaving}>
                <Text style={primaryButtonText}>{goalSaving ? 'Saving...' : 'Save Goal'}</Text>
              </Pressable>
              <Pressable onPress={() => setGoalEditorOpen(false)} style={secondaryButton}>
                <Text style={secondaryButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      <EntryActionsMenu
        visible={entryActions != null}
        onClose={() => setEntryActions(null)}
        actions={[
          { label: 'Edit entry time', icon: 'clock', onPress: () => entryActions && openTimeEditor(entryActions) },
          { label: 'Delete entry', icon: 'trash-2', destructive: true, onPress: () => entryActions && void deleteEntry(entryActions.id) },
        ]}
      />
    </Screen>
  )
}

const cardStyle = {
  backgroundColor: theme.colors.card,
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: theme.radius.lg,
  padding: 14,
}

const chip = {
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: 999,
  paddingHorizontal: 12,
  paddingVertical: 7,
  backgroundColor: theme.colors.card,
}

const chipActive = {
  borderColor: theme.colors.primary,
  backgroundColor: '#E8F5EB',
}

const chipText = {
  color: theme.colors.text,
  fontWeight: '700' as const,
}

const chipTextActive = {
  color: theme.colors.primary,
}

const inputStyle = {
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: theme.radius.md,
  backgroundColor: theme.colors.card,
  color: theme.colors.text,
  paddingHorizontal: 12,
  paddingVertical: 10,
  fontWeight: '700' as const,
}

const dateSegment = {
  height: 42,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  borderRadius: theme.radius.md,
  backgroundColor: '#E5E7EB',
  padding: 4,
}

const dateSegmentButton = {
  flex: 1,
  height: '100%' as const,
  borderRadius: theme.radius.sm,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 8,
}

const dateSegmentButtonActive = {
  backgroundColor: theme.colors.card,
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowRadius: 4,
  shadowOffset: { width: 0, height: 0 },
}

const dateSegmentText = {
  color: theme.colors.text,
  fontWeight: '600' as const,
  fontSize: 14,
}

const dateSegmentTextMuted = {
  color: theme.colors.muted,
  fontWeight: '700' as const,
  fontSize: 14,
}

const modalBackdrop = {
  flex: 1,
  backgroundColor: 'rgba(6, 17, 14, 0.35)',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  padding: 16,
}

const modalSheetBackdrop = {
  flex: 1,
  backgroundColor: 'rgba(6, 17, 14, 0.35)',
  justifyContent: 'flex-end' as const,
  paddingHorizontal: 14,
  paddingBottom: 18,
}

const modalCard = {
  width: '100%' as const,
  backgroundColor: theme.colors.card,
  borderRadius: 14,
  borderWidth: 1,
  borderColor: theme.colors.border,
  padding: 14,
}

const modalCardLarge = {
  width: '100%' as const,
  backgroundColor: theme.colors.card,
  borderRadius: 14,
  borderWidth: 1,
  borderColor: theme.colors.border,
  padding: 14,
  maxHeight: '90%' as const,
}

const drinkDetailSheet = {
  width: '100%' as const,
  backgroundColor: theme.colors.card,
  borderRadius: 18,
  borderWidth: 1,
  borderColor: theme.colors.border,
  padding: 16,
  maxHeight: '88%' as const,
}

const sheetHandle = {
  alignSelf: 'center' as const,
  width: 40,
  height: 5,
  borderRadius: 999,
  backgroundColor: '#CBD5E1',
  marginBottom: 14,
}

const sheetCloseButton = {
  width: 36,
  height: 36,
  borderRadius: 18,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
}

const sheetCloseText = {
  color: theme.colors.text,
  fontSize: 18,
  fontWeight: '700' as const,
}

const drinkDetailSummaryCard = {
  marginTop: 18,
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: 12,
  padding: 14,
  backgroundColor: theme.colors.card,
}

const modalTitle = {
  color: theme.colors.text,
  fontSize: 20,
  fontWeight: '700' as const,
}

const primaryButton = {
  flex: 1,
  borderRadius: 10,
  backgroundColor: theme.colors.primary,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingVertical: 10,
}

const primaryButtonText = {
  color: theme.colors.primaryText,
  fontWeight: '700' as const,
}

const secondaryButton = {
  flex: 1,
  borderRadius: 10,
  borderWidth: 1,
  borderColor: theme.colors.border,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingVertical: 10,
  backgroundColor: theme.colors.card,
}

const secondaryButtonText = {
  color: theme.colors.text,
  fontWeight: '600' as const,
}

const drinkOptionButton = {
  width: '48%' as const,
  minHeight: 48,
  borderRadius: 10,
  borderWidth: 1,
  borderColor: theme.colors.border,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 8,
  paddingVertical: 10,
  backgroundColor: theme.colors.card,
}

const drinkOptionText = {
  color: theme.colors.text,
  fontWeight: '600' as const,
  textAlign: 'center' as const,
}

const miniPrimaryButton = {
  borderRadius: 10,
  backgroundColor: theme.colors.primary,
  paddingHorizontal: 10,
  paddingVertical: 8,
}

const miniPrimaryText = {
  color: theme.colors.primaryText,
  fontWeight: '600' as const,
}

const miniSecondaryButton = {
  borderRadius: 10,
  borderWidth: 1,
  borderColor: theme.colors.border,
  paddingHorizontal: 10,
  paddingVertical: 8,
}

const miniSecondaryText = {
  color: theme.colors.text,
  fontWeight: '700' as const,
}

const miniDangerButton = {
  borderRadius: 10,
  borderWidth: 1,
  borderColor: '#FCA5A5',
  backgroundColor: '#FEF2F2',
  paddingHorizontal: 10,
  paddingVertical: 8,
}

const miniDangerText = {
  color: '#B91C1C',
  fontWeight: '700' as const,
}
