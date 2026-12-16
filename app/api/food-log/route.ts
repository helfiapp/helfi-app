import { isDeepStrictEqual } from 'node:util'
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getToken } from 'next-auth/jwt'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { savePrivateBarcodeCorrection } from '@/lib/food/barcode-corrections'
import { foodNumberOrNull } from '@/lib/food/openfoodfacts'
import { triggerBackgroundRegeneration } from '@/lib/insights/regeneration-service'
import { Prisma } from '@prisma/client'
import { isObjectStorageConfigured, put } from '@/lib/object-storage'
import { deleteFoodPhotosIfUnused } from '@/lib/food-photo-storage'
import { extractScopedBlobPath, mapToSignedBlobUrl } from '@/lib/blob-access'
import { createWriteGuard, hashPayload } from '@/lib/write-guard'
import { deleteSmartCoachNotificationsByCategories } from '@/lib/notification-inbox'
import { normalizeMealCategory } from '@/lib/food-log-categories'
import { validateNativeVoiceResolvedFood } from '@/lib/native-voice-resolved-food'

const FOOD_PHOTO_PREFIX = 'food-photos'
const FOOD_PHOTO_SCOPE = 'food-photo'
const FOOD_PHOTO_URL_TTL_SECONDS = 60 * 60

const isDataUrl = (value: string) => /^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(value)
const isRemoteUrl = (value: string) => /^https?:\/\//i.test(value)
const HOT_CHOCOLATE_KEY = 'hot chocolate'

// Native sends a separate title and ingredient list. Web meals can send the
// title in the first line of description. Punctuation belongs to the title.
function foodLogTitle(name: unknown, description: unknown, fallback = 'Food item') {
  const title = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : ''
  if (title) return title
  const firstLine = typeof description === 'string' ? description.trim().split('\n', 1)[0] : ''
  return firstLine.split('Calories:', 1)[0].trim() || fallback
}

const normalizeDrinkTypeLabel = (value: any) => {
  const raw = String(value || '').toLowerCase()
  return raw
    .replace(/\([^)]*\)/g, '')
    .replace(/\bsugar[-\s]?free\b/g, '')
    .replace(/\bno\s+sugar\b/g, '')
    .replace(/\bwith\s+no\s+sugar\b/g, '')
    .replace(/\bwith\s+sugar\b/g, '')
    .replace(/\bcontains\s+sugar\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const isSugarFreeLabel = (value: any) => {
  const text = String(value || '').toLowerCase()
  if (!text) return false
  return (
    /\bsugar[-\s]?free\b/.test(text) ||
    /\bno\s+sugar\b/.test(text) ||
    /\bwith\s+no\s+sugar\b/.test(text)
  )
}

const readFiniteNumber = (source: any, key: string): number | null => {
  if (!source || typeof source !== 'object') return null
  const raw = (source as any)[key]
  const parsed = Number(raw)
  return Number.isFinite(parsed) ? parsed : null
}

const normalizeSugarFreeHotChocolatePayload = (input: {
  description: any
  nutrition: any
  items: any
}) => {
  // DO NOT TOUCH - OWNER LOCK (HEL-162):
  // Final server safety net for Water -> Food drink calories.
  // Keep these rules:
  // - `free` keeps base drink nutrition (small base kcal), never ml-scaled.
  // - `sugar`/`honey` uses sweetener-only calories/macros from sweetener metadata.
  // - Legacy sugar-free rows without full metadata must still self-heal safely.
  // Recovery if broken:
  // 1) Keep `hasSweetenerContext` branch as the first guard.
  // 2) Keep `isSugarHoney` split behavior (`free` base drink, sugar/honey sweetener-only).
  // 3) Keep legacy fallback that blocks inflated values and writes safe fields to nutrition/items.
  const baseNutrition =
    input.nutrition && typeof input.nutrition === 'object' ? { ...(input.nutrition as any) } : null
  if (!baseNutrition) {
    return { nutrition: input.nutrition, items: input.items, changed: false }
  }

  const itemList = Array.isArray(input.items) ? input.items : []
  const drinkType = normalizeDrinkTypeLabel((baseNutrition as any).__drinkType)

  const sweetenerCalories = Math.max(0, readFiniteNumber(baseNutrition, '__sweetenerCalories') || 0)
  const sweetenerCarbs = Math.max(0, readFiniteNumber(baseNutrition, '__sweetenerCarbs') || 0)
  const sweetenerSugar = Math.max(0, readFiniteNumber(baseNutrition, '__sweetenerSugar') || 0)
  const baseDrinkCaloriesRaw =
    readFiniteNumber(baseNutrition, 'calories') ??
    readFiniteNumber(baseNutrition, 'kcal') ??
    0
  const baseDrinkCarbsRaw =
    readFiniteNumber(baseNutrition, 'carbs') ??
    readFiniteNumber(baseNutrition, 'carbs_g') ??
    0
  const baseDrinkSugarRaw =
    readFiniteNumber(baseNutrition, 'sugar') ??
    readFiniteNumber(baseNutrition, 'sugar_g') ??
    0
  const safeBaseDrinkCalories =
    Number.isFinite(Number(baseDrinkCaloriesRaw)) &&
    Number(baseDrinkCaloriesRaw) > 0 &&
    Number(baseDrinkCaloriesRaw) <= 80
      ? Number(baseDrinkCaloriesRaw)
      : 8
  const sweetenerChoice = String(
    (baseNutrition as any).__sweetenerChoice ||
      (baseNutrition as any).__sweetenerType ||
      '',
  )
    .trim()
    .toLowerCase()
  const hasSweetenerMetaValues =
    readFiniteNumber(baseNutrition, '__sweetenerCalories') !== null ||
    readFiniteNumber(baseNutrition, '__sweetenerCarbs') !== null ||
    readFiniteNumber(baseNutrition, '__sweetenerSugar') !== null
  const hasSweetenerContext =
    Boolean(drinkType) &&
    (sweetenerChoice === 'free' ||
      sweetenerChoice === 'sugar' ||
      sweetenerChoice === 'honey' ||
      hasSweetenerMetaValues)
  const round1 = (value: number) => Math.round(value * 10) / 10

  if (hasSweetenerContext) {
    const isSugarHoney = sweetenerChoice === 'sugar' || sweetenerChoice === 'honey'
    const lockedCalories = isSugarHoney ? sweetenerCalories : safeBaseDrinkCalories
    const lockedCarbs = isSugarHoney
      ? sweetenerCarbs
      : Number.isFinite(Number(baseDrinkCarbsRaw)) && Number(baseDrinkCarbsRaw) >= 0 && Number(baseDrinkCarbsRaw) <= 20
      ? Number(baseDrinkCarbsRaw)
      : 0
    const lockedSugar = isSugarHoney
      ? sweetenerSugar
      : Number.isFinite(Number(baseDrinkSugarRaw)) && Number(baseDrinkSugarRaw) >= 0 && Number(baseDrinkSugarRaw) <= 20
      ? Number(baseDrinkSugarRaw)
      : 0

    const normalizedNutrition = {
      ...baseNutrition,
      calories: Math.round(lockedCalories),
      protein: 0,
      carbs: round1(lockedCarbs),
      fat: 0,
      fiber: 0,
      sugar: round1(lockedSugar),
      protein_g: 0,
      carbs_g: round1(lockedCarbs),
      fat_g: 0,
      fiber_g: 0,
      sugar_g: round1(lockedSugar),
      __sweetenerChoice: isSugarHoney ? sweetenerChoice : 'free',
      __sweetenerCalories: isSugarHoney ? lockedCalories : 0,
      __sweetenerCarbs: isSugarHoney ? round1(lockedCarbs) : 0,
      __sweetenerSugar: isSugarHoney ? round1(lockedSugar) : 0,
    }

    let normalizedItems = input.items
    if (itemList.length === 1 && itemList[0] && typeof itemList[0] === 'object') {
      const single = { ...(itemList[0] as any) }
      single.calories = Math.round(lockedCalories)
      single.protein_g = 0
      single.carbs_g = round1(lockedCarbs)
      single.fat_g = 0
      single.fiber_g = 0
      single.sugar_g = round1(lockedSugar)
      normalizedItems = [single]
    }

    return { nutrition: normalizedNutrition, items: normalizedItems, changed: true }
  }

  if (drinkType !== HOT_CHOCOLATE_KEY) {
    return { nutrition: input.nutrition, items: input.items, changed: false }
  }

  const looksSugarFree =
    isSugarFreeLabel((baseNutrition as any).__drinkType) ||
    isSugarFreeLabel(input.description) ||
    itemList.some((item) => isSugarFreeLabel((item as any)?.name || (item as any)?.label || ''))
  if (!looksSugarFree) {
    return { nutrition: input.nutrition, items: input.items, changed: false }
  }

  // Backward guard for older sugar-free hot chocolate rows without new sweetener context.
  const legacyCalories =
    Number.isFinite(Number(baseDrinkCaloriesRaw)) &&
    Number(baseDrinkCaloriesRaw) > 0 &&
    Number(baseDrinkCaloriesRaw) <= 80
      ? Number(baseDrinkCaloriesRaw)
      : 8
  const legacyCarbs =
    Number.isFinite(Number(baseDrinkCarbsRaw)) && Number(baseDrinkCarbsRaw) >= 0 && Number(baseDrinkCarbsRaw) <= 20
      ? Number(baseDrinkCarbsRaw)
      : 0
  const legacySugar =
    Number.isFinite(Number(baseDrinkSugarRaw)) && Number(baseDrinkSugarRaw) >= 0 && Number(baseDrinkSugarRaw) <= 20
      ? Number(baseDrinkSugarRaw)
      : 0
  const normalizedNutrition = {
    ...baseNutrition,
    calories: Math.round(legacyCalories),
    protein: 0,
    carbs: round1(legacyCarbs),
    fat: 0,
    fiber: 0,
    sugar: round1(legacySugar),
    protein_g: 0,
    carbs_g: round1(legacyCarbs),
    fat_g: 0,
    fiber_g: 0,
    sugar_g: round1(legacySugar),
    __sweetenerChoice: 'free',
    __sweetenerCalories: 0,
    __sweetenerCarbs: 0,
    __sweetenerSugar: 0,
  }

  let normalizedItems = input.items
  if (itemList.length === 1 && itemList[0] && typeof itemList[0] === 'object') {
    const single = { ...(itemList[0] as any) }
    single.calories = Math.round(legacyCalories)
    single.protein_g = 0
    single.carbs_g = round1(legacyCarbs)
    single.fat_g = 0
    single.fiber_g = 0
    single.sugar_g = round1(legacySugar)
    normalizedItems = [single]
  }

  return { nutrition: normalizedNutrition, items: normalizedItems, changed: true }
}

const dataUrlToBuffer = (value: string) => {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(value)
  if (!match) return null
  const contentType = match[1]
  const buffer = Buffer.from(match[2], 'base64')
  return { contentType, buffer }
}

const contentTypeToExt = (contentType: string) => {
  if (contentType === 'image/png') return 'png'
  if (contentType === 'image/webp') return 'webp'
  if (contentType === 'image/gif') return 'gif'
  return 'jpg'
}

const buildFoodLogGuardPayload = (input: {
  name: string
  description: any
  nutrition: any
  items: any
  localDate: string | null
  meal: string | null
  category: string | null
}) => ({
  name: input.name || '',
  description: input.description || '',
  nutrition: input.nutrition || null,
  items: Array.isArray(input.items) ? input.items : null,
  localDate: input.localDate || null,
  meal: input.meal || null,
  category: input.category || null,
})

const withSignedFoodPhoto = <T extends { imageUrl?: any }>(log: T): T => {
  const raw = typeof log?.imageUrl === 'string' ? log.imageUrl : ''
  const signed = raw
    ? mapToSignedBlobUrl(raw, FOOD_PHOTO_SCOPE, FOOD_PHOTO_URL_TTL_SECONDS)
    : null
  return {
    ...log,
    imageUrl: signed || raw || null,
  }
}

const uploadFoodPhoto = async (userId: string, imageDataUrl: string) => {
  if (!isObjectStorageConfigured()) {
    console.warn('⚠️ Food photo upload skipped: BLOB_READ_WRITE_TOKEN missing')
    return imageDataUrl
  }
  const parsed = dataUrlToBuffer(imageDataUrl)
  if (!parsed) return imageDataUrl
  const ext = contentTypeToExt(parsed.contentType)
  const filename = `${Date.now()}.${ext}`
  const pathname = `${FOOD_PHOTO_PREFIX}/${userId}/${filename}`
  try {
    const blob = await put(pathname, parsed.buffer, {
      access: 'public',
      contentType: parsed.contentType,
      addRandomSuffix: true,
    })
    return blob.pathname
  } catch (error) {
    console.error('❌ Food photo upload failed, keeping original imageUrl', error)
    return imageDataUrl
  }
}

const normalizeFoodPhotoInput = async (userId: string, imageValue: string) => {
  const trimmed = imageValue.trim()
  if (!trimmed) return ''
  if (isDataUrl(trimmed)) {
    const uploaded = await uploadFoodPhoto(userId, trimmed)
    return isDataUrl(uploaded) ? '' : uploaded
  }
  const blobPath = extractScopedBlobPath(trimmed, FOOD_PHOTO_SCOPE)
  if (blobPath) return blobPath
  if (isRemoteUrl(trimmed)) return trimmed
  return ''
}

const stripNutritionFromServingSize = (raw: string) => {
  return String(raw || '')
    .replace(/\([^)]*(calories?|kcal|kilojoules?|kj|protein|carbs?|fat|fibre|fiber|sugar)[^)]*\)/gi, '')
    .replace(/\b\d+(?:\.\d+)?\s*(kcal|cal|kj)\b[^,)]*(?:protein|carb|fat|fiber|fibre|sugar)[^,)]*/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const parseServingWeight = (servingSize?: string | null): number | null => {
  if (!servingSize) return null
  const normalized = String(servingSize).toLowerCase()
  const g = normalized.match(/(\d+(?:\.\d+)?)\s*(g|gram|grams)\b/i)
  if (g) return parseFloat(g[1])
  const ml = normalized.match(/(\d+(?:\.\d+)?)\s*(ml|milliliter|millilitre)\b/i)
  if (ml) return parseFloat(ml[1])
  const oz = normalized.match(/(\d+(?:\.\d+)?)\s*(oz|ounce|ounces)\b/i)
  if (oz) return parseFloat(oz[1]) * 28.3495
  return null
}

const isServingNutritionPlausible = (data: {
  servingSize?: string | null
  calories?: number | null
  protein?: number | null
  carbs?: number | null
  fat?: number | null
  fiber?: number | null
}) => {
  const weight = parseServingWeight(data.servingSize || null)
  if (!weight || weight <= 0) return true
  const safe = (v?: number | null) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0)
  const macroSum = safe(data.protein) + safe(data.carbs) + safe(data.fat) + safe(data.fiber)
  const macroLimit = weight * 1.3 + 2
  if (macroSum > macroLimit) return false
  const calories = safe(data.calories)
  const calorieLimit = weight * 9.5 + 10
  if (calories > calorieLimit) return false
  return true
}

const maybeUpsertBarcodeFromItems = async (
  userId: string,
  rawItems: any,
) => {
  const items = Array.isArray(rawItems) ? rawItems : []
  if (items.length === 0) return
  const candidate = items.find((item: any) => item?.barcode)
  if (!candidate) return
  const barcodeRaw = String(candidate?.barcode || '').trim()
  const barcode = barcodeRaw.replace(/[^0-9A-Za-z]/g, '')
  if (!barcode) return

  const calories = foodNumberOrNull(candidate?.calories)
  const proteinG = foodNumberOrNull(candidate?.protein_g)
  const carbsG = foodNumberOrNull(candidate?.carbs_g)
  const fatG = foodNumberOrNull(candidate?.fat_g)
  const fiberG = foodNumberOrNull(candidate?.fiber_g)
  const sugarG = foodNumberOrNull(candidate?.sugar_g)
  if ([calories, proteinG, carbsG, fatG].some((value) => value == null)) return
  const servingSize = stripNutritionFromServingSize(candidate?.serving_size || '')
  if (!isServingNutritionPlausible({ servingSize, calories, protein: proteinG, carbs: carbsG, fat: fatG, fiber: fiberG })) return
  const quantityG = foodNumberOrNull(candidate?.customGramsPerServing) ?? parseServingWeight(servingSize || null)
  const piecesPerServing = foodNumberOrNull(candidate?.piecesPerServing)
  const name = String(candidate?.name || '').trim() || 'Packaged item'
  const brand = candidate?.brand ? String(candidate.brand).trim() : null
  try {
    await savePrivateBarcodeCorrection(userId, barcode, {
      name, brand, servingSize: servingSize || null, calories, proteinG, carbsG, fatG, fiberG, sugarG, quantityG, piecesPerServing,
    }, 'user-diary')
  } catch (err) {
    console.warn('Barcode cache save failed (non-blocking)', err)
  }
}

// Fetch logs for a specific date (YYYY-MM-DD)
export async function GET(request: NextRequest) {
  let dateStr: string | null = null;
  let tzOffsetMinRaw: string | null = null;
  let userEmail: string | null = null;
  
  try {
    console.log('📥 GET /api/food-log - Starting request handler');
    
    // Ensure localDate column exists (forward-compatible migration)
    // This prevents "column does not exist" errors if migration hasn't run
    // try {
    //   await prisma.$executeRawUnsafe('ALTER TABLE "FoodLog" ADD COLUMN IF NOT EXISTS "localDate" TEXT')
    //   console.log('✅ GET /api/food-log - Verified localDate column exists');
    // } catch (migrationError) {
    //   // Safe to ignore if column already exists or other migration issues
    //   console.warn('⚠️ GET /api/food-log - localDate column check (safe to ignore if exists):', migrationError)
    // }
    
    console.log('🔐 GET /api/food-log - Getting session...');
    let session;
    try {
      session = await getServerSession(authOptions);
      userEmail = session?.user?.email ?? null;
      console.log('✅ GET /api/food-log - Session retrieved:', session ? 'authenticated' : 'not authenticated');
    } catch (sessionError) {
      console.error('❌ GET /api/food-log - Error getting session (will try JWT fallback):', sessionError);
    }

    // Fallback to reading JWT directly if getServerSession was unreliable (same pattern as /api/analyze-food)
    let usedTokenFallback = false;
    if (!userEmail) {
      try {
        const token = await getToken({
          req: request,
          secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || 'helfi-secret-key-production-2024',
        });
        if (token?.email) {
          userEmail = String(token.email);
          usedTokenFallback = true;
        }
      } catch (tokenError) {
        console.error('❌ GET /api/food-log - Error reading JWT token for auth fallback:', tokenError);
      }
    }

    if (!userEmail) {
      console.error('❌ GET /api/food-log - Authentication failed: no session or email (after JWT fallback)');
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const idParam = searchParams.get('id')
    dateStr = searchParams.get('date') // YYYY-MM-DD (local date)
    tzOffsetMinRaw = searchParams.get('tz') // minutes: same as new Date().getTimezoneOffset()
    console.log(`📥 GET /api/food-log - Request: date=${dateStr}, tz=${tzOffsetMinRaw}, user=${userEmail}`);
    
    // Support fetching a single log row by id (used by Build-a-meal edit routing).
    if (idParam && typeof idParam === 'string' && idParam.trim().length > 0) {
      const logId = idParam.trim()
      console.log(`📥 GET /api/food-log - Fetching by id=${logId}`)

      let user
      try {
        user = await prisma.user.findUnique({ where: { email: userEmail } })
      } catch (userError) {
        console.error('❌ GET /api/food-log - Error looking up user for id fetch:', userError)
        return NextResponse.json(
          { error: 'Database error', details: userError instanceof Error ? userError.message : String(userError) },
          { status: 500 },
        )
      }
      if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

      const log = await prisma.foodLog.findUnique({ where: { id: logId as any } })
      if (!log || log.userId !== user.id) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 })
      }
      return NextResponse.json({ success: true, log: withSignedFoodPhoto(log), ...(searchParams.get('voiceReadOnly') === '1' ? { readOnly: true } : {}) })
    }

    if (!dateStr) {
      console.error('❌ GET /api/food-log - Missing date parameter');
      return NextResponse.json({ error: 'Missing date' }, { status: 400 })
    }

    // At this point, dateStr is guaranteed to be non-null
    const validatedDateStr: string = dateStr;

    // Validate date format (YYYY-MM-DD)
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if (!datePattern.test(validatedDateStr)) {
      console.error(`❌ GET /api/food-log - Invalid date format: ${validatedDateStr}`);
      return NextResponse.json({ error: 'Invalid date format. Expected YYYY-MM-DD' }, { status: 400 })
    }

    console.log('👤 GET /api/food-log - Looking up user:', userEmail);
    let user;
    try {
      user = await prisma.user.findUnique({ where: { email: userEmail } });
      console.log('✅ GET /api/food-log - User lookup result:', user ? 'found' : 'not found');
    } catch (userError) {
      console.error('❌ GET /api/food-log - Error looking up user:', userError);
      return NextResponse.json({ 
        error: 'Database error',
        details: userError instanceof Error ? userError.message : String(userError)
      }, { status: 500 })
    }
    
    if (!user) {
      console.error(`❌ GET /api/food-log - User not found: ${userEmail}`);
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Build a UTC window that corresponds to the user's local day
    // tz is minutes difference between local time and UTC (Date.getTimezoneOffset()).
    // To get the correct UTC window for the local date, we ADD the offset.
    const [y, m, d] = validatedDateStr.split('-').map((v) => parseInt(v, 10))
    
    // Validate parsed date values
    if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d) || m < 1 || m > 12 || d < 1 || d > 31) {
      console.error(`❌ GET /api/food-log - Invalid date values: y=${y}, m=${m}, d=${d}`);
      return NextResponse.json({ error: 'Invalid date values' }, { status: 400 })
    }
    
    const tzMin = Number.isFinite(parseInt(tzOffsetMinRaw || ''))
      ? parseInt(tzOffsetMinRaw || '0', 10)
      : 0
    
    // Build the requested local-day UTC window.
    const startUtcMs = Date.UTC(y, (m || 1) - 1, d || 1, 0, 0, 0, 0) + tzMin * 60 * 1000
    const endUtcMs = Date.UTC(y, (m || 1) - 1, d || 1, 23, 59, 59, 999) + tzMin * 60 * 1000
    
    // Keep a wider lookup window only for legacy rows with missing localDate.
    const queryStartMs = startUtcMs - (12 * 60 * 60 * 1000) // 12 hours before
    const queryEndMs = endUtcMs + (12 * 60 * 60 * 1000) // 12 hours after
    
    const queryStart = new Date(queryStartMs)
    const queryEnd = new Date(queryEndMs)

    // Critical rule:
    // - If localDate exists, it is the source of truth.
    // - createdAt fallback is used only for legacy rows where localDate is missing.
    console.log('🔍 GET /api/food-log - Querying database for entries...');
    let logs;
    try {
      logs = await prisma.foodLog.findMany({
        where: {
          userId: user.id,
          OR: [
            { localDate: validatedDateStr },
            {
              OR: [{ localDate: null }, { localDate: '' }],
              createdAt: { gte: queryStart, lte: queryEnd },
            },
          ],
        },
        orderBy: { createdAt: 'desc' },
      });
      console.log(`✅ GET /api/food-log - Database query returned ${logs.length} entries`);
    } catch (queryError) {
      console.error('❌ GET /api/food-log - Database query error:', queryError);
      return NextResponse.json({ 
        error: 'Database query failed',
        details: queryError instanceof Error ? queryError.message : String(queryError)
      }, { status: 500 })
    }
    
    // Final date filter:
    // - Keep only exact localDate matches when localDate exists.
    // - Use createdAt day check only when localDate is missing.
    const filteredLogs = logs.filter((log) => {
      try {
        const hasLocalDate = typeof log.localDate === 'string' && log.localDate.trim().length > 0
        if (hasLocalDate) {
          return log.localDate === validatedDateStr
        }

        if (!log.createdAt) {
          console.warn(`⚠️ Entry ${log.id} has no createdAt, skipping date check`);
          return false;
        }

        const createdAtDate = log.createdAt instanceof Date ? log.createdAt : new Date(log.createdAt);
        if (isNaN(createdAtDate.getTime())) {
          console.warn(`⚠️ Entry ${log.id} has invalid createdAt: ${log.createdAt}, skipping date check`);
          return false;
        }

        const logDate = new Date(createdAtDate.getTime() - (tzMin * 60 * 1000));
        const logYear = logDate.getUTCFullYear();
        const logMonth = logDate.getUTCMonth();
        const logDay = logDate.getUTCDate();

        const [reqYear, reqMonth, reqDay] = validatedDateStr.split('-').map((v) => parseInt(v, 10));
        const matchesDate = logYear === reqYear && logMonth === (reqMonth - 1) && logDay === reqDay;
        if (!matchesDate) {
          const logDateStr = `${logYear}-${String(logMonth + 1).padStart(2, '0')}-${String(logDay).padStart(2, '0')}`;
          console.log(
            `⚠️ Entry filtered out: localDate missing, createdAt date=${logDateStr}, requested=${validatedDateStr}`,
          );
        }

        return matchesDate;
      } catch (error) {
        console.error(`❌ Error filtering log entry ${log.id}:`, error);
        return false;
      }
    })
    
    // 🛡️ GUARD RAIL: Deduplication (REQUIRED)
    // Remove duplicates (in case an entry matches multiple OR conditions)
    // DO NOT remove this step - multiple OR conditions can return same entry multiple times
    const uniqueLogs = filteredLogs.filter((log, index, self) => 
      index === self.findIndex((l) => l.id === log.id)
    )

    console.log(`📊 GET /api/food-log - Found ${uniqueLogs.length} entries for date ${validatedDateStr} (from ${logs.length} total matches)`)
    
    // Debug: Log entries that were filtered out to help diagnose missing entries
    if (logs.length > uniqueLogs.length) {
      const filteredOut = logs.filter((log) => {
        const inUnique = uniqueLogs.some((u) => u.id === log.id);
        return !inUnique;
      });
      console.log(`⚠️ Filtered out ${filteredOut.length} entries that didn't match date ${validatedDateStr}:`, 
        filteredOut.map((l) => ({
          id: l.id,
          localDate: l.localDate,
          createdAt: l.createdAt.toISOString(),
          name: l.name?.substring(0, 30)
        }))
      );
    }

    // Auto-heal only missing localDate rows that matched this requested day via createdAt fallback.
    // Never rewrite rows that already have a different localDate, because localDate is the source of truth.
    try {
      const missingLocalDateIds = uniqueLogs
        .filter((l) => !(typeof l.localDate === 'string' && l.localDate.trim().length > 0))
        .map((l) => l.id as string);
      if (missingLocalDateIds.length > 0 && searchParams.get('voiceReadOnly') !== '1') {
        prisma.foodLog
          .updateMany({
            where: { id: { in: missingLocalDateIds } },
            data: { localDate: validatedDateStr },
          })
          .catch((err) =>
            console.warn('⚠️ GET /api/food-log - Failed to auto-heal missing localDate for ids', missingLocalDateIds, err),
          );
      }
    } catch (healErr) {
      console.warn('⚠️ GET /api/food-log - Auto-heal localDate guard failed', healErr);
    }
    
    console.log(`✅ GET /api/food-log - Success: Returning ${uniqueLogs.length} entries for date ${validatedDateStr}`);
    return NextResponse.json({ success: true, logs: uniqueLogs.map(withSignedFoodPhoto), ...(searchParams.get('voiceReadOnly') === '1' ? { readOnly: true } : {}) })
  } catch (error) {
    console.error('❌ GET /api/food-log - Error:', {
      error,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      dateStr: dateStr || 'null',
      tzOffsetMinRaw: tzOffsetMinRaw || 'null'
    });
    return NextResponse.json({ 
      error: 'Failed to load logs',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}

// This is a separate, source-backed format. Legacy Water/Favorites payloads
// still pass through the locked sweetener-only normalizer unchanged.
async function normalizeOwnedSourceBuiltLinkedDrink(userId: string, nutrition: any, items: any) {
  if (!nutrition || (nutrition.__voiceBuiltMeal !== true && nutrition.__voiceSingleIngredient !== true) ||
    typeof nutrition.__waterLogId !== 'string' || !nutrition.__waterLogId.trim()) return null
  const reviewAgain = () => new Error('Please review this source-built drink and its ingredients again before saving.')
  if (!Array.isArray(items) || !items.length || typeof nutrition.__drinkType !== 'string' || !nutrition.__drinkType.trim()) throw reviewAgain()
  const water = await prisma.waterLog.findFirst({ where: { id: nutrition.__waterLogId, userId } })
  if (!water || water.userId !== userId || nutrition.__drinkUnit !== water.unit || nutrition.__drinkAmount !== water.amount || nutrition.__drinkAmountMl !== water.amountMl) throw reviewAgain()
  const stored = await prisma.foodLog.findFirst({ where: { userId, nutrients: { path: ['__waterLogId'], equals: water.id } } })
  const storedNutrition: any = stored?.nutrients
  let storedItems: any = stored?.items
  if (typeof storedItems === 'string') { try { storedItems = JSON.parse(storedItems) } catch { throw reviewAgain() } }
  if (stored?.userId !== userId || storedNutrition?.__waterLogId !== water.id ||
    (storedNutrition.__voiceBuiltMeal !== true && storedNutrition.__voiceSingleIngredient !== true) || !Array.isArray(storedItems) || !storedItems.length) throw reviewAgain()
  // This caller exception cannot manufacture or replace the reviewed drink
  // split. Source-resolved ingredient changes use the atomic water handler.
  if (['__drinkType', '__sweetenerChoice', '__sweetenerType', '__sweetenerAmount', '__sweetenerUnit', '__sweetenerGrams', '__sweetenerCalories', '__sweetenerCarbs', '__sweetenerSugar']
    .some(key => JSON.stringify(nutrition[key]) !== JSON.stringify(storedNutrition[key]))) throw reviewAgain()
  try {
    const sources = storedItems.map((item: any) => item?.__voiceSourceFood)
    const storedFood = validateNativeVoiceResolvedFood({ items: storedItems, nutrition: storedNutrition }, sources)
    const fields = [['calories', 'calories_kcal'], ['protein_g', 'protein'], ['carbs_g', 'carbs'], ['fat_g', 'fat'], ['fiber_g', 'fiber'], ['sugar_g', 'sugar']]
    const serializedValueMatches = (submitted: any, exact: any, index: number) => {
      if (exact === null) return submitted === null
      if (typeof submitted !== 'number' || !Number.isFinite(submitted)) return false
      const rounded = (decimals: number) => Math.round(Number(exact) * 10 ** decimals) / 10 ** decimals
      return submitted === exact || submitted === rounded(index === 0 ? 0 : 1) || submitted === rounded(index === 0 ? 0 : 3)
    }
    // Native editors add neutral portion/measurement metadata and serialize
    // displayed totals to 1 or 3 decimals. Ingredients remain the source proof.
    // Do not use this path to resize the consumed drink or its ingredients;
    // those edits require the normal atomic hydration/food change.
    if ((nutrition.__portionScale ?? 1) !== (storedNutrition.__portionScale ?? 1) ||
      items.some((item: any) => (item.servings ?? 1) !== 1)) throw reviewAgain()
    const preciseItems = items.map((item: any) => {
      const original = storedItems.find((saved: any) => saved.id === item.id && saved.serving_size === item.serving_size && (saved.servings ?? 1) === (item.servings ?? 1))
      if (!original) return item
      const precise = { ...item }
      for (const [index, names] of fields.entries()) {
        const exact = names.reduce((value: any, name) => value === undefined ? original[name] : value, undefined) ?? null
        for (const name of names) {
          if (Object.prototype.hasOwnProperty.call(item, name) && !serializedValueMatches(item[name], exact, index)) throw reviewAgain()
          if (Object.prototype.hasOwnProperty.call(original, name)) precise[name] = original[name]
        }
      }
      return precise
    })
    validateNativeVoiceResolvedFood({ items: preciseItems, nutrition: storedFood.nutrition }, sources)
    const preciseNutrition = { ...nutrition }
    for (const [index, names] of fields.entries()) {
      const exact = storedFood.nutrition[names[0]]
      for (const name of names) {
        if (!serializedValueMatches(nutrition[name], exact, index)) throw reviewAgain()
        preciseNutrition[name] = Object.prototype.hasOwnProperty.call(storedNutrition, name) ? storedNutrition[name] : exact
      }
    }
    return { nutrition: preciseNutrition, items: preciseItems }
  } catch { throw reviewAgain() }
}

// Append a log entry (non-blocking usage recommended)
export async function POST(request: NextRequest) {
  const startTime = Date.now()
  let userId: string | null = null
  let userEmail: string | null = null
  
  try {
    console.log('📥 POST /api/food-log - Request received')
    
    // Ensure localDate column exists (forward-compatible migration)
    // This prevents "column does not exist" errors if migration hasn't run
    // try {
    //   await prisma.$executeRawUnsafe('ALTER TABLE "FoodLog" ADD COLUMN IF NOT EXISTS "localDate" TEXT')
    //   console.log('✅ POST /api/food-log - Verified localDate column exists')
    // } catch (migrationError) {
    //   // Safe to ignore if column already exists or other migration issues
    //   console.warn('⚠️ POST /api/food-log - localDate column check (safe to ignore if exists):', migrationError)
    // }
    
    // Robust auth: try session first, then JWT token (same pattern as /api/analyze-food)
    let session = await getServerSession(authOptions)
    userEmail = session?.user?.email ?? null
    let usedTokenFallback = false

    if (!userEmail) {
      try {
        const token = await getToken({
          req: request,
          secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || 'helfi-secret-key-production-2024',
        })
        if (token?.email) {
          userEmail = String(token.email)
          usedTokenFallback = true
        }
      } catch (tokenError) {
        console.error('❌ POST /api/food-log - JWT auth fallback failed:', tokenError)
      }
    }

    console.log('POST /api/food-log auth result:', {
      hasSession: !!session,
      sessionEmail: session?.user?.email ?? null,
      resolvedEmail: userEmail,
      usedTokenFallback,
    })

    if (!userEmail) {
      console.error('❌ POST /api/food-log - Authentication failed: no session or token email')
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }
    
    console.log('✅ POST /api/food-log - Authenticated user:', userEmail)
    
    const user = await prisma.user.findUnique({ where: { email: userEmail } })
    if (!user) {
      console.error('❌ POST /api/food-log - User not found:', userEmail)
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }
    
    userId = user.id
    console.log('✅ POST /api/food-log - Found user:', { userId, email: userEmail })

    const body = await request.json()
    const {
      name: bodyName,
      description,
      nutrition,
      imageUrl,
      items,
      localDate,
      meal,
      category,
      createdAt,
      allowDuplicate,
    } = body || {}
    const normalizedDrinkPayload = await normalizeOwnedSourceBuiltLinkedDrink(user.id, nutrition, items)
      || normalizeSugarFreeHotChocolatePayload({ description, nutrition, items })
    const safeNutrition = normalizedDrinkPayload.nutrition
    const safeItems = normalizedDrinkPayload.items

    const normalizedMeal = normalizeMealCategory(meal ?? category)
    const storedCategory = normalizedMeal ?? (typeof category === 'string' ? category.trim() : null)
    
    // Validate and normalize localDate - must be YYYY-MM-DD format
    let normalizedLocalDate: string | null = null
    if (localDate && typeof localDate === 'string' && localDate.length >= 8) {
      // Check if it matches YYYY-MM-DD format
      const datePattern = /^\d{4}-\d{2}-\d{2}$/
      if (datePattern.test(localDate)) {
        normalizedLocalDate = localDate
      } else {
        console.warn('⚠️ POST /api/food-log - Invalid localDate format, attempting to parse:', localDate)
        // Try to parse and reformat
        try {
          const parsed = new Date(localDate)
          if (!isNaN(parsed.getTime())) {
            const y = parsed.getFullYear()
            const m = String(parsed.getMonth() + 1).padStart(2, '0')
            const d = String(parsed.getDate()).padStart(2, '0')
            normalizedLocalDate = `${y}-${m}-${d}`
            console.log('✅ POST /api/food-log - Normalized localDate:', normalizedLocalDate)
          }
        } catch (e) {
          console.error('❌ POST /api/food-log - Failed to parse localDate:', localDate, e)
        }
      }
    }
    
    if (!normalizedLocalDate) {
      console.warn('⚠️ POST /api/food-log - No valid localDate provided, entry will not be queryable by date:', {
        providedLocalDate: localDate,
        type: typeof localDate,
      })
    }
    
    // Optional createdAt override so the saved timestamp matches the intended local day/time
    let normalizedCreatedAt: Date | null = null
    if (createdAt) {
      try {
        const candidate =
          createdAt instanceof Date
            ? createdAt
            : typeof createdAt === 'number'
            ? new Date(createdAt)
            : new Date(createdAt)
        if (!isNaN(candidate.getTime())) {
          normalizedCreatedAt = candidate
        } else {
          console.warn('⚠️ POST /api/food-log - Invalid createdAt, ignoring:', createdAt)
        }
      } catch (e) {
        console.warn('⚠️ POST /api/food-log - Failed to parse createdAt override, ignoring:', e)
      }
    }

    console.log('📦 POST /api/food-log - Request body:', {
      hasDescription: !!description,
      descriptionLength: description?.toString().length || 0,
      descriptionPreview: description?.toString().substring(0, 100) || '',
      hasNutrition: !!safeNutrition,
      hasImageUrl: !!imageUrl,
      hasItems: Array.isArray(safeItems) && safeItems.length > 0,
      itemCount: Array.isArray(safeItems) ? safeItems.length : 0,
      providedLocalDate: localDate || 'MISSING',
      normalizedLocalDate: normalizedLocalDate || 'NULL',
      localDateType: typeof localDate,
      normalizedMeal,
      normalizedCreatedAt: normalizedCreatedAt ? normalizedCreatedAt.toISOString() : 'server default',
    })
    
    let storedImageUrl = typeof imageUrl === 'string' ? imageUrl.trim() : ''
    if (storedImageUrl) {
      storedImageUrl = await normalizeFoodPhotoInput(user.id, storedImageUrl)
    }

    const drinkLink = typeof safeNutrition?.__waterLogId === 'string' ? safeNutrition.__waterLogId.trim() : ''
    const name = foodLogTitle(bodyName, description)

    console.log('💾 POST /api/food-log - Creating FoodLog entry:', {
      userId,
      name,
      localDate: normalizedLocalDate,
      hasDescription: !!description,
      hasNutrition: !!safeNutrition,
      hasImageUrl: !!imageUrl,
      hasItems: Array.isArray(safeItems) && safeItems.length > 0,
      normalizedMeal,
    })

    if (allowDuplicate !== true) {
      try {
        const writeGuard = createWriteGuard(prisma)
        const guardPayload = buildFoodLogGuardPayload({
          name,
          description,
          nutrition: safeNutrition,
          items: safeItems,
          localDate: normalizedLocalDate,
          meal: normalizedMeal,
          category: storedCategory,
        })
        const payloadHash = hashPayload(guardPayload)
        const guardResult = await writeGuard.readGuard({
          ownerKey: user.id,
          scope: 'food-log:create',
          payloadHash,
          windowMs: 30 * 1000,
        })
        if (guardResult.skip) {
          console.log('🛑 Write guard: skipped repeat food log save', {
            userId: user.id,
            hitCount: guardResult.hitCount,
          })
          return NextResponse.json({ success: true, deduped: true, reason: 'repeat_write_guard' })
        }
      } catch (guardError) {
        console.warn('Write guard failed (non-blocking)', guardError)
      }
    }

    // Guard: prevent near-identical duplicates within a short window
    if (allowDuplicate !== true) {
      try {
        const dedupeWindowMs = 5 * 60 * 1000 // 5 minutes
        const fallbackDate = normalizedLocalDate || (() => {
          const d = normalizedCreatedAt || new Date()
          const y = d.getFullYear()
          const m = String(d.getMonth() + 1).padStart(2, '0')
          const day = String(d.getDate()).padStart(2, '0')
          return `${y}-${m}-${day}`
        })()
        const windowStart = new Date((normalizedCreatedAt || new Date()).getTime() - dedupeWindowMs)
        const windowEnd = new Date((normalizedCreatedAt || new Date()).getTime() + dedupeWindowMs)
        const normalizedDesc = (description || '').toString().trim().toLowerCase()
        const existing = await prisma.foodLog.findMany({
          where: {
            userId: user.id,
            OR: [
              { localDate: normalizedLocalDate ?? undefined },
              { localDate: fallbackDate },
              { localDate: null },
            ],
            createdAt: { gte: windowStart, lte: windowEnd },
          },
          orderBy: { createdAt: 'desc' },
          take: 5,
        })
        const duplicate = existing.find((e) => {
          const descMatch = (e.description || '').toString().trim().toLowerCase() === normalizedDesc
          const catMatch = normalizeMealCategory(e.meal ?? e.category) === normalizedMeal
          // Equal drink descriptions may refer to different intentional water logs.
          const existingLink = String((e.nutrients as any)?.__waterLogId || '').trim()
          if (!descMatch || !catMatch || drinkLink !== existingLink) return false
          if (drinkLink) return true
          // Portion text alone (for example "100 g • Brand") is not a product ID.
          if ((e.nutrients as any)?.__allowDuplicate || e.name !== name) return false
          return isDeepStrictEqual(e.nutrients ?? null, safeNutrition ?? null) &&
            isDeepStrictEqual(e.items ?? null, Array.isArray(safeItems) && safeItems.length ? safeItems : null)
        })
        if (duplicate) {
          console.log('AGENT_DEBUG dedupe: reused existing FoodLog instead of creating new', {
            duplicateId: duplicate.id,
            localDate: duplicate.localDate,
            createdAt: duplicate.createdAt,
            normalizedMeal,
          })
          return NextResponse.json({ success: true, id: duplicate.id, deduped: true })
        }
      } catch (dedupeErr) {
        console.warn('AGENT_DEBUG dedupe check failed (non-blocking)', dedupeErr)
      }
    }

    const created = await prisma.foodLog.create({
      data: {
        userId: user.id,
        name,
        description: description || null,
        imageUrl: storedImageUrl || null,
        nutrients: safeNutrition || null,
        items: Array.isArray(safeItems) && safeItems.length > 0 ? safeItems : Prisma.JsonNull,
        localDate: normalizedLocalDate,
        meal: normalizedMeal,
        category: storedCategory,
        createdAt: normalizedCreatedAt || undefined,
      },
    })

    const duration = Date.now() - startTime
    console.log('✅ POST /api/food-log - Successfully created FoodLog entry:', {
      foodLogId: created.id,
      userId,
      localDate: created.localDate,
      createdAt: created.createdAt.toISOString(),
      durationMs: duration,
    })

    await maybeUpsertBarcodeFromItems(user.id, safeItems || created.items)

    // Trigger background regeneration of nutrition insights
    // This happens asynchronously - user doesn't wait
    triggerBackgroundRegeneration({
      userId: user.id,
      changeType: 'food',
      timestamp: new Date(),
    }).catch((error) => {
      console.warn('⚠️ Failed to trigger nutrition insights regeneration', error)
    })

    await deleteSmartCoachNotificationsByCategories(user.id, ['meal', 'macro']).catch(() => {})

    console.log('🔄 Triggered background regeneration for nutrition insights')

    return NextResponse.json({ success: true, id: created.id })
  } catch (error) {
    const duration = Date.now() - startTime
    console.error('❌ POST /api/food-log - Error:', {
      error,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      userId,
      userEmail,
      durationMs: duration,
    })
    
    // Provide more detailed error information
    if (error instanceof Error) {
      console.error('❌ Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack,
      })
    }
    
    return NextResponse.json({ 
      error: 'Failed to save log',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}

// Update an existing log entry
export async function PUT(request: NextRequest) {
  const startTime = Date.now()
  let userEmail: string | null = null

  try {
    let session = await getServerSession(authOptions)
    userEmail = session?.user?.email ?? null
    let usedTokenFallback = false

    if (!userEmail) {
      try {
        const token = await getToken({
          req: request,
          secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || 'helfi-secret-key-production-2024',
        })
        if (token?.email) {
          userEmail = String(token.email)
          usedTokenFallback = true
        }
      } catch (tokenError) {
        console.error('❌ PUT /api/food-log - JWT auth fallback failed:', tokenError)
      }
    }

    if (!userEmail) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({ where: { email: userEmail } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const body = await request.json()
    const { id, name: bodyName, description, nutrition, imageUrl, items, localDate, meal, category, createdAt } = body || {}
    const normalizedDrinkPayload = await normalizeOwnedSourceBuiltLinkedDrink(user.id, nutrition, items)
      || normalizeSugarFreeHotChocolatePayload({ description, nutrition, items })
    const safeNutrition = normalizedDrinkPayload.nutrition
    const safeItems = normalizedDrinkPayload.items

    const logId = typeof id === 'string' && id.trim().length > 0 ? id.trim() : null
    if (!logId) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    }

    const existing = await prisma.foodLog.findUnique({ where: { id: logId as any } })
    if (!existing || existing.userId !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const normalizedMeal = normalizeMealCategory(meal ?? category ?? existing.meal ?? existing.category)
    const storedCategory = normalizedMeal ?? (typeof category === 'string' ? category.trim() : existing.category)

    let normalizedLocalDate: string | null = existing.localDate || null
    if (localDate && typeof localDate === 'string' && localDate.length >= 8) {
      const datePattern = /^\d{4}-\d{2}-\d{2}$/
      if (datePattern.test(localDate)) {
        normalizedLocalDate = localDate
      } else {
        try {
          const parsed = new Date(localDate)
          if (!isNaN(parsed.getTime())) {
            const y = parsed.getFullYear()
            const m = String(parsed.getMonth() + 1).padStart(2, '0')
            const d = String(parsed.getDate()).padStart(2, '0')
            normalizedLocalDate = `${y}-${m}-${d}`
          }
        } catch (e) {
          console.error('❌ PUT /api/food-log - Failed to parse localDate:', localDate, e)
        }
      }
    }

    let storedImageUrl =
      typeof imageUrl === 'string'
        ? imageUrl.trim()
        : typeof existing.imageUrl === 'string'
        ? existing.imageUrl
        : ''
    if (storedImageUrl) {
      storedImageUrl = await normalizeFoodPhotoInput(user.id, storedImageUrl)
    }

    const name = foodLogTitle(bodyName, description, existing.name || 'Food item')

    // Optional createdAt override
    let normalizedCreatedAt: Date | undefined = undefined
    if (createdAt) {
      try {
        const candidate =
          createdAt instanceof Date
            ? createdAt
            : typeof createdAt === 'number'
            ? new Date(createdAt)
            : new Date(createdAt)
        if (!isNaN(candidate.getTime())) {
          normalizedCreatedAt = candidate
        }
      } catch (e) {
        console.warn('⚠️ PUT /api/food-log - Failed to parse createdAt override, ignoring:', e)
      }
    }

    const updated = await prisma.foodLog.update({
      where: { id: logId as any },
      data: {
        name,
        description: description || null,
        imageUrl: storedImageUrl || null,
        nutrients: safeNutrition || null,
        items: Array.isArray(safeItems) && safeItems.length > 0 ? safeItems : Prisma.JsonNull,
        localDate: normalizedLocalDate,
        meal: normalizedMeal,
        category: storedCategory,
        createdAt: normalizedCreatedAt,
      },
    })

    await maybeUpsertBarcodeFromItems(user.id, safeItems || updated.items)

    triggerBackgroundRegeneration({
      userId: user.id,
      changeType: 'food',
      timestamp: new Date(),
    }).catch((error) => {
      console.warn('⚠️ Failed to trigger nutrition insights regeneration after update', error)
    })

    await deleteSmartCoachNotificationsByCategories(user.id, ['meal', 'macro']).catch(() => {})

    return NextResponse.json({ success: true, id: updated.id })
  } catch (error) {
    const duration = Date.now() - startTime
    console.error('❌ PUT /api/food-log - Error:', {
      error,
      message: error instanceof Error ? error.message : String(error),
      durationMs: duration,
    })
    return NextResponse.json({ error: 'Failed to update log' }, { status: 500 })
  }
}

// Legacy DELETE handler kept for compatibility with older clients
// Newer clients can use POST /api/food-log/delete, but both share the same logic.
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }
    const user = await prisma.user.findUnique({ where: { email: session.user.email } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const body = await request.json().catch(() => ({} as any))
    const id = String((body as any)?.id || '').trim()
    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    }

    // Ensure the log belongs to the user
    const existing = await prisma.foodLog.findUnique({ where: { id: id as any } })
    if (!existing || existing.userId !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const imageUrl = typeof existing.imageUrl === 'string' ? existing.imageUrl : null
    await prisma.foodLog.delete({ where: { id: id as any } })
    try {
      await deleteFoodPhotosIfUnused([imageUrl])
    } catch (cleanupError) {
      console.warn('AGENT_DEBUG', JSON.stringify({ hypothesisId: 'PHOTO_CLEAN', location: 'app/api/food-log/route.ts:DELETE:cleanup', message: 'Food photo cleanup failed (non-blocking)', timestamp: Date.now() }))
      console.warn(cleanupError)
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/food-log error', error)
    return NextResponse.json({ error: 'Failed to delete log' }, { status: 500 })
  }
}
