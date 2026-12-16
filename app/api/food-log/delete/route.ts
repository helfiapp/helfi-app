import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getToken } from 'next-auth/jwt'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { deleteFoodPhotosIfUnused } from '@/lib/food-photo-storage'
import { deleteDiaryEntry } from '@/lib/food/delete-entry'

// Delete a specific food log (by id) for the authenticated user
export async function POST(request: NextRequest) {
  try {
    let session
    let userEmail: string | null = null
    try {
      session = await getServerSession(authOptions)
      userEmail = session?.user?.email ?? null
    } catch (sessionError) {
      console.error('POST /api/food-log/delete - getServerSession failed (will try JWT fallback):', sessionError)
    }

    // Match /api/food-log GET: JWT fallback because getServerSession can be unreliable on some clients.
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
        console.error('POST /api/food-log/delete - JWT fallback failed:', tokenError)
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
    const id = String((body as any)?.id || '').trim()
    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    }

    // A reviewed voice action or refresh cleanup identifies one owned row. It must
    // never expand that selection into the legacy duplicate sweep below.
    if ((body as any)?.exactIdOnly === true) {
      const existing = await prisma.foodLog.findUnique({ where: { id } })
      if (!existing || existing.userId !== user.id) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 })
      }
      const deleted = await prisma.foodLog.deleteMany({ where: { id, userId: user.id } })
      if (deleted.count !== 1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
      const imageUrl = typeof existing.imageUrl === 'string' ? existing.imageUrl : null
      if (imageUrl) await deleteFoodPhotosIfUnused([imageUrl]).catch(() => {})
      return NextResponse.json({ success: true, id, deletedCount: 1 })
    }
    const result = await deleteDiaryEntry(prisma, user.id, { id })
    if (!result || !result.deletedIds.length) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    if (result.imageUrls.length) await deleteFoodPhotosIfUnused(result.imageUrls).catch(() => {
      console.warn('Food photo cleanup failed after diary deletion.')
    })
    return NextResponse.json({ success: true, deleted: result.deletedIds.length })
  } catch {
    return NextResponse.json({ error: 'Failed to delete log' }, { status: 500 })
  }
}
