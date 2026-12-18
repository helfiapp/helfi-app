import { randomUUID } from 'crypto'
import { getServerSession } from 'next-auth/next'
import { NextRequest, NextResponse } from 'next/server'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { decryptBuffer, encryptBuffer } from '@/lib/file-encryption'
import { del, getObjectStorageProviderName, head, put } from '@/lib/object-storage'

const types = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif', 'image/avif'])
const failure = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'private, no-store' } })

async function owner() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return null
  const user = await prisma.user.findUnique({ where: { email: session.user.email }, select: { id: true } })
  return user?.id
}

// Never persist a public label photo or an expiring storage URL in a health record.
export function labelHandlers(kind: 'medication' | 'supplement') {
  const usage = kind === 'medication' ? 'MEDICATION_IMAGE' : 'SUPPLEMENT_IMAGE'
  const prefix = kind + '-images/'
  async function POST(request: NextRequest) {
    try {
      const userId = await owner()
      if (!userId) return failure('Please sign in.', 401)
      if (getObjectStorageProviderName() !== 'aws-s3') return failure('Private storage unavailable.', 503)
      const image = (await request.formData()).get('image')
      if (!image || typeof image === 'string' || !types.has(image.type) || !image.size || image.size > 15 * 1024 * 1024) {
        return failure('Choose a photo up to 15 MB.', 400)
      }
      const payload = encryptBuffer(Buffer.from(await image.arrayBuffer()))
      const id = randomUUID()
      const url = '/api/upload-' + kind + '-image?id=' + id
      const blob = await put(prefix + userId + '/' + id + '.bin', payload.encrypted, {
        access: 'private', contentType: 'application/octet-stream',
      })
      try {
        await prisma.file.create({
          data: {
            id, originalName: 'label', fileName: blob.pathname, mimeType: image.type, fileSize: image.size,
            cloudinaryId: blob.pathname, cloudinaryUrl: url, secureUrl: url, uploadedById: userId,
            fileType: 'IMAGE', usage, isPublic: false,
            metadata: { blobUrl: blob.url, blobPathname: blob.pathname, encrypted: true,
              encryption: { iv: payload.iv, tag: payload.tag } },
          },
        })
      } catch {
        await del([blob.pathname])
        return failure('Could not save the photo.', 500)
      }
      return NextResponse.json({ success: true, imageUrl: url, fileId: id }, { headers: { 'Cache-Control': 'private, no-store' } })
    } catch {
      return failure('Could not save the photo.', 500)
    }
  }

  async function GET(request: NextRequest) {
    try {
      const userId = await owner()
      if (!userId) return failure('Please sign in.', 401)
      const id = new URL(request.url).searchParams.get('id')
      if (!id || !/^[a-f0-9-]{36}$/.test(id)) return failure('Photo unavailable.', 404)
      const file = await prisma.file.findFirst({ where: { id, uploadedById: userId, usage, isPublic: false } })
      const metadata = file?.metadata as { encrypted?: boolean; encryption?: {iv: string; tag: string} } | undefined
      if (!file || file.fileName !== prefix + userId + '/' + id + '.bin' ||
          !metadata?.encrypted || !metadata.encryption || !types.has(file.mimeType) ||
          getObjectStorageProviderName() !== 'aws-s3') return failure('Photo unavailable.', 404)
      const info = await head(file.fileName)
      const response = await fetch(info.url, { cache: 'no-store', redirect: 'error' })
      if (!response.ok) return failure('Photo unavailable.', 404)
      const data = decryptBuffer(Buffer.from(await response.arrayBuffer()), metadata.encryption.iv, metadata.encryption.tag)
      return new Response(new Uint8Array(data), { headers: {
        'Content-Type': file.mimeType, 'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox",
        'Cross-Origin-Resource-Policy': 'same-origin',
      } })
    } catch {
      return failure('Photo unavailable.', 404)
    }
  }
  return { POST, GET }
}
