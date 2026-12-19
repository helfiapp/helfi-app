export const configurationSet = 'HelfiCampaigns'
export const topic = 'arn:aws:sns:ap-southeast-2:437045580994:HelfiCampaignEvents'
export const attemptTag = 'helfi-campaign-attempt'

const destinations: Record<string, string> = {
  '/': 'Helfi home', '/dashboard': 'Dashboard', '/food': 'Food diary', '/insights': 'Insights',
  '/features/nutrition-food': 'Food photos', '/features/talk-to-helfi': 'Talk to Helfi',
  '/features/ai-insights': 'Weekly reports', '/support': 'Help and feedback',
}
export function linkLabel(link: string) {
  try {
    const url = new URL(link)
    if (!['https://helfi.ai', 'https://www.helfi.ai'].includes(url.origin) ||
      url.username || url.password || url.search || (url.hash && url.hash !== '#photo-camera-logging')) return ''
    return destinations[url.pathname] || ''
  } catch { return '' }
}

// Only allow listed public destinations. Never wrap account, consent or unsubscribe links.
export function campaignHtml(html: string) {
  const safe = html.replace(/<a\b([^>]*)>/gi, (tag, attrs: string) => {
    const href = attrs.match(/\shref\s*=\s*["']([^"']+)["']/i)?.[1]
    if ((href && linkLabel(href)) || /\bses:no-track\b/i.test(attrs)) return tag
    return '<a ses:no-track' + attrs + '>'
  })
  const notice = '<p style="font:12px/18px Arial,sans-serif;color:#455e51;background:#f8fbf8;padding:12px;text-align:center;margin:0">Helfi records delivery, image loads and selected link clicks to improve these emails. <a ses:no-track href="https://helfi.ai/privacy" style="color:#21683d">Privacy</a></p>'
  return /<\/body>/i.test(safe) ? safe.replace(/<\/body>/i, notice + '</body>') : safe + notice
}

const kinds = {
  Send: 'Sent', Delivery: 'Delivered', DeliveryDelay: 'Delayed', Bounce: 'Bounced',
  Complaint: 'Complaint', Reject: 'Rejected', RenderingFailure: 'Failed',
  Open: 'Opened', Click: 'Clicked', Subscription: 'Unsubscribed',
} as const
type EventName = keyof typeof kinds
export type Detail = { kind: string; at: string; label: string }
export function readEvent(event: any) {
  const type = String(event?.eventType || '').replace(/ /g, '') as EventName
  if (!Object.prototype.hasOwnProperty.call(kinds, type)) return null
  const mail = event.mail
  const tags = mail?.tags
  const attempts = tags?.[attemptTag]
  const sets = tags?.['ses:configuration-set']
  if (!Array.isArray(attempts) || attempts.length !== 1 || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(attempts[0]) ||
    !Array.isArray(sets) || sets.length !== 1 || sets[0] !== configurationSet ||
    !Array.isArray(mail.destination) || mail.destination.length !== 1 ||
    typeof mail.destination[0] !== 'string' || !mail.messageId || typeof mail.messageId !== 'string' ||
    !/^(?:[^<>]*<)?support@helfi\.ai>?$/i.test(mail.source || '')) return null
  const payload = event[type.charAt(0).toLowerCase() + type.slice(1)] || {}
  if ((type === 'Open' || type === 'Click') && String(payload.isBotEvent).toLowerCase() === 'likely') return null
  const label = type === 'Click' ? linkLabel(payload.link) : ''
  if (type === 'Click' && !label) return null
  const prefs = payload.newTopicPreferences
  if (type === 'Subscription' && !prefs?.unsubscribeAll && !prefs?.topicSubscriptionStatus?.some((s: any) => s.subscriptionStatus === 'OPT_OUT')) return null
  const at = new Date(payload.timestamp || mail.timestamp)
  if (!Number.isFinite(at.getTime())) return null
  const stop = type === 'Complaint' || (type === 'Bounce' && payload.bounceType === 'Permanent') || type === 'Subscription'
  return { attempt: String(attempts[0]), receipt: String(mail.messageId), recipient: mail.destination[0].trim().toLowerCase() as string,
    kind: kinds[type], at, label, stop }
}

export function deliveryStatus(events: Detail[], receipt: boolean, failed: boolean) {
  return ['Complaint','Bounced','Rejected','Failed','Unsubscribed','Delivered','Delayed','Sent']
    .find(kind => events.some(e => e.kind === kind)) || (receipt ? 'Accepted' : failed ? 'Failed' : 'Unconfirmed')
}
