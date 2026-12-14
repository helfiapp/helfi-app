import { randomUUID } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { normalizeMealCategory } from '@/lib/food-log-categories'
import { nativeVoiceFoodManagementIo } from '@/lib/native-voice-food-management'
import { nativeVoiceFoodCopyWaterId } from '@/lib/native-voice-food-copy'
import { mutateNativeVoiceFavoriteLibrary, readNativeVoiceFavoriteLibrary } from '@/lib/native-voice-record-actions'
import { materializeMealPortion } from '../../../../native/src/lib/mealPortions'
import { recalculateTotalsFromItems } from '../../../../native/src/lib/foodDiaryEntries'
import { readOptionalNutrient } from '@/lib/food/nutrient-values'

class ReviewError extends Error {}

function consumedItems(row: any) {
  const nutrients = typeof row.nutrients === 'string' ? JSON.parse(row.nutrients) : row.nutrients || {}
  const scale = nutrients.__portionScale ?? 1
  if (!(Number(scale) > 0 && Number.isFinite(Number(scale))) || nativeVoiceFoodCopyWaterId(row)) {
    throw new ReviewError('Keep linked drinks separate and check the portions before combining.')
  }
  const raw = nutrients.__fullMealItems?.length ? nutrients.__fullMealItems : row.items
  const basis = typeof raw === 'string' ? JSON.parse(raw) : raw
  const { items: foods, nutrients: n } = materializeMealPortion({ nutrients, items: basis })
  if (basis != null && !Array.isArray(foods)) throw new ReviewError('Review the ingredients first.')
  const items = foods?.length ? foods : [{
    name: row.name, serving_size: '1 logged portion', servings: 1,
    calories: readOptionalNutrient(n, ['calories', 'calories_kcal']),
    protein_g: readOptionalNutrient(n, ['protein', 'protein_g']),
    carbs_g: readOptionalNutrient(n, ['carbs', 'carbs_g']),
    fat_g: readOptionalNutrient(n, ['fat', 'fat_g']),
    fiber_g: readOptionalNutrient(n, ['fiber', 'fiber_g']),
    sugar_g: readOptionalNutrient(n, ['sugar', 'sugar_g']),
    saturated_fat_g: readOptionalNutrient(n, ['satFat', 'saturated_fat_g']),
  }]
  return items.map((item: any, index: number) => {
    const servings = Number(item?.servings ?? 1)
    const originalServings = Number(basis?.[index]?.servings ?? 1)
    if (typeof item?.name !== 'string' || !item.name.trim() || !Number.isFinite(servings) || servings <= 0 ||
        !Number.isFinite(originalServings) || originalServings <= 0 || ['calories','protein','carbs','fat'].some(key =>
          readOptionalNutrient(item, key === 'calories' ? [key, 'calories_kcal'] : [key + '_g', key]) == null)) {
      throw new ReviewError('Review the food names, amounts and nutrition before combining.')
    }
    const result = { ...item, servings, __combinedSourceFoodId: row.id }
    if (Number(scale) !== 1 && result.__amount != null) result.__amountInput = String(result.__amount)
    return result
  })
}

export async function POST(request: NextRequest) {
  const userId = await nativeVoiceFoodManagementIo.userId(request).catch(() => null)
  if (!userId) return NextResponse.json({ error: 'Sign in again.' }, { status: 401 })
  const body = await request.json().catch(() => null)
  const { ids, localDate, meal } = body || {}
  const name = typeof body?.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : ''
  if (!name || name.length > 160 || !Array.isArray(ids) || ids.length < 2 || ids.length > 20 ||
      ids.some(id => typeof id !== 'string' || !id.trim() || id.length > 180) || new Set(ids).size !== ids.length ||
      !['breakfast','lunch','dinner','snacks','uncategorized'].includes(meal) || !/^\d{4}-\d\d-\d\d$/.test(localDate)) {
    return NextResponse.json({ error: 'Select 2 to 20 different foods from one meal and check the meal name.' }, { status: 400 })
  }

  try {
    const result = await prisma.$transaction(async tx => {
      const where = { userId, localDate, id: { in: ids } }
      const rows = await tx.foodLog.findMany({
        where, orderBy: { createdAt: 'asc' },
        include: { images: { where: { uploadedById: userId }, select: { id: true } } },
      })
      if (rows.length !== ids.length || rows.some(row => normalizeMealCategory(row.meal || row.category) !== meal)) {
        throw new ReviewError('These foods have changed. Refresh your diary and choose again.')
      }
      const items = rows.flatMap(consumedItems)
      const totals = recalculateTotalsFromItems(items)
      if (!totals || items.length > 80) throw new ReviewError('Choose up to 80 ingredients.')
      const state = await readNativeVoiceFavoriteLibrary(tx, userId)
      if (state.favorites.length >= 300) throw new ReviewError('Your favorites list is full. No foods were changed.')
      const imageIds = new Set(rows.flatMap(row => row.images.map(image => image.id)))
      const favoriteId = randomUUID()
      const nutrients = { ...totals, __origin: 'combined', __favoriteId: favoriteId, customMeal: true }
      const entry = await tx.foodLog.create({ data: {
        userId, name, description: name, localDate, meal, category: meal, items, nutrients, createdAt: rows[0].createdAt,
        imageUrl: rows.find(row => row.imageUrl)?.imageUrl,
        images: { connect: Array.from(imageIds, id => ({ id })) },
      } })
      const favorite = { label: name, description: name, meal, nutrition: nutrients, items, customMeal: true, method: 'meal-builder' }
      await mutateNativeVoiceFavoriteLibrary(tx, userId, {
        operation: 'create', entity: 'custom_food', id: favoriteId, localDate, expectedVersion: state.voiceLibraryVersion, changes: favorite,
      }, tx)
      const removed = await tx.foodLog.deleteMany({ where })
      if (removed.count !== ids.length) throw new ReviewError('The selection changed. Refresh before trying again.')
      const snapshot = await tx.healthGoal.findFirst({ where: { userId, name: '__TODAYS_FOODS_DATA__' }, orderBy: { createdAt: 'desc' } })
      if (snapshot?.category) {
        const data = JSON.parse(snapshot.category)
        if (Array.isArray(data?.foods)) {
          const foods = data.foods.filter((food: any) => !ids.includes(food?.dbId || food?.id))
          if (foods.length !== data.foods.length) {
            foods.push({ ...entry, id: entry.createdAt.getTime(), dbId: entry.id, nutrition: nutrients, total: nutrients })
            await tx.healthGoal.update({ where: { id: snapshot.id }, data: { category: JSON.stringify({ ...data, foods }) } })
          }
        }
      }
      return { entry, favorite: { ...favorite, id: favoriteId, total: nutrients } }
    }, { isolationLevel: 'Serializable', timeout: 15000 })
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json({ error: error instanceof ReviewError ? error.message : 'Could not combine these foods. Refresh and try again.' }, { status: 409 })
  }
}
