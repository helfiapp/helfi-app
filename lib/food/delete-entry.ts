import type { FoodLog, PrismaClient } from '@prisma/client'
import { isDeepStrictEqual } from 'node:util'
import { normalizeMealCategory } from '@/lib/food-log-categories'

type DeleteTarget = {
  id: string
  clientId?: string
  description?: string
  date?: string
  meal?: string
  createdAt?: Date
  exactIdOnly?: boolean
}

const mealOf = (row: FoodLog) => normalizeMealCategory(row.meal ?? row.category) || 'uncategorized'
const textOf = (row: FoodLog) => (row.description || row.name || '').trim().toLowerCase()
const metadata = (row: FoodLog) => (row.nutrients ?? {}) as Record<string, unknown>
const link = (row: FoodLog, key: string) => String(metadata(row)[key] || '').trim()

// A similar name, a nearby time or a shared meal section is never enough to
// identify another delivery. Keep each intentional copy and each drink link.
export function sameFoodDelivery(existing: FoodLog, row: FoodLog): boolean {
  if (existing.userId !== row.userId) return false
  if (existing.id === row.id) return true
  if (metadata(existing).__allowDuplicate || metadata(row).__allowDuplicate) return false
  if (existing.localDate !== row.localDate || mealOf(existing) !== mealOf(row)) return false
  if (!textOf(existing) || textOf(existing) !== textOf(row)) return false
  const waterId = link(existing, '__waterLogId')
  const clientId = link(existing, '__clientId')
  if (waterId !== link(row, '__waterLogId') || clientId !== link(row, '__clientId')) return false
  const gap = Math.abs(new Date(existing.createdAt).getTime() - new Date(row.createdAt).getTime())
  if (waterId || clientId) return gap <= 5000
  // Legacy writes did not always record a client identifier.
  return gap === 0 && existing.name === row.name && existing.imageUrl === row.imageUrl &&
    isDeepStrictEqual(existing.nutrients, row.nutrients) && isDeepStrictEqual(existing.items, row.items)
}

export async function deleteDiaryEntry(db: PrismaClient, userId: string, target: DeleteTarget) {
  return db.$transaction(async tx => {
    let existing: FoodLog | null = null
    if (target.id) {
      existing = await tx.foodLog.findUnique({ where: { id: target.id } })
      if (existing && existing.userId !== userId) return null
      // Older phone builds send delete-atomic after delete. Once the ID is
      // gone, only reconcile the snapshot. Never look for a replacement.
    } else {
      // Web saves can still be waiting for the server ID. Resolve one owned
      // row using a stable client ID, or an exact legacy time and description.
      if (!target.date || !target.meal || (!target.clientId && !(target.createdAt && target.description))) {
        return null
      }
      const candidates = await tx.foodLog.findMany({
        where: {
          userId, localDate: target.date,
          ...(target.clientId
            ? { nutrients: { path: ['__clientId'], equals: target.clientId } }
            : { createdAt: target.createdAt }),
        },
      })
      const matched = candidates.filter(row => mealOf(row) === target.meal &&
        (target.clientId ? link(row, '__clientId') === target.clientId :
          textOf(row) === target.description && !link(row, '__clientId') && !link(row, '__waterLogId')))
      if (matched.length > 1 && !matched.every(row => sameFoodDelivery(matched[0], row))) return null
      existing = matched[0] || null
    }

    const ids = new Set<string>()
    const imageUrls = new Set<string>()
    if (existing) {
      const selected = existing
      const remember = (row: FoodLog) => {
        ids.add(row.id)
        if (row.imageUrl) imageUrls.add(row.imageUrl)
      }
      remember(selected)
      if (!target.exactIdOnly && !metadata(selected).__allowDuplicate) {
        const time = selected.createdAt.getTime()
        const nearby = await tx.foodLog.findMany({
          where: {
            userId, localDate: selected.localDate,
            createdAt: { gte: new Date(time - 5000), lte: new Date(time + 5000) },
          },
        })
        nearby.filter(row => sameFoodDelivery(selected, row)).forEach(remember)
      }
      const removed = await tx.foodLog.deleteMany({ where: { userId, id: { in: Array.from(ids) } } })
      if (removed.count !== ids.size) throw new Error('Food entry changed during deletion')
    }

    // Remove only the selected records from the latest snapshot. Replacing it
    // with an older client's list could discard a second device's new meals.
    const snapshots = await tx.healthGoal.findMany({
      where: { userId, name: '__TODAYS_FOODS_DATA__' },
      select: { id: true, category: true },
    })
    const clientId = existing ? link(existing, '__clientId') : target.id ? '' : target.clientId
    let snapshotCount: number | null = null
    for (const snapshot of snapshots) {
      let data
      try { data = JSON.parse(snapshot.category) } catch { continue }
      if (!Array.isArray(data?.foods)) continue
      const foods = data.foods.filter((food: any) => {
        const id = String(food?.dbId || food?.id || '')
        if (id && (id === target.id || ids.has(id))) return false
        if (!clientId || food?.dbId || food?.localDate !== (existing?.localDate || target.date)) return true
        return (food?.clientId || food?.nutrition?.__clientId || food?.total?.__clientId) !== clientId
      })
      if (foods.length === data.foods.length) continue
      const where = { id: snapshot.id, userId, category: snapshot.category }
      const result = foods.length
        ? await tx.healthGoal.updateMany({ where, data: { category: JSON.stringify({ ...data, foods }) } })
        : await tx.healthGoal.deleteMany({ where })
      if (result.count !== 1) throw new Error('Food diary snapshot changed during deletion')
      snapshotCount = foods.length
    }
    return { deletedIds: Array.from(ids), imageUrls: Array.from(imageUrls), snapshotCount }
  }, { isolationLevel: 'Serializable' })
}
