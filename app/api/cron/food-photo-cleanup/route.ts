import { NextRequest, NextResponse } from 'next/server'
import { del, isObjectStorageConfigured, list } from '@/lib/object-storage'
import { prisma } from '@/lib/prisma'
import { diaryPhotoInfo } from '@/lib/blob-access'
import { purgeExpiredFoodJobs } from '@/lib/food-analysis-jobs'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const FOOD_PHOTO_PREFIX = 'food-photos/'

const chunk = <T,>(items: T[], size: number) => {
  const result: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size))
  }
  return result
}

export async function GET(request: NextRequest) {
  const expected = process.env.FOOD_PHOTO_CLEANUP_SECRET || process.env.SCHEDULER_SECRET
  if (!expected || request.headers.get('authorization') !== 'Bearer ' + expected) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    await purgeExpiredFoodJobs()
  } catch {
    return NextResponse.json({ error: 'Analysis cleanup failed' }, { status: 503 })
  }

  if (!isObjectStorageConfigured()) {
    return NextResponse.json({ error: 'Blob storage not configured' }, { status: 500 })
  }

  const now = Date.now()

  let cursor: string | undefined = undefined
  let scanned = 0
  let deleted = 0

  try {
    do {
      const result: Awaited<ReturnType<typeof list>> = await list({
        prefix: FOOD_PHOTO_PREFIX,
        limit: 1000,
        cursor,
      })
      cursor = result.cursor
      const expiredTargets = result.blobs
        .filter((blob) => {
          scanned += 1
          // Apply this choice prospectively. Legacy images are inaccessible and held for incident review.
          const info = diaryPhotoInfo(blob.pathname)
          return !!info && info.expires <= now
        })
        .map((blob) => ({
          path: blob.pathname,
          url: blob.url,
        }))

      const uniquePaths = Array.from(new Set(expiredTargets.map((item) => item.path)))
      const batches = chunk(uniquePaths, 100)
      for (const batch of batches) {
        if (batch.length === 0) continue
        await del(batch)
        const batchSet = new Set(batch)
        const urlsForBatch = expiredTargets
          .filter((item) => batchSet.has(item.path))
          .map((item) => item.url)
        await prisma.foodLog.updateMany({
          where: {
            OR: [
              { imageUrl: { in: batch } },
              { imageUrl: { in: urlsForBatch } },
            ],
          },
          data: { imageUrl: null },
        })
        deleted += batch.length
      }
    } while (cursor)

    return NextResponse.json({
      ok: true,
      scanned,
      deleted,
      retentionDays: 7,
    })
  } catch (error) {
    console.error('Food photo cleanup failed')
    return NextResponse.json({ error: 'Cleanup failed' }, { status: 500 })
  }
}
