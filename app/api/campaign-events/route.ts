import { authentic, confirmSubscription } from '@/lib/campaign-sns'
import { saveEvent } from '@/lib/campaign-tracking'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const reader = request.body?.getReader()
  if (!reader) return new Response(null, { status: 400 })
  let size = 0
  const chunks: Uint8Array[] = []
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > 512 * 1024) {
      await reader.cancel()
      return new Response(null, { status: 413 })
    }
    chunks.push(value)
  }
  try {
    const message = JSON.parse(Buffer.concat(chunks).toString())
    if (!await authentic(message)) return new Response(null, { status: 403 })
    if (message.Type === 'SubscriptionConfirmation') await confirmSubscription(message.Token)
    else await saveEvent(message.MessageId, JSON.parse(message.Message))
    return new Response(null, { status: 204 })
  } catch (error) {
    // Never log raw mail, signed URLs, or subscription tokens.
    return new Response(null, { status: error instanceof SyntaxError ? 400 : 503 })
  }
}
