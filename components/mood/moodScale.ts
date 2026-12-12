import { moodArt } from '@/native/src/components/moodArt'

export const MOOD_LEVELS = [
  { value: 1, label: 'Very low', color: moodArt(1).fill },
  { value: 2, label: 'Low', color: moodArt(2).fill },
  { value: 3, label: 'A bit low', color: moodArt(3).fill },
  { value: 4, label: 'Neutral', color: moodArt(4).fill },
  { value: 5, label: 'A bit high', color: moodArt(5).fill },
  { value: 6, label: 'High', color: moodArt(6).fill },
  { value: 7, label: 'Very high', color: moodArt(7).fill },
] as const

export type MoodValue = (typeof MOOD_LEVELS)[number]['value']

export const MOOD_FACE_OPTIONS = [
  { value: 1, label: 'Terrible' },
  { value: 2, label: 'Bad' },
  { value: 3, label: 'Meh' },
  { value: 4, label: 'Okay' },
  { value: 5, label: 'Good' },
  { value: 6, label: 'Great' },
  { value: 7, label: 'Amazing' },
] as const

export type MoodFaceOption = (typeof MOOD_FACE_OPTIONS)[number]

export function moodColorForValue(value: number) {
  return MOOD_LEVELS.find(level => level.value === Math.round(value))?.color ?? '#687E91'
}

export const DEFAULT_MOOD_TAGS = [
  { label: 'Calm' },
  { label: 'Peaceful' },
  { label: 'Balanced' },
  { label: 'Relaxed' },
  { label: 'Focused' },
  { label: 'Clear-minded' },
  { label: 'Motivated' },
  { label: 'Productive' },
  { label: 'Inspired' },
  { label: 'Anxious' },
  { label: 'Stressed' },
  { label: 'Worried' },
  { label: 'Frustrated' },
  { label: 'Sad' },
  { label: 'Down' },
  { label: 'Lonely' },
  { label: 'Tired' },
  { label: 'Drained' },
  { label: 'Burnt out' },
  { label: 'Restless' },
  { label: 'Content' },
  { label: 'Confident' },
  { label: 'Grateful' },
  { label: 'Optimistic' },
  { label: 'Hopeful' },
  { label: 'Irritable' },
  { label: 'Energised' },
  { label: 'Excited' },
  { label: 'Social' },
  { label: 'Flat' },
  { label: 'Overwhelmed' },
  { label: 'Foggy' },
  { label: 'Sensitive' },
] as const
