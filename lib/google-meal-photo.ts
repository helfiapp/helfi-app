import 'server-only'
import { calculateFoodItemTotals } from './food-item-totals'
import { tryGoogleFoodPhoto } from './google-food-photo'
import { logAiUsageEvent } from './ai-usage-logger'
import type { CompletionWithCost } from './metered-openai'

// This deliberately excludes diary history, feedback and health context.
// Components are read independently of the nutrient cards so Helfi can still
// detect omitted items. A model-supplied total is never authoritative.
const instructions = `Identify only foods and drinks visible on the plate, including sides, sauces and toppings. No medical advice. Preserve cooked, raw, fried and breaded distinctions. Never invent hidden oil or typical sides. Do not double count a dish and its ingredients. Estimate portions from scale and depth. Give counts for intact units and grams for loose foods including scrambled eggs. Do not default to 100g. For no food return empty lists.
Return only JSON. List the names of all visible components first, then give one matching item per component. List each distinct food separately, including each fruit and vegetable. Never join foods with and, &, commas or semicolons. Values cover the whole stated portion once. Unknown fiber or sugar is null. Omit the meal totals.
{"components":["specific food"],"items":[{"name":"specific food","brand":null,"serving_size":"whole portion","servings":1,"calories":0,"protein_g":0,"carbs_g":0,"fat_g":0,"fiber_g":null,"sugar_g":null,"isGuess":true}]}`

export function formatGoogleMeal(text: string, label: boolean): string | null {
  let data
  try { data = JSON.parse(text) } catch { return null }
  if ((label && data?.items?.length !== 1) || !Array.isArray(data?.components) || !Array.isArray(data?.items) ||
      !data.items.length || data.items.length > 40 || data.items.length !== data.components.length) return null
  const clean = (v: unknown) => typeof v === 'string' && v.trim() && v.length <= 125 && !/[<>\r\n]/.test(v)
  if (!data.components.every((v: any) => clean(v) && !v.includes(','))) return null
  const names = new Set(data.components.map((v: string) => v.trim().toLowerCase()))
  if (names.size !== data.components.length) return null
  const items = []
  for (const x of data.items) {
    if (!clean(x?.name) || !names.delete(x.name.trim().toLowerCase()) || !clean(x.serving_size) || x.servings !== 1 ||
        (!label && x.isGuess !== true) || (label && x.isGuess !== false)) return null
    const item: any = { name: x.name.trim(), brand: clean(x.brand) ? x.brand.trim() : null,
      serving_size: x.serving_size.trim(), servings: 1, isGuess: !label }
    for (const field of ['calories','protein_g','carbs_g','fat_g','fiber_g','sugar_g']) {
      const value = x[field]
      if (value == null && (field === 'fiber_g' || field === 'sugar_g')) { item[field] = null; continue }
      if (!Number.isFinite(value) || value < 0 || value > (field === 'calories' ? 20000 : 5000)) return null
      item[field] = value
    }
    items.push(item)
  }
  const total = calculateFoodItemTotals(items)
  if (!total || (!label && !total.calories)) return null
  const intro = label ? 'Check the serving against the product label.' : 'The portions in this photo are estimates.'
  return [intro, 'Components: ' + items.map(x => x.name).join(', '),
    'Calories: ' + total.calories + ', Protein: ' + total.protein_g + 'g, Carbs: ' + total.carbs_g + 'g, Fat: ' + total.fat_g + 'g',
    '<ITEMS_JSON>' + JSON.stringify({items, total}) + '</ITEMS_JSON>'].join('\n')
}

export async function readGoogleMeal(args: { userId: string; consent: unknown; imageDataUrl: string; label: boolean;
  maxTokens: number; runId?: string; timeoutMs?: number }): Promise<CompletionWithCost | null> {
  const instruction = args.label
    ? 'Read only the printed nutrition PER SERVING column, never the per-100g column. Give one item, the exact serving, its brand, and isGuess:false. Do not estimate. Use null for unreadable numbers. Return only JSON.\n' + instructions.slice(instructions.indexOf('{"components"')).replace('"isGuess":true', '"isGuess":false')
    : instructions
  const result = await tryGoogleFoodPhoto({ ...args, instruction, scope: args.label ? 'label' : 'meal', json: true })
  if (!result) return null
  const message = result.completion.choices[0].message
  const content = formatGoogleMeal(message.content, args.label)
  if (!content) {
    await logAiUsageEvent({ userId: args.userId, runId: args.runId, feature: 'food:google-incomplete',
      model: result.completion.model, callDetail: JSON.stringify(result.completion.foodMeasurement), promptTokens: result.promptTokens, completionTokens: result.completionTokens,
      costCents: result.costCents, success: false, errorMessage: 'food_cards_incomplete' })
    return null
  }
  message.content = content
  return result
}
