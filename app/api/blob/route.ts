import { NextRequest, NextResponse } from 'next/server'
import { getObjectStorageProviderName, head, isObjectStorageConfigured } from '@/lib/object-storage'
import { verifySignedBlobToken } from '@/lib/signed-blob'
import { isPathAllowedForScope, normalizeBlobPath } from '@/lib/blob-access'

import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { openDiaryPreview, saveDiaryPreview } from '@/lib/diary-photo'

const photoError = (status: number) => NextResponse.json({error: 'Photo unavailable.'}, {
  status, headers: {'Cache-Control':'private, no-store'},
})

export async function POST(request: NextRequest) {
  try {
    if (request.headers.get('sec-fetch-site') === 'cross-site' ||
        request.headers.get('x-helfi-diary-photo') !== 'keep-seven-days') return photoError(403)
    const userId = (await getServerSession(authOptions))?.user?.id
    if (!userId) return photoError(401)
    const photo = (await request.formData()).get('photo')
    if (!photo || typeof photo === 'string' || !photo.type.startsWith('image/') ||
        !photo.size || photo.size > 4 * 1024 * 1024) return photoError(400)
    const result = await saveDiaryPreview(userId, Buffer.from(await photo.arrayBuffer()))
    return NextResponse.json(result, {headers:{'Cache-Control':'private, no-store'}})
  } catch {
    return photoError(400)
  }
}

const getBlobToken = () =>
  process.env.BLOB_READ_WRITE_TOKEN || process.env.VERCEL_BLOB_READ_WRITE_TOKEN || ''

export async function GET(request: NextRequest) {
  try {
    const blobToken = getBlobToken()
    if (!isObjectStorageConfigured()) {
      return NextResponse.json({ error: 'Storage not configured' }, { status: 503 })
    }

    const { searchParams } = new URL(request.url)
    const token = String(searchParams.get('token') || '').trim()
    const pathParam = String(searchParams.get('path') || '').trim()

    if (!token || !pathParam) {
      return NextResponse.json({ error: 'Missing token or path' }, { status: 400 })
    }

    const payload = verifySignedBlobToken(token)
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const normalizedPath = normalizeBlobPath(pathParam)
    if (payload.path !== normalizedPath) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    if (!isPathAllowedForScope(normalizedPath, payload.scope)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    if (payload.scope === 'food-photo') {
      const userId = (await getServerSession(authOptions))?.user?.id
      if (!userId) return photoError(401)
      const bytes = await openDiaryPreview(normalizedPath, userId).catch(() => null)
      if (!bytes) return photoError(404)
      return new Response(new Uint8Array(bytes), { headers: {
        'Content-Type': 'image/webp', 'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin',
      } })
    }

    const blobInfo = await head(normalizedPath)
    if (!blobInfo?.url) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 })
    }

    const blobResponse = await fetch(blobInfo.url, {
      headers: getObjectStorageProviderName() === 'vercel-blob'
        ? { Authorization: `Bearer ${blobToken}` }
        : undefined,
    })

    if (!blobResponse.ok || !blobResponse.body) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 })
    }

    const headers = new Headers()
    headers.set(
      'Content-Type',
      blobResponse.headers.get('content-type') || 'application/octet-stream',
    )
    const contentLength = blobResponse.headers.get('content-length')
    if (contentLength) {
      headers.set('Content-Length', contentLength)
    }
    headers.set('Cache-Control', 'private, max-age=300')

    return new Response(blobResponse.body, { status: 200, headers })
  } catch (error) {
    console.error('Secure blob fetch failed:', error)
    return NextResponse.json({ error: 'Failed to load file' }, { status: 500 })
  }
}

export const runtime = 'nodejs'
