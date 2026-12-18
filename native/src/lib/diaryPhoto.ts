import { API_BASE_URL } from '../config'
import { buildNativeAuthHeaders } from './nativeAuthHeaders'
import { getCurrentNativeAuthSession } from './nativeAuthSession'

export type MealPhoto = { uri: string; type: string; owner: string; day: string }
export type PhotoChoice = MealPhoto & { keep: boolean }
const week = 7 * 24 * 60 * 60 * 1000

// Accept only Helfi's relative, signed diary URLs. Never send a session to a URL supplied by a record.
export function diaryPreview(value: unknown, owner: string) {
  if (typeof value !== 'string' || value.length > 2048) return null
  const match = /^\/api\/blob\?path=([\w%.-]+)&token=[\w.-]+$/.exec(value)
  if (!match) return null
  let path: string
  try { path = decodeURIComponent(match[1]) } catch { return null }
  const parts = /^food-photos\/([\w-]+)\/diary-v1-(\d{13})-[a-f0-9-]{36}\.bin$/.exec(path)
  if (!parts || parts[1] !== owner) return null
  const expires = Number(parts[2]) + week
  if (expires <= Date.now()) return null
  return { path, expires, url: value }
}

export function activePhotoOwner(owner: string, token: string) {
  const current = getCurrentNativeAuthSession()
  return !!current && current.user.id === owner && current.token === token
}

export async function saveDiaryPhoto(choice: PhotoChoice, day: string, token: string) {
  if (!choice.keep || choice.day !== day || !activePhotoOwner(choice.owner, token) ||
      !/^(file|content):\/\//.test(choice.uri) || !choice.type.startsWith('image/')) return null
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), 15000)
  try {
    const form = new FormData()
    form.append('photo', { uri: choice.uri, name: 'meal', type: choice.type } as any)
    const response = await fetch(API_BASE_URL + '/api/blob', {
      method: 'POST', signal: abort.signal, body: form,
      headers: { ...buildNativeAuthHeaders(token, { includeCookie: true }), 'X-Helfi-Diary-Photo': 'keep-seven-days' },
    })
    if (!response.ok) return null
    const saved = await response.json()
    const preview = diaryPreview(saved?.url, choice.owner)
    if (!preview || preview.expires !== saved.expiresAt || !activePhotoOwner(choice.owner, token)) return null
    return preview.url
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function readDiaryPhoto(entryId: string, url: string, owner: string, token: string, signal: AbortSignal) {
  const original = diaryPreview(url, owner)
  if (!original || signal.aborted || !activePhotoOwner(owner, token)) return null
  const options = { signal, headers: buildNativeAuthHeaders(token, { includeCookie: true }) }
  let response = await fetch(API_BASE_URL + original.url, options)
  // A signed link lasts one hour. Refresh only the same account's original, unexpired attachment.
  if ((response.status === 401 || response.status === 403) && activePhotoOwner(owner, token)) {
    const refresh = await fetch(API_BASE_URL + '/api/food-log?id=' + encodeURIComponent(entryId), options)
    if (!refresh.ok) return null
    const { log } = await refresh.json()
    const fresh = diaryPreview(log?.imageUrl, owner)
    if (!fresh || log.id !== entryId || fresh.path !== original.path || !activePhotoOwner(owner, token)) return null
    response = await fetch(API_BASE_URL + fresh.url, options)
  }
  if (!response.ok || response.headers.get('content-type') !== 'image/webp') return null
  const blob = await response.blob()
  if (!blob.size || blob.size > 72 * 1024) return null
  // Render from memory. Never put authentication headers in an image source or write a preview to the gallery.
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Photo unavailable'))
    reader.readAsDataURL(blob)
  })
  return !signal.aborted && activePhotoOwner(owner, token) && original.expires > Date.now() &&
    data.startsWith('data:image/webp;base64,') ? data : null
}
