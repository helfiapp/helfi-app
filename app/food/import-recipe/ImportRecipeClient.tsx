'use client'

import foodDesign from '../food-design.module.css'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { RECIPE_IMPORT_PHOTO_CREDITS, RECIPE_IMPORT_URL_CREDITS } from '@/lib/recipe-import-pricing'

type ImportedRecipe = {
  title: string
  servings: number | null
  prepMinutes: number | null
  cookMinutes: number | null
  ingredients: string[]
  steps: string[]
  sourceUrl: string | null
}

type RecipeImportDraft = ImportedRecipe & {
  manual: boolean
  confirmedServings: boolean
  saveRecipe: boolean
  createdAt: number
}

const FOOD_IMAGE_ACCEPT = 'image/*,.avif,.webp,.web'

const isValidHttpUrl = (value: string) => {
  try {
    const u = new URL(value)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

const toCleanLines = (raw: string) =>
  String(raw || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

export default function ImportRecipeClient() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const selectedDate = searchParams.get('date') || ''
  const category = searchParams.get('category') || ''

  const manual = searchParams.get('create') === '1'
  const importBusy = useRef(false)
  const [mode, setMode] = useState<'url' | 'photo'>('url')
  const [urlInput, setUrlInput] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recipe, setRecipe] = useState<ImportedRecipe | null>(manual ? {
    title: '', servings: 1, ingredients: [], steps: [], prepMinutes: null, cookMinutes: null, sourceUrl: null,
  } : null)

  const ingredientsText = useMemo(() => (recipe ? recipe.ingredients.join('\n') : ''), [recipe])
  const stepsText = useMemo(() => (recipe ? recipe.steps.join('\n') : ''), [recipe])
  // RECIPE LOCK (owner request): keep photo previews visible before import so users can confirm selected images.
  // Do not remove/change without explicit written owner approval.
  const photoPreviews = useMemo(
    () =>
      files.map((file) => ({
        key: `${file.name}:${file.size}:${file.lastModified}`,
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    [files],
  )

  const titleRef = useRef<HTMLInputElement | null>(null)
  const servingsRef = useRef<HTMLInputElement | null>(null)
  const ingredientsRef = useRef<HTMLTextAreaElement | null>(null)
  const stepsRef = useRef<HTMLTextAreaElement | null>(null)
  const cameraInputRef = useRef<HTMLInputElement | null>(null)
  const libraryInputRef = useRef<HTMLInputElement | null>(null)

  const switchMode = (nextMode: 'url' | 'photo') => {
    setMode(nextMode)
    setError(null)
  }

  const addSelectedFiles = (incoming: File[]) => {
    if (!incoming.length) return
    setFiles((prev) => {
      const out = [...prev]
      for (const file of incoming) {
        const key = `${file.name}:${file.size}:${file.lastModified}`
        const exists = out.some((existing) => `${existing.name}:${existing.size}:${existing.lastModified}` === key)
        if (!exists) out.push(file)
      }
      return out.slice(0, 6)
    })
  }

  useEffect(() => {
    return () => {
      for (const preview of photoPreviews) {
        try {
          URL.revokeObjectURL(preview.url)
        } catch {}
      }
    }
  }, [photoPreviews])

  const tryBrowserMirrorFallback = async (url: string): Promise<ImportedRecipe | null> => {
    try {
      const mirrorRes = await fetch(`https://r.jina.ai/http://${url}`, { method: 'GET' })
      if (!mirrorRes.ok) return null
      const mirrorText = String(await mirrorRes.text()).trim()
      if (!mirrorText) return null

      const parseRes = await fetch('/api/recipe-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, rawText: mirrorText }),
      })
      const parseData = await parseRes.json().catch(() => ({} as any))
      if (!parseRes.ok || !parseData?.recipe) return null
      try {
        window.dispatchEvent(new Event('credits:refresh'))
      } catch {}
      return parseData.recipe as ImportedRecipe
    } catch {
      return null
    }
  }

  const doImportFromUrl = async () => {
    const url = urlInput.trim()
    if (!isValidHttpUrl(url)) {
      setError('Please paste a valid recipe link (it must start with http:// or https://).')
      return
    }
    if (importBusy.current) return
    importBusy.current = true
    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/recipe-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const data = await res.json().catch(() => ({} as any))
      if (!res.ok || !data?.recipe) {
        if (String(data?.error || '').toLowerCase().includes('could not load that link')) {
          const fallbackRecipe = await tryBrowserMirrorFallback(url)
          if (fallbackRecipe) {
            try {
              window.dispatchEvent(new Event('credits:refresh'))
            } catch {}
            setRecipe(fallbackRecipe)
            return
          }
        }
        setError(data?.error || 'Import failed. Please try a different link or use a photo.')
        return
      }
      try {
        window.dispatchEvent(new Event('credits:refresh'))
      } catch {}
      setRecipe(data.recipe as ImportedRecipe)
    } catch {
      setError('Import failed. Please try again.')
    } finally {
      importBusy.current = false
      setLoading(false)
    }
  }

  const doImportFromPhoto = async () => {
    if (!files.length) {
      setError('Please add at least 1 photo.')
      return
    }
    if (importBusy.current) return
    importBusy.current = true
    setError(null)
    setLoading(true)
    try {
      const fd = new FormData()
      for (const f of files) fd.append('images', f)
      const res = await fetch('/api/recipe-import', { method: 'POST', body: fd })
      if (res.status === 204 && res.headers.get('X-Helfi-Photo-Cancelled') === '1') return
      const data = await res.json().catch(() => ({} as any))
      if (!res.ok || !data?.recipe) {
        setError(data?.error || 'Import failed. Please try again with a clearer photo.')
        return
      }
      try {
        window.dispatchEvent(new Event('credits:refresh'))
      } catch {}
      setRecipe(data.recipe as ImportedRecipe)
      // RECIPE LOCK (owner request): clear photo list immediately after successful import.
      // Do not remove/change without explicit written owner approval.
      setFiles([])
    } catch {
      setError('Import failed. Please try again.')
    } finally {
      importBusy.current = false
      setLoading(false)
    }
  }

  const continueToBuilder = () => {
    const current = recipe
    if (!current) return

    const title = titleRef.current?.value?.trim() || current.title || 'Recipe'
    const servingsRaw = (servingsRef.current?.value || '').trim()
    const servingsNum = servingsRaw ? Number(servingsRaw) : NaN
    const servings = Number.isFinite(servingsNum) && servingsNum > 0 ? servingsNum : null

    const ingredients = toCleanLines(ingredientsRef.current?.value ?? ingredientsText)
    const steps = toCleanLines(stepsRef.current?.value ?? stepsText)
    if (servingsRaw && (!servings || !Number.isSafeInteger(servings))) { setError('Enter a whole number of servings above zero.'); return }
    if (!ingredients.length) { setError('Add at least one ingredient with its amount.'); return }
    if (ingredients.length > 60 || steps.length > 30) { setError('Use up to 60 ingredients and 30 steps.'); return }

    const draft: RecipeImportDraft = {
      title,
      servings,
      prepMinutes: current.prepMinutes ?? null,
      cookMinutes: current.cookMinutes ?? null,
      ingredients,
      steps,
      sourceUrl: current.sourceUrl ?? null,
      manual,
      confirmedServings: Boolean(servingsRaw),
      saveRecipe: false,
      createdAt: Date.now(),
    }

    try {
      sessionStorage.setItem('food:recipeImportDraft', JSON.stringify(draft))
    } catch {
      setError('Could not open your recipe. Your edits are still here. Please try again.')
      return
    }

    const qs = new URLSearchParams()
    if (selectedDate) qs.set('date', selectedDate)
    if (category) qs.set('category', category)
    qs.set('recipeImport', '1')
    if (manual) qs.set('manualRecipe', '1')
    qs.set('t', String(Date.now()))
    router.push(`/food/build-meal?${qs.toString()}`)
  }

  return (
    <div className={`${foodDesign.surface} min-h-screen bg-white overflow-x-clip`}>
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push('/food')}
            className="p-2 rounded-full hover:bg-gray-100"
            aria-label="Back"
          >
            <span aria-hidden>←</span>
          </button>
          <div className="text-lg font-semibold text-gray-900">{manual ? 'Create Recipe' : 'Import Recipe'}</div>
        </div>
      </div>

      <div className="w-full max-w-2xl mx-auto px-4 py-4">
        {!recipe && <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={loading} onClick={() => switchMode('url')}
            className={`px-3 min-h-[46px] py-2 text-sm font-semibold rounded-xl border ${
              mode === 'url'
                ? 'bg-[#267245] text-white border-[#267245]'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
            aria-pressed={mode === 'url'}
          >
            Recipe link
          </button>
          <button
            type="button"
            disabled={loading} onClick={() => switchMode('photo')}
            className={`px-3 min-h-[46px] py-2 text-sm font-semibold rounded-xl border ${
              mode === 'photo'
                ? 'bg-[#267245] text-white border-[#267245]'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
            aria-pressed={mode === 'photo'}
          >
            Photos
          </button>
        </div>}

        {!recipe && (
          <div className="mt-4 max-w-full rounded-2xl border border-gray-200 bg-white p-4">
            {mode === 'url' ? (
              <>
                <div className="text-sm font-semibold text-gray-900">Recipe link</div>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    aria-label="Recipe link" type="url" placeholder="Paste a recipe link"
                    className="w-full min-w-0 flex-1 rounded-xl border border-gray-300 px-3 py-2 min-h-[46px] text-base sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={doImportFromUrl}
                    disabled={loading}
                    className={`w-full shrink-0 whitespace-nowrap rounded-xl px-4 min-h-[46px] py-2 text-sm font-semibold sm:w-auto ${
                      loading ? 'bg-gray-200 text-gray-500' : 'bg-[#267245] text-white hover:bg-emerald-700'
                    }`}
                  >
                    {loading ? 'Importing…' : 'Import'}
                  </button>
                </div>
                <div className="mt-2 text-sm text-gray-600">Cost: {RECIPE_IMPORT_URL_CREDITS} credits per URL import.</div>
                <div className="mt-1 text-sm text-gray-600">Tip: if a site blocks imports, use the photo option instead.</div>
              </>
            ) : (
              <>
                <div className="text-sm font-semibold text-gray-900">Recipe photos</div>
                <div className="mt-2 text-sm text-gray-600">Cost: {RECIPE_IMPORT_PHOTO_CREDITS} credits per photo import.</div>
                <div className="mt-1 text-sm text-gray-600">You can add multiple photos (useful if the recipe is on 2 pages).</div>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 min-h-[46px] py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
                  >
                    Take photo
                  </button>
                  <button
                    type="button"
                    onClick={() => libraryInputRef.current?.click()}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 min-h-[46px] py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
                  >
                    Choose from library
                  </button>
                </div>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept={FOOD_IMAGE_ACCEPT}
                  capture="environment"
                  className="hidden"
                  onChange={(e) => {
                    const list = Array.from(e.target.files || [])
                    addSelectedFiles(list)
                    e.currentTarget.value = ''
                  }}
                />
                <input
                  ref={libraryInputRef}
                  type="file"
                  accept={FOOD_IMAGE_ACCEPT}
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const list = Array.from(e.target.files || [])
                    addSelectedFiles(list)
                    e.currentTarget.value = ''
                  }}
                />
                {files.length > 0 && (
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs text-gray-600">{files.length} photo(s) selected</div>
                      <button
                        type="button"
                        onClick={() => setFiles([])}
                        className="text-xs font-semibold text-gray-600 underline"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {photoPreviews.map((preview) => (
                        <div key={preview.key} className="relative h-20 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                          <Image
                            src={preview.url}
                            alt={preview.name || 'Recipe photo'}
                            fill
                            unoptimized
                            sizes="120px"
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={doImportFromPhoto}
                  disabled={loading}
                  className={`mt-3 w-full rounded-xl px-4 min-h-[46px] py-2 text-sm font-semibold ${
                    loading ? 'bg-gray-200 text-gray-500' : 'bg-[#267245] text-white hover:bg-emerald-700'
                  }`}
                >
                  {loading ? 'Importing…' : 'Import from photo'}
                </button>
              </>
            )}

            {error && <div className="mt-3 break-words text-sm text-red-600">{error}</div>}
          </div>
        )}

        {recipe && (
          <div className="mt-4 space-y-4">
            <div className="max-w-full rounded-2xl border border-gray-200 bg-white p-4">
              <div className="text-sm font-semibold text-gray-900">{manual ? 'Your recipe' : 'Review recipe'}</div>
              <p className="mt-2 text-sm text-gray-600">Include an amount for each ingredient, like 100 g oats or 200 ml milk.</p>

              <div className="mt-3 grid gap-3" onInput={() => setError(null)}>
                <label className="text-sm text-gray-700">
                  Title
                  <input
                    ref={titleRef} placeholder="Recipe title"
                    defaultValue={recipe.title}
                    className="mt-1 w-full min-w-0 rounded-xl border border-gray-300 px-3 py-2 min-h-[46px] text-base sm:text-sm"
                  />
                </label>

                <label className="text-sm text-gray-700">
                  Servings (optional)
                  <input
                    ref={servingsRef}
                    defaultValue={recipe.servings ?? ''}
                    inputMode="numeric"
                    className="mt-1 w-full min-w-0 rounded-xl border border-gray-300 px-3 py-2 min-h-[46px] text-base sm:text-sm"
                    placeholder="Example: 4"
                  />
                </label>

                <label className="text-sm text-gray-700">
                  Ingredients (one per line)
                  <textarea
                    ref={ingredientsRef}
                    defaultValue={ingredientsText}
                    className="mt-1 w-full min-w-0 min-h-[110px] rounded-xl border border-gray-300 px-3 py-2 text-base sm:text-sm"
                  />
                </label>

                <label className="text-sm text-gray-700">
                  Instructions (one step per line)
                  <textarea
                    ref={stepsRef}
                    defaultValue={stepsText}
                    className="mt-1 w-full min-w-0 min-h-[110px] rounded-xl border border-gray-300 px-3 py-2 text-base sm:text-sm"
                  />
                </label>
              </div>
            </div>

            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={continueToBuilder}
                className="flex-1 rounded-xl px-4 min-h-[46px] py-2 text-sm font-semibold bg-[#267245] text-white hover:bg-emerald-700"
              >
                Review meal
              </button>
            </div>
            <div className="text-sm text-gray-600">
              Check the portions and choose whether to save a copy in Favorites.
            </div>

            <button
              type="button"
              onClick={() => {
                if (manual) { router.push('/food'); return }
                setRecipe(null)
                setError(null)
              }}
              className="w-full rounded-xl px-4 min-h-[46px] py-2 text-sm font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200"
            >
              {manual ? 'Cancel' : 'Start over'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
