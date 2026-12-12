import { HELFI_ANALYSIS_MODEL } from './ai-models'

export const HELFI_FOOD_PHOTO_MODEL = 'gpt-6.1-sol'
export const FOOD_PHOTO_COMPLETION_TOKENS = 6144
export const FOOD_PHOTO_MODEL_FEATURE = 'food:photo-analysis'

export function isMealPhotoAnalysis(hasImage: boolean, packagedMode: boolean, labelScan: boolean) {
  return hasImage && !packagedMode && !labelScan
}

export function prepareFoodPhotoCompletion(params: any, enabled: boolean) {
  const hasImage = Array.isArray(params.messages) && params.messages.some((message: any) =>
    Array.isArray(message.content) && message.content.some((part: any) => part?.type === 'image_url'))
  if (!enabled || !hasImage) return { params, feature: undefined }
  const next = { ...params, model: HELFI_FOOD_PHOTO_MODEL, reasoning_effort: 'low',
    // Respect the primary call's wallet-capped allowance. Small existing vision
    // follow-ups need room for reasoning plus the full ingredient output.
    max_completion_tokens: params.max_completion_tokens ?? FOOD_PHOTO_COMPLETION_TOKENS }
  for (const key of ['max_tokens', 'temperature', 'top_p', 'logprobs', 'top_logprobs']) delete next[key]
  return { params: next, feature: FOOD_PHOTO_MODEL_FEATURE }
}

export function selectFoodAnalysisModel(hasImage: boolean, packagedMode: boolean, labelScan: boolean) {
  return isMealPhotoAnalysis(hasImage, packagedMode, labelScan) ? HELFI_FOOD_PHOTO_MODEL : HELFI_ANALYSIS_MODEL
}

// Keep every lookup and the original result order while limiting provider load.
export async function mapFoodNutritionChecks<T, R>(items: T[], concurrency: number, check: (item: T) => Promise<R>): Promise<R[]> {
  const width = Number.isFinite(concurrency) ? Math.max(1, Math.min(4, Math.floor(concurrency))) : 1
  const results = new Array<R>(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const index = next++
      results[index] = await check(items[index])
    }
  }
  await Promise.all(Array.from({ length: Math.min(width, items.length) }, worker))
  return results
}

export function buildFoodPhotoPrompt(hintBlock = '', feedbackBlock = '') {
  return `Estimate this meal. Photo weights and nutrition are estimates.
- Identify every visible food, side, topping, sauce and drink. Use plain names and keep raw/cooked/fried/breaded distinctions. Never assume typical sides or hidden oil.
- For mixed dishes, name only clearly identifiable ingredients. Colour or shape alone cannot identify a meat. Keep uncertain fragments in the dish estimate. Never count both a dish and its ingredients.
- For intact eggs, patties, nuggets and other countable units, put the FULL count in serving_size, even 1. For scrambled eggs, loose foods, rice, fries, salads and sliced produce use estimated grams, not a guessed original count.
- Estimate total edible volume from plate, utensils and depth, then apportion it across foods. Cross-check combined portions against the whole plate. Exclude bones and packaging. Avoid default 100 g portions.
- Give nutrition for the stated portion exactly once with servings:1. Mark estimates isGuess:true. Unknown fibre/sugar are null. Reserve zero for known zero. Sum all six nutrients across items.
- Copy visible PER-SERVING label values and serving wording exactly. Keep brand separate. Use one labelled unit unless multiple consumed units are clear.
${hintBlock}${feedbackBlock}
Give one short sentence noting any uncertainty, then:
Components: every item name, comma separated (must match JSON exactly)
Calories: [number], Protein: [g], Carbs: [g], Fat: [g]
Always include complete compact JSON, one entry per food. Replace every example value:
<ITEMS_JSON>{"items":[{"name":"specific food","brand":null,"serving_size":"whole estimated portion","servings":1,"calories":0,"protein_g":0,"carbs_g":0,"fat_g":0,"fiber_g":null,"sugar_g":null,"isGuess":true}],"total":{"calories":0,"protein_g":0,"carbs_g":0,"fat_g":0,"fiber_g":null,"sugar_g":null}}</ITEMS_JSON>
If no food is visible, say so and return an empty items array; never fabricate a meal.`
}
