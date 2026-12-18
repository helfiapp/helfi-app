import { randomUUID } from 'crypto'
import sharp from 'sharp'
import { encryptBuffer, decryptBuffer } from '@/lib/file-encryption'
import { getObjectStorageProviderName, head, put } from '@/lib/object-storage'
import { buildSignedBlobUrl, diaryPhotoInfo } from '@/lib/blob-access'

const maxBytes = 72 * 1024

export async function saveDiaryPreview(userId: string, input: Buffer) {
  if (!/^[A-Za-z0-9_-]+$/.test(userId) || getObjectStorageProviderName() !== 'aws-s3') throw Error('Private storage unavailable')
  if (!input.length || input.length > 4 * 1024 * 1024) throw Error('Invalid photo size')
  const photo = sharp(input, { limitInputPixels: 25000000, pages: 1 })
  const metadata = await photo.metadata()
  if (!['jpeg','png','webp','heif','gif'].includes(metadata.format || '')) throw Error('Invalid image')
  // Re-encode pixels only. Never copy location, original filename or camera metadata.
  const scale = (size: number, quality: number) => photo.clone().rotate()
    .resize({width: size, height: size, fit: 'inside', withoutEnlargement: true})
    .webp({quality}).toBuffer()
  let small = await scale(640, 70)
  if (small.length > maxBytes) small = await scale(384, 48)
  if (small.length > maxBytes) throw Error('Photo too large')
  const path = 'food-photos/' + userId + '/diary-v1-' + Date.now() + '-' + randomUUID() + '.bin'
  const url = buildSignedBlobUrl(path, 'food-photo', 3600)
  if (!url) throw Error('Could not sign photo')
  const sealed = encryptBuffer(small)
  await put(path, Buffer.concat([Buffer.from(sealed.iv, 'hex'), Buffer.from(sealed.tag, 'hex'), sealed.encrypted]),
    { access: 'private', contentType: 'application/octet-stream' })
  return { url, expiresAt: diaryPhotoInfo(path)!.expires }
}

export async function openDiaryPreview(path: string, userId: string) {
  const info = diaryPhotoInfo(path)
  if (!info || userId !== info.owner || Date.now() >= info.expires || getObjectStorageProviderName() !== 'aws-s3') return null
  const file = await head(path)
  if (file.size <= 28 || file.size > maxBytes + 28) return null
  const response = await fetch(file.url, {cache: 'no-store', redirect: 'error'})
  if (!response.ok) return null
  const bytes = Buffer.from(await response.arrayBuffer())
  if (bytes.length !== file.size || Date.now() >= info.expires) return null
  return decryptBuffer(bytes.subarray(28), bytes.subarray(0,12).toString('hex'), bytes.subarray(12,28).toString('hex'))
}
