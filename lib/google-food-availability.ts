import 'server-only'

type Audience = 'diary' | 'chat'
type Trial = { apiKey: string; userId: string; diaryDefault?: boolean }
let cached: { expires: number; result: Promise<Trial | null> } | undefined

// Both sources require a paid project and one named account. Never widen a
// missing or malformed configuration into a rollout to all signed-in users.
function trial(value: unknown): Trial | null {
  if (!value || typeof value !== 'object') return null
  const { mode, apiKey, userId } = value as Record<string, unknown>
  if (mode !== 'paid' || typeof apiKey !== 'string' || !apiKey.trim() ||
      typeof userId !== 'string' || !userId.trim()) return null
  return { apiKey: apiKey.trim(), userId: userId.trim() }
}

async function readTrial(signal: AbortSignal): Promise<Trial | null> {
  const { SecretsManagerClient, GetSecretValueCommand } = await import('@aws-sdk/client-secrets-manager')
  if (signal.aborted) return null
  const client = new SecretsManagerClient({ region: 'ap-southeast-2', maxAttempts: 1 })
  try {
    const response = await client.send(new GetSecretValueCommand({
      SecretId: 'helfi/food/gemini-trial-v1',
    }), { abortSignal: signal })
    const paid = response.SecretString ? trial(JSON.parse(response.SecretString)) : null
    // Only an explicit release label on the current paid credential enables
    // the diary for everyone. Rotation or removing the label restores pilot mode.
    const stages = response.VersionStages
    if (paid && Array.isArray(stages) && stages.includes('AWSCURRENT') &&
        stages.includes('HELFI_FOOD_DIARY_DEFAULT')) paid.diaryDefault = true
    return paid
  } finally {
    client.destroy()
  }
}

async function loadTrial(): Promise<Trial | null> {
  // Also bound credential resolution, which may outlast an HTTP abort.
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<null>(resolve => {
    timer = setTimeout(() => { controller.abort(); resolve(null) }, 1100)
  })
  try {
    return await Promise.race([readTrial(controller.signal), timeout])
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function getGoogleFoodKey(userId: string, audience: Audience = 'diary'): Promise<string | null> {
  if (typeof userId !== 'string' || !userId.trim()) return null
  const mode = process.env.HELFI_GOOGLE_FOOD_MODE
  const apiKey = process.env.HELFI_GOOGLE_FOOD_KEY
  const pilot = process.env.HELFI_GOOGLE_FOOD_USER_ID
  // Explicit off or partial environment settings must never fall through to AWS.
  if (mode !== undefined || apiKey !== undefined || pilot !== undefined) {
    const configured = trial({ mode, apiKey, userId: pilot })
    return configured?.userId === userId ? configured.apiKey : null
  }
  if (process.env.NODE_ENV !== 'production') return null
  const now = Date.now()
  if (!cached || cached.expires <= now) {
    // Share one lookup including a missing result. Never persist or log it.
    const expires = now + 60_000
    cached = { expires, result: loadTrial() }
    setTimeout(() => { if (cached?.expires === expires) cached = undefined }, 60_000).unref()
  }
  const configured = await cached.result
  if (!configured) return null
  return configured.userId === userId || (audience === 'diary' && configured.diaryDefault)
    ? configured.apiKey : null
}

export async function googleFoodPhotosEnabled(userId: string, audience: Audience = 'diary'): Promise<boolean> {
  return Boolean(await getGoogleFoodKey(userId, audience))
}

export const GOOGLE_FOOD_CONSENT = '2026-12-17'
