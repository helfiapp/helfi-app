'use client'

import { useEffect, useRef, useState } from 'react'
import {
  animatedDefaults, featureDefaults, featureOrder, extraSections, renderAnimated, validAnimatedField, type AnimatedEdits,
} from '../../../lib/animated-templates'

type Props = {
  id: string
  edits: AnimatedEdits
  onChange: (edits: AnimatedEdits) => void
  upload: (file: File) => Promise<{ url: string; still?: string; width?: number; height?: number }>
}

const secondary = 'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 hover:bg-green-50 disabled:cursor-default disabled:opacity-40'
const selected = 'rounded-lg border border-[#267245] bg-[#267245] px-3 py-2 text-sm font-medium text-white'
const control = 'mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 font-normal text-gray-900 focus:border-[#267245] focus:ring-1 focus:ring-[#267245]'
const fixedSections: Record<string, string> = {
  hero: 'Top banner', intro: 'Greeting', note: 'Main button', feedback: 'Feedback',
}

// Keep history and pending uploads scoped to the currently open design.
export default function Animated(props: Props) {
  return <AnimatedWorkspace key={props.id} {...props} />
}

function AnimatedWorkspace({ id, edits, onChange, upload }: Props) {
  const defaults = animatedDefaults(id)
  const order = featureOrder(id, edits)
  const visible = order.filter(key => edits[key + '.hidden'] !== 'yes')
  const unused = Object.keys(featureDefaults).filter(key => !order.includes(key))
  const slot = extraSections.find(key => !order.includes(key))
  const [active, setActive] = useState('intro')
  const [width, setWidth] = useState(960)
  const [available, setAvailable] = useState(720)
  const [still, setStill] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [history, setHistory] = useState<AnimatedEdits[]>([])
  const [future, setFuture] = useState<AnimatedEdits[]>([])
  const [linkDraft, setLinkDraft] = useState<{ key: string; value: string }>()
  const previous = useRef({ field: '', time: 0 })
  const panel = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const scroll = useRef(0)
  const current = useRef(edits)
  const mounted = useRef(false)
  const dragging = useRef('')
  const scale = Math.min(available / width, 1)
  current.current = edits

  useEffect(() => {
    mounted.current = true
    const observer = new ResizeObserver(entries => {
      if (entries[0].contentRect.width) setAvailable(entries[0].contentRect.width)
    })
    if (canvas.current) observer.observe(canvas.current)
    return () => { mounted.current = false; observer.disconnect() }
  }, [])

  const value = (key: string) => edits[key] ?? defaults[key]
  const sectionTitle = (key: string) => fixedSections[key] || value(key + '.label') || featureDefaults[key]?.label
  const focusSection = (key: string) => {
    const doc = frame.current?.contentDocument
    if (!doc) return
    doc.querySelectorAll<HTMLElement>('[data-edit]').forEach(node => {
      const chosen = node.dataset.edit === key
      node.style.outline = chosen ? '2px solid #267245' : ''
      if (chosen) node.scrollIntoView({ block: 'nearest' })
    })
  }
  const select = (key: string) => {
    setActive(key)
    setLinkDraft(undefined)
    focusSection(key)
  }

  function change(patch: AnimatedEdits, field = '') {
    const time = Date.now()
    const last = previous.current
    const before = current.current
    if (!field || last.field !== field || time - last.time > 900) {
      setHistory(items => [...items.slice(-39), before])
    }
    previous.current = { field, time }
    setFuture([])
    onChange({ ...before, ...patch })
  }

  function travel(back: boolean) {
    const stack = back ? history : future
    const next = stack[stack.length - 1]
    if (!next) return
    previous.current.field = ''
    setLinkDraft(undefined)
    if (!fixedSections[active] && !featureOrder(id, next).includes(active)) setActive('intro')
    if (back) {
      setFuture(items => [...items, edits])
      setHistory(items => items.slice(0, -1))
    } else {
      setHistory(items => [...items, edits])
      setFuture(items => items.slice(0, -1))
    }
    onChange(next)
  }

  function move(key: string, target: number) {
    if (!order.includes(key) || target < 0 || target >= order.length || order[target] === key) return
    const next = order.filter(item => item !== key)
    next.splice(target, 0, key)
    change({ order: next.join(',') })
    select(key)
  }

  async function replaceImage(key: string, file: File) {
    setBusy(key)
    setError('')
    try {
      const { url, still } = await upload(file)
      if (!validAnimatedField(key, url)) throw new Error('Please choose an image uploaded to Helfi.')
      const fallback = key === 'heroImage' ? 'heroStill' : key.replace(/\.image$/, '.still')
      const first = still || url
      if (!validAnimatedField(fallback, first)) throw new Error('Check the still image.')
      if (mounted.current) change({ [key]: url, [fallback]: first })
    } catch {
      if (mounted.current) setError('The image could not be added. Try a smaller PNG, GIF, JPEG or WebP.')
    } finally {
      if (mounted.current) setBusy('')
    }
  }

  // The preview is built only from the validated layout, with no tracking or clickable
  // destinations. Keep a local sample name, and allow images only from Helfi.
  const preview = renderAnimated(id, edits)
    .replace(/\{\{first_name\}\}/g, 'Alex')
    .replace(/ href="[^"]*"/g, '')
    .replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https://helfi.ai; style-src 'unsafe-inline'"><meta name="referrer" content="no-referrer">`)
    .replace('</head>', '<style>[data-edit]{cursor:pointer;outline-offset:-2px}[data-edit]:hover{box-shadow:inset 0 0 0 2px #267245}' +
      (still ? '.still{display:block!important;max-height:none!important}.animated{display:none!important}' : '') + '</style></head>')

  function attachPreview() {
    const doc = frame.current?.contentDocument
    if (!doc) return
    function connect(element: HTMLElement | null, key: string) {
      if (!element) return
      element.dataset.edit = key
      element.onclick = event => {
        event.preventDefault()
        select(key)
        if (panel.current) panel.current.scrollTop = 0
        if (window.matchMedia('(max-width: 1023px)').matches) panel.current?.scrollIntoView({ block: 'start' })
      }
    }
    for (const key of Object.keys(fixedSections)) connect(doc.querySelector('.' + key), key)
    doc.querySelectorAll<HTMLElement>('.row').forEach((node, index) => connect(node, visible[index]))
    doc.defaultView?.scrollTo(0, scroll.current)
    doc.onscroll = () => { scroll.current = doc.defaultView?.scrollY || 0 }
    focusSection(active)
  }

  function input(key: string, label: string, rows = 1) {
    const isLink = /link$/i.test(key)
    const staged = linkDraft?.key === key
    const handle = (next: string) => {
      if (!validAnimatedField(key, next)) {
        setLinkDraft({ key, value: next })
        return
      }
      setLinkDraft(undefined)
      change({ [key]: next }, key)
    }
    const props = {
      value: staged ? linkDraft.value : value(key),
      className: control,
      maxLength: rows > 1 ? 2400 : 240,
      'aria-invalid': staged,
    }
    return (
      <label className="block text-sm font-medium text-gray-800">
        {label}
        {rows > 1 ? <textarea {...props} rows={rows} onChange={event => handle(event.target.value)} />
          : <input {...props} type={isLink ? 'url' : 'text'} onChange={event => handle(event.target.value)} />}
        {staged && <span role="alert" className="block text-sm text-gray-700">
          {isLink ? 'Use a Helfi link such as https://helfi.ai/food. The previous link is kept until valid.'
            : 'Only {{first_name}} may be used for personalisation. The previous text is kept until valid.'}
        </span>}
      </label>
    )
  }

  function imagePicker(key: string, label: string) {
    return (
      <div className="space-y-2 rounded-lg border border-gray-200 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium">{label}</span>
          {value(key) !== defaults[key] && <button type="button" className="text-sm text-[#267245] underline"
            disabled={!!busy} onClick={() => change({ [key]: defaults[key] })}>Restore</button>}
        </div>
        <img src={value(key)} alt="" className="max-h-32 w-full rounded-md object-contain" referrerPolicy="no-referrer" />
        <input type="file" aria-label={'Replace ' + label} disabled={!!busy}
          accept="image/png,image/jpeg,image/webp,image/gif" className="block w-full min-w-0 text-xs file:mr-2 file:rounded-md file:border-0 file:bg-green-50 file:p-2 file:text-[#267245]"
          onChange={event => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) void replaceImage(key, file)
          }} />
        {busy === key && <p role="status" className="text-sm">Uploading image…</p>}
      </div>
    )
  }

  function sectionButton(key: string) {
    return <button type="button" aria-pressed={active === key} onClick={() => select(key)}
      className={(active === key ? selected : secondary) + ' min-w-0 flex-1 truncate text-left'}>{sectionTitle(key)}</button>
  }

  return (
    <div className="space-y-3 text-gray-900">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={secondary} disabled={!history.length || !!busy} onClick={() => travel(true)}>Undo</button>
        <button type="button" className={secondary} disabled={!future.length || !!busy} onClick={() => travel(false)}>Redo</button>
        <div className="flex-1" />
        {[[960, 'Desktop'], [390, 'Phone'], [320, 'Small phone']].map(([size, label]) => (
          <button type="button" key={size} aria-pressed={width === size} className={width === size ? selected : secondary}
            onClick={() => setWidth(Number(size))}>{label}</button>
        ))}
        <label className="flex items-center gap-2 text-sm">
          <input className="accent-[#267245]" type="checkbox" checked={still} onChange={event => setStill(event.target.checked)} />
          Still images
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div ref={panel} className="min-w-0 space-y-4 rounded-xl border border-gray-200 bg-white p-4 lg:max-h-[80vh] lg:overflow-y-auto">
          <div className="space-y-2">
            <h3 className="font-semibold">Sections</h3>
            <div className="flex gap-2">{sectionButton('hero')}{sectionButton('intro')}</div>
            {order.map((key, index) => {
              const hidden = !visible.includes(key)
              return (
                <div key={key} className="flex items-center gap-1" draggable
                  onDragStart={event => { dragging.current = key; event.dataTransfer.setData('text/plain', key) }}
                  onDragEnd={() => { dragging.current = '' }}
                  onDragOver={event => { if (dragging.current) event.preventDefault() }}
                  onDrop={event => { event.preventDefault(); move(dragging.current, index); dragging.current = '' }}>
                  <span className="cursor-grab text-gray-500" aria-hidden="true">⠿</span>
                  {sectionButton(key)}
                  {[-1, 1].map(delta => <button type="button" className="rounded-md px-2 py-1.5 text-lg hover:bg-green-50 disabled:opacity-30"
                    aria-label={'Move ' + sectionTitle(key) + (delta === -1 ? ' up' : ' down')} key={delta}
                    disabled={!order[index + delta]} onClick={() => move(key, index + delta)}>{delta === -1 ? '↑' : '↓'}</button>)}
                  <button type="button" className="w-10 rounded py-2 text-xs font-semibold text-[#267245] underline"
                    aria-label={(hidden ? 'Show ' : 'Hide ') + sectionTitle(key)}
                    onClick={() => change({ [key + '.hidden']: hidden ? 'no' : 'yes' })}>{hidden ? 'Show' : 'Hide'}</button>
                </div>
              )
            })}
            {unused.length > 0 && <select aria-label="Add a feature" className={control} value=""
              onChange={event => {
                const key = event.target.value
                if (!key) return
                change({ order: [...order, key].join(',') })
                select(key)
              }}>
              <option value="">+ Add a feature</option>
              {unused.map(key => <option value={key} key={key}>{sectionTitle(key)}</option>)}
            </select>}
            {slot && <button type="button" disabled={!!busy} className={secondary} onClick={() => {
              const source = order.includes(active) ? active : visible[0] || order[0]
              const patch: AnimatedEdits = {}
              for (const part of Object.keys(featureDefaults.meal)) patch[slot + '.' + part] = value(source + '.' + part)
              patch[slot + '.label'] = 'New section'
              change({ ...patch, order: [...order, slot].join(',') })
              select(slot)
            }}>+ Add a section</button>}
            <div className="flex gap-2">{sectionButton('note')}{sectionButton('feedback')}</div>
          </div>

          <div className="space-y-3 border-t pt-4" key={active}>
            <h3 className="break-words font-semibold">{sectionTitle(active)}</h3>
            {active === 'hero' ? <>
              {input('heroLink', 'Banner link')}
              {input('heroAlt', 'Image description', 2)}
              <p className="text-xs leading-5 text-gray-600">The title and logo are part of the banner image. Upload a new banner to replace them. A matching still image is added automatically.</p>
              {imagePicker('heroImage', 'Banner image')}
              {imagePicker('heroStill', 'Reduced motion banner')}
            </> : active === 'intro' ? <>
              {input('greeting', 'Greeting')}
              <p className="text-xs leading-5 text-gray-600">Use {'{{first_name}}'} for the member’s name. The preview uses Alex.</p>
              {input('intro', 'Introduction and inbox preview', 5)}
            </> : active === 'note' ? <>
              {input('button', 'Button text')}
              {input('link', 'Button link')}
              {input('note', 'Availability and credits', 4)}
            </> : active === 'feedback' ? <>
              {input('feedbackLabel', 'Label')}
              {input('question', 'Headline', 2)}
              {input('feedback', 'Message', 5)}
              {input('feedbackButton', 'Reply button text')}
              <p className="text-xs text-gray-600">Replies go to support@helfi.ai. The unsubscribe and privacy links stay in the footer.</p>
            </> : <>
              {!visible.includes(active) && <p className="text-sm font-medium">Hidden from this email</p>}
              {input(active + '.label', 'Label')}
              {input(active + '.heading', 'Headline', 2)}
              {input(active + '.description', 'Description', 4)}
              {input(active + '.button', 'Button text')}
              {input(active + '.link', 'Feature link')}
              {input(active + '.alt', 'Image description', 2)}
              <p className="text-xs leading-5 text-gray-600">A still image is added automatically. You can replace it below.</p>
              {imagePicker(active + '.image', 'Feature image')}
              {imagePicker(active + '.still', 'Reduced motion image')}
            </>}
            {error && <p className="text-sm" role="alert">{error}</p>}
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-gray-200 bg-gray-100 p-3">
          <div className="mb-3 flex flex-wrap justify-between gap-1 text-xs text-gray-700">
            <span>Select a section in the email to edit it.</span>
            <span>{width} px · {Math.round(scale * 100)}%</span>
          </div>
          <div ref={canvas} className="relative h-[72vh] min-h-[420px] overflow-hidden">
            <iframe title="Animated email preview" sandbox="allow-same-origin" ref={frame} srcDoc={preview}
              onLoad={attachPreview} referrerPolicy="no-referrer" className="absolute left-1/2 top-0 border-0 bg-white"
              style={{ width, height: (100 / scale) + '%', maxWidth: 'none', marginLeft: -width / 2, transformOrigin: 'center top', transform: 'scale(' + scale + ')' }} />
          </div>
        </div>
      </div>
    </div>
  )
}
