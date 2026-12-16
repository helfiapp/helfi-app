import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getToken } from 'next-auth/jwt'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { normalizeMealCategory } from '@/lib/food-log-categories'
import { deleteFoodPhotosIfUnused } from '@/lib/food-photo-storage'
import { deleteDiaryEntry } from '@/lib/food/delete-entry'

export async function POST(request: NextRequest) {
  try {
    let userEmail: string | null = null
    try {
      const session = await getServerSession(authOptions)
      userEmail = session?.user?.email ?? null
    } catch (sessionError) {
      console.error('POST /api/food-log/delete-atomic - getServerSession failed (will try JWT fallback):', sessionError)
    }

    // Match /api/food-log patterns: JWT fallback because getServerSession can be unreliable on some clients.
    if (!userEmail) {
      try {
        const token = await getToken({
          req: request,
          secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || 'helfi-secret-key-production-2024',
        })
        if (token?.email) {
          userEmail = String(token.email)
        }
      } catch (tokenError) {
        console.error('POST /api/food-log/delete-atomic - JWT fallback failed:', tokenError)
      }
    }

    if (!userEmail) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({ where: { email: userEmail } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const body = await request.json().catch(() => ({} as any))

    const date = String(body?.dates?.[0] || body?.snapshotDate || '')
    const time = body?.createdAt ?? body?.createdAtMs
    const createdAt = typeof time === 'string' || typeof time === 'number' ? new Date(time) : null
    const result = await deleteDiaryEntry(prisma, user.id, {
      id: String(body?.id || '').trim(),
      clientId: String(body?.clientId || '').trim(),
      description: String(body?.description || '').trim().toLowerCase(),
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined,
      meal: normalizeMealCategory(body?.category) || undefined,
      createdAt: createdAt && Number.isFinite(createdAt.getTime()) ? createdAt : undefined,
      exactIdOnly: body?.exactIdOnly === true,
    })
    if (!result) return NextResponse.json({ error: 'Could not identify one food entry.' }, { status: 404 })
    if (result.imageUrls.length) await deleteFoodPhotosIfUnused(result.imageUrls).catch(() => {
      console.warn('Food photo cleanup failed after diary deletion.')
    })
    return NextResponse.json({
      success: true,
      deleted: result.deletedIds.length,
      deletedIds: result.deletedIds,
      snapshotUpdated: result.snapshotCount !== null,
      snapshotCount: result.snapshotCount,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to delete log' }, { status: 500 })
  }
}
