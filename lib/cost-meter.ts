// Centralized cost metering for AI usage.
// Prices are in cents per 1,000 tokens. Defaults reflect public pricing circa mid‑2024/2025.
// You can override any value by setting an env var like:
// HELFI_PRICE_GPT4O_INPUT_CENTS_PER_1K, HELFI_PRICE_GPT4O_OUTPUT_CENTS_PER_1K, etc.

type ModelPrices = {
  inputCentsPer1k: number;
  outputCentsPer1k: number;
};

// Global markup multiplier to apply to all computed costs (e.g., 2 = 2x AI cost).
// Default is 2x per user request.
const BILLING_MARKUP_MULTIPLIER = (() => {
  const v = process.env.HELFI_BILLING_MARKUP_MULTIPLIER;
  const n = Number(v);
  if (Number.isFinite(n) && n > 0) return n;
  return 2; // default: double the AI cost to cover service margin
})();

const envNumber = (key: string, fallback: number): number => {
  const v = process.env[key];
  if (!v) return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const DEFAULT_PRICES: Record<string, ModelPrices> = {
  // Astra 6.3 Standard, short context. Weekly reports and admin food comparison.
  // https://developers.openai.com/api/docs/pricing (17 December 2026)
  'gpt-6.3-astra': { inputCentsPer1k: 0.8, outputCentsPer1k: 4 },
  // GPT-6.1 Sol standard short-context pricing, verified 4 October 2026.
  // https://developers.openai.com/api/docs/models/gpt-6.1-sol
  'gpt-6.1-sol': {
    inputCentsPer1k: envNumber('HELFI_PRICE_GPT61_SOL_INPUT_CENTS_PER_1K', 0.2),
    outputCentsPer1k: envNumber('HELFI_PRICE_GPT61_SOL_OUTPUT_CENTS_PER_1K', 1.0),
  },
  // GPT-5.6 Sol standard pricing, checked against OpenAI pricing on 2026-07-15.
  // Input: $5.00 / 1M tokens; Output: $30.00 / 1M tokens
  'gpt-5.6-sol': {
    inputCentsPer1k: envNumber('HELFI_PRICE_GPT56_SOL_INPUT_CENTS_PER_1K', 0.5),
    outputCentsPer1k: envNumber('HELFI_PRICE_GPT56_SOL_OUTPUT_CENTS_PER_1K', 3.0),
  },
  // GPT-5.5 standard short-context pricing, checked against OpenAI pricing on 2026-06-09.
  // Input: $5.00 / 1M tokens; Output: $30.00 / 1M tokens
  'gpt-5.5': {
    inputCentsPer1k: envNumber('HELFI_PRICE_GPT55_INPUT_CENTS_PER_1K', 0.5),
    outputCentsPer1k: envNumber('HELFI_PRICE_GPT55_OUTPUT_CENTS_PER_1K', 3.0),
  },
  // GPT-5.5 pro standard short-context pricing.
  // Input: $30.00 / 1M tokens; Output: $180.00 / 1M tokens
  'gpt-5.5-pro': {
    inputCentsPer1k: envNumber('HELFI_PRICE_GPT55_PRO_INPUT_CENTS_PER_1K', 3.0),
    outputCentsPer1k: envNumber('HELFI_PRICE_GPT55_PRO_OUTPUT_CENTS_PER_1K', 18.0),
  },
  // GPT-5.2 (per OpenAI pricing page screenshot provided by user)
  // Input: $1.75 / 1M tokens; Output: $14.00 / 1M tokens
  'gpt-5.2': {
    inputCentsPer1k: envNumber('HELFI_PRICE_GPT52_INPUT_CENTS_PER_1K', 0.175),
    outputCentsPer1k: envNumber('HELFI_PRICE_GPT52_OUTPUT_CENTS_PER_1K', 1.4),
  },
  // GPT-5.2 pro
  // Input: $21.00 / 1M tokens; Output: $168.00 / 1M tokens
  'gpt-5.2-pro': {
    inputCentsPer1k: envNumber('HELFI_PRICE_GPT52_PRO_INPUT_CENTS_PER_1K', 2.1),
    outputCentsPer1k: envNumber('HELFI_PRICE_GPT52_PRO_OUTPUT_CENTS_PER_1K', 16.8),
  },
  // GPT-5 mini
  // Input: $0.25 / 1M tokens; Output: $2.00 / 1M tokens
  'gpt-5-mini': {
    inputCentsPer1k: envNumber('HELFI_PRICE_GPT5_MINI_INPUT_CENTS_PER_1K', 0.025),
    outputCentsPer1k: envNumber('HELFI_PRICE_GPT5_MINI_OUTPUT_CENTS_PER_1K', 0.2),
  },
  // 4o: ~$0.005 / 1k input, $0.015 / 1k output
  'gpt-4o': {
    inputCentsPer1k: envNumber('HELFI_PRICE_GPT4O_INPUT_CENTS_PER_1K', 0.5),
    outputCentsPer1k: envNumber('HELFI_PRICE_GPT4O_OUTPUT_CENTS_PER_1K', 1.5),
  },
  // 4o-mini: ~$0.00015 / 1k input, $0.0006 / 1k output
  'gpt-4o-mini': {
    inputCentsPer1k: envNumber('HELFI_PRICE_GPT4O_MINI_INPUT_CENTS_PER_1K', 0.015),
    outputCentsPer1k: envNumber('HELFI_PRICE_GPT4O_MINI_OUTPUT_CENTS_PER_1K', 0.06),
  },
  // GPT-4 (fallback)
  'gpt-4': {
    inputCentsPer1k: envNumber('HELFI_PRICE_GPT4_INPUT_CENTS_PER_1K', 3.0),
    outputCentsPer1k: envNumber('HELFI_PRICE_GPT4_OUTPUT_CENTS_PER_1K', 6.0),
  },
  // Historical 3.5 fallback, rarely used
  'gpt-3.5-turbo': {
    inputCentsPer1k: envNumber('HELFI_PRICE_GPT35_INPUT_CENTS_PER_1K', 0.15),
    outputCentsPer1k: envNumber('HELFI_PRICE_GPT35_OUTPUT_CENTS_PER_1K', 0.2),
  },
};

export type TokenUsage = {
  promptTokens: number;
  completionTokens: number;
  totalTokens?: number;
  cachedPromptTokens?: number;
};

function normalizeModelKey(model: string): string {
  const m = (model || '').toLowerCase();
  if (m.includes('gpt-6.3-astra')) return 'gpt-6.3-astra';
  if (m.includes('gpt-6.1-sol')) return 'gpt-6.1-sol';
  if (m.includes('gpt-5.6-sol') || m === 'gpt-5.6') return 'gpt-5.6-sol';
  if (m.includes('gpt-5.5') && m.includes('pro')) return 'gpt-5.5-pro';
  if (m.includes('gpt-5.5')) return 'gpt-5.5';
  if (m.includes('gpt-5.2') && m.includes('pro')) return 'gpt-5.2-pro';
  if (m.includes('gpt-5.2')) return 'gpt-5.2';
  if (m.includes('gpt-5-mini') || m.includes('gpt-5 mini')) return 'gpt-5-mini';
  if (m.includes('gpt-4o-mini')) return 'gpt-4o-mini';
  if (m.includes('gpt-4o')) return 'gpt-4o';
  if (m.includes('gpt-4')) return 'gpt-4';
  if (m.includes('gpt-3.5')) return 'gpt-3.5-turbo';
  return m;
}

export function getModelPrices(model: string): ModelPrices {
  const key = model in DEFAULT_PRICES ? model : normalizeModelKey(model);
  return DEFAULT_PRICES[key] || DEFAULT_PRICES['gpt-5.6-sol'];
}

export function getBillingMarkupMultiplier() {
  return BILLING_MARKUP_MULTIPLIER;
}

export function getModelPriceInfo(model: string): ModelPrices {
  return getModelPrices(model);
}

// Raw AI cost (no markup). Useful for reporting true spend against the vendor bill.
export function openaiCostCentsForTokens(model: string, usage: TokenUsage): number {
  const { inputCentsPer1k, outputCentsPer1k } = getModelPrices(model);
  const inCost = (usage.promptTokens / 1000) * inputCentsPer1k;
  const outCost = (usage.completionTokens / 1000) * outputCentsPer1k;
  return Math.ceil(inCost + outCost);
}

export function costCentsForTokens(model: string, usage: TokenUsage): number {
  const { inputCentsPer1k, outputCentsPer1k } = getModelPrices(model);
  const cached = normalizeModelKey(model) === 'gpt-6.3-astra' ? usage.cachedPromptTokens ?? 0 : 0
  if (!Number.isSafeInteger(cached) || cached < 0 || cached > usage.promptTokens) throw new Error('Invalid cache usage')
  const inCost = ((usage.promptTokens - cached) * inputCentsPer1k + cached * 0.04) / 1000
  const outCost = (usage.completionTokens / 1000) * outputCentsPer1k;
  const base = inCost + outCost;
  // Apply global markup and round up to avoid undercharging
  return Math.ceil(base * BILLING_MARKUP_MULTIPLIER);
}

// Rough estimation for streaming or when usage is unavailable.
// Uses a simple characters-to-tokens heuristic (~4 chars per token).
export function estimateTokensFromText(text: string): number {
  if (!text) return 0;
  const approx = Math.ceil(text.length / 4);
  return approx;
}

export function costCentsEstimateFromText(
  model: string,
  promptText: string,
  expectedOutputChars: number
): number {
  const promptTokens = estimateTokensFromText(promptText);
  const completionTokens = Math.ceil(expectedOutputChars / 4);
  return costCentsForTokens(model, { promptTokens, completionTokens });
}

export function estimateTranscriptionCostCents(durationSeconds: number, model = 'gpt-4o-mini-transcribe'): number {
  const seconds = Number(durationSeconds);
  const safeSeconds = Number.isFinite(seconds) && seconds > 0 ? seconds : 30;
  // Recorded voice upgrade; preserve every existing caller's price/markup.
  // https://developers.openai.com/api/docs/models/gpt-transcribe (15 October 2026)
  const usdPerMinute = model === 'gpt-transcribe'
    ? envNumber('HELFI_PRICE_GPT_TRANSCRIBE_USD_PER_MINUTE', 0.0045)
    : envNumber('HELFI_PRICE_GPT4O_MINI_TRANSCRIBE_USD_PER_MINUTE', 0.003);
  const cents = (safeSeconds / 60) * usdPerMinute * 100;
  return Math.max(1, Math.ceil(cents * BILLING_MARKUP_MULTIPLIER));
}

export function estimateTextToSpeechCostCents(text: string): number {
  const chars = String(text || '').length;
  if (chars <= 0) return 0;
  const inputTextTokens = estimateTokensFromText(text);
  const estimatedSeconds = Math.max(1, Math.ceil(chars / 14));
  const estimatedAudioTokens = estimatedSeconds * 80;
  const inputUsdPer1m = envNumber('HELFI_PRICE_GPT4O_MINI_TTS_INPUT_USD_PER_1M', 0.6);
  const outputUsdPer1m = envNumber('HELFI_PRICE_GPT4O_MINI_TTS_OUTPUT_USD_PER_1M', 12);
  const usd = (inputTextTokens / 1_000_000) * inputUsdPer1m + (estimatedAudioTokens / 1_000_000) * outputUsdPer1m;
  return Math.max(1, Math.ceil(usd * 100 * BILLING_MARKUP_MULTIPLIER));
}

export function capMaxTokensToBudget(
  model: string,
  promptText: string,
  desiredMaxTokens: number,
  budgetCents: number,
  safetyMargin: number = 0.9
): number {
  if (!Number.isFinite(budgetCents) || budgetCents <= 0) return 0;
  const promptTokens = estimateTokensFromText(promptText);
  const { inputCentsPer1k, outputCentsPer1k } = getModelPrices(model);
  const markup = getBillingMarkupMultiplier();
  const promptCost = (promptTokens / 1000) * inputCentsPer1k * markup;
  const usableBudget = budgetCents * safetyMargin - promptCost;
  if (!Number.isFinite(usableBudget) || usableBudget <= 0) return 0;
  const maxCompletionTokens = Math.floor((usableBudget / (outputCentsPer1k * markup)) * 1000);
  return Math.max(0, Math.min(desiredMaxTokens, maxCompletionTokens));
}



