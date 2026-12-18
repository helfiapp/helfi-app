import React, { useState } from 'react'
import { Text, View } from 'react-native'

export type NutrientKey = 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber' | 'sugar'
export type NutrientValues = Partial<Record<NutrientKey, number | null>>

const CARDS = [
  { key: 'calories', label: 'Calories', bg: '#FFF7ED', border: '#FED7AA', color: '#F97316' },
  { key: 'protein', label: 'Protein', bg: '#EFF6FF', border: '#BFDBFE', color: '#3B82F6' },
  { key: 'carbs', label: 'Carbs', bg: '#ECFDF5', border: '#A7F3D0', color: '#22C55E' },
  { key: 'fat', label: 'Fat', bg: '#F5F3FF', border: '#DDD6FE', color: '#8B5CF6' },
  { key: 'fiber', label: 'Fibre', bg: '#FEFCE8', border: '#FDE68A', color: '#EAB308' },
  { key: 'sugar', label: 'Sugar', bg: '#FDF2F8', border: '#FBCFE8', color: '#EC4899' },
] as const

export function NutrientCards({ values, energyUnit = 'kcal', cornerRadius = 16, diary = false }: { diary?: boolean; values: NutrientValues; energyUnit?: 'kcal' | 'kj'; cornerRadius?: number }) {
  const [width, setWidth] = useState(0)
  const columns = width >= 600 ? 3 : 2
  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {CARDS.map((card) => {
        const accent = diary ? ({
          calories: ['#edf8f0', '#cbe6d3', '#267245'],
          protein: ['#eff6ff', '#c9dff9', '#085dea'],
          carbs: ['#ecfdf5', '#bfe6d5', '#00813d'],
          fat: ['#f4f6f8', '#d9e0e7', '#d33038'],
          fiber: ['#f1f8f7', '#c9e3df', '#007c8c'],
          sugar: ['#fdf2f6', '#f1d4e2', '#ce116c'],
        } as const)[card.key] : null
        const value = values[card.key]
        const known = typeof value === 'number' && Number.isFinite(value)
        const label = card.key === 'calories' && energyUnit === 'kj' ? 'Kilojoules' : card.label
        const scaledGrams = known ? value * 10 : 0
        // Preserve decimal ties after portion multiplication, as on the website.
        const roundedGrams = Math.round(scaledGrams + Number.EPSILON * Math.max(1, Math.abs(scaledGrams))) / 10
        const display = !known ? '—' : card.key === 'calories'
          ? `${Math.round(value * (energyUnit === 'kj' ? 4.184 : 1))} ${energyUnit === 'kj' ? 'kJ' : 'kcal'}`
          : `${roundedGrams} g`
        return (
          <View key={card.key} accessible accessibilityLabel={`${label}: ${display}`}
            style={{ width: width > 0 ? (width - (columns - 1) * 10 - (diary ? 1 : 0)) / columns : '47%', minHeight: 86, borderWidth: 1, borderColor: accent?.[1] ?? card.border, borderRadius: cornerRadius, padding: 14, backgroundColor: accent?.[0] ?? card.bg }}>
            <Text style={{ color: accent?.[2] ?? card.color, fontSize: 20, fontWeight: '700' }}>{display}</Text>
            <Text style={{ color: '#6B7280', fontSize: 11, fontWeight: '600', marginTop: 6, textTransform: 'uppercase' }}>{label}</Text>
          </View>
        )
      })}
      <Text style={{ width: '100%', padding: 8, fontSize: 13, lineHeight: 18, color: '#183929', backgroundColor: '#EDF8F0', borderRadius: 10 }}>
        Estimates only. Do not use for medical advice, medicine doses or allergy safety. Check food labels.
      </Text>
    </View>
  )
}
