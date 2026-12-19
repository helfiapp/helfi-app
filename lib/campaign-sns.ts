import { verify } from 'node:crypto'
import { topic } from './campaign-events'

const sns = 'https://sns.ap-southeast-2.amazonaws.com/'
let cached: { url: string; pem: string; until: number } | undefined

async function certificate(url: string) {
  if (cached?.url === url && cached.until > Date.now()) return cached.pem
  const res = await fetch(url, { redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(5000) })
  if (!res.ok) throw new Error('SNS certificate unavailable')
  const pem = await res.text()
  if (pem.length > 16384 || !pem.startsWith('-----BEGIN CERTIFICATE-----')) throw new Error('Invalid certificate')
  cached = { url, pem, until: Date.now() + 3600000 }
  return pem
}

export async function authentic(message: Record<string, string>, getCert = certificate) {
  if (!message || message.TopicArn !== topic || message.SignatureVersion !== '2' ||
      !['SubscriptionConfirmation', 'Notification'].includes(message.Type) ||
      typeof message.Signature !== 'string' || typeof message.SigningCertURL !== 'string' ||
      !/^https:\/\/sns\.ap-southeast-2\.amazonaws\.com\/SimpleNotificationService-[a-zA-Z0-9]+\.pem$/.test(message.SigningCertURL)) return false
  const confirmation = message.Type === 'SubscriptionConfirmation'
  const age = Date.now() - Date.parse(message.Timestamp)
  // SNS retries failed deliveries for an extended period. Confirmations are short-lived.
  if (!Number.isFinite(age) || age < -300000 || age > (confirmation ? 3600000 : 30 * 86400000)) return false
  const fields = ['Message', 'MessageId']
  if (confirmation) fields.push('SubscribeURL')
  else if ('Subject' in message) fields.push('Subject')
  fields.push('Timestamp')
  if (confirmation) fields.push('Token')
  fields.push('TopicArn', 'Type')
  if (fields.some(k => !message[k] || typeof message[k] !== 'string')) return false
  const content = fields.map(k => k + '\n' + message[k] + '\n').join('')
  return verify('RSA-SHA256', Buffer.from(content), await getCert(message.SigningCertURL), Buffer.from(message.Signature, 'base64'))
}

export async function confirmSubscription(token: string) {
  const result = await fetch(sns, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(6000),
    body: new URLSearchParams({ Action: 'ConfirmSubscription', Version: '2010-03-31', TopicArn: topic, Token: token }),
  })
  if (!result.ok) throw new Error('SNS subscription not confirmed')
}
