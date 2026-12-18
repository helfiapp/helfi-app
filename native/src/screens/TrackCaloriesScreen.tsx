import { incompleteNutrition } from '../lib/incompleteNutrition'
import { computeRecommendedTotals, recommendationNutritionError } from '../lib/recommendedNutrition'
import { NutrientCards } from '../components/NutrientCards'
import { requestFoodAnalysis } from '../lib/foodAnalysisRequest'
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  DeviceEventEmitter,
  Image,
  Modal,
  Platform,
  Pressable,
  Share,
  ScrollView,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native'
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { CameraView, useCameraPermissions, type BarcodeScanningResult, type BarcodeType } from 'expo-camera'
import * as ImagePicker from 'expo-image-picker'
import { MealPhotoSwitch, SavedMealPhoto } from '../components/DiaryPhoto'
import { activePhotoOwner, saveDiaryPhoto, type MealPhoto, type PhotoChoice } from '../lib/diaryPhoto'
import { prepareFoodPhotoForUpload } from '../lib/foodPhoto'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { API_BASE_URL } from '../config'
import { calculateDailyTargets } from '../lib/dailyTargets'
import { confirmFoodPhotoUse, requestAiDataSharingPermission } from '../lib/aiConsent'
import { buildNativeAuthHeaders } from '../lib/nativeAuthHeaders'
import { sortPlainFoodResults } from '../lib/plainFoodSearch'
import { parseRecipeAmount, chooseRecipeFood, measuredRecipeFood, recipePortionRatio } from '../lib/recipeNutrition'
import { materializeMealPortion, savedMealPortion } from '../lib/mealPortions'
import { roundTo, nullableNumber, nutritionServingMultiplier, sanitizeEntryTotals, hasNonZeroEntryTotals, extractTotalsFromDescriptionText, recalculateTotalsFromItems, normalizeFoodApiEntry } from '../lib/foodDiaryEntries'
import { mealPortionScale, portionMealItems, type MealPortionUnit } from '../lib/mealPortionEditor'
import { isFoodIdentityCompatible, suggestMealName } from '../lib/foodIdentity'
import { optionalNutrient, readOptionalNutrient, scaleOptionalNutrient, sumOptionalNutrients, roundOptionalNutrient } from '../lib/nutrientValues'
import { convertFoodAmount, parseFoodServing, liquidDensity, type FoodBaseUnit } from '../lib/foodUnits'
import { useAppMode } from '../state/AppModeContext'
import { useAppleHealthSync } from '../health/AppleHealthSyncProvider'
import { isAppleHealthSupportedDevice } from '../health/appleHealth'
import { Screen } from '../ui/Screen'
import { EntryActionsButton, EntryActionsMenu } from '../ui/EntryActionsMenu'
import { getThemeColors, theme as sharedTheme } from '../ui/theme'
import { useVoiceAssistant } from '../voice/VoiceAssistant'
import { VoiceAssistantIconButton } from '../voice/VoiceAssistantIconButton'
import { createVoiceActionReadGuard } from '../voice/voiceActionReadRefresh'
import { VOICE_CREDITS_CHANGED, matchesVoiceCreditChange, walletCreditBalance } from '../voice/voiceCreditSettlement'

// This diary uses fixed light surfaces. Keep Android text and its editors on
// the same palette; iOS retains its original adaptive colours.
const theme = Platform.OS === 'android' ? { ...sharedTheme, colors: getThemeColors('light') } : sharedTheme

type Nutrients = {
  calories?: number | null
  calories_kcal?: number | null
  protein?: number | null
  protein_g?: number | null
  carbs?: number | null
  carbs_g?: number | null
  fat?: number | null
  fat_g?: number | null
  fiber?: number | null
  fiber_g?: number | null
  sugar?: number | null
  sugar_g?: number | null
  saturatedFat?: number | null
  saturated_fat_g?: number | null
}

type FoodEntry = {
  id: string
  name: string
  label?: string | null
  meal: string | null
  category?: string | null
  description?: string | null
  localDate?: string | null
  nutrients?: Nutrients | null
  items?: any[] | null
  createdAt: string
  raw?: any
}

type WaterEntry = {
  id: string
  amount: number
  unit: string
  amountMl: number
  label?: string | null
  category?: string | null
  localDate?: string | null
  createdAt: string
}

type ExerciseType = {
  id: number
  name: string
  category: string
  intensity?: string | null
}

type ExerciseEntry = {
  id: string
  source?: string
  label: string
  durationMinutes: number
  distanceKm: number | null
  rawPayload?: { steps?: number | null; selectedSource?: { sourceId: string; sourceName: string } | null } | null
  calories: number
  startTime?: string | null
  exerciseType?: ExerciseType | null
}

type FavoriteMeal = {
  id: string
  name: string
  meal: string
  nutrients: {
    calories: number
    protein: number
    carbs: number
    fat: number
    fiber: number | null
    sugar: number | null
  }
  description?: string
  ingredients?: Array<{ name: string; amount: number; unit: string }>
  custom?: boolean
  items?: any[] | null
  createdAt?: string | number | null
  lastUsedAt?: string | number | null
  sourceId?: string | null
  method?: string | null
  raw?: any
}

type FavoritesListItem = {
  id: string
  label: string
  serving: string
  calories: number
  sourceTag: 'Favorite' | 'Custom' | 'Manual'
  createdAtMs: number
  lastUsedAtMs: number
  sortPriority: number
  favorite: FavoriteMeal | null
  entry: FoodEntry | null
  isSaved: boolean
}

type FavoriteNutrientKey = 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber' | 'sugar'

const FAVORITE_NUTRIENT_CARDS: Array<{
  key: FavoriteNutrientKey
  label: string
  bg: string
  border: string
  color: string
}> = [
  { key: 'calories', label: 'Calories', bg: '#FFF7ED', border: '#FED7AA', color: '#F97316' },
  { key: 'protein', label: 'Protein', bg: '#EFF6FF', border: '#BFDBFE', color: '#3B82F6' },
  { key: 'carbs', label: 'Carbs', bg: '#ECFDF5', border: '#A7F3D0', color: '#22C55E' },
  { key: 'fat', label: 'Fat', bg: '#F5F3FF', border: '#DDD6FE', color: '#8B5CF6' },
  { key: 'fiber', label: 'Fibre', bg: '#FEFCE8', border: '#FDE68A', color: '#EAB308' },
  { key: 'sugar', label: 'Sugar', bg: '#FDF2F8', border: '#FBCFE8', color: '#EC4899' },
]

const BARCODE_TYPES: BarcodeType[] = ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'code93', 'itf14', 'codabar']

function formatFavoriteNutrientValue(key: FavoriteNutrientKey, value: number | null, energyUnit: 'kcal' | 'kj') {
  if (value == null) return '—'
  if (!Number.isFinite(value)) return '—'
  const safeValue = value
  if (key === 'calories') {
    return energyUnit === 'kj' ? `${Math.round(safeValue * 4.184)} kJ` : String(Math.round(safeValue))
  }
  return `${formatNutrientGrams(safeValue)}g`
}

type FavoriteAdjustItem = {
  id: string
  name: string
  servingLabel: string
  servings: number
  amountInput: string
  amountUnit: FavoriteAmountUnit
  baseAmount: number | null
  baseUnit: FavoriteBaseUnit | null
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number | null
  sugar: number | null
  servingOptions?: SearchFoodServingOption[] | null
  selectedServingId?: string | null
  raw?: any
}

type FavoriteBaseUnit = FoodBaseUnit
type FavoriteBase = { amount: number; unit: FavoriteBaseUnit; density?: number | null }
type FavoriteAmountUnit = 'serving' | FavoriteBaseUnit

type SearchFoodSource = 'openfoodfacts' | 'usda' | 'fatsecret' | 'custom' | string

type SearchFoodServingOption = {
  id?: string | number
  label?: string | null
  serving_size?: string | null
  foodName?: string | null
  calories?: number | null
  protein_g?: number | null
  carbs_g?: number | null
  fat_g?: number | null
  fiber_g?: number | null
  sugar_g?: number | null
  grams?: number | null
  ml?: number | null
  unit?: 'g' | 'ml' | 'oz' | string | null
}

type SearchFoodItem = {
  id: string | number
  source?: SearchFoodSource | null
  name: string
  brand?: string | null
  serving_size?: string | null
  servings?: number | null
  servingOptions?: SearchFoodServingOption[] | null
  selectedServingId?: string | null
  barcode?: string | null
  __custom?: boolean
  quantity_g?: number | null
  calories?: number | null
  calories_kcal?: number | null
  protein_g?: number | null
  carbs_g?: number | null
  fat_g?: number | null
  fiber_g?: number | null
  sugar_g?: number | null
}

type RecommendedMeal = {
  id: string
  mealName: string
  why: string
  category: string
  createdAt?: string | number | null
  tags?: string[] | null
  totals?: {
    calories?: number | null
    protein?: number | null
    protein_g?: number | null
    carbs?: number | null
    carbs_g?: number | null
    fat?: number | null
    fat_g?: number | null
    fiber?: number | null
    fiber_g?: number | null
    sugar?: number | null
    sugar_g?: number | null
  } | null
  items: Array<{
    id?: string
    name: string
    serving_size?: string | null
    calories?: number | null
    protein_g?: number | null
    carbs_g?: number | null
    fat_g?: number | null
    fiber_g?: number | null
    sugar_g?: number | null
    servings: number
  }>
  recipe?: {
    servings?: number | null
    prepMinutes?: number | null
    cookMinutes?: number | null
    steps: string[]
  } | null
}

type ImportedRecipe = {
  manual?: boolean
  recommendationId?: string
  reason?: string
  title: string
  servings: number | null
  prepMinutes: number | null
  cookMinutes: number | null
  ingredients: string[]
  steps: string[]
  sourceUrl: string | null
}

const FAVORITES_KEY = 'helfi_native_food_favorites_v2'
const RECOMMENDED_EXPLAIN_KEY = 'helfi_native_recommended_explain_seen_v1'
const RECIPE_IMPORT_URL_CREDITS = 10
const RECIPE_IMPORT_PHOTO_CREDITS = 15

const recipeImportModeChip = {
  borderWidth: 1,
  borderColor: '#D1D5DB',
  borderRadius: 10,
  paddingHorizontal: 12,
  paddingVertical: 8,
  backgroundColor: theme.colors.card,
}

const recipeImportModeChipActive = {
  borderColor: '#267245',
  backgroundColor: '#267245',
}

const recipeImportModeChipText = {
  color: theme.colors.muted,
  fontSize: 14,
  fontWeight: '600' as const,
}

const recipeImportModeChipTextActive = {
  color: '#FFFFFF',
}

const recipeImportPrimaryButton = {
  flex: 0,
  minHeight: 46,
  borderRadius: 10,
  backgroundColor: '#267245',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 16,
  paddingVertical: 10,
}

const recipeImportPrimaryButtonText = {
  color: '#FFFFFF',
  fontSize: 14,
  fontWeight: '500' as const,
}

const recipeImportSecondaryButton = {
  flex: 0,
  minHeight: 46,
  borderRadius: 10,
  borderWidth: 1,
  borderColor: '#D1D5DB',
  backgroundColor: theme.colors.card,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 16,
  paddingVertical: 10,
}

const recipeImportSecondaryButtonText = {
  color: theme.colors.text,
  fontSize: 14,
  fontWeight: '500' as const,
}

const MEALS = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snacks', label: 'Snacks' },
  { key: 'uncategorized', label: 'Other' },
] as const

type DailyTargets = Record<'calories' | 'protein' | 'carbs' | 'fat' | 'fiber' | 'sugar', number | null>
const DEFAULT_TARGETS: DailyTargets = {
  calories: null, protein: null, carbs: null, fat: null, fiber: null, sugar: null,
}

const DEFAULT_FOOD_ICON_URI = `${API_BASE_URL}/mobile-assets/MOBILE%20ICONS/FOOD%20ICON.png`
const SWIPE_MENU_WIDTH = 96
const SWIPE_DELETE_WIDTH = 96
const DRINK_ICON_BY_LABEL: Record<string, string> = {
  water: `${API_BASE_URL}/mobile-assets/MOBILE%20ICONS/WATER.png`,
  coffee: `${API_BASE_URL}/mobile-assets/MOBILE%20ICONS/COFFEE.png`,
  tea: `${API_BASE_URL}/mobile-assets/MOBILE%20ICONS/TEA.png`,
  juice: `${API_BASE_URL}/mobile-assets/MOBILE%20ICONS/JUICE.png`,
  'hot chocolate': `${API_BASE_URL}/mobile-assets/MOBILE%20ICONS/HOT%20CHOCOLATE.png`,
  'soft drink': `${API_BASE_URL}/mobile-assets/MOBILE%20ICONS/SOFT%20DRINK.png`,
  alcohol: `${API_BASE_URL}/mobile-assets/MOBILE%20ICONS/ALCOHOL.png`,
}

function formatLocalDate(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function parseLocalDate(raw: string) {
  const [y, m, d] = String(raw || '').split('-').map((v) => Number(v))
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return new Date()
  return new Date(y, m - 1, d)
}

function shiftDate(raw: string, deltaDays: number) {
  const date = parseLocalDate(raw)
  date.setDate(date.getDate() + deltaDays)
  return formatLocalDate(date)
}

function isToday(raw: string) {
  return raw === formatLocalDate()
}

function formatDateLabel(raw: string) {
  if (isToday(raw)) return 'Today'
  const d = parseLocalDate(raw)
  if (Number.isNaN(d.getTime())) return raw
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}


function normalizeWaterLabel(label?: string | null) {
  const raw = String(label || '').toLowerCase()
  const withoutParens = raw.replace(/\([^)]*\)/g, '')
  const withoutSugarHints = withoutParens
    .replace(/\bwith\s+(?:sugar|honey)\b/g, '')
    .replace(/\bcontains\s+sugar\b/g, '')
    .replace(/\bsugar[-\s]?free\b/g, '')
    .replace(/\bno\s+sugar\b/g, '')
    .replace(/\bwith\s+no\s+sugar\b/g, '')
  return withoutSugarHints.replace(/\s+/g, ' ').trim()
}

function getFoodEntryIconUri(entry: FoodEntry) {
  const drinkType = normalizeWaterLabel(getFoodEntryDrinkMeta(entry).type)
  if (drinkType && DRINK_ICON_BY_LABEL[drinkType]) {
    return DRINK_ICON_BY_LABEL[drinkType]
  }

  const nameKey = normalizeWaterLabel(entry?.name || entry?.description || '')
  if (nameKey && DRINK_ICON_BY_LABEL[nameKey]) {
    return DRINK_ICON_BY_LABEL[nameKey]
  }

  return DEFAULT_FOOD_ICON_URI
}

function getFoodEntryDrinkMeta(entry: FoodEntry) {
  const nutrients: any =
    entry?.raw?.nutrients && typeof entry.raw.nutrients === 'object'
      ? entry.raw.nutrients
      : entry?.nutrients && typeof entry.nutrients === 'object'
      ? entry.nutrients
      : {}
  const firstItem = Array.isArray(entry?.items) && entry.items.length > 0 ? entry.items[0] : null
  const waterLogId = String(nutrients?.__waterLogId || firstItem?.__waterLogId || firstItem?.waterLogId || '').trim()
  const type = String(nutrients?.__drinkType || (entry?.nutrients as any)?.__drinkType || '').trim()
  const amount = numberOrZero(nutrients?.__drinkAmount)
  const unit = String(nutrients?.__drinkUnit || '').trim().toLowerCase()
  const amountMl = numberOrZero(nutrients?.__drinkAmountMl)
  return { waterLogId, type, amount, unit, amountMl }
}

function getFoodEntryDrinkAmountMl(entry: FoodEntry) {
  const meta = getFoodEntryDrinkMeta(entry)
  if (meta.amountMl > 0) return meta.amountMl
  if (meta.amount > 0) {
    if (meta.unit === 'l') return meta.amount * 1000
    if (meta.unit === 'oz') return meta.amount * 29.5735
    return meta.amount
  }
  return 0
}

function diaryEntryName(entry: FoodEntry) {
  const name = entry.name?.trim() || entry.description?.split('\n')[0]?.trim() || 'Meal entry'
  // Older drink names can end midway through a decimal serving. Keep the saved name intact.
  const incomplete = name.match(/^(.+ with (sugar|honey)) \([^)]*$/i)
  if (!incomplete) return name
  const description = entry.description?.split('\n')[0]?.trim()
  if (description?.startsWith(name) && description.endsWith(')')) return description
  const meta = entry.raw?.nutrients || entry.raw?.nutrition
  const amount = Number(meta?.__sweetenerAmount)
  const unit = meta?.__sweetenerUnit
  if (meta?.__sweetenerType === incomplete[2].toLowerCase() && Number.isFinite(amount) && amount > 0 && ['g', 'tsp', 'tbsp'].includes(unit)) {
    return `${incomplete[1]} (${amount} ${unit})`
  }
  return incomplete[1]
}

function formatFoodEntryDrinkAmount(entry: FoodEntry) {
  const meta = getFoodEntryDrinkMeta(entry)
  if (meta.amount > 0 && meta.unit) {
    const label = meta.unit === 'l' ? 'L' : meta.unit === 'oz' ? 'oz' : 'ml'
    return `${meta.amount} ${label}`
  }
  const amountMl = getFoodEntryDrinkAmountMl(entry)
  return amountMl > 0 ? formatWaterMl(amountMl) : ''
}

function ingredientSourceLabel(item: SearchFoodItem) {
  if (item?.__custom || String(item?.id || '').startsWith('custom:')) return 'Custom list'
  if (item?.source === 'usda') return 'USDA FoodData Central'
  if (item?.source === 'openfoodfacts') return 'OpenFoodFacts'
  if (item?.source === 'fatsecret') return 'FatSecret'
  return 'Best match'
}

function searchFoodDisplayName(item: SearchFoodItem) {
  const name = String(item?.name || '').trim()
  const brand = String(item?.brand || '').trim()
  if (!brand || name.toLowerCase().includes(brand.toLowerCase())) return name
  return `${name} - ${brand}`
}

function round1(n: number) {
  return Math.round(n * 10) / 10
}

function numberOrZero(value: any) {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return n
}

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function cleanRecipeLines(raw: string) {
  return String(raw || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function analyzedFoodLabelLooksBad(value: any) {
  const text = String(value || '').toLowerCase()
  return (
    /\b(no|not)\s+(visible\s+)?food\b/.test(text) ||
    /\bnot\s+(a\s+)?food\b/.test(text) ||
    /\bnon[-\s]?food\b/.test(text) ||
    /\b(cannot|can't|could not|unable to)\s+(identify|detect|find)\s+(any\s+)?food\b/.test(text)
  )
}

function photoReviewNotice(result: any) {
  return ['Not medical advice. Photos can miss allergens. Check labels or ask the food provider before eating.',
    result?.healthWarning, result?.alternatives, result?.dietWarning, result?.dietAlternatives,
    result?.nutritionNotice || 'Photo nutrition is an estimate. Check the food and portion amounts before saving.']
    .filter(value => typeof value === 'string' && value.trim()).join('\n\n')
}

function analyzedFoodHasNutrition(value: any) {
  // A complete photo result can include tiny garnishes and zero-calorie drinks.
  if (value?.nutritionCoversServing === true && Number.isFinite(value.calories) && value.calories >= 0 && String(value.name || '').trim()) return true
  const calories = numberOrZero(value?.calories ?? value?.calories_kcal)
  const protein = numberOrZero(value?.protein_g ?? value?.protein)
  const carbs = numberOrZero(value?.carbs_g ?? value?.carbs)
  const fat = numberOrZero(value?.fat_g ?? value?.fat)
  return calories > 5 || protein > 0.2 || carbs > 0.2 || fat > 0.2
}

function isUsableAnalyzedFood(value: any) {
  if (!value || typeof value !== 'object') return false
  const label = `${String(value?.name || '')} ${String(value?.serving_size || value?.description || '')}`
  return !analyzedFoodLabelLooksBad(label) && analyzedFoodHasNutrition(value)
}

function readNutrient(n: Nutrients | null | undefined, keys: Array<keyof Nutrients>) {
  for (const key of keys) {
    const value = Number((n || {})[key])
    if (Number.isFinite(value)) return value
  }
  return 0
}

function compareLabelAz(a: string, b: string) {
  return String(a || '').trim().toLowerCase().localeCompare(String(b || '').trim().toLowerCase())
}

function isCustomSearchItem(item: SearchFoodItem) {
  return Boolean(item?.__custom) || String(item?.id || '').startsWith('custom:') || item?.source === 'custom'
}

function sortSearchResultsAz(
  items: SearchFoodItem[],
  options?: { kind?: 'single' | 'packaged'; query?: string },
) {
  let filtered = Array.isArray(items) ? items : []
  if (options?.kind === 'single') {
    const token = String(options?.query || '').trim().toLowerCase().split(/\s+/).filter(Boolean)[0] || ''
    if (token) {
      const firstWordMatches = filtered.filter((item) => {
        const firstWord = String(item?.name || '').trim().toLowerCase().split(/\s+/).filter(Boolean)[0] || ''
        return firstWord.startsWith(token)
      })
      if (firstWordMatches.length > 0) filtered = firstWordMatches
    }
  }

  const sourcePriority = (item: SearchFoodItem) => {
    if (isCustomSearchItem(item)) return 0
    if (item?.source === 'usda') return 1
    if (item?.source === 'fatsecret') return 2
    if (item?.source === 'openfoodfacts') return 3
    return 4
  }

  if (options?.kind === 'single') {
    return sortPlainFoodResults(filtered, options?.query || '', sourcePriority)
  }

  return filtered
}

type EntryTotals = {
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number | null
  sugar: number | null
  satFat: number
}





function hasServingOptionMacroData(option: SearchFoodServingOption) {
  return (
    nullableNumber(option?.calories) != null &&
    nullableNumber(option?.protein_g) != null &&
    nullableNumber(option?.carbs_g) != null &&
    nullableNumber(option?.fat_g) != null
  )
}

function normalizeFavoriteServingOptions(raw: any): SearchFoodServingOption[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((option, index) => {
      const label = typeof option?.label === 'string' ? option.label.trim() : ''
      const servingSize = typeof option?.serving_size === 'string' ? option.serving_size.trim() : ''
      const originalLabel = (servingSize || label).trim()
      const grams = nullableNumber(option?.grams)
      const resolvedLabel = /^(?:oz|ounce|ounces|g|grams?)$/i.test(originalLabel) && grams != null && grams > 0
        ? `${grams} g` : originalLabel
      const displayLabel = /^(?:oz|ounce|ounces|g|grams?)$/i.test(label) && grams != null && grams > 0 ? `${grams} g` : label
      const id = String(option?.id || resolvedLabel || `serving-${index}`).trim()
      if (!id || !resolvedLabel) return null
      return {
        id,
        foodName: typeof option?.foodName === 'string' ? option.foodName : null,
        label: displayLabel || resolvedLabel,
        serving_size: resolvedLabel,
        calories: nullableNumber(option?.calories),
        protein_g: nullableNumber(option?.protein_g),
        carbs_g: nullableNumber(option?.carbs_g),
        fat_g: nullableNumber(option?.fat_g),
        fiber_g: nullableNumber(option?.fiber_g),
        sugar_g: nullableNumber(option?.sugar_g),
        grams: nullableNumber(option?.grams),
        ml: nullableNumber(option?.ml),
        unit: typeof option?.unit === 'string' ? option.unit : null,
      } as SearchFoodServingOption
    })
    .filter((option): option is SearchFoodServingOption => Boolean(option && hasServingOptionMacroData(option)))
}

function servingOptionDisplayLabel(option: SearchFoodServingOption) {
  return normalizeFavoriteLabel(option?.label || option?.serving_size || 'Serving') || 'Serving'
}

function findSelectedServingId(
  options: SearchFoodServingOption[],
  servingLabel: string,
  selectedServingId?: string | null,
) {
  const selected = String(selectedServingId || '').trim()
  if (selected && options.some((option) => String(option.id) === selected)) return selected
  const normalizedLabel = normalizeFavoriteLabel(servingLabel).toLowerCase()
  const match = options.find((option) => {
    const optionLabel = normalizeFavoriteLabel(option?.label || option?.serving_size || '').toLowerCase()
    return optionLabel && normalizedLabel && (optionLabel === normalizedLabel || normalizedLabel.includes(optionLabel))
  })
  return match ? String(match.id) : null
}

function parseServingGramsFromLabel(label?: string | null) {
  const match = String(label || '').match(/(\d+(?:\.\d+)?)\s*g\b/i)
  if (!match) return null
  const grams = Number(match[1])
  return Number.isFinite(grams) && grams > 0 ? grams : null
}

function parseServingBaseForFavorite(label?: string | null, name = ''): FavoriteBase | null {
  return parseFoodServing(String(label || ''), name)
}

function servingOptionBase(option: SearchFoodServingOption, name = ''): FavoriteBase | null {
  const grams = nullableNumber(option?.grams)
  if (grams && grams > 0) return { amount: grams, unit: 'g', density: liquidDensity(name) }
  const ml = nullableNumber(option?.ml)
  if (ml && ml > 0) return { amount: ml, unit: 'ml', density: liquidDensity(name) }
  return parseServingBaseForFavorite(option?.serving_size || option?.label || '', name)
}

function buildFallbackFavoriteServingOptions(item: FavoriteAdjustItem): SearchFoodServingOption[] {
  const base = favoriteBaseForItem(item)
  const currentLabel = normalizeFavoriteLabel(item.servingLabel || '1 serving') || '1 serving'
  const safeBaseAmount = base && Number.isFinite(base.amount) && base.amount > 0 ? base.amount : null
  const macros = {
    calories: Math.max(0, numberOrZero(item.calories)),
    protein_g: Math.max(0, numberOrZero(item.protein)),
    carbs_g: Math.max(0, numberOrZero(item.carbs)),
    fat_g: Math.max(0, numberOrZero(item.fat)),
    fiber_g: optionalNutrient(item.fiber),
    sugar_g: optionalNutrient(item.sugar),
  }
  const options: SearchFoodServingOption[] = [
    {
      id: `current-${item.id}`,
      label: currentLabel,
      serving_size: currentLabel,
      ...macros,
      grams: base?.unit === 'g' ? base.amount : null,
      ml: base?.unit === 'ml' ? base.amount : null,
      unit: base?.unit || null,
    },
  ]

  if (base?.unit === 'g' && safeBaseAmount) {
    ;[100, 1].forEach((grams) => {
      if (Math.abs(grams - safeBaseAmount) < 0.001) return
      const scale = grams / safeBaseAmount
      options.push({
        id: `fallback-${item.id}-${grams}g`,
        label: `${grams} g`,
        serving_size: `${grams} g`,
        calories: roundTo(macros.calories * scale, 2),
        protein_g: roundTo(macros.protein_g * scale, 2),
        carbs_g: roundTo(macros.carbs_g * scale, 2),
        fat_g: roundTo(macros.fat_g * scale, 2),
        fiber_g: roundOptionalNutrient(scaleOptionalNutrient(macros.fiber_g, scale), 2),
        sugar_g: roundOptionalNutrient(scaleOptionalNutrient(macros.sugar_g, scale), 2),
        grams,
        ml: null,
        unit: 'g',
      })
    })
  } else if (base?.unit === 'ml' && safeBaseAmount) {
    ;[100, 1].forEach((ml) => {
      if (Math.abs(ml - safeBaseAmount) < 0.001) return
      const scale = ml / safeBaseAmount
      options.push({
        id: `fallback-${item.id}-${ml}ml`,
        label: `${ml} ml`,
        serving_size: `${ml} ml`,
        calories: roundTo(macros.calories * scale, 2),
        protein_g: roundTo(macros.protein_g * scale, 2),
        carbs_g: roundTo(macros.carbs_g * scale, 2),
        fat_g: roundTo(macros.fat_g * scale, 2),
        fiber_g: roundOptionalNutrient(scaleOptionalNutrient(macros.fiber_g, scale), 2),
        sugar_g: roundOptionalNutrient(scaleOptionalNutrient(macros.sugar_g, scale), 2),
        grams: null,
        ml,
        unit: 'ml',
      })
    })
  }

  return normalizeFavoriteServingOptions(options)
}

function normalizeFavoriteAmountUnit(value: any, fallback: FavoriteAmountUnit = 'serving'): FavoriteAmountUnit {
  const raw = String(value || '').toLowerCase().trim()
  if (raw === 'g' || raw === 'gram' || raw === 'grams') return 'g'
  if (raw === 'ml' || raw === 'milliliter' || raw === 'millilitre') return 'ml'
  if (raw === 'fl oz' || raw === 'fluid ounce' || raw === 'fluid ounces') return 'fl oz'
  if (raw === 'oz' || raw === 'ounce' || raw === 'ounces') return 'oz'
  if (raw === 'serving' || raw === 'servings') return 'serving'
  return fallback
}

function formatFavoriteAmount(value: number) {
  if (!Number.isFinite(value) || value <= 0) return '1'
  if (Math.abs(value - Math.round(value)) < 0.001) return String(Math.round(value))
  return String(roundTo(value, 2))
}

function isOpenMeasurementServing(label?: string | null) {
  const raw = String(label || '').trim().toLowerCase().replace(/\bestimated\b/g, '').replace(/\s+/g, ' ').trim()
  return /^\d+(?:\.\d+)?\s*(?:g|grams?|ml|millilit(?:er|re)s?|(?:fl\s*)?oz|ounces?)$/.test(raw)
}

function convertFavoriteBaseAmount(value: number, from: FavoriteBaseUnit, to: FavoriteBaseUnit, density?: number | null) {
  return convertFoodAmount(value, from, to, density)
}

function favoriteAmountInBase(
  amount: number,
  unit: FavoriteAmountUnit,
  base: FavoriteBase | null,
) {
  if (!Number.isFinite(amount) || amount <= 0) return 0
  if (!base || !Number.isFinite(base.amount) || base.amount <= 0) return amount
  if (unit === 'serving') return amount * base.amount
  return convertFavoriteBaseAmount(amount, unit, base.unit, base.density)
}

function favoriteAmountFromServings(
  servings: number,
  unit: FavoriteAmountUnit,
  base: FavoriteBase | null,
) {
  const safeServings = Number.isFinite(servings) && servings > 0 ? servings : 1
  if (unit === 'serving') return safeServings
  if (!base || !Number.isFinite(base.amount) || base.amount <= 0) return safeServings
  return convertFavoriteBaseAmount(base.amount * safeServings, base.unit, unit, base.density)
}

function favoriteServingsFromAmount(
  amount: number,
  unit: FavoriteAmountUnit,
  base: FavoriteBase | null,
) {
  if (!Number.isFinite(amount) || amount <= 0) return 0
  if (unit === 'serving') return amount
  if (!base || !Number.isFinite(base.amount) || base.amount <= 0) return amount
  const inBase = favoriteAmountInBase(amount, unit, base)
  return Number.isFinite(inBase) && inBase > 0 ? inBase / base.amount : 0
}

function favoriteBaseForItem(item: FavoriteAdjustItem) {
  if (item.baseAmount && item.baseUnit) return { amount: item.baseAmount, unit: item.baseUnit, density: liquidDensity(item.name) }
  return parseServingBaseForFavorite(item.servingLabel, item.name)
}

function isLikelyLiquidFavoriteItem(item: FavoriteAdjustItem) {
  if (item.baseUnit === 'ml') return true
  const labels = [
    item.name,
    item.servingLabel,
    ...(Array.isArray(item.servingOptions) ? item.servingOptions.map((option) => option?.label || option?.serving_size || '') : []),
  ]
    .join(' ')
    .toLowerCase()
  return /\b(water|milk|juice|coffee|tea|smoothie|shake|soda|cola|drink|beverage|soup|broth|stock|oil|vinegar|sauce|cream|beer|wine)\b/.test(labels)
}

function favoriteAmountUnitOptions(item: FavoriteAdjustItem): FavoriteAmountUnit[] {
  const base = favoriteBaseForItem(item)
  if (!base) return ['serving']
  const prefix: FavoriteAmountUnit[] = isOpenMeasurementServing(item.servingLabel) ? [] : ['serving']
  const isVolume = base.unit === 'ml' || base.unit === 'fl oz'
  if (base.density != null) return [...prefix, 'g', 'ml', 'oz', 'fl oz']
  return isVolume ? [...prefix, 'ml', 'fl oz'] : [...prefix, 'g', 'oz']
}

function favoriteAmountUnitLabel(unit: FavoriteAmountUnit, item: FavoriteAdjustItem) {
  if (unit === 'serving') {
    const factor = nutritionServingMultiplier(item.raw)
    return factor > 1 ? `${formatFavoriteAmount(factor)} × ${item.servingLabel || 'serving'}` : item.servingLabel || 'serving'
  }
  return unit
}

function favoriteAmountStateFromRaw(raw: any, servingLabel: string, servings: number) {
  const name = String(raw?.name || '')
  const parsed = parseServingBaseForFavorite(servingLabel, name)
  const grams = nullableNumber(raw?.customGramsPerServing)
  const ml = nullableNumber(raw?.customMlPerServing)
  const volume = parsed?.unit === 'ml' || parsed?.unit === 'fl oz'
  const custom = volume ? ml : grams
  const base: FavoriteBase | null = parsed
    ? { ...parsed, amount: custom != null && custom > 0
        ? convertFoodAmount(custom, volume ? 'ml' : 'g', parsed.unit)
        : parsed.amount * nutritionServingMultiplier(raw) }
    : grams != null && grams > 0 ? { amount: grams, unit: 'g', density: liquidDensity(name) }
    : ml != null && ml > 0 ? { amount: ml, unit: 'ml', density: liquidDensity(name) } : null
  // Newer saved physical fields win over an older amount alias. Keep each
  // amount paired with its unit so stale grams cannot override saved ounces.
  const savedMeasurement = [
    { amount: raw?.__amount, unit: raw?.__unit },
    { amount: raw?.weightAmount, unit: raw?.weightUnit },
    { amount: raw?.amount, unit: raw?.amountUnit },
  ].find((measurement) => {
    const amount = nullableNumber(measurement.amount)
    return amount !== null && amount > 0 && String(measurement.unit || '').trim().length > 0
  })
  const rawUnitValue = savedMeasurement?.unit ?? raw?.__unit ?? raw?.weightUnit ?? raw?.amountUnit
  const hasRawUnit = rawUnitValue !== null && rawUnitValue !== undefined && String(rawUnitValue).trim().length > 0
  const rawUnit = hasRawUnit ? normalizeFavoriteAmountUnit(rawUnitValue, 'serving') : null
  const rawAmount = nullableNumber(savedMeasurement?.amount ?? raw?.__amount ?? raw?.weightAmount ?? raw?.amount)
  const preferredUnit =
    rawAmount && rawAmount > 0 && rawUnit
      ? rawUnit
      : base && isOpenMeasurementServing(servingLabel)
      ? base.unit
      : 'serving'
  const amount =
    rawAmount && rawAmount > 0 && rawUnit
      ? rawAmount
      : favoriteAmountFromServings(servings, preferredUnit, base)

  return {
    amountInput: formatFavoriteAmount(amount),
    amountUnit: preferredUnit,
    baseAmount: base?.amount ?? null,
    baseUnit: base?.unit ?? null,
  }
}

function favoriteAdjustPersistenceFields(entry: FavoriteAdjustItem) {
  const base = favoriteBaseForItem(entry)
  const amount = nullableNumber(entry.amountInput)
  const safeAmount = amount && amount > 0 ? amount : favoriteAmountFromServings(entry.servings, entry.amountUnit, base)
  const fields: any = {
    // The caller spreads the original row first; overwrite every amount alias
    // together so a later reopen cannot recover its stale pre-edit amount.
    amount: roundTo(safeAmount, 3),
    amountUnit: entry.amountUnit,
    __amount: roundTo(safeAmount, 3),
    __unit: entry.amountUnit,
    weightAmount: roundTo(safeAmount, 3),
    weightUnit: entry.amountUnit,
  }

  if (base?.unit === 'ml' || base?.unit === 'fl oz') {
    fields.customMlPerServing = roundTo(convertFoodAmount(base.amount, base.unit, 'ml'), 3)
    fields.customGramsPerServing = null
  } else if (base?.unit === 'oz') {
    fields.customGramsPerServing = roundTo(base.amount * 28.3495, 3)
    fields.customMlPerServing = null
  } else if (base?.unit === 'g') {
    fields.customGramsPerServing = roundTo(base.amount, 3)
    fields.customMlPerServing = null
  }

  return fields
}

function updateFavoriteAdjustItemAmount(item: FavoriteAdjustItem, value: string): FavoriteAdjustItem {
  const amount = Number(value)
  const base = favoriteBaseForItem(item)
  const servings = favoriteServingsFromAmount(amount, item.amountUnit, base)
  return {
    ...item,
    amountInput: value,
    servings: Math.max(0, roundTo(Number.isFinite(servings) ? servings : 0, 3)),
  }
}

function updateFavoriteAdjustItemUnit(item: FavoriteAdjustItem, unit: FavoriteAmountUnit): FavoriteAdjustItem {
  const options = favoriteAmountUnitOptions(item)
  const nextUnit = options.includes(unit) ? unit : options[0] || 'g'
  const base = favoriteBaseForItem(item)
  const amount = favoriteAmountFromServings(item.servings, nextUnit, base)
  return {
    ...item,
    amountUnit: nextUnit,
    amountInput: formatFavoriteAmount(amount),
  }
}

function servingOptionGrams(option: SearchFoodServingOption) {
  const grams = nullableNumber(option?.grams)
  if (grams && grams > 0) return grams
  return parseServingGramsFromLabel(option?.serving_size || option?.label || '')
}

function nextServingsForServingOption(item: FavoriteAdjustItem, option: SearchFoodServingOption) {
  const currentServings =
    Number.isFinite(Number(item.servings)) && Number(item.servings) > 0 ? Number(item.servings) : 1
  const currentLabel = String(item.servingLabel || '').toLowerCase()
  if (!currentLabel.includes('estimated')) return currentServings

  const currentGrams = parseServingGramsFromLabel(item.servingLabel)
  const optionGrams = servingOptionGrams(option)
  if (!currentGrams || !optionGrams) return currentServings
  return Math.max(0.25, roundTo((currentGrams * currentServings) / optionGrams, 2))
}

function applyServingOptionToFavoriteAdjustItem(
  item: FavoriteAdjustItem,
  option: SearchFoodServingOption,
  options: SearchFoodServingOption[],
) {
  const servingLabel = servingOptionDisplayLabel(option)
  const raw = item.raw && typeof item.raw === 'object' ? item.raw : {}
  const base = servingOptionBase(option, item.name) || parseServingBaseForFavorite(servingLabel, item.name)
  const amountUnit: FavoriteAmountUnit = base && isOpenMeasurementServing(servingLabel) ? base.unit : 'serving'
  const servings = item.amountUnit === 'serving' ? nextServingsForServingOption(item, option) : 1
  const amount = favoriteAmountFromServings(servings, amountUnit, base)
  return {
    ...item,
    servingLabel,
    servings,
    amountInput: formatFavoriteAmount(amount),
    amountUnit,
    baseAmount: base?.amount ?? null,
    baseUnit: base?.unit ?? null,
    calories: Math.max(0, numberOrZero(option?.calories)),
    protein: Math.max(0, numberOrZero(option?.protein_g)),
    carbs: Math.max(0, numberOrZero(option?.carbs_g)),
    fat: Math.max(0, numberOrZero(option?.fat_g)),
    fiber: optionalNutrient(option?.fiber_g),
    sugar: optionalNutrient(option?.sugar_g),
    servingOptions: options,
    selectedServingId: String(option.id),
    raw: {
      ...raw,
      serving_size: servingLabel,
      nutritionCoversServing: true,
      macroMultiplier: 1,
      multiplier: 1,
      selectedServingId: String(option.id),
      selectedServingFoodName: option.foodName || null,
      servingOptions: options,
      ...favoriteAdjustPersistenceFields({
        ...item,
        servingLabel,
        servings,
        amountInput: formatFavoriteAmount(amount),
        amountUnit,
        baseAmount: base?.amount ?? null,
        baseUnit: base?.unit ?? null,
      }),
      calories: Math.max(0, numberOrZero(option?.calories)),
      calories_kcal: Math.max(0, numberOrZero(option?.calories)),
      protein: Math.max(0, numberOrZero(option?.protein_g)),
      protein_g: Math.max(0, numberOrZero(option?.protein_g)),
      carbs: Math.max(0, numberOrZero(option?.carbs_g)),
      carbs_g: Math.max(0, numberOrZero(option?.carbs_g)),
      fat: Math.max(0, numberOrZero(option?.fat_g)),
      fat_g: Math.max(0, numberOrZero(option?.fat_g)),
      fiber: optionalNutrient(option?.fiber_g),
      fiber_g: optionalNutrient(option?.fiber_g),
      sugar: optionalNutrient(option?.sugar_g),
      sugar_g: optionalNutrient(option?.sugar_g),
    },
  }
}

function servingLookupForFavoriteAdjustItem(item: FavoriteAdjustItem) {
  const raw = item.raw && typeof item.raw === 'object' ? item.raw : {}
  let source = String(raw?.__source || raw?.source || raw?.foodSource || raw?.dataSource || '').toLowerCase().trim()
  const provenance = raw?.nutritionProvenance
  const provenanceId = source && String(provenance?.provider || '').toLowerCase().trim() === source ? provenance?.recordId : null
  let id = [raw?.__sourceId, provenanceId, raw?.foodId, raw?.fdcId, raw?.sourceId, raw?.id]
    .map((value) => value == null ? '' : String(value).trim()).find(Boolean) || ''
  const prefixed = id.match(/^(custom|usda|fatsecret):(.+)$/i)
  if (prefixed) {
    const provider = prefixed[1].toLowerCase()
    if (source && source !== provider) return null
    source = provider
    id = prefixed[2]
  }
  if (!source && raw?.__custom === true) source = 'custom'
  if (!source || !id) return null
  return { source, id }
}

function searchQueryForFavoriteAdjustItem(item: FavoriteAdjustItem) {
  const raw = item.raw && typeof item.raw === 'object' ? item.raw : {}
  const value =
    raw?.requestedName ||
    raw?.canonicalName ||
    raw?.foodName ||
    raw?.name ||
    raw?.label ||
    item.name ||
    ''
  return String(value)
    .toLowerCase()
    .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|half|a|an)\b/g, ' ')
    .replace(/\b\d+(?:\.\d+)?\s*(grams?|g|ounces?|oz|ml|millilitres?|milliliters?|cups?|slices?)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}











function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

function normalizeMacroSplit(raw: any) {
  if (!raw || typeof raw !== 'object') return null

  let proteinPct = Number(raw?.proteinPct)
  let carbPct = Number(raw?.carbPct)
  let fatPct = Number(raw?.fatPct)

  if (!Number.isFinite(proteinPct) && !Number.isFinite(carbPct) && !Number.isFinite(fatPct)) {
    return null
  }

  proteinPct = Number.isFinite(proteinPct) ? proteinPct : 0
  carbPct = Number.isFinite(carbPct) ? carbPct : 0
  fatPct = Number.isFinite(fatPct) ? fatPct : 0

  if (proteinPct > 1 || carbPct > 1 || fatPct > 1) {
    proteinPct /= 100
    carbPct /= 100
    fatPct /= 100
  }

  const total = proteinPct + carbPct + fatPct
  if (!Number.isFinite(total) || total <= 0) return null

  return {
    proteinPct: proteinPct / total,
    carbPct: carbPct / total,
    fatPct: fatPct / total,
  }
}

function buildDailyTargetsFromUserData(raw: any): DailyTargets {
  const source = raw?.data || raw || {}
  const weightKg =
    typeof source.weight === 'string'
      ? parseFloat(source.weight)
      : typeof source.weight === 'number'
        ? source.weight
        : null
  const heightCm =
    typeof source.height === 'string'
      ? parseFloat(source.height)
      : typeof source.height === 'number'
        ? source.height
        : null
  const goalsArray = Array.isArray(source.goals) ? source.goals : []
  const goalChoiceValue = typeof source.goalChoice === 'string' ? source.goalChoice.toLowerCase() : ''
  const useManualTargets = goalChoiceValue.includes('lose') || goalChoiceValue.includes('gain')

  const calculated = calculateDailyTargets({
    gender: source.gender,
    birthdate: source.birthdate || source.profileInfo?.dateOfBirth,
    weightKg: Number.isFinite(weightKg || NaN) ? weightKg : null,
    heightCm: Number.isFinite(heightCm || NaN) ? heightCm : null,
    dietTypes: source.dietTypes ?? source.dietType,
    exerciseFrequency: source.exerciseFrequency,
    goals: goalsArray,
    goalChoice: source.goalChoice,
    goalIntensity: source.goalIntensity,
    calorieTarget: useManualTargets ? source.goalCalorieTarget : null,
    macroSplit: useManualTargets ? normalizeMacroSplit(source.goalMacroSplit) : null,
    fiberTarget: useManualTargets ? source.goalFiberTarget : null,
    sugarMax: useManualTargets ? source.goalSugarMax : null,
    exerciseDurations: source.exerciseDurations,
    bodyType: source.bodyType,
    healthSituations: source.healthSituations,
    allergies: source.allergies,
    diabetesType: source.diabetesType,
  })

  const calories = roundOptionalNutrient(calculated.calories, 0)
  const protein = roundOptionalNutrient(calculated.protein, 0)
  const carbs = roundOptionalNutrient(calculated.carbs, 0)
  const fat = roundOptionalNutrient(calculated.fat, 0)
  const fiber = roundOptionalNutrient(calculated.fiber, 0)
  const sugar = roundOptionalNutrient(calculated.sugarMax, 0)

  return {
    calories,
    protein,
    carbs,
    fat,
    fiber,
    sugar,
  }
}

function formatNutrientGrams(value: number | null | undefined) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—'
  const scaled = value * 10
  return String(Math.round(scaled + Number.EPSILON * Math.max(1, Math.abs(scaled))) / 10)
}

function formatMacroAmount(value: number | null | undefined) {
  if (value == null) return '—'
  const numeric = Number(value)
  if (!Number.isFinite(numeric) || Math.abs(numeric) < 0.0001) return '0'
  const abs = Math.abs(numeric)
  const decimals = abs < 0.1 ? 2 : abs < 1 ? 1 : abs < 10 ? 1 : 0
  const fixed = numeric.toFixed(decimals)
  return fixed.replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1')
}

function mealLabel(meal: string) {
  const found = MEALS.find((m) => m.key === meal)
  return found ? found.label : 'Uncategorized'
}

function normalizeWaterMeal(raw?: string | null) {
  const value = String(raw || '').trim().toLowerCase()
  if (value === 'breakfast' || value === 'lunch' || value === 'dinner' || value === 'snacks') return value
  if (value === 'snack') return 'snacks'
  if (value === 'other' || value === 'uncategorized') return 'uncategorized'
  return 'uncategorized'
}

function formatWaterAmount(entry: WaterEntry) {
  const amount = numberOrZero(entry.amount)
  const unit = String(entry.unit || 'ml').toLowerCase()
  const label = unit === 'l' ? 'L' : unit === 'oz' ? 'oz' : 'ml'
  return `${amount} ${label}`
}

function formatWaterMl(value: number) {
  const ml = Math.max(0, numberOrZero(value))
  if (ml >= 1000) return `${Math.round(ml / 10) / 100} L`
  return `${Math.round(ml)} ml`
}

function formatCalories(value: number | null, unit: 'kcal' | 'kj') {
  if (value == null) return '—'
  if (unit === 'kj') {
    return `${Math.round(value * 4.184)} kJ`
  }
  return `${Math.round(value)} kcal`
}

function formatClockTime(raw?: string | null) {
  if (!raw) return ''
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

function foodEntryDisplayTimestampMs(entry: Pick<FoodEntry, 'createdAt' | 'localDate'>) {
  const recorded = new Date(entry.createdAt)
  const recordedMs = recorded.getTime()
  if (!Number.isFinite(recordedMs)) return 0
  if (!entry.localDate || !/^\d{4}-\d{2}-\d{2}$/.test(entry.localDate)) return recordedMs
  const [year, month, day] = entry.localDate.split('-').map(Number)
  // Match the website's local-day display without changing the saved timestamp.
  const displayed = new Date(
    year, month - 1, day,
    recorded.getHours(), recorded.getMinutes(), recorded.getSeconds(), recorded.getMilliseconds(),
  )
  if (displayed.getFullYear() !== year || displayed.getMonth() !== month - 1 || displayed.getDate() !== day) return recordedMs
  return displayed.getTime()
}

function formatEditorTime(raw?: string | null) {
  const date = raw ? new Date(raw) : new Date()
  if (Number.isNaN(date.getTime())) return '12:00'
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function editorTimeToDate(localDate: string, timeValue: string, fallback?: string | null) {
  const match = String(timeValue || '').match(/^([01]\d|2[0-3]):([0-5]\d)$/)
  if (!match) return fallback || new Date().toISOString()
  const [year, month, day] = String(localDate || formatLocalDate()).split('-').map(Number)
  if (![year, month, day].every(Number.isFinite)) return fallback || new Date().toISOString()
  const next = new Date(year, month - 1, day, Number(match[1]), Number(match[2]), 0, 0)
  return Number.isNaN(next.getTime()) ? fallback || new Date().toISOString() : next.toISOString()
}

function editorTimePickerDate(timeValue: string) {
  const next = new Date()
  const match = String(timeValue || '').match(/^([01]\d|2[0-3]):([0-5]\d)$/)
  if (match) next.setHours(Number(match[1]), Number(match[2]), 0, 0)
  return next
}

function makeFavoriteFromEntry(entry: FoodEntry): FavoriteMeal {
  const nutrients = entry.nutrients || {}
  return {
    id: `fav-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name: String(entry.name || 'Saved meal').trim(),
    meal: String(entry.meal || 'uncategorized'),
    description: String(entry.description || ''),
    nutrients: {
      calories: readNutrient(nutrients, ['calories', 'calories_kcal']),
      protein: readNutrient(nutrients, ['protein', 'protein_g']),
      carbs: readNutrient(nutrients, ['carbs', 'carbs_g']),
      fat: readNutrient(nutrients, ['fat', 'fat_g']),
      fiber: readOptionalNutrient(nutrients, ['fiber', 'fiber_g']),
      sugar: readOptionalNutrient(nutrients, ['sugar', 'sugar_g']),
    },
    custom: false,
    items: Array.isArray(entry.items) ? JSON.parse(JSON.stringify(entry.items)) : null,
    createdAt: entry.createdAt,
    raw: entry.raw || entry,
  }
}

function normalizeFavoriteLabel(value: any) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
}

function normalizeFavoriteKey(value: any) {
  return normalizeFavoriteLabel(value).toLowerCase()
}

function toTimestampMs(value: any) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim()) {
    const numeric = Number(value)
    if (Number.isFinite(numeric)) return numeric
    const parsed = new Date(value).getTime()
    if (Number.isFinite(parsed)) return parsed
  }
  if (value instanceof Date) {
    const parsed = value.getTime()
    if (Number.isFinite(parsed)) return parsed
  }
  return 0
}

function toValidTimestampMs(value: any) {
  const ts = toTimestampMs(value)
  return Number.isFinite(ts) && ts > 946684800000 ? ts : 0
}

function foodEntryRecencyMs(entry: FoodEntry | null | undefined) {
  const raw = entry?.raw && typeof entry.raw === 'object' ? entry.raw : {}
  const nutrition = raw?.nutrition && typeof raw.nutrition === 'object' ? raw.nutrition : {}
  const nutrients = raw?.nutrients && typeof raw.nutrients === 'object' ? raw.nutrients : {}
  const total = raw?.total && typeof raw.total === 'object' ? raw.total : {}
  const candidates = [
    raw?.__addedOrder,
    nutrition?.__addedOrder,
    nutrients?.__addedOrder,
    total?.__addedOrder,
    raw?.__sourceCreatedAt,
    nutrition?.__loggedAt,
    nutrients?.__loggedAt,
    total?.__loggedAt,
    raw?.createdAt,
    entry?.createdAt,
  ]
  for (const candidate of candidates) {
    const ts = toValidTimestampMs(candidate)
    if (ts > 0) return ts
  }
  return 0
}

function cloneFavoriteItems(raw: any) {
  if (Array.isArray(raw)) {
    try {
      return JSON.parse(JSON.stringify(raw))
    } catch {
      return raw
    }
  }
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : null
    } catch {
      return null
    }
  }
  return null
}

function favoriteTotalsFromRaw(raw: any) {
  const itemsTotals = recalculateTotalsFromItems(cloneFavoriteItems(raw?.items) || cloneFavoriteItems(raw?.ingredients))
  const storedTotals = sanitizeEntryTotals(raw?.nutrition || raw?.total || raw?.nourishment || raw?.nutrients)
  const parsedTotals = extractTotalsFromDescriptionText(raw?.description || raw?.label || raw?.name || '')
  if (hasNonZeroEntryTotals(itemsTotals)) return itemsTotals
  if (storedTotals && hasNonZeroEntryTotals(storedTotals)) return storedTotals
  return parsedTotals || storedTotals || itemsTotals || {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: null,
    sugar: null,
    satFat: 0,
  }
}

function looksLikeMealBuilderCreatedItemId(rawId: any) {
  const id = typeof rawId === 'string' ? rawId : ''
  if (!id) return false
  if (/^(openfoodfacts|usda|fatsecret):[^:]+:\d{9,}$/i.test(id)) return true
  if (/^ai:\d{9,}:[0-9a-f]+$/i.test(id)) return true
  if (/^edit:\d{9,}:[0-9a-f]+$/i.test(id)) return true
  return false
}

function isCustomFavoriteMeal(raw: any, items: any[] | null) {
  const isSingleIngredient = !Array.isArray(items) || items.length <= 1
  if (isSingleIngredient) return false
  if (raw?.custom === true || raw?.customMeal === true) return true
  const method = String(raw?.method || '').toLowerCase()
  if (method === 'combined' || method === 'meal-builder') return true
  return Array.isArray(items) && items.some((item) => looksLikeMealBuilderCreatedItemId(item?.id))
}

function favoriteServingLabel(favorite: FavoriteMeal | null | undefined) {
  const firstItem = Array.isArray(favorite?.items) ? favorite?.items?.[0] : null
  const direct =
    favorite?.raw?.serving ||
    favorite?.raw?.serving_size ||
    firstItem?.serving_size ||
    favorite?.description?.split(',').slice(1).join(',').trim()
  const cleaned = normalizeFavoriteLabel(direct)
  return cleaned || '1 serving'
}

function normalizeFavoriteMeal(raw: any): FavoriteMeal | null {
  if (!raw || typeof raw !== 'object') return null
  const originalRaw = raw
  raw = materializeMealPortion(raw)
  const items = cloneFavoriteItems(raw?.items) || cloneFavoriteItems(raw?.ingredients)
  const totals = favoriteTotalsFromRaw(raw)
  const name = normalizeFavoriteLabel(raw?.label || raw?.description || raw?.name || 'Favorite meal') || 'Favorite meal'
  return {
    id: String(raw?.id || `fav-${Date.now()}-${Math.random().toString(16).slice(2)}`),
    name,
    meal: String(raw?.meal || raw?.category || 'uncategorized').toLowerCase(),
    description: normalizeFavoriteLabel(raw?.description || raw?.label || raw?.name || ''),
    nutrients: {
      calories: Math.max(0, Math.round(Number(totals?.calories) || 0)),
      protein: Math.max(0, round1(Number(totals?.protein) || 0)),
      carbs: Math.max(0, round1(Number(totals?.carbs) || 0)),
      fat: Math.max(0, round1(Number(totals?.fat) || 0)),
      fiber: roundOptionalNutrient(totals?.fiber),
      sugar: roundOptionalNutrient(totals?.sugar),
    },
    ingredients: Array.isArray(raw?.ingredients)
      ? raw.ingredients
      : Array.isArray(items)
      ? items.map((item: any) => ({
          name: String(item?.name || item?.label || 'Ingredient').trim(),
          amount: Number(item?.amount ?? item?.servings ?? item?.__amount) || 1,
          unit: String(item?.unit || item?.weightUnit || item?.__unit || item?.serving_size || 'serving').trim(),
        }))
      : undefined,
    custom: isCustomFavoriteMeal(raw, items),
    items,
    createdAt: raw?.createdAt || null,
    lastUsedAt: raw?.lastUsedAt || raw?.lastUsed || raw?.recentlyUsedAt || null,
    sourceId: raw?.sourceId ? String(raw.sourceId) : null,
    method: raw?.method ? String(raw.method) : null,
    raw: originalRaw,
  }
}

function normalizeFavoriteList(raw: any): FavoriteMeal[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => normalizeFavoriteMeal(item))
    .filter((item): item is FavoriteMeal => Boolean(item))
}

function favoriteStorageRecord(favorite: FavoriteMeal) {
  const baseRaw = favorite?.raw && typeof favorite.raw === 'object' ? { ...favorite.raw } : {}
  const portion = savedMealPortion(baseRaw)
  const fullItems = portion ? cloneFavoriteItems(baseRaw.items) || cloneFavoriteItems(baseRaw.ingredients) : null
  const originalTotals = portion && fullItems?.length ? {
    calories: readNutrient(portion, ['calories', 'calories_kcal']),
    protein: readNutrient(portion, ['protein', 'protein_g']),
    carbs: readNutrient(portion, ['carbs', 'carbs_g']),
    fat: readNutrient(portion, ['fat', 'fat_g']),
    fiber: readOptionalNutrient(portion, ['fiber', 'fiber_g']),
    sugar: readOptionalNutrient(portion, ['sugar', 'sugar_g']),
  } : null
  const totals = originalTotals || {
    calories: Math.max(0, Math.round(Number(favorite?.nutrients?.calories) || 0)),
    protein: Math.max(0, round1(Number(favorite?.nutrients?.protein) || 0)),
    carbs: Math.max(0, round1(Number(favorite?.nutrients?.carbs) || 0)),
    fat: Math.max(0, round1(Number(favorite?.nutrients?.fat) || 0)),
    fiber: roundOptionalNutrient(favorite?.nutrients?.fiber),
    sugar: roundOptionalNutrient(favorite?.nutrients?.sugar),
  }
  return {
    ...baseRaw,
    id: favorite.id,
    sourceId: favorite.sourceId || baseRaw?.sourceId || null,
    label: favorite.name,
    description: favorite.description || favorite.name,
    meal: favorite.meal,
    category: favorite.meal,
    nutrition: { ...(savedMealPortion(baseRaw) || baseRaw?.nutrition || {}), ...totals },
    total: { ...(savedMealPortion(baseRaw) || baseRaw?.total || {}), ...totals },
    items: fullItems || (Array.isArray(favorite.items) ? favorite.items : baseRaw?.items || null),
    customMeal: favorite.custom === true,
    createdAt: favorite.createdAt || baseRaw?.createdAt || Date.now(),
    lastUsedAt: favorite.lastUsedAt || baseRaw?.lastUsedAt || null,
    method: favorite.method || baseRaw?.method || (favorite.custom ? 'meal-builder' : 'text'),
  }
}

function linkedFavoriteIdFromEntry(entry: FoodEntry | null | undefined) {
  const raw = entry?.raw && typeof entry.raw === 'object' ? entry.raw : null
  const nutrition = raw?.nutrients && typeof raw.nutrients === 'object' ? raw.nutrients : null
  const total = raw?.total && typeof raw.total === 'object' ? raw.total : null
  const fromNutrition = typeof nutrition?.__favoriteId === 'string' ? String(nutrition.__favoriteId).trim() : ''
  if (fromNutrition) return fromNutrition
  return typeof total?.__favoriteId === 'string' ? String(total.__favoriteId).trim() : ''
}

function buildFavoriteAdjustItems(item: FavoritesListItem, wholeMeal = false): FavoriteAdjustItem[] {
  const source = item.favorite || item.entry
  const fullItems = wholeMeal && savedMealPortion(source?.raw) ? cloneFavoriteItems(source?.raw?.items) || cloneFavoriteItems(source?.raw?.ingredients) : null
  const rawItems = fullItems || (Array.isArray(source?.items) ? source.items : [])
  if (rawItems.length > 0) {
    return rawItems.map((raw: any, index: number) => {
      const servingOptions = normalizeFavoriteServingOptions(raw?.servingOptions)
      const servingLabel = normalizeFavoriteLabel(raw?.serving_size || raw?.unit || raw?.weightUnit || '1 serving') || '1 serving'
      const servings = Number.isFinite(Number(raw?.servings)) && Number(raw?.servings) > 0 ? Number(raw.servings) : 1
      const amountState = favoriteAmountStateFromRaw(raw, servingLabel, servings)
      return {
        id: String(raw?.id || raw?.foodId || `${item.id}-${index}`),
        name: String(raw?.name || raw?.label || `Ingredient ${index + 1}`).trim(),
        servingLabel,
        servings,
        ...amountState,
        calories: Math.max(0, Number(raw?.calories ?? raw?.calories_kcal) || 0),
        protein: Math.max(0, Number(raw?.protein_g ?? raw?.protein) || 0),
        carbs: Math.max(0, Number(raw?.carbs_g ?? raw?.carbs) || 0),
        fat: Math.max(0, Number(raw?.fat_g ?? raw?.fat) || 0),
        fiber: readOptionalNutrient(raw, ['fiber_g', 'fiber']),
        sugar: readOptionalNutrient(raw, ['sugar_g', 'sugar']),
        servingOptions,
        selectedServingId: findSelectedServingId(servingOptions, servingLabel, raw?.selectedServingId),
        raw: { ...raw, servingOptions },
      }
    })
  }
  const sourceTotals = wholeMeal && savedMealPortion(source?.raw)
    ? (() => {
        const stored = savedMealPortion(source?.raw)!
        const scale = Number(stored.__portionScale) || 1
        return {
          calories: readNutrient(stored, ['calories', 'calories_kcal']) / scale,
          protein: readNutrient(stored, ['protein', 'protein_g']) / scale,
          carbs: readNutrient(stored, ['carbs', 'carbs_g']) / scale,
          fat: readNutrient(stored, ['fat', 'fat_g']) / scale,
          fiber: scaleOptionalNutrient(readOptionalNutrient(stored, ['fiber', 'fiber_g']), 1 / scale),
          sugar: scaleOptionalNutrient(readOptionalNutrient(stored, ['sugar', 'sugar_g']), 1 / scale),
        }
      })()
    : item.favorite?.nutrients || item.entry?.nutrients || {
    calories: item.calories,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: null,
    sugar: null,
  }
  return [
    {
      id: `${item.id}-portion`,
      name: item.label,
      servingLabel: item.serving || '1 serving',
      servings: 1,
      ...favoriteAmountStateFromRaw({ name: item.label }, item.serving || '1 serving', 1),
      calories: Math.max(0, Number(sourceTotals?.calories) || 0),
      protein: Math.max(0, Number(sourceTotals?.protein) || 0),
      carbs: Math.max(0, Number(sourceTotals?.carbs) || 0),
      fat: Math.max(0, Number(sourceTotals?.fat) || 0),
      fiber: optionalNutrient(sourceTotals?.fiber),
      sugar: optionalNutrient(sourceTotals?.sugar),
      raw: null,
    },
  ]
}

function buildFavoriteAdjustItemFromSearchFood(item: SearchFoodItem): FavoriteAdjustItem {
  const servingOptions = normalizeFavoriteServingOptions(item?.servingOptions)
  const servingLabel = normalizeFavoriteLabel(item?.serving_size || '1 serving') || '1 serving'
  const servings = Number.isFinite(Number(item?.servings)) && Number(item?.servings) > 0 ? Number(item.servings) : 1
  const amountState = favoriteAmountStateFromRaw(item, servingLabel, servings)
  return {
    id: String(item?.id || `search-${Date.now()}-${Math.random().toString(16).slice(2)}`),
    name: String(item?.name || 'Ingredient').trim() || 'Ingredient',
    servingLabel,
    servings,
    ...amountState,
    calories: Math.max(0, Number(item?.calories ?? item?.calories_kcal) || 0),
    protein: Math.max(0, Number(item?.protein_g) || 0),
    carbs: Math.max(0, Number(item?.carbs_g) || 0),
    fat: Math.max(0, Number(item?.fat_g) || 0),
    fiber: optionalNutrient(item?.fiber_g),
    sugar: optionalNutrient(item?.sugar_g),
    servingOptions,
    selectedServingId: findSelectedServingId(servingOptions, servingLabel, item?.selectedServingId),
    raw: { ...item, servingOptions },
  }
}

function calculateFavoriteAdjustTotals(items: FavoriteAdjustItem[]) {
  return items.reduce(
    (acc, item) => {
      const servings = Number.isFinite(Number(item?.servings)) && Number(item.servings) > 0 ? Number(item.servings) : 1
      const factor = servings * nutritionServingMultiplier(item.raw)
      acc.calories += Math.max(0, Number(item?.calories) || 0) * factor
      acc.protein += Math.max(0, Number(item?.protein) || 0) * factor
      acc.carbs += Math.max(0, Number(item?.carbs) || 0) * factor
      acc.fat += Math.max(0, Number(item?.fat) || 0) * factor
      acc.fiber = sumOptionalNutrients(acc.fiber, scaleOptionalNutrient(item?.fiber, factor))
      acc.sugar = sumOptionalNutrients(acc.sugar, scaleOptionalNutrient(item?.sugar, factor))
      return acc
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 as number | null, sugar: 0 as number | null },
  )
}

function buildFavoritesListItemFromFavorite(favorite: FavoriteMeal): FavoritesListItem {
  const createdAtMs = toTimestampMs(favorite?.createdAt)
  const lastUsedAtMs = Math.max(toTimestampMs(favorite?.lastUsedAt), createdAtMs)
  return {
    id: `favorite-only-${favorite.id}`,
    label: normalizeFavoriteLabel(favorite?.name || favorite?.description || 'Favorite meal') || 'Favorite meal',
    serving: favoriteServingLabel(favorite),
    calories: Math.max(0, Math.round(Number(favorite?.nutrients?.calories) || 0)),
    sourceTag: favorite?.custom ? 'Custom' : 'Favorite',
    createdAtMs,
    lastUsedAtMs,
    sortPriority: 1,
    favorite,
    entry: null,
    isSaved: true,
  }
}

function isMealDiaryEntry(entry: FoodEntry | null | undefined) {
  if (!entry) return false
  const items = Array.isArray(entry.items) ? entry.items : []
  const raw = entry.raw && typeof entry.raw === 'object' ? entry.raw : {}
  const nutrients = entry.nutrients && typeof entry.nutrients === 'object' ? (entry.nutrients as any) : {}
  return (
    items.length > 1 ||
    raw?.customMeal === true ||
    raw?.nutrients?.customMeal === true ||
    raw?.nutrients?.__voiceBuiltMeal === true ||
    nutrients?.customMeal === true ||
    nutrients?.__voiceBuiltMeal === true ||
    String(raw?.method || raw?.nutrients?.method || nutrients?.method || '').toLowerCase() === 'meal-builder'
  )
}

function buildFavoritesListItemFromEntry(entry: FoodEntry): FavoritesListItem {
  const createdAtMs = foodEntryRecencyMs(entry)
  const label = normalizeFavoriteLabel(entry?.name || entry?.description || 'Meal') || 'Meal'
  return {
    id: `entry-editor-${entry.id}`,
    label,
    serving: Array.isArray(entry.items) && entry.items.length > 1 ? `${entry.items.length} ingredients` : '1 serving',
    calories: Math.max(0, Math.round(readNutrient(entry.nutrients, ['calories', 'calories_kcal']))),
    sourceTag: isMealDiaryEntry(entry) ? 'Custom' : 'Manual',
    createdAtMs,
    lastUsedAtMs: createdAtMs,
    sortPriority: 2,
    favorite: null,
    entry,
    isSaved: false,
  }
}

function buildFavoriteShareText(item: FavoritesListItem, adjustItems?: FavoriteAdjustItem[]) {
  const lines = [item.label, '']
  const ingredients = Array.isArray(adjustItems) && adjustItems.length > 0 ? adjustItems : buildFavoriteAdjustItems(item)
  const totals = calculateFavoriteAdjustTotals(ingredients)
  lines.push(`Calories: ${Math.round(totals.calories)} kcal`)
  lines.push(`Protein: ${formatNutrientGrams(totals.protein)} g`)
  lines.push(`Carbs: ${formatNutrientGrams(totals.carbs)} g`)
  lines.push(`Fat: ${formatNutrientGrams(totals.fat)} g`)
  lines.push(`Fibre: ${formatNutrientGrams(totals.fiber)} g`)
  lines.push(`Sugar: ${formatNutrientGrams(totals.sugar)} g`)
  if (ingredients.length > 0) {
    lines.push('', 'Ingredients:')
    ingredients.forEach((entry) => {
      lines.push(`- ${formatMacroAmount(entry.servings)} x ${entry.servingLabel} ${entry.name}`.trim())
    })
  }
  return lines.join('\n').trim()
}

// Bind writes to the day and account where the action began. A delayed
// favourite, exercise or water response must never populate a different day.
function useDiaryDayValue<T>(scope: { current: number }, initial: T) {
  const [state, setState] = useState({ scope, value: initial })
  if (scope !== state.scope) setState({ scope, value: initial })
  const update = useCallback((change: React.SetStateAction<T>) => {
    setState(previous => {
      if (previous.scope !== scope) return previous
      const value = typeof change === 'function' ? (change as (old: T) => T)(previous.value) : change
      return { scope, value }
    })
  }, [scope])
  return [state.scope === scope ? state.value : initial, update] as const
}

export function TrackCaloriesScreen() {
  const healthSync = useAppleHealthSync()
  const navigation = useNavigation<any>()
  const route = useRoute<any>()
  const { mode, session, signOut } = useAppMode()
  const { openVoiceAssistant } = useVoiceAssistant()
  const insets = useSafeAreaInsets()
  const { width: windowWidth } = useWindowDimensions()
  const importRecipeWide = windowWidth >= 640
  const [cameraPermission, requestCameraPermission] = useCameraPermissions()

  const authHeaders = useMemo(() => {
    if (mode !== 'signedIn' || !session?.token) return null
    return buildNativeAuthHeaders(session.token, { includeCookie: true })
  }, [mode, session?.token])

  const [selectedDate, setSelectedDate] = useState(formatLocalDate())
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [energyUnit, setEnergyUnit] = useState<'kcal' | 'kj'>('kcal')
  const [dailyTargets, setDailyTargets] = useState<DailyTargets>(DEFAULT_TARGETS)
  const [summarySlideIndex, setSummarySlideIndex] = useState(0)
  const summarySwipeStartRef = useRef<{ x: number; y: number } | null>(null)
  const entrySwipeMetaRef = useRef<Record<string, { startX: number; startY: number; swiping: boolean; hasMoved: boolean }>>({})
  const entrySwipeBlockPressRef = useRef<Record<string, boolean>>({})
  const loadRequestIdRef = useMemo(() => ({ current: 0 }), [mode, session?.user?.id, selectedDate])
  useLayoutEffect(() => {
    if (loadRequestIdRef.current < 0) loadRequestIdRef.current = 0
    return () => { loadRequestIdRef.current = -1 }
  }, [loadRequestIdRef])
  const healthExerciseRevisionRef = useRef(0)
  const ingredientSearchRequestIdRef = useRef(0)

  const [loading, setLoading] = useDiaryDayValue(loadRequestIdRef, true)
  const [dayStatus, setDayStatus] = useDiaryDayValue<'loading' | 'ready' | 'failed' | 'stale'>(loadRequestIdRef, 'loading')
  const onDayResult = useCallback((ok: boolean) => {
    setDayStatus(previous => ok ? 'ready' : previous === 'ready' || previous === 'stale' ? 'stale' : 'failed')
  }, [setDayStatus])
  const [saving, setSaving] = useState(false)
  const [analysingPhoto, setAnalysingPhoto] = useState<string | null>(null)
  const [entries, setEntries] = useDiaryDayValue<FoodEntry[]>(loadRequestIdRef, [])
  const [waterEntries, setWaterEntries] = useDiaryDayValue<WaterEntry[]>(loadRequestIdRef, [])
  const [exerciseEntries, setExerciseEntries] = useDiaryDayValue<ExerciseEntry[]>(loadRequestIdRef, [])
  const [exerciseCalories, setExerciseCalories] = useDiaryDayValue(loadRequestIdRef, 0)
  const [creditsRemaining, setCreditsRemaining] = useState<number | null>(null)
  const [creditsPercentUsed, setCreditsPercentUsed] = useState(0)
  const creditReadGuardRef = useRef(createVoiceActionReadGuard())
  const creditAccountId = mode === 'signedIn' ? session?.user?.id : undefined
  const creditReadIdentity = creditAccountId && session?.token ? `${creditAccountId}:${session.token}` : null
  creditReadGuardRef.current.setAccount(creditReadIdentity)
  useEffect(() => {
    creditReadGuardRef.current.mount()
    return () => creditReadGuardRef.current.unmount()
  }, [])
  useEffect(() => {
    setCreditsRemaining(null)
    setCreditsPercentUsed(0)
  }, [creditAccountId])
  const refreshCreditBalance = useCallback(async () => {
    if (!session?.token) return
    const ticket = creditReadGuardRef.current.begin(creditReadIdentity, 'credits')
    if (!ticket) return
    try {
      const response = await fetch(`${API_BASE_URL}/api/credit/status`, {
        headers: buildNativeAuthHeaders(session.token), signal: ticket.signal,
      })
      if (!response.ok) return
      const value = walletCreditBalance(await response.json())
      if (!ticket.isCurrent() || !value) return
      setCreditsRemaining(value.remaining)
      if (value.percentUsed !== undefined) setCreditsPercentUsed(value.percentUsed)
    } catch { /* A failed refresh leaves the last verified balance visible. */ }
    finally { ticket.finish() }
  }, [creditReadIdentity, session?.token])
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(VOICE_CREDITS_CHANGED, (payload: unknown) => {
      if (matchesVoiceCreditChange(payload, creditAccountId)) void refreshCreditBalance()
    })
    return () => subscription.remove()
  }, [creditAccountId, refreshCreditBalance])
  const [foodAnalysisUsageCount, setFoodAnalysisUsageCount] = useState(0)
  const [foodAnalysisUsageLabel, setFoodAnalysisUsageLabel] = useState<'monthly' | 'total'>('monthly')
  const [foodAnalysisCostPerUse, setFoodAnalysisCostPerUse] = useState(10)

  const [entryMenu, setEntryMenu] = useState<FoodEntry | null>(null)
  const [waterEntryMenu, setWaterEntryMenu] = useState<WaterEntry | null>(null)
  const [exerciseEntryMenu, setExerciseEntryMenu] = useState<ExerciseEntry | null>(null)
  const [entrySwipeOffsets, setEntrySwipeOffsets] = useState<Record<string, number>>({})
  const [swipeMenuEntryId, setSwipeMenuEntryId] = useState<string | null>(null)
  const [moveEntryTarget, setMoveEntryTarget] = useState<FoodEntry | null>(null)
  const [moveEntryMeal, setMoveEntryMeal] = useState('breakfast')
  const [sectionMenuMeal, setSectionMenuMeal] = useState<string | null>(null)
  const [topAddCategoryOpen, setTopAddCategoryOpen] = useState(false)
  const [topAddOptionsOpen, setTopAddOptionsOpen] = useState(false)
  const [topAddMeal, setTopAddMeal] = useState('breakfast')
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [accountName, setAccountName] = useState('User')
  const [accountEmail, setAccountEmail] = useState('')
  const [accountImage, setAccountImage] = useState<string | null>(null)
  const [expandedMeals, setExpandedMeals] = useState<Record<string, boolean>>({
    breakfast: true,
    lunch: true,
    dinner: false,
    snacks: false,
    uncategorized: false,
  })

  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<FoodEntry | null>(null)
  const [editName, setEditName] = useState('')
  const [editMeal, setEditMeal] = useState('breakfast')
  const [editCalories, setEditCalories] = useState('')
  const [editProtein, setEditProtein] = useState('')
  const [editCarbs, setEditCarbs] = useState('')
  const [editFat, setEditFat] = useState('')
  const [editFiber, setEditFiber] = useState('')
  const [editSugar, setEditSugar] = useState('')

  const [favorites, setFavorites] = useState<FavoriteMeal[]>([])
  const [favoritesOpen, setFavoritesOpen] = useState(false)
  const [favoritesTab, setFavoritesTab] = useState<'all' | 'favorites' | 'custom'>('favorites')
  const [favoritesSearch, setFavoritesSearch] = useState('')
  const [favoritesTargetMeal, setFavoritesTargetMeal] = useState('breakfast')
  const [favoritesUsageMode, setFavoritesUsageMode] = useState<'diary' | 'editor'>('diary')
  const [favoritesLibraryEntries, setFavoritesLibraryEntries] = useState<FoodEntry[]>([])
  const [favoritesLibraryLoading, setFavoritesLibraryLoading] = useState(false)
  const [favoriteActionItem, setFavoriteActionItem] = useState<FavoritesListItem | null>(null)
  const [favoritePreviewItem, setFavoritePreviewItem] = useState<FavoritesListItem | null>(null)
  const [favoriteAdjustItem, setFavoriteAdjustItem] = useState<FavoritesListItem | null>(null)
  const [favoriteAdjustItems, setFavoriteAdjustItems] = useState<FavoriteAdjustItem[]>([])
  const [favoriteEditItem, setFavoriteEditItem] = useState<FavoritesListItem | null>(null)
  const [favoriteEditItems, setFavoriteEditItems] = useState<FavoriteAdjustItem[]>([])
  const [favoriteEditName, setFavoriteEditName] = useState('')
  const [favoriteEditTime, setFavoriteEditTime] = useState('12:00')
  const [favoriteEditTimePickerOpen, setFavoriteEditTimePickerOpen] = useState(false)
  const [favoriteEditIngredientsExpanded, setFavoriteEditIngredientsExpanded] = useState(false)
  const [favoriteEditExpandedItemId, setFavoriteEditExpandedItemId] = useState<string | null>(null)
  const [favoriteEditServingPickerItemId, setFavoriteEditServingPickerItemId] = useState<string | null>(null)
  const [favoriteEditServingLoadingId, setFavoriteEditServingLoadingId] = useState<string | null>(null)
  const [favoriteEditSearchKind, setFavoriteEditSearchKind] = useState<'single' | 'packaged'>('packaged')
  const [favoriteEditSearchQuery, setFavoriteEditSearchQuery] = useState('')
  const [favoriteEditReplaceItemId, setFavoriteEditReplaceItemId] = useState<string | null>(null)
  const favoriteEditScrollRef = useRef<ScrollView | null>(null)
  const favoriteEditSearchTopRef = useRef(0)
  const [favoriteEditSearchResults, setFavoriteEditSearchResults] = useState<SearchFoodItem[]>([])
  const editorSearchId = useRef(0)
  const resetEditorSearch = () => {
    editorSearchId.current++
    setFavoriteEditSearchLoading(false)
    setFavoriteEditSearchResults([])
    setFavoriteEditSearchError('')
  }
  const [favoriteEditSearchLoading, setFavoriteEditSearchLoading] = useState(false)
  const [favoriteEditSearchError, setFavoriteEditSearchError] = useState('')
  const [favoriteEditPortionControlEnabled, setFavoriteEditPortionControlEnabled] = useState(false)
  const [favoriteEditPortionAmount, setFavoriteEditPortionAmount] = useState('1')
  const [favoriteEditPortionUnit, setFavoriteEditPortionUnit] = useState<MealPortionUnit>('serving')
  const [favoriteEditRecipeServings, setFavoriteEditRecipeServings] = useState(1)
  const [favoriteEditSavedScale, setFavoriteEditSavedScale] = useState<number | null>(null)
  const [favoriteEditPortionChoice, setFavoriteEditPortionChoice] = useState<'whole' | 'half' | 'custom'>('whole')
  const [favoriteEditPhotoLoading, setFavoriteEditPhotoLoading] = useState(false)
  const [favoriteEditMissingReportOpen, setFavoriteEditMissingReportOpen] = useState(false)
  const [favoriteEditMissingReportName, setFavoriteEditMissingReportName] = useState('')
  const [favoriteEditMissingReportBrand, setFavoriteEditMissingReportBrand] = useState('')
  const [favoriteEditMissingReportSize, setFavoriteEditMissingReportSize] = useState('')
  const [favoriteEditMissingReportNotes, setFavoriteEditMissingReportNotes] = useState('')
  const [favoriteEditMissingReportBusy, setFavoriteEditMissingReportBusy] = useState(false)
  const [favoriteEditMissingReportDone, setFavoriteEditMissingReportDone] = useState(false)
  const [favoriteEditMissingReportError, setFavoriteEditMissingReportError] = useState('')
  const [favoriteRenameItem, setFavoriteRenameItem] = useState<FavoritesListItem | null>(null)
  const [favoriteRenameValue, setFavoriteRenameValue] = useState('')
  const [photoNotice, setPhotoNotice] = useState('')
  const [mealBuilderOpen, setMealBuilderOpen] = useState(false)
  const [mealPhoto, setMealPhoto] = useState<PhotoChoice | null>(null)
  useEffect(() => {
    if (!mealBuilderOpen || mode !== 'signedIn' || mealPhoto?.owner !== session?.user?.id || mealPhoto?.day !== selectedDate) {
      setMealPhoto(null)
    }
  }, [mealBuilderOpen, mode, session?.user?.id, selectedDate, mealPhoto])
  const [mealRecipe, setMealRecipe] = useState<ImportedRecipe | null>(null)
  const [recipeServingsEaten, setRecipeServingsEaten] = useState('')
  const recipeServingsAppliedRef = useRef(1)
  const [importRecipeOpen, setImportRecipeOpen] = useState(false)
  const [importRecipeTargetMeal, setImportRecipeTargetMeal] = useState('lunch')
  const importingRecipe = useRef(false)
  const [savingEditor, setSavingEditor] = useState(false)
  const editorPending = useRef(false)
  const [saveRecipeCopy, setSaveRecipeCopy] = useState(false)
  const [importRecipeMode, setImportRecipeMode] = useState<'url' | 'photo'>('url')
  const [importRecipeUrl, setImportRecipeUrl] = useState('')
  const [importRecipePhotoAssets, setImportRecipePhotoAssets] = useState<ImagePicker.ImagePickerAsset[]>([])
  const [importRecipeLoading, setImportRecipeLoading] = useState(false)
  const [importRecipeError, setImportRecipeError] = useState('')
  const [importRecipe, setImportRecipe] = useState<ImportedRecipe | null>(null)
  const [importRecipeTitle, setImportRecipeTitle] = useState('')
  const [importRecipeServings, setImportRecipeServings] = useState('')
  const [importRecipeIngredientsText, setImportRecipeIngredientsText] = useState('')
  const [importRecipeStepsText, setImportRecipeStepsText] = useState('')

  const [ingredientOpen, setIngredientOpen] = useState(false)
  const [ingredientTargetMeal, setIngredientTargetMeal] = useState('breakfast')
  const [ingredientKind, setIngredientKind] = useState<'single' | 'packaged'>('packaged')
  const [ingredientQuery, setIngredientQuery] = useState('')
  const [ingredientLoading, setIngredientLoading] = useState(false)
  const [ingredientError, setIngredientError] = useState('')
  const [ingredientResults, setIngredientResults] = useState<SearchFoodItem[]>([])

  const [barcodeOpen, setBarcodeOpen] = useState(false)
  const [barcodeUsageMode, setBarcodeUsageMode] = useState<'diary' | 'editor'>('diary')
  const [barcodeTargetMeal, setBarcodeTargetMeal] = useState('breakfast')
  const [barcodeCode, setBarcodeCode] = useState('')
  const [barcodeLoading, setBarcodeLoading] = useState(false)
  const [barcodeFood, setBarcodeFood] = useState<SearchFoodItem | null>(null)
  const [barcodeFlashOn, setBarcodeFlashOn] = useState(false)
  const [barcodeManualInputOpen, setBarcodeManualInputOpen] = useState(false)
  const [barcodeCameraError, setBarcodeCameraError] = useState('')
  const [barcodeLabelOpen, setBarcodeLabelOpen] = useState(false)
  const [barcodeLabelName, setBarcodeLabelName] = useState('')
  const [barcodeLabelBrand, setBarcodeLabelBrand] = useState('')
  const [barcodeLabelServing, setBarcodeLabelServing] = useState('')
  const [barcodeLabelCalories, setBarcodeLabelCalories] = useState('')
  const [barcodeLabelProtein, setBarcodeLabelProtein] = useState('')
  const [barcodeLabelCarbs, setBarcodeLabelCarbs] = useState('')
  const [barcodeLabelFat, setBarcodeLabelFat] = useState('')
  const [barcodeLabelFiber, setBarcodeLabelFiber] = useState('')
  const [barcodeLabelSugar, setBarcodeLabelSugar] = useState('')
  const barcodeScanLockRef = useRef(false)
  const barcodeRequestRef = useRef<{ cancelled: boolean } | null>(null)

  const [recommendedOpen, setRecommendedOpen] = useState(false)
  const [recommendedLoading, setRecommendedLoading] = useState(false)
  const [recommendedTab, setRecommendedTab] = useState<'ingredients' | 'recipe' | 'reason'>('ingredients')
  const [recommendedTargetMeal, setRecommendedTargetMeal] = useState('lunch')
  const [recommendedMeal, setRecommendedMeal] = useState<RecommendedMeal | null>(null)
  const recommendationScroll = useRef<ScrollView>(null)
  const recommendationRequest = useRef(0)
  const recommendationBusy = useRef(false)
  const [servingInput, setServingInput] = useState<{ index: number; text: string } | null>(null)
  const [recommendedHistory, setRecommendedHistory] = useState<RecommendedMeal[]>([])
  const [recommendedCostCredits, setRecommendedCostCredits] = useState(10)
  const [recommendedError, setRecommendedError] = useState('')
  const [recommendedExplainOpen, setRecommendedExplainOpen] = useState(false)
  const [recommendedExplainSeen, setRecommendedExplainSeen] = useState(false)
  const [recommendedSavingFavorite, setRecommendedSavingFavorite] = useState(false)
  const [recommendedExpandedIngredientIndex, setRecommendedExpandedIngredientIndex] = useState<number | null>(null)

  const [copyMode, setCopyMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [copiedEntries, setCopiedEntries] = useState<FoodEntry[]>([])

  const [combineOpen, setCombineOpen] = useState(false)
  const [combineTargetMeal, setCombineTargetMeal] = useState('lunch')
  const [combineName, setCombineName] = useState('')
  const [combineIds, setCombineIds] = useState<string[]>([])

  const [waterEditOpen, setWaterEditOpen] = useState(false)
  const [waterEditId, setWaterEditId] = useState('')
  const [waterEditAmount, setWaterEditAmount] = useState('')
  const [waterEditUnit, setWaterEditUnit] = useState<'ml' | 'l' | 'oz'>('ml')

  const [exerciseOpen, setExerciseOpen] = useState(false)
  const [exerciseEditId, setExerciseEditId] = useState<string | null>(null)
  const [exerciseTypes, setExerciseTypes] = useState<ExerciseType[]>([])
  const [exerciseTypeSearch, setExerciseTypeSearch] = useState('')
  const [exerciseCategoryFilter, setExerciseCategoryFilter] = useState('')
  const [exerciseTypeId, setExerciseTypeId] = useState<number | null>(null)
  const [exerciseDuration, setExerciseDuration] = useState('30')
  const [exerciseDistance, setExerciseDistance] = useState('')
  const [exerciseDistanceUnit, setExerciseDistanceUnit] = useState<'km' | 'mi'>('km')
  const [exerciseStartTime, setExerciseStartTime] = useState('')
  const [exerciseCaloriesPreview, setExerciseCaloriesPreview] = useState<number | null>(null)
  const [exerciseCaloriesOverride, setExerciseCaloriesOverride] = useState('')

  const profileInitial = useMemo(() => {
    const source = String(accountName || accountEmail || session?.user?.name || session?.user?.email || 'U').trim()
    return source ? source.charAt(0).toUpperCase() : 'U'
  }, [accountEmail, accountName, session?.user?.email, session?.user?.name])

  const groupedByMeal = useMemo(() => {
    const map: Record<string, FoodEntry[]> = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
      uncategorized: [],
    }
    for (const entry of entries) {
      const key = String(entry.meal || entry.category || 'uncategorized').toLowerCase()
      if (!map[key]) map.uncategorized.push(entry)
      else map[key].push(entry)
    }
    return map
  }, [entries])

  const linkedWaterLogIds = useMemo(() => {
    const ids = new Set<string>()
    for (const entry of entries) {
      const waterLogId = getFoodEntryDrinkMeta(entry).waterLogId
      if (waterLogId) ids.add(waterLogId)
    }
    return ids
  }, [entries])

  const waterEntriesByMeal = useMemo(() => {
    const map: Record<string, WaterEntry[]> = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
      uncategorized: [],
    }
    for (const entry of waterEntries) {
      if (linkedWaterLogIds.has(String(entry.id))) continue
      const key = normalizeWaterMeal(entry.category)
      map[key].push(entry)
    }
    return map
  }, [linkedWaterLogIds, waterEntries])

  const totals = useMemo(() => {
    const all = entries.reduce(
      (acc, entry) => {
        const n = entry.nutrients || {}
        acc.calories += readNutrient(n, ['calories', 'calories_kcal'])
        acc.protein += readNutrient(n, ['protein', 'protein_g'])
        acc.carbs += readNutrient(n, ['carbs', 'carbs_g'])
        acc.fat += readNutrient(n, ['fat', 'fat_g'])
        acc.fiber = sumOptionalNutrients(acc.fiber, readOptionalNutrient(n, ['fiber', 'fiber_g']))
        acc.sugar = sumOptionalNutrients(acc.sugar, readOptionalNutrient(n, ['sugar', 'sugar_g']))
        acc.satFat += readNutrient(n, ['saturatedFat', 'saturated_fat_g'])
        return acc
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 as number | null, sugar: 0 as number | null, satFat: 0 },
    )

    const healthyFat = Math.max(0, all.fat - all.satFat)

    return {
      calories: Math.round(all.calories),
      protein: round1(all.protein),
      carbs: round1(all.carbs),
      fat: round1(all.fat),
      fiber: roundOptionalNutrient(all.fiber),
      sugar: roundOptionalNutrient(all.sugar),
      satFat: round1(all.satFat),
      healthyFat: round1(healthyFat),
    }
  }, [entries])

  const sectionMacroTotals = useMemo(() => {
    const next: Record<
      string,
      { calories: number; missing: number; protein: number; carbs: number; fat: number }
    > = {}
    for (const meal of MEALS) {
      const base = { calories: 0, missing: 0, protein: 0, carbs: 0, fat: 0 }
      for (const entry of groupedByMeal[meal.key]) {
        const nutrients = entry.nutrients || {}
        const calories = readOptionalNutrient(nutrients, ['calories', 'calories_kcal'])
        if (calories == null) base.missing += 1
        else base.calories += calories
        base.protein += readNutrient(nutrients, ['protein', 'protein_g'])
        base.carbs += readNutrient(nutrients, ['carbs', 'carbs_g'])
        base.fat += readNutrient(nutrients, ['fat', 'fat_g'])
      }
      next[meal.key] = {
        calories: base.calories,
        missing: base.missing,
        protein: round1(base.protein),
        carbs: round1(base.carbs),
        fat: round1(base.fat),
      }
    }
    return next
  }, [groupedByMeal])

  const sectionWaterTotals = useMemo(() => {
    const next: Record<string, number> = {}
    for (const meal of MEALS) {
      const visibleWaterMl = (waterEntriesByMeal[meal.key] || []).reduce(
        (sum, entry) => sum + Math.max(0, numberOrZero(entry.amountMl)),
        0,
      )
      const foodDrinkMl = (groupedByMeal[meal.key] || []).reduce(
        (sum, entry) => sum + Math.max(0, getFoodEntryDrinkAmountMl(entry)),
        0,
      )
      next[meal.key] = visibleWaterMl + foodDrinkMl
    }
    return next
  }, [groupedByMeal, waterEntriesByMeal])

  const macroTargetsWithExercise = useMemo(() => {
    const base = {
      protein: optionalNutrient(dailyTargets.protein),
      carbs: optionalNutrient(dailyTargets.carbs),
      fat: optionalNutrient(dailyTargets.fat),
      fiber: optionalNutrient(dailyTargets.fiber),
      sugar: optionalNutrient(dailyTargets.sugar),
    }

    const extraCalories = Math.max(0, Number(exerciseCalories) || 0)
    if (extraCalories <= 0 || base.protein == null || base.carbs == null || base.fat == null) return base

    const proteinCals = base.protein * 4
    const carbCals = base.carbs * 4
    const fatCals = base.fat * 9
    const totalMacroCals = proteinCals + carbCals + fatCals
    if (totalMacroCals <= 0) return base

    const proteinShare = proteinCals / totalMacroCals
    const carbShare = carbCals / totalMacroCals
    const fatShare = fatCals / totalMacroCals

    return {
      ...base,
      protein: round1(base.protein + (extraCalories * proteinShare) / 4),
      carbs: round1(base.carbs + (extraCalories * carbShare) / 4),
      fat: round1(base.fat + (extraCalories * fatShare) / 9),
    }
  }, [dailyTargets, exerciseCalories])

  const fatSplit = useMemo(() => {
    const totalFat = Math.max(0, totals.fat)
    const bad = clamp(Math.max(0, totals.satFat), 0, totalFat)
    const good = clamp(Math.max(0, totals.healthyFat), 0, totalFat - bad)
    const unclear = Math.max(0, round1(totalFat - good - bad))
    return {
      good: round1(good),
      bad: round1(bad),
      unclear,
    }
  }, [totals.fat, totals.healthyFat, totals.satFat])

  const usedKcal = useMemo(() => {
    if (dayStatus === 'failed' || dayStatus === 'loading') return null
    if (Number.isFinite(totals.calories) && totals.calories > 0) {
      return Math.max(0, Math.round(totals.calories))
    }

    const macroCalories = totals.protein * 4 + totals.carbs * 4 + totals.fat * 9
    if (Number.isFinite(macroCalories) && macroCalories > 0) {
      return Math.max(0, Math.round(macroCalories))
    }
    return Math.max(0, Math.round(totals.calories))
  }, [dayStatus, totals.calories, totals.carbs, totals.fat, totals.protein])

  const dailyAllowanceKcal = useMemo(() => {
    return dailyTargets.calories == null ? null : Math.max(0, Math.round(dailyTargets.calories + Math.max(0, exerciseCalories)))
  }, [dailyTargets.calories, exerciseCalories])

  const remainingKcal = useMemo(() => {
    return dailyAllowanceKcal == null || usedKcal == null ? null : Math.max(0, Math.round(dailyAllowanceKcal - usedKcal))
  }, [dailyAllowanceKcal, usedKcal])

  const macroRows = useMemo(
    () => [
      {
        key: 'protein',
        label: 'Protein',
        consumed: totals.protein,
        target: macroTargetsWithExercise.protein,
        unit: 'g',
        color: '#EF4444',
      },
      {
        key: 'carbs',
        label: 'Carbs',
        consumed: totals.carbs,
        target: macroTargetsWithExercise.carbs,
        unit: 'g',
        color: '#22C55E',
      },
      {
        key: 'fat',
        label: 'Fat',
        consumed: totals.fat,
        target: macroTargetsWithExercise.fat,
        unit: 'g',
        color: '#6366F1',
      },
      {
        key: 'fiber',
        label: 'Fibre',
        consumed: totals.fiber,
        target: macroTargetsWithExercise.fiber,
        unit: 'g',
        color: '#12ADC9',
      },
      {
        key: 'sugar',
        label: 'Sugar',
        consumed: totals.sugar,
        target: macroTargetsWithExercise.sugar,
        unit: 'g',
        color: '#F97316',
      },
    ],
    [macroTargetsWithExercise, totals.carbs, totals.fat, totals.fiber, totals.protein, totals.sugar],
  )

  const creditsBarPercent = useMemo(() => {
    return clamp(100 - creditsPercentUsed, 0, 100)
  }, [creditsPercentUsed])

  const favoritesForList = useMemo(() => {
    const favoritesById = new Map<string, FavoriteMeal>()
    const favoritesByLabel = new Map<string, FavoriteMeal>()
    const favoritesBySourceId = new Map<string, FavoriteMeal>()
    favorites.forEach((favorite) => {
      const id = String(favorite?.id || '').trim()
      const key = normalizeFavoriteKey(favorite?.name || favorite?.description || '')
      const sourceId = String(favorite?.sourceId || favorite?.raw?.sourceId || '').trim()
      if (id) favoritesById.set(id, favorite)
      if (key && !favoritesByLabel.has(key)) favoritesByLabel.set(key, favorite)
      if (sourceId && !favoritesBySourceId.has(sourceId)) favoritesBySourceId.set(sourceId, favorite)
    })

    const favoriteLastUsedFromLibrary = new Map<string, number>()
    const stampFavoriteLastUsedFromLibrary = (favorite: FavoriteMeal | null | undefined, ts: number) => {
      const favoriteId = String(favorite?.id || '').trim()
      if (!favoriteId || !Number.isFinite(ts) || ts <= 0) return
      const current = Number(favoriteLastUsedFromLibrary.get(favoriteId) || 0)
      if (ts > current) favoriteLastUsedFromLibrary.set(favoriteId, ts)
    }
    const matchFavoriteForEntry = (entry: FoodEntry) => {
      const linkedFavoriteId = String(entry?.raw?.nutrients?.__favoriteId || entry?.raw?.total?.__favoriteId || '').trim()
      const entrySourceId = String(entry?.raw?.sourceId || '').trim()
      return (
        (linkedFavoriteId && favoritesById.get(linkedFavoriteId)) ||
        (entrySourceId && favoritesBySourceId.get(entrySourceId)) ||
        favoritesByLabel.get(normalizeFavoriteKey(entry?.name || entry?.description || '')) ||
        null
      )
    }
    const resolveFavoriteLastUsedAtMs = (favorite: FavoriteMeal) => {
      const createdAtMs = toTimestampMs(favorite?.createdAt)
      const savedLastUsedAtMs = toTimestampMs(favorite?.lastUsedAt)
      const libraryLastUsedAtMs = Number(favoriteLastUsedFromLibrary.get(String(favorite?.id || '').trim()) || 0)
      return Math.max(savedLastUsedAtMs, libraryLastUsedAtMs, createdAtMs)
    }

    const allRawItems: FavoritesListItem[] = favoritesLibraryEntries.map((entry) => {
      const matchedFavorite = matchFavoriteForEntry(entry)
      const entryLabel = normalizeFavoriteLabel(matchedFavorite?.name || entry?.name || entry?.description || 'Meal') || 'Meal'
      const entryCreatedAtMs = foodEntryRecencyMs(entry)
      stampFavoriteLastUsedFromLibrary(matchedFavorite, entryCreatedAtMs)
      const entryCustom =
        Boolean(matchedFavorite?.custom) ||
        entry?.raw?.customMeal === true ||
        String(entry?.raw?.method || '').toLowerCase() === 'combined' ||
        String(entry?.raw?.method || '').toLowerCase() === 'meal-builder'
      return {
        id: `entry-${entry.id}`,
        label: entryLabel,
        serving: favoriteServingLabel(matchedFavorite || makeFavoriteFromEntry(entry)),
        calories: Math.max(0, Math.round(Number(entry?.nutrients?.calories) || 0)),
        sourceTag: matchedFavorite ? 'Favorite' : entryCustom ? 'Custom' : 'Manual',
        createdAtMs: entryCreatedAtMs,
        lastUsedAtMs: entryCreatedAtMs,
        sortPriority: 2,
        favorite: matchedFavorite,
        entry,
        isSaved: Boolean(matchedFavorite),
      }
    })

    const dedupedByLabel = new Map<string, FavoritesListItem>()
    allRawItems.forEach((item) => {
      const key = normalizeFavoriteKey(item.label)
      if (!key) return
      if (!dedupedByLabel.has(key)) {
        dedupedByLabel.set(key, item)
        return
      }
      const existing = dedupedByLabel.get(key)!
      if (item.lastUsedAtMs >= existing.lastUsedAtMs) {
        dedupedByLabel.set(key, item)
      }
    })

    const allItems = Array.from(dedupedByLabel.values())
    const usedFavoriteKeys = new Set(allItems.map((item) => normalizeFavoriteKey(item.label)).filter(Boolean))
    const usedFavoriteIds = new Set(allItems.map((item) => String(item?.favorite?.id || '').trim()).filter(Boolean))

    favorites.forEach((favorite) => {
      const key = normalizeFavoriteKey(favorite?.name || favorite?.description || '')
      if ((favorite.id && usedFavoriteIds.has(String(favorite.id))) || (key && usedFavoriteKeys.has(key))) return
      const createdAtMs = toTimestampMs(favorite?.createdAt)
      const lastUsedAtMs = resolveFavoriteLastUsedAtMs(favorite)
      allItems.push({
        id: `favorite-${favorite.id}`,
        label: normalizeFavoriteLabel(favorite?.name || favorite?.description || 'Favorite meal') || 'Favorite meal',
        serving: favoriteServingLabel(favorite),
        calories: Math.max(0, Math.round(Number(favorite?.nutrients?.calories) || 0)),
        sourceTag: favorite?.custom ? 'Custom' : 'Favorite',
        createdAtMs,
        lastUsedAtMs,
        sortPriority: 1,
        favorite,
        entry: null,
        isSaved: true,
      })
    })

    const favoriteItems: FavoritesListItem[] = favorites.map((favorite) => {
      const createdAtMs = toTimestampMs(favorite?.createdAt)
      const lastUsedAtMs = resolveFavoriteLastUsedAtMs(favorite)
      return {
        id: `favorite-only-${favorite.id}`,
        label: normalizeFavoriteLabel(favorite?.name || favorite?.description || 'Favorite meal') || 'Favorite meal',
        serving: favoriteServingLabel(favorite),
        calories: Math.max(0, Math.round(Number(favorite?.nutrients?.calories) || 0)),
        sourceTag: favorite?.custom ? 'Custom' : 'Favorite',
        createdAtMs,
        lastUsedAtMs,
        sortPriority: 1,
        favorite,
        entry: null,
        isSaved: true,
      }
    })

    const customItems = favoriteItems.filter((item) => item.favorite?.custom)
    const query = favoritesSearch.trim().toLowerCase()
    const filterBySearch = (item: FavoritesListItem) => {
      if (!query) return true
      return (
        item.label.toLowerCase().includes(query) ||
        item.serving.toLowerCase().includes(query) ||
        item.sourceTag.toLowerCase().includes(query)
      )
    }
    const sortItems = (items: FavoritesListItem[]) =>
      [...items].sort((a, b) => {
        if (a.sortPriority !== b.sortPriority) return b.sortPriority - a.sortPriority
        if (a.lastUsedAtMs !== b.lastUsedAtMs) return b.lastUsedAtMs - a.lastUsedAtMs
        return b.createdAtMs - a.createdAtMs
      })

    if (favoritesTab === 'favorites') return sortItems(favoriteItems.filter(filterBySearch))
    if (favoritesTab === 'custom') return sortItems(customItems.filter(filterBySearch))
    return sortItems(allItems.filter(filterBySearch))
  }, [favorites, favoritesLibraryEntries, favoritesSearch, favoritesTab])

  const favoritePreviewItems = useMemo(
    () => (favoritePreviewItem ? buildFavoriteAdjustItems(favoritePreviewItem) : []),
    [favoritePreviewItem],
  )

  const favoritePreviewTotals = useMemo(
    () => calculateFavoriteAdjustTotals(favoritePreviewItems),
    [favoritePreviewItems],
  )

  const favoriteEditWholeGrams = useMemo(() => {
    if (!favoriteEditItems.length) return null
    let total = 0
    for (const item of favoriteEditItems) {
      const base = favoriteBaseForItem(item)
      if (!base) return null
      const grams = convertFoodAmount(base.amount * item.servings, base.unit, 'g', base.density)
      if (!Number.isFinite(grams) || grams <= 0) return null
      total += grams
    }
    return total
  }, [favoriteEditItems])

  const favoriteEditPortionScale = !favoriteEditPortionControlEnabled
    ? 1
    : mealRecipe
      ? recipePortionRatio(recipeServingsEaten, Number(mealRecipe.servings) > 0 ? Number(mealRecipe.servings) : 1)
      : favoriteEditSavedScale ?? mealPortionScale(favoriteEditPortionAmount, favoriteEditPortionUnit, favoriteEditWholeGrams, favoriteEditRecipeServings)
  const favoriteEditPortionItems = useMemo(
    () => portionMealItems(favoriteEditItems, favoriteEditPortionScale ?? 1),
    [favoriteEditItems, favoriteEditPortionScale],
  )
  const favoriteEditTotals = useMemo(
    () => favoriteEditPortionScale == null
      ? { calories: null, protein: null, carbs: null, fat: null, fiber: null, sugar: null }
      : calculateFavoriteAdjustTotals(favoriteEditPortionItems),
    [favoriteEditPortionItems, favoriteEditPortionScale],
  )
  const favoriteEditSaveDisabled = favoriteEditPortionScale == null
    || favoriteEditItems.length === 0
    || favoriteEditItems.some((item) => !Number.isFinite(item.servings) || item.servings <= 0)
    || !!(favoriteEditPortionControlEnabled && mealRecipe && recipePortionRatio(recipeServingsEaten, 1) == null)

  const toggleFavoriteEditPortionControl = (enabled: boolean) => {
    setFavoriteEditPortionControlEnabled(enabled)
    if (enabled) return
    const wholeServings = mealRecipe
      ? Number(mealRecipe.servings) > 0 ? Number(mealRecipe.servings) : 1
      : favoriteEditRecipeServings
    setFavoriteEditSavedScale(null)
    setFavoriteEditPortionChoice('whole')
    setFavoriteEditPortionUnit('serving')
    setFavoriteEditPortionAmount(String(wholeServings))
    if (mealRecipe) setRecipeServingsEaten(String(wholeServings))
  }

  const chooseFavoriteEditPortion = (choice: 'whole' | 'half' | 'custom') => {
    setFavoriteEditSavedScale(null)
    setFavoriteEditPortionChoice(choice)
    setFavoriteEditPortionControlEnabled(true)
    if (choice !== 'custom') {
      setFavoriteEditPortionUnit('serving')
      setFavoriteEditPortionAmount(String(favoriteEditRecipeServings * (choice === 'half' ? 0.5 : 1)))
    }
  }
  const changeFavoriteEditPortionUnit = (unit: MealPortionUnit) => {
    const scale = favoriteEditPortionScale
    setFavoriteEditSavedScale(null)
    setFavoriteEditPortionUnit(unit)
    if (scale != null) {
      const amount = unit === 'serving' ? scale * favoriteEditRecipeServings : favoriteEditWholeGrams != null
        ? favoriteEditWholeGrams * scale / (unit === 'oz' ? 28.349523125 : 1) : null
      if (amount != null) setFavoriteEditPortionAmount(String(amount))
    }
  }

  const favoriteEditServingPickerItem = useMemo(
    () =>
      favoriteEditServingPickerItemId
        ? favoriteEditItems.find((item) => item.id === favoriteEditServingPickerItemId) || null
        : null,
    [favoriteEditItems, favoriteEditServingPickerItemId],
  )

  const favoriteEditServingPickerOptions = useMemo(
    () =>
      normalizeFavoriteServingOptions(
        favoriteEditServingPickerItem?.servingOptions || favoriteEditServingPickerItem?.raw?.servingOptions,
      ),
    [favoriteEditServingPickerItem],
  )

  const favoriteAdjustTotals = useMemo(
    () => calculateFavoriteAdjustTotals(favoriteAdjustItems),
    [favoriteAdjustItems],
  )

  const buildAddMenuActions = useCallback(
    (meal: string, options?: { includeCopyUtilities?: boolean }) => {
      const entriesForMeal = groupedByMeal[meal] || []
      const includeCopyUtilities = options?.includeCopyUtilities !== false
      const actions: Array<{
        id: string
        action: string
        title: string
        subtitle: string
        icon: string
      }> = [
        {
          id: 'photo',
          action: 'Photo Library',
          title: 'Camera or photos',
          subtitle: 'Capture or pick a photo of your food',
          icon: '📷',
        },
        {
          id: 'favorites',
          action: 'Favorites',
          title: 'Favorites',
          subtitle: `Reuse a saved meal in ${mealLabel(meal)}`,
          icon: '★',
        },
        {
          id: 'recommended',
          action: 'Recommended',
          title: 'Recommended',
          subtitle: `Meal suggestion · ${recommendedCostCredits} credits`,
          icon: '◔',
        },
      ]

      if (includeCopyUtilities && !isToday(selectedDate) && entriesForMeal.length > 0) {
        actions.push({
          id: 'copy-to-today',
          action: 'Copy category to Today',
          title: `Copy ${mealLabel(meal)} to Today`,
          subtitle: `Duplicate all ${mealLabel(meal)} entries onto today`,
          icon: '+',
        })
      }

      if (includeCopyUtilities && entriesForMeal.length > 1) {
        actions.push({
          id: 'copy-multi',
          action: 'Copy multiple items',
          title: 'Copy multiple items',
          subtitle: `Choose which ${mealLabel(meal)} items to copy`,
          icon: 'Ⅲ',
        })
      }

      if (includeCopyUtilities && copiedEntries.length > 0) {
        actions.push({
          id: 'paste',
          action: 'Paste items',
          title: 'Paste items',
          subtitle: `Paste ${copiedEntries.length} copied item${copiedEntries.length === 1 ? '' : 's'}`,
          icon: '⎘',
        })
        actions.push({
          id: 'clear-paste',
          action: 'Clear copied items',
          title: 'Clear copied items',
          subtitle: 'Remove items from the clipboard',
          icon: '−',
        })
      }

      actions.push(
        {
          id: 'barcode',
          action: 'Barcode Scanner',
          title: 'Barcode Scanner',
          subtitle: 'Packaged food · 3 credits per match',
          icon: 'Ⅲ',
        },
        {
          id: 'ingredient',
          action: 'Add ingredient',
          title: 'Add ingredient',
          subtitle: 'Search a database and add one item',
          icon: '+',
        },
        {
          id: 'build',
          action: 'Build a meal',
          title: 'Build a meal',
          subtitle: 'Combine multiple ingredients into one entry',
          icon: '≡',
        },
        {
          id: 'create-recipe',
          action: 'Create Recipe',
          title: 'Create Recipe',
          subtitle: 'Enter ingredients, servings and steps',
          icon: '+',
        },
        {
          id: 'import',
          action: 'Import Recipe',
          title: 'Import Recipe',
          subtitle: 'Link · 10 credits · Photos · 15 credits',
          icon: '⇵',
        },
        {
          id: 'water',
          action: 'Log Water Intake',
          title: 'Log Water Intake',
          subtitle: 'Add water, tea, coffee, or bottle sizes',
          icon: '◍',
        },
      )

      if (entriesForMeal.filter(entry => !getFoodEntryDrinkMeta(entry).waterLogId).length > 1) {
        actions.push({
          id: 'combine',
          action: 'Combine ingredients',
          title: 'Combine ingredients',
          subtitle: 'Pick existing foods and combine into one meal',
          icon: '≡',
        })
      }

      return actions
    },
    [copiedEntries.length, recommendedCostCredits, groupedByMeal, selectedDate],
  )

  const sectionMenuActions = useMemo(
    () => buildAddMenuActions(sectionMenuMeal || 'breakfast'),
    [buildAddMenuActions, sectionMenuMeal],
  )

  const topAddMenuActions = useMemo(
    () => buildAddMenuActions(topAddMeal || 'breakfast', { includeCopyUtilities: false }),
    [buildAddMenuActions, topAddMeal],
  )

  const loadFavorites = useCallback(async () => {
    let localFavorites: FavoriteMeal[] = []
    try {
      const raw = await AsyncStorage.getItem(FAVORITES_KEY)
      localFavorites = normalizeFavoriteList(raw ? JSON.parse(raw) : [])
      let nextFavorites = localFavorites

      if (authHeaders) {
        const res = await fetch(`${API_BASE_URL}/api/user-data`, { headers: authHeaders })
        const data: any = await res.json().catch(() => ({}))
        const userData = data?.data || data || {}
        const serverFavorites = normalizeFavoriteList(userData?.favorites)
        nextFavorites = Array.isArray(userData?.favorites) ? serverFavorites : localFavorites
      }

      setFavorites(nextFavorites)
      await AsyncStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(nextFavorites.map((favorite) => favoriteStorageRecord(favorite))),
      )
    } catch {
      setFavorites(localFavorites)
    }
  }, [authHeaders])

  const saveFavorites = useCallback(async (next: FavoriteMeal[]) => {
    if (next.length > 300) {
      Alert.alert('Favorites full', 'Remove a favorite before adding another.')
      return false
    }
    try {
      const body = next.map(favoriteStorageRecord)
      if (session?.token) {
        const result = await fetch(`${API_BASE_URL}/api/user-data`, {
          method: 'POST',
          headers: buildNativeAuthHeaders(session.token, { json: true, includeCookie: true }),
          body: JSON.stringify({ favorites: body }),
        })
        if (!result.ok) throw new Error('Save failed')
      }
      try {
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(body))
      } catch (error) {
        if (!session?.token) throw error
        Alert.alert('Saved online', 'The offline copy could not be updated. Refresh before using Favorites offline.')
      }
      setFavorites(next)
      return true
    } catch {
      Alert.alert('Could not save favorites', 'Check your connection and try again.')
      return false
    }
  }, [session?.token])

  const closeFavoritesFlow = useCallback(() => {
    setFavoritesOpen(false)
    setFavoritesUsageMode('diary')
    setFavoriteActionItem(null)
    setFavoritePreviewItem(null)
    setFavoriteAdjustItem(null)
    setFavoriteAdjustItems([])
    setFavoriteEditItem(null)
    setFavoriteEditItems([])
    setFavoriteEditName('')
    setFavoriteEditIngredientsExpanded(true)
    setFavoriteEditExpandedItemId(null)
    setFavoriteEditServingPickerItemId(null)
    setFavoriteEditServingLoadingId(null)
    setFavoriteEditSearchKind('packaged')
    resetEditorSearch()
    setFavoriteEditSearchQuery('')
    setFavoriteEditSearchResults([])
    setFavoriteEditSearchLoading(false)
    setFavoriteEditSearchError('')
    setFavoriteEditPortionControlEnabled(false)
    setFavoriteEditPortionAmount('1')
    setFavoriteEditPortionUnit('serving')
    setFavoriteEditPortionChoice('whole')
    setFavoriteEditSavedScale(null)
    setFavoriteEditPhotoLoading(false)
    setFavoriteEditMissingReportOpen(false)
    setFavoriteEditMissingReportName('')
    setFavoriteEditMissingReportBrand('')
    setFavoriteEditMissingReportSize('')
    setFavoriteEditMissingReportNotes('')
    setFavoriteEditMissingReportBusy(false)
    setFavoriteEditMissingReportDone(false)
    setFavoriteEditMissingReportError('')
    setFavoriteRenameItem(null)
    setFavoriteRenameValue('')
  }, [])

  const openVoiceFromFoodOverlay = useCallback(() => {
    const context =
      exerciseOpen
        ? { section: 'exercise' as const, title: 'Exercise' }
        : {
            section: 'food' as const,
            title: 'Food Diary',
            date: selectedDate,
            meal: favoritesOpen
              ? favoritesTargetMeal
              : recommendedOpen
              ? recommendedTargetMeal
              : combineOpen
              ? combineTargetMeal
              : topAddMeal,
          }
    if (favoritesOpen) closeFavoritesFlow()
    setCombineOpen(false)
    setExerciseOpen(false)
    setTimeout(() => {
      openVoiceAssistant({ source: 'button', context })
    }, 120)
  }, [
    closeFavoritesFlow,
    combineOpen,
    combineTargetMeal,
    exerciseOpen,
    favoritesOpen,
    favoritesTargetMeal,
    openVoiceAssistant,
    recommendedOpen,
    recommendedTargetMeal,
    selectedDate,
    topAddMeal,
  ])

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('helfi:voice-assistant-opening', () => {
      closeFavoritesFlow()
      setCombineOpen(false)
      setExerciseOpen(false)
    })
    return () => subscription.remove()
  }, [closeFavoritesFlow])

  useEffect(() => {
    if (!barcodeOpen || barcodeLabelOpen) return
    if (cameraPermission?.granted) return
    if (cameraPermission?.canAskAgain === false) return
    void requestCameraPermission()
  }, [barcodeLabelOpen, barcodeOpen, cameraPermission?.canAskAgain, cameraPermission?.granted, requestCameraPermission])

  const loadFavoritesLibrary = useCallback(async () => {
    if (!authHeaders) {
      return
    }
    setFavoritesLibraryLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/food-log/library?limit=5000`, {
        headers: authHeaders,
      })
      const data: any = await res.json().catch(() => ({}))
      const logs = Array.isArray(data?.logs) ? data.logs : []
      setFavoritesLibraryEntries(logs.map((entry: any) => normalizeFoodApiEntry(entry)))
    } catch {
      setFavoritesLibraryEntries([])
    } finally {
      setFavoritesLibraryLoading(false)
    }
  }, [authHeaders])

  const loadRecommendedExplainSeen = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(RECOMMENDED_EXPLAIN_KEY)
      setRecommendedExplainSeen(raw === '1')
    } catch {
      setRecommendedExplainSeen(false)
    }
  }, [])

  const markRecommendedExplainSeen = useCallback(async () => {
    setRecommendedExplainSeen(true)
    try {
      await AsyncStorage.setItem(RECOMMENDED_EXPLAIN_KEY, '1')
    } catch {}
  }, [])

  const loadExerciseTypes = useCallback(async () => {
    if (!authHeaders) {
      return
    }
    try {
      const params = new URLSearchParams()
      if (exerciseTypeSearch.trim()) params.set('search', exerciseTypeSearch.trim())
      if (exerciseCategoryFilter.trim()) params.set('category', exerciseCategoryFilter.trim())
      params.set('limit', '50')

      const res = await fetch(`${API_BASE_URL}/api/exercise-types?${params.toString()}`, {
        headers: authHeaders,
      })
      if (!res.ok) return
      const data: any = await res.json().catch(() => ({}))
      const items = Array.isArray(data?.items) ? data.items : []
      setExerciseTypes(items)
    } catch {}
  }, [authHeaders, exerciseCategoryFilter, exerciseTypeSearch])

  const loadAll = useCallback(async function loadDay(options?: { silent?: boolean; onDayResult?: (ok: boolean) => void }) {
    if (loadRequestIdRef.current < 0) return
    if (!authHeaders || !session?.token) {
      if (!options?.silent) setLoading(false)
      return
    }

    const silent = options?.silent === true
    const requestId = ++loadRequestIdRef.current
    const exerciseRevision = healthExerciseRevisionRef.current
    const isCurrentRequest = () => requestId === loadRequestIdRef.current

    let dayLoaded = false
    if (!silent) setLoading(true)
    try {
      const tzOffsetMin = new Date().getTimezoneOffset()
      const foodPromise = fetch(
        `${API_BASE_URL}/api/food-log?date=${encodeURIComponent(selectedDate)}&tz=${encodeURIComponent(String(tzOffsetMin))}&t=${Date.now()}`,
        {
        headers: authHeaders,
        },
      )
      const waterPromise = fetch(`${API_BASE_URL}/api/water-log?localDate=${selectedDate}`, {
        headers: authHeaders,
      })
      const exercisePromise = fetch(`${API_BASE_URL}/api/exercise-entries?date=${selectedDate}`, {
        headers: buildNativeAuthHeaders(session.token, { includeCookie: true }),
      })
      const creditPromise = refreshCreditBalance()
      const featureUsagePromise = fetch(`${API_BASE_URL}/api/credit/feature-usage?feature=foodAnalysis`, {
        headers: buildNativeAuthHeaders(session.token, { includeCookie: true }),
      })
      const userDataPromise = fetch(`${API_BASE_URL}/api/user-data`, {
        headers: buildNativeAuthHeaders(session.token, { includeCookie: true }),
      })

      // Attach handlers immediately so a slow or failed day request cannot
      // leave a rejected supporting request unhandled.
      const supporting = Promise.all([creditPromise, featureUsagePromise, userDataPromise]).catch(() => null)
      const [foodRes, waterRes, exerciseRes] = await Promise.all([foodPromise, waterPromise, exercisePromise])
      if (!isCurrentRequest()) return
      if (!foodRes.ok || !waterRes.ok || !exerciseRes.ok) throw new Error('Diary request failed')
      const [foodData, waterData, exerciseData] = await Promise.all([
        foodRes.json(), waterRes.json(), exerciseRes.json(),
      ])
      if (!isCurrentRequest()) return
      const logs = foodData?.logs ?? foodData?.entries
      if (!Array.isArray(logs) || !Array.isArray(waterData?.entries) || !Array.isArray(exerciseData?.entries) ||
          (exerciseData?.date && exerciseData.date !== selectedDate)) {
        throw new Error('Incomplete diary response')
      }
      // Validate the whole day before replacing any previously verified totals.
      setEntries(logs.map((entry: any) => normalizeFoodApiEntry(entry)))
      setWaterEntries(waterData.entries)
      if (exerciseRevision === healthExerciseRevisionRef.current) {
        setExerciseEntries(exerciseData.entries)
        setExerciseCalories(Math.round(numberOrZero(exerciseData.exerciseCalories)))
      }
      dayLoaded = true
      options?.onDayResult?.(true)
      setLoading(false)
      const extra = await supporting
      if (!extra || !isCurrentRequest()) return
      const [, featureUsageRes, userDataRes] = extra

      const featureUsageData: any = await featureUsageRes.json().catch(() => ({}))
      if (!isCurrentRequest()) return
      const foodUsage = featureUsageData?.featureUsage?.foodAnalysis || {}
      const usageCount = Number(foodUsage?.count)
      const usageCost = Number(foodUsage?.costPerUse)
      const usageLabel = String(foodUsage?.label || '').toLowerCase() === 'total' ? 'total' : 'monthly'
      setFoodAnalysisUsageCount(Number.isFinite(usageCount) ? Math.max(0, Math.round(usageCount)) : 0)
      setFoodAnalysisCostPerUse(Number.isFinite(usageCost) ? Math.max(0, Math.round(usageCost)) : 10)
      setFoodAnalysisUsageLabel(usageLabel)
      if (!featureUsageRes.ok) {
        setFoodAnalysisUsageCount(0)
        setFoodAnalysisCostPerUse(10)
        setFoodAnalysisUsageLabel('monthly')
      }

      const userData: any = await userDataRes.json().catch(() => ({}))
      if (!isCurrentRequest()) return
      if (userDataRes.ok) {
        const userDataPayload = userData?.data || userData || {}
        setDailyTargets(buildDailyTargetsFromUserData(userDataPayload))
        if (Array.isArray(userDataPayload?.favorites)) {
          const serverFavorites = normalizeFavoriteList(userDataPayload.favorites)
          setFavorites(serverFavorites)
        }
      } else {
        setDailyTargets(DEFAULT_TARGETS)
      }
    } catch {
      if (isCurrentRequest() && !dayLoaded) {
        options?.onDayResult?.(false)
        if (!silent || options?.onDayResult) {
          Alert.alert('Could not refresh Food Diary', 'This day could not be checked. Any entries shown may be out of date.', [
            { text: 'Close', style: 'cancel' },
            { text: 'Try again', onPress: () => {
              if (isCurrentRequest()) void loadDay({ onDayResult: options?.onDayResult })
            } },
          ])
        }
      }
    } finally {
      if (requestId === loadRequestIdRef.current) {
        setLoading(false)
      }
    }
  }, [authHeaders, selectedDate, session?.token, refreshCreditBalance, loadRequestIdRef, setLoading,
    setEntries, setWaterEntries, setExerciseEntries, setExerciseCalories])

  useEffect(() => {
    void loadFavorites()
    void loadRecommendedExplainSeen()
  }, [loadFavorites, loadRecommendedExplainSeen])

  useEffect(() => {
    setAccountName(String(session?.user?.name || session?.user?.email?.split('@')[0] || 'User'))
    setAccountEmail(String(session?.user?.email || ''))
    setAccountImage(typeof session?.user?.image === 'string' && session.user.image ? session.user.image : null)
  }, [session?.user?.email, session?.user?.image, session?.user?.name])

  useFocusEffect(useCallback(() => {
    if (mode !== 'signedIn' || !session?.token) return
    void loadAll({ onDayResult })
  }, [loadAll, mode, session?.token, onDayResult]))

  useEffect(() => {
    if (mode !== 'signedIn' || !session?.token) return
    const subscription = DeviceEventEmitter.addListener('helfi:food-log-changed', (payload?: any) => {
      const changedDate = typeof payload?.localDate === 'string' ? payload.localDate : ''
      if (changedDate && changedDate !== selectedDate) {
        setSelectedDate(changedDate)
        return
      }
      void loadAll({ silent: true, onDayResult })
    })
    return () => subscription.remove()
  }, [loadAll, mode, selectedDate, session?.token, onDayResult])

  useEffect(() => {
    if (mode !== 'signedIn' || !session?.token) return
    let cancelled = false
    const subscription = DeviceEventEmitter.addListener('helfi:apple-health-imported', (payload?: any) => {
      if (payload?.userId !== session.user.id || payload?.localDate !== selectedDate) return
      const revision = ++healthExerciseRevisionRef.current
      // Health refresh must not reload meals, water, credits or targets.
      void fetch(`${API_BASE_URL}/api/exercise-entries?date=${selectedDate}`, {
        headers: buildNativeAuthHeaders(session.token, { includeCookie: true }),
      }).then(async response => {
        if (!response.ok) return
        const data = await response.json()
        if (cancelled || revision !== healthExerciseRevisionRef.current) return
        setExerciseEntries(Array.isArray(data?.entries) ? data.entries : [])
        setExerciseCalories(Math.round(numberOrZero(data?.exerciseCalories)))
      }).catch(() => {})
    })
    return () => { cancelled = true; subscription.remove() }
  }, [mode, selectedDate, session?.token, session?.user.id, setExerciseEntries, setExerciseCalories])

  useEffect(() => {
    if (!favoritesOpen) return
    void loadFavoritesLibrary()
  }, [favoritesOpen, loadFavoritesLibrary])

  useEffect(() => {
    if (!exerciseOpen) return
    void loadExerciseTypes()
  }, [exerciseOpen, loadExerciseTypes])

  useEffect(() => {
    const next: Record<string, boolean> = {}
    for (const meal of MEALS) {
      next[meal.key] = (groupedByMeal[meal.key] || []).length > 0
    }
    setExpandedMeals(next)
  }, [groupedByMeal, selectedDate])

  const onDateChange = (_event: DateTimePickerEvent, pickedDate?: Date) => {
    setShowDatePicker(false)
    if (!pickedDate) return
    setSelectedDate(formatLocalDate(pickedDate))
  }

  const createFoodEntry = useCallback(
    async (payload: {
      name: string
      meal: string
      calories: number
      protein: number
      carbs: number
      fat: number
      fiber?: number | null
      sugar?: number | null
      description?: string
      localDate?: string
      items?: any[] | null
      nutrition?: Record<string, any> | null
      total?: Record<string, any> | null
      imageUrl?: string | null
      createdAt?: string | null
      allowDuplicate?: boolean
      pendingId?: string
    }) => {
      if (!authHeaders) return false
      const name = String(payload.name || '').trim()
      if (!name) return false

      const totals = {
        calories: Math.max(0, Math.round(payload.calories)),
        protein: Math.max(0, roundTo(payload.protein)),
        carbs: Math.max(0, roundTo(payload.carbs)),
        fat: Math.max(0, roundTo(payload.fat)),
        fiber: roundOptionalNutrient(payload.fiber),
        sugar: roundOptionalNutrient(payload.sugar),
      }
      const descriptionRaw = String(payload.description || '').trim()
      const description = descriptionRaw || name
      const identity = payload.allowDuplicate === true
        ? { __allowDuplicate: true, __clientId: `copy-${Date.now()}-${Math.random().toString(36).slice(2)}` }
        : {}
      const nutritionPayload = { ...(payload.nutrition || totals), ...identity }
      const totalPayload = { ...(payload.total || nutritionPayload), ...identity }

      const res = await fetch(`${API_BASE_URL}/api/food-log`, {
        method: 'POST',
        headers: buildNativeAuthHeaders(session?.token || '', { json: true, includeCookie: true }),
        body: JSON.stringify({
          name,
          localDate: payload.localDate || selectedDate,
          meal: payload.meal,
          category: payload.meal,
          description,
          nutrition: nutritionPayload,
          total: totalPayload,
          items: Array.isArray(payload.items) ? payload.items : undefined,
          imageUrl: payload.imageUrl || undefined,
          createdAt: payload.createdAt || undefined,
          allowDuplicate: payload.allowDuplicate === true,
        }),
      })
      if (!res.ok) return false
      const data: any = await res.json().catch(() => ({}))
      const id = String(data?.id || '').trim()
      if (!id || data?.success === false) return false
      const localDate = payload.localDate || selectedDate
      if (id && localDate === selectedDate) {
        const raw = {
          id,
          name,
          localDate,
          meal: payload.meal,
          category: payload.meal,
          description,
          nutrients: nutritionPayload,
          nutrition: nutritionPayload,
          total: totalPayload,
          items: Array.isArray(payload.items) ? payload.items : null,
          imageUrl: payload.imageUrl || null,
          createdAt: payload.createdAt || new Date().toISOString(),
        }
        setEntries((prev) => {
          const saved = payload.pendingId ? prev.filter(entry => entry.id !== payload.pendingId) : prev
          return saved.some(entry => String(entry.id) === id) ? saved : [...saved, normalizeFoodApiEntry(raw)]
        })
      }
      return true
    },
    [authHeaders, selectedDate, session?.token, setEntries],
  )

  const deleteFoodEntry = useCallback(
    async (entryOrId: string | FoodEntry) => {
      if (!authHeaders) return false
      const entry = typeof entryOrId === 'string' ? null : entryOrId
      const entryId = String(typeof entryOrId === 'string' ? entryOrId : entryOrId?.id || '').trim()
      if (!entryId) return false
      const entryDescription = entry ? String(entry.description || entry.name || '').trim() : ''
      const entryCategory = entry ? String(entry.meal || entry.category || '').trim() : ''
      const entryLocalDate = entry?.localDate ? String(entry.localDate).slice(0, 10) : ''
      const deleteDates = Array.from(new Set([selectedDate, entryLocalDate].filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))))

      const tryDelete = async (path: string, body: any) => {
        const res = await fetch(`${API_BASE_URL}${path}`, {
          method: 'POST',
          headers: buildNativeAuthHeaders(session?.token || '', { json: true, includeCookie: true }),
          body: JSON.stringify(body),
        })
        return res.ok
      }

      const okSimple = await tryDelete('/api/food-log/delete', { id: entryId })
      if (okSimple && !entryDescription) return true

      const okAtomic = await tryDelete('/api/food-log/delete-atomic', {
        id: entryId,
        description: entryDescription || undefined,
        category: entryCategory || undefined,
        snapshotDate: selectedDate,
        dates: deleteDates.length > 0 ? deleteDates : [selectedDate],
      })
      if (okAtomic) return true

      return okSimple
    },
    [authHeaders, selectedDate, session?.token],
  )

  const closeEntrySwipeMenus = useCallback(() => {
    setSwipeMenuEntryId(null)
    setEntrySwipeOffsets({})
  }, [])

  const resetCopyMode = useCallback(() => {
    setCopyMode(false)
    setSelectedIds([])
  }, [])

  useEffect(resetCopyMode, [selectedDate, resetCopyMode])

  const removeFoodEntryLocally = useCallback((entryId: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== entryId))
    setSelectedIds((prev) => prev.filter((id) => id !== entryId))
    setCombineIds((prev) => prev.filter((id) => id !== entryId))
    setCopiedEntries((prev) => prev.filter((entry) => entry.id !== entryId))
    setMoveEntryTarget((prev) => (prev?.id === entryId ? null : prev))
    setEditTarget((prev) => (prev?.id === entryId ? null : prev))
  }, [setEntries])

  const restoreFoodEntryLocally = useCallback(
    (
      snapshot: {
        entries: FoodEntry[]
        selectedIds: string[]
        combineIds: string[]
        copiedEntries: FoodEntry[]
        moveEntryTarget: FoodEntry | null
        editTarget: FoodEntry | null
      },
    ) => {
      setEntries(snapshot.entries)
      setSelectedIds(snapshot.selectedIds)
      setCombineIds(snapshot.combineIds)
      setCopiedEntries(snapshot.copiedEntries)
      setMoveEntryTarget(snapshot.moveEntryTarget)
      setEditTarget(snapshot.editTarget)
    },
    [setEntries],
  )

  const handleEntryDelete = async (entry: FoodEntry) => {
    setEntryMenu(null)
    closeEntrySwipeMenus()
    const snapshot = {
      entries,
      selectedIds,
      combineIds,
      copiedEntries,
      moveEntryTarget,
      editTarget,
    }
    removeFoodEntryLocally(entry.id)
    const ok = await deleteFoodEntry(entry).catch(() => false)
    if (loadRequestIdRef.current < 0) return
    if (!ok) {
      restoreFoodEntryLocally(snapshot)
      Alert.alert('Delete failed', 'Could not delete this entry.')
      return
    }
  }

  const confirmEditEntryDelete = () => {
    if (!editTarget) return
    const entry = editTarget
    Alert.alert('Delete entry', `Delete ${entry.name || 'this food entry'}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setEditModalOpen(false)
          setEditTarget(null)
          void handleEntryDelete(entry)
        },
      },
    ])
  }

  const openEditModal = (entry: FoodEntry) => {
    const n = entry.nutrients || {}
    setEditTarget(entry)
    setEditName(String(entry.name || ''))
    setEditMeal(String(entry.meal || 'uncategorized'))
    setEditCalories(String(Math.round(readNutrient(n, ['calories', 'calories_kcal']))))
    setEditProtein(String(round1(readNutrient(n, ['protein', 'protein_g']))))
    setEditCarbs(String(round1(readNutrient(n, ['carbs', 'carbs_g']))))
    setEditFat(String(round1(readNutrient(n, ['fat', 'fat_g']))))
    setEditFiber(roundOptionalNutrient(readOptionalNutrient(n, ['fiber', 'fiber_g']))?.toString() ?? '')
    setEditSugar(roundOptionalNutrient(readOptionalNutrient(n, ['sugar', 'sugar_g']))?.toString() ?? '')
    setEditModalOpen(true)
    setEntryMenu(null)
    closeEntrySwipeMenus()
  }

  const cloneEntryItemsForSave = (entry: FoodEntry, nextName?: string, nextTotals?: Record<string, any>) => {
    const items = Array.isArray(entry.items) ? JSON.parse(JSON.stringify(entry.items)) : null
    if (!items || items.length !== 1 || !nextTotals) return items
    const first = items[0] && typeof items[0] === 'object' ? { ...items[0] } : items[0]
    if (!first || typeof first !== 'object') return items
    const name = String(nextName || '').trim()
    const servings = Number.isFinite(Number(first.servings)) && Number(first.servings) > 0 ? Number(first.servings) : 1
    const factor = servings * nutritionServingMultiplier(first)
    const perServing = (value: any, decimals = 3) => Math.max(0, roundTo((Number(value) || 0) / factor, decimals))
    const caloriesPerServing = perServing(nextTotals.calories)
    const proteinPerServing = perServing(Number(nextTotals.protein) || Number(nextTotals.protein_g) || 0, 3)
    const carbsPerServing = perServing(Number(nextTotals.carbs) || Number(nextTotals.carbs_g) || 0, 3)
    const fatPerServing = perServing(Number(nextTotals.fat) || Number(nextTotals.fat_g) || 0, 3)
    const fiberPerServing = roundOptionalNutrient(scaleOptionalNutrient(readOptionalNutrient(nextTotals, ['fiber', 'fiber_g']), 1 / factor), 3)
    const sugarPerServing = roundOptionalNutrient(scaleOptionalNutrient(readOptionalNutrient(nextTotals, ['sugar', 'sugar_g']), 1 / factor), 3)

    return [
      {
        ...first,
        ...(name ? { name, label: name } : {}),
        calories: caloriesPerServing,
        calories_kcal: caloriesPerServing,
        protein_g: proteinPerServing,
        carbs_g: carbsPerServing,
        fat_g: fatPerServing,
        fiber_g: fiberPerServing,
        sugar_g: sugarPerServing,
      },
    ]
  }

  const buildEntryNutritionForSave = (
    entry: FoodEntry,
    totals?: {
      calories: number
      protein: number
      carbs: number
      fat: number
      fiber?: number | null
      sugar?: number | null
    },
  ) => {
    const existing =
      entry.raw?.nutrients && typeof entry.raw.nutrients === 'object'
        ? entry.raw.nutrients
        : entry.raw?.nutrition && typeof entry.raw.nutrition === 'object'
        ? entry.raw.nutrition
        : entry.raw?.total && typeof entry.raw.total === 'object'
        ? entry.raw.total
        : entry.nutrients && typeof entry.nutrients === 'object'
        ? entry.nutrients
        : {}
    const source = totals || {
      calories: readNutrient(entry.nutrients, ['calories', 'calories_kcal']),
      protein: readNutrient(entry.nutrients, ['protein', 'protein_g']),
      carbs: readNutrient(entry.nutrients, ['carbs', 'carbs_g']),
      fat: readNutrient(entry.nutrients, ['fat', 'fat_g']),
      fiber: readOptionalNutrient(entry.nutrients, ['fiber', 'fiber_g']),
      sugar: readOptionalNutrient(entry.nutrients, ['sugar', 'sugar_g']),
    }
    const next = {
      ...existing,
      calories: Math.max(0, Math.round(Number(source.calories) || 0)),
      protein: Math.max(0, round1(Number(source.protein) || 0)),
      carbs: Math.max(0, round1(Number(source.carbs) || 0)),
      fat: Math.max(0, round1(Number(source.fat) || 0)),
      fiber: roundOptionalNutrient(source.fiber),
      sugar: roundOptionalNutrient(source.sugar),
    }
    return {
      ...next,
      calories_kcal: next.calories,
      protein_g: next.protein,
      carbs_g: next.carbs,
      fat_g: next.fat,
      fiber_g: next.fiber,
      sugar_g: next.sugar,
    }
  }

  const buildExistingEntryPayload = (
    entry: FoodEntry,
    meal: string,
    localDate: string,
    nameOverride?: string,
    totalsOverride?: {
      calories: number
      protein: number
      carbs: number
      fat: number
      fiber?: number | null
      sugar?: number | null
    },
  ) => {
    const name = String(nameOverride || entry.name || entry.description || 'Food item').trim()
    const nutrition = buildEntryNutritionForSave(entry, totalsOverride)
    return {
      name,
      meal,
      calories: numberOrZero(nutrition.calories),
      protein: numberOrZero(nutrition.protein),
      carbs: numberOrZero(nutrition.carbs),
      fat: numberOrZero(nutrition.fat),
      fiber: optionalNutrient(nutrition.fiber),
      sugar: optionalNutrient(nutrition.sugar),
      description: name,
      localDate,
      items: cloneEntryItemsForSave(entry, name, nutrition),
      nutrition,
      total: { ...nutrition },
      imageUrl: typeof entry.raw?.imageUrl === 'string' ? entry.raw.imageUrl : null,
    }
  }

  const saveEditedEntry = async () => {
    if (!editTarget) return
    const nextName = String(editName || editTarget.name || 'Food item').trim()
    const nextTotals = {
      calories: numberOrZero(editCalories),
      protein: numberOrZero(editProtein),
      carbs: numberOrZero(editCarbs),
      fat: numberOrZero(editFat),
      fiber: optionalNutrient(editFiber),
      sugar: optionalNutrient(editSugar),
    }
    const nutrition = buildEntryNutritionForSave(editTarget, nextTotals)
    const res = await fetch(`${API_BASE_URL}/api/food-log`, {
      method: 'PUT',
      headers: buildNativeAuthHeaders(session?.token || '', { json: true, includeCookie: true }),
      body: JSON.stringify({
        id: editTarget.id,
        name: nextName,
        description: nextName,
        meal: editMeal,
        category: editMeal,
        localDate: editTarget.localDate || selectedDate,
        nutrition,
        total: { ...nutrition },
        items: cloneEntryItemsForSave(editTarget, nextName, nutrition),
        imageUrl: typeof editTarget.raw?.imageUrl === 'string' ? editTarget.raw.imageUrl : undefined,
        createdAt: editTarget.createdAt || undefined,
      }),
    })
    if (!res.ok) {
      Alert.alert('Save failed', 'Could not save edits.')
      return
    }

    setEditModalOpen(false)
    setEditTarget(null)
    setEntries((prev) =>
      prev.map((entry) =>
        String(entry.id) === String(editTarget.id)
          ? normalizeFoodApiEntry({
              ...(editTarget.raw || {}),
              id: editTarget.id,
              name: nextName,
              description: nextName,
              meal: editMeal,
              category: editMeal,
              localDate: editTarget.localDate || selectedDate,
              nutrients: nutrition,
              nutrition,
              total: { ...nutrition },
              items: cloneEntryItemsForSave(editTarget, nextName, nutrition),
              createdAt: editTarget.createdAt,
            })
          : entry,
      ),
    )
  }

  const duplicateEntry = async (entry: FoodEntry, targetDate: string) => {
    const ok = await createFoodEntry({
      ...buildExistingEntryPayload(
        entry,
        String(entry.meal || entry.category || 'uncategorized'),
        targetDate,
      ),
      allowDuplicate: true,
    })

    if (!ok) {
      Alert.alert('Could not copy', 'Please try again.')
      return
    }

    if (targetDate === selectedDate) {
      Alert.alert('Done', 'Meal duplicated.')
      return
    }

    Alert.alert('Done', 'Meal copied to today.')
  }

  const copyEntryFor7Days = async (entry: FoodEntry) => {
    setEntryMenu(null)
    closeEntrySwipeMenus()
    setSaving(true)
    let count = 0
    for (let i = 0; i < 7; i += 1) {
      const ok = await createFoodEntry({
        ...buildExistingEntryPayload(
          entry,
          String(entry.meal || entry.category || 'uncategorized'),
          shiftDate(selectedDate, i),
        ),
        allowDuplicate: true,
      })
      if (ok) count += 1
    }
    setSaving(false)
    Alert.alert('Done', `${count} item${count === 1 ? '' : 's'} copied for 7 days.`)
  }

  const moveEntryToMeal = async () => {
    if (!moveEntryTarget) return
    const entry = moveEntryTarget
    const nextMeal = moveEntryMeal || String(entry.meal || entry.category || 'uncategorized')

    const created = await createFoodEntry({
      ...buildExistingEntryPayload(entry, nextMeal, selectedDate),
      allowDuplicate: true,
    })

    if (!created) {
      Alert.alert('Move failed', 'Could not move this entry.')
      return
    }

    const deleted = await deleteFoodEntry(entry)
    if (!deleted) {
      Alert.alert('Move partial', 'Copied the entry but could not remove the old one.')
      return
    }

    setMoveEntryTarget(null)
    setEntryMenu(null)
    closeEntrySwipeMenus()
    removeFoodEntryLocally(entry.id)
    Alert.alert('Done', 'Entry moved.')
  }

  const pasteCopiedItems = async (meal: string) => {
    if (copiedEntries.length === 0) {
      Alert.alert('Nothing copied', 'Copy some items first.')
      return
    }

    setSaving(true)
    const remaining: FoodEntry[] = []
    let count = 0
    for (const entry of copiedEntries) {
      const ok = await createFoodEntry({
        ...buildExistingEntryPayload(entry, meal, selectedDate),
        allowDuplicate: true,
      }).catch(() => false)
      if (ok) count += 1
      else remaining.push(entry)
    }
    setCopiedEntries(remaining)
    setSaving(false)

    setSectionMenuMeal(null)
    if (remaining.length) { Alert.alert('Some foods were not added', `${count} added. Paste again to retry the remaining ${remaining.length}.`); return }
    Alert.alert('Pasted', `${count} item${count === 1 ? '' : 's'} added.`)
  }

  const copySelected = () => {
    if (selectedIds.length === 0) {
      Alert.alert('No items selected', 'Choose items first.')
      return
    }
    const chosen = entries.filter((entry) => selectedIds.includes(entry.id))
    if (chosen.length !== selectedIds.length) {
      resetCopyMode()
      Alert.alert('Selection changed', 'Choose your foods again.')
      return
    }
    setCopiedEntries(chosen)
    setCopyMode(false)
    setSelectedIds([])
    Alert.alert('Copied', `${chosen.length} item${chosen.length === 1 ? '' : 's'} copied.`)
  }

  const copyCategoryToToday = async (meal: string) => {
    if (isToday(selectedDate)) return
    const sectionItems = groupedByMeal[meal] || []
    if (sectionItems.length === 0) {
      Alert.alert('Nothing to copy', 'This section has no items on this day.')
      return
    }

    setSaving(true)
    let count = 0
    const today = formatLocalDate()
    for (const entry of sectionItems) {
      const ok = await createFoodEntry({
        ...buildExistingEntryPayload(entry, meal, today),
        allowDuplicate: true,
      }).catch(() => false)
      if (ok) count += 1
    }
    setSaving(false)
    setSectionMenuMeal(null)

    if (count !== sectionItems.length) { Alert.alert('Check today’s diary', `${count} of ${sectionItems.length} foods copied.`); return }
    Alert.alert('Copied', `${count} item${count === 1 ? '' : 's'} copied to today.`)
  }

  const openFavorites = (meal: string, mode: 'diary' | 'editor' = 'diary') => {
    setFavoritesTargetMeal(meal)
    setFavoritesUsageMode(mode)
    setFavoritesTab('favorites')
    setFavoritesSearch('')
    setFavoritesLibraryLoading(true)
    setFavoritesOpen(true)
    setSectionMenuMeal(null)
  }

  const saveListItemToFavorites = async (item: FavoritesListItem) => {
    if (!item.entry) return
    const base = makeFavoriteFromEntry(item.entry)
    const originalPortion = savedMealPortion(item.entry.raw)
    const baseTotals = base.nutrients || { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: null, sugar: null }
    const candidate: FavoriteMeal = {
      ...base,
      name: item.label,
      description: item.label,
      meal: String(item.entry.meal || item.entry.category || favoritesTargetMeal || 'uncategorized'),
      custom:
        String(item.entry?.raw?.method || '').toLowerCase() === 'combined' ||
        String(item.entry?.raw?.method || '').toLowerCase() === 'meal-builder' ||
        (Array.isArray(item.entry.items) && item.entry.items.length > 1),
      sourceId: String(item.entry?.raw?.sourceId || item.entry?.id || ''),
      createdAt: item.entry.createdAt || Date.now(),
      lastUsedAt: Date.now(),
      raw: {
        ...(item.entry.raw || {}),
        label: item.label,
        description: item.label,
        meal: String(item.entry.meal || item.entry.category || favoritesTargetMeal || 'uncategorized'),
        category: String(item.entry.meal || item.entry.category || favoritesTargetMeal || 'uncategorized'),
        items: originalPortion ? cloneFavoriteItems(item.entry.raw?.items) || cloneFavoriteItems(item.entry.raw?.ingredients) : Array.isArray(item.entry.items) ? JSON.parse(JSON.stringify(item.entry.items)) : null,
        nutrition: {
          ...(originalPortion || {}),
          calories: baseTotals.calories,
          protein: baseTotals.protein,
          carbs: baseTotals.carbs,
          fat: baseTotals.fat,
          fiber: baseTotals.fiber,
          sugar: baseTotals.sugar,
        },
        total: {
          ...(originalPortion || {}),
          calories: baseTotals.calories,
          protein: baseTotals.protein,
          carbs: baseTotals.carbs,
          fat: baseTotals.fat,
          fiber: baseTotals.fiber,
          sugar: baseTotals.sugar,
        },
      },
    }

    const key = normalizeFavoriteKey(candidate.name)
    const existing = favorites.find((favorite) => {
      const sameId = candidate.sourceId && favorite.sourceId && String(favorite.sourceId) === String(candidate.sourceId)
      const sameName = normalizeFavoriteKey(favorite.name || favorite.description || '') === key
      return sameId || sameName
    })
    const nextFavorite = existing ? { ...candidate, id: existing.id } : candidate
    const next = existing
      ? favorites.map((favorite) => (favorite.id === existing.id ? nextFavorite : favorite))
      : [nextFavorite, ...favorites]
    if (!await saveFavorites(next)) return
    setFavoritesTab('favorites')
  }

  const renameFavoriteItem = async () => {
    if (!favoriteRenameItem?.favorite) return
    const nextName = normalizeFavoriteLabel(favoriteRenameValue)
    if (!nextName) return
    const next = favorites.map((favorite) => {
      if (favorite.id !== favoriteRenameItem.favorite?.id) return favorite
      return {
        ...favorite,
        name: nextName,
        description: nextName,
        raw: {
          ...(favorite.raw || {}),
          label: nextName,
          description: nextName,
        },
      }
    })
    await saveFavorites(next)
    setFavoriteRenameItem(null)
    setFavoriteRenameValue('')
  }

  const deleteFavorite = async (item: FavoriteMeal) => {
    const next = favorites.filter((favorite) => favorite.id !== item.id)
    await saveFavorites(next)
  }

  const markFavoriteAsUsed = async (item: FavoritesListItem) => {
    if (!item.favorite) return
    const usedAt = Date.now()
    const next = favorites.map((favorite) => {
      if (favorite.id !== item.favorite?.id) return favorite
      return {
        ...favorite,
        lastUsedAt: usedAt,
        raw: {
          ...(favorite.raw || {}),
          lastUsedAt: usedAt,
        },
      }
    })
    await saveFavorites(next)
  }

  const addFavoriteToDiary = async (item: FavoritesListItem, adjustedItems?: FavoriteAdjustItem[]) => {
    const sourceFavorite = item.favorite
    const sourceEntry = item.entry
    const source = sourceFavorite || sourceEntry
    const originalPortion = !adjustedItems?.length ? savedMealPortion(source?.raw) : null
    const originalItems = originalPortion ? cloneFavoriteItems(source?.raw?.items) || cloneFavoriteItems(source?.raw?.ingredients) : null
    const totals =
      adjustedItems && adjustedItems.length > 0
        ? calculateFavoriteAdjustTotals(adjustedItems)
        : sourceFavorite?.nutrients ||
          sourceEntry?.nutrients || {
            calories: item.calories,
            protein: 0,
            carbs: 0,
            fat: 0,
            fiber: 0,
            sugar: 0,
          }
    const favoriteId = String(sourceFavorite?.id || '').trim()
    const normalizedItems =
      adjustedItems && adjustedItems.length > 0
        ? adjustedItems.map((entry) => ({
            ...(entry.raw && typeof entry.raw === 'object' ? entry.raw : {}),
            name: entry.name,
            serving_size: entry.servingLabel,
            servings: entry.servings,
            ...favoriteAdjustPersistenceFields(entry),
            selectedServingId: entry.selectedServingId || null,
            servingOptions: Array.isArray(entry.servingOptions) && entry.servingOptions.length > 0 ? entry.servingOptions : null,
            calories: entry.calories,
            protein_g: entry.protein,
            carbs_g: entry.carbs,
            fat_g: entry.fat,
            fiber_g: entry.fiber,
            sugar_g: entry.sugar,
          }))
        : originalItems || (Array.isArray(source?.items)
        ? JSON.parse(JSON.stringify(source.items))
        : null)
    const nutritionPayload = {
      ...(originalPortion || sourceFavorite?.raw?.nutrition || sourceFavorite?.raw?.total || sourceEntry?.raw?.nutrition || sourceEntry?.raw?.total || {}),
      __portionScale: originalPortion ? Number(originalPortion.__portionScale) : 1,
      calories: Math.max(0, Math.round(Number(totals?.calories) || 0)),
      protein: Math.max(0, round1(Number(totals?.protein) || 0)),
      carbs: Math.max(0, round1(Number(totals?.carbs) || 0)),
      fat: Math.max(0, round1(Number(totals?.fat) || 0)),
      fiber: roundOptionalNutrient(totals?.fiber),
      sugar: roundOptionalNutrient(totals?.sugar),
      ...(favoriteId ? { __favoriteId: favoriteId, __favoriteManualEdit: false } : {}),
    }
    const createdAt = new Date().toISOString()
    const optimisticEntry = normalizeFoodApiEntry({
      id: `pending-favorite-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name: item.label,
      meal: favoritesTargetMeal,
      category: favoritesTargetMeal,
      description: item.label,
      localDate: selectedDate,
      nutrients: nutritionPayload,
      nutrition: nutritionPayload,
      total: { ...nutritionPayload },
      items: normalizedItems,
      createdAt,
    })
    setEntries((prev) => [optimisticEntry, ...prev.filter((entry) => entry.id !== optimisticEntry.id)])
    setExpandedMeals((prev) => ({ ...prev, [favoritesTargetMeal]: true }))
    closeFavoritesFlow()

    const ok = await createFoodEntry({
      pendingId: optimisticEntry.id,
      allowDuplicate: true,
      name: item.label,
      meal: favoritesTargetMeal,
      calories: Number(totals?.calories) || 0,
      protein: Number(totals?.protein) || 0,
      carbs: Number(totals?.carbs) || 0,
      fat: Number(totals?.fat) || 0,
      fiber: optionalNutrient(totals?.fiber),
      sugar: optionalNutrient(totals?.sugar),
      description: item.label,
      items: normalizedItems,
      nutrition: nutritionPayload,
      total: { ...nutritionPayload },
      localDate: selectedDate,
      createdAt,
    }).catch(() => false)
    if (loadRequestIdRef.current < 0) return
    if (!ok) {
      setEntries((prev) => prev.filter((entry) => entry.id !== optimisticEntry.id))
      Alert.alert('Save not confirmed', 'Check your diary before adding this favourite again.')
      void loadAll({ silent: true, onDayResult })
      return
    }
    if (item.favorite) void markFavoriteAsUsed(item)
    void loadAll({ silent: true, onDayResult })
  }

  const openFavoritePreview = (item: FavoritesListItem) => {
    setFavoriteActionItem(null)
    setFavoritePreviewItem(item)
  }

  const openFavoriteAdjust = (item: FavoritesListItem) => {
    setFavoriteActionItem(null)
    setFavoritePreviewItem(null)
    setFavoriteAdjustItem(item)
    setFavoriteAdjustItems(buildFavoriteAdjustItems(item))
  }

  const openFavoriteEditor = (item: FavoritesListItem) => {
    setMealBuilderOpen(false)
    setFavoriteActionItem(null)
    setFavoritePreviewItem(null)
    setFavoriteAdjustItem(null)
    setFavoriteAdjustItems([])
    setFavoriteRenameItem(null)
    setFavoriteRenameValue('')
    setPhotoNotice('')
    setFavoriteEditItem(item)
    const recipeNutrition = item.entry?.raw?.nutrients || item.entry?.raw?.nutrition || item.favorite?.raw?.nutrients || item.favorite?.raw?.nutrition || {}
    const recipe = recipeNutrition.__importRecipe || (recipeNutrition.__aiRecipe ? {
      ...recipeNutrition.__aiRecipe, title: item.label, reason: recipeNutrition.__aiWhy, recommendationId: recipeNutrition.__aiMealId,
    } : null)
    setMealRecipe(recipe)
    const storedPortion = savedMealPortion(item.favorite?.raw || item.entry?.raw)
    const storedScale = Number(storedPortion?.__portionScale) > 0 ? Number(storedPortion?.__portionScale) : 1
    const recipeYield = Number(recipe?.servings) > 0 ? Number(recipe.servings) : 1
    const nativeEaten = Number(recipeNutrition.__nativeRecipeServingsEaten)
    const legacyConsumedRecipe = !!recipe && nativeEaten > 0 && storedScale === 1
      && recipeNutrition.__origin !== 'meal-builder' && recipeNutrition.__portionControlEnabled !== true
    const eaten = legacyConsumedRecipe ? nativeEaten : storedScale * recipeYield
    setRecipeServingsEaten(recipe ? String(eaten) : '')
    recipeServingsAppliedRef.current = recipe ? eaten : 1
    const originalItems = buildFavoriteAdjustItems(item, true)
    const editorItems = legacyConsumedRecipe ? portionMealItems(originalItems, recipeYield / nativeEaten) : originalItems
    setFavoriteEditItems(editorItems)
    setFavoriteEditName(suggestMealName(editorItems, item.label))
    setFavoriteEditTime(formatEditorTime(item.entry?.createdAt || item.entry?.raw?.createdAt || null))
    setFavoriteEditTimePickerOpen(false)
    setFavoriteEditIngredientsExpanded(!recipe)
    setFavoriteEditExpandedItemId(null)
    setFavoriteEditServingPickerItemId(null)
    setFavoriteEditServingLoadingId(null)
    setFavoriteEditSearchKind('packaged')
    resetEditorSearch()
    setFavoriteEditSearchQuery('')
    setFavoriteEditReplaceItemId(null)
    setFavoriteEditSearchResults([])
    setFavoriteEditSearchError('')
    const portion = savedMealPortion(item.favorite?.raw || item.entry?.raw)
    const scale = Number(portion?.__portionScale) || 1
    const wholeServings = Number(portion?.__portionRecipeServings) > 0 ? Number(portion?.__portionRecipeServings) : 1
    setFavoriteEditRecipeServings(wholeServings)
    let portionUnit: MealPortionUnit = portion?.__portionUnit === 'g' || portion?.__portionUnit === 'oz' ? portion.__portionUnit : 'serving'
    const savedAmount = nullableNumber(portion?.__portionAmount)
    const wholeGrams = nullableNumber(portion?.__portionTotalWeightG)
    let restoredAmount = savedAmount != null && savedAmount > 0 ? savedAmount : null
    if (restoredAmount == null && portionUnit !== 'serving') {
      if (wholeGrams != null && wholeGrams > 0) restoredAmount = wholeGrams * scale / (portionUnit === 'oz' ? 28.349523125 : 1)
      else portionUnit = 'serving'
    }
    if (restoredAmount == null) restoredAmount = scale * wholeServings
    // A saved scale is authoritative, even when old displayed ounce amounts were rounded.
    setFavoriteEditSavedScale(scale)
    setFavoriteEditPortionControlEnabled(scale !== 1 || portion?.__portionControlEnabled === true || !!(legacyConsumedRecipe && eaten !== recipeYield))
    setFavoriteEditPortionAmount(String(restoredAmount))
    setFavoriteEditPortionUnit(portionUnit)
    setFavoriteEditPortionChoice(scale === 1 ? 'whole' : scale === 0.5 && portionUnit === 'serving' ? 'half' : 'custom')
  }

  const buildImportedRecipeItems = async (ingredients: string[]) => {
    const items: FavoriteAdjustItem[] = []
    const missing: string[] = []
    for (const line of ingredients.slice(0, 80)) {
      const request = parseRecipeAmount(line)
      if (!request) { missing.push(line); continue }
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 12000)
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/food-data?source=usda&kind=single&localOnly=1&q=${encodeURIComponent(request.lookup)}&limit=20`,
          { headers: buildNativeAuthHeaders(session?.token || '', { includeCookie: true }), signal: controller.signal },
        )
        const data = await res.json().catch(() => ({}))
        const food = res.ok ? chooseRecipeFood(Array.isArray(data?.items) ? data.items : [], request) : null
        const measured = food ? measuredRecipeFood(food, request) : null
        if (!measured) { missing.push(line); continue }
        const item = buildFavoriteAdjustItemFromSearchFood(measured as SearchFoodItem)
        items.push({ ...item, id: `recipe-${items.length}-${String(item.id)}` })
      } catch {
        missing.push(line)
      } finally {
        clearTimeout(timer)
      }
    }
    return { items, missing }
  }

  const buildRecommendedMealBuilderItems = (meal: RecommendedMeal) =>
    meal.items.filter(item => item.servings > 0).map((item, index) => {
      const id = `recommended-${meal.id}-${index}`
      const adjusted = buildFavoriteAdjustItemFromSearchFood({ ...item, id: item.id || id })
      return { ...adjusted, id }
    })

  const openNativeMealBuilder = (
    meal: string,
    prefill?: { mealPhoto?: MealPhoto; photoNotice?: string; recommendation?: RecommendedMeal; name?: string; ingredients?: string[]; items?: FavoriteAdjustItem[]; steps?: string[]; servings?: number | null },
  ) => {
    if (prefill?.ingredients?.length && !prefill?.items?.length) {
      openNativeImportRecipe(meal)
      applyImportedRecipe({ title: prefill.name || 'Recipe', servings: prefill.servings || null, ingredients: prefill.ingredients, steps: prefill.steps || [], sourceUrl: null, prepMinutes: null, cookMinutes: null })
      return
    }
    setSaveRecipeCopy(false)
    setMealPhoto(prefill?.mealPhoto ? { ...prefill.mealPhoto, keep: false } : null)
    setPhotoNotice(prefill?.photoNotice || (prefill?.recommendation
      ? 'Not medical advice. Check allergens and dietary restrictions before eating.'
      : ''))
    const prefillItems = prefill?.items || []
    const suggestion = prefill?.recommendation
    const yieldCount = suggestion?.recipe?.servings || 1
    setMealRecipe(suggestion ? {
      title: suggestion.mealName, steps: suggestion.recipe?.steps || [], servings: yieldCount,
      ingredients: suggestion.items.map(item => `${item.servings} × ${item.serving_size || '1 serving'} ${item.name}`),
      sourceUrl: null, prepMinutes: suggestion.recipe?.prepMinutes ?? null, cookMinutes: suggestion.recipe?.cookMinutes ?? null,
      reason: suggestion.why, recommendationId: suggestion.id,
    } : null)
    setRecipeServingsEaten(suggestion ? String(yieldCount) : '')
    recipeServingsAppliedRef.current = yieldCount
    setFavoritesTargetMeal(meal)
    setFavoriteActionItem(null)
    setFavoritePreviewItem(null)
    setFavoriteAdjustItem(null)
    setFavoriteAdjustItems([])
    setFavoriteRenameItem(null)
    setFavoriteRenameValue('')
    setFavoriteEditItem(null)
    setFavoriteEditItems(prefillItems)
    setFavoriteEditName(normalizeFavoriteLabel(prefill?.name || ''))
    setFavoriteEditTime(formatEditorTime(new Date().toISOString()))
    setFavoriteEditTimePickerOpen(false)
    setFavoriteEditIngredientsExpanded(prefillItems.length > 0)
    setFavoriteEditExpandedItemId(null)
    setFavoriteEditServingPickerItemId(null)
    setFavoriteEditServingLoadingId(null)
    setFavoriteEditSearchKind('packaged')
    resetEditorSearch()
    setFavoriteEditSearchQuery('')
    setFavoriteEditReplaceItemId(null)
    setFavoriteEditSearchResults([])
    setFavoriteEditSearchError('')
    setFavoriteEditPortionControlEnabled(false)
    setFavoriteEditPortionAmount('1')
    setFavoriteEditPortionUnit('serving')
    setFavoriteEditPortionChoice('whole')
    setFavoriteEditSavedScale(null)
    setFavoriteEditRecipeServings(1)
    setFavoriteEditMissingReportOpen(false)
    setMealBuilderOpen(true)
    setSectionMenuMeal(null)
  }

  useEffect(() => {
    if (mode !== 'signedIn' || !session?.token) return
    const subscription = DeviceEventEmitter.addListener('helfi:food-photo-review', (payload?: any) => {
      if (payload?.mealPhoto && payload.mealPhoto.owner !== session.user.id) return
      const items = Array.isArray(payload?.items) ? payload.items.filter(isUsableAnalyzedFood) : []
      if (!items.length) return
      const meal = MEALS.some((entry) => entry.key === payload?.meal) ? payload.meal : 'other'
      if (typeof payload?.localDate === 'string') setSelectedDate(payload.localDate)
      closeAllAddMenus()
      openNativeMealBuilder(meal, {
        name: suggestMealName(items),
        mealPhoto: payload.mealPhoto,
        photoNotice: `Review before saving\n${photoReviewNotice(payload)}`,
        items: items.map((entry: any) => buildFavoriteAdjustItemFromSearchFood(entry)),
      })
    })
    return () => subscription.remove()
  }, [mode, session?.token])

  const resetImportRecipe = () => {
    setImportRecipeMode('url')
    setImportRecipeUrl('')
    setImportRecipePhotoAssets([])
    setImportRecipeLoading(false)
    setImportRecipeError('')
    setImportRecipe(null)
    setImportRecipeTitle('')
    setImportRecipeServings('')
    setImportRecipeIngredientsText('')
    setImportRecipeStepsText('')
  }

  const applyImportedRecipe = (recipe: ImportedRecipe) => {
    setImportRecipe(recipe)
    setImportRecipeTitle(recipe.title || 'Recipe')
    setImportRecipeServings(recipe.servings ? String(recipe.servings) : '')
    setImportRecipeIngredientsText((recipe.ingredients || []).join('\n'))
    setImportRecipeStepsText((recipe.steps || []).join('\n'))
  }

  const openNativeImportRecipe = (meal: string) => {
    setImportRecipeTargetMeal(meal)
    resetImportRecipe()
    setImportRecipeOpen(true)
    setSectionMenuMeal(null)
  }

  const doImportRecipeFromUrl = async () => {
    if (importingRecipe.current) return
    importingRecipe.current = true
    try {
      if (!session?.token) return
      const url = importRecipeUrl.trim()
      if (!isValidHttpUrl(url)) {
        setImportRecipeError('Please paste a valid recipe link (it must start with http:// or https://).')
        return
      }
      const aiAllowed = await requestAiDataSharingPermission()
      if (!aiAllowed) {
        setImportRecipeError('AI request not sent.')
        return
      }
      setImportRecipeLoading(true)
      setImportRecipeError('')
      const res = await fetch(`${API_BASE_URL}/api/recipe-import`, {
        method: 'POST',
        headers: buildNativeAuthHeaders(session.token, { json: true, includeCookie: true }),
        body: JSON.stringify({ url }),
      })
      const data: any = await res.json().catch(() => ({}))
      if (!res.ok || !data?.recipe) {
        setImportRecipeError(String(data?.message || data?.error || 'Import failed. Please try a different link or use a photo.'))
        return
      }
      applyImportedRecipe(data.recipe as ImportedRecipe)
      setImportRecipePhotoAssets([])
    } catch {
      setImportRecipeError('Import failed. Please try again.')
    } finally {
      importingRecipe.current = false
      setImportRecipeLoading(false)
    }
  }

  const chooseImportRecipePhotos = async (source: 'camera' | 'library') => {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow access to continue.')
      return
    }
    const picked =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
        : await ImagePicker.launchImageLibraryAsync({
            quality: 0.7,
            allowsMultipleSelection: true,
            selectionLimit: 6,
          })
    if (picked.canceled || !picked.assets?.length) {
      if (source === 'camera') {
        Alert.alert(
          'No photo taken',
          'If you are using the simulator, camera capture is not available. Use Photo Library or test the camera on a real iPhone.',
        )
      }
      return
    }
    setImportRecipeError('')
    setImportRecipePhotoAssets((prev) => {
      const next = [...prev]
      picked.assets.forEach((asset) => {
        if (!asset.uri) return
        if (next.some((existing) => existing.uri === asset.uri)) return
        next.push(asset)
      })
      return next.slice(0, 6)
    })
  }

  const doImportRecipeFromPhoto = async () => {
    if (importingRecipe.current) return
    importingRecipe.current = true
    try {
      if (!session?.token) return
      if (importRecipePhotoAssets.length === 0) {
        setImportRecipeError('Please add at least 1 photo.')
        return
      }
      const aiAllowed = await requestAiDataSharingPermission()
      if (!aiAllowed) {
        setImportRecipeError('AI request not sent.')
        return
      }
      setImportRecipeLoading(true)
      setImportRecipeError('')
      const form = new FormData()
      for (const asset of importRecipePhotoAssets.slice(0, 6)) {
        const photo = await prepareFoodPhotoForUpload(asset)
        form.append('images', photo as any)
      }
      if (!(await confirmFoodPhotoUse(form, session.token, importRecipePhotoAssets.length))) return
      const res = await fetch(`${API_BASE_URL}/api/recipe-import`, {
        method: 'POST',
        headers: buildNativeAuthHeaders(session.token, { includeCookie: true }),
        body: form,
      })
      const data: any = await res.json().catch(() => ({}))
      if (!res.ok || !data?.recipe) {
        setImportRecipeError(String(data?.message || data?.error || 'Import failed. Please try again with a clearer photo.'))
        return
      }
      applyImportedRecipe(data.recipe as ImportedRecipe)
      setImportRecipePhotoAssets([])
    } catch {
      setImportRecipeError('Import failed. Please try again.')
    } finally {
      importingRecipe.current = false
      setImportRecipeLoading(false)
    }
  }

  const continueImportedRecipeToBuilder = async () => {
    if (!importRecipe || importRecipeLoading || !session?.token) return
    const ingredients = cleanRecipeLines(importRecipeIngredientsText)
    const steps = cleanRecipeLines(importRecipeStepsText)
    const servingsRaw = importRecipeServings.trim()
    const servings = servingsRaw && Number.isFinite(Number(servingsRaw)) && Number(servingsRaw) > 0 ? Number(servingsRaw) : null
    if (servingsRaw && (!servings || !Number.isSafeInteger(servings))) { setImportRecipeError('Enter a whole number of servings above zero.'); return }
    if (ingredients.length > 60 || steps.length > 30) { setImportRecipeError('Use up to 60 ingredients and 30 steps.'); return }
    if (!ingredients.length) { setImportRecipeError('Add the ingredients and measured amounts first.'); return }
    setImportRecipeLoading(true)
    setImportRecipeError('')
    try {
      const resolved = await buildImportedRecipeItems(ingredients)
      if (resolved.missing.length) {
        Alert.alert('Check recipe ingredients', `Add measured grams or ml and choose one food for: ${resolved.missing.join('; ')}. Remove optional extras you are not using. No meal has been saved.`)
        setImportRecipeError(`Check these ingredients before continuing: ${resolved.missing.join('; ')}. Use grams or ml, choose one food for alternatives, and remove optional extras you are not using. No meal has been saved.`)
        return
      }
      const recipe = { ...importRecipe, title: normalizeFavoriteLabel(importRecipeTitle) || importRecipe.title || 'Recipe', ingredients, steps, servings }
      setImportRecipeOpen(false)
      openNativeMealBuilder(importRecipeTargetMeal, { name: recipe.title, items: resolved.items })
      setMealRecipe(recipe)
      setRecipeServingsEaten(String(servings || 1))
      recipeServingsAppliedRef.current = servings || 1
    } finally {
      setImportRecipeLoading(false)
    }
  }

  const updateRecipeServingsEaten = (value: string) => {
    // Keep the complete recipe immutable; preview/save derive the eaten share.
    setRecipeServingsEaten(value)
  }

  const openMealEntryEditor = (entry: FoodEntry) => {
    const meal = String(entry.meal || entry.category || favoritesTargetMeal || 'uncategorized').toLowerCase()
    setFavoritesTargetMeal(meal)
    setEntryMenu(null)
    closeEntrySwipeMenus()
    openFavoriteEditor(buildFavoritesListItemFromEntry(entry))
    setFavoriteEditSearchKind('single')
  }

  const updateFavoriteFromEditor = async (choice?: PhotoChoice | null) => {
    const isMealBuilder = mealBuilderOpen && !favoriteEditItem
    if (favoriteEditPortionControlEnabled && mealRecipe && recipePortionRatio(recipeServingsEaten, 1) == null) {
      Alert.alert('Check servings', 'Enter the number of recipe servings you ate before saving.')
      return
    }
    if (favoriteEditPortionScale == null || favoriteEditItems.some((item) => !Number.isFinite(item.servings) || item.servings <= 0)) {
      Alert.alert('Check portion amount', 'Enter a positive amount before saving.')
      return
    }
    const recipeWholeServings = mealRecipe && Number(mealRecipe.servings) > 0 ? Number(mealRecipe.servings) : 1
    const recipeMetadata = {
      __portionScale: favoriteEditPortionScale,
      __portionControlEnabled: favoriteEditPortionControlEnabled,
      __portionUnit: !favoriteEditPortionControlEnabled || mealRecipe ? 'serving' : favoriteEditPortionUnit,
      __portionAmount: mealRecipe
        ? favoriteEditPortionControlEnabled ? Number(recipeServingsEaten) : recipeWholeServings
        : favoriteEditPortionControlEnabled ? Number(favoriteEditPortionAmount) : favoriteEditRecipeServings,
      __portionTotalWeightG: favoriteEditWholeGrams,
      __portionRecipeServings: mealRecipe ? recipeWholeServings : favoriteEditRecipeServings,
      ...(mealRecipe?.recommendationId ? { __origin: 'ai-recommended', __aiRecipe: mealRecipe, __aiWhy: mealRecipe.reason, __aiMealId: mealRecipe.recommendationId } : {}),
      ...(mealRecipe ? { __importRecipe: mealRecipe, __nativeRecipeServingsEaten: favoriteEditPortionControlEnabled ? Number(recipeServingsEaten) : recipeWholeServings } : {}),
    }
    if (!favoriteEditItem && !isMealBuilder) return
    if (favoriteEditItems.length === 0) {
      Alert.alert('Add ingredients', 'Add at least one ingredient first.')
      return
    }
    const fallbackName = favoriteEditItems.map((item) => item.name).filter(Boolean).slice(0, 3).join(', ')
    const nextName = normalizeFavoriteLabel(favoriteEditName) || favoriteEditItem?.label || fallbackName || 'Built meal'
    const totals = calculateFavoriteAdjustTotals(favoriteEditPortionItems)
    const nextItems = favoriteEditItems.map((entry) => ({
      ...(entry.raw && typeof entry.raw === 'object' ? entry.raw : {}),
      id: entry.raw?.id || entry.id,
      name: entry.name,
      label: entry.name,
      serving_size: entry.servingLabel,
      servings: Number.isFinite(Number(entry.servings)) && Number(entry.servings) > 0 ? Number(entry.servings) : 1,
      ...favoriteAdjustPersistenceFields(entry),
      selectedServingId: entry.selectedServingId || null,
      servingOptions: Array.isArray(entry.servingOptions) && entry.servingOptions.length > 0 ? entry.servingOptions : null,
      calories: Math.max(0, Number(entry.calories) || 0),
      protein_g: Math.max(0, Number(entry.protein) || 0),
      carbs_g: Math.max(0, Number(entry.carbs) || 0),
      fat_g: Math.max(0, Number(entry.fat) || 0),
      fiber_g: optionalNutrient(entry.fiber),
      sugar_g: optionalNutrient(entry.sugar),
    }))

    if (isMealBuilder) {
      const meal = String(favoritesTargetMeal || 'uncategorized').toLowerCase()
      const nutrition = {
        calories: Math.max(0, Math.round(Number(totals.calories) || 0)),
        calories_kcal: Math.max(0, Math.round(Number(totals.calories) || 0)),
        protein: Math.max(0, roundTo(Number(totals.protein) || 0, 3)),
        protein_g: Math.max(0, roundTo(Number(totals.protein) || 0, 3)),
        carbs: Math.max(0, roundTo(Number(totals.carbs) || 0, 3)),
        carbs_g: Math.max(0, roundTo(Number(totals.carbs) || 0, 3)),
        fat: Math.max(0, roundTo(Number(totals.fat) || 0, 3)),
        fat_g: Math.max(0, roundTo(Number(totals.fat) || 0, 3)),
        fiber: roundOptionalNutrient(totals.fiber, 3),
        fiber_g: roundOptionalNutrient(totals.fiber, 3),
        sugar: roundOptionalNutrient(totals.sugar, 3),
        sugar_g: roundOptionalNutrient(totals.sugar, 3),
        customMeal: true,
        method: 'meal-builder',
        ...recipeMetadata,
        ...(nextItems.length > 1 ? { __voiceBuiltMeal: true } : {}),
      }
      const requested = choice?.keep && !mealRecipe
      const imageUrl = requested ? await saveDiaryPhoto(choice, selectedDate, session?.token || '') : null
      if (requested && !activePhotoOwner(choice.owner, session?.token || '')) {
        Alert.alert('Account changed', 'Reopen the diary before saving this meal.')
        return
      }
      const ok = await createFoodEntry({
        name: nextName,
        meal,
        ...(imageUrl ? { imageUrl } : {}),
        calories: nutrition.calories,
        protein: nutrition.protein,
        carbs: nutrition.carbs,
        fat: nutrition.fat,
        fiber: nutrition.fiber,
        sugar: nutrition.sugar,
        description: nextItems.map((item) => item.name).join(', ') || nextName,
        localDate: selectedDate,
        items: nextItems,
        nutrition,
        total: { ...nutrition },
        createdAt: editorTimeToDate(selectedDate, favoriteEditTime),
      })
      if (!ok) {
        Alert.alert('Save failed', 'Could not save this meal.')
        return
      }
      if (requested && !imageUrl) Alert.alert('Meal saved without photo', 'Your meal details are saved. The photo could not be attached.')
      if (mealRecipe && saveRecipeCopy) {
        const saved = await saveFavorites([{
          id: `recipe-${Date.now()}`, name: nextName, meal, description: nextName, items: nextItems,
          nutrients: nutrition, custom: true, method: 'meal-builder', createdAt: Date.now(),
          raw: { nutrition, total: nutrition, recipe: mealRecipe, customMeal: true },
        }, ...favorites])
        if (!saved) Alert.alert('Diary saved', 'Only the diary entry was saved. You can add it to Favorites from the diary.')
      }
      setMealBuilderOpen(false)
      setFavoriteEditItems([])
      setFavoriteEditName('')
      setFavoriteEditIngredientsExpanded(false)
      setFavoriteEditExpandedItemId(null)
      setFavoriteEditServingPickerItemId(null)
      setFavoriteEditServingLoadingId(null)
      return
    }

    if (favoriteEditItem?.entry && !favoriteEditItem.favorite) {
      if (!authHeaders) {
        Alert.alert('Save failed', 'Please sign in again and retry.')
        return
      }
      const sourceEntry = favoriteEditItem.entry
      const meal = String(favoritesTargetMeal || sourceEntry.meal || sourceEntry.category || 'uncategorized').toLowerCase()
      const baseNutrition =
        sourceEntry.raw?.nutrients && typeof sourceEntry.raw.nutrients === 'object'
          ? sourceEntry.raw.nutrients
          : sourceEntry.nutrients && typeof sourceEntry.nutrients === 'object'
          ? sourceEntry.nutrients
          : {}
      const nutrition = {
        ...(baseNutrition as any),
        calories: Math.max(0, Math.round(Number(totals.calories) || 0)),
        calories_kcal: Math.max(0, Math.round(Number(totals.calories) || 0)),
        protein: Math.max(0, roundTo(Number(totals.protein) || 0, 3)),
        protein_g: Math.max(0, roundTo(Number(totals.protein) || 0, 3)),
        carbs: Math.max(0, roundTo(Number(totals.carbs) || 0, 3)),
        carbs_g: Math.max(0, roundTo(Number(totals.carbs) || 0, 3)),
        fat: Math.max(0, roundTo(Number(totals.fat) || 0, 3)),
        fat_g: Math.max(0, roundTo(Number(totals.fat) || 0, 3)),
        fiber: roundOptionalNutrient(totals.fiber, 3),
        fiber_g: roundOptionalNutrient(totals.fiber, 3),
        sugar: roundOptionalNutrient(totals.sugar, 3),
        sugar_g: roundOptionalNutrient(totals.sugar, 3),
        customMeal: true,
        method: 'meal-builder',
        ...recipeMetadata,
        ...(nextItems.length > 1 ? { __voiceBuiltMeal: true } : {}),
      }
      const res = await fetch(`${API_BASE_URL}/api/food-log`, {
        method: 'PUT',
        headers: buildNativeAuthHeaders(session?.token || '', { json: true, includeCookie: true }),
        body: JSON.stringify({
          id: sourceEntry.id,
          name: nextName,
          description: nextItems.map((item) => item.name).join(', ') || nextName,
          meal,
          category: meal,
          localDate: sourceEntry.localDate || selectedDate,
          nutrition,
          total: { ...nutrition },
          items: nextItems,
          imageUrl: typeof sourceEntry.raw?.imageUrl === 'string' ? sourceEntry.raw.imageUrl : undefined,
          createdAt: editorTimeToDate(sourceEntry.localDate || selectedDate, favoriteEditTime, sourceEntry.createdAt),
        }),
      })
      if (!res.ok) {
        Alert.alert('Save failed', 'Could not save this meal.')
        return
      }

      const updatedCreatedAt = editorTimeToDate(sourceEntry.localDate || selectedDate, favoriteEditTime, sourceEntry.createdAt)
      setEntries((prev) =>
        prev.map((entry) =>
          String(entry.id) === String(sourceEntry.id)
            ? normalizeFoodApiEntry({
                ...(sourceEntry.raw || {}),
                id: sourceEntry.id,
                name: nextName,
                description: nextItems.map((item) => item.name).join(', ') || nextName,
                meal,
                category: meal,
                localDate: sourceEntry.localDate || selectedDate,
                nutrients: nutrition,
                nutrition,
                total: { ...nutrition },
                items: nextItems,
                createdAt: updatedCreatedAt,
              })
            : entry,
        ),
      )

      setFavoriteEditItem(null)
      setFavoriteEditItems([])
      setFavoriteEditName('')
      setFavoriteEditIngredientsExpanded(false)
      setFavoriteEditExpandedItemId(null)
      setFavoriteEditServingPickerItemId(null)
      setFavoriteEditServingLoadingId(null)
      return
    }

    if (!favoriteEditItem?.favorite) return
    const sourceFavorite = favoriteEditItem.favorite
    const meal = String(sourceFavorite.meal || favoriteEditItem.entry?.meal || favoritesTargetMeal || 'uncategorized').toLowerCase()
    const method = String(sourceFavorite.method || sourceFavorite.raw?.method || '').toLowerCase()
    const custom =
      isCustomFavoriteMeal(
        {
          ...(sourceFavorite.raw || {}),
          method,
          customMeal: sourceFavorite.custom === true || sourceFavorite.raw?.customMeal === true,
        },
        nextItems,
      ) || sourceFavorite.custom === true

    const nextFavorite: FavoriteMeal = {
      ...sourceFavorite,
      name: nextName,
      description: nextName,
      meal,
      custom,
      items: nextItems,
      nutrients: {
        calories: Math.max(0, Math.round(Number(totals.calories) || 0)),
        protein: Math.max(0, roundTo(Number(totals.protein) || 0, 3)),
        carbs: Math.max(0, roundTo(Number(totals.carbs) || 0, 3)),
        fat: Math.max(0, roundTo(Number(totals.fat) || 0, 3)),
        fiber: roundOptionalNutrient(totals.fiber, 3),
        sugar: roundOptionalNutrient(totals.sugar, 3),
      },
      raw: {
        ...(sourceFavorite.raw || {}),
        label: nextName,
        description: nextName,
        meal,
        category: meal,
        items: nextItems,
        nutrients: null,
        nutrition: {
          ...((sourceFavorite.raw?.nutrition || sourceFavorite.raw?.total || {}) as any),
          ...recipeMetadata,
          calories: Math.max(0, Math.round(Number(totals.calories) || 0)),
          protein: Math.max(0, roundTo(Number(totals.protein) || 0, 3)),
          carbs: Math.max(0, roundTo(Number(totals.carbs) || 0, 3)),
          fat: Math.max(0, roundTo(Number(totals.fat) || 0, 3)),
          fiber: roundOptionalNutrient(totals.fiber, 3),
          sugar: roundOptionalNutrient(totals.sugar, 3),
        },
        total: {
          ...((sourceFavorite.raw?.total || sourceFavorite.raw?.nutrition || {}) as any),
          ...recipeMetadata,
          calories: Math.max(0, Math.round(Number(totals.calories) || 0)),
          protein: Math.max(0, roundTo(Number(totals.protein) || 0, 3)),
          carbs: Math.max(0, roundTo(Number(totals.carbs) || 0, 3)),
          fat: Math.max(0, roundTo(Number(totals.fat) || 0, 3)),
          fiber: roundOptionalNutrient(totals.fiber, 3),
          sugar: roundOptionalNutrient(totals.sugar, 3),
        },
        method: method || (custom ? 'meal-builder' : 'text'),
        ...(custom ? { customMeal: true } : {}),
      },
    }

    const next = favorites.map((favorite) =>
      favorite.id === sourceFavorite.id ? normalizeFavoriteMeal(favoriteStorageRecord(nextFavorite)) || nextFavorite : favorite,
    )
    if (!await saveFavorites(next)) return
    const updatedListItem = buildFavoritesListItemFromFavorite(normalizeFavoriteMeal(favoriteStorageRecord(nextFavorite)) || nextFavorite)
    setFavoriteEditItem(null)
    setFavoriteEditItems([])
    setFavoriteEditName('')
    setFavoriteEditIngredientsExpanded(false)
    setFavoriteEditExpandedItemId(null)
    setFavoriteEditServingPickerItemId(null)
    setFavoriteEditServingLoadingId(null)
    Alert.alert('Favorite updated', 'Would you like to add this updated meal to your diary now?', [
      {
        text: 'Not now',
        style: 'cancel',
      },
      {
        text: 'Add Meal',
        onPress: () => {
          void addFavoriteToDiary(updatedListItem)
        },
      },
    ])
  }

  const appendItemsToFavoriteEditor = useCallback((items: FavoriteAdjustItem[]) => {
    if (!items.length) return
    setFavoriteEditIngredientsExpanded(true)
    setFavoriteEditItems((prev) => [...prev, ...items])
    setFavoriteEditName((current) => suggestMealName(items, current))
    setFavoriteEditExpandedItemId(items[0]?.id || null)
  }, [])

  const addSearchResultToFavoriteEditor = (item: SearchFoodItem) => {
    if (favoriteEditReplaceItemId) {
      if (!hasServingOptionMacroData({ ...item, calories: item.calories ?? item.calories_kcal })) {
        Alert.alert('Food details unavailable', 'Choose a food with calories, protein, carbs and fat before replacing it.')
        return
      }
      const previous = favoriteEditItems.find((entry) => entry.id === favoriteEditReplaceItemId)
      if (!previous) {
        setFavoriteEditReplaceItemId(null)
        Alert.alert('Choose the food again', 'Open Change food on the food you want to replace.')
        return
      }
      let replacement = buildFavoriteAdjustItemFromSearchFood(item)
      // Carry a real measured amount only when this source supports the same unit.
      // A count of servings does not establish equivalent mass across two foods.
      const keepMeasuredAmount = previous.amountUnit !== 'serving'
        && favoriteAmountUnitOptions(replacement).includes(previous.amountUnit)
        && Number(previous.amountInput) > 0
      if (keepMeasuredAmount) {
        replacement = updateFavoriteAdjustItemAmount(
          updateFavoriteAdjustItemUnit(replacement, previous.amountUnit), previous.amountInput,
        )
      }
      const updated = { ...replacement, id: previous.id }
      setFavoriteEditItems((items) => items.map((entry) => entry.id === previous.id ? updated : entry))
      setFavoriteEditIngredientsExpanded(true)
      setFavoriteEditExpandedItemId(previous.id)
      setFavoriteEditServingPickerItemId(null)
      setFavoriteEditReplaceItemId(null)
      if (!keepMeasuredAmount) Alert.alert('Check amount', 'The replacement uses its own serving size. Check its amount before saving.')
    } else {
      appendItemsToFavoriteEditor([buildFavoriteAdjustItemFromSearchFood(item)])
    }
    resetEditorSearch()
    setFavoriteEditSearchQuery('')
    setFavoriteEditSearchResults([])
    setFavoriteEditSearchError('')
  }

  const beginFavoriteEditReplacement = (item: FavoriteAdjustItem) => {
    const source = String(item.raw?.__source || item.raw?.source || '')
    const kind = source === 'openfoodfacts' || source === 'fatsecret' && !!item.raw?.brand ? 'packaged' : 'single'
    setFavoriteEditReplaceItemId(item.id)
    setFavoriteEditSearchKind(kind)
    setFavoriteEditSearchQuery(item.name)
    setFavoriteEditSearchError('')
    void runFavoriteEditSearch(kind, item.name)
    favoriteEditScrollRef.current?.scrollTo({ y: Math.max(0, favoriteEditSearchTopRef.current - 8), animated: true })
  }

  const addFavoriteListItemToFavoriteEditor = (item: FavoritesListItem) => {
    const items = buildFavoriteAdjustItems(item)
    if (!items.length) return
    appendItemsToFavoriteEditor(items)
    setFavoritesOpen(false)
    setFavoritesUsageMode('diary')
  }

  const runFavoriteEditSearch = async (
    kindOverride?: 'single' | 'packaged',
    queryOverride?: string,
  ) => {
    const request = ++editorSearchId.current
    const kind = kindOverride || favoriteEditSearchKind
    const query = String(queryOverride ?? favoriteEditSearchQuery).trim()
    setFavoriteEditSearchResults([])
    setFavoriteEditSearchLoading(false)
    if (!query) {
      setFavoriteEditSearchError('Please enter a food name to search.')
      return
    }
    if (!authHeaders) return

    const sourceParam = kind === 'single' ? 'usda' : 'auto'

    try {
      setFavoriteEditSearchLoading(true)
      setFavoriteEditSearchError('')
      const res = await fetch(
        `${API_BASE_URL}/api/food-data?source=${sourceParam}&kind=${kind}&q=${encodeURIComponent(query)}&limit=20`,
        { headers: authHeaders },
      )
      const data: any = await res.json().catch(() => ({}))
      if (request !== editorSearchId.current) return
      if (!res.ok) {
        setFavoriteEditSearchResults([])
        setFavoriteEditSearchError('Search failed. Please try again.')
        return
      }
      let items: SearchFoodItem[] = Array.isArray(data?.items) ? data.items : []
      if (kind === 'single') {
        items = items.filter((entry) => entry?.source === 'usda' || entry?.__custom === true)
      }
      const sorted = sortSearchResultsAz(items, { kind, query })
      setFavoriteEditSearchResults(sorted)
      if (sorted.length === 0) {
        setFavoriteEditSearchError('No results yet. Try a different search.')
      }
    } catch {
      if (request !== editorSearchId.current) return
      setFavoriteEditSearchResults([])
      setFavoriteEditSearchError('Search failed. Please try again.')
    } finally {
      if (request === editorSearchId.current) setFavoriteEditSearchLoading(false)
    }
  }

  const removeFavoriteEditIngredient = (id: string) => {
    setFavoriteEditItems((prev) => prev.filter((item) => item.id !== id))
    setFavoriteEditExpandedItemId((prev) => (prev === id ? null : prev))
    setFavoriteEditServingPickerItemId((prev) => (prev === id ? null : prev))
  }

  const updateFavoriteEditIngredientName = (id: string, name: string) => {
    setFavoriteEditItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, name } : item)),
    )
  }

  const updateFavoriteEditIngredientNutrient = (
    id: string,
    key: 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber' | 'sugar',
    totalValue: string,
  ) => {
    setFavoriteEditItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        const servings = Number.isFinite(Number(item.servings)) && Number(item.servings) > 0 ? Number(item.servings) : 1
        const total = key === 'fiber' || key === 'sugar' ? optionalNutrient(totalValue) : Math.max(0, Number(totalValue) || 0)
        return { ...item, [key]: scaleOptionalNutrient(total, 1 / (servings * nutritionServingMultiplier(item.raw))) }
      }),
    )
  }

  const cacheFavoriteEditServingOptions = (
    id: string,
    options: SearchFoodServingOption[],
    identifiers?: { source?: string; id?: string } | null,
  ) => {
    setFavoriteEditItems((prev) =>
      prev.map((entry) => {
        if (entry.id !== id) return entry
        const raw = entry.raw && typeof entry.raw === 'object' ? entry.raw : {}
        return {
          ...entry,
          servingOptions: options,
          selectedServingId: findSelectedServingId(options, entry.servingLabel, entry.selectedServingId),
          raw: {
            ...raw,
            ...(identifiers ? { servingOptionsSource: { ...identifiers } } : {}),
            servingOptions: options,
          },
        }
      }),
    )
  }

  const fetchServingOptionsForFavoriteEditItem = async (item: FavoriteAdjustItem) => {
    if (!authHeaders) return []
    const lookup = servingLookupForFavoriteAdjustItem(item)
    if (!lookup) return []

    const res = await fetch(
      `${API_BASE_URL}/api/food-data/servings?source=${encodeURIComponent(lookup.source)}&id=${encodeURIComponent(lookup.id)}`,
      { headers: authHeaders },
    )
    const data: any = await res.json().catch(() => ({}))
    if (!res.ok) return []
    const options = normalizeFavoriteServingOptions(data?.options).filter((option) => !option.foodName || isFoodIdentityCompatible(item.name, option.foodName))
    if (options.length > 0) cacheFavoriteEditServingOptions(item.id, options, lookup)
    return options
  }

  const searchServingOptionsForFavoriteEditItem = async (item: FavoriteAdjustItem) => {
    if (!authHeaders) return []
    const query = searchQueryForFavoriteAdjustItem(item)
    if (!query) return []

    const res = await fetch(
      `${API_BASE_URL}/api/food-data?source=usda&kind=single&q=${encodeURIComponent(query)}&limit=8`,
      { headers: authHeaders },
    )
    const data: any = await res.json().catch(() => ({}))
    if (!res.ok) return []
    const results: SearchFoodItem[] = Array.isArray(data?.items) ? data.items : []
    const compatible = results.filter((entry) => isFoodIdentityCompatible(item.name, String(entry.name || '')))
    const best = compatible.find((entry) => entry?.__custom === true || entry?.source === 'custom') || compatible[0] || null
    if (!best) return []

    const directOptions = normalizeFavoriteServingOptions(best.servingOptions).filter((option) => !option.foodName || isFoodIdentityCompatible(item.name, option.foodName))
    const lookup = servingLookupForFavoriteAdjustItem({
      ...item,
      raw: best,
    })
    if (directOptions.length > 0) {
      cacheFavoriteEditServingOptions(item.id, directOptions, lookup)
      return directOptions
    }
    if (!lookup) return []

    const resOptions = await fetch(
      `${API_BASE_URL}/api/food-data/servings?source=${encodeURIComponent(lookup.source)}&id=${encodeURIComponent(lookup.id)}`,
      { headers: authHeaders },
    )
    const optionsData: any = await resOptions.json().catch(() => ({}))
    if (!resOptions.ok) return []
    const fetchedOptions = normalizeFavoriteServingOptions(optionsData?.options).filter((option) => !option.foodName || isFoodIdentityCompatible(item.name, option.foodName))
    if (fetchedOptions.length > 0) cacheFavoriteEditServingOptions(item.id, fetchedOptions, lookup)
    return fetchedOptions
  }

  const openFavoriteEditServingPicker = async (item: FavoriteAdjustItem) => {
    const existing = normalizeFavoriteServingOptions(item.servingOptions || item.raw?.servingOptions).filter((option) => !option.foodName || isFoodIdentityCompatible(item.name, option.foodName))
    if (existing.length > 0 && (existing.every((option) => !!option.foodName) || !servingLookupForFavoriteAdjustItem(item))) {
      setFavoriteEditServingPickerItemId(item.id)
      return
    }
    const fallback = buildFallbackFavoriteServingOptions(item)
    const openWithFallback = () => {
      if (fallback.length === 0) return false
      cacheFavoriteEditServingOptions(item.id, fallback)
      setFavoriteEditServingPickerItemId(item.id)
      return true
    }

    try {
      setFavoriteEditServingLoadingId(item.id)
      const fetched = await fetchServingOptionsForFavoriteEditItem(item)
      const options = fetched.length > 0 ? fetched : await searchServingOptionsForFavoriteEditItem(item)
      if (options.length === 0) {
        if (openWithFallback()) return
        Alert.alert('Serving sizes unavailable', 'I could not find serving choices for this ingredient yet.')
        return
      }
      setFavoriteEditServingPickerItemId(item.id)
    } catch {
      if (openWithFallback()) return
      Alert.alert('Serving sizes unavailable', 'I could not load serving choices for this ingredient.')
    } finally {
      setFavoriteEditServingLoadingId((prev) => (prev === item.id ? null : prev))
    }
  }

  const applyFavoriteEditServingOption = (
    itemId: string,
    option: SearchFoodServingOption,
    optionsOverride?: SearchFoodServingOption[],
  ) => {
    const options = optionsOverride || favoriteEditServingPickerOptions
    setFavoriteEditItems((prev) =>
      prev.map((entry) =>
        entry.id === itemId ? applyServingOptionToFavoriteAdjustItem(entry, option, options) : entry,
      ),
    )
    setFavoriteEditServingPickerItemId(null)
  }

  const submitFavoriteEditMissingReport = async () => {
    const trimmedName = favoriteEditMissingReportName.trim()
    if (!trimmedName) {
      setFavoriteEditMissingReportError('Please enter the item name.')
      return
    }
    if (!session?.token) return

    try {
      setFavoriteEditMissingReportBusy(true)
      setFavoriteEditMissingReportError('')
      const res = await fetch(`${API_BASE_URL}/api/food-missing`, {
        method: 'POST',
        headers: buildNativeAuthHeaders(session.token, { json: true, includeCookie: true }),
        body: JSON.stringify({
          name: trimmedName,
          brand: favoriteEditMissingReportBrand.trim() || null,
          chain: favoriteEditMissingReportBrand.trim() || null,
          size: favoriteEditMissingReportSize.trim() || null,
          notes: favoriteEditMissingReportNotes.trim() || null,
          kind: favoriteEditSearchKind,
          query: favoriteEditSearchQuery.trim() || null,
          source: 'favorites-edit',
        }),
      })
      if (!res.ok) {
        setFavoriteEditMissingReportError('Something went wrong. Please try again.')
        return
      }
      setFavoriteEditMissingReportDone(true)
      setFavoriteEditMissingReportBrand('')
      setFavoriteEditMissingReportSize('')
      setFavoriteEditMissingReportNotes('')
    } catch {
      setFavoriteEditMissingReportError('Something went wrong. Please try again.')
    } finally {
      setFavoriteEditMissingReportBusy(false)
    }
  }

  const openFavoriteEditMissingReport = () => {
    setFavoriteEditMissingReportOpen(true)
    setFavoriteEditMissingReportDone(false)
    setFavoriteEditMissingReportError('')
    if (favoriteEditSearchQuery.trim()) setFavoriteEditMissingReportName(favoriteEditSearchQuery.trim())
  }

  const addBarcodeFoodToFavoriteEditor = async () => {
    if (!barcodeFood) return
    appendItemsToFavoriteEditor([
      buildFavoriteAdjustItemFromSearchFood({
        ...barcodeFood,
        serving_size: barcodeFood.serving_size || '1 serving',
      }),
    ])
    setBarcodeOpen(false)
    setBarcodeUsageMode('diary')
    setBarcodeFood(null)
    setBarcodeCode('')
  }

  const showAddedPhotoNotice = (data: any, photo: { uri: string; type: string }) => {
    if (mealBuilderOpen && !mealRecipe && !favoriteEditItem && session?.user?.id) {
      setMealPhoto({ uri: photo.uri, type: photo.type, owner: session.user.id, day: selectedDate, keep: false })
    }
    const notice = photoReviewNotice(data)
    setPhotoNotice(previous => previous.includes(notice) ? previous : [
      previous || 'Review before saving', notice,
    ].join('\n'))
    favoriteEditScrollRef.current?.scrollTo({ y: 0, animated: true })
  }

  const createFromImageForFavoriteEditor = async (modeValue: 'camera' | 'library') => {
    if (!session?.token) return

    try {
      const aiAllowed = await requestAiDataSharingPermission()
      if (!aiAllowed) return

      const permission =
        modeValue === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync()
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Please allow access to continue.')
        return
      }

      const picked =
        modeValue === 'camera'
          ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
          : await ImagePicker.launchImageLibraryAsync({ quality: 0.7 })

      if (picked.canceled || !picked.assets?.[0]?.uri) {
        if (modeValue === 'camera') {
          Alert.alert(
            'No photo taken',
            'If you are using the simulator, camera capture is not available. Use Photo Library or test the camera on a real iPhone.',
          )
        }
        return
      }

      const asset = picked.assets[0]
      const photo = await prepareFoodPhotoForUpload(asset)
      const form = new FormData()
      form.append('mealType', favoritesTargetMeal)
      form.append('foodType', 'meal')
      form.append('analysisMode', 'meal')
      form.append('forceFresh', '1')
      form.append('returnItems', 'true')
      form.append('multi', 'true')
      form.append('image', photo as any)
      if (!(await confirmFoodPhotoUse(form, session.token))) return

      setFavoriteEditPhotoLoading(true)
      const res = await requestFoodAnalysis(`${API_BASE_URL}/api/analyze-food`, {
        method: 'POST',
        headers: buildNativeAuthHeaders(session.token, { includeCookie: true }),
        body: form,
      })
      const data: any = await res.json().catch(() => ({}))

      if (!res.ok) {
        Alert.alert('Analysis failed', String(data?.error || 'Could not analyze this image.'))
        return
      }

      void loadAll({ silent: true, onDayResult })
      const foundItems = Array.isArray(data?.items) ? data.items.filter(isUsableAnalyzedFood) : []
      if (foundItems.length > 0) {
        appendItemsToFavoriteEditor(foundItems.map((entry: any) => buildFavoriteAdjustItemFromSearchFood(entry)))
        showAddedPhotoNotice(data, photo)
        return
      }

      const summary = data?.food || data || {}
      if (!isUsableAnalyzedFood(summary)) {
        Alert.alert('No food detected', 'Please try again with a clear photo of food.')
        return
      }
      appendItemsToFavoriteEditor([
        buildFavoriteAdjustItemFromSearchFood({
          id: `photo-${Date.now()}`,
          name: String(summary?.name || 'Photo analyzed meal'),
          serving_size: String(summary?.description || '1 serving'),
          calories: numberOrZero(summary?.calories || summary?.calories_kcal),
          protein_g: numberOrZero(summary?.protein || summary?.protein_g),
          carbs_g: numberOrZero(summary?.carbs || summary?.carbs_g),
          fat_g: numberOrZero(summary?.fat || summary?.fat_g),
          fiber_g: readOptionalNutrient(summary, ['fiber', 'fiber_g']),
          sugar_g: readOptionalNutrient(summary, ['sugar', 'sugar_g']),
        }),
      ])
      showAddedPhotoNotice(data, photo)
    } catch {
      Alert.alert('Analysis failed', 'Could not analyze this image.')
    } finally {
      setFavoriteEditPhotoLoading(false)
    }
  }

  const shareFavoriteItem = async (item: FavoritesListItem, adjustedItems?: FavoriteAdjustItem[]) => {
    try {
      await Share.share({ message: buildFavoriteShareText(item, adjustedItems) })
    } catch {}
  }

  const navigateStackScreen = useCallback(
    (routeName: string, params?: any) => {
      const routeNames = navigation.getState?.()?.routeNames || []
      if (Array.isArray(routeNames) && routeNames.includes(routeName)) {
        navigation.navigate(routeName, params)
        return
      }
      navigation.getParent()?.navigate(routeName, params)
    },
    [navigation],
  )

  const openIngredientSearch = (meal: string) => {
    navigateStackScreen('AddIngredient', {
      meal,
      date: selectedDate,
      creditsRemaining,
      creditsPercentUsed,
    })
    setSectionMenuMeal(null)
  }

  const runIngredientSearch = async (
    kindOverride?: 'single' | 'packaged',
    queryOverride?: string,
  ) => {
    const kind = kindOverride || ingredientKind
    const query = String(queryOverride ?? ingredientQuery).trim()
    if (!query) {
      setIngredientResults([])
      setIngredientError('Please enter a food name to search.')
      return
    }
    if (!authHeaders) return

    const requestId = ++ingredientSearchRequestIdRef.current
    const sourceParam = kind === 'single' ? 'usda' : 'auto'

    try {
      setIngredientLoading(true)
      setIngredientError('')
      const res = await fetch(
        `${API_BASE_URL}/api/food-data?source=${sourceParam}&kind=${kind}&q=${encodeURIComponent(query)}&limit=20`,
        { headers: authHeaders },
      )
      const data: any = await res.json().catch(() => ({}))
      if (requestId !== ingredientSearchRequestIdRef.current) return
      if (!res.ok) {
        setIngredientResults([])
        setIngredientError('Search failed. Please try again.')
        return
      }
      let items: SearchFoodItem[] = Array.isArray(data?.items) ? data.items : []
      if (kind === 'single') {
        items = items.filter((entry) => entry?.source === 'usda' || entry?.__custom === true)
      }
      setIngredientResults(sortSearchResultsAz(items, { kind, query }))
      if (items.length === 0) {
        setIngredientError('No results yet. Try a different search.')
      }
    } catch {
      if (requestId !== ingredientSearchRequestIdRef.current) return
      setIngredientResults([])
      setIngredientError('Search failed. Please try again.')
    } finally {
      if (requestId === ingredientSearchRequestIdRef.current) {
        setIngredientLoading(false)
      }
    }
  }

  const addIngredientItem = async (item: SearchFoodItem) => {
    const caloriesRaw = Number(item.calories ?? item.calories_kcal)
    const proteinRaw = Number(item.protein_g)
    const carbsRaw = Number(item.carbs_g)
    const fatRaw = Number(item.fat_g)
    const hasCoreNutrition =
      Number.isFinite(caloriesRaw) &&
      Number.isFinite(proteinRaw) &&
      Number.isFinite(carbsRaw) &&
      Number.isFinite(fatRaw)
    if (!hasCoreNutrition) {
      Alert.alert('Cannot add this item', 'This result has missing nutrition data. Please pick another one.')
      return
    }

    const caloriesBase = numberOrZero(caloriesRaw)
    const proteinBase = numberOrZero(proteinRaw)
    const carbsBase = numberOrZero(carbsRaw)
    const fatBase = numberOrZero(fatRaw)
    const fiberBase = optionalNutrient(item.fiber_g)
    const sugarBase = optionalNutrient(item.sugar_g)
    const title = String(item.name || '').trim()
    const servingText = String(item.serving_size || '1 serving').trim()
    const detail = `${servingText}${item.brand ? ` • ${item.brand}` : ''}`

    const ok = await createFoodEntry({
      name: title,
      meal: ingredientTargetMeal,
      calories: caloriesBase,
      protein: proteinBase,
      carbs: carbsBase,
      fat: fatBase,
      fiber: fiberBase,
      sugar: sugarBase,
      description: detail,
      items: [
        {
          ...item,
          name: title,
          label: title,
          serving_size: servingText,
          calories: caloriesBase,
          protein_g: proteinBase,
          carbs_g: carbsBase,
          fat_g: fatBase,
          fiber_g: fiberBase,
          sugar_g: sugarBase,
        },
      ],
      nutrition: {
        ...item,
        calories: caloriesBase,
        calories_kcal: caloriesBase,
        protein: proteinBase,
        protein_g: proteinBase,
        carbs: carbsBase,
        carbs_g: carbsBase,
        fat: fatBase,
        fat_g: fatBase,
        fiber: fiberBase,
        fiber_g: fiberBase,
        sugar: sugarBase,
        sugar_g: sugarBase,
      },
    })

    if (!ok) {
      Alert.alert('Add failed', 'Could not add this ingredient.')
      return
    }

    setIngredientOpen(false)
    setIngredientQuery('')
    setIngredientResults([])
    setIngredientError('')
  }

  const openBarcode = (meal: string, mode: 'diary' | 'editor' = 'diary') => {
    setBarcodeUsageMode(mode)
    setBarcodeTargetMeal(meal)
    setBarcodeCode('')
    setBarcodeFood(null)
    setBarcodeManualInputOpen(false)
    setBarcodeCameraError('')
    barcodeScanLockRef.current = false
    setBarcodeLabelOpen(false)
    setBarcodeOpen(true)
    setSectionMenuMeal(null)
  }

  const closeBarcode = () => {
    if (barcodeRequestRef.current) barcodeRequestRef.current.cancelled = true
    barcodeScanLockRef.current = true
    setBarcodeOpen(false)
    setBarcodeLabelOpen(false)
    setBarcodeManualInputOpen(false)
    setBarcodeFood(null)
  }

  const openBarcodeFromFavoritesSearch = () => {
    const mode = favoritesUsageMode
    const meal = favoritesTargetMeal
    setFavoritesOpen(false)
    openBarcode(meal, mode)
  }

  const lookupBarcode = async (codeOverride?: string) => {
    // Manual Search, keyboard submission and camera frames share one paid request.
    if (barcodeRequestRef.current || barcodeFood) return
    const code = String(codeOverride ?? barcodeCode).trim().replace(/[^0-9A-Za-z]/g, '')
    if (!code) {
      Alert.alert('Missing barcode', 'Type a barcode first.')
      return
    }
    if (!authHeaders) {
      closeBarcode()
      Alert.alert('Sign in required', 'Please sign in to scan barcodes.')
      return
    }
    const request = { cancelled: false }
    barcodeRequestRef.current = request
    barcodeScanLockRef.current = true
    try {
      setBarcodeLoading(true)
      setBarcodeCode(code)
      const res = await fetch(`${API_BASE_URL}/api/barcode/lookup?code=${encodeURIComponent(code)}`, {
        headers: authHeaders,
      })
      const data: any = await res.json().catch(() => ({}))
      if (request.cancelled) return
      if (res.status === 401 || res.status === 402) {
        closeBarcode()
        if (res.status === 401) Alert.alert('Sign in required', 'Please sign in to scan barcodes.')
        else Alert.alert('Not enough credits', 'Barcode scanning requires 3 credits.')
        return
      }
      if ((res.status === 404 && data?.found === false) || res.status === 422) {
        setBarcodeFood(null)
        setBarcodeLabelOpen(true)
        setBarcodeLabelName(String(data?.product?.name || ''))
        setBarcodeLabelBrand(String(data?.product?.brand || ''))
        setBarcodeLabelServing(String(data?.product?.serving_size || ''))
        setBarcodeLabelCalories('')
        setBarcodeLabelProtein('')
        setBarcodeLabelCarbs('')
        setBarcodeLabelFat('')
        setBarcodeLabelFiber('')
        setBarcodeLabelSugar('')
        return
      }

      if (!res.ok || !data?.food) throw new Error('Unconfirmed barcode lookup')
      setBarcodeManualInputOpen(false)
      setBarcodeFood({ ...data.food, barcode: data.food.barcode || code, detectionMethod: 'barcode' })
    } catch {
      if (request.cancelled) return
      // Keep the camera paused. The first request may already have charged.
      setBarcodeManualInputOpen(true)
      Alert.alert('Could not confirm this scan', 'Check your credits before scanning again.')
    } finally {
      barcodeRequestRef.current = null
      setBarcodeLoading(false)
      void refreshCreditBalance()
    }
  }

  const handleBarcodeScanned = (result: BarcodeScanningResult) => {
    const code = String(result?.data || '').replace(/[^0-9A-Za-z]/g, '')
    if (!code || barcodeLoading || barcodeScanLockRef.current || barcodeManualInputOpen) return
    void lookupBarcode(code)
  }

  const changeBarcodePortion = () => {
    if (!barcodeFood || barcodeRequestRef.current) return
    const item = buildFavoriteAdjustItemFromSearchFood(barcodeFood)
    closeBarcode()
    openNativeMealBuilder(barcodeTargetMeal, { name: item.name, items: [item] })
    setFavoriteEditExpandedItemId(item.id)
  }

  const addBarcodeFood = async () => {
    if (!barcodeFood || barcodeRequestRef.current) return
    const request = { cancelled: false }
    barcodeRequestRef.current = request
    try {
      if (barcodeUsageMode === 'editor') {
        await addBarcodeFoodToFavoriteEditor()
        return
      }

      const ok = await createFoodEntry({
        name: String(barcodeFood.name || 'Scanned item'),
        meal: barcodeTargetMeal,
        calories: numberOrZero(barcodeFood.calories ?? barcodeFood.calories_kcal),
        protein: numberOrZero(barcodeFood.protein_g),
        carbs: numberOrZero(barcodeFood.carbs_g),
        fat: numberOrZero(barcodeFood.fat_g),
        fiber: optionalNutrient(barcodeFood.fiber_g),
        sugar: optionalNutrient(barcodeFood.sugar_g),
        description: `${barcodeFood.serving_size || '1 serving'}${barcodeFood.brand ? ` • ${barcodeFood.brand}` : ''}`,
        items: [{ ...barcodeFood }],
        nutrition: {
          calories: numberOrZero(barcodeFood.calories ?? barcodeFood.calories_kcal),
          calories_kcal: numberOrZero(barcodeFood.calories ?? barcodeFood.calories_kcal),
          protein: numberOrZero(barcodeFood.protein_g),
          protein_g: numberOrZero(barcodeFood.protein_g),
          carbs: numberOrZero(barcodeFood.carbs_g),
          carbs_g: numberOrZero(barcodeFood.carbs_g),
          fat: numberOrZero(barcodeFood.fat_g),
          fat_g: numberOrZero(barcodeFood.fat_g),
          fiber: optionalNutrient(barcodeFood.fiber_g),
          fiber_g: optionalNutrient(barcodeFood.fiber_g),
          sugar: optionalNutrient(barcodeFood.sugar_g),
          sugar_g: optionalNutrient(barcodeFood.sugar_g),
          __barcode: String(barcodeFood.barcode || barcodeCode || '').trim() || undefined,
        },
      })

      if (request.cancelled) return
      if (!ok) {
        Alert.alert('Add failed', 'Could not add scanned product.')
        return
      }

      setBarcodeOpen(false)
    } catch {
      if (!request.cancelled) Alert.alert('Could not confirm the save', 'Refresh your diary before adding this product again.')
    } finally {
      barcodeRequestRef.current = null
    }
  }

  const captureBarcodePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync()
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Please allow camera access to continue.')
        return
      }
      const picked = await ImagePicker.launchCameraAsync({ quality: 0.7 })
      if (picked.canceled) return
      Alert.alert(
        'Photo captured',
        'Now type the barcode number below and tap Lookup barcode. Flash toggle is saved for your next scan.',
      )
    } catch {
      Alert.alert('Camera unavailable', 'Could not open camera right now.')
    }
  }

  const saveBarcodeLabel = async () => {
    if (!session?.token || barcodeRequestRef.current) return
    const code = barcodeCode.trim().replace(/[^0-9A-Za-z]/g, '')
    if (!code) {
      Alert.alert('Missing barcode', 'Please type the barcode number first.')
      return
    }

    const payload = {
      barcode: code,
      item: {
        name: barcodeLabelName.trim() || 'Packaged item',
        brand: barcodeLabelBrand.trim() || undefined,
        serving_size: barcodeLabelServing.trim() || undefined,
        calories: optionalNutrient(barcodeLabelCalories),
        protein_g: optionalNutrient(barcodeLabelProtein),
        carbs_g: optionalNutrient(barcodeLabelCarbs),
        fat_g: optionalNutrient(barcodeLabelFat),
        fiber_g: optionalNutrient(barcodeLabelFiber),
        sugar_g: optionalNutrient(barcodeLabelSugar),
      },
      report: true,
    }

    if ([payload.item.calories, payload.item.protein_g, payload.item.carbs_g, payload.item.fat_g].some(value => value == null)) {
      Alert.alert('Check the label', 'Enter calories, protein, carbs and fat. Use 0 for a recorded zero.')
      return
    }
    const request = { cancelled: false }
    barcodeRequestRef.current = request
    try {
      setBarcodeLoading(true)
      const res = await fetch(`${API_BASE_URL}/api/barcode/label`, {
        method: 'POST',
        headers: buildNativeAuthHeaders(session.token, { json: true, includeCookie: true }),
        body: JSON.stringify(payload),
      })
      const data: any = await res.json().catch(() => ({}))
      if (request.cancelled) return
      if (!res.ok || data?.success !== true) {
        Alert.alert('Save failed', res.status === 401 ? 'Please sign in to save this label.' : String(data?.message || 'Could not confirm the saved label.'))
        return
      }
      // Show the confirmed private label directly. A second lookup would charge again.
      setBarcodeLabelOpen(false)
      setBarcodeManualInputOpen(false)
      setBarcodeFood({
        ...payload.item, id: `barcode-${code}`, barcode: data.product?.barcode || code,
        name: data.product?.name || payload.item.name,
        serving_size: data.product?.servingSize || payload.item.serving_size || '1 serving',
      })
      Alert.alert('Barcode saved', `Saved ${code} for your future scans.`)
    } catch {
      if (!request.cancelled) Alert.alert('Save failed', 'Could not save this barcode label.')
      return
    } finally {
      barcodeRequestRef.current = null
      setBarcodeLoading(false)
    }
  }

  const createFromImage = async (modeValue: 'camera' | 'library', meal: string, usageMode: 'diary' | 'editor' | 'voiceReview' = 'diary') => {
    if (!session?.token) return

    if (usageMode === 'editor') {
      await createFromImageForFavoriteEditor(modeValue)
      return
    }

    try {
      const aiAllowed = await requestAiDataSharingPermission()
      if (!aiAllowed) return

      const permission =
        modeValue === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync()
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Please allow access to continue.')
        return
      }

      const picked =
        modeValue === 'camera'
          ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
          : await ImagePicker.launchImageLibraryAsync({ quality: 0.7 })

      if (picked.canceled || !picked.assets?.[0]?.uri) return

      const asset = picked.assets[0]
      const photo = await prepareFoodPhotoForUpload(asset)
      const form = new FormData()
      form.append('mealType', meal)
      form.append('foodType', 'meal')
      form.append('analysisMode', 'meal')
      form.append('forceFresh', '1')
      form.append('returnItems', 'true')
      form.append('multi', 'true')
      form.append('image', photo as any)
      if (!(await confirmFoodPhotoUse(form, session.token))) return

      setAnalysingPhoto(asset.uri)
      const res = await requestFoodAnalysis(`${API_BASE_URL}/api/analyze-food`, {
        method: 'POST',
        headers: buildNativeAuthHeaders(session.token, { includeCookie: true }),
        body: form,
      })
      const data: any = await res.json().catch(() => ({}))
      setAnalysingPhoto(null)

      if (!res.ok) {
        Alert.alert('Analysis failed', String(data?.error || 'Could not analyze this image.'))
        return
      }

      void loadAll({ silent: true, onDayResult })
      const items = Array.isArray(data?.items) ? data.items.filter(isUsableAnalyzedFood) : []
      const summary = data?.food || data || {}
      const reviewItems = items.length ? items : isUsableAnalyzedFood(summary) ? [{
        ...summary,
        name: String(summary?.name || 'Photo analyzed meal'),
        serving_size: String(summary?.serving_size || summary?.description || '1 serving'),
        calories: summary?.calories ?? summary?.calories_kcal,
        protein_g: summary?.protein_g ?? summary?.protein,
        carbs_g: summary?.carbs_g ?? summary?.carbs,
        fat_g: summary?.fat_g ?? summary?.fat,
        fiber_g: summary?.fiber_g ?? summary?.fiber,
        sugar_g: summary?.sugar_g ?? summary?.sugar,
        __custom: true,
      }] : []
      if (!reviewItems.length) {
        Alert.alert('No food detected', 'Please try again with a clear photo of food.')
        return
      }
      openNativeMealBuilder(meal, {
        name: suggestMealName(reviewItems),
        mealPhoto: { uri: photo.uri, type: photo.type, owner: session.user.id, day: selectedDate },
        photoNotice: `Review before saving\n${photoReviewNotice(data)}`,
        items: reviewItems.map((entry: any) => buildFavoriteAdjustItemFromSearchFood(entry)),
      })

    } catch {
      setAnalysingPhoto(null)
      Alert.alert('Analysis failed', 'Could not analyze this image.')
    }
  }

  const openFoodPhotoPicker = (meal: string, usageMode: 'diary' | 'editor' | 'voiceReview' = 'diary') => {
    Alert.alert('Add by photo', 'Choose where to get the food photo from.', [
      { text: 'Camera', onPress: () => void createFromImage('camera', meal, usageMode) },
      { text: 'Photo Library', onPress: () => void createFromImage('library', meal, usageMode) },
      { text: 'Cancel', style: 'cancel' },
    ])
  }

  const openRecommended = async (meal: string) => {
    if (!authHeaders) return
    const request = ++recommendationRequest.current
    setRecommendedHistory([])
    setServingInput(null)
    setRecommendedTargetMeal(meal)
    setRecommendedOpen(true)
    setRecommendedTab('ingredients')
    setRecommendedMeal(null)
    setRecommendedExpandedIngredientIndex(null)
    setRecommendedError('')
    setSectionMenuMeal(null)

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/ai-meal-recommendation?date=${encodeURIComponent(selectedDate)}&category=${encodeURIComponent(meal)}&fresh=${Date.now()}`,
        { headers: authHeaders },
      )
      const data: any = await res.json().catch(() => ({}))
      if (request !== recommendationRequest.current) return
      if (!res.ok) throw new Error('History unavailable')
      const history = Array.isArray(data?.history) ? data.history : []
      setRecommendedHistory(history.filter((item: RecommendedMeal) => Array.isArray(item.items) && item.items.length))
      const cost = Number(data?.costCredits)
      setRecommendedCostCredits(Number.isFinite(cost) && cost > 0 ? Math.round(cost) : 10)
    } catch {
      if (request === recommendationRequest.current) setRecommendedError('Could not load previous meals. Reopen Recommended to try again.')
    }
  }

  const generateRecommended = async () => {
    if (!authHeaders || recommendationBusy.current) return
    const request = ++recommendationRequest.current
    recommendationBusy.current = true
    setRecommendedLoading(true)
    try {
      const aiAllowed = await requestAiDataSharingPermission()
      if (!aiAllowed) {
        setRecommendedError('AI request not sent.')
        return
      }
      if (!recommendedExplainSeen) {
        await markRecommendedExplainSeen()
        setRecommendedExplainOpen(false)
      }
      if (request !== recommendationRequest.current) return
      setRecommendedError('')
      const res = await fetch(`${API_BASE_URL}/api/ai-meal-recommendation`, {
        method: 'POST',
        headers: buildNativeAuthHeaders(session?.token || '', { json: true, includeCookie: true }),
        body: JSON.stringify({
          date: selectedDate,
          category: recommendedTargetMeal,
          tz: new Date().getTimezoneOffset(),
        }),
      })
      const data: any = await res.json().catch(() => ({}))
      if (request !== recommendationRequest.current) return
      if (!res.ok) {
        const message = String(data?.error || 'Please try again.')
        setRecommendedError(message)
        Alert.alert('Could not generate', message)
        return
      }
      const cost = Number(data?.costCredits)
      setRecommendedCostCredits(Number.isFinite(cost) && cost >= 0 ? Math.round(cost) : recommendedCostCredits)

      const recommendation = data?.recommendation || null
      if (recommendation?.items?.length) {
        setServingInput(null)
        setRecommendedMeal(recommendation)
        setRecommendedExpandedIngredientIndex(null)
        setRecommendedHistory((prev) => [recommendation, ...prev.filter((p) => p.id !== recommendation.id)].slice(0, 20))
      } else {
        const message = 'No recommendation came back. Please try again.'
        setRecommendedError(message)
        Alert.alert('Could not generate', message)
      }
    } catch {
      if (request === recommendationRequest.current) setRecommendedError('Connection lost. Check your history before trying again.')
    } finally {
      recommendationBusy.current = false
      setRecommendedLoading(false)
    }
  }

  const reviewedRecommendation = () => {
    if (!recommendedMeal || recommendationBusy.current) return null
    const error = recommendationNutritionError(recommendedMeal.items)
    if (error) { setRecommendedError(error); return null }
    return { ...recommendedMeal, items: recommendedMeal.items.filter(item => item.servings > 0) }
  }

  const addRecommendedToDiary = async () => {
    const recommendedMeal = reviewedRecommendation()
    if (!recommendedMeal) return
    const name = String(recommendedMeal.mealName || 'AI Recommended Meal')
    const nutrients = recommendedMealTotals(recommendedMeal)
    if (nutrients.calories == null || nutrients.protein == null || nutrients.carbs == null || nutrients.fat == null) return
    const nutritionPayload = {
      calories: nutrients.calories,
      protein: nutrients.protein,
      carbs: nutrients.carbs,
      fat: nutrients.fat,
      fiber: nutrients.fiber,
      sugar: nutrients.sugar,
      __origin: 'ai-recommended',
      __aiRecipe: recommendedMeal.recipe || null,
      __aiWhy: recommendedMeal.why || '',
      __aiMealId: recommendedMeal.id || '',
    }

    recommendationBusy.current = true
    try {
      const ok = await createFoodEntry({
        name,
        meal: recommendedTargetMeal,
        calories: nutrients.calories,
        protein: nutrients.protein,
        carbs: nutrients.carbs,
        fat: nutrients.fat,
        fiber: nutrients.fiber,
        sugar: nutrients.sugar,
        description: recommendedMeal.why || 'AI meal recommendation',
        items: recommendedMeal.items || [],
        nutrition: nutritionPayload,
        total: {
          calories: nutrients.calories,
          protein: nutrients.protein,
          carbs: nutrients.carbs,
          fat: nutrients.fat,
          fiber: nutrients.fiber,
          sugar: nutrients.sugar,
        },
      })

      if (!ok) {
        Alert.alert('Add failed', 'Could not add recommendation.')
        return
      }

      setRecommendedOpen(false)
      void commitRecommendedMeal(recommendedMeal)
    } catch {
      Alert.alert('Connection lost', 'Refresh your diary before trying again.')
    } finally {
      recommendationBusy.current = false
    }
  }

  const commitRecommendedMeal = async (meal: RecommendedMeal) => {
    if (!session?.token || !meal) return
    try {
      const totals = recommendedMealTotals(meal)
      await fetch(`${API_BASE_URL}/api/ai-meal-recommendation`, {
        method: 'PUT',
        headers: buildNativeAuthHeaders(session.token, { json: true, includeCookie: true }),
        body: JSON.stringify({
          action: 'commit',
          recommendation: {
            ...meal,
            mealName: meal.mealName,
            category: recommendedTargetMeal,
            date: selectedDate,
            items: meal.items || [],
            totals,
          },
        }),
      })
    } catch {}
  }

  const saveRecommendedToFavorites = async () => {
    const recommendedMeal = reviewedRecommendation()
    if (!recommendedMeal || recommendedSavingFavorite) return
    const name = normalizeFavoriteLabel(recommendedMeal.mealName || 'AI Recommended Meal')
    if (!name) return
    const values = recommendedMealTotals(recommendedMeal)
    if (values.calories == null || values.protein == null || values.carbs == null || values.fat == null) return
    const totals = { ...values, calories: values.calories, protein: values.protein, carbs: values.carbs, fat: values.fat, __origin: 'ai-recommended',
      __aiRecipe: recommendedMeal.recipe, __aiWhy: recommendedMeal.why, __aiMealId: recommendedMeal.id }
    const now = Date.now()
    const favorite: FavoriteMeal = {
      id: `fav-ai-${String(recommendedMeal.id || now)}`,
      name,
      meal: recommendedTargetMeal,
      nutrients: totals,
      description: name,
      custom: true,
      items: Array.isArray(recommendedMeal.items) ? JSON.parse(JSON.stringify(recommendedMeal.items)) : [],
      createdAt: recommendedMeal.createdAt || now,
      lastUsedAt: now,
      sourceId: String(recommendedMeal.id || ''),
      method: 'ai-recommended',
      raw: {
        method: 'ai-recommended',
        label: name,
        description: name,
        meal: recommendedTargetMeal,
        category: recommendedTargetMeal,
        recipe: recommendedMeal.recipe || null,
        why: recommendedMeal.why || '',
        items: Array.isArray(recommendedMeal.items) ? JSON.parse(JSON.stringify(recommendedMeal.items)) : [],
        nutrition: totals,
        total: totals,
        tags: recommendedMealTags(recommendedMeal),
        sourceId: String(recommendedMeal.id || ''),
        createdAt: recommendedMeal.createdAt || now,
        lastUsedAt: now,
      },
    }
    const existing = favorites.find(item => favorite.sourceId && item.sourceId === favorite.sourceId)
    const nextFavorite = existing ? { ...favorite, id: existing.id } : favorite
    const next = existing
      ? favorites.map((item) => (item.id === existing.id ? nextFavorite : item))
      : [nextFavorite, ...favorites]

    try {
      if (next.length > 300) { setRecommendedError('Your favorites list is full.'); return }
      recommendationBusy.current = true
      setRecommendedSavingFavorite(true)
      if (!await saveFavorites(next)) return
      void commitRecommendedMeal(recommendedMeal)
      Alert.alert('Saved', 'Meal saved to favorites.')
    } finally {
      recommendationBusy.current = false
      setRecommendedSavingFavorite(false)
    }
  }

  const openRecommendedBuildMeal = () => {
    const meal = reviewedRecommendation()
    if (!meal) return
    setRecommendedOpen(false)
    setSectionMenuMeal(null)
    setTimeout(
      () =>
        openNativeMealBuilder(recommendedTargetMeal, {
          name: meal.mealName,
          items: buildRecommendedMealBuilderItems(meal),
          recommendation: meal,
        }),
      120,
    )
  }

  const updateRecommendedServing = (index: number, nextValue: number) => {
    const safe = clamp(nextValue, 0, 20)
    setRecommendedError('')
    setRecommendedMeal(prev => {
      if (!prev?.items[index]) return prev
      const items = prev.items.map((item, i) => i === index ? { ...item, servings: safe } : item)
      return { ...prev, items, totals: null }
    })
  }

  const recommendedMealTotals = (meal: RecommendedMeal) => {
    const n = computeRecommendedTotals(meal.items)
    return { calories: n.calories, protein: n.protein_g, carbs: n.carbs_g, fat: n.fat_g, fiber: n.fiber_g, sugar: n.sugar_g }
  }

  const recommendedMealCalories = (meal: RecommendedMeal) => {
    const value = recommendedMealTotals(meal).calories
    return value == null ? '—' : Math.round(value)
  }

  const recommendedMealTags = (meal: RecommendedMeal) =>
    Array.isArray(meal.tags) ? meal.tags.map((tag) => String(tag || '').trim()).filter(Boolean).slice(0, 8) : []

  const recommendedMacroRows = (meal: RecommendedMeal) => {
    const n = recommendedMealTotals(meal)
    return [
      { label: 'Calories', value: n.calories, unit: 'kcal', target: dailyTargets.calories, color: '#10B981' },
      { label: 'Protein', value: n.protein, unit: 'g', target: macroTargetsWithExercise.protein, color: '#EF4444' },
      { label: 'Carbs', value: n.carbs, unit: 'g', target: macroTargetsWithExercise.carbs, color: '#22C55E' },
      { label: 'Fat', value: n.fat, unit: 'g', target: macroTargetsWithExercise.fat, color: '#6366F1' },
      { label: 'Fiber', value: n.fiber, unit: 'g', target: macroTargetsWithExercise.fiber, color: '#12ADC9' },
      { label: 'Sugar', value: n.sugar, unit: 'g', target: macroTargetsWithExercise.sugar, color: '#F97316' },
    ].map((row) => ({
      ...row,
      display: row.unit === 'kcal' ? row.value == null ? '—' : String(Math.round(row.value)) : `${formatNutrientGrams(row.value)}g`,
      percent: row.target != null && row.target > 0 ? clamp((Number(row.value) / Number(row.target)) * 100, 0, 100) : 0,
    }))
  }

  const recommendedIngredientMeta = (item: RecommendedMeal['items'][number]) => {
    const serving = String(item.serving_size || '1 serving').trim()
    const servings = String(item.servings)
    return `${servings} × ${serving}`
  }

  const recommendedMealMeta = (meal: RecommendedMeal) => {
    const createdAt = meal.createdAt || ''
    const dateText = createdAt && Number.isFinite(new Date(createdAt).getTime()) ? new Date(createdAt).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''
    const mealDetails = [mealLabel(String(meal.category || recommendedTargetMeal)), dateText].filter(Boolean).join(' • ')
    return mealDetails + '\nNot medical advice. Check allergens and dietary restrictions before eating.'
  }

  const openAskHelfiMealAdvice = () => {
    openVoiceAssistant({
      source: 'button',
      autoSubmit: true,
      transcript: 'What should I eat based on calories and nutrients left today?',
      context: {
        section: 'food',
        title: 'Food Diary',
        meal: recommendedTargetMeal,
        date: selectedDate,
      },
    })
  }

  const openCombine = (meal: string) => {
    setCombineTargetMeal(meal)
    setCombineIds([])
    setCombineName('')
    setCombineOpen(true)
    setSectionMenuMeal(null)
  }

  const openBuildMealTool = (meal: string) => {
    openNativeMealBuilder(meal)
  }

  const openImportRecipeTool = (meal: string) => {
    openNativeImportRecipe(meal)
  }

  const combining = useRef(false)
  const combineFoods = (groupedByMeal[combineTargetMeal] || []).filter(entry =>
    entry.localDate === selectedDate && !getFoodEntryDrinkMeta(entry).waterLogId,
  )
  const [combineBusy, setCombineBusy] = useState(false)
  const saveCombinedMeal = async () => {
    if (!authHeaders || combining.current) return
    const ids = combineFoods.filter(entry => combineIds.includes(entry.id)).map(entry => entry.id)
    if (ids.length < 2 || ids.length > 20 || ids.length !== combineIds.length) {
      Alert.alert('Check your selection', 'Choose 2 to 20 foods from the same meal.')
      return
    }
    const name = combineName.trim() || `Combined ${mealLabel(combineTargetMeal)}`
    combining.current = true
    setCombineBusy(true)
    try {
      const result = await fetch(`${API_BASE_URL}/api/food-log/combine`, {
        method: 'POST',
        headers: buildNativeAuthHeaders(session?.token || '', { json: true, includeCookie: true }),
        body: JSON.stringify({ ids, name, localDate: selectedDate, meal: combineTargetMeal }),
      })
      const data = await result.json()
      if (!result.ok || !data?.entry?.id || !data?.favorite?.id) {
        Alert.alert('Could not combine foods', data?.error || 'Refresh your diary and try again.')
        return
      }
      setEntries(prev => [...prev.filter(entry => !ids.includes(entry.id)), normalizeFoodApiEntry(data.entry)])
      const favorite = normalizeFavoriteMeal(data.favorite)
      if (favorite) setFavorites(prev => [favorite, ...prev])
      setCombineOpen(false)
      void loadFavorites()
    } catch {
      Alert.alert('Could not confirm the save', 'Refresh your diary before trying again.')
    } finally {
      combining.current = false
      setCombineBusy(false)
    }
  }

  const openWaterEdit = (entry: WaterEntry) => {
    setWaterEditId(entry.id)
    setWaterEditAmount(String(entry.amount || 0))
    const unit = String(entry.unit || 'ml').toLowerCase()
    if (unit === 'l' || unit === 'oz') setWaterEditUnit(unit)
    else setWaterEditUnit('ml')
    setWaterEditOpen(true)
  }

  const saveWaterEdit = async () => {
    if (!waterEditId || !authHeaders) return

    const amount = numberOrZero(waterEditAmount)
    if (amount <= 0) {
      Alert.alert('Invalid amount', 'Please enter a valid amount.')
      return
    }

    const res = await fetch(`${API_BASE_URL}/api/water-log/${encodeURIComponent(waterEditId)}`, {
      method: 'PATCH',
      headers: buildNativeAuthHeaders(session?.token || '', { json: true, includeCookie: true }),
      body: JSON.stringify({
        amount,
        unit: waterEditUnit,
        localDate: selectedDate,
      }),
    })

    const data: any = await res.json().catch(() => ({}))
    if (!res.ok) {
      Alert.alert('Save failed', 'Could not update water entry.')
      return
    }

    const updated = data?.entry as WaterEntry | undefined
    if (updated?.id) {
      setWaterEntries((prev) => prev.map((entry) => (String(entry.id) === String(updated.id) ? updated : entry)))
    } else {
      const amountMl = waterEditUnit === 'l' ? amount * 1000 : waterEditUnit === 'oz' ? amount * 29.5735 : amount
      setWaterEntries((prev) =>
        prev.map((entry) =>
          String(entry.id) === String(waterEditId)
            ? { ...entry, amount, unit: waterEditUnit, amountMl }
            : entry,
        ),
      )
    }
    setWaterEditOpen(false)
    setWaterEditId('')
  }

  const deleteWaterEntry = async (entry: WaterEntry) => {
    if (!authHeaders) return
    setWaterEditId(entry.id)
    setWaterEntries((prev) => prev.filter((item) => String(item.id) !== String(entry.id)))
    try {
      const res = await fetch(`${API_BASE_URL}/api/water-log/${encodeURIComponent(entry.id)}`, {
        method: 'DELETE',
        headers: buildNativeAuthHeaders(session?.token || '', { includeCookie: true }),
      })
      if (!res.ok) throw new Error('delete failed')
    } catch {
      setWaterEntries((prev) =>
        prev.some((item) => String(item.id) === String(entry.id)) ? prev : [...prev, entry],
      )
      Alert.alert('Delete failed', 'Could not delete this water entry.')
    } finally {
      setWaterEditId('')
    }
  }

  const openExerciseAdd = () => {
    setExerciseEditId(null)
    setExerciseTypeId(null)
    setExerciseDuration('30')
    setExerciseDistance('')
    setExerciseDistanceUnit('km')
    setExerciseStartTime('')
    setExerciseCaloriesOverride('')
    setExerciseCaloriesPreview(null)
    setExerciseOpen(true)
  }

  const openExerciseEdit = (entry: ExerciseEntry) => {
    setExerciseEditId(entry.id)
    setExerciseTypeId(entry.exerciseType?.id || null)
    setExerciseDuration(String(entry.durationMinutes || 30))
    if (Number.isFinite(numberOrZero(entry.distanceKm)) && numberOrZero(entry.distanceKm) > 0) {
      setExerciseDistance(String(round1(numberOrZero(entry.distanceKm))))
    } else {
      setExerciseDistance('')
    }
    setExerciseDistanceUnit('km')
    setExerciseStartTime(entry.startTime ? formatEditorTime(entry.startTime) : '')
    setExerciseCaloriesPreview(Math.round(numberOrZero(entry.calories)))
    setExerciseCaloriesOverride(String(Math.round(numberOrZero(entry.calories))))
    setExerciseOpen(true)
  }

  const exerciseCategories = useMemo(() => {
    const cats = Array.from(new Set(exerciseTypes.map((item) => String(item.category || '').trim()).filter(Boolean)))
    return cats.sort((a, b) => a.localeCompare(b))
  }, [exerciseTypes])

  const exerciseTypeName = useMemo(() => {
    const found = exerciseTypes.find((item) => item.id === exerciseTypeId)
    return found?.name || ''
  }, [exerciseTypeId, exerciseTypes])

  const refreshExercisePreview = useCallback(async () => {
    if (!authHeaders || !exerciseTypeId) {
      setExerciseCaloriesPreview(null)
      return
    }

    const duration = numberOrZero(exerciseDuration)
    if (duration <= 0) {
      setExerciseCaloriesPreview(null)
      return
    }

    let distanceKm: number | null = null
    if (exerciseDistance.trim()) {
      const value = numberOrZero(exerciseDistance)
      if (value > 0) {
        distanceKm = exerciseDistanceUnit === 'mi' ? value * 1.60934 : value
      }
    }

    const res = await fetch(`${API_BASE_URL}/api/exercise-preview`, {
      method: 'POST',
      headers: buildNativeAuthHeaders(session?.token || '', { json: true, includeCookie: true }),
      body: JSON.stringify({
        exerciseTypeId,
        durationMinutes: duration,
        distanceKm,
      }),
    })
    const data: any = await res.json().catch(() => ({}))
    if (!res.ok) {
      setExerciseCaloriesPreview(null)
      return
    }
    const cals = numberOrZero(data?.calories)
    setExerciseCaloriesPreview(Number.isFinite(cals) ? Math.round(cals) : null)
  }, [authHeaders, exerciseDistance, exerciseDistanceUnit, exerciseDuration, exerciseTypeId, session?.token])

  useEffect(() => {
    if (!exerciseOpen) return
    const timer = setTimeout(() => {
      void refreshExercisePreview()
    }, 220)
    return () => clearTimeout(timer)
  }, [exerciseOpen, refreshExercisePreview])

  const saveExercise = async () => {
    if (!authHeaders || !exerciseTypeId) {
      Alert.alert('Missing data', 'Choose an exercise type first.')
      return
    }

    const duration = numberOrZero(exerciseDuration)
    if (duration <= 0) {
      Alert.alert('Invalid duration', 'Please enter a valid duration.')
      return
    }

    let distanceKm: number | null = null
    if (exerciseDistance.trim()) {
      const value = numberOrZero(exerciseDistance)
      if (value > 0) {
        distanceKm = exerciseDistanceUnit === 'mi' ? value * 1.60934 : value
      }
    }

    const body: any = {
      exerciseTypeId,
      durationMinutes: duration,
      distanceKm,
      date: selectedDate,
    }

    if (exerciseStartTime.trim()) {
      const time = exerciseStartTime.trim()
      const localStart = new Date(`${selectedDate}T${time}:00`)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || Number.isNaN(localStart.getTime()) || formatLocalDate(localStart) !== selectedDate || formatEditorTime(localStart.toISOString()) !== time) {
        Alert.alert('Invalid start time', 'Please enter a valid local date and time for this exercise.')
        return
      }
      const previousStart = exerciseEditId == null ? null : exerciseEntries.find((entry) => String(entry.id) === String(exerciseEditId))?.startTime
      const previousDate = previousStart ? new Date(previousStart) : null
      // Keep the original instant when an unchanged clock time occurs twice
      // as daylight saving ends, including its original seconds.
      body.startTime = previousDate && !Number.isNaN(previousDate.getTime()) && formatLocalDate(previousDate) === selectedDate && formatEditorTime(previousStart) === time
        ? previousDate.toISOString()
        : localStart.toISOString()
    }

    const override = numberOrZero(exerciseCaloriesOverride)
    if (override > 0) body.caloriesOverride = override

    const url =
      exerciseEditId == null
        ? `${API_BASE_URL}/api/exercise-entries`
        : `${API_BASE_URL}/api/exercise-entries/${encodeURIComponent(exerciseEditId)}`

    const method = exerciseEditId == null ? 'POST' : 'PATCH'

    const res = await fetch(url, {
      method,
      headers: buildNativeAuthHeaders(session?.token || '', { json: true, includeCookie: true }),
      body: JSON.stringify(body),
    })

    const data: any = await res.json().catch(() => ({}))
    if (!res.ok) {
      Alert.alert('Could not save exercise', String(data?.error || 'Please try again.'))
      return
    }

    const updated = data?.entry as ExerciseEntry | undefined
    if (updated?.id) {
      setExerciseEntries((prev) => {
        const exists = prev.some((entry) => String(entry.id) === String(updated.id))
        return exists
          ? prev.map((entry) => (String(entry.id) === String(updated.id) ? updated : entry))
          : [...prev, updated]
      })
      const nextCalories = Number(data?.exerciseCalories)
      if (Number.isFinite(nextCalories)) setExerciseCalories(Math.round(nextCalories))
      else if (exerciseEditId == null) setExerciseCalories((prev) => prev + Math.round(numberOrZero(updated.calories)))
    }
    setExerciseOpen(false)
  }

  const deleteExercise = async (entry: ExerciseEntry) => {
    if (!authHeaders) return

    setExerciseEntries((prev) => prev.filter((item) => String(item.id) !== String(entry.id)))
    setExerciseCalories((prev) => Math.max(0, prev - Math.round(numberOrZero(entry.calories))))

    try {
      const res = await fetch(`${API_BASE_URL}/api/exercise-entries/${encodeURIComponent(entry.id)}`, {
        method: 'DELETE',
        headers: buildNativeAuthHeaders(session?.token || '', { includeCookie: true }),
      })
      if (!res.ok) throw new Error('delete failed')
      const data: any = await res.json().catch(() => ({}))
      const nextCalories = Number(data?.exerciseCalories)
      if (Number.isFinite(nextCalories)) setExerciseCalories(Math.round(nextCalories))
    } catch {
      setExerciseEntries((prev) =>
        prev.some((item) => String(item.id) === String(entry.id)) ? prev : [...prev, entry],
      )
      setExerciseCalories((prev) => prev + Math.round(numberOrZero(entry.calories)))
      Alert.alert('Delete failed', 'Could not delete exercise entry.')
    }
  }

  const confirmExerciseDelete = (entry: ExerciseEntry) => {
    Alert.alert('Delete exercise', `Delete ${entry.exerciseType?.name || 'this exercise entry'}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void deleteExercise(entry) },
    ])
  }

  const syncExerciseDevices = async () => {
    if (!authHeaders) return

    const res = await fetch(`${API_BASE_URL}/api/exercise/sync`, {
      method: 'POST',
      headers: buildNativeAuthHeaders(session?.token || '', { json: true, includeCookie: true }),
      body: JSON.stringify({ date: selectedDate }),
    })

    const data: any = await res.json().catch(() => ({}))

    if (!res.ok) {
      Alert.alert('Sync failed', 'Could not sync device exercise data right now.')
      return
    }

    setExerciseEntries(Array.isArray(data?.entries) ? data.entries : [])
    setExerciseCalories(Math.round(numberOrZero(data?.exerciseCalories)))
    Alert.alert('Synced', 'Device exercise data was synced.')
  }

  const onAppleHealthImportSelectedDate = async () => {
    const date = selectedDate
    if (date > formatLocalDate()) {
      Alert.alert('Choose today or an earlier date', 'Apple Health cannot import a future date.')
      return
    }
    try {
      const result = await healthSync.refresh(true, date)
      if (!result) return
      if (result.imported) {
        Alert.alert('Activity imported', `${result.summary.selectedSource?.sourceName || 'Apple Health'} activity for ${result.summary.localDate} was updated. This is the daily active energy, not total calories or just one walk.`)
      } else {
        Alert.alert('No active calories available', `${result.summary.selectedSource?.sourceName || 'Apple Health'} has no active calories available for ${date}. Existing exercise entries were left as they were. Check the selected source and Health access, then try again.`)
      }
    } catch (error: any) {
      Alert.alert('Apple Health import failed', error?.message || 'Please try again.')
    }
  }

  const closeAllAddMenus = () => {
    setSectionMenuMeal(null)
    setTopAddCategoryOpen(false)
    setTopAddOptionsOpen(false)
  }

  const runSectionAction = async (action: string, mealOverride?: string) => {
    const meal = mealOverride || sectionMenuMeal || topAddMeal || 'uncategorized'

    if (action === 'Photo Library') {
      closeAllAddMenus()
      resetCopyMode()
      openFoodPhotoPicker(meal)
      return
    }
    if (action === 'Favorites') {
      closeAllAddMenus()
      openFavorites(meal)
      return
    }
    if (action === 'Create Recipe') {
      closeAllAddMenus()
      openNativeImportRecipe(meal)
      applyImportedRecipe({ title: '', ingredients: [], steps: [], sourceUrl: null, prepMinutes: null, cookMinutes: null, servings: 1, manual: true })
      setImportRecipeTitle('')
      return
    }
    if (action === 'Import Recipe') {
      closeAllAddMenus()
      openImportRecipeTool(meal)
      return
    }
    if (action === 'Recommended') {
      closeAllAddMenus()
      await openRecommended(meal)
      return
    }
    if (action === 'Barcode Scanner') {
      closeAllAddMenus()
      openBarcode(meal)
      return
    }
    if (action === 'Add ingredient') {
      closeAllAddMenus()
      openIngredientSearch(meal)
      return
    }
    if (action === 'Build a meal') {
      closeAllAddMenus()
      openBuildMealTool(meal)
      return
    }
    if (action === 'Log Water Intake') {
      closeAllAddMenus()
      navigateStackScreen('WaterIntake', { meal, date: selectedDate })
      return
    }
    if (action === 'Combine ingredients') {
      closeAllAddMenus()
      openCombine(meal)
      return
    }
    if (action === 'Copy multiple items') {
      closeAllAddMenus()
      setExpandedMeals(prev => ({ ...prev, [meal]: true }))
      setCopyMode(true)
      setSelectedIds([])
      return
    }
    if (action.startsWith('Paste items')) {
      closeAllAddMenus()
      await pasteCopiedItems(meal)
      return
    }
    if (action.startsWith('Clear copied items')) {
      closeAllAddMenus()
      setCopiedEntries([])
      return
    }
    if (action === 'Copy category to Today') {
      closeAllAddMenus()
      await copyCategoryToToday(meal)
      return
    }
  }

  const onSummaryTouchStart = (event: any) => {
    const touch = event?.nativeEvent?.touches?.[0]
    if (!touch) return
    summarySwipeStartRef.current = { x: touch.pageX, y: touch.pageY }
  }

  const onSummaryTouchEnd = (event: any) => {
    const start = summarySwipeStartRef.current
    summarySwipeStartRef.current = null
    if (!start) return
    const touch = event?.nativeEvent?.changedTouches?.[0]
    if (!touch) return

    const dx = touch.pageX - start.x
    const dy = touch.pageY - start.y
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return

    const direction = dx < 0 ? 1 : -1
    setSummarySlideIndex((prev) => clamp(prev + direction, 0, 2))
  }

  const openFoodVoiceAction = (payload?: any) => {
    const mealRaw = typeof payload?.meal === 'string' ? payload.meal : 'breakfast'
    const meal = MEALS.some((item) => item.key === mealRaw) ? mealRaw : 'breakfast'
    const action = String(payload?.action || '')
    const recipeDraft = payload?.recipeDraft && typeof payload.recipeDraft === 'object' ? payload.recipeDraft : null
    closeAllAddMenus()
    setTopAddMeal(meal)
    if (action === 'openAddFoodEntry') {
      openIngredientSearch(meal)
      return
    }
    if (action === 'openFavorites') {
      openFavorites(meal)
      return
    }
    if (action === 'openBarcode') {
      openBarcode(meal)
      return
    }
    if (action === 'openPhoto') {
      openFoodPhotoPicker(meal, 'voiceReview')
      return
    }
    if (action === 'openBuildMeal') {
      if (recipeDraft) {
        openNativeMealBuilder(meal, {
          name: typeof recipeDraft.title === 'string' ? recipeDraft.title : 'Recipe',
          ingredients: Array.isArray(recipeDraft.ingredients) ? recipeDraft.ingredients.map((item: any) => String(item || '').trim()).filter(Boolean) : [],
          steps: Array.isArray(recipeDraft.steps) ? recipeDraft.steps.map((item: any) => String(item || '').trim()).filter(Boolean) : [],
          servings: Number.isFinite(Number(recipeDraft.servings)) ? Number(recipeDraft.servings) : null,
        })
        return
      }
      openBuildMealTool(meal)
      return
    }
    if (action === 'openImportRecipe') {
      openImportRecipeTool(meal)
      return
    }
    if (action === 'openExercise') {
      openExerciseAdd()
    }
  }

  useEffect(() => {
    if (mode !== 'signedIn' || !session?.token) return
    const subscription = DeviceEventEmitter.addListener('helfi:food-voice-action', openFoodVoiceAction)
    return () => subscription.remove()
  }, [mode, navigation, session?.token])

  useEffect(() => {
    if (mode !== 'signedIn' || !session?.token) return
    const action = typeof route.params?.voiceAction === 'string' ? route.params.voiceAction : ''
    if (!action) return
    const meal = typeof route.params?.voiceMeal === 'string' ? route.params.voiceMeal : 'breakfast'
    const recipeDraft = route.params?.voiceRecipeDraft && typeof route.params.voiceRecipeDraft === 'object' ? route.params.voiceRecipeDraft : null
    const timeout = setTimeout(() => {
      openFoodVoiceAction({ action, meal, recipeDraft })
      navigation.setParams?.({ voiceAction: undefined, voiceMeal: undefined, voiceRecipeDraft: undefined, voiceActionNonce: undefined })
    }, 150)
    return () => clearTimeout(timeout)
  }, [mode, navigation, route.params?.voiceAction, route.params?.voiceActionNonce, route.params?.voiceMeal, route.params?.voiceRecipeDraft, session?.token])

  const goToProfile = () => navigation.getParent()?.navigate('Profile')
  const goToAccountSettings = () => navigation.getParent()?.navigate('AccountSettings')
  const goToProfilePhoto = () => navigation.getParent()?.navigate('ProfilePhoto')
  const goToBilling = () => navigation.getParent()?.navigate('Billing')
  const goToNotifications = () => navigation.getParent()?.navigate('Notifications')
  const goToPrivacySettings = () => navigation.getParent()?.navigate('PrivacySettings')
  const goToSupport = () => navigation.getParent()?.navigate('Support')

  const onPressProfileMenuLogout = () => {
    setProfileMenuOpen(false)
    Alert.alert('Log out?', 'This will take you back to the login screen.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => void signOut() },
    ])
  }

  const renderFavoriteNutrientCards = (entryTotals: { calories: number; protein: number; carbs: number; fat: number; fiber: number | null; sugar: number | null }) => (
    <NutrientCards diary cornerRadius={16} energyUnit={energyUnit} values={entryTotals} />
  )

  const renderFavoriteDailyTotals = (entryTotals: { calories: number; protein: number; carbs: number; fat: number; fiber: number | null; sugar: number | null }) => {
    const rows = [
      {
        key: 'calories',
        label: 'Calories',
        consumed: totals.calories + entryTotals.calories,
        target: dailyAllowanceKcal,
        color: '#F97316',
        bg: '#FFF7ED',
        border: '#FED7AA',
        value: `${formatCalories(totals.calories + entryTotals.calories, energyUnit)} / ${formatCalories(dailyAllowanceKcal, energyUnit)}`,
      },
      {
        key: 'protein',
        label: 'Protein',
        consumed: totals.protein + entryTotals.protein,
        target: macroTargetsWithExercise.protein,
        color: '#3B82F6',
        bg: '#EFF6FF',
        border: '#BFDBFE',
        value: `${formatNutrientGrams(totals.protein + entryTotals.protein)} g / ${formatNutrientGrams(macroTargetsWithExercise.protein)} g`,
      },
      {
        key: 'carbs',
        label: 'Carbs',
        consumed: totals.carbs + entryTotals.carbs,
        target: macroTargetsWithExercise.carbs,
        color: '#22C55E',
        bg: '#ECFDF5',
        border: '#A7F3D0',
        value: `${formatNutrientGrams(totals.carbs + entryTotals.carbs)} g / ${formatNutrientGrams(macroTargetsWithExercise.carbs)} g`,
      },
      {
        key: 'fat',
        label: 'Fat',
        consumed: totals.fat + entryTotals.fat,
        target: macroTargetsWithExercise.fat,
        color: '#8B5CF6',
        bg: '#F5F3FF',
        border: '#DDD6FE',
        value: `${formatNutrientGrams(totals.fat + entryTotals.fat)} g / ${formatNutrientGrams(macroTargetsWithExercise.fat)} g`,
      },
      {
        key: 'fiber',
        label: 'Fibre',
        consumed: sumOptionalNutrients(totals.fiber, entryTotals.fiber),
        target: macroTargetsWithExercise.fiber,
        color: '#EAB308',
        bg: '#FEFCE8',
        border: '#FDE68A',
        value: `${formatNutrientGrams(sumOptionalNutrients(totals.fiber, entryTotals.fiber))} g / ${formatNutrientGrams(macroTargetsWithExercise.fiber)} g`,
      },
      {
        key: 'sugar',
        label: 'Sugar',
        consumed: sumOptionalNutrients(totals.sugar, entryTotals.sugar),
        target: macroTargetsWithExercise.sugar,
        color: '#EC4899',
        bg: '#FDF2F8',
        border: '#FBCFE8',
        value: `${formatNutrientGrams(sumOptionalNutrients(totals.sugar, entryTotals.sugar))} g / ${formatNutrientGrams(macroTargetsWithExercise.sugar)} g`,
      },
    ]

    return (
      <View style={{ marginTop: 12, gap: 10 }}>
        {rows.map((row) => {
          const target = Number(row.target) || 0
          const progress = target > 0 ? clamp((Number(row.consumed) / target) * 100, 0, 100) : 0
          return (
            <View
              key={row.key}
              style={{
                borderWidth: 1,
                borderColor: row.border,
                borderRadius: 14,
                padding: 12,
                backgroundColor: row.bg,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                <Text style={{ color: theme.colors.muted, fontWeight: '500' }}>{row.label}</Text>
                <Text style={{ color: theme.colors.text, fontWeight: '600', textAlign: 'right', flex: 1 }}>{row.value}</Text>
              </View>
              <View style={{ marginTop: 10, height: 8, borderRadius: 999, backgroundColor: theme.colors.card, overflow: 'hidden' }}>
                <View style={{ width: `${progress}%`, height: '100%', borderRadius: 999, backgroundColor: row.color }} />
              </View>
            </View>
          )
        })}
      </View>
    )
  }

  if (mode !== 'signedIn' || !session?.token) {
    return (
      <Screen style={{ alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <Text style={{ color: theme.colors.text, fontWeight: '500', fontSize: 18 }}>Please sign in</Text>
        <Text style={{ color: theme.colors.muted, marginTop: 6, textAlign: 'center' }}>
          Food Diary is available after sign-in.
        </Text>
      </Screen>
    )
  }

  return (
    <Screen style={{ backgroundColor: '#F2F4F6' }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 140 }}>
        <View style={{ backgroundColor: '#F2F4F6', borderBottomWidth: 1, borderBottomColor: '#DFE3EA', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Talk to Helfi"
              accessibilityHint="Tap to start voice. Touch and hold to read your recent conversation or type a message without starting the microphone."
              accessibilityActions={[{ name: 'conversation', label: 'Read recent conversation or type a message' }]}
              onAccessibilityAction={(event) => {
                if (event.nativeEvent.actionName === 'conversation') openVoiceAssistant({
                  source: 'button', mode: 'conversation',
                  context: { section: 'food', title: 'Food Diary', meal: topAddMeal || 'breakfast', date: selectedDate },
                })
              }}
              onLongPress={() => openVoiceAssistant({
                source: 'button', mode: 'conversation',
                context: { section: 'food', title: 'Food Diary', meal: topAddMeal || 'breakfast', date: selectedDate },
              })}
              onPress={() =>
                openVoiceAssistant({
                  source: 'button',
                  context: { section: 'food', title: 'Food Diary', meal: topAddMeal || 'breakfast', date: selectedDate },
                })
              }
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: '#41AD49',
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: '#000',
                shadowOpacity: 0.12,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 3 },
                elevation: 4,
              }}
            >
              <MaterialCommunityIcons name="microphone" size={21} color="#FFFFFF" />
            </Pressable>
            <Text style={{ flex: 1, textAlign: 'center', color: theme.colors.text, fontSize: 21, fontWeight: '600' }}>Food Diary</Text>
            <Pressable
              onPress={() => setProfileMenuOpen((v) => !v)}
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                overflow: 'hidden',
                borderWidth: 3,
                borderColor: '#50B848',
                backgroundColor: '#E5E7EB',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {accountImage ? (
                <Image source={{ uri: accountImage }} style={{ width: '100%', height: '100%' }} />
              ) : (
                <Text style={{ color: '#6B7280', fontWeight: '600' }}>{profileInitial}</Text>
              )}
            </Pressable>
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Pressable onPress={() => setSelectedDate((prev) => shiftDate(prev, -1))} style={dateArrowCircle}>
              <Text style={{ color: theme.colors.text, fontSize: 24, fontWeight: '600' }}>‹</Text>
            </Pressable>
            <Pressable onPress={() => setShowDatePicker(true)} style={dateCenterPill}>
              <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '600' }}>
                {formatDateLabel(selectedDate)}
              </Text>
            </Pressable>
            <Pressable onPress={() => setSelectedDate((prev) => shiftDate(prev, 1))} style={dateArrowCircle}>
              <Text style={{ color: theme.colors.text, fontSize: 24, fontWeight: '600' }}>›</Text>
            </Pressable>
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
          <Pressable
            onPress={() => {
              if (topAddCategoryOpen || topAddOptionsOpen) {
                setTopAddCategoryOpen(false)
                setTopAddOptionsOpen(false)
                return
              }
              setTopAddCategoryOpen(true)
            }}
            style={{
              minHeight: 52,
              borderRadius: 14,
              backgroundColor: '#267245',
              paddingHorizontal: 18,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <MaterialCommunityIcons name="plus" size={24} color="#FFFFFF" />
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '600', flex: 1 }}>Add Food Entry</Text>
            <MaterialCommunityIcons name={topAddCategoryOpen || topAddOptionsOpen ? 'chevron-up' : 'chevron-down'} size={22} color="#FFFFFF" />
          </Pressable>

          {topAddCategoryOpen ? (
            <View
              style={{
                marginTop: 8,
                borderRadius: 16,
                backgroundColor: theme.colors.card,
                borderWidth: 1,
                borderColor: '#E5E7EB',
                overflow: 'hidden',
              }}
            >
              {MEALS.map((meal, idx) => (
                <Pressable
                  key={meal.key}
                  onPress={() => {
                    setTopAddMeal(meal.key)
                    setTopAddCategoryOpen(false)
                    setTopAddOptionsOpen(true)
                  }}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    borderTopWidth: idx === 0 ? 0 : 1,
                    borderTopColor: '#F3F4F6',
                  }}
                >
                  <Text style={{ color: theme.colors.text, fontWeight: '500', fontSize: 16 }}>{meal.label}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          {topAddOptionsOpen ? (
            <View
              style={{
                marginTop: 8,
                borderRadius: 16,
                backgroundColor: theme.colors.card,
                borderWidth: 1,
                borderColor: '#E5E7EB',
                overflow: 'hidden',
              }}
            >
              <View style={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 8 }}>
                <Text style={{ color: theme.colors.text, fontWeight: '600', fontSize: 18 }}>{mealLabel(topAddMeal)}</Text>
              </View>
              {topAddMenuActions.map((item, idx) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  accessibilityHint={item.subtitle}
                  onPress={() => void runSectionAction(item.action, topAddMeal)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 14,
                    paddingVertical: 11,
                    borderTopWidth: idx === 0 ? 0 : 1,
                    borderTopColor: '#F3F4F6',
                    backgroundColor: theme.colors.card,
                  }}
                >
                  <View
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#edf8f0',
                      marginRight: 10,
                    }}
                  >
                    <Text style={{ color: '#267245', fontSize: 20, fontWeight: '600' }}>{item.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.colors.text, fontWeight: '500', fontSize: 16 }}>{item.title}</Text>
                    <Text style={{ color: '#6B7280', fontSize: 13 }}>{item.subtitle}</Text>
                  </View>
                  <Text style={{ color: '#9CA3AF', fontSize: 18, fontWeight: '500' }}>›</Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <View style={{ marginTop: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ color: '#6B7280', fontSize: 16 }}>Credits remaining</Text>
              <Text style={{ marginLeft: 'auto', color: theme.colors.muted, fontSize: 18, fontWeight: '600' }}>
                {creditsRemaining == null ? '—' : creditsRemaining.toLocaleString()}
              </Text>
            </View>
            <View style={{ marginTop: 6, height: 6, borderRadius: 999, backgroundColor: '#D1D5DB', overflow: 'hidden' }}>
              <View style={{ width: `${creditsBarPercent}%`, height: '100%', backgroundColor: '#41AD49' }} />
            </View>
            <Text style={{ marginTop: 10, color: '#4B5563', fontSize: 14 }}>
              Food photo requests {foodAnalysisUsageLabel === 'monthly' ? 'this month' : 'in total'} · {foodAnalysisUsageCount}
            </Text>
            <Text style={{ marginTop: 2, color: '#4B5563', fontSize: 14 }}>
              {foodAnalysisCostPerUse} credits per photo request
            </Text>
          </View>
        </View>

        <View style={{ marginTop: 14, paddingHorizontal: 16 }}>
          <View
            onTouchStart={onSummaryTouchStart}
            onTouchEnd={onSummaryTouchEnd}
            style={{ borderRadius: 24, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#fff', padding: 14 }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ color: theme.colors.text, fontSize: 20/1.4, fontWeight: '600' }}>
                {isToday(selectedDate) ? "Today's energy summary" : 'Energy summary'}
              </Text>
              <View style={{ marginLeft: 'auto', flexDirection: 'row', backgroundColor: theme.colors.bg, borderRadius: 999, borderWidth: 1, borderColor: '#E5E7EB', padding: 4 }}>
                <Pressable onPress={() => setEnergyUnit('kcal')} style={[energyTogglePill, energyUnit === 'kcal' && energyTogglePillActive]}>
                  <Text style={[energyToggleText, energyUnit === 'kcal' && energyToggleTextActive]}>kcal</Text>
                </Pressable>
                <Pressable onPress={() => setEnergyUnit('kj')} style={[energyTogglePill, energyUnit === 'kj' && energyTogglePillActive]}>
                  <Text style={[energyToggleText, energyUnit === 'kj' && energyToggleTextActive]}>kJ</Text>
                </Pressable>
              </View>
            </View>

            {summarySlideIndex === 0 ? (
              <>
                <View style={{ marginTop: 14, flexDirection: 'row', justifyContent: 'space-around' }}>
                  <CircleMetric value={remainingKcal} label="REMAINING" color="#22C55E" unit={energyUnit} />
                  <CircleMetric value={usedKcal} label="USED" color="#EF4444" unit={energyUnit} />
                </View>

                <Text style={{ marginTop: 10, textAlign: 'center', color: '#6B7280', fontSize: 13 }}>
                  Daily allowance: <Text style={{ fontWeight: '600', color: theme.colors.muted }}>{dailyTargets.calories == null ? '—' : Math.round(energyUnit === 'kj' ? dailyTargets.calories * 4.184 : dailyTargets.calories)} {energyUnit}</Text>
                </Text>
                {exerciseCalories > 0 ? <Text style={{ marginTop: 4, textAlign: 'center', color: '#6B7280', fontSize: 13 }}>Exercise added: +{formatCalories(exerciseCalories, energyUnit)}</Text> : null}
              </>
            ) : null}

            {summarySlideIndex === 1 ? (
              <View style={{ marginTop: 12 }}>
                {macroRows.map((row) => {
                  const safeTarget = Math.max(0, Number(row.target) || 0)
                  const safeConsumed = Math.max(0, Number(row.consumed) || 0)
                  const rawPct = safeTarget > 0 ? safeConsumed / safeTarget : 0
                  const unknown = row.consumed == null || row.target == null
                  const over = !unknown && (safeTarget > 0 ? rawPct > 1 : safeConsumed > 0)
                  const percentLabel = unknown || safeTarget === 0 ? '—' : (rawPct > 0 && rawPct < 0.01 ? '<1%' : `${Math.round(rawPct * 100)}%`)
                  const remaining = Math.max(0, safeTarget - safeConsumed)
                  const usedWidth = over && safeTarget === 0 ? 100 : clamp(rawPct * 100, 0, 100)
                  const fatTotal = Math.max(0, fatSplit.good + fatSplit.bad + fatSplit.unclear)
                  const fatGoodPct = fatTotal > 0 ? (fatSplit.good / fatTotal) * 100 : 0
                  const fatBadPct = fatTotal > 0 ? (fatSplit.bad / fatTotal) * 100 : 0
                  const fatUnclearPct = fatTotal > 0 ? (fatSplit.unclear / fatTotal) * 100 : 0

                  return (
                    <View key={row.key} style={{ marginTop: row.key === 'protein' ? 0 : 8 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ color: theme.colors.text, fontSize: 25/2, fontWeight: '500', flex: 1 }}>
                          {row.label}{' '}
                          <Text style={{ color: '#4B5563', fontWeight: '400' }}>
                            {formatMacroAmount(row.consumed)} / {formatMacroAmount(row.target)} {row.unit}
                            {row.key === 'sugar' ? ' cap' : ''}
                          </Text>{' '}
                          <Text style={{ color: over ? '#EF4444' : row.color, fontWeight: '500' }}>
                            {unknown ? 'Incomplete data' : `${formatMacroAmount(remaining)} ${row.unit} left`}
                          </Text>
                        </Text>
                        <Text style={{ color: over ? '#EF4444' : '#111827', fontSize: 12, fontWeight: '600' }}>
                          {percentLabel}
                        </Text>
                      </View>

                      <View style={{ marginTop: 5, height: 9, borderRadius: 999, backgroundColor: '#D1D5DB', overflow: 'hidden' }}>
                        {row.key === 'fat' && fatTotal > 0 ? (
                          <View style={{ width: `${usedWidth}%`, height: '100%', flexDirection: 'row' }}>
                            {fatGoodPct > 0 ? <View style={{ width: `${fatGoodPct}%`, height: '100%', backgroundColor: '#22C55E' }} /> : null}
                            {fatBadPct > 0 ? <View style={{ width: `${fatBadPct}%`, height: '100%', backgroundColor: '#EF4444' }} /> : null}
                            {fatUnclearPct > 0 ? <View style={{ width: `${fatUnclearPct}%`, height: '100%', backgroundColor: '#60A5FA' }} /> : null}
                          </View>
                        ) : (
                          <View style={{ width: `${usedWidth}%`, height: '100%', backgroundColor: over ? '#EF4444' : row.color }} />
                        )}
                      </View>
                    </View>
                  )
                })}

                <Text style={{ marginTop: 10, color: '#4B5563', fontSize: 14, lineHeight: 21 }}>
                  Fat is split into healthy (green), unhealthy (red), and unclear (blue) based on the food name.
                </Text>
              </View>
            ) : null}

            {summarySlideIndex === 2 ? (
              <View style={{ marginTop: 10 }}>
                <Text style={{ color: theme.colors.text, fontSize: 17, fontWeight: '500', marginBottom: 8 }}>Fat quality</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <CircleMetric value={fatSplit.good} label="GOOD FAT" color="#22C55E" unit="g" size="compact" />
                  <CircleMetric value={fatSplit.bad} label="BAD FAT" color="#EF4444" unit="g" size="compact" />
                  <CircleMetric value={fatSplit.unclear} label="UNCLEAR" color="#60A5FA" unit="g" size="compact" />
                </View>
              </View>
            ) : null}

            <View style={{ marginTop: 10, flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
              {[0, 1, 2].map((idx) => (
                <Pressable key={idx} onPress={() => setSummarySlideIndex(idx)}>
                  <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: summarySlideIndex === idx ? '#10B981' : '#D1D5DB' }} />
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <View style={{ marginTop: 18, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <Text style={{ color: theme.colors.text, fontSize: 22, fontWeight: '700' }}>
            {isToday(selectedDate) ? "Today's Meals" : 'Meals'}
          </Text>
          <Pressable onPress={openAskHelfiMealAdvice} style={{ backgroundColor: '#E8F5EB', borderRadius: 12, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ color: '#267245', fontWeight: '700' }}>Ask Helfi</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={[cardStyle, { marginTop: 12, alignItems: 'center', paddingVertical: 26, marginHorizontal: 16 }]}>
            <ActivityIndicator color={'#267245'} />
            <Text style={{ color: theme.colors.muted, marginTop: 8 }}>Loading...</Text>
          </View>
        ) : (
          <>
            {MEALS.map((meal) => {
              const section = groupedByMeal[meal.key]
              const summary = sectionMacroTotals[meal.key]
              const mealWaterEntries = waterEntriesByMeal[meal.key] || []
              const waterTotalMl = sectionWaterTotals[meal.key] || 0
              const isExpanded = Boolean(expandedMeals[meal.key])
              const hasEntries = section.length > 0 || mealWaterEntries.length > 0
              const missingDrink = mealWaterEntries.some(entry => normalizeWaterLabel(entry.label || 'Water') !== 'water')
              const mealEnergy = summary.missing === section.length && (section.length > 0 || missingDrink)
                ? 'Energy unknown'
                : formatCalories(summary.calories, energyUnit) + (summary.missing || missingDrink ? ' · partial' : '')
              const sortedSection = [...section].sort(
                (a, b) => foodEntryDisplayTimestampMs(b) - foodEntryDisplayTimestampMs(a),
              )
              const sortedWaterEntries = [...mealWaterEntries].sort(
                (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
              )

              return (
                <View key={meal.key} style={mealCard}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, gap: 10 }}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Add to ${meal.label}`}
                      onPress={() => setSectionMenuMeal(meal.key)}
                      style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: '#E8F5EB', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <MaterialCommunityIcons name="plus" color="#267245" size={24} />
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ expanded: isExpanded }}
                      onPress={() => setExpandedMeals((prev) => ({ ...prev, [meal.key]: !prev[meal.key] }))}
                      style={{ flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 }}
                    >
                      <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                        <Text style={{ color: theme.colors.text, fontSize: 17, fontWeight: '700' }}>{meal.label}</Text>
                        {hasEntries ? (
                          <Text style={diaryEnergy}>{mealEnergy}</Text>
                        ) : (
                          <Text style={diaryMeta}>No entries yet</Text>
                        )}
                      </View>
                      <MaterialCommunityIcons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={21} color={theme.colors.muted} />
                    </Pressable>
                  </View>

                  {isExpanded ? (
                    <View>
                      {section.length > 0 && (
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 4, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: theme.colors.bg }}>
                          <Text style={diaryMeta}>Protein {summary.protein} g</Text>
                          <Text style={diaryMeta}>Carbs {summary.carbs} g</Text>
                          <Text style={diaryMeta}>Fat {summary.fat} g</Text>
                          {waterTotalMl > 0 && <Text style={diaryMeta}>Water {formatWaterMl(waterTotalMl)}</Text>}
                        </View>
                      )}
                      {sortedSection.length === 0 && sortedWaterEntries.length === 0 ? (
                        <Text style={{ color: '#6B7280', paddingHorizontal: 12, paddingVertical: 12, textAlign: 'center' }}>
                          No entries in this category yet.
                        </Text>
                      ) : (
                        <>
                          {sortedWaterEntries.map((entry) => (
                            <View key={`water-${entry.id}`} style={diaryItem}>
                              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Image
                                  source={{ uri: DRINK_ICON_BY_LABEL[normalizeWaterLabel(entry.label || 'Water')] || DRINK_ICON_BY_LABEL.water }}
                                  style={diaryIcon}
                                  resizeMode="contain"
                                />
                                <View style={{ flex: 1 }}>
                                  <Text style={diaryName}>{entry.label || 'Water'}</Text>
                                  <View style={diaryInfo}>
                                    <Text style={diaryMeta}>{[formatWaterAmount(entry), formatClockTime(entry.createdAt)].filter(Boolean).join(' · ')}</Text>
                                    <Text style={diaryEnergy}>{normalizeWaterLabel(entry.label || 'Water') === 'water' ? formatCalories(0, energyUnit) : 'Energy unknown'}</Text>
                                  </View>
                                </View>
                                <Pressable
                                  accessibilityRole="button"
                                  accessibilityLabel={`Open actions for ${entry.label || 'water'} entry`}
                                  onPress={() => setWaterEntryMenu(entry)}
                                  disabled={waterEditId === entry.id}
                                  style={[diaryActions, waterEditId === entry.id && { opacity: 0.5 }]}
                                >
                                  <MaterialCommunityIcons name="dots-horizontal" size={22} color={theme.colors.muted} />
                                </Pressable>
                              </View>
                            </View>
                          ))}
                          {sortedSection.map((entry) => {
		                          const nutrients = entry.nutrients || {}
                          const drinkAmountLabel = formatFoodEntryDrinkAmount(entry)
                          const entryName = diaryEntryName(entry)
                          const entryCalories = readOptionalNutrient(nutrients, ['calories', 'calories_kcal'])
		                          const selected = selectedIds.includes(entry.id)
                          const entryId = String(entry.id || '')
                          const swipeOffset = entrySwipeOffsets[entryId] || 0
                          const closeSwipeForEntry = () => {
                            setSwipeMenuEntryId((prev) => (prev === entryId ? null : prev))
                            setEntrySwipeOffsets((prev) => ({ ...prev, [entryId]: 0 }))
                          }
		                          return (
                            <View key={entry.id} style={{ position: 'relative', overflow: 'hidden' }}>
                              {!copyMode ? (
                                <View
                                  pointerEvents="box-none"
                                  style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, flexDirection: 'row', zIndex: 1 }}
                                >
                                  <Pressable
                                    onPress={() => {
                                      setEntryMenu(entry)
                                      setSwipeMenuEntryId(entryId)
                                      setEntrySwipeOffsets((prev) => ({ ...prev, [entryId]: SWIPE_MENU_WIDTH }))
                                    }}
                                    style={{
                                      width: SWIPE_MENU_WIDTH,
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      backgroundColor: '#4DAF50',
                                    }}
                                  >
                                    <MaterialCommunityIcons name="menu" size={30} color="#FFFFFF" />
                                  </Pressable>
                                  <View style={{ flex: 1, backgroundColor: swipeOffset < 0 ? '#EF4444' : '#4DAF50' }} />
                                  <Pressable
                                    onPress={() => void handleEntryDelete(entry)}
                                    style={{
                                      width: SWIPE_DELETE_WIDTH,
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      backgroundColor: '#EF4444',
                                    }}
                                  >
                                    <MaterialCommunityIcons name="trash-can-outline" size={28} color="#FFFFFF" />
                                  </Pressable>
                                </View>
                              ) : null}
                              <Pressable
                                accessibilityRole={copyMode ? 'checkbox' : 'button'}
                                accessibilityState={copyMode ? { checked: selected } : undefined}
                                accessibilityLabel={copyMode ? `Select ${entryName}` : `Open ${entryName}`}
                                onTouchStart={(event) => {
                                  if (copyMode || !entryId) return
                                  const touch = event.nativeEvent.touches?.[0]
                                  if (!touch) return
                                  if (swipeMenuEntryId && swipeMenuEntryId !== entryId) {
                                    setEntrySwipeOffsets((prev) => ({ ...prev, [swipeMenuEntryId]: 0 }))
                                    setSwipeMenuEntryId(null)
                                  }
                                  entrySwipeMetaRef.current[entryId] = {
                                    startX: touch.pageX,
                                    startY: touch.pageY,
                                    swiping: false,
                                    hasMoved: false,
                                  }
                                  entrySwipeBlockPressRef.current[entryId] = false
                                }}
                                onTouchMove={(event) => {
                                  if (copyMode || !entryId) return
                                  const meta = entrySwipeMetaRef.current[entryId]
                                  const touch = event.nativeEvent.touches?.[0]
                                  if (!meta || !touch) return
                                  const dx = touch.pageX - meta.startX
                                  const dy = touch.pageY - meta.startY
                                  if (!meta.swiping) {
                                    if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return
                                    meta.swiping = true
                                  }
                                  meta.hasMoved = true
                                  const clamped = Math.max(-SWIPE_DELETE_WIDTH, Math.min(SWIPE_MENU_WIDTH, dx))
                                  setEntrySwipeOffsets((prev) => ({ ...prev, [entryId]: clamped }))
                                }}
                                onTouchEnd={() => {
                                  if (copyMode || !entryId) return
                                  const meta = entrySwipeMetaRef.current[entryId]
                                  const offset = entrySwipeOffsets[entryId] || 0
                                  const moved = Boolean(meta?.hasMoved)
                                  if (meta?.hasMoved) {
                                    entrySwipeBlockPressRef.current[entryId] = true
                                    setTimeout(() => {
                                      delete entrySwipeBlockPressRef.current[entryId]
                                    }, 160)
                                  }
                                  delete entrySwipeMetaRef.current[entryId]

                                  if (!moved && Math.abs(offset) <= 1) return

                                  if (offset > 70) {
                                    setSwipeMenuEntryId(entryId)
                                    setEntrySwipeOffsets((prev) => ({ ...prev, [entryId]: SWIPE_MENU_WIDTH }))
                                    return
                                  }
                                  if (offset < -70) {
                                    setSwipeMenuEntryId(null)
                                    setEntrySwipeOffsets((prev) => ({ ...prev, [entryId]: -SWIPE_DELETE_WIDTH }))
                                    return
                                  }
                                  closeSwipeForEntry()
                                }}
                                onTouchCancel={() => {
                                  if (!entryId) return
                                  delete entrySwipeMetaRef.current[entryId]
                                  closeSwipeForEntry()
                                }}
		                                onPress={() => {
                                  if (!entryId) return
                                  if (entrySwipeBlockPressRef.current[entryId]) {
                                    delete entrySwipeBlockPressRef.current[entryId]
                                    return
                                  }
		                                  if (copyMode) {
		                                    setSelectedIds((prev) =>
		                                      prev.includes(entry.id) ? prev.filter((id) => id !== entry.id) : [...prev, entry.id],
		                                    )
                                    return
                                  }
                                  if (Math.abs(swipeOffset) > 0) {
                                    closeSwipeForEntry()
                                    return
                                  }
                                  openMealEntryEditor(entry)
                                  return
                                }}
                                style={[diaryItem, {
                                  backgroundColor: selected ? '#E8F5EB' : theme.colors.card,
                                  transform: [{ translateX: swipeOffset }],
                                  zIndex: 2,
                                }]}
                              >
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                  <Image source={{ uri: getFoodEntryIconUri(entry) }} style={diaryIcon} resizeMode="contain" />
                                  <View style={{ flex: 1 }}>
                                    <Text style={diaryName} numberOfLines={1} ellipsizeMode="tail">{entryName}</Text>
                                    <View style={diaryInfo}>
                                      <Text style={diaryMeta}>{[drinkAmountLabel, formatClockTime(entry.createdAt)].filter(Boolean).join(' · ')}</Text>
                                      <Text style={diaryEnergy}>
                                        {entryCalories == null ? 'Energy unknown' : formatCalories(entryCalories, energyUnit)}
                                      </Text>
                                    </View>
                                  </View>
                                  {copyMode ? (
                                    <Text style={{ marginLeft: 8, color: selected ? '#059669' : '#9CA3AF', fontWeight: '600' }}>
                                      {selected ? '✓' : '○'}
                                    </Text>
                                  ) : (
                                    <Pressable
                                      accessibilityRole="button"
                                      accessibilityLabel={`Open actions for ${entryName}`}
                                      hitSlop={8}
                                      onPress={(event) => {
                                        event.stopPropagation()
                                        setEntryMenu(entry)
                                        setSwipeMenuEntryId(entryId)
                                        setEntrySwipeOffsets((prev) => ({ ...prev, [entryId]: 0 }))
                                      }}
                                      style={diaryActions}
                                    >
                                      <MaterialCommunityIcons name="dots-horizontal" size={22} color={theme.colors.muted} />
                                    </Pressable>
                                  )}
                                </View>
                              </Pressable>
                            </View>
                          )
                          })}
                        </>
                      )}
                    </View>
                  ) : null}
                </View>
              )
            })}
            <View style={[cardStyle, { marginTop: 12, marginHorizontal: 16, borderRadius: 20, padding: 12 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#DCFCE7',
                  }}
                >
                  <MaterialCommunityIcons name="run" size={26} color="#267245" />
                </View>
                <View style={{ marginLeft: 10, flex: 1 }}>
                  <Text style={{ color: theme.colors.text, fontSize: 32 / 2, fontWeight: '600' }}>Exercise</Text>
                  <Text style={{ color: '#6B7280', fontSize: 14 }}>
                    Burned: <Text style={{ color: '#10B981', fontWeight: '500' }}>{formatCalories(exerciseCalories, energyUnit)}</Text>
                  </Text>
                </View>
                <Pressable
                  onPress={syncExerciseDevices}
                  style={{
                    borderWidth: 1,
                    borderColor: '#E5E7EB',
                    borderRadius: 14,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    backgroundColor: theme.colors.card,
                  }}
                >
                  <Text style={{ color: '#6B7280', fontSize: 14, fontWeight: '600' }}>Connect device</Text>
                </Pressable>
              </View>

              {isAppleHealthSupportedDevice() && selectedDate <= formatLocalDate() ? (
                <Pressable
                  onPress={onAppleHealthImportSelectedDate}
                  disabled={healthSync.busy}
                  accessibilityLabel={`Import ${healthSync.source?.sourceName || 'Apple Health'} for ${selectedDate}`}
                  style={{ marginTop: 12, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#A7F3D0', opacity: healthSync.busy ? 0.5 : 1 }}
                >
                  <Text style={{ color: '#059669', fontWeight: '600', textAlign: 'center' }}>{healthSync.busy ? 'Importing activity…' : `Import ${healthSync.source?.sourceName || 'Apple Health'}`}</Text>
                </Pressable>
              ) : null}

              <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: '#EEF2F7', paddingTop: 12, flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ color: '#6B7280', flex: 1 }}>
                  {exerciseEntries.length === 0
                    ? 'No exercise logged for this date.'
                    : `${exerciseEntries.length} exercise entr${exerciseEntries.length === 1 ? 'y' : 'ies'} logged.`}
                </Text>
                <Pressable
                  onPress={openExerciseAdd}
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 21,
                    borderWidth: 1,
                    borderColor: '#A7F3D0',
                    backgroundColor: '#DCFCE7',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ color: '#059669', fontSize: 24, fontWeight: '600' }}>＋</Text>
                </Pressable>
              </View>

              {exerciseEntries.length > 0 ? (
                <View style={{ marginTop: 10, gap: 8 }}>
                  {exerciseEntries.map((entry) => (
                    <View
                      key={entry.id}
                      style={{
                        borderWidth: 1,
                        borderColor: '#E5E7EB',
                        borderRadius: 12,
                        backgroundColor: '#FBFDFC',
                        padding: 10,
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: theme.colors.text, fontWeight: '500' }}>
                            {entry.source === 'APPLE_HEALTH' ? entry.label || 'Apple Health activity' : entry.exerciseType?.name || 'Exercise'}
                          </Text>
                          {entry.source === 'APPLE_HEALTH' ? <Text style={{ color: '#6B7280', marginTop: 2, fontSize: 12 }}>
                            Steps: {typeof entry.rawPayload?.steps === 'number' && Number.isFinite(entry.rawPayload.steps) ? Math.round(entry.rawPayload.steps) : '—'} • Distance: {typeof entry.distanceKm === 'number' && Number.isFinite(entry.distanceKm) ? `${entry.distanceKm.toFixed(2)} km` : '—'}
                          </Text> : null}
                          <Text style={{ color: '#6B7280', marginTop: 2, fontSize: 12 }}>
                            {entry.source === 'APPLE_HEALTH'
                              ? `Daily total • ${formatCalories(numberOrZero(entry.calories), energyUnit)}`
                              : [formatClockTime(entry.startTime), `${Math.round(numberOrZero(entry.durationMinutes))} min`, formatCalories(numberOrZero(entry.calories), energyUnit)].filter(Boolean).join(' · ')}
                          </Text>
                        </View>
                        <EntryActionsButton
                          label={`Actions for ${entry.source === 'APPLE_HEALTH' ? entry.label || 'Apple Health activity' : entry.exerciseType?.name || 'exercise'}`}
                          onPress={() => setExerciseEntryMenu(entry)}
                        />
                      </View>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>

          </>
        )}

      </ScrollView>
      {copyMode && (
        <View style={{ backgroundColor: '#fff', borderTopWidth: 1, borderColor: theme.colors.border, padding: 16, gap: 10 }}>
          <Text style={{ color: theme.colors.text }}>Choose foods to copy to another meal.</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable onPress={copySelected} disabled={!selectedIds.length} accessibilityRole="button"
              style={[recipeImportPrimaryButton, { flex: 2 }, !selectedIds.length && { backgroundColor: '#53685a' }]}>
              <Text style={primaryButtonText}>Copy selected ({selectedIds.length})</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={resetCopyMode} style={[secondaryButton, { flex: 1, minHeight: 46 }]}>
              <Text style={secondaryButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      )}

      {showDatePicker ? (
        <DateTimePicker
          value={parseLocalDate(selectedDate)}
          mode="date"
          display="default"
          onChange={onDateChange}
        />
      ) : null}

      <Modal transparent visible={profileMenuOpen} animationType="fade" onRequestClose={() => setProfileMenuOpen(false)}>
        <View style={{ flex: 1 }}>
          <Pressable
            onPress={() => setProfileMenuOpen(false)}
            style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(6, 17, 14, 0.1)' }}
          />
          <View pointerEvents="box-none" style={{ flex: 1, paddingTop: 86, paddingHorizontal: 16, alignItems: 'flex-end' }}>
            <View
              style={{
                width: 242,
                backgroundColor: '#fff',
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#E5E7EB',
                overflow: 'hidden',
              }}
            >
              <View style={{ paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}>
                <Text style={{ color: theme.colors.text, fontWeight: '500' }} numberOfLines={1}>
                  {accountName}
                </Text>
                {!!accountEmail ? (
                  <Text style={{ color: '#6B7280', fontSize: 12 }} numberOfLines={1}>
                    {accountEmail}
                  </Text>
                ) : null}
              </View>

              <ProfileMenuAction label="Profile" onPress={() => { setProfileMenuOpen(false); goToProfile() }} />
              <ProfileMenuAction label="Account Settings" onPress={() => { setProfileMenuOpen(false); goToAccountSettings() }} />
              <ProfileMenuAction label="Upload/Change Profile Photo" onPress={() => { setProfileMenuOpen(false); goToProfilePhoto() }} />
              <ProfileMenuAction label="Subscription & Billing" onPress={() => { setProfileMenuOpen(false); goToBilling() }} />
              <ProfileMenuAction label="Notifications" onPress={() => { setProfileMenuOpen(false); goToNotifications() }} />
              <ProfileMenuAction label="Privacy Settings" onPress={() => { setProfileMenuOpen(false); goToPrivacySettings() }} />
              <ProfileMenuAction label="Help & Support" onPress={() => { setProfileMenuOpen(false); goToSupport() }} />
              <View style={{ height: 1, backgroundColor: '#E5E7EB' }} />
              <ProfileMenuAction label="Log out" danger onPress={onPressProfileMenuLogout} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={sectionMenuMeal != null} animationType="fade" onRequestClose={() => setSectionMenuMeal(null)}>
        <View style={modalBackdrop}>
          <View style={[modalCardLarge, { borderRadius: 20, padding: 0, overflow: 'hidden' }]}>
            <View style={{ paddingHorizontal: 14, paddingTop: 14, paddingBottom: 10 }}>
              <Text style={modalTitle}>{mealLabel(sectionMenuMeal || 'uncategorized')}</Text>
            </View>
            <ScrollView style={{ maxHeight: 620, borderTopWidth: 1, borderTopColor: '#F3F4F6' }}>
              {sectionMenuActions.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  accessibilityHint={item.subtitle}
                  onPress={() => void runSectionAction(item.action)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 14,
                    paddingVertical: 11,
                    borderTopWidth: 1,
                    borderTopColor: '#F3F4F6',
                    backgroundColor: theme.colors.card,
                  }}
                >
                  <View
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#edf8f0',
                      marginRight: 10,
                    }}
                  >
                    <Text style={{ color: '#267245', fontSize: 20, fontWeight: '600' }}>{item.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.colors.text, fontWeight: '500', fontSize: 16 }}>{item.title}</Text>
                    <Text style={{ color: '#6B7280', fontSize: 13 }}>{item.subtitle}</Text>
                  </View>
                  <Text style={{ color: '#9CA3AF', fontSize: 18, fontWeight: '500' }}>›</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable onPress={() => setSectionMenuMeal(null)} style={modalCancelButton}>
              <Text style={modalCancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <EntryActionsMenu
        visible={exerciseEntryMenu != null}
        onClose={() => setExerciseEntryMenu(null)}
        actions={[
          {
            label: 'Edit entry',
            icon: 'edit-3',
            onPress: () => {
              if (exerciseEntryMenu) openExerciseEdit(exerciseEntryMenu)
            },
          },
          {
            label: 'Delete entry',
            icon: 'trash-2',
            destructive: true,
            onPress: () => {
              if (exerciseEntryMenu) confirmExerciseDelete(exerciseEntryMenu)
            },
          },
        ]}
      />

      <Modal
        transparent
        visible={waterEntryMenu != null}
        animationType="fade"
        onRequestClose={() => setWaterEntryMenu(null)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(6, 17, 14, 0.18)', justifyContent: 'flex-end', padding: 12, paddingBottom: 84 }}>
          <Pressable onPress={() => setWaterEntryMenu(null)} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
          <View style={entryActionsSheetCard}>
            <Pressable
              onPress={() => {
                if (!waterEntryMenu) return
                const entry = waterEntryMenu
                setWaterEntryMenu(null)
                openWaterEdit(entry)
              }}
              style={entryActionRow}
            >
              <MaterialCommunityIcons name="pencil-outline" size={28} color="#10B981" />
              <Text style={entryActionText}>Edit Entry</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                if (!waterEntryMenu) return
                const entry = waterEntryMenu
                setWaterEntryMenu(null)
                void deleteWaterEntry(entry)
              }}
              style={[entryActionRow, entryActionRowDivider]}
            >
              <MaterialCommunityIcons name="trash-can-outline" size={28} color="#DC2626" />
              <Text style={[entryActionText, { color: '#DC2626' }]}>Delete</Text>
            </Pressable>
            <Pressable onPress={() => setWaterEntryMenu(null)} style={[entryActionRow, entryActionRowDivider, { backgroundColor: theme.colors.card, justifyContent: 'center' }]}>
              <Text style={[entryActionText, { flex: 0, textAlign: 'center' }]}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={entryMenu != null}
        animationType="fade"
        onRequestClose={() => {
          setEntryMenu(null)
          closeEntrySwipeMenus()
        }}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(6, 17, 14, 0.18)', justifyContent: 'flex-end', padding: 12, paddingBottom: 84 }}>
          <Pressable
            onPress={() => {
              setEntryMenu(null)
              closeEntrySwipeMenus()
            }}
            style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
          />
          <View style={entryActionsSheetCard}>
            <Pressable
              onPress={() => {
                if (!entryMenu) return
                void duplicateEntry(entryMenu, selectedDate)
                setEntryMenu(null)
                closeEntrySwipeMenus()
              }}
              style={entryActionRow}
            >
              <MaterialCommunityIcons name="content-copy" size={28} color="#10B981" />
              <Text style={entryActionText}>Duplicate Meal</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                if (!entryMenu) return
                void duplicateEntry(entryMenu, formatLocalDate())
                setEntryMenu(null)
                closeEntrySwipeMenus()
              }}
              style={[entryActionRow, entryActionRowDivider]}
            >
              <MaterialCommunityIcons name="calendar-plus" size={28} color="#10B981" />
              <Text style={entryActionText}>Copy to Today</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                if (!entryMenu) return
                void copyEntryFor7Days(entryMenu)
              }}
              style={[entryActionRow, entryActionRowDivider]}
            >
              <MaterialCommunityIcons name="calendar-arrow-right" size={28} color="#10B981" />
              <Text style={entryActionText}>Copy for 7 days</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                if (!entryMenu) return
                setMoveEntryTarget(entryMenu)
                setMoveEntryMeal(String(entryMenu.meal || entryMenu.category || 'uncategorized'))
                setEntryMenu(null)
              }}
              style={[entryActionRow, entryActionRowDivider]}
            >
              <MaterialCommunityIcons name="arrow-left-right" size={28} color="#10B981" />
              <Text style={entryActionText}>Move entry</Text>
            </Pressable>
            <Pressable onPress={() => entryMenu && openMealEntryEditor(entryMenu)} style={[entryActionRow, entryActionRowDivider]}>
              <MaterialCommunityIcons name="pencil-outline" size={28} color="#10B981" />
              <Text style={entryActionText}>Edit Entry</Text>
            </Pressable>
            <Pressable onPress={() => entryMenu && void handleEntryDelete(entryMenu)} style={[entryActionRow, entryActionRowDivider]}>
              <MaterialCommunityIcons name="trash-can-outline" size={28} color="#DC2626" />
              <Text style={[entryActionText, { color: '#DC2626' }]}>Delete</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setEntryMenu(null)
                closeEntrySwipeMenus()
              }}
              style={[entryActionRow, entryActionRowDivider, { backgroundColor: theme.colors.card, justifyContent: 'center' }]}
            >
              <Text style={[entryActionText, { flex: 0, textAlign: 'center' }]}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={moveEntryTarget != null}
        animationType="fade"
        onRequestClose={() => setMoveEntryTarget(null)}
      >
        <View style={modalBackdrop}>
          <View style={modalCard}>
            <Text style={modalTitle}>Move entry</Text>
            <Text style={{ color: '#6B7280', marginTop: 4 }}>Pick a meal section.</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 12 }}>
              {MEALS.map((meal) => (
                <Pressable key={meal.key} onPress={() => setMoveEntryMeal(meal.key)} style={[chip, moveEntryMeal === meal.key && chipActive]}>
                  <Text style={[chipText, moveEntryMeal === meal.key && chipTextActive]}>{meal.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={{ marginTop: 12, flexDirection: 'row', gap: 8 }}>
              <Pressable onPress={() => void moveEntryToMeal()} style={primaryButton}>
                <Text style={primaryButtonText}>Move</Text>
              </Pressable>
              <Pressable onPress={() => setMoveEntryTarget(null)} style={secondaryButton}>
                <Text style={secondaryButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={editModalOpen} animationType="fade" onRequestClose={() => setEditModalOpen(false)}>
        <View style={modalBackdrop}>
          <View style={[modalCard, { maxHeight: '90%' }]}>
            <Text style={modalTitle}>Edit food entry</Text>
            <ScrollView keyboardShouldPersistTaps="handled" style={{ flexShrink: 1 }}>
            <TextInput value={editName} onChangeText={setEditName} placeholder="Name" placeholderTextColor="#8AA39D" style={inputStyle} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 8 }}>
              {MEALS.map((meal) => (
                <Pressable
                  key={meal.key}
                  accessibilityRole="button"
                  accessibilityLabel={`Move edit entry to ${meal.label}`}
                  accessibilityState={{ selected: editMeal === meal.key }}
                  onPress={() => setEditMeal(meal.key)}
                  style={[chip, editMeal === meal.key && chipActive]}
                >
                  <Text style={[chipText, editMeal === meal.key && chipTextActive]}>{meal.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={{ marginTop: 10, gap: 8 }}>
              <LabeledNumberInput label="Calories" value={editCalories} onChange={setEditCalories} />
              <LabeledNumberInput label="Protein (g)" value={editProtein} onChange={setEditProtein} />
              <LabeledNumberInput label="Carbs (g)" value={editCarbs} onChange={setEditCarbs} />
              <LabeledNumberInput label="Fat (g)" value={editFat} onChange={setEditFat} />
              <LabeledNumberInput label="Fiber (g)" value={editFiber} onChange={setEditFiber} />
              <LabeledNumberInput label="Sugar (g)" value={editSugar} onChange={setEditSugar} />
            </View>
            <View style={{ marginTop: 12 }}>
              <NutrientCards diary cornerRadius={16} energyUnit={energyUnit} values={{ calories: nullableNumber(editCalories), protein: nullableNumber(editProtein), carbs: nullableNumber(editCarbs), fat: nullableNumber(editFat), fiber: nullableNumber(editFiber), sugar: nullableNumber(editSugar) }} />
            </View>
            </ScrollView>
            <View style={{ marginTop: 12, flexDirection: 'row', gap: 8 }}>
              <Pressable accessibilityRole="button" accessibilityLabel="Save food entry" onPress={() => void saveEditedEntry()} style={primaryButton}>
                <Text style={primaryButtonText}>Save</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Cancel food entry edit" onPress={() => setEditModalOpen(false)} style={secondaryButton}>
                <Text style={secondaryButtonText}>Cancel</Text>
              </Pressable>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Delete food entry"
              onPress={confirmEditEntryDelete}
              style={[
                secondaryButton,
                { flex: 0, minHeight: 44, marginTop: 8, borderColor: '#FCA5A5', backgroundColor: '#FEF2F2' },
              ]}
            >
              <Text style={[secondaryButtonText, { color: '#DC2626' }]}>Delete</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {favoritesOpen ? (
        <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 40, backgroundColor: theme.colors.card }}>
          <View style={{ flex: 1, backgroundColor: theme.colors.card }}>
            <View style={{ paddingHorizontal: 18, paddingTop: Math.max(insets.top + 10, 28), paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#E5E7EB', flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={[modalTitle, { fontSize: 18 }]}>Add from favorites</Text>
                <Text style={{ color: '#6B7280', marginTop: 4 }}>
                  {favoritesUsageMode === 'editor'
                    ? 'Add saved ingredients into this meal'
                    : `Reuse a saved meal in ${mealLabel(favoritesTargetMeal)}`}
                </Text>
              </View>
              <VoiceAssistantIconButton size={38} iconSize={19} style={{ marginLeft: 10 }} onPress={openVoiceFromFoodOverlay} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close favorites"
                onPress={closeFavoritesFlow}
                style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}
              >
                <MaterialCommunityIcons name="close" size={22} color="#4B5563" />
              </Pressable>
            </View>

            <View style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: '#D1D5DB',
                  backgroundColor: theme.colors.card,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              >
                <MaterialCommunityIcons name="magnify" size={20} color="#9CA3AF" />
                <TextInput
                  value={favoritesSearch}
                  onChangeText={setFavoritesSearch}
                  placeholder="Search all foods..."
                  placeholderTextColor="#8AA39D"
                  style={{ flex: 1, marginLeft: 8, color: theme.colors.text, fontSize: 16, fontWeight: '500' }}
                />
                {favoritesSearch ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Clear favorites search"
                    onPress={() => setFavoritesSearch('')}
                  >
                    <MaterialCommunityIcons name="close" size={18} color="#6B7280" />
                  </Pressable>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open barcode scanner"
                  onPress={openBarcodeFromFavoritesSearch}
                  style={{ marginLeft: 10 }}
                >
                  <MaterialCommunityIcons name="barcode-scan" size={20} color="#4B5563" />
                </Pressable>
              </View>

              <View style={{ marginTop: 10, flexDirection: 'row', gap: 8 }}>
                {(['all', 'favorites', 'custom'] as const).map((tab) => (
                  <Pressable
                    key={tab}
                    onPress={() => setFavoritesTab(tab)}
                    style={{
                      flex: 1,
                      borderWidth: 1,
                      borderColor: '#D1D5DB',
                      backgroundColor: favoritesTab === tab ? '#E5E7EB' : '#FFFFFF',
                      paddingVertical: 10,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: theme.colors.text, fontWeight: '500' }}>
                      {tab === 'all' ? 'All' : tab === 'favorites' ? 'Favorites' : 'Custom'}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingVertical: 18, paddingBottom: 32 }}>
              {favoritesLibraryLoading && favoritesTab === 'all' && favoritesForList.length === 0 ? (
                <View style={{ paddingVertical: 28, alignItems: 'center' }}>
                  <ActivityIndicator color={'#267245'} />
                  <Text style={{ color: '#6B7280', marginTop: 8 }}>Loading favorites...</Text>
                </View>
              ) : favoritesForList.length === 0 ? (
                <View style={{ marginHorizontal: 16, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 14, paddingHorizontal: 18, paddingVertical: 28 }}>
                  <Text style={{ color: '#6B7280', textAlign: 'center' }}>
                    {favoritesTab === 'all'
                      ? 'No meals yet. Add some entries to see them here.'
                      : favoritesTab === 'favorites'
                      ? 'Save a meal using "Add to Favorites" to see it here.'
                      : 'Create custom meals and they will appear here.'}
                  </Text>
                </View>
              ) : (
                <View style={{ marginHorizontal: 16, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 14, overflow: 'hidden', backgroundColor: theme.colors.card }}>
                  {favoritesForList.map((item, index) => {
                    const lastUsedText =
                      item.lastUsedAtMs > 0
                        ? `Last used ${new Date(item.lastUsedAtMs).toLocaleString(undefined, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })}`
                        : ''
                    const canDelete = Boolean(item.favorite)
                    const canEdit = Boolean(item.favorite)
                    const canSave = favoritesTab === 'all' && !item.isSaved && Boolean(item.entry)
                    const showStar = favoritesTab === 'all'
                    const displayedSourceTag = favoritesTab === 'favorites' || favoritesTab === 'custom' ? 'Favorite' : item.sourceTag
                    return (
                      <View
                        key={item.id}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'stretch',
                          borderTopWidth: index === 0 ? 0 : 1,
                          borderTopColor: '#E5E7EB',
                          backgroundColor: theme.colors.card,
                        }}
                      >
                        <Pressable
                          onPress={() => {
                            if (favoritesUsageMode === 'editor') {
                              addFavoriteListItemToFavoriteEditor(item)
                              return
                            }
                            setFavoriteActionItem(item)
                          }}
                          style={{ flex: 1, paddingHorizontal: 16, paddingVertical: 14 }}
                        >
                          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                            <View style={{ flex: 1 }}>
                              <Text style={{ color: theme.colors.text, fontSize: 14, fontWeight: '500', lineHeight: 20 }}>
                                {item.label}
                              </Text>
                              <Text style={{ color: '#4B5563', fontSize: 12, marginTop: 2 }}>
                                {item.serving || '1 serving'}
                              </Text>
                              {lastUsedText ? (
                                <Text style={{ color: '#6B7280', fontSize: 11, marginTop: 3 }}>
                                  {lastUsedText}
                                </Text>
                              ) : null}
                            </View>
                            <View style={{ alignItems: 'flex-end' }}>
                              <Text style={{ color: theme.colors.text, fontSize: 14, fontWeight: '500' }}>
                                {Math.round(item.calories)} kcal
                              </Text>
                              <Text style={{ color: '#6B7280', fontSize: 12, marginTop: 3 }}>{displayedSourceTag}</Text>
                            </View>
                          </View>
                        </Pressable>

                        {favoritesUsageMode === 'diary' ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Add ${item.label} to diary`}
                            onPress={() => void addFavoriteToDiary(item)}
                            style={{ width: 52, alignItems: 'center', justifyContent: 'center' }}
                          >
                            <Text style={{ color: '#3E9B44', fontSize: 14, fontWeight: '500' }}>Add</Text>
                          </Pressable>
                        ) : null}

                        {showStar && favoritesUsageMode === 'diary' ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={item.isSaved ? `${item.label} already saved to favorites` : `Save ${item.label} to favorites`}
                            disabled={!canSave}
                            onPress={() => void saveListItemToFavorites(item)}
                            style={{ width: 50, alignItems: 'center', justifyContent: 'center', opacity: canSave || item.isSaved ? 1 : 0.4 }}
                          >
                            <MaterialCommunityIcons
                              name={item.isSaved ? 'star' : 'star-outline'}
                              size={22}
                              color="#10B981"
                            />
                          </Pressable>
                        ) : null}

                        {canDelete && favoritesUsageMode === 'diary' ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Remove ${item.label} from favorites`}
                            onPress={() => void deleteFavorite(item.favorite!)}
                            style={{ width: 50, alignItems: 'center', justifyContent: 'center' }}
                          >
                            <MaterialCommunityIcons name="trash-can-outline" size={21} color="#DC2626" />
                          </Pressable>
                        ) : null}

                        {canEdit && favoritesUsageMode === 'diary' ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Edit ${item.label}`}
                            onPress={() => openFavoriteEditor(item)}
                            style={{ width: 50, alignItems: 'center', justifyContent: 'center' }}
                          >
                            <MaterialCommunityIcons name="pencil-outline" size={21} color="#4B5563" />
                          </Pressable>
                        ) : null}
                      </View>
                    )
                  })}
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      ) : null}

      <Modal transparent visible={favoriteActionItem != null} animationType="fade" onRequestClose={() => setFavoriteActionItem(null)}>
        <View style={modalBackdrop}>
          <View style={[modalCard, { borderRadius: 20, padding: 18 }]}>
            <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '500' }}>{favoriteActionItem?.label}</Text>
            <Text style={{ color: '#6B7280', marginTop: 4 }}>What would you like to do?</Text>

            <View style={{ marginTop: 14, gap: 10 }}>
              <Pressable onPress={() => favoriteActionItem && void addFavoriteToDiary(favoriteActionItem)} style={favoriteActionPrimaryButton}>
                <Text style={favoriteActionPrimaryText}>Add to diary</Text>
              </Pressable>
              <Pressable onPress={() => favoriteActionItem && openFavoritePreview(favoriteActionItem)} style={favoriteActionSecondaryButton}>
                <Text style={favoriteActionSecondaryText}>Preview</Text>
              </Pressable>
              <Pressable onPress={() => favoriteActionItem && openFavoriteAdjust(favoriteActionItem)} style={favoriteActionSecondaryButton}>
                <Text style={favoriteActionSecondaryText}>Change portion</Text>
              </Pressable>
              {favoriteActionItem && buildFavoriteAdjustItems(favoriteActionItem).length > 1 ? (
                <Pressable onPress={() => void shareFavoriteItem(favoriteActionItem)} style={favoriteActionPrimaryButton}>
                  <Text style={favoriteActionPrimaryText}>Share meal</Text>
                </Pressable>
              ) : null}
              <Pressable onPress={() => setFavoriteActionItem(null)} style={favoriteActionSecondaryButton}>
                <Text style={favoriteActionSecondaryText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={favoritePreviewItem != null} animationType="slide" onRequestClose={() => setFavoritePreviewItem(null)}>
        <View style={{ flex: 1, backgroundColor: theme.colors.card }}>
          <View
            style={{
              paddingHorizontal: 16,
              paddingTop: Math.max(insets.top + 8, 18),
              paddingBottom: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#E5E7EB',
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Pressable onPress={() => { if (favoritePreviewItem) { setFavoritePreviewItem(null); setFavoriteActionItem(favoritePreviewItem) } }}>
              <Text style={{ color: theme.colors.muted, fontWeight: '500' }}>Back</Text>
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ color: theme.colors.text, fontWeight: '500' }}>Preview</Text>
              <Text style={{ color: '#6B7280', fontSize: 12 }}>{favoritePreviewItem?.serving || '1 serving'}</Text>
            </View>
            <Pressable onPress={() => setFavoritePreviewItem(null)} style={{ paddingHorizontal: 10, paddingVertical: 8 }}>
              <Text style={{ color: theme.colors.muted, fontWeight: '500' }}>Cancel</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'flex-end' }}>
              {favoritePreviewItem && favoritePreviewItems.length > 1 ? (
                <Pressable onPress={() => void shareFavoriteItem(favoritePreviewItem, favoritePreviewItems)} style={[miniPrimaryButton, { paddingHorizontal: 14, paddingVertical: 10 }]}>
                  <Text style={miniPrimaryText}>Share meal</Text>
                </Pressable>
              ) : null}
              <Pressable onPress={() => favoritePreviewItem && openFavoriteAdjust(favoritePreviewItem)} style={[miniSecondaryButton, { paddingHorizontal: 14, paddingVertical: 10 }]}>
                <Text style={miniSecondaryText}>Change portion</Text>
              </Pressable>
              <Pressable onPress={() => favoritePreviewItem && void addFavoriteToDiary(favoritePreviewItem)} style={[miniPrimaryButton, { paddingHorizontal: 18, paddingVertical: 10, backgroundColor: '#111827' }]}>
                <Text style={miniPrimaryText}>Add</Text>
              </Pressable>
            </View>

            <Text style={{ color: theme.colors.text, fontSize: 22, fontWeight: '600', marginTop: 18 }}>
              {favoritePreviewItem?.label}
            </Text>
            <Text style={{ color: '#6B7280', marginTop: 4 }}>This is a preview. It does not add the meal yet.</Text>

            {renderFavoriteNutrientCards(favoritePreviewTotals)}

            <View style={{ marginTop: 24 }}>
              <Text style={{ color: theme.colors.text, fontWeight: '500' }}>Daily totals after adding</Text>
              <Text style={{ color: '#6B7280', fontSize: 12, marginTop: 4 }}>This shows what your full day would look like if you added this.</Text>
              {renderFavoriteDailyTotals(favoritePreviewTotals)}
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={importRecipeOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => { if (!importRecipeLoading) setImportRecipeOpen(false) }}
      >
        <View style={{ flex: 1, backgroundColor: theme.colors.card }}>
          <View
            style={{
              paddingHorizontal: 16,
              paddingTop: Math.max(insets.top + 8, 18),
              paddingBottom: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#E5E7EB',
              backgroundColor: theme.colors.card,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Pressable
                onPress={() => { if (!importRecipeLoading) setImportRecipeOpen(false) }}
                accessibilityRole="button"
                accessibilityLabel="Back"
                style={{ width: 44, minHeight: 44, alignItems: 'flex-start', justifyContent: 'center' }}
              >
                <MaterialCommunityIcons name="arrow-left" size={24} color="#111827" />
              </Pressable>
              <Text style={{ color: theme.colors.text, fontSize: 18, fontWeight: '600', flex: 1 }}>{importRecipe?.manual ? 'Create Recipe' : 'Import Recipe'}</Text>
            </View>
          </View>

          <ScrollView style={{ backgroundColor: '#f3f5f6' }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingTop: 16, paddingBottom: 48, gap: 14 }}>
            {!importRecipe && <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable
                onPress={() => {
                  setImportRecipeMode('url')
                  setImportRecipeError('')
                }}
                disabled={importRecipeLoading} style={[recipeImportModeChip, { flex: 1, minHeight: 46, justifyContent: 'center', alignItems: 'center' }, importRecipeMode === 'url' && recipeImportModeChipActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: importRecipeMode === 'url' }}
                accessibilityLabel="Import by URL"
              >
                <Text style={[recipeImportModeChipText, importRecipeMode === 'url' && recipeImportModeChipTextActive]}>
                  Recipe link
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setImportRecipeMode('photo')
                  setImportRecipeError('')
                }}
                disabled={importRecipeLoading} style={[recipeImportModeChip, { flex: 1, minHeight: 46, justifyContent: 'center', alignItems: 'center' }, importRecipeMode === 'photo' && recipeImportModeChipActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: importRecipeMode === 'photo' }}
                accessibilityLabel="Import by photo"
              >
                <Text style={[recipeImportModeChipText, importRecipeMode === 'photo' && recipeImportModeChipTextActive]}>
                  Photos
                </Text>
              </Pressable>
            </View>}
            {!importRecipe ? (
              <View style={{ borderRadius: 14, padding: 18, backgroundColor: theme.colors.card }}>
                {importRecipeMode === 'url' ? (
                  <>
                    <Text style={{ color: theme.colors.text, fontSize: 14, fontWeight: '500' }}>Recipe link</Text>
                    <TextInput
                      accessibilityLabel="Recipe link" value={importRecipeUrl}
                      onChangeText={(text) => {
                        setImportRecipeUrl(text)
                        setImportRecipeError('')
                      }}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                      placeholder="Paste a recipe URL"
                      placeholderTextColor="#9CA3AF"
                      style={[inputStyle, { marginTop: 10 }]}
                    />
                    <Pressable
                      onPress={() => void doImportRecipeFromUrl()}
                      disabled={importRecipeLoading}
                      style={[recipeImportPrimaryButton, { marginTop: 8 }, importRecipeLoading && { opacity: 0.7 }]}
                      accessibilityRole="button"
                      accessibilityLabel="Import recipe URL"
                    >
                      <Text style={recipeImportPrimaryButtonText}>{importRecipeLoading ? 'Importing...' : 'Import'}</Text>
                    </Pressable>
                    <Text style={{ color: '#6B7280', fontSize: 14, marginTop: 10 }}>
                      {RECIPE_IMPORT_URL_CREDITS} credits per link
                    </Text>
                    <Text style={{ color: '#6B7280', fontSize: 14, marginTop: 4 }}>
                      If a link won’t open, try a photo.
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={{ color: theme.colors.text, fontSize: 14, fontWeight: '500' }}>Recipe photos</Text>
                    <Text style={{ color: '#6B7280', fontSize: 14, marginTop: 8 }}>
                      {RECIPE_IMPORT_PHOTO_CREDITS} credits per import
                    </Text>
                    <Text style={{ color: '#6B7280', fontSize: 14, marginTop: 4 }}>
                      You can add multiple photos (useful if the recipe is on 2 pages).
                    </Text>
                    <View style={{ marginTop: 12, flexDirection: importRecipeWide ? 'row' : 'column', gap: 8 }}>
                      <Pressable
                        onPress={() => void chooseImportRecipePhotos('camera')}
                        style={[recipeImportSecondaryButton, importRecipeWide && { flex: 1 }]}
                        accessibilityRole="button"
                        accessibilityLabel="Take recipe photo"
                      >
                        <Text style={recipeImportSecondaryButtonText}>Take photo</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => void chooseImportRecipePhotos('library')}
                        style={[recipeImportSecondaryButton, importRecipeWide && { flex: 1 }]}
                        accessibilityRole="button"
                        accessibilityLabel="Choose recipe photo from library"
                      >
                        <Text style={recipeImportSecondaryButtonText}>Choose from library</Text>
                      </Pressable>
                    </View>
                    {importRecipePhotoAssets.length > 0 ? (
                      <View style={{ marginTop: 12 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                          <Text style={{ color: '#6B7280', fontSize: 14 }}>
                            {importRecipePhotoAssets.length} photo{importRecipePhotoAssets.length === 1 ? '' : 's'} selected
                          </Text>
                          <Pressable onPress={() => setImportRecipePhotoAssets([])} accessibilityRole="button" accessibilityLabel="Clear recipe photos">
                            <Text style={{ color: '#6B7280', fontSize: 14, fontWeight: '500', textDecorationLine: 'underline' }}>Clear</Text>
                          </Pressable>
                        </View>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                          {importRecipePhotoAssets.map((asset) => (
                            <Image
                              key={asset.uri}
                              source={{ uri: asset.uri }}
                              style={{ width: 76, height: 76, borderRadius: 10, backgroundColor: theme.colors.bg }}
                            />
                          ))}
                        </View>
                      </View>
                    ) : null}
                    <Pressable
                      onPress={() => void doImportRecipeFromPhoto()}
                      disabled={importRecipeLoading}
                      style={[recipeImportPrimaryButton, { marginTop: 12 }, importRecipeLoading && { opacity: 0.7 }]}
                      accessibilityRole="button"
                      accessibilityLabel="Import recipe from photo"
                    >
                      <Text style={recipeImportPrimaryButtonText}>{importRecipeLoading ? 'Importing...' : 'Import from photo'}</Text>
                    </Pressable>
                  </>
                )}

                {importRecipeError ? (
                  <Text style={{ color: '#DC2626', fontSize: 13, fontWeight: '600', marginTop: 12 }}>{importRecipeError}</Text>
                ) : null}
              </View>
            ) : (
              <>
                <View style={{ borderRadius: 14, padding: 18, backgroundColor: theme.colors.card }}>
                  <Text style={{ color: theme.colors.text, fontSize: 14, fontWeight: '500' }}>{importRecipe.manual ? 'Your recipe' : 'Review recipe'}</Text>
                  <Text style={{ color: theme.colors.muted, fontSize: 14, marginTop: 8 }}>Use one measured food per line, like 100 g oats or 200 ml milk. Leave out optional extras.</Text>
                  {importRecipeError ? <Text style={{ color: '#DC2626', fontSize: 13, marginTop: 10 }}>{importRecipeError}</Text> : null}
                  <Text style={{ color: theme.colors.muted, fontSize: 13, fontWeight: '600', marginTop: 12 }}>Title</Text>
                  <TextInput
                    accessibilityLabel="Recipe title" value={importRecipeTitle}
                    onChangeText={setImportRecipeTitle}
                    placeholder="Recipe title"
                    placeholderTextColor="#9CA3AF"
                    style={[inputStyle, { marginTop: 6 }]}
                  />
                  <Text style={{ color: theme.colors.muted, fontSize: 13, fontWeight: '600', marginTop: 12 }}>Servings (optional)</Text>
                  <TextInput
                    accessibilityLabel="Servings" value={importRecipeServings}
                    onChangeText={value => { setImportRecipeError(''); setImportRecipeServings(value) }}
                    placeholder="Example: 4"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    style={[inputStyle, { marginTop: 6 }]}
                  />
                  <Text style={{ color: theme.colors.muted, fontSize: 13, fontWeight: '600', marginTop: 12 }}>
                    Ingredients (one per line)
                  </Text>
                  <TextInput
                    accessibilityLabel="Ingredients" value={importRecipeIngredientsText}
                    onChangeText={value => { setImportRecipeError(''); setImportRecipeIngredientsText(value) }}
                    multiline
                    textAlignVertical="top"
                    style={[inputStyle, { marginTop: 6, minHeight: 112 }]}
                  />
                  <Text style={{ color: theme.colors.muted, fontSize: 13, fontWeight: '600', marginTop: 12 }}>
                    Instructions (one step per line)
                  </Text>
                  <TextInput
                    accessibilityLabel="Instructions" value={importRecipeStepsText}
                    onChangeText={value => { setImportRecipeError(''); setImportRecipeStepsText(value) }}
                    multiline
                    textAlignVertical="top"
                    style={[inputStyle, { marginTop: 6, minHeight: 112 }]}
                  />
                </View>

                <Pressable
                  onPress={() => void continueImportedRecipeToBuilder()}
                  disabled={importRecipeLoading}
                  style={recipeImportPrimaryButton}
                  accessibilityRole="button"
                  accessibilityLabel="Review meal"
                >
                  <Text style={primaryButtonText}>{importRecipeLoading ? 'Checking ingredients…' : 'Review meal'}</Text>
                </Pressable>
                <Text style={{ color: '#6B7280', fontSize: 14 }}>
                  Check the portions and choose whether to save a copy in Favorites.
                </Text>
                <Pressable
                  onPress={() => {
                    if (importRecipe.manual) { setImportRecipeOpen(false); return }
                    setImportRecipe(null)
                    setImportRecipeError('')
                  }}
                  style={[secondaryButton, { flex: 0, minHeight: 44 }]}
                  accessibilityRole="button"
                  accessibilityLabel={importRecipe.manual ? 'Cancel' : 'Start recipe import over'}
                >
                  <Text style={secondaryButtonText}>{importRecipe.manual ? 'Cancel' : 'Start over'}</Text>
                </Pressable>
              </>
            )}
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={favoriteEditItem != null || mealBuilderOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => {
          if (editorPending.current) return
          setMealBuilderOpen(false)
          setFavoriteEditServingPickerItemId(null)
          setFavoriteEditItem(null)
        }}
      >
        <View style={{ flex: 1, backgroundColor: theme.colors.card }}>
          <View
            style={{
              paddingHorizontal: 16,
              paddingTop: Math.max(insets.top + 8, 18),
              paddingBottom: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#E5E7EB',
              backgroundColor: theme.colors.card,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
              <Pressable
                onPress={() => {
                  if (editorPending.current) return
                  setMealBuilderOpen(false)
                  setFavoriteEditItem(null)
                  setFavoriteEditItems([])
                  setFavoriteEditName('')
                  setFavoriteEditServingPickerItemId(null)
                  setFavoriteEditServingLoadingId(null)
                }}
                accessibilityRole="button" accessibilityLabel="Back"
                style={{ width: 44, minHeight: 44, paddingTop: 2 }}
              >
                <MaterialCommunityIcons name="arrow-left" size={24} color="#4B5563" />
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.colors.text, fontSize: 18, fontWeight: '600' }}>
                  {mealBuilderOpen && !favoriteEditItem
                    ? favoriteEditItems.length ? 'Review meal' : 'Build a meal'
                    : favoriteEditItem?.entry && favoriteEditItems.length === 1
                      ? 'Edit food entry'
                      : 'Edit meal'}
                </Text>
                <View style={{ marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ borderRadius: 999, backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 4 }}>
                    <Text style={{ color: '#047857', fontSize: 13, fontWeight: '600' }}>{mealLabel(favoritesTargetMeal)}</Text>
                  </View>
                  <Text style={{ color: '#9CA3AF', fontSize: 12 }}>•</Text>
                  <Text style={{ color: '#6B7280', fontSize: 13 }}>{selectedDate}</Text>
                </View>
              </View>
              <View style={{ width: 36 }} />
            </View>
          </View>

          <ScrollView ref={favoriteEditScrollRef} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}>
              {mealBuilderOpen && !favoriteEditItem && !mealRecipe && mealPhoto && mealPhoto.owner === session?.user.id && mealPhoto.day === selectedDate && (
                <MealPhotoSwitch choice={mealPhoto} disabled={savingEditor || favoriteEditPhotoLoading}
                  onChange={keep => setMealPhoto(current => current === mealPhoto ? { ...current, keep } : current)} />
              )}
              {!mealBuilderOpen && favoriteEditItem?.entry && !favoriteEditItem.favorite && session?.token && (
                <SavedMealPhoto key={session.user.id + ':' + favoriteEditItem.entry.id}
                  url={favoriteEditItem.entry.raw?.imageUrl} entryId={favoriteEditItem.entry.id}
                  owner={session.user.id} token={session.token} />
              )}
              {photoNotice ? (
                <View style={{ backgroundColor: '#edf8f0', padding: 14, borderRadius: 12 }}>
                  <Text accessibilityLiveRegion="polite" style={{ color: theme.colors.text, lineHeight: 21 }}>{photoNotice}</Text>
                </View>
              ) : null}
              {mealRecipe && (
                <View style={{ backgroundColor: '#edf8f0', padding: 16, borderRadius: 12, gap: 8 }}>
                  <Text style={modalTitle}>{mealRecipe.title}</Text>
                  <Text style={{ color: theme.colors.muted }}>Makes {mealRecipe.servings || 1} {(mealRecipe.servings || 1) === 1 ? 'serving' : 'servings'}</Text>
                  {mealRecipe.steps?.map((step, index) => <Text key={index} style={{ color: theme.colors.text, lineHeight: 22 }}>{index + 1}. {step}</Text>)}
                  {mealBuilderOpen && !mealRecipe.recommendationId && (
                    <Text style={{ color: '#385747', lineHeight: 20 }}>Check each matched food, its amount and the serving count. Include any oil and toppings you used.</Text>
                  )}
                  {mealRecipe.reason ? <Text style={{ color: theme.colors.muted }}>{mealRecipe.reason}</Text> : null}
                  {mealBuilderOpen && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Text style={{ flex: 1, color: theme.colors.text }}>Save to Favorites</Text>
                    <Switch accessibilityLabel="Save to Favorites" value={saveRecipeCopy} onValueChange={setSaveRecipeCopy} />
                  </View>}
                </View>
              )}
            <View style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 18, padding: 16, backgroundColor: theme.colors.card }}>
              <Text style={{ color: theme.colors.text, fontSize: 14, fontWeight: '600' }}>Meal name</Text>
              <Text style={{ color: '#6B7280', fontSize: 12, lineHeight: 18, marginTop: 4 }}>We suggest a name from your foods. You can change it below.</Text>
              <TextInput
                value={favoriteEditName}
                multiline
                submitBehavior="blurAndSubmit"
                onChangeText={setFavoriteEditName}
                placeholder="Meal name"
                placeholderTextColor="#9CA3AF"
                style={{
                  marginTop: 10,
                  borderWidth: 1,
                  borderColor: '#D1D5DB',
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  color: theme.colors.text,
                  fontSize: 16,
                  fontWeight: '500',
                }}
              />
              <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '500', marginTop: 14, marginBottom: 8 }}>
                Meal
              </Text>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                {MEALS.filter((meal) => meal.key !== 'uncategorized').map((meal) => {
                  const selected = favoritesTargetMeal === meal.key
                  return (
                    <Pressable
                      key={meal.key}
                      onPress={() => setFavoritesTargetMeal(meal.key)}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      accessibilityLabel={`Use ${meal.label}`}
                      style={{
                        borderWidth: 1,
                        borderColor: selected ? '#10B981' : '#D1D5DB',
                        backgroundColor: selected ? '#ECFDF5' : '#FFFFFF',
                        borderRadius: 2,
                        flex: 1,
                        minWidth: 0,
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: 44,
                        paddingHorizontal: 2,
                        paddingVertical: 9,
                      }}
                    >
                      <Text style={{ color: selected ? '#047857' : '#374151', fontWeight: '500', fontSize: 12, textAlign: 'center' }}>
                        {meal.label}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>
              <Pressable onPress={() => setFavoritesTargetMeal('uncategorized')} accessibilityRole="button" accessibilityState={{ selected: favoritesTargetMeal === 'uncategorized' }} style={{ marginTop: 8, minHeight: 36, alignSelf: 'flex-start', justifyContent: 'center' }}>
                <Text style={{ color: favoritesTargetMeal === 'uncategorized' ? '#047857' : '#6B7280', fontSize: 12, fontWeight: '500' }}>Other meal</Text>
              </Pressable>
              <View style={{ marginTop: 14 }}>
                <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '500', marginBottom: 7 }}>Time</Text>
                <Pressable
                  onPress={() => setFavoriteEditTimePickerOpen((current) => !current)}
                  accessibilityRole="button"
                  accessibilityLabel={`Change entry time, currently ${favoriteEditTime}`}
                  style={{
                    minHeight: 44,
                    borderWidth: 1,
                    borderColor: '#D1D5DB',
                    borderRadius: 12,
                    paddingHorizontal: 14,
                    justifyContent: 'center',
                    backgroundColor: theme.colors.card,
                  }}
                >
                  <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '500' }}>{favoriteEditTime}</Text>
                </Pressable>
                {favoriteEditTimePickerOpen ? (
                  <DateTimePicker
                    value={editorTimePickerDate(favoriteEditTime)}
                    mode="time"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, value) => {
                      if (Platform.OS !== 'ios') setFavoriteEditTimePickerOpen(false)
                      if (event.type === 'dismissed' || !value) return
                      setFavoriteEditTime(`${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`)
                    }}
                  />
                ) : null}
              </View>
              {favoriteEditItem && favoriteEditItems.length > 1 ? (
                <Pressable
                  onPress={() => void shareFavoriteItem(favoriteEditItem, favoriteEditItems)}
                  style={[miniPrimaryButton, { marginTop: 12, alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 10 }]}
                >
                  <Text style={miniPrimaryText}>Share meal</Text>
                </Pressable>
              ) : null}
            </View>

            <View onLayout={(event) => { favoriteEditSearchTopRef.current = event.nativeEvent.layout.y }} style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 18, padding: 16, backgroundColor: theme.colors.card }}>
              <Text style={{ color: theme.colors.text, fontSize: 14, fontWeight: '600' }}>Food search</Text>
              {favoriteEditReplaceItemId ? (
                <View accessibilityRole="alert" style={{ marginTop: 10, padding: 12, backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', borderRadius: 12 }}>
                  <Text style={{ color: '#065F46', fontSize: 13, fontWeight: '600' }}>Replacing {favoriteEditItems.find((item) => item.id === favoriteEditReplaceItemId)?.name || 'food'}</Text>
                  <Text style={{ color: '#047857', fontSize: 12, lineHeight: 18, marginTop: 4 }}>Choose a matching food from the search results. Your original food stays until you choose a replacement.</Text>
                  <Pressable onPress={() => setFavoriteEditReplaceItemId(null)} accessibilityRole="button" accessibilityLabel="Cancel food replacement" style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' }}>
                    <Text style={{ color: '#047857', fontSize: 12, fontWeight: '600' }}>Cancel replacement</Text>
                  </Pressable>
                </View>
              ) : null}
              <View style={{ marginTop: 12, position: 'relative' }}>
                <TextInput
                  value={favoriteEditSearchQuery}
                  onChangeText={(text) => {
                    resetEditorSearch()
                    setFavoriteEditSearchQuery(text)
                  }}
                  onSubmitEditing={() => void runFavoriteEditSearch()}
                  returnKeyType="search"
                  placeholder="e.g. chicken breast"
                  autoCorrect={false}
                  autoCapitalize="none"
                  placeholderTextColor="#9CA3AF"
                  style={[inputStyle, { paddingRight: 80 }]}
                />
                <Pressable
                  onPress={() => void runFavoriteEditSearch()}
                  accessibilityRole="button"
                  accessibilityLabel="Search foods"
                  hitSlop={{ top: 6, bottom: 6 }}
                  disabled={favoriteEditSearchLoading || !favoriteEditSearchQuery.trim()}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    marginTop: -16,
                    width: 64,
                    height: 32,
                    borderRadius: 2,
                    backgroundColor: '#047857',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: favoriteEditSearchLoading || !favoriteEditSearchQuery.trim() ? 0.6 : 1,
                  }}
                >
                  {favoriteEditSearchLoading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>Search</Text>
                  )}
                </Pressable>
              </View>

              <Pressable onPress={openFavoriteEditMissingReport} style={{ marginTop: 12, alignSelf: 'flex-start' }}>
                <Text style={{ color: '#047857', fontSize: 12, fontWeight: '600' }}>Missing item? Tell us</Text>
              </Pressable>

              <View style={{ marginTop: 12, flexDirection: 'row', gap: 8 }}>
                <Pressable
                  onPress={() => {
                    setFavoriteEditSearchKind('packaged')
                    if (favoriteEditSearchQuery.trim()) void runFavoriteEditSearch('packaged', favoriteEditSearchQuery)
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: favoriteEditSearchKind === 'packaged' }}
                  style={[foodChoiceButton, favoriteEditSearchKind === 'packaged' && foodChoiceActive]}
                >
                  <Text style={[foodChoiceText, favoriteEditSearchKind === 'packaged' && foodChoiceTextActive]}>Packaged & fast food</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setFavoriteEditSearchKind('single')
                    if (favoriteEditSearchQuery.trim()) void runFavoriteEditSearch('single', favoriteEditSearchQuery)
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: favoriteEditSearchKind === 'single' }}
                  style={[foodChoiceButton, favoriteEditSearchKind === 'single' && foodChoiceActive]}
                >
                  <Text style={[foodChoiceText, favoriteEditSearchKind === 'single' && foodChoiceTextActive]}>Single foods</Text>
                </Pressable>
              </View>

              <Text style={{ color: theme.colors.text, fontSize: 14, fontWeight: '600', marginTop: 16 }}>Add food</Text>
              <View style={{ marginTop: 8, flexDirection: 'row', gap: 6 }}>
                <Pressable
                  onPress={() =>
                    Alert.alert('Add by photo', 'Choose where to get the image from.', [
                      { text: 'Camera', onPress: () => void createFromImage('camera', favoritesTargetMeal, 'editor') },
                      { text: 'Photo Library', onPress: () => void createFromImage('library', favoritesTargetMeal, 'editor') },
                      { text: 'Cancel', style: 'cancel' },
                    ])
                  }
                  style={foodChoiceButton}
                >
                  <Text style={foodChoiceText}>{favoriteEditPhotoLoading ? 'Adding photo…' : 'Add by photo'}</Text>
                </Pressable>
                <Pressable
                  onPress={() => openBarcode(favoritesTargetMeal, 'editor')}
                  style={foodChoiceButton}
                >
                  <Text style={foodChoiceText}>Scan barcode</Text>
                </Pressable>
                <Pressable
                  onPress={() => openFavorites(favoritesTargetMeal, 'editor')}
                  style={foodChoiceButton}
                >
                  <Text style={foodChoiceText}>Favorites</Text>
                </Pressable>
              </View>

              <View style={{ marginTop: 14 }}>
                <Text style={{ fontSize: 12, color: '#6B7280', marginBottom: 6 }}>Credits remaining</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <View style={{ flex: 1, height: 8, borderRadius: 999, backgroundColor: '#E5E7EB', overflow: 'hidden' }}>
                    <View
                      style={{
                        width: `${Math.max(0, 100 - creditsPercentUsed)}%`,
                        height: '100%',
                        backgroundColor: '#267245',
                      }}
                    />
                  </View>
                  <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '500' }}>
                    {creditsRemaining !== null ? creditsRemaining.toLocaleString() : '—'}
                  </Text>
                </View>
              </View>

              {favoriteEditSearchError ? <Text style={{ color: '#DC2626', marginTop: 10 }}>{favoriteEditSearchError}</Text> : null}

              {(favoriteEditSearchLoading || favoriteEditSearchResults.length > 0) ? (
                <ScrollView style={{ marginTop: 12, maxHeight: 280 }}>
                  {favoriteEditSearchResults.map((item) => (
                    <View key={`${String(item.source || 'auto')}:${String(item.id)}`} style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 14, padding: 12, marginBottom: 8 }}>
                      <Text style={{ color: theme.colors.text, fontSize: 14, fontWeight: '500', lineHeight: 20 }}>{searchFoodDisplayName(item)}</Text>
                      <Text style={{ color: '#4B5563', fontSize: 12, marginTop: 3 }}>
                        {item.serving_size ? `Serving: ${item.serving_size} • ` : ''}
                        {Math.round(numberOrZero(item.calories ?? item.calories_kcal))} kcal
                      </Text>
                      <Text style={{ color: '#9CA3AF', fontSize: 11, marginTop: 3 }}>Source: {ingredientSourceLabel(item)}</Text>
                      <Pressable onPress={() => addSearchResultToFavoriteEditor(item)} style={[miniPrimaryButton, { marginTop: 8 }]}>
                        <Text style={miniPrimaryText}>{favoriteEditReplaceItemId ? 'Use this food' : 'Add food'}</Text>
                      </Pressable>
                    </View>
                  ))}
                </ScrollView>
              ) : null}
            </View>

            <View style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 18, padding: 16, backgroundColor: theme.colors.card }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Pressable
                  onPress={() => {
                    if (favoriteEditItems.length === 0) return
                    setFavoriteEditIngredientsExpanded((prev) => !prev)
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Show or hide your foods"
                  accessibilityState={{ expanded: favoriteEditIngredientsExpanded, disabled: favoriteEditItems.length === 0 }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
                >
                  <Text style={{ color: theme.colors.text, fontSize: 18, fontWeight: '600' }}>Your foods</Text>
                  {favoriteEditItems.length > 0 ? (
                    <Text style={{ color: '#9CA3AF', fontSize: 18 }}>{favoriteEditIngredientsExpanded ? '▾' : '▸'}</Text>
                  ) : null}
                </Pressable>
                <Text style={{ color: '#6B7280', fontSize: 12 }}>
                  {favoriteEditItems.length} item{favoriteEditItems.length === 1 ? '' : 's'}
                </Text>
              </View>

              <Text style={{ color: '#6B7280', fontSize: 12, lineHeight: 18, marginTop: 8 }}>Check each food and its full-meal amount. Choose Edit food to correct the amount or serving size.</Text>
              {favoriteEditItems.length === 0 ? (
                <Text style={{ color: '#6B7280', marginTop: 12 }}>Find a food above, or add one by photo, barcode or favorites.</Text>
              ) : !favoriteEditIngredientsExpanded ? (
                <Pressable
                  onPress={() => setFavoriteEditIngredientsExpanded(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Show foods and amounts"
                  style={{ marginTop: 12, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, backgroundColor: theme.colors.bg, paddingHorizontal: 12, paddingVertical: 10 }}
                >
                  <Text style={{ color: '#6B7280', fontSize: 12 }}>Show foods and amounts</Text>
                </Pressable>
              ) : (
                <View style={{ marginTop: 12, gap: 10 }}>
                  {favoriteEditItems.map((editItem) => {
                    const expanded = favoriteEditExpandedItemId === editItem.id
                    const itemTotals = calculateFavoriteAdjustTotals([editItem])
                    const servingOptions = normalizeFavoriteServingOptions(editItem.servingOptions || editItem.raw?.servingOptions)
                    const servingPickerOpen = favoriteEditServingPickerItemId === editItem.id
                    const amountUnitOptions = favoriteAmountUnitOptions(editItem)
                    const amountUnitLabel = favoriteAmountUnitLabel(editItem.amountUnit, editItem)
                    const amountSeparator = editItem.amountUnit === 'serving' && /^\s*(?:\d|\.\d|[¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/.test(amountUnitLabel) ? ' × ' : ' '
                    return (
                      <View key={editItem.id} style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 16, overflow: 'hidden', backgroundColor: theme.colors.card }}>
                        <Pressable
                          onPress={() => setFavoriteEditExpandedItemId(expanded ? null : editItem.id)}
                          accessibilityRole="button"
                          accessibilityLabel={`Edit ${editItem.name}`}
                          accessibilityState={{ expanded }}
                          style={{ paddingHorizontal: 14, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
                        >
                          <View style={{ flex: 1 }}>
                            <Text style={{ color: theme.colors.text, fontWeight: '500', fontSize: 16, lineHeight: 22 }}>{editItem.name}</Text>
                            <Text style={{ color: '#6B7280', marginTop: 4, fontSize: 12 }}>
                              Serving: {editItem.servingLabel} • Full-meal amount: {editItem.amountInput || formatFavoriteAmount(favoriteAmountFromServings(editItem.servings, editItem.amountUnit, favoriteBaseForItem(editItem)))}{amountSeparator}{amountUnitLabel}
                            </Text>
                            {editItem.raw?.selectedServingFoodName ? <Text style={{ color: '#6B7280', marginTop: 4, fontSize: 11 }}>Matched food: {editItem.raw.selectedServingFoodName}</Text> : null}
                            <Text style={{ color: '#6B7280', marginTop: 4, fontSize: 11 }}>Source: {editItem.raw?.matchSourceLabel || editItem.raw?.sourceLabel || ingredientSourceLabel(editItem.raw || {})}</Text>
                          </View>
                          <View style={{ alignItems: 'flex-end', gap: 4 }}>
                            <Text style={{ color: '#047857', fontSize: 12, fontWeight: '600' }}>{expanded ? 'Close edit' : 'Edit food'}</Text>
                            <Text style={{ color: '#9CA3AF', fontSize: 18 }}>{expanded ? '▾' : '▸'}</Text>
                          </View>
                        </Pressable>

                        {expanded ? (
                          <View style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 12 }}>
                            <Pressable onPress={() => beginFavoriteEditReplacement(editItem)} accessibilityRole="button" accessibilityLabel={`Change food: ${editItem.name}`} style={[miniSecondaryButton, { alignItems: 'center', minHeight: 44, justifyContent: 'center' }]}>
                              <Text style={miniSecondaryText}>Change food</Text>
                            </Pressable>
                            <Text style={{ color: '#6B7280', fontSize: 12, lineHeight: 18 }}>Choose Change food if this is a different food. Edit the amount below if only the quantity is wrong.</Text>
                            <View>
                              <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '500', marginBottom: 6 }}>Food name</Text>
                              <TextInput
                                value={editItem.name}
                                onChangeText={(value) => updateFavoriteEditIngredientName(editItem.id, value)}
                                placeholder="Food name"
                                placeholderTextColor="#9CA3AF"
                                style={{ borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: theme.colors.text, fontSize: 15 }}
                              />
                            </View>
                            <View style={{ gap: 10 }}>
                              <View>
                                <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 6 }}>Amount in whole meal</Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                  <TextInput
                                    value={editItem.amountInput}
                                    onChangeText={(value) =>
                                      setFavoriteEditItems((prev) =>
                                        prev.map((entry) =>
                                          entry.id === editItem.id ? updateFavoriteAdjustItemAmount(entry, value) : entry,
                                        ),
                                      )
                                    }
                                    keyboardType="decimal-pad"
                                    style={{ width: 104, borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: theme.colors.text, fontWeight: '500', textAlign: 'center' }}
                                  />
                                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 4 }}>
                                    {amountUnitOptions.map((unit) => {
                                      const active = editItem.amountUnit === unit
                                      return (
                                        <Pressable
                                          key={unit}
                                          onPress={() =>
                                            setFavoriteEditItems((prev) =>
                                              prev.map((entry) =>
                                                entry.id === editItem.id ? updateFavoriteAdjustItemUnit(entry, unit) : entry,
                                              ),
                                            )
                                          }
                                          style={{
                                            borderWidth: 1,
                                            borderColor: active ? '#10B981' : '#D1D5DB',
                                            backgroundColor: active ? '#ECFDF5' : '#FFFFFF',
                                            borderRadius: 999,
                                            paddingHorizontal: 12,
                                            paddingVertical: 9,
                                          }}
                                        >
                                          <Text style={{ color: active ? '#047857' : '#374151', fontWeight: '500', fontSize: 12 }} numberOfLines={1}>
                                            {favoriteAmountUnitLabel(unit, editItem)}
                                          </Text>
                                        </Pressable>
                                      )
                                    })}
                                  </ScrollView>
                                </View>
                              </View>
                              <View>
                                <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 6 }}>Serving size</Text>
                                <Pressable
                                  onPress={() => {
                                    if (servingPickerOpen) {
                                      setFavoriteEditServingPickerItemId(null)
                                      return
                                    }
                                    void openFavoriteEditServingPicker(editItem)
                                  }}
                                  disabled={favoriteEditServingLoadingId === editItem.id}
                                  accessibilityRole="button"
                                  accessibilityLabel={`Choose serving size for ${editItem.name}`}
                                  style={{
                                    borderWidth: 1,
                                    borderColor: '#D1D5DB',
                                    borderRadius: 10,
                                    paddingHorizontal: 12,
                                    paddingVertical: 11,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    opacity: favoriteEditServingLoadingId === editItem.id ? 0.7 : 1,
                                  }}
                                >
                                  <Text style={{ color: theme.colors.muted, fontWeight: '600', flex: 1 }} numberOfLines={1}>
                                    {editItem.servingLabel}
                                  </Text>
                                  {favoriteEditServingLoadingId === editItem.id ? (
                                    <ActivityIndicator size="small" color="#6B7280" />
                                  ) : (
                                    <Text style={{ color: '#9CA3AF', marginLeft: 8 }}>▾</Text>
                                  )}
                                </Pressable>
                              </View>
                            </View>

                            {servingPickerOpen ? (
                              <View style={{ borderWidth: 1, borderColor: '#D1FAE5', borderRadius: 12, backgroundColor: '#F0FDF4', padding: 10, gap: 8 }}>
                                {servingOptions.length === 0 ? (
                                  <Text style={{ color: '#6B7280', fontSize: 12 }}>No serving choices found yet.</Text>
                                ) : (
                                  servingOptions.map((option) => {
                                    const selected =
                                      String(option.id) === String(editItem.selectedServingId || '') ||
                                      (!editItem.selectedServingId && servingOptionDisplayLabel(option) === editItem.servingLabel)
                                    return (
                                      <Pressable
                                        key={String(option.id)}
                                        onPress={() => applyFavoriteEditServingOption(editItem.id, option, servingOptions)}
                                        style={{
                                          borderWidth: 1,
                                          borderColor: selected ? '#10B981' : '#D1D5DB',
                                          backgroundColor: selected ? '#ECFDF5' : '#FFFFFF',
                                          borderRadius: 10,
                                          paddingHorizontal: 10,
                                          paddingVertical: 9,
                                        }}
                                      >
                                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                                          <Text style={{ color: theme.colors.text, fontWeight: '500', flex: 1 }} numberOfLines={2}>
                                            {servingOptionDisplayLabel(option)}
                                          </Text>
                                          {selected ? <MaterialCommunityIcons name="check" size={17} color="#059669" /> : null}
                                        </View>
                                        {option.foodName ? <Text style={{ color: '#6B7280', fontSize: 11, marginTop: 4 }}>Matched food: {option.foodName}</Text> : null}
                                        <Text style={{ color: '#6B7280', fontSize: 11, marginTop: 4 }}>
                                          {Math.round(numberOrZero(option.calories))} kcal • P {formatNutrientGrams(numberOrZero(option.protein_g))}g • C {formatNutrientGrams(numberOrZero(option.carbs_g))}g • F {formatNutrientGrams(numberOrZero(option.fat_g))}g
                                        </Text>
                                      </Pressable>
                                    )
                                  })
                                )}
                              </View>
                            ) : null}

                            <View>
                              <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '500', marginBottom: 8 }}>
                                Nutrients for this amount
                              </Text>
                              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                                {([
                                  ['calories', 'Calories', 'kcal'],
                                  ['protein', 'Protein', 'g'],
                                  ['carbs', 'Carbs', 'g'],
                                  ['fat', 'Fat', 'g'],
                                  ['fiber', 'Fibre', 'g'],
                                  ['sugar', 'Sugar', 'g'],
                                ] as const).map(([key, label, unit]) => {
                                  const total = itemTotals[key]
                                  return (
                                    <View key={key} style={{ width: '48%' }}>
                                      <Text style={{ color: '#6B7280', fontSize: 11, fontWeight: '500', marginBottom: 5 }}>{label} ({unit})</Text>
                                      <TextInput
                                        value={total == null ? '' : key === 'calories' ? String(Math.round(total)) : formatNutrientGrams(total)}
                                        placeholder="Not provided"
                                        onChangeText={(value) => updateFavoriteEditIngredientNutrient(editItem.id, key, value)}
                                        keyboardType="decimal-pad"
                                        selectTextOnFocus
                                        style={{ borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: theme.colors.text, fontSize: 15 }}
                                      />
                                    </View>
                                  )
                                })}
                              </View>
                            </View>

                            <NutrientCards diary cornerRadius={16} energyUnit={energyUnit} values={itemTotals} />

                            <Pressable
                              onPress={() => removeFavoriteEditIngredient(editItem.id)}
                              style={{ borderWidth: 1, borderColor: '#FECACA', borderRadius: 10, backgroundColor: '#FEF2F2', alignItems: 'center', paddingVertical: 11 }}
                            >
                              <Text style={{ color: '#DC2626', fontWeight: '500' }}>Remove food</Text>
                            </Pressable>
                          </View>
                        ) : null}
                      </View>
                    )
                  })}
                </View>
              )}
            </View>

            <View style={{ padding: 16, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 18, backgroundColor: theme.colors.card }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '600' }}>Portion control</Text>
                  <Text style={{ color: '#6B7280', fontSize: 12, lineHeight: 18, marginTop: 4 }}>
                    {favoriteEditPortionControlEnabled ? 'Choose how much of the meal you ate.' : 'Off: totals use the whole meal. Turn on to choose a smaller or larger amount.'}
                  </Text>
                </View>
                <Switch accessibilityLabel="Portion control" value={favoriteEditPortionControlEnabled}
                  onValueChange={toggleFavoriteEditPortionControl}
                  trackColor={{ false: '#D1D5DB', true: '#10B981' }} thumbColor="#FFFFFF" />
              </View>
              {favoriteEditPortionControlEnabled && mealRecipe ? (
                <View style={{ marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#E5E7EB' }}>
                  <Text style={{ color: theme.colors.text, fontWeight: '600' }}>How much did you eat?</Text>
                  <Text style={{ color: theme.colors.muted, marginTop: 6 }}>{mealRecipe.servings ? `Full recipe makes ${mealRecipe.servings} servings.` : 'Full recipe is one batch. Enter a fraction of the batch you ate.'}</Text>
                  <Text style={{ color: theme.colors.muted, marginTop: 8 }}>{mealRecipe.servings ? 'Servings eaten' : 'Batches eaten'}</Text>
                  <TextInput accessibilityLabel="Recipe servings eaten" value={recipeServingsEaten} onChangeText={updateRecipeServingsEaten} keyboardType="decimal-pad" style={[inputStyle, { marginTop: 6 }]} />
                  <Text style={{ color: theme.colors.muted, fontSize: 12, marginTop: 8 }}>Totals show this amount. Check the matched food varieties and include any measured oil or toppings.</Text>
                </View>
              ) : null}

              {favoriteEditPortionControlEnabled && !mealRecipe ? (
                <View style={{ marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#E5E7EB' }}>
                  <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '600' }}>How much did you eat?</Text>
                  <Text style={{ color: '#6B7280', fontSize: 12, lineHeight: 18, marginTop: 6 }}>Whole meal uses all the food amounts above. Half meal uses half of every food. Custom lets you enter your share. Calories and every nutrient total change together.</Text>
                  <View style={{ marginTop: 10, flexDirection: 'row', gap: 6 }}>
                    {([['whole', 'Whole meal'], ['half', 'Half meal'], ['custom', 'Custom']] as const).map(([choice, label]) => (
                      <Pressable key={choice} onPress={() => chooseFavoriteEditPortion(choice)}
                        accessibilityRole="button" accessibilityState={{ selected: favoriteEditPortionChoice === choice }}
                        style={[foodChoiceButton, favoriteEditPortionChoice === choice && foodChoiceActive]}>
                        <Text style={[foodChoiceText, favoriteEditPortionChoice === choice && foodChoiceTextActive]}>{label}</Text>
                      </Pressable>
                    ))}
                  </View>
                  {favoriteEditPortionChoice === 'custom' ? (
                    <View style={{ marginTop: 12, gap: 8 }}>
                      <Text style={{ color: theme.colors.muted, fontSize: 12 }}>Amount eaten</Text>
                      <TextInput accessibilityLabel="Amount eaten" value={favoriteEditPortionAmount}
                        onChangeText={(value) => { setFavoriteEditSavedScale(null); setFavoriteEditPortionAmount(value) }} keyboardType="decimal-pad" style={inputStyle} />
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        {(['serving', ...(favoriteEditWholeGrams != null ? ['g', 'oz'] : [])] as MealPortionUnit[]).map((unit) => (
                          <Pressable key={unit} onPress={() => changeFavoriteEditPortionUnit(unit)} accessibilityRole="button"
                            accessibilityLabel={unit === 'serving' ? 'Meal servings' : unit === 'g' ? 'Grams' : 'Ounces'}
                            accessibilityState={{ selected: favoriteEditPortionUnit === unit }}
                            style={[foodChoiceButton, favoriteEditPortionUnit === unit && foodChoiceActive]}>
                            <Text style={[foodChoiceText, favoriteEditPortionUnit === unit && foodChoiceTextActive]}>{unit === 'serving' ? 'Servings' : unit}</Text>
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  ) : null}
                  <Text style={{ color: favoriteEditPortionScale == null ? '#B91C1C' : '#6B7280', fontSize: 12, marginTop: 10 }}>
                    {favoriteEditPortionScale == null ? 'Enter a positive amount to calculate your portion.'
                      : `Totals show ${Math.round(favoriteEditPortionScale * 1000) / 10}% of the food amounts above.`}
                  </Text>
                  {favoriteEditWholeGrams != null ? (
                    <Text style={{ color: '#6B7280', fontSize: 12, marginTop: 4 }}>Whole meal: {Math.round(favoriteEditWholeGrams * 10) / 10} g{favoriteEditRecipeServings !== 1 ? ` · ${favoriteEditRecipeServings} servings` : ''}</Text>
                  ) : <Text style={{ color: '#6B7280', fontSize: 12, marginTop: 4 }}>Use servings, or add measured food weights to use grams and ounces.</Text>}
                </View>
              ) : null}


            </View>

            <View style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 18, padding: 16, backgroundColor: theme.colors.card }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <Text style={{ color: theme.colors.text, fontSize: 18, fontWeight: '600' }}>
                  {favoriteEditPortionControlEnabled ? mealRecipe ? 'Recipe portion totals' : 'Your portion totals' : 'Meal totals'}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 999, backgroundColor: theme.colors.bg, padding: 2 }}>
                  <Pressable onPress={() => setEnergyUnit('kcal')} style={{ borderRadius: 999, backgroundColor: energyUnit === 'kcal' ? '#FFFFFF' : 'transparent', paddingHorizontal: 10, paddingVertical: 4 }}>
                    <Text style={{ color: energyUnit === 'kcal' ? '#111827' : '#6B7280', fontSize: 12, fontWeight: '600' }}>kcal</Text>
                  </Pressable>
                  <Pressable onPress={() => setEnergyUnit('kj')} style={{ borderRadius: 999, backgroundColor: energyUnit === 'kj' ? '#FFFFFF' : 'transparent', paddingHorizontal: 10, paddingVertical: 4 }}>
                    <Text style={{ color: energyUnit === 'kj' ? '#111827' : '#6B7280', fontSize: 12, fontWeight: '600' }}>kJ</Text>
                  </Pressable>
                </View>
              </View>
              <Text style={{ color: '#6B7280', fontSize: 12, marginBottom: 12 }}>
                {!favoriteEditPortionControlEnabled ? 'This meal is 100% of the full amount.' : mealRecipe
                  ? `${recipeServingsEaten || '—'} of ${mealRecipe.servings || 1} recipe servings.`
                  : 'These totals are for the amount you selected.'}
              </Text>
              <NutrientCards diary cornerRadius={16} energyUnit={energyUnit} values={favoriteEditTotals} />
              {favoriteEditPortionScale != null && incompleteNutrition(favoriteEditPortionItems, favoriteEditTotals, calculateFavoriteAdjustTotals).map(note => (
                <Text key={note} style={{ color: theme.colors.text, marginTop: 8, fontSize: 14, lineHeight: 20 }}>{note}</Text>
              ))}
            </View>

            <Pressable onPress={async () => {
              if (editorPending.current) return
              editorPending.current = true
              setSavingEditor(true)
              try {
                await updateFavoriteFromEditor(mealPhoto)
              } finally {
                editorPending.current = false
                setSavingEditor(false)
              }
            }}
              disabled={savingEditor || favoriteEditSaveDisabled}
              accessibilityRole="button"
              accessibilityState={{ disabled: savingEditor || favoriteEditSaveDisabled, busy: savingEditor }}
              style={[recipeImportPrimaryButton, (savingEditor || favoriteEditSaveDisabled) && { opacity: 0.45 }]}>
              <Text style={primaryButtonText}>
                {savingEditor ? 'Saving…' : mealBuilderOpen && !favoriteEditItem
                  ? 'Save meal'
                  : favoriteEditItem?.entry && !favoriteEditItem.favorite
                    ? 'Save entry'
                    : 'Save changes'}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={favoriteEditMissingReportOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setFavoriteEditMissingReportOpen(false)}
      >
        <View style={modalBackdrop}>
          <View style={[modalCardLarge, { maxHeight: 620 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 16, fontWeight: '600', color: theme.colors.text }}>Report missing item</Text>
              <Pressable onPress={() => setFavoriteEditMissingReportOpen(false)}>
                <Text style={{ fontSize: 18, color: '#6B7280' }}>✕</Text>
              </Pressable>
            </View>

            <View style={{ marginTop: 12, gap: 10 }}>
              <View>
                <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.muted, marginBottom: 4 }}>Item name *</Text>
                <TextInput
                  value={favoriteEditMissingReportName}
                  onChangeText={setFavoriteEditMissingReportName}
                  placeholder="e.g. Strawberry sundae"
                  placeholderTextColor="#9CA3AF"
                  style={inputStyle}
                />
              </View>

              <View>
                <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.muted, marginBottom: 4 }}>Brand or chain</Text>
                <TextInput
                  value={favoriteEditMissingReportBrand}
                  onChangeText={setFavoriteEditMissingReportBrand}
                  placeholder="e.g. McDonald's"
                  placeholderTextColor="#9CA3AF"
                  style={inputStyle}
                />
              </View>

              <View>
                <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.muted, marginBottom: 4 }}>Size (optional)</Text>
                <TextInput
                  value={favoriteEditMissingReportSize}
                  onChangeText={setFavoriteEditMissingReportSize}
                  placeholder="e.g. Small / Medium / Large"
                  placeholderTextColor="#9CA3AF"
                  style={inputStyle}
                />
              </View>

              <View>
                <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.muted, marginBottom: 4 }}>Extra notes</Text>
                <TextInput
                  value={favoriteEditMissingReportNotes}
                  onChangeText={setFavoriteEditMissingReportNotes}
                  placeholder="Anything else that helps"
                  placeholderTextColor="#9CA3AF"
                  multiline
                  textAlignVertical="top"
                  style={[inputStyle, { minHeight: 84 }]}
                />
              </View>

              {favoriteEditMissingReportError ? <Text style={{ fontSize: 12, color: '#DC2626' }}>{favoriteEditMissingReportError}</Text> : null}
              {favoriteEditMissingReportDone ? <Text style={{ fontSize: 12, color: '#047857' }}>Thanks. We have it.</Text> : null}

              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 10, marginTop: 4 }}>
                <Pressable onPress={() => setFavoriteEditMissingReportOpen(false)}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: '#6B7280' }}>Close</Text>
                </Pressable>
                <Pressable
                  disabled={favoriteEditMissingReportBusy}
                  onPress={() => void submitFavoriteEditMissingReport()}
                  style={({ pressed }) => ({
                    borderRadius: 10,
                    backgroundColor: '#059669',
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    opacity: favoriteEditMissingReportBusy ? 0.6 : pressed ? 0.9 : 1,
                  })}
                >
                  <Text style={{ fontSize: 13, fontWeight: '600', color: '#FFFFFF' }}>
                    {favoriteEditMissingReportBusy ? 'Sending…' : 'Send'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={favoriteAdjustItem != null} animationType="slide" onRequestClose={() => setFavoriteAdjustItem(null)}>
        <View style={{ flex: 1, backgroundColor: theme.colors.card }}>
          <View
            style={{
              paddingHorizontal: 16,
              paddingTop: Math.max(insets.top + 8, 18),
              paddingBottom: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#E5E7EB',
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Pressable
              onPress={() => {
                if (!favoriteAdjustItem) return
                setFavoriteAdjustItem(null)
                setFavoriteAdjustItems([])
                setFavoritePreviewItem(favoriteAdjustItem)
              }}
            >
              <Text style={{ color: theme.colors.muted, fontWeight: '500' }}>Back</Text>
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ color: theme.colors.text, fontWeight: '500' }}>Change portion</Text>
              <Text style={{ color: '#6B7280', fontSize: 12 }} numberOfLines={1}>
                {favoriteAdjustItem?.label}
              </Text>
            </View>
            <Pressable onPress={() => { setFavoriteAdjustItem(null); setFavoriteAdjustItems([]) }} style={{ paddingHorizontal: 10, paddingVertical: 8 }}>
              <Text style={{ color: theme.colors.muted, fontWeight: '500' }}>Cancel</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }}>
            <Text style={{ color: '#6B7280', marginBottom: 14 }}>Update the amount now, then tap Add.</Text>

            <View style={{ gap: 12 }}>
              {favoriteAdjustItems.map((adjustItem) => (
                <View key={adjustItem.id} style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 14, padding: 14 }}>
                  <Text style={{ color: theme.colors.text, fontWeight: '500' }}>{adjustItem.name}</Text>
                  <Text style={{ color: '#6B7280', marginTop: 4 }}>{adjustItem.servingLabel}</Text>

                  <View style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Pressable
                      onPress={() =>
                        setFavoriteAdjustItems((prev) =>
                          prev.map((entry) =>
                            entry.id === adjustItem.id ? { ...entry, servings: Math.max(0.25, roundTo(entry.servings - 0.25, 2)) } : entry,
                          ),
                        )
                      }
                      style={{ width: 38, height: 38, borderRadius: 10, borderWidth: 1, borderColor: '#D1D5DB', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Text style={{ color: theme.colors.text, fontSize: 20, fontWeight: '500' }}>-</Text>
                    </Pressable>
                    <TextInput
                      value={String(adjustItem.servings)}
                      onChangeText={(value) =>
                        setFavoriteAdjustItems((prev) =>
                          prev.map((entry) =>
                            entry.id === adjustItem.id
                              ? { ...entry, servings: Math.max(0.25, Number(value) || 0.25) }
                              : entry,
                          ),
                        )
                      }
                      keyboardType="decimal-pad"
                      style={{ width: 84, borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: theme.colors.text, fontWeight: '500', textAlign: 'center' }}
                    />
                    <Pressable
                      onPress={() =>
                        setFavoriteAdjustItems((prev) =>
                          prev.map((entry) =>
                            entry.id === adjustItem.id ? { ...entry, servings: roundTo(entry.servings + 0.25, 2) } : entry,
                          ),
                        )
                      }
                      style={{ width: 38, height: 38, borderRadius: 10, borderWidth: 1, borderColor: '#D1D5DB', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Text style={{ color: theme.colors.text, fontSize: 20, fontWeight: '500' }}>+</Text>
                    </Pressable>
                  </View>

                  <View style={{ marginTop: 12 }}>
                    <NutrientCards diary cornerRadius={16} energyUnit={energyUnit} values={calculateFavoriteAdjustTotals([adjustItem])} />
                  </View>
                </View>
              ))}
            </View>

            <View style={{ marginTop: 22, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {FAVORITE_NUTRIENT_CARDS.map((card) => {
                const label = card.key === 'calories' && energyUnit === 'kj' ? 'Kilojoules' : card.label
                return (
                  <View
                    key={card.key}
                    style={{
                      width: '47%',
                      borderWidth: 1,
                      borderColor: card.border,
                      borderRadius: 16,
                      padding: 14,
                      backgroundColor: card.bg,
                    }}
                  >
                    <Text style={{ color: card.color, fontSize: 18, fontWeight: '600' }}>
                      {formatFavoriteNutrientValue(card.key, favoriteAdjustTotals[card.key], energyUnit)}
                    </Text>
                    <Text style={{ color: '#6B7280', fontSize: 11, fontWeight: '500', marginTop: 6, textTransform: 'uppercase' }}>
                      {label}
                    </Text>
                  </View>
                )
              })}
            </View>

            <View style={{ marginTop: 24 }}>
              <Text style={{ color: theme.colors.text, fontWeight: '500' }}>Daily totals after adding</Text>
              <Text style={{ color: '#6B7280', fontSize: 12 }}>This updates live as you change amounts.</Text>
              {renderFavoriteDailyTotals(favoriteAdjustTotals)}
            </View>
          </ScrollView>

          <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: '#E5E7EB' }}>
            <Pressable onPress={() => favoriteAdjustItem && void addFavoriteToDiary(favoriteAdjustItem, favoriteAdjustItems)} style={[primaryButton, { flex: undefined }]}>
              <Text style={primaryButtonText}>Add</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={favoriteRenameItem != null} animationType="fade" onRequestClose={() => setFavoriteRenameItem(null)}>
        <View style={modalBackdrop}>
          <View style={modalCard}>
            <Text style={modalTitle}>Rename to:</Text>
            <TextInput
              value={favoriteRenameValue}
              onChangeText={setFavoriteRenameValue}
              placeholder="Favorite name"
              placeholderTextColor="#8AA39D"
              style={[inputStyle, { marginTop: 10 }]}
            />
            <View style={{ marginTop: 12, flexDirection: 'row', gap: 8 }}>
              <Pressable onPress={() => setFavoriteRenameItem(null)} style={secondaryButton}>
                <Text style={secondaryButtonText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={() => void renameFavoriteItem()} style={primaryButton}>
                <Text style={primaryButtonText}>OK</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={ingredientOpen} animationType="fade" onRequestClose={() => setIngredientOpen(false)}>
        <View style={modalBackdrop}>
          <View style={modalCardLarge}>
            <Text style={modalTitle}>Add ingredient</Text>
            <Text style={{ color: theme.colors.muted }}>Adding to: {mealLabel(ingredientTargetMeal)}</Text>
            <Text style={{ color: theme.colors.muted, marginTop: 8 }}>
              Search foods (USDA for single foods, OpenFoodFacts for packaged)
            </Text>

            <View style={{ marginTop: 8, flexDirection: 'row', gap: 8 }}>
              <Pressable
                onPress={() => {
                  setIngredientKind('packaged')
                  if (ingredientQuery.trim()) void runIngredientSearch('packaged', ingredientQuery)
                }}
                style={[chip, { flex: 1, alignItems: 'center', justifyContent: 'center' }, ingredientKind === 'packaged' && chipActive]}
              >
                <Text style={[chipText, ingredientKind === 'packaged' && chipTextActive]}>Packaged & fast food</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setIngredientKind('single')
                  if (ingredientQuery.trim()) void runIngredientSearch('single', ingredientQuery)
                }}
                style={[chip, { flex: 1, alignItems: 'center', justifyContent: 'center' }, ingredientKind === 'single' && chipActive]}
              >
                <Text style={[chipText, ingredientKind === 'single' && chipTextActive]}>Single foods</Text>
              </Pressable>
            </View>

            <View style={{ marginTop: 8, position: 'relative' }}>
              <TextInput
                value={ingredientQuery}
                onChangeText={(text) => {
                  setIngredientQuery(text)
                  setIngredientError('')
                }}
                onSubmitEditing={() => void runIngredientSearch()}
                returnKeyType="search"
                placeholder="e.g. pizza"
                placeholderTextColor="#8AA39D"
                style={[inputStyle, { paddingRight: 80 }]}
              />
              <Pressable
                onPress={() => void runIngredientSearch()}
                disabled={ingredientLoading || !ingredientQuery.trim()}
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  marginTop: -16,
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: '#0F172A',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: ingredientLoading || !ingredientQuery.trim() ? 0.5 : 1,
                }}
              >
                {ingredientLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>⌕</Text>
                )}
              </Pressable>
            </View>

            <View style={{ marginTop: 8, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Pressable
                onPress={() => {
                  setIngredientOpen(false)
                  openBarcode(ingredientTargetMeal)
                }}
                style={[miniSecondaryButton, { flexBasis: '31%', alignItems: 'center' }]}
              >
                <Text style={foodChoiceText}>Scan barcode</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setIngredientOpen(false)
                  openFavorites(ingredientTargetMeal)
                }}
                style={[miniSecondaryButton, { flexBasis: '31%', alignItems: 'center' }]}
              >
                <Text style={foodChoiceText}>Favorites</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setIngredientOpen(false)
                  resetCopyMode()
                  openFoodPhotoPicker(ingredientTargetMeal)
                }}
                style={[miniSecondaryButton, { flexBasis: '31%', alignItems: 'center' }]}
              >
                <Text style={miniSecondaryText}>Add by photo</Text>
              </Pressable>
            </View>

            {ingredientError ? <Text style={{ color: '#DC2626', marginTop: 8 }}>{ingredientError}</Text> : null}

            <ScrollView style={{ marginTop: 10, maxHeight: 300 }}>
              {!ingredientLoading && ingredientResults.length === 0 && ingredientQuery.trim() ? (
                <Text style={{ color: theme.colors.muted }}>No results yet. Try a different search.</Text>
              ) : ingredientResults.length === 0 ? (
                <Text style={{ color: theme.colors.muted }}>Search to see results.</Text>
              ) : (
                ingredientResults.map((item) => (
                  <View key={String(item.id)} style={{ borderWidth: 1, borderColor: theme.colors.border, borderRadius: 10, padding: 10, marginBottom: 8, backgroundColor: '#FBFDFC' }}>
                    <Text style={{ color: theme.colors.text, fontWeight: '500', lineHeight: 22 }}>{searchFoodDisplayName(item)}</Text>
                    <Text style={{ color: theme.colors.muted, marginTop: 3 }}>
                      {item.serving_size ? `Serving: ${item.serving_size} • ` : ''}
                      {Math.round(numberOrZero(item.calories ?? item.calories_kcal))} kcal
                    </Text>
                    <Text style={{ color: '#9CA3AF', marginTop: 2, fontSize: 12 }}>Source: {ingredientSourceLabel(item)}</Text>
                    <View style={{ marginTop: 8, flexDirection: 'row' }}>
                      <Pressable onPress={() => void addIngredientItem(item)} style={miniPrimaryButton}>
                        <Text style={miniPrimaryText}>Add</Text>
                      </Pressable>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>

            <Pressable onPress={() => setIngredientOpen(false)} style={modalCancelButton}>
              <Text style={modalCancelText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        transparent={barcodeLabelOpen}
        visible={barcodeOpen || barcodeLabelOpen}
        animationType="fade"
        onRequestClose={closeBarcode}
      >
        {barcodeLabelOpen ? (
          <View style={modalBackdrop}>
            <View style={modalCardLarge}>
              <Text style={modalTitle}>Missing label capture</Text>
              <Text style={{ color: theme.colors.muted, marginTop: 4 }}>
                Save product details so this barcode can work next time.
              </Text>

              <View style={{ marginTop: 10, gap: 8 }}>
                <TextInput
                  value={barcodeLabelName}
                  onChangeText={setBarcodeLabelName}
                  placeholder="Product name"
                  placeholderTextColor="#8AA39D"
                  style={inputStyle}
                />
                <TextInput
                  value={barcodeLabelBrand}
                  onChangeText={setBarcodeLabelBrand}
                  placeholder="Brand (optional)"
                  placeholderTextColor="#8AA39D"
                  style={inputStyle}
                />
                <TextInput
                  value={barcodeLabelServing}
                  onChangeText={setBarcodeLabelServing}
                  placeholder="Serving size (example: 100 g)"
                  placeholderTextColor="#8AA39D"
                  style={inputStyle}
                />
                <LabeledNumberInput label="Calories" value={barcodeLabelCalories} onChange={setBarcodeLabelCalories} />
                <LabeledNumberInput label="Protein (g)" value={barcodeLabelProtein} onChange={setBarcodeLabelProtein} />
                <LabeledNumberInput label="Carbs (g)" value={barcodeLabelCarbs} onChange={setBarcodeLabelCarbs} />
                <LabeledNumberInput label="Fat (g)" value={barcodeLabelFat} onChange={setBarcodeLabelFat} />
                <LabeledNumberInput label="Fiber (g)" value={barcodeLabelFiber} onChange={setBarcodeLabelFiber} />
                <LabeledNumberInput label="Sugar (g)" value={barcodeLabelSugar} onChange={setBarcodeLabelSugar} />
              </View>

              <View style={{ marginTop: 12, flexDirection: 'row', gap: 8 }}>
                <Pressable disabled={barcodeLoading} onPress={() => void saveBarcodeLabel()} style={[primaryButton, barcodeModalRowActionButton]}>
                  <Text style={primaryButtonText}>Save label</Text>
                </Pressable>
                <Pressable onPress={closeBarcode} style={[secondaryButton, barcodeModalRowActionButton]}>
                  <Text style={secondaryButtonText}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : (
          <View style={barcodeScannerScreen}>
            <View style={[barcodeScannerHeader, { paddingTop: Math.max(insets.top, 10) }]}>
              <Pressable
                onPress={closeBarcode}
                style={barcodeScannerHeaderButton}
                accessibilityRole="button"
                accessibilityLabel="Close scanner"
              >
                <MaterialCommunityIcons name="close" size={26} color="#1F2937" />
              </Pressable>
              <Text style={barcodeScannerHeaderTitle}>Scan Barcode</Text>
              <View style={barcodeScannerHeaderButton} />
            </View>

            <View style={barcodeCameraArea}>
              {cameraPermission?.granted ? (
                <CameraView
                  style={barcodeCameraPreview}
                  facing="back"
                  enableTorch={barcodeFlashOn}
                  barcodeScannerSettings={{ barcodeTypes: BARCODE_TYPES }}
                  onBarcodeScanned={barcodeLoading || barcodeFood || barcodeManualInputOpen ? undefined : handleBarcodeScanned}
                  onMountError={(event) => setBarcodeCameraError(event?.message || 'Camera unavailable')}
                />
              ) : null}

              {!cameraPermission?.granted ? (
                <View style={barcodePermissionPanel}>
                  <Text style={barcodeOverlayTitle}>Scan Barcode</Text>
                  <Text style={barcodeOverlaySubtitle}>Camera access is needed to scan packaged foods.</Text>
                  <Pressable
                    onPress={() => void requestCameraPermission()}
                    style={barcodePermissionButton}
                    accessibilityRole="button"
                    accessibilityLabel="Enable barcode camera"
                  >
                    <Text style={barcodePermissionButtonText}>Enable camera</Text>
                  </Pressable>
                </View>
              ) : null}

              {cameraPermission?.granted ? (
                <View pointerEvents="none" style={barcodeFrameOverlay}>
                  <View style={barcodeFrameTextBlock}>
                    <Text style={barcodeOverlayTitle}>Scan Barcode</Text>
                    <Text style={barcodeOverlaySubtitle}>Place barcode in the frame to scan</Text>
                  </View>
                  <View style={barcodeScanFrame} />
                  <View style={barcodeStatusPill}>
                    <Text style={barcodeStatusText}>
                      {barcodeLoading ? 'Looking up barcode...' : barcodeManualInputOpen || barcodeFood ? 'Scan paused' : barcodeCameraError ? 'Camera unavailable' : 'Scanning...'}
                    </Text>
                  </View>
                </View>
              ) : null}

              {barcodeManualInputOpen ? (
                <View style={barcodeManualPanel}>
                  <Text style={barcodeManualTitle}>Type the barcode</Text>
                  <View style={barcodeManualRow}>
                    <TextInput
                      value={barcodeCode}
                      editable={!barcodeLoading}
                      onChangeText={setBarcodeCode}
                      placeholder="Enter barcode number"
                      placeholderTextColor="#6B7280"
                      keyboardType="number-pad"
                      returnKeyType="search"
                      onSubmitEditing={() => void lookupBarcode()}
                      style={barcodeManualInput}
                    />
                    <Pressable
                      disabled={barcodeLoading}
                      onPress={() => void lookupBarcode()}
                      style={barcodeManualSearchButton}
                      accessibilityRole="button"
                      accessibilityLabel={barcodeLoading ? 'Looking up barcode' : 'Search barcode'}
                    >
                      <Text style={barcodeManualSearchText}>{barcodeLoading ? 'Searching...' : 'Search'}</Text>
                    </Pressable>
                  </View>
                  <Pressable
                    onPress={() => {
                      barcodeScanLockRef.current = false
                      setBarcodeManualInputOpen(false)
                      setBarcodeCode('')
                    }}
                    accessibilityRole="button"
                    disabled={barcodeLoading}
                    accessibilityLabel="Cancel barcode typing"
                  >
                    <Text style={barcodeManualCancelText}>Cancel</Text>
                  </Pressable>
                </View>
              ) : null}

              {barcodeFood ? (
                <View style={barcodeProductPanel}>
                  <Text style={barcodeProductTitle}>{barcodeFood.name}</Text>
                  <Text style={barcodeProductMeta}>{barcodeFood.serving_size || '1 serving'}</Text>
                  <ScrollView style={{ maxHeight: 320, marginTop: 10 }}>
                    <NutrientCards diary cornerRadius={16} energyUnit={energyUnit} values={{
                      calories: nullableNumber(barcodeFood.calories ?? barcodeFood.calories_kcal),
                      protein: nullableNumber(barcodeFood.protein_g),
                      carbs: nullableNumber(barcodeFood.carbs_g),
                      fat: nullableNumber(barcodeFood.fat_g),
                      fiber: nullableNumber(barcodeFood.fiber_g),
                      sugar: nullableNumber(barcodeFood.sugar_g),
                    }} />
                  </ScrollView>
                  {barcodeUsageMode === 'diary' ? (
                    <Pressable onPress={changeBarcodePortion} style={[foodChoiceButton, { flex: 0, marginTop: 10 }]} accessibilityRole="button">
                      <Text style={foodChoiceText}>Change portion</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    onPress={() => void addBarcodeFood()}
                    style={barcodeProductButton}
                    accessibilityRole="button"
                    accessibilityLabel={barcodeUsageMode === 'editor' ? 'Add barcode ingredient' : 'Add barcode food to diary'}
                  >
                    <Text style={barcodeProductButtonText}>{barcodeUsageMode === 'editor' ? 'Add ingredient' : 'Add to diary'}</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>

            <View style={[barcodeBottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
              <Pressable
                disabled={!cameraPermission?.granted}
                onPress={() => setBarcodeFlashOn((prev) => !prev)}
                style={barcodeBottomAction}
                accessibilityRole="button"
                accessibilityLabel={barcodeFlashOn ? 'Turn barcode flash off' : 'Turn barcode flash on'}
              >
                <MaterialCommunityIcons name="flash" size={22} color="#1F2937" />
                <Text style={barcodeBottomActionText}>{barcodeFlashOn ? 'Flash On' : 'Flash'}</Text>
              </Pressable>

              <Pressable
                disabled={barcodeLoading || !!barcodeFood}
                onPress={() => {
                  barcodeScanLockRef.current = !barcodeManualInputOpen
                  setBarcodeManualInputOpen(!barcodeManualInputOpen)
                }}
                style={barcodeBottomAction}
                accessibilityRole="button"
                accessibilityLabel={barcodeManualInputOpen ? 'Hide barcode typing' : 'Type barcode'}
              >
                <MaterialCommunityIcons name="barcode-scan" size={22} color="#1F2937" />
                <Text style={barcodeBottomActionText}>{barcodeManualInputOpen ? 'Hide Input' : 'Type Barcode'}</Text>
              </Pressable>
            </View>
          </View>
        )}
      </Modal>

      <Modal visible={recommendedOpen} animationType="slide" onRequestClose={() => { recommendationRequest.current++; setRecommendedOpen(false) }}>
        <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>
          <View
            style={{
              paddingHorizontal: 16,
              paddingTop: Math.max(insets.top + 8, 18),
              paddingBottom: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#E5E7EB',
              backgroundColor: theme.colors.card,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <Pressable
              onPress={() => { recommendationRequest.current++; setRecommendedOpen(false) }}
              accessibilityRole="button"
              accessibilityLabel="Back to Food Diary"
              style={{ width: 44, minHeight: 44, alignItems: 'flex-start', justifyContent: 'center' }}
            >
              <MaterialCommunityIcons name="arrow-left" size={24} color="#111827" />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.colors.text, fontSize: 20, fontWeight: '600' }}>
                Recommended · {mealLabel(recommendedTargetMeal)}
              </Text>
              <Text style={{ color: '#6B7280', marginTop: 3, fontSize: 13 }}>{selectedDate}</Text>
            </View>
            <VoiceAssistantIconButton size={40} iconSize={20} onPress={openVoiceFromFoodOverlay} />
          </View>

          <ScrollView ref={recommendationScroll} style={{ backgroundColor: '#f3f5f6' }} contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 14 }}>
            <View style={{ backgroundColor: '#fff', borderRadius: 14, padding: 18, gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Text style={{ flex: 1, color: theme.colors.text, fontSize: 18, fontWeight: '600' }}>Meal suggestion</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="About recommended meals" onPress={() => setRecommendedExplainOpen(true)}
                  style={{ minHeight: 44, minWidth: 48, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#267245', fontWeight: '600' }}>About</Text>
                </Pressable>
              </View>
              <Text style={{ color: '#4B5563', lineHeight: 21 }}>Get a meal idea based on your remaining daily targets. You only spend credits when a new suggestion is generated.</Text>
              <Pressable
                onPress={() => void generateRecommended()}
                disabled={recommendedLoading || recommendedSavingFavorite}
                style={[primaryButton, { flex: 0, backgroundColor: '#267245', minHeight: 48 }, recommendedLoading && { opacity: 0.7 }]}
                accessibilityRole="button"
                accessibilityLabel={`Generate ${recommendedMeal ? 'another ' : ''}recommended meal for ${recommendedCostCredits} credits`}
              >
                <Text style={primaryButtonText}>{recommendedLoading ? 'Generating…' : `${recommendedMeal ? 'Another idea' : 'Generate'} · ${recommendedCostCredits} credits`}</Text>
              </Pressable>
              {recommendedError ? <Text accessibilityRole="alert" style={{ color: '#B91C1C' }}>{recommendedError}</Text> : null}
            </View>

            {recommendedMeal
              ? (() => {
                  const tags = recommendedMealTags(recommendedMeal)
                  const macroRows = recommendedMacroRows(recommendedMeal)
                  return (
                    <>
                      <View style={{ borderRadius: 14, backgroundColor: theme.colors.card, padding: 18 }}>
                        <Text style={{ color: '#6B7280', fontWeight: '500', fontSize: 12 }}>Meal</Text>
                        <Text style={{ color: theme.colors.text, fontSize: 20, lineHeight: 25, fontWeight: '500', marginTop: 4 }}>
                          {recommendedMeal.mealName}
                        </Text>
                        <Text style={{ color: '#267245', marginTop: 7, fontWeight: '600' }}>
                          {recommendedMealCalories(recommendedMeal)} kcal · {recommendedMealMeta(recommendedMeal)}
                        </Text>

                        <View style={{ gap: 8, marginTop: 14 }}>
                          <Pressable
                            onPress={openRecommendedBuildMeal}
                            style={recipeImportPrimaryButton}
                            accessibilityRole="button"
                            accessibilityLabel="Build this meal"
                          >
                            <Text style={primaryButtonText}>Build this meal</Text>
                          </Pressable>
                          <View style={{ flexDirection: 'row', gap: 8 }}>
                            <Pressable
                              onPress={() => void addRecommendedToDiary()}
                              style={[secondaryButton, { flex: 1, minHeight: 46 }]}
                              accessibilityRole="button"
                              accessibilityLabel="Quick save recommended meal"
                            >
                              <Text style={secondaryButtonText}>Quick save</Text>
                            </Pressable>
                            <Pressable
                              onPress={() => void saveRecommendedToFavorites()}
                              disabled={recommendedSavingFavorite}
                              style={[secondaryButton, { flex: 1.45, minHeight: 46 }, recommendedSavingFavorite && { opacity: 0.7 }]}
                              accessibilityRole="button"
                              accessibilityLabel="Save recommended meal to favorites"
                            >
                              <Text style={secondaryButtonText}>{recommendedSavingFavorite ? 'Saving...' : 'Save to favorites'}</Text>
                            </Pressable>
                          </View>
                        </View>

                        {tags.length > 0 ? (
                          <View style={{ marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                            {tags.map((tag) => (
                              <View key={tag} style={{ borderRadius: 999, backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 6 }}>
                                <Text style={{ color: '#047857', fontSize: 12, fontWeight: '500' }}>{tag}</Text>
                              </View>
                            ))}
                          </View>
                        ) : null}
                      </View>

                      <View style={{ borderRadius: 14, backgroundColor: theme.colors.card, padding: 18 }}>
                        <Text style={{ color: theme.colors.text, fontWeight: '600', fontSize: 16 }}>Meal macro summary</Text>
                        <View style={{ marginTop: 12 }}><NutrientCards diary cornerRadius={16} energyUnit={energyUnit} values={recommendedMealTotals(recommendedMeal)} /></View>
                        <View style={{ marginTop: 12, gap: 12 }}>
                          {macroRows.map((row) => (
                            <View key={row.label}>
                              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                                <Text style={{ color: theme.colors.muted, fontWeight: '500' }}>{row.label}</Text>
                                <Text style={{ color: theme.colors.text, fontWeight: '600' }}>{row.display}</Text>
                              </View>
                              <View style={{ height: 8, borderRadius: 999, backgroundColor: '#E5E7EB', overflow: 'hidden', marginTop: 6 }}>
                                <View style={{ height: 8, width: `${row.percent}%`, borderRadius: 999, backgroundColor: row.color }} />
                              </View>
                            </View>
                          ))}
                        </View>
                      </View>

                      <View style={{ borderRadius: 14, backgroundColor: theme.colors.card, padding: 18 }}>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                          {(['ingredients', 'recipe', 'reason'] as const).map(tab => (
                            <Pressable key={tab} onPress={() => setRecommendedTab(tab)}
                              style={[chip, { flexGrow: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }, recommendedTab === tab && chipActive]}
                              accessibilityRole="tab" accessibilityState={{ selected: recommendedTab === tab }}
                              accessibilityLabel={`Show recommended meal ${tab}`}>
                              <Text style={{ fontWeight: '500', color: recommendedTab === tab ? '#205939' : theme.colors.text }}>
                                {tab === 'ingredients' ? 'Ingredients' : tab === 'recipe' ? 'Recipe' : 'Reason'}
                              </Text>
                            </Pressable>
                          ))}
                        </View>

                        <View style={{ marginTop: 12, gap: 8 }}>
                          {recommendedTab === 'ingredients' ? (
                            recommendedMeal.items.map((item, idx) => {
                              const expanded = recommendedExpandedIngredientIndex === idx
                              return (
                                <View
                                  key={`${item.name}-${idx}`}
                                  style={{ borderWidth: 1, borderColor: theme.colors.border, borderRadius: 12, backgroundColor: '#FBFDFC', overflow: 'hidden' }}
                                >
                                  <Pressable
                                    onPress={() => setRecommendedExpandedIngredientIndex(expanded ? null : idx)}
                                    style={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}
                                    accessibilityRole="button"
                                    accessibilityLabel={`${expanded ? 'Collapse' : 'Expand'} ${item.name}`}
                                  >
                                    <View style={{ flex: 1 }}>
                                      <Text style={{ color: theme.colors.text, fontWeight: '500', lineHeight: 22 }}>{item.name}</Text>
                                      <Text style={{ color: theme.colors.muted, marginTop: 3, fontSize: 12 }}>{recommendedIngredientMeta(item)}</Text>
                                      <Text style={{ color: theme.colors.text, marginTop: 4, fontWeight: '500', fontSize: 12 }}>
                                        {item.calories == null ? '—' : formatCalories(item.calories * item.servings, energyUnit)} for this amount
                                      </Text>
                                    </View>
                                    <MaterialCommunityIcons name={expanded ? 'chevron-up' : 'chevron-down'} size={22} color="#6B7280" />
                                  </Pressable>

                                  {expanded ? (
                                    <View style={{ borderTopWidth: 1, borderTopColor: '#E5E7EB', padding: 12, gap: 8 }}>
                                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                        <Pressable
                                          onPress={() => updateRecommendedServing(idx, numberOrZero(item.servings) - 0.25)}
                                          style={[miniSecondaryButton, { minHeight: 44, minWidth: 44 }]}
                                          accessibilityRole="button"
                                          accessibilityLabel={`Reduce ${item.name}`}
                                        >
                                          <Text style={miniSecondaryText}>-</Text>
                                        </Pressable>
                                        <TextInput
                                          accessibilityLabel={`Servings of ${item.name}`}
                                          value={servingInput?.index === idx ? servingInput.text : String(item.servings)}
                                          onChangeText={text => {
                                            if (!/^\d*(?:[.,]\d*)?$/.test(text)) return
                                            const count = Number(text.replace(',', '.'))
                                            if (count > 20) { setRecommendedError('Use up to 20 servings.'); return }
                                            setServingInput({ index: idx, text })
                                            if (text && Number.isFinite(count)) updateRecommendedServing(idx, count)
                                          }}
                                          onBlur={() => setServingInput(null)}
                                          keyboardType="decimal-pad"
                                          style={[inputStyle, { flex: 1, textAlign: 'center' }]}
                                        />
                                        <Pressable
                                          onPress={() => updateRecommendedServing(idx, numberOrZero(item.servings) + 0.25)}
                                          style={[miniSecondaryButton, { minHeight: 44, minWidth: 44 }]}
                                          accessibilityRole="button"
                                          accessibilityLabel={`Increase ${item.name}`}
                                        >
                                          <Text style={miniSecondaryText}>+</Text>
                                        </Pressable>
                                      </View>
                                    </View>
                                  ) : null}
                                </View>
                              )
                            })
                          ) : recommendedTab === 'recipe' ? (
                            (recommendedMeal.recipe?.steps || []).length > 0 ? (
                              (recommendedMeal.recipe?.steps || []).map((step, idx) => (
                                <Text key={`${idx}`} style={{ color: theme.colors.text }}>
                                  {idx + 1}. {step}
                                </Text>
                              ))
                            ) : (
                              <Text style={{ color: theme.colors.muted }}>No recipe steps yet.</Text>
                            )
                          ) : (
                            <Text style={{ color: theme.colors.text }}>{recommendedMeal.why || 'No reason text available.'}</Text>
                          )}
                        </View>
                      </View>
                    </>
                  )
                })()
              : null}

            <View style={{ borderRadius: 14, backgroundColor: theme.colors.card, padding: 18 }}>
              <Text style={{ color: theme.colors.text, fontWeight: '600', fontSize: 16 }}>Previous meals</Text>
              <Text style={{ color: '#6B7280', marginTop: 4 }}>Open a meal to review it for free.</Text>
              <View style={{ marginTop: 12, gap: 8 }}>
                {recommendedHistory.length === 0 ? (
                  <Text style={{ color: '#6B7280' }}>No recommendations generated yet.</Text>
                ) : (
                  recommendedHistory.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        setServingInput(null)
                        setRecommendedMeal(item)
                        recommendationScroll.current?.scrollTo({ y: 0, animated: true })
                        setRecommendedExpandedIngredientIndex(null)
                        setRecommendedTab('ingredients')
                      }}
                      style={{ borderTopWidth: 1, borderColor: '#E5E7EB', paddingVertical: 14 }}
                      accessibilityRole="button"
                      accessibilityLabel={`Open ${item.mealName}`}
                    >
                      <Text style={{ color: theme.colors.text, fontWeight: '600' }}>{item.mealName}</Text>
                      <Text style={{ color: '#6B7280', marginTop: 4, fontSize: 12 }}>{recommendedMealMeta(item)}</Text>
                      <Text style={{ color: '#267245', marginTop: 6, fontWeight: '500' }}>{recommendedMealCalories(item)} kcal</Text>
                    </Pressable>
                  ))
                )}
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        transparent
        visible={recommendedExplainOpen}
        animationType="fade"
        onRequestClose={() => setRecommendedExplainOpen(false)}
      >
        <View style={modalBackdrop}>
          <View style={modalCard}>
            <Text style={modalTitle}>Recommended meal explainer</Text>
            <Text style={{ color: theme.colors.muted, marginTop: 8 }}>
              You will get a suggested meal based on your targets and what you have already eaten today.
            </Text>
            <View style={{ marginTop: 10, borderWidth: 1, borderColor: '#A7F3D0', borderRadius: 10, backgroundColor: '#ECFDF5', padding: 10 }}>
              <Text style={{ color: '#065F46', fontWeight: '500' }}>
                Cost: {recommendedCostCredits} credit{recommendedCostCredits === 1 ? '' : 's'} per recommendation
              </Text>
            </View>
            <View style={{ marginTop: 12, flexDirection: 'row', gap: 8 }}>
              <Pressable
                onPress={() => {
                  void markRecommendedExplainSeen()
                  setRecommendedExplainOpen(false)
                }}
                style={primaryButton}
              >
                <Text style={primaryButtonText}>Continue</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setRecommendedExplainOpen(false)
                  setRecommendedOpen(false)
                }}
                style={secondaryButton}
              >
                <Text style={secondaryButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={combineOpen} animationType="fade" onRequestClose={() => { if (!combining.current) setCombineOpen(false) }}>
        <View style={modalBackdrop}>
          <View style={modalCardLarge}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={modalTitle}>Combine ingredients</Text>
                <Text style={{ color: theme.colors.muted }}>{mealLabel(combineTargetMeal)} · {selectedDate}</Text>
              </View>
              <VoiceAssistantIconButton size={38} iconSize={19} onPress={openVoiceFromFoodOverlay} />
            </View>

            <TextInput
              accessibilityLabel="New meal name" maxLength={160} editable={!combineBusy}
              value={combineName}
              onChangeText={setCombineName}
              placeholder="New meal name"
              placeholderTextColor="#8AA39D"
              style={[inputStyle, { marginTop: 8 }]}
            />

            <ScrollView style={{ marginTop: 10, maxHeight: 280 }}>
              {combineFoods.length === 0 ? (
                <Text style={{ color: theme.colors.muted }}>No entries available.</Text>
              ) : (
                combineFoods.map((entry) => {
                  const selected = combineIds.includes(entry.id)
                  return (
                    <Pressable
                      key={entry.id}
                      disabled={combineBusy}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: selected }}
                      onPress={() => {
                        setCombineIds((prev) =>
                          prev.includes(entry.id) ? prev.filter((id) => id !== entry.id) : [...prev, entry.id],
                        )
                      }}
                      style={{
                        borderBottomWidth: 1,
                        borderColor: selected ? '#267245' : theme.colors.border,
                        paddingVertical: 14, paddingHorizontal: 10,
                        backgroundColor: selected ? '#E8F5EB' : '#fff',
                      }}
                    >
                      <Text style={{ color: theme.colors.text, fontWeight: '500' }}>{selected ? '✓  ' : ''}{entry.name}</Text>
                      <Text style={{ color: theme.colors.muted, marginTop: 2 }}>{formatClockTime(entry.createdAt)} · {entry.nutrients?.calories == null ? 'Energy unknown' : formatCalories(entry.nutrients.calories, energyUnit)}</Text>
                    </Pressable>
                  )
                })
              )}
            </ScrollView>

            <Text style={{ marginTop: 10, color: theme.colors.muted }}>Choose 2 to 20 foods. One meal replaces these entries and is saved in Custom meals.</Text>
            <View style={{ marginTop: 12, gap: 8 }}>
              <Pressable
                onPress={() => void saveCombinedMeal()}
                disabled={combineBusy || combineIds.length < 2 || combineIds.length > 20}
                style={[recipeImportPrimaryButton, { opacity: combineBusy || combineIds.length < 2 || combineIds.length > 20 ? 0.5 : 1 }]}
                accessibilityRole="button"
                accessibilityLabel="Save combined meal"
              >
                <Text style={primaryButtonText}>{combineBusy ? 'Saving…' : `Combine (${combineIds.length})`}</Text>
              </Pressable>
              <Pressable
                onPress={() => { if (!combining.current) setCombineOpen(false) }}
                style={[secondaryButton, { flex: 0, minHeight: 44 }]}
                accessibilityRole="button"
                accessibilityLabel="Cancel combining"
              >
                <Text style={secondaryButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={waterEditOpen} animationType="fade" onRequestClose={() => setWaterEditOpen(false)}>
        <View style={modalBackdrop}>
          <View style={modalCard}>
            <Text style={modalTitle}>Edit water entry</Text>
            <TextInput
              value={waterEditAmount}
              onChangeText={setWaterEditAmount}
              keyboardType="decimal-pad"
              placeholder="Amount"
              placeholderTextColor="#8AA39D"
              style={[inputStyle, { marginTop: 8 }]}
            />
            <View style={{ marginTop: 8, flexDirection: 'row', gap: 8 }}>
              {(['ml', 'l', 'oz'] as const).map((unit) => (
                <Pressable key={unit} onPress={() => setWaterEditUnit(unit)} style={[chip, waterEditUnit === unit && chipActive]}>
                  <Text style={[chipText, waterEditUnit === unit && chipTextActive]}>{unit}</Text>
                </Pressable>
              ))}
            </View>
            <View style={{ marginTop: 12, flexDirection: 'row', gap: 8 }}>
              <Pressable onPress={() => void saveWaterEdit()} style={primaryButton}>
                <Text style={primaryButtonText}>Save</Text>
              </Pressable>
              <Pressable onPress={() => setWaterEditOpen(false)} style={secondaryButton}>
                <Text style={secondaryButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={exerciseOpen} animationType="fade" onRequestClose={() => setExerciseOpen(false)}>
        <View style={modalBackdrop}>
          <View style={modalCardLarge}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Text style={[modalTitle, { flex: 1 }]}>{exerciseEditId ? 'Edit exercise' : 'Add exercise'}</Text>
              <VoiceAssistantIconButton size={38} iconSize={19} onPress={openVoiceFromFoodOverlay} />
            </View>

            <TextInput
              value={exerciseTypeSearch}
              onChangeText={setExerciseTypeSearch}
              placeholder="Search exercise type"
              placeholderTextColor="#8AA39D"
              style={[inputStyle, { marginTop: 8 }]}
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 8 }}>
              <Pressable onPress={() => setExerciseCategoryFilter('')} style={[chip, !exerciseCategoryFilter && chipActive]}>
                <Text style={[chipText, !exerciseCategoryFilter && chipTextActive]}>All categories</Text>
              </Pressable>
              {exerciseCategories.map((category) => (
                <Pressable key={category} onPress={() => setExerciseCategoryFilter(category)} style={[chip, exerciseCategoryFilter === category && chipActive]}>
                  <Text style={[chipText, exerciseCategoryFilter === category && chipTextActive]}>{category}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <ScrollView style={{ marginTop: 8, maxHeight: 130 }}>
              {exerciseTypes.map((item) => {
                const selected = exerciseTypeId === item.id
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setExerciseTypeId(item.id)}
                    style={{
                      borderWidth: 1,
                      borderColor: selected ? '#267245' : theme.colors.border,
                      borderRadius: 10,
                      padding: 8,
                      marginBottom: 6,
                      backgroundColor: selected ? '#E8F5EB' : '#FBFDFC',
                    }}
                  >
                    <Text style={{ color: theme.colors.text, fontWeight: '500', lineHeight: 22 }}>{item.name}</Text>
                    <Text style={{ color: theme.colors.muted }}>{item.category}</Text>
                  </Pressable>
                )
              })}
            </ScrollView>

            <View style={{ marginTop: 8, gap: 8 }}>
              <LabeledNumberInput label="Duration (minutes)" value={exerciseDuration} onChange={setExerciseDuration} />
              <LabeledNumberInput label={`Distance (${exerciseDistanceUnit})`} value={exerciseDistance} onChange={setExerciseDistance} />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable onPress={() => setExerciseDistanceUnit('km')} style={[chip, exerciseDistanceUnit === 'km' && chipActive]}>
                  <Text style={[chipText, exerciseDistanceUnit === 'km' && chipTextActive]}>km</Text>
                </Pressable>
                <Pressable onPress={() => setExerciseDistanceUnit('mi')} style={[chip, exerciseDistanceUnit === 'mi' && chipActive]}>
                  <Text style={[chipText, exerciseDistanceUnit === 'mi' && chipTextActive]}>mi</Text>
                </Pressable>
              </View>
              <TextInput
                value={exerciseStartTime}
                onChangeText={setExerciseStartTime}
                placeholder="Start time (HH:MM)"
                placeholderTextColor="#8AA39D"
                style={inputStyle}
              />
              <TextInput
                value={exerciseCaloriesOverride}
                onChangeText={setExerciseCaloriesOverride}
                keyboardType="decimal-pad"
                placeholder="Optional calories override"
                placeholderTextColor="#8AA39D"
                style={inputStyle}
              />
              <Text style={{ color: theme.colors.muted }}>
                Type: {exerciseTypeName || 'None'} • Preview: {exerciseCaloriesPreview == null ? '—' : formatCalories(exerciseCaloriesPreview, energyUnit)}
              </Text>
            </View>

            <View style={{ marginTop: 12, flexDirection: 'row', gap: 8 }}>
              <Pressable onPress={() => void saveExercise()} style={primaryButton}>
                <Text style={primaryButtonText}>{exerciseEditId ? 'Save changes' : 'Add exercise'}</Text>
              </Pressable>
              <Pressable onPress={() => setExerciseOpen(false)} style={secondaryButton}>
                <Text style={secondaryButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {analysingPhoto ? (
        <View style={{ position: 'absolute', inset: 0, backgroundColor: theme.colors.card, justifyContent: 'center', padding: 24, gap: 20 }}>
          <Image source={{ uri: analysingPhoto }} accessibilityLabel="Selected meal" style={{ width: '100%', maxHeight: '55%', aspectRatio: 1, borderRadius: 16 }} />
          <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
            <ActivityIndicator color="#267245" />
            <Text style={{ color: theme.colors.text, fontSize: 18, fontWeight: '600' }}>Analysing your meal…</Text>
          </View>
          <Text style={{ color: theme.colors.muted, textAlign: 'center', lineHeight: 21 }}>You can check the foods and portions before saving.</Text>
        </View>
      ) : saving ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            backgroundColor: 'rgba(255,255,255,0.35)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View style={{ backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, borderWidth: 1, borderColor: theme.colors.border }}>
            <Text style={{ color: theme.colors.text, fontWeight: '500' }}>Saving...</Text>
          </View>
        </View>
      ) : null}
    </Screen>
  )
}

function CircleMetric({
  value,
  label,
  color,
  unit,
  size = 'normal',
}: {
  value: number | null
  label: string
  color: string
  unit: 'kcal' | 'kj' | 'g'
  size?: 'normal' | 'compact'
}) {
  const compact = size === 'compact'
  const ringSize = compact ? 92 : 110
  const ringBorder = compact ? 6 : 7
  const valueFontSize = compact ? 16 : 18
  const labelFontSize = compact ? 13 : 14
  const display = value == null ? '—' : unit === 'kj' ? Math.round(value * 4.184) : unit === 'kcal' ? Math.round(value) : formatNutrientGrams(value)

  return (
    <View style={{ alignItems: 'center' }}>
      <View
        style={{
          width: ringSize,
          height: ringSize,
          borderRadius: ringSize / 2,
          borderWidth: ringBorder,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#fff',
        }}
      >
        <Text style={{ color: theme.colors.text, fontSize: valueFontSize, fontWeight: '600' }}>{display}</Text>
        <Text style={{ color: '#6B7280', marginTop: 1, fontSize: 14 / 1.4 }}>{unit}</Text>
      </View>
      <Text style={{ marginTop: compact ? 6 : 8, color: theme.colors.muted, fontWeight: '600', fontSize: labelFontSize, textTransform: 'uppercase' }}>
        {label}
      </Text>
    </View>
  )
}

function ProgressRow({
  label,
  value,
  target,
  unit,
}: {
  label: string
  value: number
  target: number
  unit: 'kcal' | 'kj' | 'g'
}) {
  const ratio = target > 0 ? clamp(value / target, 0, 1) : 0
  const displayValue = unit === 'kj' ? Math.round(value * 4.184) : Math.round(value)
  const displayTarget = unit === 'kj' ? Math.round(target * 4.184) : Math.round(target)

  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: theme.colors.text, fontWeight: '600' }}>{label}</Text>
        <Text style={{ color: theme.colors.muted, fontWeight: '600' }}>
          {displayValue}/{displayTarget} {unit}
        </Text>
      </View>
      <View style={{ marginTop: 5, height: 7, borderRadius: 999, backgroundColor: '#E6EFEC', overflow: 'hidden' }}>
        <View style={{ width: `${Math.round(ratio * 100)}%`, height: '100%', backgroundColor: '#267245' }} />
      </View>
    </View>
  )
}

function LabeledNumberInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (next: string) => void
}) {
  return (
    <View>
      <Text style={{ color: theme.colors.text, fontWeight: '600', marginBottom: 4 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType="decimal-pad"
        placeholder="0"
        placeholderTextColor="#8AA39D"
        style={inputStyle}
      />
    </View>
  )
}

function ProfileMenuAction({
  label,
  onPress,
  danger,
}: {
  label: string
  onPress: () => void
  danger?: boolean
}) {
  return (
    <Pressable onPress={onPress} style={{ paddingHorizontal: 12, paddingVertical: 10 }}>
      <Text style={{ color: danger ? '#DC2626' : '#111827', fontWeight: '600' }}>{label}</Text>
    </Pressable>
  )
}

const cardStyle = {
  backgroundColor: theme.colors.card,
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: theme.radius.lg,
  padding: 14,
}

const mealCard = {
  marginHorizontal: 16, marginTop: 10, borderRadius: 18, overflow: 'hidden' as const,
  borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.card,
}
const diaryItem = {
  paddingLeft: 14, paddingRight: 6, paddingVertical: 13, backgroundColor: theme.colors.card,
  borderTopWidth: 1, borderTopColor: theme.colors.border,
}
const diaryIcon = { width: 32, height: 32, marginRight: 12 }
const diaryName = { color: theme.colors.text, fontSize: 16, fontWeight: '600' as const, lineHeight: 22 }
const diaryInfo = {
  marginTop: 5, flexDirection: 'row' as const, alignItems: 'center' as const,
  justifyContent: 'space-between' as const, flexWrap: 'wrap' as const, gap: 6,
}
const diaryMeta = { color: theme.colors.muted, fontSize: 13 }
const diaryEnergy = { color: theme.colors.text, fontSize: 14, fontWeight: '700' as const, fontVariant: ['tabular-nums' as const] }
const diaryActions = { width: 44, height: 44, marginLeft: 4, alignItems: 'center' as const, justifyContent: 'center' as const }

const dateArrowCircle = {
  width: 44,
  height: 44,
  borderRadius: 14,
  backgroundColor: theme.colors.card,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
}

const dateCenterPill = {
  flex: 1,
  marginHorizontal: 10,
  borderRadius: 14,
  backgroundColor: theme.colors.card,
  paddingVertical: 12,
  paddingHorizontal: 14,
  alignItems: 'center' as const,
}

const energyTogglePill = {
  borderRadius: 999,
  paddingHorizontal: 12,
  paddingVertical: 6,
}

const energyTogglePillActive = {
  backgroundColor: theme.colors.card,
}

const energyToggleText = {
  color: '#6B7280',
  fontWeight: '600' as const,
}

const energyToggleTextActive = {
  color: theme.colors.text,
}

const chip = {
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: 2,
  paddingHorizontal: 12,
  paddingVertical: 7,
  backgroundColor: theme.colors.card,
}

const chipActive = {
  borderColor: '#267245',
  backgroundColor: '#E8F5EB',
}

const chipText = {
  color: theme.colors.text,
  fontWeight: '600' as const,
}

const chipTextActive = {
  color: '#267245',
}

const inputStyle = {
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: theme.radius.md,
  backgroundColor: theme.colors.card,
  color: theme.colors.text,
  paddingHorizontal: 12,
  paddingVertical: 10,
  fontWeight: '500' as const,
}

const pillButton = {
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: 999,
  paddingHorizontal: 12,
  paddingVertical: 8,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  backgroundColor: theme.colors.card,
}

const pillButtonText = {
  color: theme.colors.text,
  fontWeight: '500' as const,
}

const modalBackdrop = {
  flex: 1,
  backgroundColor: 'rgba(6, 17, 14, 0.35)',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  padding: 16,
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

const modalTitle = {
  color: theme.colors.text,
  fontSize: 20,
  fontWeight: '600' as const,
}

const entryActionsSheetCard = {
  borderRadius: 26,
  overflow: 'hidden' as const,
  backgroundColor: '#F5F7F9',
  borderWidth: 1,
  borderColor: '#E5E7EB',
}

const entryActionRow = {
  minHeight: 74,
  paddingHorizontal: 16,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 14,
}

const entryActionRowDivider = {
  borderTopWidth: 1,
  borderTopColor: '#D9DEE5',
}

const entryActionText = {
  color: theme.colors.text,
  fontSize: 18,
  fontWeight: '400' as const,
  flex: 1,
}

const modalCancelButton = {
  marginTop: 12,
  alignSelf: 'center' as const,
  paddingHorizontal: 14,
  paddingVertical: 8,
}

const modalCancelText = {
  color: theme.colors.muted,
  fontWeight: '500' as const,
}

const primaryButton = {
  flex: 1,
  minHeight: 46,
  borderRadius: 10,
  backgroundColor: '#267245',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingVertical: 10,
}

const primaryButtonText = {
  color: theme.colors.primaryText,
  fontWeight: '600' as const,
}

const barcodeModalActionButton = {
  flex: 0,
  minHeight: 44,
  alignSelf: 'stretch' as const,
}

const barcodeModalRowActionButton = {
  minHeight: 44,
}

const barcodeScannerScreen = {
  flex: 1,
  backgroundColor: '#000000',
}

const barcodeScannerHeader = {
  minHeight: 66,
  backgroundColor: theme.colors.card,
  borderBottomWidth: 1,
  borderBottomColor: '#E5E7EB',
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  paddingHorizontal: 12,
  paddingBottom: 10,
}

const barcodeScannerHeaderButton = {
  width: 44,
  height: 44,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
}

const barcodeScannerHeaderTitle = {
  color: theme.colors.text,
  fontSize: 18,
  fontWeight: '500' as const,
}

const barcodeCameraArea = {
  flex: 1,
  backgroundColor: '#000000',
  position: 'relative' as const,
  overflow: 'hidden' as const,
}

const barcodeCameraPreview = {
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
}

const barcodeFrameOverlay = {
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 24,
}

const barcodeFrameTextBlock = {
  alignItems: 'center' as const,
  marginBottom: 24,
}

const barcodeOverlayTitle = {
  color: '#FFFFFF',
  fontSize: 22,
  fontWeight: '500' as const,
  textAlign: 'center' as const,
}

const barcodeOverlaySubtitle = {
  color: 'rgba(255,255,255,0.82)',
  fontSize: 14,
  fontWeight: '500' as const,
  textAlign: 'center' as const,
  marginTop: 4,
}

const barcodeScanFrame = {
  width: 288,
  maxWidth: '88%' as const,
  height: 220,
  borderRadius: 22,
  borderWidth: 4,
  borderColor: 'rgba(255,255,255,0.96)',
  backgroundColor: 'rgba(0,0,0,0.12)',
}

const barcodeStatusPill = {
  position: 'absolute' as const,
  left: 0,
  right: 0,
  bottom: 24,
  alignItems: 'center' as const,
}

const barcodeStatusText = {
  overflow: 'hidden' as const,
  borderRadius: 999,
  backgroundColor: 'rgba(0,0,0,0.58)',
  color: '#FFFFFF',
  paddingHorizontal: 12,
  paddingVertical: 5,
  fontSize: 12,
  fontWeight: '500' as const,
}

const barcodePermissionPanel = {
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 28,
  backgroundColor: '#000000',
}

const barcodePermissionButton = {
  marginTop: 16,
  borderRadius: 12,
  backgroundColor: theme.colors.card,
  paddingHorizontal: 18,
  paddingVertical: 11,
}

const barcodePermissionButtonText = {
  color: theme.colors.text,
  fontWeight: '600' as const,
}

const barcodeManualPanel = {
  position: 'absolute' as const,
  left: 16,
  right: 16,
  bottom: 110,
  borderRadius: 18,
  borderWidth: 1,
  borderColor: '#E5E7EB',
  backgroundColor: 'rgba(255,255,255,0.96)',
  padding: 14,
  gap: 10,
}

const barcodeManualTitle = {
  color: theme.colors.text,
  fontSize: 15,
  fontWeight: '500' as const,
}

const barcodeManualRow = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 8,
}

const barcodeManualInput = {
  flex: 1,
  minHeight: 42,
  borderRadius: 10,
  borderWidth: 1,
  borderColor: '#D1D5DB',
  backgroundColor: theme.colors.card,
  color: theme.colors.text,
  paddingHorizontal: 12,
  fontSize: 16,
  fontWeight: '500' as const,
}

const barcodeManualSearchButton = {
  minHeight: 46,
  borderRadius: 10,
  backgroundColor: '#267245',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 16,
}

const barcodeManualSearchText = {
  color: theme.colors.primaryText,
  fontWeight: '600' as const,
}

const barcodeManualCancelText = {
  color: '#6B7280',
  fontSize: 12,
  fontWeight: '500' as const,
  textDecorationLine: 'underline' as const,
}

const barcodeProductPanel = {
  position: 'absolute' as const,
  left: 16,
  right: 16,
  bottom: 110,
  borderRadius: 18,
  borderWidth: 1,
  borderColor: '#E5E7EB',
  backgroundColor: 'rgba(255,255,255,0.96)',
  padding: 14,
}

const barcodeProductTitle = {
  color: theme.colors.text,
  fontSize: 16,
  fontWeight: '600' as const,
}

const barcodeProductMeta = {
  color: '#6B7280',
  marginTop: 4,
  fontWeight: '600' as const,
}

const barcodeProductButton = {
  marginTop: 10,
  minHeight: 44,
  borderRadius: 10,
  backgroundColor: '#267245',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
}

const barcodeProductButtonText = {
  color: theme.colors.primaryText,
  fontWeight: '600' as const,
}

const barcodeBottomBar = {
  backgroundColor: '#F5F5F4',
  borderTopWidth: 1,
  borderTopColor: '#E5E7EB',
  paddingTop: 14,
  paddingHorizontal: 24,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-evenly' as const,
  gap: 24,
}

const barcodeBottomAction = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 8,
  paddingHorizontal: 10,
  paddingVertical: 8,
}

const barcodeBottomActionText = {
  color: theme.colors.text,
  fontSize: 13,
  fontWeight: '600' as const,
  textTransform: 'uppercase' as const,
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
  fontWeight: '500' as const,
}

const favoriteActionPrimaryButton = {
  minHeight: 46,
  borderRadius: 10,
  backgroundColor: '#267245',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 14,
  paddingVertical: 12,
}

const favoriteActionPrimaryText = {
  color: theme.colors.primaryText,
  fontWeight: '600' as const,
  fontSize: 15,
}

const favoriteActionSecondaryButton = {
  minHeight: 46,
  borderRadius: 10,
  borderWidth: 1,
  borderColor: theme.colors.border,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 14,
  paddingVertical: 12,
  backgroundColor: theme.colors.card,
}

const favoriteActionSecondaryText = {
  color: theme.colors.text,
  fontWeight: '500' as const,
  fontSize: 15,
}

const miniPrimaryButton = {
  minHeight: 44,
  justifyContent: 'center' as const,
  alignItems: 'center' as const,
  borderRadius: 10,
  backgroundColor: '#267245',
  paddingHorizontal: 10,
  paddingVertical: 8,
}

const miniPrimaryText = {
  color: theme.colors.primaryText,
  fontWeight: '500' as const,
}

const miniSecondaryButton = {
  borderRadius: 2,
  borderWidth: 1,
  borderColor: theme.colors.border,
  paddingHorizontal: 10,
  paddingVertical: 8,
}

const miniSecondaryText = {
  get color() { return theme.colors.text },
  fontWeight: '600' as const,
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
  fontWeight: '600' as const,
}

const foodChoiceButton = {
  flex: 1,
  minWidth: 0,
  minHeight: 44,
  borderWidth: 1,
  borderColor: '#D1D5DB',
  borderRadius: 2,
  backgroundColor: '#FFFFFF',
  paddingHorizontal: 6,
  paddingVertical: 10,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
}
const foodChoiceText = {
  color: '#374151',
  fontSize: 12,
  fontWeight: '500' as const,
  textAlign: 'center' as const,
}

const foodChoiceActive = { borderColor: '#059669', backgroundColor: '#059669' }
const foodChoiceTextActive = { color: '#FFFFFF' }
