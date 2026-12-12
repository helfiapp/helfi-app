'use client'

import React, { useMemo } from 'react'
import MoodFaceIcon from './MoodFaceIcon'
import { MOOD_FACE_OPTIONS } from '@/components/mood/moodScale'

function triggerHaptic() {
  try {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')?.matches
    const pref = typeof window !== 'undefined' ? localStorage.getItem('hapticsEnabled') : null
    const enabled = pref === null ? true : pref === 'true'
    if (!reduced && enabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12)
    }
  } catch {}
}

export default function MoodPicker({
  value,
  onChange,
}: {
  value: number | null
  onChange: (next: number) => void
}) {
  const selected = useMemo(() => MOOD_FACE_OPTIONS.find((o) => o.value === value) ?? null, [value])

  return (
    <section className="rounded-[22px] bg-[#E8F5EB] px-2 sm:px-6 py-5 text-center text-[#142F25]">
      <h2 className="text-2xl font-bold tracking-tight">How do you feel?</h2>
      <div className="mt-3 flex justify-center"><MoodFaceIcon level={value ?? 4} size={96} animated={value != null} /></div>
      <p aria-live="polite" className="mt-2 text-lg font-semibold">{selected?.label ?? 'Choose a face'}</p>
      <div role="group" aria-label="Choose your mood" className="mt-3 mx-auto grid grid-cols-7 max-w-lg">
        {MOOD_FACE_OPTIONS.map(option => {
          const active = value === option.value
          return (
            <button key={option.value} type="button"
              aria-pressed={active} aria-label={option.label} title={option.label}
              onClick={() => { onChange(option.value); triggerHaptic() }}
              className="relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl hover:bg-white/60 aria-pressed:bg-white motion-safe:transition-colors focus-visible:outline-[#267245] sm:py-3">
              <MoodFaceIcon level={option.value} size={32} />
              <span className="hidden sm:block text-xs font-semibold">{option.label}</span>
              {active && <span aria-hidden className="absolute -top-1 right-0 rounded-full bg-[#267245] text-white grid place-items-center h-[18px] w-[18px] text-xs font-bold">✓</span>}
            </button>
          )
        })}
      </div>
      <div className="mt-1 sm:hidden flex justify-between px-1 text-xs font-medium text-[#49655A]"><span>Terrible</span><span>Okay</span><span>Amazing</span></div>
    </section>
  )
}
