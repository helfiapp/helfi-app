// Always render the safety information locally, including for old results and failed AI replies.
const emergency = 'In an emergency, call local emergency services now (000 in Australia).'
const messages = {
  general: 'Helfi can miss important details. Discuss these suggestions with a qualified health professional before acting on them.',
  clinical: `Helfi cannot diagnose or treat you. AI can miss serious conditions. See a doctor about symptoms or image changes. Never delay care. ${emergency}`,
  chat: 'AI can be wrong. Check with a clinician. In an emergency, call local emergency services now.',
  foodChat: 'AI can miss allergens. Check labels. Never use estimates for medication doses.',
  interactions: 'This check can miss serious interactions even if no warning appears. Ask a doctor or pharmacist before combining, starting, stopping or changing medicines or supplements.',
  labs: 'AI can misread values, units and reference ranges. Compare with the original report and review results with your doctor. Never change treatment based on Helfi.',
  report: 'Patterns do not establish a cause or diagnosis. Missing data and AI errors can affect results. Review them with your doctor before changing treatment, medicines or supplements.',
  coach: 'Helfi does not monitor you for emergencies. Check suggestions with a clinician before acting.',
  nutrition: 'Nutrition estimates can be wrong and warnings can miss allergens. Check ingredients and labels. Never use estimates to decide medication doses or whether food is safe.',
  targets: 'Targets are estimates. Check with a clinician or dietitian before using them to manage a condition or change your weight.',
  hydration: 'Fluid needs vary. Follow any fluid limits from your clinician over suggested goals.',
  mood: `Mood trends and automated notes cannot diagnose or monitor a crisis. Seek professional help for concerns. ${emergency}`,
  exercise: 'Exercise suggestions may not suit your health or fitness. Ask a health professional about your limits before changing your routine.',
  device: 'Device readings may be inaccurate. A link between two trends does not prove one caused the other. Review concerns with your doctor.',
} as const

export const sharedFoodWarning = 'Nutrition estimates are not medical advice. Check allergens and labels. Never use estimates for medication doses.'

export default function MedicalNotice({ kind }: { kind: keyof typeof messages }) {
  const compact = kind === 'chat' || kind === 'foodChat'
  return (
    <p
      role="note"
      className={compact
        ? 'mb-2 text-[13px] leading-snug text-gray-800 dark:rounded dark:bg-green-950 dark:px-2 dark:py-1 dark:text-gray-100'
        : 'my-3 break-inside-avoid rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm leading-5 text-gray-900 dark:border-green-800 dark:bg-green-950 dark:text-gray-100 print:bg-white print:text-black'}
    >
      <strong>Not medical advice{kind === 'clinical' ? ' or a diagnosis' : ''}.</strong>{' '}
      {messages[kind]}
    </p>
  )
}
