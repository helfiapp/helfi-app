'use client'

import MedicalNotice from '@/components/MedicalNotice'
import { FormEvent, KeyboardEvent, useEffect, useLayoutEffect, useMemo, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { useSession, signOut, getSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { formatChatContent } from '@/lib/chatFormatting'
import AiConsentModal, { hasSavedAiConsent, saveAiConsent } from '@/components/AiConsentModal'
import UsageMeter from '@/components/UsageMeter'
import NutrientCards from '@/components/food/NutrientCards'
import PractitionerRecommendations from '@/components/PractitionerRecommendations'
import { useUserData } from '@/components/providers/UserDataProvider'
import { UserIcon } from '@heroicons/react/24/outline'

interface VoiceChatContext {
  symptoms?: string[]
  duration?: string
  notes?: string
  analysisResult?: any
  issueSlug?: string
  section?: string
  // Optional: summary of a specific health tip to keep the AI focused on that advice
  healthTipSummary?: string
  healthTipTitle?: string
  healthTipCategory?: string
  healthTipSuggestedQuestions?: string[]
}

interface VoiceChatProps {
  context?: VoiceChatContext
  onCostEstimate?: (cost: number) => void
  className?: string
  onExit?: () => void
  startExpanded?: boolean
  hideExpandToggle?: boolean
  entryContext?: 'general' | 'food'
  selectedDate?: string
  openHistoryOnLoad?: boolean
  initialInput?: string
}

type ChatMessage = { role: 'user' | 'assistant'; content: string }
type ChatThread = { id: string; title: string | null; chargedOnce: boolean; createdAt: string; updatedAt: string }
type PhotoMode = 'inventory' | 'menu' | 'meal' | 'label'
type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snacks' | 'uncategorized'

type ParsedFoodOption = {
  key: string
  index: number
  title: string
  ingredients: string[]
  steps: string[]
  category: MealCategory
  servings: number | null
  prepMinutes: number | null
  cookMinutes: number | null
}

type FoodMacroValues = {
  calories: number | null
  protein: number | null
  carbs: number | null
  fat: number | null
  fiber: number | null
  sugar: number | null
}

type FoodMacroSnapshot = {
  current: FoodMacroValues | null
  targets: FoodMacroValues | null
  after: FoodMacroValues | null
}

const MEAL_OPTIONS_JSON_START = '[[MEAL_OPTIONS_JSON]]'
const MEAL_OPTIONS_JSON_END = '[[/MEAL_OPTIONS_JSON]]'

const isIsoDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || '').trim())
const buildTodayIso = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const stripOuterBold = (value: string) => {
  const v = String(value || '').trim()
  if (v.startsWith('**') && v.endsWith('**') && v.length > 4) return v.slice(2, -2).trim()
  return v
}

const inferCategoryFromMealTitle = (title: string): MealCategory => {
  const t = String(title || '').toLowerCase()
  if (
    /(breakfast|oat|porridge|omelette|omelet|toast|pancake|waffle|yogurt bowl|smoothie bowl|granola)/i.test(t)
  ) {
    return 'breakfast'
  }
  if (/(snack|protein bar|trail mix|popcorn|nuts|apple slices|fruit cup)/i.test(t)) return 'snacks'
  if (/(lunch|salad|sandwich|wrap|bowl)/i.test(t)) return 'lunch'
  if (/(dinner|steak|curry|stir fry|chili|pasta|roast|salmon|chicken breast)/i.test(t)) return 'dinner'
  return 'uncategorized'
}

const normalizeMealCategory = (raw: any): MealCategory => {
  const v = String(raw || '').toLowerCase().trim()
  if (!v) return 'uncategorized'
  if (v.includes('breakfast')) return 'breakfast'
  if (v.includes('lunch')) return 'lunch'
  if (v.includes('dinner')) return 'dinner'
  if (v.includes('snack')) return 'snacks'
  if (v.includes('uncat') || v.includes('other')) return 'uncategorized'
  return 'uncategorized'
}

const toPositiveNumberOrNull = (raw: any) => {
  const n = Number(raw)
  return Number.isFinite(n) && n > 0 ? n : null
}

const normalizeIngredientToken = (raw: string) => {
  const value = String(raw || '')
    .replace(/^[\s•*\-–—]+/, '')
    .replace(/^\d+\.\s+/, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!value) return ''
  return value
}

const splitTitleIntoIngredients = (title: string) => {
  const cleaned = String(title || '')
    .replace(/\((.*?)\)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) return []
  const chunks = cleaned
    .split(/\s+\+\s+|\s+&\s+|\s+with\s+|,\s+(?=[a-z0-9])/i)
    .map((part) => normalizeIngredientToken(part))
    .filter(Boolean)
  const unique = Array.from(new Set(chunks.map((item) => item.toLowerCase()))).map((key) =>
    chunks.find((item) => item.toLowerCase() === key) || '',
  )
  return unique.filter(Boolean).slice(0, 12)
}

const isRecipeIngredientHeader = (line: string) =>
  /^(ingredients?|you(?:'|’)ll need|what you(?:'|’)ll need|shopping list)\b[:\-]?\s*$/i.test(
    String(line || '').trim(),
  )

const isRecipeStepHeader = (line: string) =>
  /^(instructions?|directions?|method|steps?|how to (make|cook|prepare))\b[:\-]?\s*$/i.test(
    String(line || '').trim(),
  )

const cleanRecipeTitle = (line: string) =>
  String(line || '')
    .replace(/^recipe[:\-]?\s*/i, '')
    .replace(/^here(?:'|’)s\s+(?:a|the)\s+/i, '')
    .replace(/[.!?]+$/, '')
    .trim()

const isRecipeSignalLine = (line: string) => {
  const normalized = String(line || '').toLowerCase()
  if (!normalized) return false
  return (
    normalized.includes('ingredient') ||
    normalized.includes('instruction') ||
    normalized.includes('directions') ||
    normalized.includes('method') ||
    normalized.includes('step') ||
    normalized.includes('cook') ||
    normalized.includes('serve') ||
    normalized.includes('stir') ||
    normalized.includes('simmer') ||
    normalized.includes('bake') ||
    normalized.includes('saute')
  )
}

const clampServingCount = (value: number) => {
  if (!Number.isFinite(value)) return 1
  return Math.max(1, Math.min(12, Math.round(value)))
}

const parseServingCountFromText = (text: string): number | null => {
  const raw = String(text || '')
  if (!raw) return null

  const rangeMatch =
    raw.match(/\b(?:serves?|servings?)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:to|-)\s*(\d+(?:\.\d+)?)/i) ||
    raw.match(/\b(\d+(?:\.\d+)?)\s*(?:to|-)\s*(\d+(?:\.\d+)?)\s*servings?\b/i)
  if (rangeMatch) {
    const first = Number(rangeMatch[1])
    const second = Number(rangeMatch[2])
    if (Number.isFinite(first) && Number.isFinite(second) && first > 0 && second > 0) {
      return clampServingCount((first + second) / 2)
    }
  }

  const singleMatch =
    raw.match(/\b(?:serves?|servings?)\s*[:\-]?\s*(\d+(?:\.\d+)?)/i) ||
    raw.match(/\bfor\s+(\d+(?:\.\d+)?)\s+(?:people|servings?)\b/i) ||
    raw.match(/\b(\d+(?:\.\d+)?)\s+servings?\b/i)
  if (!singleMatch) return null
  const value = Number(singleMatch[1])
  if (!Number.isFinite(value) || value <= 0) return null
  return clampServingCount(value)
}

const parseApproxRecipeCaloriesFromText = (text: string): number | null => {
  const match = String(text || '').match(/(-?\d+(?:\.\d+)?)\s*kcal\b/i)
  if (!match) return null
  const value = Number(match[1])
  if (!Number.isFinite(value) || value <= 0) return null
  return value
}

function VoiceChatProfileMenu() {
  const { data: session } = useSession()
  const { profileImage } = useUserData()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const hasProfileImage = !!(profileImage || session?.user?.image)
  const userImage = (profileImage || session?.user?.image || '') as string
  const userName = session?.user?.name || 'User'

  const handleSignOut = async () => {
    if (typeof window !== 'undefined' && session?.user?.id) {
      localStorage.removeItem(`profileImage_${session.user.id}`)
      localStorage.removeItem(`cachedProfileImage_${session.user.id}`)
    }
    await signOut({ callbackUrl: '/auth/signin' })
  }

  useEffect(() => {
    if (!session?.user?.id) return
    let mounted = true
    const loadUnread = async () => {
      try {
        const res = await fetch('/api/notifications/unread-count', { cache: 'no-store' as any })
        if (!res.ok) return
        const data = await res.json().catch(() => ({}))
        if (!mounted) return
        const count = typeof data?.count === 'number' ? data.count : 0
        setUnreadCount(Number.isFinite(count) ? count : 0)
      } catch {
        // ignore
      }
    }

    loadUnread()
    const handleRefresh = () => loadUnread()
    window.addEventListener('focus', handleRefresh)
    window.addEventListener('notifications:refresh', handleRefresh)
    return () => {
      mounted = false
      window.removeEventListener('focus', handleRefresh)
      window.removeEventListener('notifications:refresh', handleRefresh)
    }
  }, [session?.user?.id])

  if (!session?.user) return null

  return (
    <div className="relative dropdown-container shrink-0" id="voice-chat-profile-dropdown">
      <button
        type="button"
        onClick={() => setDropdownOpen((value) => !value)}
        className="flex h-10 w-10 items-center justify-center focus:outline-none"
        aria-label="Open profile menu"
      >
        <div className="relative">
          {hasProfileImage ? (
            <Image
              src={userImage}
              alt="Profile"
              width={40}
              height={40}
              className="h-10 w-10 rounded-full border-2 border-helfi-green object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-helfi-green shadow-sm">
              <UserIcon className="h-6 w-6 text-white" aria-hidden="true" />
            </div>
          )}
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white shadow">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </div>
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-gray-100 bg-white py-2 shadow-lg animate-fade-in">
          <div className="flex items-center border-b border-gray-100 px-4 py-3">
            {hasProfileImage ? (
              <Image
                src={userImage}
                alt="Profile"
                width={40}
                height={40}
                className="mr-3 h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-full bg-helfi-green">
                <UserIcon className="h-6 w-6 text-white" aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0">
              <div className="truncate font-semibold text-gray-900">{userName}</div>
              <div className="truncate text-xs text-gray-500">{session?.user?.email || 'user@email.com'}</div>
            </div>
          </div>
          <Link href="/profile" className="block px-4 py-2 text-gray-700 hover:bg-gray-50" onClick={() => setDropdownOpen(false)}>
            Profile
          </Link>
          <Link href="/account" className="block px-4 py-2 text-gray-700 hover:bg-gray-50" onClick={() => setDropdownOpen(false)}>
            Account Settings
          </Link>
          <Link href="/profile/image" className="block px-4 py-2 text-gray-700 hover:bg-gray-50" onClick={() => setDropdownOpen(false)}>
            Upload/Change Profile Photo
          </Link>
          <Link href="/billing" className="block px-4 py-2 text-gray-700 hover:bg-gray-50" onClick={() => setDropdownOpen(false)}>
            Subscription & Billing
          </Link>
          <Link href="/notifications" className="block px-4 py-2 text-gray-700 hover:bg-gray-50" onClick={() => setDropdownOpen(false)}>
            Notifications
          </Link>
          <Link href="/privacy" className="block px-4 py-2 text-gray-700 hover:bg-gray-50" onClick={() => setDropdownOpen(false)}>
            Privacy Settings
          </Link>
          <Link href="/support" className="block px-4 py-2 text-gray-700 hover:bg-gray-50" onClick={() => setDropdownOpen(false)}>
            Help & Support
          </Link>
          <div className="my-2 border-t border-gray-100" />
          <button
            type="button"
            onClick={handleSignOut}
            className="block w-full px-4 py-2 text-left font-semibold text-red-600 hover:bg-gray-50"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  )
}

const resolveRecipeServingCount = (params: {
  text: string
  title: string
  ingredientsCount: number
  seed?: number | null
}) => {
  const text = String(params.text || '')
  const title = String(params.title || '')
  const context = `${title}\n${text}`
  const explicit = parseServingCountFromText(text) || parseServingCountFromText(title)
  if (explicit) return explicit
  if (/\b(single serve|single-serving|for one|one serving)\b/i.test(context)) return 1

  let estimate =
    Number.isFinite(Number(params.seed)) && Number(params.seed) > 0 ? clampServingCount(Number(params.seed)) : 1

  const calories = parseApproxRecipeCaloriesFromText(text)
  if (calories !== null) {
    if (calories >= 2200) estimate = Math.max(estimate, 4)
    else if (calories >= 1500) estimate = Math.max(estimate, 3)
    else if (calories >= 900) estimate = Math.max(estimate, 2)
  }

  const count = Number(params.ingredientsCount)
  if (Number.isFinite(count) && count > 0) {
    if (count >= 10) estimate = Math.max(estimate, 4)
    else if (count >= 7) estimate = Math.max(estimate, 3)
    else if (count >= 4) estimate = Math.max(estimate, 2)
  }

  if (estimate < 2 && /\b(pasta|alfredo|curry|stir fry|soup|chili|salad|roast|casserole)\b/i.test(context)) {
    estimate = 2
  }

  return clampServingCount(estimate)
}

const parseSingleRecipeOptionFromText = (text: string): ParsedFoodOption | null => {
  const lines = String(text || '')
    .replace(/\r/g, '')
    .split('\n')
    .map((line) => stripOuterBold(line).trim())
    .filter(Boolean)
  if (lines.length === 0) return null

  const hasRecipeSignal = lines.some((line) => isRecipeSignalLine(line))
  if (!hasRecipeSignal) return null

  let inferredTitle = ''
  for (const line of lines) {
    if (isRecipeIngredientHeader(line) || isRecipeStepHeader(line)) break
    if (/^(current totals|targets|macros|after eating|servings?|serves|option\s+\d+):/i.test(line)) continue
    if (/^\d+[.)]\s+/.test(line)) continue
    if (/^[-•*]\s+/.test(line)) continue
    if (line.length < 4) continue
    inferredTitle = cleanRecipeTitle(line)
    break
  }

  const ingredients: string[] = []
  const steps: string[] = []
  let inIngredients = false
  let inSteps = false
  let sawNumberedStep = false

  for (const rawLine of lines) {
    const line = String(rawLine || '').trim()
    if (!line) continue
    if (isRecipeIngredientHeader(line)) {
      inIngredients = true
      inSteps = false
      continue
    }
    if (isRecipeStepHeader(line)) {
      inSteps = true
      inIngredients = false
      continue
    }

    const numbered = line.match(/^(\d+)[.)]\s+(.+)$/)
    if (numbered) {
      sawNumberedStep = true
      inSteps = true
      inIngredients = false
      const stepLine = normalizeIngredientToken(numbered[2])
      if (stepLine) steps.push(stepLine)
      continue
    }

    const bullet = line.match(/^[-•*]\s+(.+)$/)
    if (bullet) {
      const bulletLine = normalizeIngredientToken(bullet[1])
      if (!bulletLine) continue
      if (inSteps) {
        steps.push(bulletLine)
      } else if (inIngredients || !sawNumberedStep) {
        ingredients.push(bulletLine)
      }
      continue
    }

    if (inIngredients) {
      ingredients.push(normalizeIngredientToken(line))
      continue
    }
    if (inSteps) {
      steps.push(normalizeIngredientToken(line))
    }
  }

  const uniqueIngredients = Array.from(new Set(ingredients.map((line) => line.toLowerCase())))
    .map((key) => ingredients.find((line) => line.toLowerCase() === key) || '')
    .filter(Boolean)
    .slice(0, 60)
  const cleanSteps = steps.map((line) => normalizeIngredientToken(line)).filter(Boolean).slice(0, 30)

  if (uniqueIngredients.length < 2 || cleanSteps.length < 2) return null

  const title = inferredTitle || 'Custom meal recipe'
  const servings = resolveRecipeServingCount({
    text,
    title,
    ingredientsCount: uniqueIngredients.length,
  })
  return {
    key: `option-1-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    index: 1,
    title,
    ingredients: uniqueIngredients,
    steps: cleanSteps,
    category: inferCategoryFromMealTitle(title),
    servings,
    prepMinutes: null,
    cookMinutes: null,
  }
}

const EMPTY_FOOD_MACROS: FoodMacroValues = {
  calories: null,
  protein: null,
  carbs: null,
  fat: null,
  fiber: null,
  sugar: null,
}

const hasAnyFoodMacroValues = (values: FoodMacroValues | null) =>
  Boolean(
    values &&
      (values.calories != null ||
        values.protein != null ||
        values.carbs != null ||
        values.fat != null ||
        values.fiber != null ||
        values.sugar != null),
  )

const parseFoodMacroValuesFromText = (line: string): FoodMacroValues => {
  const text = String(line || '')
  const pick = (regex: RegExp) => {
    const match = text.match(regex)
    if (!match) return null
    const value = Number(match[1])
    return Number.isFinite(value) ? value : null
  }
  return {
    calories: pick(/(-?\d+(?:\.\d+)?)\s*kcal/i),
    protein: pick(/(-?\d+(?:\.\d+)?)\s*g\s*protein/i),
    carbs: pick(/(-?\d+(?:\.\d+)?)\s*g\s*carbs?/i),
    fat: pick(/(-?\d+(?:\.\d+)?)\s*g\s*fat/i),
    fiber: pick(/(-?\d+(?:\.\d+)?)\s*g\s*(?:fiber|fibre)/i),
    sugar: pick(/(-?\d+(?:\.\d+)?)\s*g\s*sugar/i),
  }
}

const mergeFoodMacroValues = (base: FoodMacroValues | null, patch: FoodMacroValues): FoodMacroValues | null => {
  if (!hasAnyFoodMacroValues(patch)) return base
  const seed = base || EMPTY_FOOD_MACROS
  return {
    calories: patch.calories ?? seed.calories,
    protein: patch.protein ?? seed.protein,
    carbs: patch.carbs ?? seed.carbs,
    fat: patch.fat ?? seed.fat,
    fiber: patch.fiber ?? seed.fiber,
    sugar: patch.sugar ?? seed.sugar,
  }
}

const parseFoodMacroSnapshot = (content: string): FoodMacroSnapshot | null => {
  const lines = String(content || '')
    .replace(/\r/g, '')
    .split('\n')
    .map((line) => stripOuterBold(line).trim())
    .filter(Boolean)

  let current: FoodMacroValues | null = null
  let targets: FoodMacroValues | null = null
  let after: FoodMacroValues | null = null
  let active: 'current' | 'targets' | 'after' | null = null

  for (const rawLine of lines) {
    const line = rawLine.replace(/^[•*\-]\s+/, '').trim()
    if (!line) continue

    const currentHeader = line.match(/^Current totals:\s*(.*)$/i)
    if (currentHeader) {
      current = mergeFoodMacroValues(current, parseFoodMacroValuesFromText(currentHeader[1] || ''))
      active = 'current'
      continue
    }

    const targetsHeader = line.match(/^Targets:\s*(.*)$/i)
    if (targetsHeader) {
      targets = mergeFoodMacroValues(targets, parseFoodMacroValuesFromText(targetsHeader[1] || ''))
      active = 'targets'
      continue
    }

    const afterHeader = line.match(/^After eating:\s*(.*)$/i)
    if (afterHeader) {
      after = mergeFoodMacroValues(after, parseFoodMacroValuesFromText(afterHeader[1] || ''))
      active = 'after'
      continue
    }

    if (/^(option\s+\d+:|recipe:|ingredients?:|steps?:|macros:)/i.test(line)) {
      active = null
      continue
    }

    if (active) {
      const parsed = parseFoodMacroValuesFromText(line)
      if (active === 'current') current = mergeFoodMacroValues(current, parsed)
      if (active === 'targets') targets = mergeFoodMacroValues(targets, parsed)
      if (active === 'after') after = mergeFoodMacroValues(after, parsed)
    }
  }

  if (!hasAnyFoodMacroValues(targets)) return null
  if (!hasAnyFoodMacroValues(current) && !hasAnyFoodMacroValues(after)) return null

  return { current, targets, after }
}

const stripFoodMacroSummaryFromDisplay = (content: string): string => {
  const lines = String(content || '').replace(/\r/g, '').split('\n')
  const keptLines: string[] = []
  let inMacroBlock = false

  for (const rawLine of lines) {
    const line = String(rawLine || '')
    const trimmed = stripOuterBold(line).trim()
    if (!trimmed) {
      if (!inMacroBlock) keptLines.push(line)
      continue
    }

    const normalized = trimmed.replace(/^[•*\-]\s+/, '').trim()
    const isMacroHeader = /^(current totals|targets|after eating|macros(?:\s*\([^)]+\))?|consumed|remaining)\s*:/i.test(
      normalized,
    )
    const isBoundary = /^(option\s+\d+:|recipe:|ingredients?:|steps?:|directions?:|method:|servings?:|serves\b)/i.test(
      normalized,
    )
    const isMacroLine = hasAnyFoodMacroValues(parseFoodMacroValuesFromText(normalized))

    if (isMacroHeader) {
      inMacroBlock = true
      continue
    }

    if (inMacroBlock) {
      if (isBoundary) {
        inMacroBlock = false
        keptLines.push(line)
        continue
      }
      if (isMacroLine) continue
      inMacroBlock = false
      keptLines.push(line)
      continue
    }

    keptLines.push(line)
  }

  return keptLines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

const parseQuotedStringArray = (raw: string) => {
  const out: string[] = []
  const rx = /"((?:\\.|[^"\\])*)"/g
  let match: RegExpExecArray | null = null
  while ((match = rx.exec(String(raw || '')))) {
    try {
      out.push(String(JSON.parse(`"${match[1]}"`) || '').trim())
    } catch {
      out.push(String(match[1] || '').trim())
    }
  }
  return out.filter(Boolean)
}

const safeParseJson = (raw: string) => {
  const cleaned = String(raw || '')
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim()
  if (!cleaned) return null
  const tryParse = (value: string) => {
    try {
      return JSON.parse(value)
    } catch {
      return null
    }
  }
  const direct = tryParse(cleaned)
  if (direct) return direct
  const noTrailingCommas = cleaned.replace(/,\s*([}\]])/g, '$1')
  const retry = tryParse(noTrailingCommas)
  if (retry) return retry
  const firstBrace = cleaned.indexOf('{')
  if (firstBrace >= 0) {
    let depth = 0
    for (let i = firstBrace; i < cleaned.length; i += 1) {
      const ch = cleaned[i]
      if (ch === '{') depth += 1
      if (ch === '}') depth -= 1
      if (depth === 0) {
        const candidate = cleaned.slice(firstBrace, i + 1)
        const extracted = tryParse(candidate)
        if (extracted) return extracted
        break
      }
    }
  }
  return null
}
const parseStructuredFoodOptions = (raw: any): ParsedFoodOption[] => {
  const source = Array.isArray(raw) ? raw : Array.isArray(raw?.options) ? raw.options : []
  return source
    .map((entry: any, idx: number) => {
      const title = String(entry?.title || entry?.mealName || '').trim()
      if (!title) return null
      const indexRaw = Number(entry?.optionNumber ?? entry?.index ?? idx + 1)
      const index = Number.isFinite(indexRaw) && indexRaw > 0 ? Math.round(indexRaw) : idx + 1
      const ingredients = Array.isArray(entry?.ingredients)
        ? entry.ingredients.map((line: any) => normalizeIngredientToken(String(line || ''))).filter(Boolean).slice(0, 60)
        : []
      const steps = Array.isArray(entry?.steps)
        ? entry.steps.map((line: any) => normalizeIngredientToken(String(line || ''))).filter(Boolean).slice(0, 30)
        : []
      return {
        key: `option-${index}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        index,
        title,
        ingredients: ingredients.length > 0 ? ingredients : splitTitleIntoIngredients(title),
        steps: steps.length > 0 ? steps : [`Assemble ${title}.`],
        category: normalizeMealCategory(entry?.category || inferCategoryFromMealTitle(title)),
        servings: toPositiveNumberOrNull(entry?.servings),
        prepMinutes: toPositiveNumberOrNull(entry?.prepMinutes),
        cookMinutes: toPositiveNumberOrNull(entry?.cookMinutes),
      } as ParsedFoodOption
    })
    .filter((entry: ParsedFoodOption | null): entry is ParsedFoodOption => Boolean(entry))
}

const parseLooseStructuredFoodOptions = (raw: string): ParsedFoodOption[] => {
  const options: ParsedFoodOption[] = []
  const text = String(raw || '').replace(/\r/g, '')
  const rx =
    /"optionNumber"\s*:\s*(\d+)[\s\S]*?"title"\s*:\s*"([^"]+)"[\s\S]*?"category"\s*:\s*"([^"]*)"[\s\S]*?"servings"\s*:\s*(null|-?\d+(?:\.\d+)?)?[\s\S]*?"prepMinutes"\s*:\s*(null|-?\d+(?:\.\d+)?)?[\s\S]*?"cookMinutes"\s*:\s*(null|-?\d+(?:\.\d+)?)?[\s\S]*?"ingredients"\s*:\s*\[([\s\S]*?)\][\s\S]*?"steps"\s*:\s*\[([\s\S]*?)\]/gi
  let match: RegExpExecArray | null = null
  while ((match = rx.exec(text))) {
    const indexRaw = Number(match[1])
    const title = String(match[2] || '').trim()
    if (!title) continue
    const ingredients = parseQuotedStringArray(match[7]).map((line) => normalizeIngredientToken(line)).filter(Boolean)
    const steps = parseQuotedStringArray(match[8]).map((line) => normalizeIngredientToken(line)).filter(Boolean)
    options.push({
      key: `option-${indexRaw}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      index: Number.isFinite(indexRaw) && indexRaw > 0 ? Math.round(indexRaw) : options.length + 1,
      title,
      ingredients: ingredients.length > 0 ? ingredients : splitTitleIntoIngredients(title),
      steps: steps.length > 0 ? steps : [`Assemble ${title}.`],
      category: normalizeMealCategory(match[3]),
      servings: toPositiveNumberOrNull(match[4]),
      prepMinutes: toPositiveNumberOrNull(match[5]),
      cookMinutes: toPositiveNumberOrNull(match[6]),
    })
  }
  return options
}
// PROTECTED: FOOD_CHAT_PARSE_AND_FALLBACK START
const parseFoodAssistantResponse = (
  content: string,
): { displayContent: string; options: ParsedFoodOption[] } => {
  const raw = String(content || '')
  const start = raw.indexOf(MEAL_OPTIONS_JSON_START)
  const end = start >= 0 ? raw.indexOf(MEAL_OPTIONS_JSON_END, start + MEAL_OPTIONS_JSON_START.length) : -1
  let displayContent = raw
  let structuredOptions: ParsedFoodOption[] = []

  if (start >= 0) {
    const hasEndMarker = end > start
    const before = raw.slice(0, start).trimEnd()
    const after = hasEndMarker ? raw.slice(end + MEAL_OPTIONS_JSON_END.length).trimStart() : ''
    displayContent = `${before}${before && after ? '\n\n' : ''}${after}`.trim()
    const jsonRaw = raw
      .slice(start + MEAL_OPTIONS_JSON_START.length, hasEndMarker ? end : raw.length)
      .trim()
    if (jsonRaw) {
      structuredOptions = parseStructuredFoodOptions(safeParseJson(jsonRaw))
      if (structuredOptions.length === 0) {
        structuredOptions = parseLooseStructuredFoodOptions(jsonRaw)
      }
    }
  }

  displayContent = displayContent
    .replaceAll(MEAL_OPTIONS_JSON_START, '')
    .replaceAll(MEAL_OPTIONS_JSON_END, '')
    .trim()
  if (structuredOptions.length === 1) {
    const option = structuredOptions[0]
    const resolvedServings = resolveRecipeServingCount({
      text: displayContent,
      title: option.title,
      ingredientsCount: option.ingredients.length,
      seed: option.servings,
    })
    structuredOptions = [{ ...option, servings: resolvedServings }]
  }
  if (structuredOptions.length > 0) {
    return { displayContent, options: structuredOptions }
  }

  const lines = displayContent
    .split('\n')
    .map((line) => stripOuterBold(line).trim())
    .filter(Boolean)

  const options: Array<{ index: number; title: string; detailLines: string[] }> = []
  let current: { index: number; title: string; detailLines: string[] } | null = null

  for (const line of lines) {
    const optionMatch = line.match(/^Option\s+(\d+):\s*(.+)$/i)
    if (optionMatch) {
      if (current) options.push(current)
      current = {
        index: Number(optionMatch[1]),
        title: String(optionMatch[2] || '').trim(),
        detailLines: [],
      }
      continue
    }
    if (current) current.detailLines.push(line)
  }
  if (current) options.push(current)

  const fallbackOptions = options
    .map((opt) => {
      const nonMacroLines = opt.detailLines.filter((line) => !/^(Macros|After eating)\s*:/i.test(line))
      const bulletIngredients = nonMacroLines
        .map((line) => {
          const bullet = line.match(/^[-•*]\s+(.+)$/)
          return bullet ? normalizeIngredientToken(bullet[1]) : ''
        })
        .filter(Boolean)
      const titleIngredients = splitTitleIntoIngredients(opt.title)
      const ingredients = bulletIngredients.length > 0 ? bulletIngredients.slice(0, 20) : titleIngredients
      const steps = nonMacroLines
        .map((line) => {
          const numbered = line.match(/^\d+\.\s+(.+)$/)
          return numbered ? normalizeIngredientToken(numbered[1]) : ''
        })
        .filter(Boolean)
      return {
        key: `option-${opt.index}-${String(opt.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        index: opt.index,
        title: opt.title,
        ingredients,
        steps: steps.length > 0 ? steps : [`Assemble ${opt.title}.`],
        category: inferCategoryFromMealTitle(opt.title),
        servings: 1,
        prepMinutes: null,
        cookMinutes: null,
      }
    })
    .filter((opt) => opt.title.length > 0)

  if (fallbackOptions.length > 0) {
    return { displayContent, options: fallbackOptions }
  }

  const singleRecipeOption = parseSingleRecipeOptionFromText(displayContent)
  if (singleRecipeOption) {
    return { displayContent, options: [singleRecipeOption] }
  }

  return { displayContent, options: [] }
}
// PROTECTED: FOOD_CHAT_PARSE_AND_FALLBACK END

type DiaryReview = {
  id: string
  actorId: string
  localDate: string
  timeZone: string
  selectedLocalDate?: string
  draft?: { assistantPlan: { reviewId: string }; summary: string }
  operation?: string
  message?: string
  charged?: number
  savedDate?: string
  uncertain?: boolean
}

async function requestDiaryReview(entry: DiaryReview, action: 'prepare' | 'save' | 'cancel', text: string, signal: AbortSignal): Promise<DiaryReview | null> {
  const { id, actorId, localDate, timeZone, selectedLocalDate, draft } = entry
  const saving = action === 'save'
  if (entry.savedDate || entry.uncertain || (saving && (!draft || text.trim())) || (action === 'prepare' && !text.trim())) throw Error('Check the current entry first.')
  const headers = { 'Content-Type': 'application/json', 'x-helfi-voice-capabilities': 'general-assistant-v1' }
  if (action === 'cancel') {
    await fetch('/api/native/assistant', { method: 'POST', headers, signal, body: JSON.stringify({
      sessionId: id, localDate, timeZone, channel: 'typed', text: '', command: { type: 'stop' }, controlId: 'stop',
    }) })
    return null
  }
  // Dictation only prepares a review. A short answer such as "yes" must never
  // be sent as a standalone confirmation of the previous draft.
  const transcript = (entry.message ? 'Update my draft for review only. ' : 'Prepare one diary entry for review only. ') + text.trim()
  const res = await fetch(saving ? '/api/native/voice-assistant/confirm' : '/api/native/voice-assistant', {
    method: 'POST', headers, signal,
    body: JSON.stringify(saving ? { draft } : { assistantSessionId: id, localDate, selectedLocalDate, timeZone, transcript, aiConsentGranted: true }),
  })
  const data = await res.json().catch(() => null)
  const view = data?.assistant, next = data?.draft
  if (!res.ok || !data?.success) {
    if (res.status === 402) throw Error('Logging needs a subscription or purchased credits. Please check Billing.')
    throw Error('Helfi could not verify this request. Check your diary before trying again.')
  }
  if (next?.action !== 'assistant_plan' || next?.assistantPlan?.sessionId !== id || next.autoSave !== false ||
      !next.reviewToken || typeof next.summary !== 'string' || !next.summary.trim() ||
      (view && (view.actorId !== actorId || view.id !== id || !Array.isArray(view.steps)))) throw Error('Please reopen your diary to check this entry.')
  const writes = view?.steps.filter((step: any) => step.kind === 'write') ?? []
  const step = writes[0]
  if (writes.length > 1 || (step && !['food.diary.create', 'food.recipe.log', 'exercise.create'].includes(step.operation))) {
    throw Error('Please log one meal or one exercise at a time.')
  }
  const charged = (entry.charged || 0) + (Number.isFinite(data.chargedCredits) ? data.chargedCredits : 0)
  if (saving) {
    if (step?.status === 'needs_details' && !next.canConfirm) return { ...entry, charged, message: next.summary, draft: undefined }
    const receipt = step?.completion
    if (step?.status !== 'completed' || step.operation !== entry.operation || step.confirmedReviewId !== draft!.assistantPlan.reviewId ||
        receipt?.saved !== true || receipt.verified !== true || receipt.status !== 'completed' || receipt.actorId !== actorId || receipt.operation !== step.operation ||
        !receipt.completionId || receipt.completionId !== step.completionId || !isIsoDate(receipt.localDate)) {
      throw Error('Check your diary before repeating this entry.')
    }
    return { ...entry, draft: undefined, charged, savedDate: receipt.localDate, message: 'Saved to your diary.\n' + draft!.summary }
  }
  if (step && !['review', 'needs_details', 'pending'].includes(step.status)) throw Error('Please check your diary before continuing.')
  if (next.canConfirm && (next.canConfirm !== true || step?.status !== 'review' || !step.review?.id || step.review.id !== next.assistantPlan.reviewId ||
      step.review.summary !== next.summary)) throw Error('Please ask for a new review.')
  return { ...entry, charged, operation: step?.operation, message: next.summary, draft: next.canConfirm ? next : undefined }
}

export default function VoiceChat({
  context,
  onCostEstimate,
  className = '',
  onExit,
  startExpanded = false,
  hideExpandToggle = false,
  entryContext = 'general',
  selectedDate,
  openHistoryOnLoad = false,
  initialInput = '',
}: VoiceChatProps) {
  const router = useRouter()
  const VOICE_CHAT_COST_CREDITS = 10
  const PHOTO_ANALYSIS_COST_CREDITS = 10
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pendingPhotos, setPendingPhotos] = useState<File[]>([])
  const [photoMenuOpen, setPhotoMenuOpen] = useState(false)
  const [photoMode, setPhotoMode] = useState<PhotoMode>('inventory')
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false)
  const [barcodeStatus, setBarcodeStatus] = useState<'idle' | 'scanning' | 'loading'>('idle')
  const [barcodeStatusHint, setBarcodeStatusHint] = useState('Ready')
  const [barcodeError, setBarcodeError] = useState<string | null>(null)
  const [barcodeValue, setBarcodeValue] = useState('')
  const [showManualBarcodeInput, setShowManualBarcodeInput] = useState(false)
  const [pendingLabelBarcode, setPendingLabelBarcode] = useState<string | null>(null)
  const [pendingBarcodeContext, setPendingBarcodeContext] = useState<{
    label: string
    foodContext: string
  } | null>(null)
  const [isListening, setIsListening] = useState(false)
  const [currentThreadCharged, setCurrentThreadCharged] = useState(false)
  const [lastChargedCost, setLastChargedCost] = useState<number | null>(null)
  const [lastChargedAt, setLastChargedAt] = useState<string | null>(null)
  const [hasSpeechRecognition, setHasSpeechRecognition] = useState(false)
  const [threads, setThreads] = useState<ChatThread[]>([])
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null)
  const [threadsOpen, setThreadsOpen] = useState(openHistoryOnLoad)
  const [expanded, setExpanded] = useState(startExpanded)
  const [isClient, setIsClient] = useState(false)
  const [actionThreadId, setActionThreadId] = useState<string | null>(null)
  const [renameOpen, setRenameOpen] = useState(false)
  const [renameValue, setRenameValue] = useState('')
  const [renameCleared, setRenameCleared] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [deletePending, setDeletePending] = useState(false)
  const [archivedThreadIds, setArchivedThreadIds] = useState<string[]>([])
  const [selectionMode, setSelectionMode] = useState(false)
  const [selectedThreadIds, setSelectedThreadIds] = useState<string[]>([])
  const [bulkActionPending, setBulkActionPending] = useState(false)
  const [openingFoodOptionKey, setOpeningFoodOptionKey] = useState<string | null>(null)
  const [showAiConsent, setShowAiConsent] = useState(false)
  const photoInputRef = useRef<HTMLInputElement | null>(null)
  const barcodeVideoRef = useRef<HTMLVideoElement | null>(null)
  const barcodeScannerRef = useRef<{ reader: any; controls: any } | null>(null)
  const inputRef = useRef<string>('')
  const initialInputAppliedRef = useRef<string>('')
  const sendChatMessageRef = useRef<
    ((messageText: string, options?: { foodContextOverride?: string }) => Promise<void> | void) | null
  >(null)
  const pendingAiSendRef = useRef<{
    messageText: string
    options?: { foodContextOverride?: string }
  } | null>(null)
  const [dynamicExampleQuestions, setDynamicExampleQuestions] = useState<string[] | null>(null)
  const storageKey = useMemo(() => `helfi:chat:talk:${entryContext}`, [entryContext])
  const archivedKey = useMemo(() => `helfi:chat:talk:${entryContext}:archived`, [entryContext])
  const isNativeWebView = useMemo(() => {
    if (!isClient || typeof window === 'undefined') return false
    return new URLSearchParams(window.location.search).get('helfiNative') === '1'
  }, [isClient])
  const threadsUrl = useMemo(
    () => (entryContext === 'food' ? '/api/chat/threads?context=food' : '/api/chat/threads'),
    [entryContext]
  )
  const hasHealthTipContext = !!context?.healthTipSummary
  const isFoodEntry = entryContext === 'food'
  const historyMode = openHistoryOnLoad && !isFoodEntry
  const healthTipTitle = context?.healthTipTitle
  const healthTipCategory = context?.healthTipCategory
  const healthTipSuggestedQuestions = context?.healthTipSuggestedQuestions
  const estimatedChatCost = currentThreadCharged ? 0 : VOICE_CHAT_COST_CREDITS
  const estimatedPhotoCost = pendingPhotos.length * PHOTO_ANALYSIS_COST_CREDITS
  const estimatedCost = estimatedChatCost + estimatedPhotoCost

  const healthTipSuggestionQuestions = useMemo(() => {
    if (!hasHealthTipContext) return []

    // Prefer AI-generated, tip-specific suggestions when available
    if (Array.isArray(healthTipSuggestedQuestions) && healthTipSuggestedQuestions.length > 0) {
      return healthTipSuggestedQuestions
        .filter((q) => typeof q === 'string' && q.trim().length > 0)
        .slice(0, 3)
    }

    // Fallback: template questions tied to the tip title + category
    const titleSnippet = healthTipTitle || 'this tip'
    const typeLabel =
      healthTipCategory === 'supplement'
        ? 'supplement tip'
        : healthTipCategory === 'lifestyle'
        ? 'lifestyle tip'
        : 'food tip'
    return [
      `Can you explain how the "${titleSnippet}" ${typeLabel} fits with my current health issues?`,
      `Are there any safety concerns, interactions, or situations where I should avoid following this "${titleSnippet}" tip?`,
      `How could I adapt the "${titleSnippet}" tip to better fit my daily routine and preferences?`,
    ]
  }, [hasHealthTipContext, healthTipTitle, healthTipCategory, healthTipSuggestedQuestions])

  const exampleQuestions = useMemo(
    () => [
      'What supplements should I take?',
      'How are my medications interacting?',
      'Why am I feeling tired?',
      'What should I eat today?',
    ],
    []
  )

  const effectiveExampleQuestions =
    isFoodEntry && dynamicExampleQuestions?.length ? dynamicExampleQuestions : exampleQuestions

  const currentThreadTitle = useMemo(() => {
    if (!currentThreadId) return 'New chat'
    return threads.find((thread) => thread.id === currentThreadId)?.title || 'New chat'
  }, [currentThreadId, threads])
  const actionThread = actionThreadId ? threads.find((thread) => thread.id === actionThreadId) : null
  const actionThreadArchived = actionThreadId ? archivedThreadIds.includes(actionThreadId) : false

  const threadGroups = useMemo(() => {
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)
    const visibleThreads = threads.filter((thread) => !archivedThreadIds.includes(thread.id))
    const groups = {
      today: [] as ChatThread[],
      yesterday: [] as ChatThread[],
      week: [] as ChatThread[],
      older: [] as ChatThread[],
    }
    visibleThreads.forEach((thread) => {
      const updated = new Date(thread.updatedAt)
      updated.setHours(0, 0, 0, 0)
      const diffDays = Math.floor((startOfToday.getTime() - updated.getTime()) / 86400000)
      if (diffDays <= 0) {
        groups.today.push(thread)
      } else if (diffDays === 1) {
        groups.yesterday.push(thread)
      } else if (diffDays < 7) {
        groups.week.push(thread)
      } else {
        groups.older.push(thread)
      }
    })
    return [
      { label: 'Today', items: groups.today },
      { label: 'Yesterday', items: groups.yesterday },
      { label: 'Previous 7 days', items: groups.week },
      { label: 'Older', items: groups.older },
    ]
  }, [threads, archivedThreadIds])
  const hasVisibleThreads = threadGroups.some((group) => group.items.length > 0)
  const archivedThreads = useMemo(
    () => threads.filter((thread) => archivedThreadIds.includes(thread.id)),
    [threads, archivedThreadIds]
  )

  const issueTextForAssistantMessage = useCallback((messageIndex: number) => {
    for (let i = messageIndex - 1; i >= 0; i -= 1) {
      const previous = messages[i]
      if (previous?.role === 'user') return previous.content
    }
    return ''
  }, [messages])

  useEffect(() => {
    setThreads([])
    setCurrentThreadId(null)
    setCurrentThreadCharged(false)
    setMessages([])
    setLastChargedCost(null)
    setLastChargedAt(null)
    setThreadsOpen(false)
    setSelectionMode(false)
    setSelectedThreadIds([])
  }, [entryContext])

  const showExitButton = Boolean(onExit)
  const selectedCount = selectedThreadIds.length
  const allThreadIds = useMemo(() => threads.map((thread) => thread.id), [threads])
  const allSelected = selectedCount > 0 && selectedCount === allThreadIds.length

  const handleExit = useCallback(() => {
    if (onExit) {
      onExit()
      return
    }
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back()
      return
    }
    router.push('/dashboard')
  }, [onExit, router])

  const toggleSelectMode = () => {
    setSelectionMode((prev) => {
      if (prev) {
        setSelectedThreadIds([])
      }
      return !prev
    })
  }

  const toggleThreadSelection = (threadId: string) => {
    setSelectedThreadIds((prev) =>
      prev.includes(threadId) ? prev.filter((id) => id !== threadId) : [...prev, threadId]
    )
  }

  const toggleSelectAllThreads = () => {
    if (allSelected) {
      setSelectedThreadIds([])
      return
    }
    setSelectedThreadIds(allThreadIds)
  }

  const archiveSelectedThreads = () => {
    if (selectedThreadIds.length === 0) return
    setArchivedThreadIds((prev) => Array.from(new Set([...prev, ...selectedThreadIds])))
    setSelectedThreadIds([])
    setSelectionMode(false)
  }

  const deleteSelectedThreads = async () => {
    if (selectedThreadIds.length === 0) return
    const confirmed = window.confirm(`Delete ${selectedThreadIds.length} chat${selectedThreadIds.length > 1 ? 's' : ''}?`)
    if (!confirmed) return
    setBulkActionPending(true)
    try {
      await Promise.all(
        selectedThreadIds.map((threadId) =>
          fetch('/api/chat/threads', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ threadId }),
          })
        )
      )
      const threadsRes = await fetch(threadsUrl)
      if (threadsRes.ok) {
        const threadsData = await threadsRes.json()
        if (threadsData.threads) {
          setThreads(threadsData.threads)
          if (currentThreadId && selectedThreadIds.includes(currentThreadId)) {
            setCurrentThreadId(null)
            setCurrentThreadCharged(false)
            setMessages([])
            setLastChargedCost(null)
            setLastChargedAt(null)
          }
        }
      }
      setArchivedThreadIds((prev) => prev.filter((id) => !selectedThreadIds.includes(id)))
      setSelectedThreadIds([])
      setSelectionMode(false)
    } catch (err) {
      console.error('Failed to delete chats:', err)
    } finally {
      setBulkActionPending(false)
    }
  }
  
  const endRef = useRef<HTMLDivElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const recognitionRef = useRef<any>(null)
  const resizeRafRef = useRef<number | null>(null)
  const longPressTimerRef = useRef<number | null>(null)
  const longPressTriggeredRef = useRef(false)
  const latestAssistantRef = useRef<HTMLDivElement | null>(null)
  const lastMessageCountRef = useRef(0)

  // Smooth, single-frame resize to avoid jumpiness when typing.
  const resizeTextarea = useCallback(() => {
    if (resizeRafRef.current) cancelAnimationFrame(resizeRafRef.current)
    resizeRafRef.current = requestAnimationFrame(() => {
      const textarea = textareaRef.current
      if (!textarea) return
      const container = containerRef.current
      const shouldStick =
        container && container.scrollHeight - container.scrollTop - container.clientHeight < 24
      const minHeight = 52
      const maxHeight = 200
      textarea.style.height = 'auto'
      const desired = Math.min(Math.max(textarea.scrollHeight, minHeight), maxHeight)
      if (textarea.style.height !== `${desired}px`) {
        textarea.style.height = `${desired}px`
      }
      textarea.style.overflowY = textarea.scrollHeight > maxHeight ? 'auto' : 'hidden'
      if (shouldStick && container) {
        container.scrollTop = container.scrollHeight
      }
    })
  }, [])

  // Load threads and current thread on mount
  useEffect(() => {
    if (currentThreadId) return
    async function loadThreads() {
      try {
        const res = await fetch(threadsUrl)
        if (res.ok) {
          const data = await res.json()
          if (data.threads && Array.isArray(data.threads)) {
            setThreads(data.threads)
          }
        }
      } catch (err) {
        console.error('Failed to load threads:', err)
      }
    }
    loadThreads()
  }, [currentThreadId, isFoodEntry, threadsUrl])

  useEffect(() => {
    if (historyMode) setThreadsOpen(true)
  }, [historyMode])

  async function loadThreadMessages(threadId: string) {
    try {
      const res = await fetch(`/api/chat/voice?threadId=${threadId}`)
      if (res.ok) {
        const data = await res.json()
        if (data.messages && Array.isArray(data.messages)) {
          setMessages(data.messages.map((m: any) => ({ role: m.role, content: m.content })))
        }
      }
    } catch (err) {
      console.error('Failed to load thread messages:', err)
    }
  }

  const { data: diaryAccount } = useSession()
  const diaryActor = diaryAccount?.user?.id
  const [diary, setDiary] = useState<DiaryReview | null>(null)
  const [diaryBusy, setDiaryBusy] = useState(false)
  const diaryRequest = useRef<AbortController | null>(null)
  const diaryActive = !!diary && diary.actorId === diaryActor
  const diaryDone = diary?.savedDate || diary?.uncertain

  useEffect(() => {
    setDiary(null)
    setDiaryBusy(false)
    return () => {
      diaryRequest.current?.abort()
      diaryRequest.current = null
    }
  }, [diaryActor, currentThreadId, entryContext, selectedDate])

  function openDiary() {
    if (!diaryActor || loading || isListening || pendingPhotos.length || pendingBarcodeContext) return
    setError(null)
    setDiary({ id: crypto.randomUUID(), actorId: diaryActor, localDate: buildTodayIso(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      selectedLocalDate: isIsoDate(selectedDate || '') ? selectedDate : undefined })
    textareaRef.current?.focus()
  }

  async function sendDiary(action: 'prepare' | 'save' | 'cancel') {
    if (!diary || !diaryActive || diaryRequest.current || isListening || loading) return
    setError(null)
    if (action === 'cancel') {
      setDiary(null)
      setInput('')
      if (!diaryDone) void requestDiaryReview(diary, 'cancel', '', new AbortController().signal).catch(() => {})
      return
    }
    if (diaryDone || (action === 'prepare' ? !input.trim() : !diary.draft || !!input.trim())) return
    const controller = new AbortController()
    diaryRequest.current = controller
    setDiaryBusy(true)
    try {
      const consent = await hasSavedAiConsent()
      if (controller.signal.aborted) return
      if ((await getSession())?.user?.id !== diary.actorId) throw Error('Please sign back in to the same account.')
      if (controller.signal.aborted) return
      if (!consent) {
        setShowAiConsent(true)
        setError('After allowing AI help, tap the button again to continue.')
        return
      }
      const result = await requestDiaryReview(diary, action, input, controller.signal)
      if (controller.signal.aborted) return
      setDiary(result)
      setInput('')
      window.dispatchEvent(new Event('credits:refresh'))
    } catch (error) {
      if (controller.signal.aborted) return
      // A failed correction invalidates the old review. A lost save response
      // must never offer a second submission as if the first one failed.
      setDiary({ ...diary, draft: undefined, message: undefined, uncertain: action === 'save' })
      setError(action === 'save' ? 'Helfi could not confirm the save. Check your diary before repeating it.'
        : error instanceof Error ? error.message : 'Please check your diary and try again.')
    } finally {
      if (diaryRequest.current === controller) {
        diaryRequest.current = null
        setDiaryBusy(false)
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (diaryActive) return sendDiary('prepare')
    await sendChatMessage(input)
  }

  const resetBarcodeState = useCallback(() => {
    setBarcodeStatus('idle')
    setBarcodeStatusHint('Ready')
    setBarcodeError(null)
    setBarcodeValue('')
    setShowManualBarcodeInput(false)
  }, [])

  const stopBarcodeScanner = useCallback(() => {
    const current = barcodeScannerRef.current
    if (current?.controls?.stop) {
      try {
        current.controls.stop()
      } catch {}
    }
    if (current?.reader?.reset) {
      try {
        current.reader.reset()
      } catch {}
    }
    barcodeScannerRef.current = null
    const videoEl = barcodeVideoRef.current
    const stream = videoEl?.srcObject as MediaStream | null
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
    }
    if (videoEl) {
      videoEl.srcObject = null
    }
  }, [])

  const lookupBarcodeAndAsk = useCallback(
    async (codeRaw: string) => {
      const normalized = String(codeRaw || '').replace(/[^0-9A-Za-z]/g, '')
      if (!normalized) {
        setBarcodeError('Enter a valid barcode to search.')
        return
      }
      setBarcodeStatus('loading')
      setBarcodeStatusHint('Looking up barcode…')
      setBarcodeError(null)

      try {
      const res = await fetch(`/api/barcode/lookup?code=${encodeURIComponent(normalized)}`)
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.found) {
        const fallbackMessage =
          (typeof data?.message === 'string' && data.message.trim()) ||
          'No product found for that barcode.'
        setBarcodeError(fallbackMessage)
        setBarcodeStatus('scanning')
        setBarcodeStatusHint('Scanning…')
        setPendingLabelBarcode(normalized)
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: `${fallbackMessage} Would you like to scan the nutrition label instead? We can save it for this barcode.`,
          },
        ])
        return
      }

        const food = data.food || {}
        const formatValue = (value: any) => {
          const num = Number(value)
          if (!Number.isFinite(num)) return null
          return Math.round(num * 10) / 10
        }
        const macros = {
          calories: formatValue(food.calories),
          protein: formatValue(food.protein_g),
          carbs: formatValue(food.carbs_g),
          fat: formatValue(food.fat_g),
          fiber: formatValue(food.fiber_g),
          sugar: formatValue(food.sugar_g),
        }
        const macroLine = [
          macros.calories != null ? `${macros.calories} kcal` : 'unknown kcal',
          macros.protein != null ? `${macros.protein} g protein` : 'unknown protein',
          macros.carbs != null ? `${macros.carbs} g carbs` : 'unknown carbs',
          macros.fat != null ? `${macros.fat} g fat` : 'unknown fat',
          macros.fiber != null ? `${macros.fiber} g fiber` : 'unknown fiber',
          macros.sugar != null ? `${macros.sugar} g sugar` : 'unknown sugar',
        ].join(' - ')

        const itemName =
          typeof food.name === 'string' && food.name.trim().length > 0 ? food.name.trim() : 'this item'
        const brand =
          typeof food.brand === 'string' && food.brand.trim().length > 0 ? food.brand.trim() : null
        const serving =
          typeof food.serving_size === 'string' && food.serving_size.trim().length > 0
            ? food.serving_size.trim()
            : null

        const foodContextOverride = [
          `Barcode item: ${brand ? `${itemName} (${brand})` : itemName}`,
          serving ? `Serving: ${serving}` : null,
          `Macros: ${macroLine}`,
        ]
          .filter(Boolean)
          .join('\n')

        const question =
          inputRef.current.trim() ||
          `I scanned a barcode for ${itemName}. How does it fit my macros today?`

        setShowBarcodeScanner(false)
        resetBarcodeState()
        setPendingBarcodeContext({
          label: brand ? `${itemName} (${brand})` : itemName,
          foodContext: foodContextOverride,
        })
      } catch (err) {
        setBarcodeError('Barcode lookup failed. Please try again.')
        setBarcodeStatus('idle')
      }
    },
    [resetBarcodeState]
  )

  const handleBarcodeDetected = useCallback(
    (rawCode: string) => {
      const cleaned = String(rawCode || '').trim()
      if (!cleaned) return
      stopBarcodeScanner()
      setBarcodeValue(cleaned)
      lookupBarcodeAndAsk(cleaned)
    },
    [lookupBarcodeAndAsk, stopBarcodeScanner]
  )

  const startBarcodeScanner = useCallback(async () => {
    setBarcodeError(null)
    setBarcodeStatus('loading')
    setBarcodeStatusHint('Starting camera…')
    try {
      if (barcodeScannerRef.current) return
      stopBarcodeScanner()
      const videoEl = barcodeVideoRef.current
      if (!videoEl) {
        setBarcodeError('Camera area missing. Close and reopen the scanner.')
        setBarcodeStatusHint('Camera area missing')
        setBarcodeStatus('idle')
        return
      }

      videoEl.setAttribute('playsinline', 'true')
      videoEl.muted = true
      videoEl.autoplay = true
      videoEl.playsInline = true

      const { BrowserMultiFormatReader, BarcodeFormat } = await import('@zxing/browser')
      const { DecodeHintType } = await import('@zxing/library')

      const hints = new Map()
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [
        BarcodeFormat.EAN_13,
        BarcodeFormat.EAN_8,
        BarcodeFormat.UPC_A,
        BarcodeFormat.UPC_E,
        BarcodeFormat.CODE_128,
        BarcodeFormat.CODE_39,
        BarcodeFormat.CODE_93,
        BarcodeFormat.ITF,
      ])
      hints.set(DecodeHintType.TRY_HARDER, true)

      const reader = new BrowserMultiFormatReader()
      reader.setHints(hints)

      const constraints: any = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      }

      const controls = await reader.decodeFromConstraints(constraints, videoEl, (result: any) => {
        const text = result?.getText ? result.getText() : result?.text
        if (text) handleBarcodeDetected(text)
      })

      barcodeScannerRef.current = { reader, controls }
      try {
        await videoEl.play()
      } catch {}
      setBarcodeStatus('scanning')
      setBarcodeStatusHint('Scanning…')
    } catch (err) {
      console.error('Barcode scanner start error', err)
      setBarcodeError('Could not start the camera. Please allow camera access and retry.')
      setBarcodeStatusHint('Camera start failed')
      setBarcodeStatus('idle')
      stopBarcodeScanner()
    }
  }, [handleBarcodeDetected, stopBarcodeScanner])

  useEffect(() => {
    if (showBarcodeScanner) {
      startBarcodeScanner()
    } else {
      stopBarcodeScanner()
      resetBarcodeState()
    }
    return () => {
      stopBarcodeScanner()
    }
  }, [resetBarcodeState, showBarcodeScanner, startBarcodeScanner, stopBarcodeScanner])

  function handleSelectThread(threadId: string) {
    const thread = threads.find((item) => item.id === threadId)
    setCurrentThreadId(threadId)
    setCurrentThreadCharged(Boolean(thread?.chargedOnce))
    loadThreadMessages(threadId)
    setThreadsOpen(false)
  }

  async function handleNewChat() {
    try {
      const res = await fetch('/api/chat/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context: entryContext }),
      })
      if (res.ok) {
        const data = await res.json()
        const newThreadId = data.threadId
        setCurrentThreadId(newThreadId)
        setCurrentThreadCharged(false)
        setMessages([])
        setLastChargedCost(null)
        setLastChargedAt(null)
        setThreadsOpen(false)
        // Reload threads
        const threadsRes = await fetch(threadsUrl)
        if (threadsRes.ok) {
          const threadsData = await threadsRes.json()
          if (threadsData.threads) setThreads(threadsData.threads)
        }
      }
    } catch (err) {
      console.error('Failed to create new thread:', err)
    }
  }

  async function handleDeleteThread(threadId: string) {
    try {
      const res = await fetch('/api/chat/threads', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadId }),
      })
      if (res.ok) {
        // Reload threads
        const threadsRes = await fetch(threadsUrl)
        if (threadsRes.ok) {
          const threadsData = await threadsRes.json()
          if (threadsData.threads) {
            setThreads(threadsData.threads)
            if (currentThreadId === threadId) {
              setCurrentThreadId(null)
              setCurrentThreadCharged(false)
              setMessages([])
              setLastChargedCost(null)
              setLastChargedAt(null)
            }
          }
        }
        setThreadsOpen(false)
      }
    } catch (err) {
      console.error('Failed to delete thread:', err)
    }
  }

  async function handleRenameThread(threadId: string, nextTitle: string) {
    const trimmed = nextTitle.trim()
    if (!trimmed) return
    try {
      const res = await fetch('/api/chat/threads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadId, title: trimmed }),
      })
      if (res.ok) {
        const threadsRes = await fetch(threadsUrl)
        if (threadsRes.ok) {
          const threadsData = await threadsRes.json()
          if (threadsData.threads) setThreads(threadsData.threads)
        }
      }
    } catch (err) {
      console.error('Failed to rename thread:', err)
    }
  }

  function openThreadActions(threadId: string) {
    setActionThreadId(threadId)
    setRenameOpen(false)
    setDeleteConfirmOpen(false)
    setRenameCleared(false)
    setDeletePending(false)
    longPressTriggeredRef.current = true
  }

  function closeThreadActions() {
    setActionThreadId(null)
    setRenameOpen(false)
    setDeleteConfirmOpen(false)
    setRenameCleared(false)
    setDeletePending(false)
    longPressTriggeredRef.current = false
  }

  function startLongPress(event: React.PointerEvent, threadId: string) {
    if (event.pointerType !== 'touch') return
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current)
    }
    longPressTimerRef.current = window.setTimeout(() => {
      openThreadActions(threadId)
    }, 500)
  }

  function endLongPress() {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current)
    }
  }

  function handleArchiveThread(threadId: string) {
    const isArchived = archivedThreadIds.includes(threadId)
    const nextArchived = isArchived
      ? archivedThreadIds.filter((id) => id !== threadId)
      : [...archivedThreadIds, threadId]
    setArchivedThreadIds(nextArchived)
    if (!isArchived && currentThreadId === threadId) {
      setCurrentThreadId(null)
      setCurrentThreadCharged(false)
      setMessages([])
      setLastChargedCost(null)
      setLastChargedAt(null)
    }
    closeThreadActions()
  }

  useEffect(() => {
    // Start with a blank chat unless the user explicitly selects a thread.
  }, [])

  useEffect(() => {
    setLastChargedCost(null)
    setLastChargedAt(null)
  }, [currentThreadId])

  useEffect(() => {
    if (!currentThreadId) return
    const thread = threads.find((t) => t.id === currentThreadId)
    if (thread) setCurrentThreadCharged(Boolean(thread.chargedOnce))
  }, [currentThreadId, threads])

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window === 'undefined') return

    // Check for speech recognition support immediately
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (SpeechRecognition) {
      setHasSpeechRecognition(true)
    } else {
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    let finalTranscript = ''

    recognition.onstart = () => {
      setIsListening(true)
      finalTranscript = ''
    }

    recognition.onresult = (event: any) => {
      let interimTranscript = ''
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' '
        } else {
          interimTranscript += transcript
        }
      }
      
      // Update input with both final and interim results
      setInput(finalTranscript + interimTranscript)
    }

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error)
      setIsListening(false)
      if (event.error === 'not-allowed') {
        setError('Microphone permission denied. Please enable microphone access.')
      } else if (event.error !== 'no-speech') {
        setError('Speech recognition error. Please try again.')
      }
    }

    recognition.onend = () => {
      setIsListening(false)
      // Only set final transcript if we have one
      if (finalTranscript.trim()) {
        setInput(finalTranscript.trim())
      }
    }

    recognitionRef.current = recognition

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    inputRef.current = input
  }, [input])

  useEffect(() => {
    const next = String(initialInput || '').trim()
    if (!next || initialInputAppliedRef.current === next) return
    initialInputAppliedRef.current = next
    setInput((current) => (current.trim() ? current : next))
  }, [initialInput])

  useEffect(() => {
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem(archivedKey) : null
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          setArchivedThreadIds(parsed.filter((id) => typeof id === 'string'))
        }
      }
    } catch {}
  }, [archivedKey])

  useEffect(() => {
    try {
      localStorage.setItem(archivedKey, JSON.stringify(archivedThreadIds))
    } catch {}
  }, [archivedThreadIds, archivedKey])

  useEffect(() => {
    if (!currentThreadId) return
    if (!archivedThreadIds.includes(currentThreadId)) return
    const nextThread = threads.find((thread) => !archivedThreadIds.includes(thread.id))
    if (nextThread) {
      handleSelectThread(nextThread.id)
    } else {
      handleNewChat()
    }
  }, [archivedThreadIds, currentThreadId, threads])

  useEffect(() => {
    if (selectedThreadIds.length === 0) return
    const threadIds = new Set(threads.map((thread) => thread.id))
    setSelectedThreadIds((prev) => prev.filter((id) => threadIds.has(id)))
  }, [threads, selectedThreadIds.length])

  // Auto-scroll
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    if (messages.length === 0 && !loading) return

    const isNewMessage = messages.length !== lastMessageCountRef.current
    if (isNewMessage) {
      const lastMessage = messages[messages.length - 1]
      if (lastMessage?.role === 'assistant' && latestAssistantRef.current) {
        latestAssistantRef.current.scrollIntoView({ block: 'start' })
      } else {
        container.scrollTop = container.scrollHeight
      }
      lastMessageCountRef.current = messages.length
    }

    return () => {
      if (resizeRafRef.current) cancelAnimationFrame(resizeRafRef.current)
    }
  }, [messages, loading])

  useEffect(() => {
    return () => {
      if (resizeRafRef.current) cancelAnimationFrame(resizeRafRef.current)
    }
  }, [])

  // Auto-resize textarea pre-paint to reduce visible flicker
  useLayoutEffect(() => {
    resizeTextarea()
  }, [input, resizeTextarea])

  function onComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      const form = (event.target as HTMLTextAreaElement).closest('form') as HTMLFormElement | null
      form?.requestSubmit()
    }
  }

  function startListening() {
    if (!recognitionRef.current || isListening) return
    try {
      recognitionRef.current.start()
    } catch (err) {
      console.error('Failed to start recognition:', err)
      setError('Failed to start voice recognition')
    }
  }

  function stopListening() {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    }
  }

  const buildLocalDatePayload = () => {
    const now = new Date()
    const tzOffsetMin = now.getTimezoneOffset()
    const fallbackDate = new Date(now.getTime() - tzOffsetMin * 60 * 1000).toISOString().slice(0, 10)
    const dateFromSelection =
      typeof selectedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate)
        ? selectedDate
        : fallbackDate
    return { localDate: dateFromSelection, tzOffsetMin }
  }

  const exampleDatePayload = useMemo(() => buildLocalDatePayload(), [selectedDate])

  const photoModeLabel = useMemo(() => {
    switch (photoMode) {
      case 'menu':
        return 'Menu photo'
      case 'meal':
        return 'Meal photo'
      case 'label':
        return 'Nutrition label photo'
      default:
        return 'Fridge/pantry photo'
    }
  }, [photoMode])

  useEffect(() => {
    if (!isFoodEntry) {
      setDynamicExampleQuestions(null)
      return
    }
    const { localDate, tzOffsetMin } = exampleDatePayload
    const params = new URLSearchParams({
      context: 'food',
      localDate,
      tzOffsetMin: String(tzOffsetMin),
    })
    fetch(`/api/chat/examples?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.questions) && data.questions.length > 0) {
          setDynamicExampleQuestions(
            data.questions.filter((q: any) => typeof q === 'string' && q.trim().length > 0)
          )
        } else {
          setDynamicExampleQuestions(null)
        }
      })
      .catch(() => {
        setDynamicExampleQuestions(null)
      })
  }, [exampleDatePayload, isFoodEntry])

  const openPhotoPicker = () => {
    if (loading) return
    photoInputRef.current?.click()
  }

  const openPhotoMenu = () => {
    if (loading || isListening) return
    if (!isFoodEntry) {
      openPhotoPicker()
      return
    }
    setPhotoMenuOpen(true)
  }

  const selectPhotoMode = (mode: PhotoMode) => {
    if (pendingPhotos.length > 0 && mode !== photoMode) {
      clearPendingPhotos()
    }
    setPhotoMode(mode)
    setPhotoMenuOpen(false)
    openPhotoPicker()
  }

  const openBarcodeMenu = () => {
    setPhotoMenuOpen(false)
    clearPendingPhotos()
    setShowBarcodeScanner(true)
  }

  const clearPendingPhotos = () => {
    setPendingPhotos([])
    if (photoInputRef.current) {
      photoInputRef.current.value = ''
    }
  }

  const clearPendingBarcodeContext = () => {
    setPendingBarcodeContext(null)
  }

  const removePendingPhoto = (index: number) => {
    setPendingPhotos((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handlePhotoSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    if (files.length === 0) return
    setPendingPhotos((prev) => [...prev, ...files])
    if (photoInputRef.current) {
      photoInputRef.current.value = ''
    }
  }

  const SUPPORTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp'])
  const isSupportedImageType = (type: string) => SUPPORTED_IMAGE_TYPES.has(type)

  const compressChatImage = (
    file: File,
    maxDimension: number,
    quality: number,
    maxBytes: number,
  ): Promise<File> => {
    if (file.size <= maxBytes && isSupportedImageType(file.type)) return Promise.resolve(file)
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = document.createElement('img')
      if (!ctx) {
        reject(new Error('Cannot get canvas context'))
        return
      }
      img.onload = () => {
        const ratio = Math.min(1, maxDimension / img.width, maxDimension / img.height)
        const newWidth = Math.max(1, Math.round(img.width * ratio))
        const newHeight = Math.max(1, Math.round(img.height * ratio))
        canvas.width = newWidth
        canvas.height = newHeight
        ctx.drawImage(img, 0, 0, newWidth, newHeight)
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Failed to compress image'))
            return
          }
          if (blob.size >= file.size) {
            resolve(file)
            return
          }
          resolve(
            new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            }),
          )
        }, 'image/jpeg', quality)
        URL.revokeObjectURL(img.src)
      }
      img.onerror = () => {
        URL.revokeObjectURL(img.src)
        reject(new Error('Failed to load image'))
      }
      img.src = URL.createObjectURL(file)
    })
  }

  const sendFridgePhoto = async (note: string) => {
    if (pendingPhotos.length === 0) return
    setLoading(true)
    setError(null)
    stopListening()
    setLastChargedCost(null)
    setLastChargedAt(null)

    const photoLabel = pendingPhotos.length > 1
      ? `${photoModeLabel} set (${pendingPhotos.length})`
      : photoModeLabel
    const userMessage = note ? `${photoLabel}: ${note}` : photoLabel
    const pendingPhotoMessage: ChatMessage = { role: 'user', content: userMessage }
    setMessages((prev) => [...prev, pendingPhotoMessage])
    setInput('')

    const { localDate, tzOffsetMin } = buildLocalDatePayload()
    const formData = new FormData()
    const wantsLabelDetail = photoMode === 'label'
    const maxDimension = wantsLabelDetail ? 1600 : 1280
    const quality = wantsLabelDetail ? 0.9 : 0.82
    const maxBytes = wantsLabelDetail ? 1500 * 1024 : 900 * 1024
    const preparedPhotos: File[] = []
    for (const file of pendingPhotos) {
      try {
        preparedPhotos.push(await compressChatImage(file, maxDimension, quality, maxBytes))
      } catch (err) {
        console.warn('Photo compression failed; using original file.', err)
        if (!isSupportedImageType(file.type)) {
          setError('This photo type is not supported. Please use a JPG or PNG.')
          setLoading(false)
          return
        }
        preparedPhotos.push(file)
      }
    }
    preparedPhotos.forEach((file) => {
      formData.append('image', file)
    })
    formData.append('message', note)
    const forceNewThread = !currentThreadId
    formData.append('threadId', currentThreadId || '')
    formData.append('newThread', forceNewThread ? 'true' : 'false')
    formData.append('entryContext', entryContext)
    formData.append('photoMode', photoMode)
    if (photoMode === 'label' && pendingLabelBarcode) {
      formData.append('barcode', pendingLabelBarcode)
    }
    formData.append('localDate', localDate)
    formData.append('tzOffsetMin', String(tzOffsetMin))

    try {
      const res = await fetch('/api/chat/fridge', {
        method: 'POST',
        body: formData,
      })
      if (res.status === 204 && res.headers.get('X-Helfi-Photo-Cancelled') === '1') {
        setMessages(prev => prev.filter(message => message !== pendingPhotoMessage))
        setInput(current => current || note)
        return
      }

      if (res.status === 402) {
        const data = await res.json()
        setError(`Insufficient credits. Estimated cost: ${data.estimatedCost} credits. Available: ${data.availableCredits} credits.`)
        setLoading(false)
        return
      }

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError('Unable to analyze the photo right now.')
        setLoading(false)
        return
      }

      if (typeof data?.assistant === 'string') {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.assistant }])
      }

      if (data?.threadId) {
        setCurrentThreadId(data.threadId)
      }

      if (data?.labelSaved) {
        setPendingLabelBarcode(null)
      }
      if (typeof data?.chargedCents === 'number') {
        setLastChargedCost(data.chargedCents)
        setLastChargedAt(new Date().toISOString())
      }
      if (data?.chargedChat) {
        setCurrentThreadCharged(true)
      }

      try { window.dispatchEvent(new Event('credits:refresh')) } catch {}

      const threadsRes = await fetch(threadsUrl)
      if (threadsRes.ok) {
        const threadsData = await threadsRes.json()
        if (threadsData.threads) {
          setThreads(threadsData.threads)
        }
      }

      clearPendingPhotos()
    } catch (err) {
      console.error('Failed to analyze photo:', err)
      setError('Unable to analyze the photo right now.')
    } finally {
      setLoading(false)
    }
  }


  async function sendChatMessage(messageText: string, options?: { foodContextOverride?: string }) {
    const text = messageText.trim()
    if (!text && pendingPhotos.length === 0) {
      if (pendingBarcodeContext) {
        setError('Type a question about the scanned item, then send.')
      } else {
        setError('Enter a question or use voice input.')
      }
      return
    }

    if (!(await hasSavedAiConsent())) {
      pendingAiSendRef.current = { messageText, options }
      setShowAiConsent(true)
      return
    }

    if (pendingPhotos.length > 0) {
      await sendFridgePhoto(text)
      return
    }

    const refreshThreadsFromServer = async () => {
      try {
        const threadsRes = await fetch(threadsUrl)
        if (!threadsRes.ok) return null
        const threadsData = await threadsRes.json()
        if (!Array.isArray(threadsData?.threads)) return null
        setThreads(threadsData.threads)
        return threadsData.threads as ChatThread[]
      } catch {
        return null
      }
    }

    const recoverAssistantMessage = async () => {
      try {
        let threadId = currentThreadId
        if (!threadId) {
          const threads = await refreshThreadsFromServer()
          const latest = threads?.[0]
          if (latest?.id) {
            threadId = latest.id
            setCurrentThreadId(latest.id)
            setCurrentThreadCharged(Boolean(latest.chargedOnce))
          }
        }
        if (!threadId) return false
        const messagesRes = await fetch(`/api/chat/voice?threadId=${threadId}`)
        if (!messagesRes.ok) return false
        const messagesData = await messagesRes.json().catch(() => null)
        const messageList = Array.isArray(messagesData?.messages) ? messagesData.messages : []
        const lastAssistant = [...messageList].reverse().find((msg) => msg.role === 'assistant')
        if (!lastAssistant?.content) return false
        setMessages((prev) => {
          const last = prev[prev.length - 1]
          if (last?.role === 'assistant' && last.content === lastAssistant.content) return prev
          return [...prev, { role: 'assistant', content: lastAssistant.content }]
        })
        return true
      } catch {
        return false
      }
    }

    try {
      setLoading(true)
      setError(null)
      stopListening()
      setLastChargedCost(null)
      setLastChargedAt(null)
      
      const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: text }]
      setMessages(nextMessages)
      setInput('')
      const inlineOverride = options?.foodContextOverride?.trim()
      const foodContextOverride =
        inlineOverride || pendingBarcodeContext?.foodContext || undefined
      if (!inlineOverride && pendingBarcodeContext) {
        setPendingBarcodeContext(null)
      }

      if (onCostEstimate) onCostEstimate(estimatedCost)

      const url = `/api/chat/voice`
      const wantsStream = entryContext !== 'food' && !isNativeWebView
      const clientMessageId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `chat-${Date.now()}-${Math.random().toString(16).slice(2)}`
      const { localDate, tzOffsetMin } = buildLocalDatePayload()
      let requestedThreadId = currentThreadId || undefined
      let requestNewThread = !currentThreadId
      const sendVoiceRequest = () => {
        const controller = new AbortController()
        const timeout = window.setTimeout(() => controller.abort(), isNativeWebView ? 90000 : 120000)
        return fetch(url, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Accept: wantsStream ? 'text/event-stream' : 'application/json',
          },
          body: JSON.stringify({
            message: text,
            threadId: requestedThreadId,
            newThread: requestNewThread,
            clientMessageId,
            entryContext,
            localDate,
            tzOffsetMin,
            ...(foodContextOverride ? { foodContextOverride } : {}),
            ...context,
          }),
        }).finally(() => window.clearTimeout(timeout))
      }

      let res: Response
      try {
        res = await sendVoiceRequest()
      } catch (firstError) {
        if (!isFoodEntry) throw firstError
        const threads = await refreshThreadsFromServer()
        const latestThread = threads?.[0]
        requestedThreadId = latestThread?.id || requestedThreadId
        requestNewThread = !requestedThreadId
        res = await sendVoiceRequest()
      }

      if (!res.ok && isFoodEntry && res.status >= 500) {
        const threads = await refreshThreadsFromServer()
        const latestThread = threads?.[0]
        requestedThreadId = latestThread?.id || requestedThreadId
        requestNewThread = !requestedThreadId
        const retryRes = await sendVoiceRequest().catch(() => null)
        if (retryRes) {
          res = retryRes
        }
      }
      if (res.status === 402) {
        const data = await res.json()
        setError(`Insufficient credits. Estimated cost: ${data.estimatedCost} credits. Available: ${data.availableCredits} credits.`)
        setLoading(false)
        return
      }

      if (!res.ok) {
        const data = await res.json().catch(() => null)
        const message =
          (typeof data?.message === 'string' && data.message.trim()) ||
          (typeof data?.error === 'string' && data.error.trim()) ||
          'Sorry, something went wrong. Please try again.'
        const safeMessage =
          message.toLowerCase().includes('prisma') || message.toLowerCase().includes('transaction')
            ? 'Something went wrong. Please try again.'
            : message
        const recovered = await recoverAssistantMessage()
        await refreshThreadsFromServer()
        if (recovered) {
          setError(null)
          setLoading(false)
          return
        }
        setError(safeMessage)
        setLoading(false)
        return
      }

      const contentType = (res.headers.get('content-type') || '').toLowerCase()
      const isEventStream = contentType.includes('text/event-stream')
      const resClone = isEventStream ? null : res.clone()

      const parseSsePayload = async (rawPayload: string) => {
        const chunks = rawPayload.split('\n\n')
        let fullResponse = ''
        let sawEnd = false
        for (const chunk of chunks) {
          const trimmed = chunk.trim()
          if (!trimmed) continue
          if (trimmed.startsWith('event: charged')) {
            const dataLine = trimmed
              .split('\n')
              .map((line) => line.trim())
              .find((line) => line.startsWith('data:'))
            const raw = dataLine ? dataLine.replace(/^data:\s*/, '') : ''
            try {
              const payload = JSON.parse(raw)
              if (typeof payload?.chargedCents === 'number') {
                setLastChargedCost(payload.chargedCents)
                setLastChargedAt(new Date().toISOString())
                if (typeof payload?.chargedOnce === 'boolean') {
                  setCurrentThreadCharged(payload.chargedOnce)
                } else if (payload.chargedCents >= 0) {
                  setCurrentThreadCharged(true)
                }
                try { window.dispatchEvent(new Event('credits:refresh')) } catch {}
              }
            } catch {
              // Ignore malformed charge payloads
            }
          } else if (trimmed.startsWith('data:')) {
            const raw = trimmed.replace(/^data:\s*/, '')
            let token = ''
            try {
              const parsed = JSON.parse(raw)
              if (typeof parsed === 'string') {
                token = parsed
              } else if (parsed && typeof parsed.token === 'string') {
                token = parsed.token
              } else {
                token = raw
              }
            } catch {
              token = raw
            }
            fullResponse += token
          } else if (trimmed.startsWith('event: end')) {
            sawEnd = true
          }
        }

        if (fullResponse) {
          setMessages((prev) => [...prev, { role: 'assistant', content: fullResponse }])
        } else {
          const recovered = await recoverAssistantMessage()
          if (!recovered) {
            setError('No response received. Please try again.')
          }
        }

        if (sawEnd) {
          const threadsRes = await fetch(threadsUrl)
          if (threadsRes.ok) {
            const threadsData = await threadsRes.json()
            if (threadsData.threads) {
              setThreads(threadsData.threads)
                if (!currentThreadId && threadsData.threads.length > 0 && !isFoodEntry) {
                  setCurrentThreadId(threadsData.threads[0].id)
                }
            }
          }
        }
      }

      if (res.ok && isEventStream && res.body) {
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        let hasAssistant = false
        let fullResponse = ''
        
        while (true) {
          const { value, done } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const parts = buffer.split('\n\n')
          buffer = parts.pop() || ''
          for (const chunk of parts) {
            if (chunk.startsWith('event: charged')) {
              const dataLine = chunk
                .split('\n')
                .map((line) => line.trim())
                .find((line) => line.startsWith('data:'))
              const raw = dataLine ? dataLine.replace(/^data:\s*/, '') : ''
              try {
                const payload = JSON.parse(raw)
                if (typeof payload?.chargedCents === 'number') {
                  setLastChargedCost(payload.chargedCents)
                  setLastChargedAt(new Date().toISOString())
                  if (typeof payload?.chargedOnce === 'boolean') {
                    setCurrentThreadCharged(payload.chargedOnce)
                  } else if (payload.chargedCents >= 0) {
                    setCurrentThreadCharged(true)
                  }
                  try { window.dispatchEvent(new Event('credits:refresh')) } catch {}
                }
              } catch {
                // Ignore malformed charge payloads
              }
            } else if (chunk.startsWith('data: ')) {
              const raw = chunk.slice(6).trim()
              let token = ''
              // Prefer JSON payloads to preserve newlines; fall back to raw
              try {
                const parsed = JSON.parse(raw)
                if (typeof parsed === 'string') {
                  token = parsed
                } else if (parsed && typeof parsed.token === 'string') {
                  token = parsed.token
                } else {
                  token = raw
                }
              } catch {
                token = raw
              }
              fullResponse += token
              if (!hasAssistant) {
                setMessages((prev) => [...prev, { role: 'assistant', content: token }])
                hasAssistant = true
              } else {
                setMessages((prev) => {
                  const copy = prev.slice()
                  copy[copy.length - 1] = { role: 'assistant', content: (copy[copy.length - 1] as any).content + token }
                  return copy
                })
              }
            } else if (chunk.startsWith('event: end')) {
              // Response complete - reload threads to get updated title
              const threadsRes = await fetch(threadsUrl)
              if (threadsRes.ok) {
                const threadsData = await threadsRes.json()
                if (threadsData.threads) {
                  setThreads(threadsData.threads)
                  // Update currentThreadId if we created a new thread
                  if (!currentThreadId && threadsData.threads.length > 0 && !isFoodEntry) {
                    setCurrentThreadId(threadsData.threads[0].id)
                  }
                }
              }
            }
          }
        }
        if (!hasAssistant && !fullResponse) {
          const recovered = await recoverAssistantMessage()
          if (!recovered) {
            setError('No response received. Please try again.')
          }
        }
      } else if (res.ok && isEventStream) {
        const raw = await res.text()
        await parseSsePayload(raw)
      } else {
        const data = await res.json().catch(() => null)
        const textOut = data?.assistant as string | undefined
        if (textOut) {
          setMessages((prev) => [...prev, { role: 'assistant', content: textOut }])
        } else {
          const raw = resClone ? await resClone.text().catch(() => '') : ''
          if (raw.includes('data:')) {
            await parseSsePayload(raw)
          } else {
            const recovered = await recoverAssistantMessage()
            if (!recovered) {
              setError('No response received. Please try again.')
            }
          }
        }
        if (typeof data?.threadId === 'string' && data.threadId) {
          setCurrentThreadId(data.threadId)
        }
        if (typeof data?.chargedCostCents === 'number') {
          setLastChargedCost(data.chargedCostCents)
          setLastChargedAt(new Date().toISOString())
          if (typeof data?.chargedOnce === 'boolean') {
            setCurrentThreadCharged(data.chargedOnce)
          } else {
            setCurrentThreadCharged(true)
          }
          try { window.dispatchEvent(new Event('credits:refresh')) } catch {}
        }
        await refreshThreadsFromServer()
      }
    } catch (err: any) {
      const recovered = await recoverAssistantMessage()
      if (recovered) {
        setError(null)
        return
      }
      const raw =
        err?.name === 'AbortError'
          ? 'Talk to Helfi took too long to reply. Please try again.'
          : err?.message || 'Something went wrong'
      const safeMessage =
        raw.toLowerCase().includes('prisma') || raw.toLowerCase().includes('transaction')
          ? 'Something went wrong. Please try again.'
          : raw
      await refreshThreadsFromServer()
      setError(safeMessage)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    sendChatMessageRef.current = sendChatMessage
  }, [sendChatMessage])

  const handleAiConsentAgree = async () => {
    try { await saveAiConsent() } catch { setError('Could not save AI permission. Please try again.'); return }
    setShowAiConsent(false)
    const pending = pendingAiSendRef.current
    pendingAiSendRef.current = null
    if (pending) {
      void sendChatMessageRef.current?.(pending.messageText, pending.options)
    }
  }

  const handleAiConsentCancel = () => {
    pendingAiSendRef.current = null
    setShowAiConsent(false)
    setError('AI request not sent. No data was sent.')
  }

  // PROTECTED: FOOD_CHAT_BUILD_MEAL_HANDOFF START
  const openFoodOptionInMealBuilder = (option: ParsedFoodOption) => {
    const title = String(option?.title || '').trim()
    const ingredients = Array.isArray(option?.ingredients)
      ? option.ingredients.map((line) => String(line || '').trim()).filter(Boolean).slice(0, 60)
      : []
    const steps = Array.isArray(option?.steps)
      ? option.steps.map((line) => String(line || '').trim()).filter(Boolean).slice(0, 30)
      : []
    if (!title || (ingredients.length === 0 && steps.length === 0)) {
      setError('This recommendation does not have enough detail to build yet.')
      return
    }

    const draft = {
      title,
      servings: option.servings ?? 1,
      prepMinutes: option.prepMinutes ?? null,
      cookMinutes: option.cookMinutes ?? null,
      ingredients,
      prefillItems: [],
      steps,
      sourceUrl: null,
      saveRecipe: false,
      createdAt: Date.now(),
    }

    try {
      sessionStorage.setItem('food:recipeImportDraft', JSON.stringify(draft))
    } catch {
      setError('Could not open Build a meal right now. Please try again.')
      setOpeningFoodOptionKey(null)
      return
    }

    setError(null)
    setOpeningFoodOptionKey(option.key)
    const qs = new URLSearchParams()
    qs.set('date', isIsoDate(selectedDate || '') ? String(selectedDate) : buildTodayIso())
    qs.set('category', option.category || 'uncategorized')
    qs.set('recipeImport', '1')
    qs.set('t', String(Date.now()))
    router.push(`/food/build-meal?${qs.toString()}`)
  }
  // PROTECTED: FOOD_CHAT_BUILD_MEAL_HANDOFF END

  const renderFormattedContent = (content: string, enableMacroColors = false) => {
    const formatted = formatChatContent(content)
    const paragraphs = formatted.split(/\n\n+/)
    const macroColorMap: Record<string, string> = {
      protein: '#ef4444',
      carbs: '#22c55e',
      fat: '#6366f1',
      fiber: '#12adc9',
      fibre: '#12adc9',
      sugar: '#f97316',
    }
    const headingLabels = ['Macros', 'After eating', 'Current totals', 'Consumed', 'Targets', 'Remaining']
    const headingRegex = new RegExp(`^(${headingLabels.join('|')}):\\s*`, 'i')
    const optionRegex = /^Option\s+\d+:\s*/i
    const shouldNormalizeMacros = (value: string) =>
      /(?:kcal|calories|protein|carbs|fat|fiber|fibre|sugar)/i.test(value) &&
      /(?:\d|kcal|\bg\b|unknown|approximate)/i.test(value)
    const normalizeMacroSeparators = (value: string) => {
      if (!enableMacroColors) return value
      if (!shouldNormalizeMacros(value)) return value
      return value.replace(/,\s+/g, ' - ').replace(/\s+-\s+/g, ' - ').trim()
    }
    const renderMacroSegments = (line: string) => {
      const normalized = normalizeMacroSeparators(line)
      const parts = normalized.split(' - ').filter(Boolean)
      return parts.map((part, idx) => {
        const lower = part.toLowerCase()
        const macroKey = enableMacroColors && shouldNormalizeMacros(part)
          ? Object.keys(macroColorMap).find((key) => lower.includes(key))
          : undefined
        const style = macroKey ? { color: macroColorMap[macroKey] } : undefined
        return (
          <span key={`${part}-${idx}`} style={style} className={macroKey ? 'font-semibold' : undefined}>
            {part}
            {idx < parts.length - 1 ? ' - ' : ''}
          </span>
        )
      })
    }
    return paragraphs.map((para, paraIdx) => {
      const trimmed = para.trim()
      if (!trimmed) return null
      const lines = trimmed.split('\n')
      return (
        <div key={paraIdx} className={paraIdx > 0 ? 'mt-4' : ''}>
          {lines.map((line, lineIdx) => {
            const lineTrimmed = line.trim()
            if (!lineTrimmed) return <div key={lineIdx} className="h-2" />

            const boldLine =
              lineTrimmed.startsWith('**') && lineTrimmed.endsWith('**') && lineTrimmed.length > 4
            const lineContent = boldLine ? lineTrimmed.slice(2, -2).trim() : lineTrimmed
            const headingSource = lineContent.replace(/^\*\*([^*]+)\*\*/, '$1')
            const optionSource = headingSource.replace(/^\*\*(Option\s+\d+:)\*\*/i, '$1')

            const macroHeadingMatch = headingSource.match(/^Macros(?:\s*\([^)]+\))?:?\s*(.*)$/i)
            if (macroHeadingMatch) {
              const label = headingSource.split(':')[0].trim() || 'Macros'
              const rest = macroHeadingMatch[1] || ''
              return (
                <div key={lineIdx} className={lineIdx > 0 ? 'mt-2' : ''}>
                  <strong className="font-semibold text-gray-900">{label}:</strong>{' '}
                  {renderMacroSegments(rest)}
                </div>
              )
            }

            const headingMatch = headingSource.match(headingRegex)
            if (headingMatch) {
              const label = headingMatch[1]
              const rest = headingSource.replace(headingRegex, '')
              return (
                <div key={lineIdx} className={lineIdx > 0 ? 'mt-2' : ''}>
                  <strong className="font-semibold text-gray-900">{label}:</strong>{' '}
                  {renderMacroSegments(rest)}
                </div>
              )
            }

            const optionMatch = optionSource.match(optionRegex)
            if (optionMatch) {
              const label = optionMatch[0].trim()
              const rest = optionSource.replace(optionRegex, '')
              return (
                <div key={lineIdx} className={lineIdx > 0 ? 'mt-2' : ''}>
                  <strong className="font-semibold text-gray-900">{label}</strong>{' '}
                  {rest}
                </div>
              )
            }

            const numberedMatch = lineContent.match(/^(\d+)\.\s+(.+)$/)
            if (numberedMatch) {
              const parts = numberedMatch[2].split(/(\*\*.*?\*\*)/g)
              return (
                <div key={lineIdx} className="ml-4 mb-1.5">
                  <span className="font-medium">{numberedMatch[1]}.</span>{' '}
                  {parts.map((part, j) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                      return <strong key={j} className="font-semibold">{part.slice(2, -2)}</strong>
                    }
                    const lower = part.toLowerCase()
                    const macroKey =
                      enableMacroColors && shouldNormalizeMacros(part)
                        ? Object.keys(macroColorMap).find((key) => lower.includes(key))
                        : undefined
                    const style = macroKey ? { color: macroColorMap[macroKey] } : undefined
                    return (
                      <span
                        key={j}
                        style={style}
                        className={
                          macroKey
                            ? 'font-semibold'
                            : boldLine
                            ? 'font-semibold'
                            : undefined
                        }
                      >
                        {part}
                      </span>
                    )
                  })}
                </div>
              )
            }

            const bulletMatch = lineContent.match(/^[-•*]\s+(.+)$/)
            if (bulletMatch) {
              const parts = bulletMatch[1].split(/(\*\*.*?\*\*)/g)
              return (
                <div key={lineIdx} className="ml-4 mb-1.5">
                  <span className="mr-2">•</span>
                  {parts.map((part, j) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                      return <strong key={j} className="font-semibold">{part.slice(2, -2)}</strong>
                    }
                    const lower = part.toLowerCase()
                    const macroKey =
                      enableMacroColors && shouldNormalizeMacros(part)
                        ? Object.keys(macroColorMap).find((key) => lower.includes(key))
                        : undefined
                    const style = macroKey ? { color: macroColorMap[macroKey] } : undefined
                    return (
                      <span
                        key={j}
                        style={style}
                        className={
                          macroKey
                            ? 'font-semibold'
                            : boldLine
                            ? 'font-semibold'
                            : undefined
                        }
                      >
                        {part}
                      </span>
                    )
                  })}
                </div>
              )
            }

            const normalized = normalizeMacroSeparators(lineContent)
            const parts = normalized.split(/(\*\*.*?\*\*)/g)
            return (
              <div key={lineIdx} className={lineIdx > 0 ? 'mt-2' : ''}>
                {parts.map((part, j) => {
                  if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={j} className="font-semibold">{part.slice(2, -2)}</strong>
                  }
                  const lower = part.toLowerCase()
                  const macroKey =
                    enableMacroColors && shouldNormalizeMacros(part)
                      ? Object.keys(macroColorMap).find((key) => lower.includes(key))
                      : undefined
                  const style = macroKey ? { color: macroColorMap[macroKey] } : undefined
                  return (
                    <span
                      key={j}
                      style={style}
                      className={
                        macroKey
                          ? 'font-semibold'
                          : boldLine
                          ? 'font-semibold'
                          : undefined
                      }
                    >
                      {part}
                    </span>
                  )
                })}
              </div>
            )
          })}
        </div>
      )
    })
  }

  const renderFoodMacroProgressCard = (
    label: string,
    totals: FoodMacroValues,
    targets: FoodMacroValues,
  ) => {
    const rows = [
      { key: 'protein' as const, label: 'Protein', bar: 'bg-red-500', text: 'text-red-500' },
      { key: 'carbs' as const, label: 'Carbs', bar: 'bg-green-500', text: 'text-green-500' },
      { key: 'fat' as const, label: 'Fat', bar: 'bg-indigo-500', text: 'text-indigo-500' },
      { key: 'fiber' as const, label: 'Fibre', bar: 'bg-cyan-500', text: 'text-cyan-500' },
      { key: 'sugar' as const, label: 'Sugar (max)', bar: 'bg-orange-500', text: 'text-orange-500' },
    ]
    const caloriesLabel =
      totals.calories != null ? `${Math.round(totals.calories)} kcal` : 'N/A'

    return (
      <div className="rounded-2xl border border-gray-200 bg-white px-4 py-4 shadow-sm">
        <div className="text-[15px] md:text-[13px] font-semibold text-gray-900">{label}: {caloriesLabel}</div>
        <div className="mt-3"><NutrientCards values={totals} /></div>
        <div className="mt-3 space-y-3">
          {rows.map((row) => {
            const consumed = totals[row.key]
            const target = targets[row.key]
            if (consumed == null || target == null || target <= 0) return null
            const left = target - consumed
            const leftLabel =
              row.key === 'sugar'
                ? left >= 0
                  ? `${Math.round(left * 10) / 10} g left`
                  : `${Math.round(Math.abs(left) * 10) / 10} g over`
                : left >= 0
                ? `${Math.round(left * 10) / 10} g left`
                : `${Math.round(Math.abs(left) * 10) / 10} g over`
            const percent = Math.max(0, Math.min(100, (consumed / target) * 100))
            return (
              <div key={row.key}>
                <div className="flex items-baseline justify-between gap-2 text-[14px] md:text-[12px]">
                  <div className="min-w-0 truncate">
                    <span className="font-semibold text-gray-900">{row.label}</span>{' '}
                    <span className="text-gray-700">{Math.round(consumed * 10) / 10} / {Math.round(target * 10) / 10} g</span>{' '}
                    <span className={`font-semibold ${row.text}`}>{leftLabel}</span>
                  </div>
                  <span className="font-semibold text-gray-800">{Math.round(percent)}%</span>
                </div>
                <div className="mt-1 h-3 w-full rounded-full bg-gray-200">
                  <div className={`h-3 rounded-full ${row.bar}`} style={{ width: `${percent}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const threadList = (
    <div className="flex flex-col h-full">
      <div className="p-3">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex w-full items-center justify-between gap-3 overflow-hidden rounded-lg bg-white border border-gray-200/60 shadow-sm hover:shadow-md hover:border-gray-300 h-10 px-3 transition-all duration-200"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 20 }}>add</span>
            <span className="text-[16px] md:text-sm font-medium text-gray-600">New chat</span>
          </div>
          <span className="material-symbols-outlined text-gray-300" style={{ fontSize: 18 }}>edit_square</span>
        </button>
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={toggleSelectMode}
            className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[13px] md:text-[11px] font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
              {selectionMode ? 'check_circle' : 'checklist'}
            </span>
            {selectionMode ? 'Done selecting' : 'Select chats'}
          </button>
          {selectionMode && (
            <button
              type="button"
              onClick={toggleSelectAllThreads}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[13px] md:text-[11px] font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                {allSelected ? 'remove_done' : 'select_all'}
              </span>
              {allSelected ? 'Clear all' : 'Select all'}
            </button>
          )}
        </div>
        {selectionMode && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[13px] md:text-[11px] text-gray-500">{selectedCount} selected</span>
            <button
              type="button"
              onClick={archiveSelectedThreads}
              disabled={selectedCount === 0 || bulkActionPending}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[13px] md:text-[11px] font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>archive</span>
              Archive
            </button>
            <button
              type="button"
              onClick={deleteSelectedThreads}
              disabled={selectedCount === 0 || bulkActionPending}
              className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-[13px] md:text-[11px] font-semibold text-red-700 shadow-sm hover:bg-red-100 disabled:opacity-50"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
              Delete
            </button>
          </div>
        )}
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-5">
        {threadGroups.map((group) => (
          group.items.length > 0 ? (
            <div key={group.label} className="flex flex-col gap-1">
              <h3 className="text-[12px] md:text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-3 pt-2 pb-2">
                {group.label}
              </h3>
              {group.items.map((thread) => {
                const isSelected = selectedThreadIds.includes(thread.id)
                return (
                  <div key={thread.id} className="flex items-center gap-2 group">
                    {selectionMode && (
                      <button
                        type="button"
                        onClick={() => toggleThreadSelection(thread.id)}
                        className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                          isSelected ? 'border-[#10a27e] bg-[#10a27e]' : 'border-gray-300 bg-white'
                        }`}
                        aria-label={isSelected ? 'Deselect chat' : 'Select chat'}
                      >
                        {isSelected && (
                          <span className="material-symbols-outlined text-white" style={{ fontSize: 16 }}>
                            check
                          </span>
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (selectionMode) {
                          toggleThreadSelection(thread.id)
                          return
                        }
                        if (longPressTriggeredRef.current) {
                          longPressTriggeredRef.current = false
                          return
                        }
                        handleSelectThread(thread.id)
                      }}
                      onPointerDown={(event) => {
                        if (selectionMode) return
                        startLongPress(event, thread.id)
                      }}
                      onPointerUp={() => {
                        if (selectionMode) return
                        endLongPress()
                      }}
                      onPointerCancel={() => {
                        if (selectionMode) return
                        endLongPress()
                      }}
                      onContextMenu={(event) => {
                        if (selectionMode) return
                        event.preventDefault()
                        openThreadActions(thread.id)
                      }}
                      className={`flex-1 min-w-0 flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                        currentThreadId === thread.id
                          ? 'bg-white shadow-sm border border-gray-100'
                          : 'hover:bg-gray-100/80'
                      }`}
                      style={{ WebkitUserSelect: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
                    >
                      <span className={`flex-1 min-w-0 truncate text-[15px] md:text-[13px] font-medium ${
                        currentThreadId === thread.id ? 'text-gray-900' : 'text-gray-500'
                      }`}>
                        {thread.title || 'New chat'}
                      </span>
                    </button>
                  </div>
                )
              })}
            </div>
          ) : null
        ))}
        {archivedThreads.length > 0 && (
          <div className="flex flex-col gap-1">
            <h3 className="text-[12px] md:text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-3 pt-2 pb-2">
              Archived
            </h3>
            {archivedThreads.map((thread) => {
              const isSelected = selectedThreadIds.includes(thread.id)
              return (
                <div key={thread.id} className="flex items-center gap-2 group">
                  {selectionMode && (
                    <button
                      type="button"
                      onClick={() => toggleThreadSelection(thread.id)}
                      className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                        isSelected ? 'border-[#10a27e] bg-[#10a27e]' : 'border-gray-300 bg-white'
                      }`}
                      aria-label={isSelected ? 'Deselect chat' : 'Select chat'}
                    >
                      {isSelected && (
                        <span className="material-symbols-outlined text-white" style={{ fontSize: 16 }}>
                          check
                        </span>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (selectionMode) {
                        toggleThreadSelection(thread.id)
                        return
                      }
                      if (longPressTriggeredRef.current) {
                        longPressTriggeredRef.current = false
                        return
                      }
                      handleSelectThread(thread.id)
                    }}
                    onPointerDown={(event) => {
                      if (selectionMode) return
                      startLongPress(event, thread.id)
                    }}
                    onPointerUp={() => {
                      if (selectionMode) return
                      endLongPress()
                    }}
                    onPointerCancel={() => {
                      if (selectionMode) return
                      endLongPress()
                    }}
                    onContextMenu={(event) => {
                      if (selectionMode) return
                      event.preventDefault()
                      openThreadActions(thread.id)
                    }}
                    className={`flex-1 min-w-0 flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      currentThreadId === thread.id
                        ? 'bg-white shadow-sm border border-gray-100'
                        : 'hover:bg-gray-100/80'
                    }`}
                    style={{ WebkitUserSelect: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
                  >
                    <span className={`flex-1 min-w-0 truncate text-[15px] md:text-[13px] font-medium ${
                      currentThreadId === thread.id ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {thread.title || 'New chat'}
                    </span>
                  </button>
                </div>
              )
            })}
          </div>
        )}
        {!hasVisibleThreads && archivedThreads.length === 0 && (
          <div className="px-3 text-[13px] md:text-xs text-gray-400">No chats yet.</div>
        )}
      </div>
    </div>
  )

  const wrapperClass = expanded
    ? `fixed inset-0 z-[9999] bg-[#f6f8f7] flex flex-col min-h-0 ${className}`
    : `flex flex-col min-h-0 h-full ${className}`

  const chatUI = (
    <div className={wrapperClass} style={expanded ? { paddingTop: 'env(safe-area-inset-top, 0px)' } : undefined}>
      <AiConsentModal
        open={showAiConsent}
        onAgree={handleAiConsentAgree}
        onCancel={handleAiConsentCancel}
      />
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[#f6f8f7]/95 backdrop-blur px-4 py-3 border-b border-gray-200/60">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExit}
            className={`flex h-10 w-10 items-center justify-center rounded-lg hover:bg-gray-100 ${
              showExitButton ? '' : 'lg:hidden'
            }`}
            aria-label="Exit chat"
          >
            <span className="material-symbols-outlined text-2xl text-gray-700">arrow_back</span>
          </button>
          <button
            type="button"
            onClick={() => setThreadsOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-gray-100 lg:hidden"
            aria-label="Open chat list"
          >
            <span className="material-symbols-outlined text-2xl text-gray-700">menu</span>
          </button>
        </div>
        <div className="flex-1 text-center">
          <div className="text-[16px] md:text-sm font-semibold text-gray-900">{historyMode ? 'Chat History' : 'Talk to Helfi'}</div>
          <div className="text-[11px] text-gray-400 hidden md:block truncate">{currentThreadTitle}</div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex">
            <UsageMeter compact={true} className="mt-0" feature="voiceChat" />
          </div>
          <button
            type="button"
            onClick={handleNewChat}
            className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-gray-100"
            aria-label="New chat"
          >
            <span className="material-symbols-outlined text-2xl text-gray-700">edit_square</span>
          </button>
          {!hideExpandToggle && (
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-gray-100"
              aria-label={expanded ? 'Exit full screen' : 'Full screen'}
            >
              <span className="material-symbols-outlined text-2xl text-gray-700">
                {expanded ? 'close_fullscreen' : 'open_in_full'}
              </span>
            </button>
          )}
          <VoiceChatProfileMenu />
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        <aside className="hidden lg:flex w-[260px] flex-col bg-[#f9fafb] border-r border-gray-100">
          {threadList}
        </aside>

        <section className="flex flex-col flex-1 min-h-0">
          <div
            ref={containerRef}
            className="flex-1 min-h-0 overflow-y-auto px-4 py-6"
            aria-live="polite"
          >
            <div className="mx-auto flex max-w-3xl flex-col gap-10">
              {messages.length === 0 && !loading && (
                <div className="flex flex-col items-center justify-center text-center">
                  {hasHealthTipContext ? (
                    <>
                      <h1 className="text-2xl font-bold tracking-tight text-gray-900">Questions about this tip</h1>
                      {healthTipTitle && (
                        <p className="mt-2 text-sm text-gray-500 max-w-md">“{healthTipTitle}”</p>
                      )}
                      <div className="mt-8 grid w-full max-w-md gap-3">
                        {healthTipSuggestionQuestions.map((q) => (
                          <button
                            key={q}
                            onClick={() => setInput(q)}
                            className="rounded-xl border border-gray-200 bg-white p-4 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 active:scale-[0.98]"
                            type="button"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-full max-w-md">
                        <UsageMeter inline className="w-full" feature="voiceChat" />
                      </div>
                      <h1 className="mt-6 text-2xl font-bold tracking-tight text-gray-900">
                        {isFoodEntry ? 'Food Diary Macro Coach' : 'How can I help you today?'}
                      </h1>
                      <div className="mt-4 w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-4 text-left text-[16px] md:text-sm text-gray-600 shadow-sm">
                        <div className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                          {isFoodEntry ? 'What this can do' : 'How Talk to Helfi works'}
                        </div>
                        {isFoodEntry ? (
                          <ul className="mt-3 space-y-2 text-[15px] md:text-[13px] text-gray-600">
                            <li>Uses your current Food Diary totals to spot macro gaps.</li>
                            <li>Suggests what to eat right now based on what you are missing.</li>
                            <li>Upload a menu, meal, fridge, pantry, or nutrition label photo.</li>
                            <li>Photo notes cost an extra 10 credits per image. Barcode scans cost 3 credits.</li>
                          </ul>
                        ) : (
                          <ul className="mt-3 space-y-2 text-[15px] md:text-[13px] text-gray-600">
                            <li>Each chat costs 10 credits once (not per response).</li>
                            <li>We show the estimate before sending and confirm the charge after the first response.</li>
                            <li>Your chats are saved unless you delete them, so you can revisit past conversations.</li>
                            <li>Helfi can reference older chats when it helps answer a new question.</li>
                          </ul>
                        )}
                      </div>
                      <div className="mt-8 w-full max-w-sm">
                        <div className="flex items-center justify-center gap-2 mb-3">
                          <span className="material-symbols-outlined text-[#10a27e] text-xl">lightbulb</span>
                          <h3 className="text-[12px] md:text-xs font-bold uppercase tracking-wider text-gray-400">Examples</h3>
                        </div>
                        <div className="flex flex-col gap-3">
                          {effectiveExampleQuestions.map((q) => (
                            <button
                              key={q}
                              onClick={() => setInput(q)}
                              className="rounded-xl border border-gray-200 bg-white p-4 text-[16px] md:text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 active:scale-[0.98]"
                              type="button"
                            >
                              “{q}”
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* PROTECTED: FOOD_CHAT_ASSISTANT_OPTION_RENDER START */}
              {messages.map((m, idx) => {
                const isLast = idx === messages.length - 1
                const assistantRef = m.role === 'assistant' && isLast ? latestAssistantRef : undefined
                const parsedFoodPayload =
                  m.role === 'assistant' && isFoodEntry ? parseFoodAssistantResponse(m.content) : null
                const parsedFoodOptions = parsedFoodPayload?.options || []
                const rawMessageContentForDisplay = parsedFoodPayload?.displayContent || m.content
                const macroSnapshot =
                  m.role === 'assistant' && isFoodEntry
                    ? parseFoodMacroSnapshot(rawMessageContentForDisplay)
                    : null
                const shouldHideMacroSummaryText =
                  Boolean(macroSnapshot?.targets) && Boolean(macroSnapshot?.current || macroSnapshot?.after)
                const messageContentForDisplay = shouldHideMacroSummaryText
                  ? stripFoodMacroSummaryFromDisplay(rawMessageContentForDisplay)
                  : rawMessageContentForDisplay
                return (
                <div ref={assistantRef} key={idx} className={`group flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`hidden md:flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    m.role === 'user'
                      ? 'bg-helfi-green text-white shadow-md'
                      : 'border border-gray-100 bg-white text-black shadow-sm'
                  }`}>
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                      {m.role === 'user' ? 'person' : 'smart_toy'}
                    </span>
                  </div>
                  <div className={`${m.role === 'user' ? 'max-w-[85%] text-right' : 'flex-1'}`}>
                    {m.role === 'assistant' ? (
                      <div className="w-full space-y-2 rounded-2xl border border-gray-200 bg-gray-100 px-6 py-5 shadow-sm">
                        <div className="text-[12px] md:text-[11px] font-bold uppercase tracking-wide text-gray-500">Health Assistant</div>
                        <div className="text-[18px] md:text-[16px] leading-7 text-gray-800 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                          {renderFormattedContent(messageContentForDisplay, true)}
                        </div>
                        {macroSnapshot?.targets && macroSnapshot.current && (
                          <div className="mt-3">
                            {renderFoodMacroProgressCard('Current totals', macroSnapshot.current, macroSnapshot.targets)}
                          </div>
                        )}
                        {macroSnapshot?.targets && macroSnapshot.after && (
                          <div className="mt-3">
                            {renderFoodMacroProgressCard('After eating', macroSnapshot.after, macroSnapshot.targets)}
                          </div>
                        )}
                        {parsedFoodOptions.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {parsedFoodOptions.map((option) => (
                              <div key={option.key} className="rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-3">
                                <div className="text-sm font-semibold text-emerald-900">
                                  Option {option.index}: {option.title}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => openFoodOptionInMealBuilder(option)}
                                  disabled={openingFoodOptionKey === option.key || loading}
                                  className="mt-2 w-full sm:w-auto px-3 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold disabled:opacity-60"
                                >
                                  {openingFoodOptionKey === option.key ? 'Opening builder…' : 'Build this meal'}
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-helfi-green px-5 py-4 text-[18px] md:text-[16px] leading-7 text-white font-medium shadow-sm whitespace-pre-wrap break-words">
                        {messageContentForDisplay}
                      </div>
                    )}
                  </div>
                </div>
              )})}
              {/* PROTECTED: FOOD_CHAT_ASSISTANT_OPTION_RENDER END */}

              {!isFoodEntry && messages[messages.length - 1]?.role === 'assistant' && (
                <div className="group flex gap-4">
                  <div className="hidden md:flex h-8 w-8 shrink-0" />
                  <div className="flex-1">
                    <PractitionerRecommendations
                      sourceArea="chat"
                      issueText={issueTextForAssistantMessage(messages.length - 1)}
                      compact
                    />
                  </div>
                </div>
              )}

              {loading && (
                <div className="group flex gap-4">
                  <div className="hidden md:flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-100 bg-white text-black shadow-sm">
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>smart_toy</span>
                  </div>
                  <div className="flex-1">
                    <div className="inline-block rounded-2xl border border-gray-200 bg-gray-100 px-6 py-5 shadow-sm">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          </div>

          <div className="relative bg-gradient-to-t from-[#f6f8f7] via-[#f6f8f7]/95 to-transparent pt-8 pb-6">
            <div className="mx-auto max-w-3xl px-4">
              {pendingBarcodeContext && (
                <div className="mb-3 flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-[14px] md:text-[12px] text-blue-900">
                  <span>Scanned item ready: {pendingBarcodeContext.label}</span>
                  <button
                    type="button"
                    onClick={clearPendingBarcodeContext}
                    className="rounded-lg px-2 py-1 text-[12px] md:text-[11px] font-semibold text-blue-900 hover:bg-blue-100"
                  >
                    Remove
                  </button>
                </div>
              )}
              {!context && !isNativeWebView && !isFoodEntry && !historyMode && diaryActor && !pendingPhotos.length && !pendingBarcodeContext && (
                diaryActive && diary ? (
                  <div className="mb-3 rounded-2xl bg-green-50 p-3 text-sm text-gray-900">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong>{diary.savedDate ? 'Entry saved' : diary.draft ? 'Review your entry' : 'Log food or exercise'}</strong>
                      <button type="button" disabled={diaryBusy || isListening} className="min-h-10 px-3 font-semibold text-[#267245] disabled:opacity-50" onClick={() => void sendDiary('cancel')}>
                        {diaryDone ? 'Done' : 'Cancel'}
                      </button>
                    </div>
                    <div role="status" className="max-h-[28dvh] overflow-auto whitespace-pre-wrap break-words">
                      {diaryBusy ? 'Checking your entry…' : diary.message || (!diaryDone && 'Try “I walked 3 kilometres” or “Log one KFC Zinger Burger for lunch”.')}
                    </div>
                    {diaryDone ? (
                      <Link className="mt-2 inline-block font-semibold text-[#267245] underline" href={diary.savedDate ? `/food?date=${diary.savedDate}` : '/food'}>Check diary</Link>
                    ) : (
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span>{diary.draft ? 'Speak or type a correction, or save this entry.' : 'Review before saving.'}</span>
                        {diary.draft && <button type="button" disabled={diaryBusy || isListening || !!input.trim()} className="min-h-11 rounded-xl bg-[#267245] px-4 font-semibold text-white disabled:opacity-50" onClick={() => void sendDiary('save')}>Save entry</button>}
                      </div>
                    )}
                    <div className="mt-1 text-xs text-gray-700">{diary.charged ? `Charged ${diary.charged} credits` : 'Separate from chat. New requests use 3 or more paid credits.'}</div>
                  </div>
                ) : (
                  <button type="button" onClick={openDiary} disabled={loading || isListening} className="mb-2 min-h-10 rounded-xl bg-green-50 px-3 text-sm font-semibold text-[#267245] hover:bg-green-100 disabled:opacity-50">Log food or exercise</button>
                )
              )}
              {!diaryActive && (estimatedCost !== null || lastChargedCost !== null) && (
                <div className="flex flex-wrap gap-4 text-[13px] md:text-[11px] text-gray-500 mb-3">
                  {estimatedChatCost !== null && (
                    <span>
                      Estimated <span className="font-semibold text-gray-700">{estimatedChatCost} credits</span>{' '}
                      {currentThreadCharged ? '(already covered)' : 'per chat'}
                    </span>
                  )}
                  {estimatedPhotoCost > 0 && (
                    <span>
                      Photo notes <span className="font-semibold text-gray-700">{estimatedPhotoCost} credits</span>
                      {' '}for {pendingPhotos.length} photo{pendingPhotos.length > 1 ? 's' : ''}
                    </span>
                  )}
                  {lastChargedCost !== null && (
                    <span>
                      Charged <span className="font-semibold text-gray-700">{lastChargedCost} credits</span>
                      {lastChargedCost === 0 && currentThreadCharged ? ' (already charged this chat)' : ''}
                    </span>
                  )}
                  {lastChargedAt && (
                    <span className="text-gray-400">
                      {new Date(lastChargedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
              )}
              <MedicalNotice kind={isFoodEntry || diaryActive ? 'foodChat' : 'chat'} />
              <form
                className="flex w-full flex-col rounded-2xl border border-gray-200 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition-all focus-within:shadow-lg focus-within:border-gray-300"
                onSubmit={handleSubmit}
                style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 8px)' }}
              >
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  multiple
                  className="hidden"
                  onChange={handlePhotoSelected}
                />
                {pendingPhotos.length > 0 && (
                  <div className="mx-4 mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[14px] md:text-[12px] text-amber-800">
                    <div className="flex items-center justify-between gap-2">
                      <span>
                        {pendingPhotos.length} {photoModeLabel}
                        {pendingPhotos.length > 1 ? 's' : ''} selected (adds{' '}
                        {PHOTO_ANALYSIS_COST_CREDITS * pendingPhotos.length} credits)
                      </span>
                      <button
                        type="button"
                        onClick={clearPendingPhotos}
                        className="rounded-lg px-2 py-1 text-[13px] md:text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                      >
                        Remove all
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {pendingPhotos.map((photo, idx) => (
                        <button
                          key={`${photo.name}-${idx}`}
                          type="button"
                          onClick={() => removePendingPhoto(idx)}
                          className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-white px-3 py-1 text-[12px] md:text-[11px] text-amber-900 hover:bg-amber-100"
                        >
                          <span className="truncate max-w-[160px]">{photo.name || `Photo ${idx + 1}`}</span>
                          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mx-3 mt-3 mb-2 flex items-end gap-2">
                  <button
                    type="button"
                    onClick={openPhotoMenu}
                    disabled={loading || isListening || diaryActive}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50"
                    aria-label="Add photo or scan barcode"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 30 }}>add</span>
                  </button>
                  <div className="relative flex-1 rounded-[28px] border border-gray-200 bg-[#f4f4f5]">
                    <textarea
                      ref={textareaRef}
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={onComposerKeyDown}
                      readOnly={diaryBusy || !!diaryDone}
                      placeholder={diaryActive ? (diaryDone ? 'Tap Done to return to chat' : diary?.message ? 'Answer or correct the entry' : 'Describe your meal or exercise') : 'Ask anything'}
                      rows={1}
                      className="max-h-[200px] min-h-[56px] w-full resize-none bg-transparent pl-5 pr-24 py-[14px] text-[18px] md:text-[16px] text-black placeholder-gray-500 focus:outline-none border-none focus:ring-0"
                    />
                    <div className="absolute bottom-2 right-2 flex items-center gap-2">
                      {hasSpeechRecognition && (
                        <button
                          type="button"
                          onClick={isListening ? stopListening : startListening}
                          disabled={loading || diaryBusy || !!diaryDone}
                          className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                            isListening
                              ? 'bg-red-500 text-white'
                              : 'text-gray-500 hover:bg-gray-200 hover:text-gray-700'
                          } disabled:opacity-50`}
                          aria-label={isListening ? 'Stop listening' : 'Start voice input'}
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>mic</span>
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={loading || isListening || diaryBusy || !!diaryDone || (!input.trim() && pendingPhotos.length === 0)}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-white hover:bg-gray-800 disabled:bg-gray-300 disabled:text-gray-500 transition-all shadow-sm"
                        aria-label={diaryActive ? 'Review entry' : 'Send message'}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_upward</span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>
              {error && <div className="mt-2 text-[13px] md:text-xs text-red-600">{error}</div>}
              <div className="mt-3 text-center text-[13px] md:text-[11px] text-gray-400">
                AI can make mistakes. Please verify important information.
              </div>
            </div>
          </div>
        </section>
      </div>

      {photoMenuOpen && (
        <div className="fixed inset-0 z-[9999] flex items-end justify-center">
          <button
            type="button"
            className="absolute inset-0 bg-black/30"
            onClick={() => setPhotoMenuOpen(false)}
            aria-label="Close photo menu"
          />
          <div className="relative w-full max-w-none sm:max-w-md bg-white rounded-t-3xl shadow-2xl pb-3">
            <div className="px-4 py-3 border-b border-gray-200">
              <div className="text-base font-semibold text-gray-900">Add a photo</div>
              <div className="text-xs text-gray-500 mt-1">Choose what you want the photo to represent.</div>
            </div>
            <div className="px-3 py-4">
              <button
                type="button"
                onClick={() => selectPhotoMode('menu')}
                className="w-full flex items-center justify-between px-6 py-4 text-left text-base text-gray-900 hover:bg-gray-50 rounded-xl"
              >
                Menu photo
                <span className="material-symbols-outlined text-gray-500" style={{ fontSize: 24 }}>restaurant</span>
              </button>
              <button
                type="button"
                onClick={() => selectPhotoMode('meal')}
                className="w-full flex items-center justify-between px-6 py-4 text-left text-base text-gray-900 hover:bg-gray-50 rounded-xl"
              >
                Meal photo
                <span className="material-symbols-outlined text-gray-500" style={{ fontSize: 24 }}>lunch_dining</span>
              </button>
              <button
                type="button"
                onClick={() => selectPhotoMode('inventory')}
                className="w-full flex items-center justify-between px-6 py-4 text-left text-base text-gray-900 hover:bg-gray-50 rounded-xl"
              >
                Fridge or pantry photo
                <span className="material-symbols-outlined text-gray-500" style={{ fontSize: 24 }}>kitchen</span>
              </button>
              <button
                type="button"
                onClick={() => selectPhotoMode('label')}
                className="w-full flex items-center justify-between px-6 py-4 text-left text-base text-gray-900 hover:bg-gray-50 rounded-xl"
              >
                Nutrition label photo
                <span className="material-symbols-outlined text-gray-500" style={{ fontSize: 24 }}>fact_check</span>
              </button>
              <button
                type="button"
                onClick={openBarcodeMenu}
                className="w-full flex items-center justify-between px-6 py-4 text-left text-base text-gray-900 hover:bg-gray-50 rounded-xl"
              >
                Scan barcode
                <span className="material-symbols-outlined text-gray-500" style={{ fontSize: 24 }}>qr_code_scanner</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showBarcodeScanner && (
        <div className="fixed inset-0 z-[9999] bg-black text-white">
          <div className="flex items-center justify-between px-4 py-4" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 8px)' }}>
            <div className="text-base font-semibold">Scan barcode</div>
            <button
              type="button"
              onClick={() => {
                stopBarcodeScanner()
                setShowBarcodeScanner(false)
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              aria-label="Close barcode scanner"
            >
              <span className="material-symbols-outlined text-2xl text-white">close</span>
            </button>
          </div>
          <div className="px-4 pb-6 space-y-4">
            <div className="rounded-3xl overflow-hidden bg-black border border-white/10">
              <video ref={barcodeVideoRef} className="h-[65vh] w-full object-cover" />
            </div>
            <div className="text-sm text-gray-200">{barcodeStatusHint}</div>
            {barcodeError && <div className="text-sm text-red-300">{barcodeError}</div>}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setShowManualBarcodeInput((prev) => !prev)}
                className="self-start rounded-lg border border-white/30 px-3 py-2 text-sm font-medium text-white hover:bg-white/10"
              >
                {showManualBarcodeInput ? 'Hide barcode input' : 'Type barcode instead'}
              </button>
              {showManualBarcodeInput && (
                <div className="flex items-center gap-2">
                  <input
                    value={barcodeValue}
                    onChange={(event) => setBarcodeValue(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        lookupBarcodeAndAsk(barcodeValue)
                      }
                    }}
                    placeholder="Enter barcode"
                    className="flex-1 rounded-lg border border-white/30 bg-black/40 px-3 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/30"
                  />
                  <button
                    type="button"
                    onClick={() => lookupBarcodeAndAsk(barcodeValue)}
                    className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-gray-100"
                  >
                    Search
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                stopBarcodeScanner()
                setShowBarcodeScanner(false)
              }}
              className="mt-2 w-full rounded-full border border-white/40 px-4 py-3 text-sm font-semibold text-white"
            >
              Close scanner
            </button>
          </div>
        </div>
      )}

      {threadsOpen && (
        <div className="fixed inset-0 z-[9999] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/30"
            onClick={() => setThreadsOpen(false)}
            aria-label="Close chat list"
          />
          <div className="absolute left-0 top-0 h-full w-[280px] bg-white shadow-xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
              <div className="text-sm font-semibold text-gray-900">Chats</div>
              <button
                type="button"
                onClick={() => setThreadsOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-gray-100"
                aria-label="Close chat list"
              >
                <span className="material-symbols-outlined text-xl text-gray-700">close</span>
              </button>
            </div>
            {threadList}
          </div>
        </div>
      )}

      {actionThreadId && (
        <div className="fixed inset-0 z-[9999] flex items-end justify-center">
          <button
            type="button"
            className="absolute inset-0 bg-black/30"
            onClick={closeThreadActions}
            aria-label="Close chat actions"
          />
          <div className="relative w-full max-w-none sm:max-w-md bg-white rounded-t-3xl shadow-2xl pb-3">
            {!renameOpen && !deleteConfirmOpen && (
              <div className="px-3 py-4">
                <button
                  type="button"
                  onClick={() => {
                    setRenameValue(actionThread?.title || '')
                    setRenameOpen(true)
                    setRenameCleared(false)
                  }}
                  className="w-full flex items-center justify-between px-6 py-4 text-left text-base text-gray-900 hover:bg-gray-50 rounded-xl"
                >
                  Rename
                  <span className="material-symbols-outlined text-gray-500" style={{ fontSize: 24 }}>edit_square</span>
                </button>
                <button
                  type="button"
                  onClick={() => actionThreadId && handleArchiveThread(actionThreadId)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left text-base text-gray-900 hover:bg-gray-50 rounded-xl"
                >
                  {actionThreadArchived ? 'Unarchive' : 'Archive'}
                  <span className="material-symbols-outlined text-gray-500" style={{ fontSize: 24 }}>
                    {actionThreadArchived ? 'unarchive' : 'archive'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmOpen(true)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left text-base text-red-600 hover:bg-red-50 active:bg-red-100 active:translate-y-[1px] active:scale-[0.99] transition rounded-xl"
                >
                  Delete
                  <span className="material-symbols-outlined text-red-500" style={{ fontSize: 24 }}>delete</span>
                </button>
              </div>
            )}

            {renameOpen && (
              <div className="px-6 py-5 overflow-hidden">
                <div className="text-base font-semibold text-gray-900 mb-3">Rename chat</div>
                <input
                  type="text"
                  value={renameValue}
                  onChange={(event) => setRenameValue(event.target.value)}
                  onFocus={() => {
                    if (!renameCleared) {
                      setRenameValue('')
                      setRenameCleared(true)
                    }
                  }}
                  placeholder="Chat title"
                  className="w-full min-w-0 max-w-full rounded-xl border border-gray-200 px-4 py-3 text-[16px] leading-6 focus:outline-none focus:ring-0 overflow-hidden text-ellipsis whitespace-nowrap"
                  style={{ WebkitTextSizeAdjust: '100%' }}
                />
                <div className="mt-5 flex gap-3">
                  <button
                    type="button"
                    onClick={closeThreadActions}
                    className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-base text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!actionThreadId) return
                      await handleRenameThread(actionThreadId, renameValue)
                      closeThreadActions()
                    }}
                    className="flex-1 rounded-xl bg-black px-4 py-3 text-base text-white hover:bg-gray-800"
                  >
                    Save
                  </button>
                </div>
              </div>
            )}

            {deleteConfirmOpen && (
              <div className="px-6 py-5">
                <div className="text-base font-semibold text-gray-900 mb-2">Delete this chat?</div>
                <div className="text-sm text-gray-500 mb-5">This can’t be undone.</div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={closeThreadActions}
                    className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-base text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!actionThreadId) return
                      setDeletePending(true)
                      await handleDeleteThread(actionThreadId)
                      setDeletePending(false)
                      closeThreadActions()
                    }}
                    disabled={deletePending}
                    className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-base text-white hover:bg-red-700 active:bg-red-700 active:translate-y-[1px] active:scale-[0.99] transition disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {deletePending ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )

  if (expanded && isClient && typeof document !== 'undefined') {
    return createPortal(chatUI, document.body)
  }

  return chatUI
}
