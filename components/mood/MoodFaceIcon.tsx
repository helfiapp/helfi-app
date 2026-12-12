'use client'

import { moodArt, moodReaction } from '@/native/src/components/moodArt'

export default function MoodFaceIcon({ level, size = 36, animated = false }: {
  level: number
  size?: number
  animated?: boolean
  selected?: boolean
}) {
  const face = moodArt(level)
  const drawing = (
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={animated ? 'helfi-mood-pop' : undefined}>
        <path d={face.shape} fill={face.fill} />
        <path d="M39 25Q44 21 52 22" fill="none" stroke="white" opacity={0.48} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx="22" cy="60" rx="7" ry="4" fill={face.ink} opacity={0.12} />
        <ellipse cx="78" cy="60" rx="7" ry="4" fill={face.ink} opacity={0.12} />
        {face.detail && <path d={face.detail} stroke={face.ink} fill="none" strokeWidth={3.4} strokeLinecap="round" />}
        <path d={face.eyes} stroke={face.ink} fill={face.stars ? face.ink : 'none'} strokeWidth={face.stars ? 2 : 6} strokeLinecap="round" strokeLinejoin="round" />
        <path d={face.mouth} stroke={face.ink} fill={face.open ? face.ink : 'none'} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
  )
  if (!animated) return drawing
  const { lift, tilt, duration, accent, marks } = moodReaction(level)
  return (
    <span key={level} aria-hidden="true" style={{ display: 'grid', placeItems: 'center', position: 'relative', width: 180, height: size }}>
      <style>{`
        @keyframes helfiMoodPop {
          0% { transform: scale(.9) }
          32% { transform: translateY(${lift}px) rotate(${tilt}deg) scale(1.06) }
          64% { transform: rotate(${-tilt / 2}deg) scale(.98) }
          100% { transform: none }
        }
        @keyframes helfiMoodMarks {
          0% { transform: scale(.65); opacity: 0 }
          32% { opacity: 1 }
          64% { opacity: .8 }
          100% { transform: scale(1.1); opacity: 0 }
        }
        @media (prefers-reduced-motion: no-preference) {
          .helfi-mood-pop { animation: helfiMoodPop ${duration}ms linear }
          .helfi-mood-marks { animation: helfiMoodMarks ${duration}ms linear }
        }
      `}</style>
      <svg className="helfi-mood-marks" width="180" height="96" viewBox="0 0 180 96" opacity="0" style={{ position: 'absolute' }}>
        <path d={marks} stroke={accent} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill={level >= 6 ? accent : 'none'} />
      </svg>
      {drawing}
    </span>
  )
}
