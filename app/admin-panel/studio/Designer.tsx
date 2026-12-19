'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { EditorMessages, EditorProvider, TemplateEditor, type EditorBridge, type EmailTemplate } from './editor'
import './editor.css'

type Props = {
  initial?: Partial<EmailTemplate>
  onClose(): void
  onSave(doc: EmailTemplate): Promise<string>
  upload: EditorBridge['uploadImage']
}

const logo = 'https://helfi.ai/brands/helfi-300.png'
function starter() {
  return [{
    id: 'helfi-logo', type: 'image', content: logo, imageAlt: 'Helfi',
    style: { position: { x: 247, y: 0 }, width: 146, height: 146 },
    mobile: { independent: true, content: logo, style: { position: { x: 123, y: 0 }, width: 114, height: 114 } },
  }]
}

const panels = { design: 'Design', template: 'Tools', properties: 'Properties' } as const
type Panel = keyof typeof panels

// A new session starts on mount. Changing the server's template list during an
// autosave must not remount the canvas or discard its selection/undo history.
export default function Designer({ initial, onClose, onSave, upload }: Props) {
  const [id, setId] = useState(initial?.id || '')
  const [panel, setPanel] = useState<Panel>(initial?.id ? 'design' : 'template')
  const [move, setMove] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [saving, setSaving] = useState(false)
  const saved = useRef(initial)
  const modal = useRef<HTMLDivElement>(null)
  const dirty = useRef(false)
  const leaving = useRef(false)
  const bridge = useMemo<EditorBridge>(() => ({
    id, setId, metadataSnapshot: '{}',
    host: {
      name: 'Helfi',
      initialName: initial?.name, initialSubject: initial?.subject, initialType: initial?.type,
      defaultMobileFollowsDesktop: true, iconOrigin: 'https://helfi.ai',
      textSizes: { body: 18, heading: 32, mobileHeading: 28, subheading: 24, button: 18 },
      imageLimits: { maxBytes: 3000000, limitLabel: '3 MB', maxSourceBytes: 25000000, sourceLimitLabel: '25 MB' },
    },
    starterElements: starter(),
    recoveredDraft: !id && initial?.elements?.length ? initial : undefined,
    onDraftChange(snapshot) { dirty.current = snapshot !== null },
    revealDesign() { setPanel('design') },
    close: onClose,
    uploadImage: upload,
    async campaignRequest() { return { ok: true, json: async () => saved.current ? [saved.current] : [] } },
    async saveTemplate(_method, payload) {
      const savedId = await onSave(payload)
      saved.current = { ...payload, id: savedId }
      return { template: { id: savedId } }
    },
    preparePreview(html) {
      return html.replace(/\{\{(?:first_name|firstName)\}\}/g, 'Alex')
        .replace(/\{\{(?:unsubscribe_url|unsubscribeUrl)\}\}/g, '#preview')
    },
  }), [id, initial, onClose, onSave, upload])

  useEffect(() => {
    const previous = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    setMounted(true)
    const warn = (event: BeforeUnloadEvent) => {
      if (!dirty.current) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => {
      window.removeEventListener('beforeunload', warn)
      document.body.style.overflow = overflow
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => { if (mounted) modal.current?.focus() }, [mounted])

  // The portable editor handles mouse-based drags. Bridge one touch at a time
  // only while Move is on, leaving ordinary scrolling and text editing intact.
  useEffect(() => {
    const canvas = modal.current
    if (!canvas || !move || panel !== 'design') return
    let pointer: number | undefined
    function dispatch(target: EventTarget, type: string, event: PointerEvent) {
      target.dispatchEvent(new MouseEvent(type, {
        bubbles: true, cancelable: true, view: window, clientX: event.clientX,
        clientY: event.clientY, button: 0, buttons: type === 'mouseup' ? 0 : 1,
      }))
    }
    function start(event: PointerEvent) {
      if (!canvas || event.pointerType !== 'touch' || !event.isPrimary || pointer !== undefined) return
      const target = event.target
      if (!(target instanceof Element) || !target.closest('[data-editor-element-id]')) return
      event.preventDefault()
      pointer = event.pointerId
      canvas.setPointerCapture(pointer)
      dispatch(target, 'mousedown', event)
    }
    function drag(event: PointerEvent) {
      if (event.pointerId !== pointer) return
      dispatch(document, 'mousemove', event)
    }
    function stop(event: PointerEvent) {
      if (event.pointerId !== pointer) return
      pointer = undefined
      dispatch(document, 'mouseup', event)
    }
    canvas.addEventListener('pointerdown', start)
    canvas.addEventListener('pointermove', drag)
    canvas.addEventListener('lostpointercapture', stop)
    canvas.addEventListener('pointerup', stop)
    canvas.addEventListener('pointercancel', stop)
    return () => {
      canvas.removeEventListener('pointerdown', start)
      canvas.removeEventListener('pointermove', drag)
      canvas.removeEventListener('lostpointercapture', stop)
      canvas.removeEventListener('pointerup', stop)
      canvas.removeEventListener('pointercancel', stop)
      if (pointer !== undefined) document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
    }
  }, [move, panel])

  async function finish() {
    if (leaving.current) return
    leaving.current = true
    setSaving(true)
    const saves: Promise<boolean>[] = []
    try {
      window.dispatchEvent(new CustomEvent('helfi-editor-before-back', {
        detail: { waitUntil: (save: Promise<boolean>) => saves.push(save) },
      }))
      if ((await Promise.all(saves)).every(Boolean)) onClose()
      else setPanel('template')
    } finally {
      leaving.current = false
      setSaving(false)
    }
  }

  if (!mounted) return null
  return createPortal(
    <div ref={modal} role="dialog" aria-modal="true" aria-label="Helfi email designer" tabIndex={-1}
      className="helfi-crm-editor" data-mobile-panel={panel} data-move={move}>
      <header className="helfi-designer-bar">
        <button type="button" disabled={saving} onClick={finish}>{saving ? 'Saving…' : '← Templates'}</button>
        <strong>Email designer</strong>
        <span>Use <code>{'{{first_name}}'}</code> to personalise a greeting.</span>
        <small>Sending off</small>
      </header>
      <nav aria-label="Editor panels" className="helfi-designer-tools">
        {(Object.keys(panels) as Panel[]).map(view => (
          <button type="button" key={view} aria-pressed={panel === view} onClick={() => setPanel(view)}>{panels[view]}</button>
        ))}
        <button type="button" className="helfi-touch-move" aria-pressed={move}
          onClick={() => { setMove(value => !value); setPanel('design') }}>Move</button>
      </nav>
      <div className="helfi-designer-space">
        <EditorProvider value={bridge}><TemplateEditor /><EditorMessages /></EditorProvider>
      </div>
    </div>, document.body,
  )
}
