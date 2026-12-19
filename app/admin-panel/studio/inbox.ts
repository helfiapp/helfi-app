// Stress checks of the composed message, never a replacement for an inbox test.
// Transforms only apply to a sandboxed preview, never the stored design or export.
export const inboxModes = {
  normal: 'Standard',
  basic: 'Basic formatting',
  hidden: 'Images off',
} as const
export type InboxMode = keyof typeof inboxModes

export function inboxHtml(html: string, mode: InboxMode) {
  if (mode === 'basic') return html.replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, '')
  if (mode === 'hidden') {
    // Remove sources as well as disabling CSS backgrounds. Keep alt text visible.
    return html.replace(/<img\b[^>]*>/gi, tag => tag.replace(/\s+src\s*=\s*(?:"[^"]*"|'[^']*')/gi, ''))
      .replace(/<head\b[^>]*>/i, '$&<meta http-equiv="Content-Security-Policy" content="img-src \'none\'">')
  }
  return html
}

export function inboxAdvice(html: string) {
  const notes: string[] = []
  if (new TextEncoder().encode(html).length > 90000)
    notes.push('This email is long. Some inboxes may cut it short. Try fewer sections.')
  if ((html.match(/<img\b[^>]*>/gi) || []).some(tag => !/\s+alt=["']\s*[^"'\s]/i.test(tag)))
    notes.push('Some images have no description. Add one for any image that supplies important information.')
  return notes.join(' ')
}
