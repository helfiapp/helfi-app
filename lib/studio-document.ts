// Adapted from the Lease Alarm email studio. Validate both the editable document and its output.
const sanitizeHtml: (html: string, options: object) => string = require('sanitize-html')
export type CampaignEditorDocument = {
  version: 1
  renderMode?: 'legacy-flow'
  templateType?: 'newsletter' | 'promotional' | 'event' | 'follow-up'
  elements: Record<string, unknown>[]
  canvasSettings: Record<string, unknown>
  htmlContent: string
  textContent: string
}

const safeCss = /^(?!.*(?:expression|javascript|vbscript|@import|behavior|-moz-binding|[<>\\])).*$/i
const cssProperties = [
  'display',
  'max-height',
  'min-height',
  'height',
  'width',
  'min-width',
  'max-width',
  'overflow',
  'overflow-x',
  'overflow-y',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'font',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'line-height',
  'letter-spacing',
  'text-align',
  'text-decoration',
  'text-size-adjust',
  '-webkit-text-size-adjust',
  '-ms-text-size-adjust',
  'vertical-align',
  'white-space',
  'word-break',
  'overflow-wrap',
  'color',
  'background',
  'background-color',
  'background-image',
  'background-size',
  'background-position',
  'background-repeat',
  'border',
  'border-top',
  'border-bottom',
  'border-left',
  'border-right',
  'border-color',
  'border-width',
  'border-style',
  'border-radius',
  'border-collapse',
  'border-spacing',
  'table-layout',
  'box-sizing',
  'object-fit',
  'object-position',
  'opacity',
  'position',
  'left',
  'right',
  'top',
  'bottom',
  'transform',
  'mso-hide',
  'mso-line-height-rule',
]
const htmlOptions = {
  allowedTags: [
    'html',
    'head',
    'meta',
    'title',
    'body',
    'style',
    'center',
    'table',
    'thead',
    'tbody',
    'tfoot',
    'tr',
    'td',
    'th',
    'a',
    'img',
    'div',
    'span',
    'p',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'br',
    'hr',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'ul',
    'ol',
    'li',
    'blockquote',
    'font',
  ],
  allowedAttributes: {
    '*': [
      'style',
      'class',
      'role',
      'dir',
      'lang',
      'align',
      'valign',
      'width',
      'height',
      'bgcolor',
      'cellspacing',
      'cellpadding',
      'border',
      'colspan',
      'rowspan',
      'data-*',
    ],
    a: ['href', 'target', 'rel', 'title'],
    img: ['src', 'alt', 'title', 'width', 'height'],
    meta: ['charset', 'name', 'content'],
    font: ['face', 'size', 'color'],
  },
  allowedStyles: { '*': Object.fromEntries(cssProperties.map((name) => [name, [safeCss]])) },
  allowedSchemes: ['https', 'mailto', 'tel'],
  allowedSchemesByTag: { img: ['https'] },
  allowProtocolRelative: false,
  allowVulnerableTags: true,
  transformTags: {
    a: (tag: string, attrs: Record<string, string>) => ({
      tagName: tag,
      attribs: { ...attrs, rel: 'noopener noreferrer' },
    }),
  },
}
export function cleanEditorHtml(html: string) {
  // The editor's responsive CSS contains no external resources. Inline images remain explicit HTTPS assets.
  for (const match of Array.from(html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)))
    if (/url\s*\(|@import|expression|javascript|behavior|\\/i.test(match[1] || ''))
      throw new Error('Unsupported email stylesheet.')
  if (
    /(?:url\s*\(\s*["']?\s*(?!https:\/\/)[a-z]+:|expression\s*\(|javascript\s*:|vbscript\s*:|@import|behavior\s*:|-moz-binding)/i.test(
      html,
    )
  )
    throw new Error('Unsupported email content.')
  const conditional: string[] = []
  const marker = 'HELFI_MSO_CONDITIONAL_'
  if (html.includes(marker)) throw new Error('Unsupported email marker.')
  html = html.replace(/<!--[\s\S]*?-->/g, (block) => {
    if (!/^<!--(?:\[if\b|<!\[endif\])/i.test(block)) return ''
    if (/\son[a-z]+\s*=|\s(?:srcdoc|action|formaction)\s*=/i.test(block))
      throw new Error('Unsupported conditional email content.')
    if (/\s(?:href|src|background)\s*=\s*[^\s\"']/i.test(block)) throw new Error('Quote email addresses.')
    const allowed = new Set([
      ...(htmlOptions.allowedTags as string[]),
      'v:roundrect',
      'w:anchorlock',
      'xml',
      'noscript',
      'o:officedocumentsettings',
      'o:pixelsperinch',
    ])
    for (const tag of Array.from(block.matchAll(/<\/?([a-z][\w:-]*)\b[^>]*>/gi)))
      if (!allowed.has(tag[1]!.toLowerCase())) throw new Error('Unsupported conditional email tag.')
    for (const attr of Array.from(block.matchAll(/\s(?:href|src|background)\s*=\s*(["'])(.*?)\1/gi)))
      if (!/^(https:\/\/|mailto:|tel:|#|$|\{\{unsubscribeUrl\}\})/i.test(attr[2]!))
        throw new Error('Unsupported conditional email address.')
    const index = conditional.push(block) - 1
    return marker + index + '_END'
  })
  let cleaned = sanitizeHtml(html, htmlOptions)
  conditional.forEach((block, index) => {
    cleaned = cleaned.split(marker + index + '_END').join(block)
  })
  // Keep full email documents in standards mode. Never add a doctype to a rich text fragment.
  return /^\s*<!doctype html>\s*<html\b/i.test(html) && /^\s*<html\b/i.test(cleaned)
    ? '<!doctype html>' + cleaned.trimStart() : cleaned
}
export function validateEditorDocument(value: unknown): CampaignEditorDocument {
  if (!value || typeof value !== 'object' || JSON.stringify(value).length > 1_000_000)
    throw new Error('The editor design is too large or invalid.')
  const doc = value as CampaignEditorDocument
  if (
    doc.version !== 1 ||
    !Array.isArray(doc.elements) ||
    doc.elements.length < 1 ||
    doc.elements.length > 240 ||
    !doc.canvasSettings ||
    typeof doc.htmlContent !== 'string' ||
    typeof doc.textContent !== 'string'
  )
    throw new Error('Save a complete editor design.')
  const ids = new Set()
  const walk = (value: unknown, depth = 0): unknown => {
    if (depth > 20) throw new Error('The editor design is too deeply nested.')
    if (typeof value === 'number' && !Number.isFinite(value)) throw new Error('Invalid editor measurement.')
    if (Array.isArray(value)) return value.map((item) => walk(item, depth + 1))
    if (value && typeof value === 'object')
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => {
          if (['__proto__', 'constructor', 'prototype'].includes(key))
            throw new Error('Invalid editor field.')
          if (key === 'contentHtml' && typeof item === 'string') return [key, cleanEditorHtml(item)]
          if (
            [
              'url',
              'thumbnailUrl',
              'customThumbnail',
              'backgroundImageUrl',
              'mobileBackgroundImageUrl',
              'iconUrl',
            ].includes(key) &&
            item &&
            (typeof item !== 'string' || !/^(https:\/\/|mailto:|tel:|\{\{unsubscribeUrl\}\})/i.test(item))
          )
            throw new Error('Use a secure image or link address.')
          return [key, walk(item, depth + 1)]
        }),
      )
    return value
  }
  const elements = walk(doc.elements) as Record<string, unknown>[]
  for (const element of elements) {
    const style = element.style as
      | { position?: { x?: number; y?: number }; width?: number; height?: number }
      | undefined
    if (
      typeof element.id !== 'string' ||
      ids.has(element.id) ||
      !['text', 'image', 'video', 'button', 'divider', 'heading', 'background'].includes(
        String(element.type),
      ) ||
      typeof element.content !== 'string' ||
      !style?.position ||
      ![style.position.x, style.position.y, style.width, style.height].every(
        (n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= 100_000,
      )
    )
      throw new Error('Invalid or duplicate editor section.')
    if (element.type === 'image' && element.content && !/^https:\/\//i.test(element.content))
      throw new Error('Use a secure image address.')
    ids.add(element.id)
  }
  return {
    version: 1,
    renderMode: doc.renderMode === 'legacy-flow' ? 'legacy-flow' : undefined,
    templateType: ['newsletter', 'promotional', 'event', 'follow-up'].includes(doc.templateType || '')
      ? doc.templateType
      : undefined,
    elements,
    canvasSettings: walk(doc.canvasSettings) as Record<string, unknown>,
    htmlContent: cleanEditorHtml(doc.htmlContent),
    textContent: doc.textContent.slice(0, 100_000),
  }
}
