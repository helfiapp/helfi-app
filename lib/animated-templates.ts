// The six approved invitations share one responsive layout. Only text, validated URLs
// and the order/visibility of feature rows are editable. The footer stays intact.
export type AnimatedEdits = Record<string, string>
export const featureDefaults: Record<string, AnimatedEdits> = {
  "meal": {
    "label": "Food Diary",
    "heading": "Start with a photo",
    "description": "Take a photo of your plate. Helfi estimates the ingredients and portions so you can adjust them before saving.",
    "button": "See how it works",
    "link": "https://helfi.ai/features/nutrition-food#photo-camera-logging",
    "image": "https://helfi.ai/helfi-campaigns/meal.gif",
    "still": "https://helfi.ai/helfi-campaigns/meal.png",
    "alt": "Helfi picks out salmon and asparagus in a meal photo."
  },
  "voice": {
    "label": "Talk to Helfi",
    "heading": "Just say it",
    "description": "Try saying “Log a 20-minute walk after lunch.” Check the details before you save it.",
    "button": "Explore voice features",
    "link": "https://helfi.ai/features/talk-to-helfi",
    "image": "https://helfi.ai/helfi-campaigns/voice.gif",
    "still": "https://helfi.ai/helfi-campaigns/voice.png",
    "alt": "A microphone and a moving sound wave show a spoken request to log a walk."
  },
  "report": {
    "label": "Weekly report",
    "heading": "See your week at a glance",
    "description": "Which days did you eat the most protein? Compare your daily estimates with your weekly average in Insights.",
    "button": "Explore weekly reports",
    "link": "https://helfi.ai/features/ai-insights",
    "image": "https://helfi.ai/helfi-campaigns/report.gif",
    "still": "https://helfi.ai/helfi-campaigns/report.png",
    "alt": "Example chart comparing estimated protein across seven days."
  }
}

const variants: { id: string; name: string; subject: string; order: string[]; fields: AnimatedEdits }[] = [
  {
    "id": "returning",
    "name": "Returning members",
    "subject": "See what’s new in Helfi",
    "order": [
      "meal",
      "voice",
      "report"
    ],
    "fields": {
      "intro": "Since you joined, we’ve made it easier to log a meal, record a walk and see how your week went. Here are three things you can try.",
      "button": "Open Helfi",
      "link": "https://helfi.ai/dashboard",
      "note": "Voice requires a supported device and a subscription or purchased credits. Some features use credits.",
      "question": "What would bring you back?",
      "feedback": "Was anything confusing or missing when you tried Helfi? Just hit reply. We’d love to hear what we could do better.",
      "heroAlt": "See what’s new in Helfi. A family prepares a fresh salad.",
      "heroImage": "https://helfi.ai/helfi-campaigns/family.png",
      "heroStill": "https://helfi.ai/helfi-campaigns/family.jpg"
    }
  },
  {
    "id": "starting",
    "name": "First week · Getting started",
    "subject": "One small thing to try in Helfi",
    "order": [
      "meal"
    ],
    "fields": {
      "intro": "A week can fly by. If you’re wondering where to start, try adding just one meal. You can always come back to the rest later.",
      "button": "Open Food Diary",
      "link": "https://helfi.ai/food",
      "note": "Some features use credits.",
      "question": "How can we help you get started?",
      "feedback": "If you weren’t sure where to begin, hit reply and tell us what you hoped Helfi could help you do.",
      "heroAlt": "Your first week with Helfi. A family prepares a fresh salad.",
      "heroImage": "https://helfi.ai/helfi-campaigns/firstweek.png",
      "heroStill": "https://helfi.ai/helfi-campaigns/firstweek.jpg"
    }
  },
  {
    "id": "setup",
    "name": "First week · Partway through setup",
    "subject": "How’s your first week with Helfi going?",
    "order": [
      "meal"
    ],
    "fields": {
      "intro": "You can pick up where you left off. Open your dashboard and choose Health Setup to continue. Here’s one way to use Helfi when you’re ready.",
      "button": "Continue setup",
      "link": "https://helfi.ai/dashboard",
      "note": "Some features use credits.",
      "question": "Did anything get in the way?",
      "feedback": "Was there a question that was hard to answer, or a step you wanted to skip? Hit reply and let us know.",
      "heroAlt": "Your first week with Helfi. A family prepares a fresh salad.",
      "heroImage": "https://helfi.ai/helfi-campaigns/firstweek.png",
      "heroStill": "https://helfi.ai/helfi-campaigns/firstweek.jpg"
    }
  },
  {
    "id": "once",
    "name": "First week · Tried it once",
    "subject": "How did your first try go?",
    "order": [
      "voice",
      "meal"
    ],
    "fields": {
      "intro": "We’re glad you gave Helfi a try. Here are two ways to make your next entry a little quicker, even on a busy day.",
      "button": "Open Helfi",
      "link": "https://helfi.ai/dashboard",
      "note": "Voice requires a supported device and a subscription or purchased credits. Some features use credits.",
      "question": "What would make Helfi worth another try?",
      "feedback": "Hit reply and tell us what worked, what didn’t or what you were hoping to find. Even one sentence helps.",
      "heroAlt": "Your first week with Helfi. A family prepares a fresh salad.",
      "heroImage": "https://helfi.ai/helfi-campaigns/firstweek.png",
      "heroStill": "https://helfi.ai/helfi-campaigns/firstweek.jpg"
    }
  },
  {
    "id": "regular",
    "name": "First week · Regular use",
    "subject": "What stood out in your first week?",
    "order": [
      "report",
      "voice"
    ],
    "fields": {
      "intro": "Thanks for making Helfi part of your week. If you’ve been keeping a diary, your weekly report is a good place to look back at the patterns in your entries.",
      "button": "Open Helfi",
      "link": "https://helfi.ai/dashboard",
      "note": "Voice requires a supported device and a subscription or purchased credits. Some features use credits.",
      "question": "What would you keep or change?",
      "feedback": "Which part of Helfi has been most useful? Hit reply and tell us one thing you’d like us to improve.",
      "heroAlt": "Your first week with Helfi. A family prepares a fresh salad.",
      "heroImage": "https://helfi.ai/helfi-campaigns/firstweek.png",
      "heroStill": "https://helfi.ai/helfi-campaigns/firstweek.jpg"
    }
  },
  {
    "id": "paying",
    "name": "First week · Paying member",
    "subject": "Thanks for supporting Helfi",
    "order": [
      "meal",
      "report"
    ],
    "fields": {
      "intro": "Thank you for supporting Helfi in your first week. We’d like to make sure you’re getting something useful out of it. Here are two features worth exploring.",
      "button": "Open Helfi",
      "link": "https://helfi.ai/dashboard",
      "note": "Some features use credits.",
      "question": "How has Helfi worked for you?",
      "feedback": "Is there a feature you’d like help with, or something you expected to work differently? Hit reply and let us know.",
      "heroAlt": "Your first week with Helfi. A family prepares a fresh salad.",
      "heroImage": "https://helfi.ai/helfi-campaigns/firstweek.png",
      "heroStill": "https://helfi.ai/helfi-campaigns/firstweek.jpg"
    }
  }
]

function findVariant(id: string) {
  const variant = variants.find(item => item.id === id)
  if (!variant) throw new Error('Choose an existing Helfi design.')
  return variant
}

// Extra slots are named explicitly so an arbitrary key can never become a template field.
export const extraSections = ['extra1', 'extra2', 'extra3', 'extra4', 'extra5']
export function animatedDefaults(id: string) {
  const { fields } = findVariant(id)
  const base: AnimatedEdits = {
    ...fields, greeting: 'Hi {{first_name}},', heroLink: 'https://helfi.ai/dashboard',
    feedbackLabel: 'WE’D LOVE YOUR FEEDBACK', feedbackButton: 'Share feedback',
  }
  for (const [key, defaults] of Object.entries(featureDefaults)) {
    for (const [part, text] of Object.entries(defaults)) base[key + '.' + part] = text
  }
  for (const key of extraSections) {
    for (const [part, text] of Object.entries(featureDefaults.meal)) base[key + '.' + part] = text
  }
  return base
}

export function featureOrder(id: string, edits: AnimatedEdits) {
  if (edits.order === undefined) return findVariant(id).order.slice()
  const keys = typeof edits.order === 'string' ? edits.order.split(',') : []
  if (!keys.length || keys.length > 3 + extraSections.length || new Set(keys).size !== keys.length ||
      keys.some(key => !extraSections.includes(key) && !Object.prototype.hasOwnProperty.call(featureDefaults, key))) {
    throw new Error('Invalid feature order.')
  }
  return keys
}

export function validAnimatedField(key: string, value: string) {
  if (typeof value !== 'string' || value.length > 2400 || /[\0-\x08\x0B-\x1F]/.test(value)) return false
  if (/(?:image|still)$/i.test(key)) {
    return /^https:\/\/helfi\.ai\/(?:helfi-campaigns\/(?:(?:family|firstweek)\.(?:png|jpg)|(?:meal|voice|report)\.(?:png|gif))|api\/campaign-image\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/i.test(value)
  }
  if (/link$/i.test(key)) {
    return /^https:\/\/(?:www\.)?helfi\.ai(?:\/(?!api(?:\/|$)|admin-panel(?:\/|$))[\w/#-]*)?$/.test(value)
  }
  return !/[{}]/.test(value.replace(/\{\{first_name\}\}/g, ''))
}

const escapeValue = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

export function renderAnimated(id: string, edits: AnimatedEdits = {}) {
  const variant = findVariant(id)
  const original = animatedDefaults(id)
  // Also validate hidden rows. Their images can be shown in the editor.
  for (const [key, value] of Object.entries(edits)) {
    if (key === 'order') continue
    if (/^(meal|voice|report|extra[1-5])[.]hidden$/.test(key) && (value === 'yes' || value === 'no')) continue
    if (!Object.prototype.hasOwnProperty.call(original, key) || !validAnimatedField(key, value)) {
      throw new Error('Invalid animated email field.')
    }
  }
  const field = (key: string) => escapeValue(edits[key] ?? original[key])
  const rows = featureOrder(id, edits).filter(key => edits[key + '.hidden'] !== 'yes').map((key, index) => {
    const f = (part: string) => field(key + '.' + part)
    return `<tr><td class="pad row" style="padding:0 38px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;table-layout:fixed;border-top:1px solid #d9e9df" dir="${index % 2 ? 'rtl' : 'ltr'}"><tr>
<td valign="middle" class="feature rowimage" dir="ltr" width="46%" style="padding:32px 0"><a href="${f('link')}" style="text-decoration:none"><img class="animated pic" width="360" style="width:100%;height:auto;border:0;max-width:360px;color:#143d24;font-size:16px;line-height:22px;border-radius:19px;" src="${f('image')}" alt="${f('alt')}"><!--[if !mso]><!--><img class="still pic" width="360" style="width:100%;height:auto;border:0;max-width:360px;color:#143d24;font-size:16px;line-height:22px;border-radius:19px;display:none;max-height:0;overflow:hidden;mso-hide:all" src="${f('still')}" alt="${f('alt')}"><!--<![endif]--></a></td>
<td valign="middle" align="left" class="feature words" width="54%" dir="ltr" style="overflow-wrap:anywhere;word-break:break-word;padding:27px 0; padding-${index % 2 ? 'right' : 'left'}:36px">
<p style="margin:0 0 9px;font-size:12px;line-height:16px;color:#267245;letter-spacing:1.65px;font-weight:bold;text-transform:uppercase">${f('label')}</p>
<h2 class="headline" style="margin:0 0 10px;font:bold 29px/33px Arial,Helvetica,sans-serif;letter-spacing:-.85px;color:#143d24">${f('heading')}</h2>
<p style="margin:0;font-size:17px;line-height:25px;color:#344f40">${f('description')}</p>
<a href="${f('link')}" style="display:inline-block;font-size:16px;line-height:24px;font-weight:bold;text-decoration:underline;text-underline-offset:3px;padding:14px 0 3px;color:#21683d">${f('button')}&nbsp; →</a>
</td></tr></table></td></tr>`
  })
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="x-apple-disable-message-reformatting"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${variant.subject}</title><style>html,body{width:100%;margin:0!important;padding:0!important;background:#ffffff;color:#173f2c}body,td,p,a{font-family:Arial,Helvetica,sans-serif}table{border-spacing:0;mso-table-lspace:0;mso-table-rspace:0}img{display:block;border:0;height:auto}a{color:#21683d}a:hover{text-decoration:underline!important}a:focus-visible,button:focus-visible,select:focus-visible{outline:3px solid #00a561;outline-offset:3px}
@media(prefers-reduced-motion:reduce){.still{display:block!important;max-height:none!important}.animated{display:none!important}}
@media only screen and (max-width:620px){.frame{padding:0!important}.pad{padding-left:23px!important;padding-right:23px!important}.feature{display:block!important;direction:ltr!important;width:100%!important;padding:0!important}.pic{width:100%!important;max-width:380px!important;margin:auto!important}.words{padding-top:21px!important}.row{padding-top:26px!important;padding-bottom:24px!important}.intro{padding-top:26px!important;padding-bottom:24px!important}.closing{font-size:29px!important;line-height:33px!important}.note{padding-bottom:28px!important}.headline{font-size:25px!important;line-height:29px!important}}</style></head><body style="margin:0;padding:0;width:100%;background:#fff;color:#173f2c;font-family:Arial,Helvetica,sans-serif;overflow-wrap:anywhere"><div style="display:none;max-height:0;overflow:hidden;mso-hide:all" aria-hidden="true">${field('intro')}</div>
<table role="presentation" class="hero" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b4934" style="width:100%;border:0;border-collapse:collapse;margin:0;background:#0b4934;table-layout:fixed"><tr><td align="center" style="padding:0">
<h1 style="line-height:0;font-size:0;margin:0;padding:0"><a href="${field('heroLink')}" style="display:block;line-height:0;text-decoration:none">
<img class="animated" src="${field('heroImage')}" width="100%" alt="${field('heroAlt')}" style="display:block;width:100%;max-width:100%;height:auto;margin:0;border:0;color:white;font:bold 24px/32px Arial,Helvetica,sans-serif">
<!--[if !mso]><!--><img class="still" src="${field('heroStill')}" width="100%" alt="${field('heroAlt')}" style="display:none;width:100%;max-width:100%;height:auto;max-height:0;margin:0;border:0;overflow:hidden;mso-hide:all;color:#fff;font:bold 24px/32px Arial,Helvetica,sans-serif"><!--<![endif]-->
</a></h1></td></tr></table>
<table role="presentation" class="bodywrap" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;border:0;border-collapse:collapse;margin:0;background:#ffffff;table-layout:fixed"><tr><td align="center" style="padding:0"><!--[if mso]><table role="presentation" width="860" cellpadding="0" cellspacing="0" align="center"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" align="center" bgcolor="#ffffff" style="width:100%;max-width:860px;margin:0 auto;text-align:left;background:#ffffff">
<tr><td class="pad intro" style="padding:32px 38px 29px">
<p style="margin:0 0 9px;font-size:21px;line-height:28px;font-weight:700;color:#143d24">${field('greeting')}</p>
<p style="font-size:18px;line-height:27px;margin:0;color:#284c39">${field('intro')}</p>
</td></tr>
${rows.join('')}
<tr><td class="pad note" style="padding:0 38px 32px;text-align:center">
<div style="border-top:1px solid #d9e9df;padding:24px 0 14px"><a href="${field('link')}" style="display:inline-block;color:white;background:#206c40;font:bold 17px/23px Arial,Helvetica,sans-serif;border-radius:30px;text-decoration:none;border:solid #206c40;border-width:14px 28px">${field('button')}&nbsp; →</a></div>
<p style="font-size:14px;line-height:20px;color:#506957;margin:0 auto;max-width:470px">${field('note')}</p>
</td></tr>
</table><!--[if mso]></td></tr></table><![endif]--></td></tr></table>
<table role="presentation" class="feedback" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#103e2b" style="width:100%;border:0;border-collapse:collapse;margin:0;background:#103e2b;table-layout:fixed"><tr><td align="center" style="padding:0"><!--[if mso]><table role="presentation" width="860" cellpadding="0" cellspacing="0" align="center"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" align="center" bgcolor="#103e2b" style="width:100%;max-width:860px;margin:0 auto;text-align:left;background:#103e2b">
<tr><td class="pad" bgcolor="#103e2b" style="padding:39px 38px 38px;background:#103e2b;color:white">
<p style="margin:0 0 15px;font-size:12px;line-height:16px;letter-spacing:1.65px;color:#b8ffbd;font-weight:bold">${field('feedbackLabel')}</p>
<h2 class="closing" style="font:bold 34px/39px Arial,Helvetica,sans-serif;letter-spacing:-1px;margin:0 0 14px;color:white">${field('question')}</h2>
<p style="margin:0 0 21px;font-size:17px;line-height:26px;color:#f1fff5">${field('feedback')}</p>
<p style="margin:0 0 23px;font-size:16px;line-height:23px;color:#dcf9e4"><strong style="color:#fff">The Helfi Team</strong></p>
<a href="mailto:support@helfi.ai?subject=My%20Helfi%20feedback" style="display:inline-block;background:#b8ffbd;border:solid #b8ffbd;border-width:13px 24px;border-radius:30px;text-decoration:none;color:#113f25;font-size:17px;line-height:23px;font-weight:bold">${field('feedbackButton')}&nbsp; ↗</a>
</td></tr>
</table><!--[if mso]></td></tr></table><![endif]--></td></tr></table>
<table role="presentation" class="footwrap" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f8fbf8" style="width:100%;border:0;border-collapse:collapse;margin:0;background:#f8fbf8;table-layout:fixed"><tr><td align="center" style="padding:0"><!--[if mso]><table role="presentation" width="860" cellpadding="0" cellspacing="0" align="center"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" align="center" bgcolor="#f8fbf8" style="width:100%;max-width:860px;margin:0 auto;text-align:left;background:#f8fbf8">
<tr><td class="pad" style="padding:26px 36px;background:#f8fbf8;text-align:center;color:#506958;font-size:13px;line-height:21px">
<a href="https://helfi.ai" style="color:#225d37">helfi.ai</a> &nbsp;·&nbsp; <a href="mailto:support@helfi.ai" style="color:#225d37">support@helfi.ai</a>
<p style="margin:10px 0">${variant.id === 'returning' ? 'You’re receiving this email because you subscribed to Helfi updates.' : 'You’re receiving this email because you created a Helfi account.'}</p>
<a style="color:#225d37" href="{{unsubscribe_url}}">Unsubscribe</a> &nbsp;·&nbsp; <a style="color:#225d37" href="https://helfi.ai/privacy">Privacy Policy</a>
<p style="margin:9px 0 0">© 2026 Helfi. All rights reserved.</p></td></tr>
</table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>`
}

export const designs = variants.map(({ id, name, subject }) => ({ id, name, subject, html: renderAnimated(id) }))
