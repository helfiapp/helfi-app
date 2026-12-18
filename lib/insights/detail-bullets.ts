export type DetailVariant =
  | 'working'
  | 'suggested'
  | 'avoid'
  | 'nutrition-working'
  | 'nutrition-suggested'
  | 'nutrition-avoid'
  | 'labs-data'

type BuildDetailParams = {
  reason?: string | null
  dosage?: string | null
  timing?: string[] | null
  suggestion?: string | null
  example?: string | null
  variant: DetailVariant
}

const splitSentences = (text: string) =>
  text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)

const formatDoseTiming = (dosage?: string | null, timing?: string[] | null) => {
  const dose = dosage && dosage.trim().length ? `Dose: ${dosage.trim()}` : ''
  const time =
    Array.isArray(timing) && timing.length ? `Timing: ${timing.join(', ')}` : ''
  const parts = [dose, time].filter(Boolean)
  return parts.length ? parts.join(' • ') : ''
}

export const buildDetailBullets = ({
  reason,
  dosage,
  timing,
  example,
  variant,
}: BuildDetailParams): string[] => {
  const sentences = splitSentences(reason?.trim() || '')
  const first = sentences[0] || ''
  const rest = sentences.slice(1).join(' ')
  const doseTiming = formatDoseTiming(dosage, timing)

  switch (variant) {
    case 'working':
      return [
        first || 'No explanation is available for this entry.',
        rest || 'Ask your clinician whether this is helping you.',
        doseTiming || 'No dose or timing was logged.',
      ]
    case 'suggested':
      return [
        first || 'No explanation is available for this suggestion.',
        rest || 'Ask your doctor or pharmacist whether this is appropriate for you.',
        'Do not start or change treatment based on Helfi.',
      ]
    case 'avoid':
      return [
        first || 'Review this item with your clinician.',
        rest || 'Do not stop or change a medicine or supplement without professional advice.',
        doseTiming || 'No dose or timing was logged.',
      ]
    case 'nutrition-working':
    case 'nutrition-suggested':
    case 'nutrition-avoid':
      return [
        first || 'No explanation is available for this food.',
        rest || 'Your food log alone cannot establish a cause or a nutritional deficiency.',
        example || 'Ask a dietitian before changing a medical diet. Check allergens directly.',
      ]
    case 'labs-data':
      return [
        first || 'Compare this value and its units with your original lab report.',
        rest || 'Discuss results and any changes with your doctor.',
      ]
    default:
      return []
  }
}
