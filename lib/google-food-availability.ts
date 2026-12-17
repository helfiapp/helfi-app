import 'server-only'

// Enabling this flag attests to a paid, eligible deployment. Possession of a
// key (including a free AI Studio key) alone must never enable photo sharing.
export function googleFoodPhotosEnabled(userId: string): boolean {
  const pilot = process.env.HELFI_GOOGLE_FOOD_USER_ID?.trim()
  return Boolean(userId && process.env.HELFI_GOOGLE_FOOD_MODE === 'paid' &&
    process.env.HELFI_GOOGLE_FOOD_KEY?.trim() && (!pilot || pilot === userId))
}

export const GOOGLE_FOOD_CONSENT = '2026-12-17'
