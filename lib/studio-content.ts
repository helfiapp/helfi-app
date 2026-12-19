import { designs, renderAnimated } from './animated-templates'
import { getEmailFooter, getUnsubscribeUrl } from './email-footer'
import { campaignHtml } from './campaign-events'
import { validateEditorDocument } from './studio-document'
import { z } from 'zod'

export const variants = ['starting', 'setup', 'once', 'regular', 'paying'] as const
export const title = z
  .string()
  .trim()
  .min(1)
  .max(150)
  .regex(/^[^\r\n]+$/)
export const selection = z
  .object({
    group: z.enum(['all', 'waitlist', 'custom', 'week', ...variants]),
    query: z.string().trim().max(120).optional(),
    emails: z.array(z.string().trim().email().max(254)).max(5000).optional(),
  })
  .refine((a) => a.group !== 'custom' || !!a.emails?.length)
export const plan = z
  .object({
    name: title,
    template: z.string().min(1).max(60),
    audience: selection,
    start: z.string().datetime().nullable(),
    mode: z.enum(['off', 'automatic', 'manual']),
    days: z.array(z.number().int().min(1).max(90)).max(2),
  })
  .refine((p) =>
    p.mode === 'off' ? !p.days.length : p.days.length === 1 || (p.days.length === 2 && p.days[1] > p.days[0]),
  )

export type Design = {
  name: string
  subject: string
  base?: string
  edits?: Record<string, string>
  doc?: any
}
export const originals: Record<string, Design> = Object.fromEntries(
  designs.map((d) => [d.id, { name: d.name, subject: d.subject, base: d.id, edits: {} }]),
)
export class ReviewError extends Error {
  constructor(text: string) {
    super(text)
    Object.setPrototypeOf(this, ReviewError.prototype)
  }
}
export function validateDesign(input: unknown): Design {
  const item = z
    .object({
      name: title,
      subject: title,
      base: z.string().optional(),
      edits: z.record(z.string().max(4000)).optional(),
      doc: z.any().optional(),
    })
    .parse(input)
  if (item.base && Object.prototype.hasOwnProperty.call(originals, item.base)) {
    const { name, subject, base, edits = {} } = item
    renderAnimated(base, edits)
    return { name, subject, base, edits }
  }
  try {
    const doc = validateEditorDocument({ ...item.doc, version: 1, templateType: item.doc?.type })
    if (!doc.htmlContent.trim()) throw new Error()
    return {
      name: item.name,
      subject: item.subject,
      doc: { ...doc, type: doc.templateType, name: item.name, subject: item.subject },
    }
  } catch {
    throw new ReviewError('Check the design has content, working links and secure image addresses.')
  }
}
function escape(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
export function compose(d: Design, firstName = 'Alex', email = 'preview@example.invalid', preview = true) {
  const name =
    firstName
      .trim()
      .replace(/[\r\n]+/g, ' ')
      .slice(0, 70) || 'there'
  const token = /\{\{(?:first_name|firstName|name)\}\}|\{name\}/g
  const subject = d.subject.replace(token, () => name)
  const url = getUnsubscribeUrl(email)
  let html: string = d.base ? renderAnimated(d.base, d.edits || {}) : d.doc.htmlContent
  if (!d.base) {
    const footer = getEmailFooter({ recipientEmail: email, emailType: 'marketing' })
    html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, () => footer + '</body>') : html + footer
  }
  html = html
    .replace(/\{\{(?:unsubscribe_url|unsubscribeUrl)\}\}/g, () => url)
    .replace(token, () => escape(name))
  if (!html.includes(url) || /\{\{[^}]+\}\}/.test(html + subject))
    throw new ReviewError('Check for missing personalisation fields or an unsubscribe link.')
  // The inbox preview and the sent document use the current personalised subject.
  html = html.replace(/<title>[^<]*<\/title>/i, () => '<title>' + escape(subject) + '</title>')
  const text =
    (
      d.doc?.textContent ||
      html
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<a\b[^>]*href="(https:[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '$2 ($1)')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
    ).replace(token, () => name) +
    '\n\nReply to support@helfi.ai\nUnsubscribe ' +
    url
  return { subject, html: preview ? campaignHtml(html) : html, text }
}
