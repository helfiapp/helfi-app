'use client'

import { useEffect, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import AiConsentModal, { hasSavedAiConsent, saveAiConsent } from '@/components/AiConsentModal'
import { AI_SHARING_CONSENT_VERSION, isAiProcessingRequest } from '@/lib/ai-consent-text'

const googleField = 'googleFoodPhotoConsent'
type PhotoChoice = 'google' | 'openai' | 'cancel'
type PhotoPrompt = { answer: (choice: PhotoChoice) => void }

function foodUpload(path: string, body: unknown) {
  if (!['/api/analyze-food', '/api/chat/fridge', '/api/recipe-import'].includes(path) ||
      typeof FormData === 'undefined' || !(body instanceof FormData)) return null
  // Freeze this upload before asking. Never inherit a choice from another use of the form.
  const form = new FormData()
  let fileCount = 0
  body.forEach((value, name) => {
    if (name === googleField) return
    if (typeof value !== 'string') fileCount++
    form.append(name, value)
  })
  const files = form.getAll(path === '/api/recipe-import' ? 'images' : 'image')
  const file = files[0]
  const hasNote = ['analysisHint', 'feedbackDown', 'feedbackReasons', 'feedbackItems', 'feedbackMissing', 'feedbackScanId', 'isReanalysis']
    .some(key => String(form.get(key) || '').trim())
  const barcodeMatch = path === '/api/analyze-food' && ['barcode', 'barcodeName', 'barcodeBrand']
    .some(key => String(form.get(key) || '').trim())
  const eligible = fileCount === 1 && files.length === 1 && typeof file !== 'string' &&
    file.size > 0 && file.type.startsWith('image/') && !hasNote && !barcodeMatch
  return { form, eligible, file, original: body }
}

async function foodPermission(path: string) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)
  try {
    const response = await fetch('/api/ai-consent', { cache: 'no-store', signal: controller.signal })
    const data = await response.json()
    const current = response.ok && data?.version === AI_SHARING_CONSENT_VERSION
    return { saved: current && data.granted === true, google: current && (path === '/api/chat/fridge' ? data.googleChatPhotos : data.googleFoodPhotos) === true }
  } catch {
    return { saved: false, google: false }
  } finally { clearTimeout(timer) }
}

export function AiConsentProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const pending = useRef<{ promise: Promise<boolean>; resolve: (allowed: boolean) => void } | null>(null)
  const [photoPrompt, setPhotoPrompt] = useState<PhotoPrompt | null>(null)

  useEffect(() => {
    let active = true
    const originalFetch = window.fetch
    // The transport retries the same multipart object and request ID after a lost reply.
    // A different upload or account must always make its own decision.
    const scans = new WeakMap<FormData, { id: string; file: FormDataEntryValue; decision: Promise<PhotoChoice> }>()
    let prompt: PhotoPrompt | null = null
    let queue = Promise.resolve()
    const askForPhoto = (signal?: AbortSignal | null) => {
      const decision = queue.then(() => new Promise<PhotoChoice>(resolve => {
        if (!active || signal?.aborted) return resolve('cancel')
        const cancel = () => current.answer('cancel')
        const current: PhotoPrompt = { answer(choice) {
          if (prompt !== current) return
          signal?.removeEventListener('abort', cancel)
          prompt = null
          setPhotoPrompt(null)
          resolve(choice)
        } }
        prompt = current
        signal?.addEventListener('abort', cancel, { once: true })
        setPhotoPrompt(current)
      }))
      queue = decision.then(() => {})
      return decision
    }
    const guardedFetch: typeof fetch = async (input, init) => {
      const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, window.location.href)
      const method = init?.method || (input instanceof Request ? input.method : 'GET')
      let body: unknown = init?.body
      if (['/api/reports/weekly/preferences', '/api/support/tickets'].includes(url.pathname) && body === undefined && input instanceof Request) body = await input.clone().text()
      const optionalSupportAi = url.origin === window.location.origin && !!session?.user?.id && url.pathname === '/api/support/tickets' && method.toUpperCase() === 'POST' && (() => {
        try { return ['create', 'add_response'].includes(JSON.parse(String(body || '{}')).action) } catch { return false }
      })()
      const upload = url.origin === window.location.origin && method.toUpperCase() === 'POST' ? foodUpload(url.pathname, body) : null
      if (upload || optionalSupportAi || (url.origin === window.location.origin && isAiProcessingRequest(url.pathname, method, body))) {
        const permission = upload?.eligible ? await foodPermission(url.pathname) : null
        const saved = permission?.saved ?? await hasSavedAiConsent()
        if (!active) return new Response(JSON.stringify({ error: 'Your account changed. Please try again.', code: 'ai_consent_required' }), { status: 403 })
        if (!saved) {
          if (!pending.current) {
            let resolve!: (allowed: boolean) => void
            const promise = new Promise<boolean>(done => { resolve = done })
            pending.current = { promise, resolve }
            setError('')
            setOpen(true)
          }
          const allowed = await pending.current.promise
          if (!active) return new Response(JSON.stringify({ error: 'Your account changed. Please try again.', code: 'ai_consent_required' }), { status: 403 })
          if (!allowed && !optionalSupportAi) return new Response(JSON.stringify({ error: 'AI permission was not granted. Your data was not sent to AI.', code: 'ai_consent_required' }), { status: 403, headers: { 'Content-Type': 'application/json' } })
        }
        if (upload && permission?.google) {
          const id = url.pathname === '/api/analyze-food' ? String(upload.form.get('analysisRequestId') || '') : ''
          const previous = id ? scans.get(upload.original) : undefined
          const decision = previous && previous.id === id && previous.file === upload.file
            ? previous.decision : askForPhoto(init?.signal)
          if (id) scans.set(upload.original, { id, file: upload.file, decision })
          const choice = await decision
          if (!active || choice === 'cancel' || init?.signal?.aborted) {
            return new Response(null, { status: 204, headers: { 'X-Helfi-Photo-Cancelled': '1' } })
          }
          if (choice === 'google') upload.form.set(googleField, '2026-12-17')
        }
      }
      return originalFetch.call(window, input, upload ? { ...init, body: upload.form } : init)
    }
    window.fetch = guardedFetch
    return () => {
      active = false
      if (window.fetch === guardedFetch) window.fetch = originalFetch
      pending.current?.resolve(false)
      pending.current = null
      setOpen(false)
      prompt?.answer('cancel')
    }
  }, [session?.user?.id])

  const finish = (allowed: boolean) => {
    pending.current?.resolve(allowed)
    pending.current = null
    setOpen(false)
  }
  return <>
    {children}
    <AiConsentModal open={open} onAgree={async () => {
      if (saving) return
      const request = pending.current
      setSaving(true)
      try { await saveAiConsent(); if (pending.current === request) finish(true) } catch (e: any) { setError(e.message) } finally { setSaving(false) }
    }} onCancel={() => finish(false)} />
    {open && error ? <div role="alert" className="fixed bottom-4 inset-x-4 z-[10001] rounded-xl bg-red-50 p-3 text-center text-red-800">{error}</div> : null}
    {photoPrompt && <dialog
      ref={node => {
        if (!node || node.open) return
        if (typeof node.showModal === 'function') node.showModal()
        else photoPrompt.answer('openai')
      }}
      aria-labelledby="food-photo-permission-title" aria-describedby="food-photo-permission-details"
      onCancel={event => { event.preventDefault(); photoPrompt.answer('cancel') }}
      className="m-auto w-11/12 max-w-sm rounded-2xl bg-white p-5 text-gray-900 shadow-xl backdrop:bg-black/50"
    >
      <h2 id="food-photo-permission-title" className="text-xl font-bold">Use Google Gemini for this photo?</h2>
      <p id="food-photo-permission-details" className="my-4 text-sm leading-6 text-gray-700">
        Google Gemini can read food details from this photo. Only the photo goes to Google. Anything visible in it may be read.
        OpenAI Sol can step in if needed. Your choice applies to this upload only.
      </p>
      <div className="space-y-2">
        <button type="button" onClick={() => photoPrompt.answer('google')} className="w-full min-h-11 rounded-lg bg-helfi-green font-semibold text-white">Use Google Gemini</button>
        <button type="button" onClick={() => photoPrompt.answer('openai')} className="w-full min-h-11 rounded-lg border border-gray-300 font-semibold">Use OpenAI only</button>
        <button type="button" onClick={() => photoPrompt.answer('cancel')} className="w-full min-h-11 rounded-lg font-semibold text-gray-700">Cancel</button>
      </div>
    </dialog>}
  </>
}
