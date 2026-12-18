import { randomUUID } from 'crypto'
import type { PrismaClient } from '@prisma/client'

// Keep weekly schedules keyed by the exact saved row. Never match by name:
// the same product may be recorded twice with different doses and days.
const ROUTINE = '__HEALTH_SETUP_ROUTINE__'
type Snapshot = { name: string; category: string }
type Routine = {
  exerciseDurations: Record<string, string>
  schedules: Record<string, string>
  version: number
}

function durations(raw: unknown) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  return Object.fromEntries(Object.entries(raw)
    .filter(([key, minutes]) => key.trim() && (typeof minutes === 'number' || typeof minutes === 'string') &&
      String(minutes).trim() && Number.isFinite(Number(minutes)) && Number(minutes) >= 0)
    .map(([key, minutes]) => [key, String(minutes).trim()]))
}

export function readHealthSetupRoutine(goals: Snapshot[]): Routine {
  const record = goals.find(goal => goal.name === ROUTINE)
  const raw = record ? JSON.parse(record.category) : {}
  return {
    exerciseDurations: durations(raw.exerciseDurations),
    schedules: Object.fromEntries(Object.entries(raw.schedules || {})
      .filter((pair): pair is [string, string] => typeof pair[1] === 'string' && !!pair[1].trim())),
    version: Number(raw.version) || 0,
  }
}

export class StaleRoutineError extends Error {}

type IntakeItem = {
  name: string
  dosage?: string
  timing?: string[] | string
  scheduleInfo?: string
  imageUrl?: string | null
}

export function validIntakeList(value: unknown): value is IntakeItem[] {
  return Array.isArray(value) && value.every(item =>
    typeof item?.name === 'string' && !!item.name.trim() &&
    (item.dosage == null || typeof item.dosage === 'string') &&
    (item.timing == null || typeof item.timing === 'string' ||
      (Array.isArray(item.timing) && item.timing.every((entry: unknown) => typeof entry === 'string'))) &&
    (item.scheduleInfo == null || typeof item.scheduleInfo === 'string') &&
    (item.imageUrl == null || typeof item.imageUrl === 'string'))
}

type RoutineUpdate = {
  supplements?: IntakeItem[]
  medications?: IntakeItem[]
  exerciseDurations?: unknown
  exerciseTypes?: string[]
  version: number
  snapshots: Map<string, unknown>
}

export async function saveHealthSetupRoutine(db: PrismaClient, userId: string, input: RoutineUpdate) {
  const { supplements, medications, exerciseTypes, exerciseDurations, snapshots, version } = input
  if (!supplements && !medications && !exerciseTypes && !exerciseDurations && !snapshots.size) return
  await db.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`
    const rows = await tx.healthGoal.findMany({
      where: { userId, name: { in: [ROUTINE, '__HEALTH_SETUP_META__', ...snapshots.keys()] } },
      orderBy: { updatedAt: 'desc' },
    })
    const routine = readHealthSetupRoutine(rows)
    const meta = rows.find(row => row.name === '__HEALTH_SETUP_META__')
    const lastVersion = Math.max(routine.version, meta ? Number(JSON.parse(meta.category)?.updatedAt) || 0 : 0)
    if (version && version < lastVersion) throw new StaleRoutineError()

    if (exerciseDurations) routine.exerciseDurations = durations(exerciseDurations)
    if (exerciseTypes) {
      for (const key of Object.keys(routine.exerciseDurations)) {
        if (!exerciseTypes.includes(key)) delete routine.exerciseDurations[key]
      }
    }

    for (const kind of ['supplement', 'medication'] as const) {
      const items = kind === 'supplement' ? supplements : medications
      if (!items) continue // partial saves must leave the other list intact
      const existing = kind === 'supplement'
        ? await tx.supplement.findMany({ where: { userId } })
        : await tx.medication.findMany({ where: { userId } })
      const remaining = new Map(existing.map(row => [row.id, row]))
      const additions = []
      for (const item of items) {
        const name = item.name.trim()
        const dosage = item.dosage || ''
        const timing = Array.isArray(item.timing) ? item.timing : item.timing ? [item.timing] : []
        const imageUrl = item.imageUrl || null
        const schedule = item.scheduleInfo?.trim() || ''
        const match = Array.from(remaining.values()).find(row =>
          row.name === name && row.dosage === dosage && row.imageUrl === imageUrl &&
          JSON.stringify(row.timing) === JSON.stringify(timing) &&
          (!schedule || routine.schedules[row.id] === schedule))
        if (match) {
          remaining.delete(match.id)
          continue
        }
        const id = randomUUID()
        additions.push({ id, userId, name, dosage, timing, imageUrl })
        if (schedule) routine.schedules[id] = schedule
      }
      if (remaining.size) {
        const ids = Array.from(remaining.keys())
        const where = { userId, id: { in: ids } }
        const removed = kind === 'supplement'
          ? await tx.supplement.deleteMany({ where })
          : await tx.medication.deleteMany({ where })
        if (removed.count !== ids.length) throw new Error('Intake changed while saving')
        for (const id of ids) delete routine.schedules[id]
      }
      if (additions.length) {
        const added = await tx[kind].createMany({ data: additions })
        if (added.count !== additions.length) throw new Error('Intake save incomplete')
      }
    }
    routine.version = Math.max(version, lastVersion)
    const changes = new Map(snapshots)
    changes.set(ROUTINE, routine)
    for (const [name, value] of changes) {
      const current = rows.find(row => row.name === name)
      const category = name === '__ALLERGIES_DATA__' && current && typeof value === 'object'
        ? JSON.stringify({ ...JSON.parse(current.category), ...value })
        : JSON.stringify(value)
      if (current?.category === category) continue
      if (current) {
        const written = await tx.healthGoal.update({ where: { id: current.id }, data: { category } })
        if (written.category !== category) throw new Error('Health setup update incomplete')
      } else {
        await tx.healthGoal.create({ data: { userId, name, category, currentRating: 0 } })
      }
    }
  })
}
