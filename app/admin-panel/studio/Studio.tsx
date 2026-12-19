'use client'

import dynamic from 'next/dynamic'
import { useState, useEffect, useRef, type ReactNode } from 'react'
import Animated from './Animated'
import { inboxHtml, inboxModes, inboxAdvice, type InboxMode } from './inbox'
import type { Item } from '@/lib/studio'
import type { Design } from '@/lib/studio-content'

const Designer = dynamic(() => import('./Designer'), {
  ssr: false,
  loading: () => <p role="status">Opening the designer…</p>,
})
const labels: Record<string, string> = {
  all: 'Verified members',
  waitlist: 'Waitlist',
  starting: 'Getting started',
  setup: 'Partway through setup',
  once: 'Tried it once',
  regular: 'Regular use',
  paying: 'Paying members',
  custom: 'Custom list',
}
const rules: Record<string, string> = {
  paying: 'Verified paid credits or a qualifying subscription',
  regular: 'Logged activity on at least two days',
  once: 'Logged activity on one day',
  setup: 'Started setup with no logged activity',
  starting: 'No activity and none of the above',
}
const tabs = ['Templates', 'Campaigns', 'Audiences', 'First week', 'Reports', 'Archive'] as const
type Tab = (typeof tabs)[number]
type Index = { originals: Record<string, Design>; items: Item[]; enabled: boolean; reports: any[] }
const btn =
  'rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold bg-white text-gray-800 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed'
const green =
  'rounded-lg px-4 py-2 text-sm font-semibold bg-[#267245] text-white hover:bg-green-900 disabled:opacity-50 disabled:cursor-not-allowed'
const panel = 'rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 space-y-4'
const field =
  'mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 focus:border-green-700 focus:ring-green-700'
const muted = 'text-sm leading-6 text-gray-600'
const row = 'flex flex-wrap items-center gap-2'
const date = (s: string) => new Date(s).toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' })
const local = (s: string) =>
  s ? new Date(Date.parse(s) - new Date(s).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''
function Field({ title, children }: { title: string; children: ReactNode }) {
  return (
    <label className="block min-w-0 text-sm font-semibold">
      {title}
      {children}
    </label>
  )
}
function Status({ text }: { text: string }) {
  return (
    <span className="inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-[#21683d]">
      {text}
    </span>
  )
}
function Results({ result }: { result: any }) {
  return (
    <div className="rounded-xl bg-green-50 p-4 text-sm">
      <strong>
        {result.count} eligible {result.count === 1 ? 'recipient' : 'recipients'}
      </strong>
      <p className="my-2 text-gray-700">
        Unsubscribed, suppressed and known test addresses are excluded. Check that you have permission to
        email the selected contacts.
      </p>
      {!!result.count && (
        <details>
          <summary className="cursor-pointer font-semibold">
            View addresses{result.count > 100 ? ' (first 100)' : ''}
          </summary>
          <ul className="mt-2 max-h-48 overflow-auto break-all">
            {result.recipients.map((e: string) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
function AudienceForm({
  value,
  set,
  segments,
  check,
}: {
  value: any
  set: (a: any) => void
  segments: Item[]
  check: (a: any) => Promise<any>
}) {
  const [result, show] = useState<any>()
  const [text, change] = useState((value.emails || []).join('\n'))
  function edit(v: any) {
    show(undefined)
    set(v)
  }
  function parse(s: string) {
    change(s)
    const addresses = Array.from(
      new Set(
        s
          .split(/[\s,;]+/)
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
      ),
    )
    edit({ ...value, emails: addresses })
  }
  return (
    <div className="space-y-3">
      {!!segments.length && (
        <Field title="Use a saved audience">
          <select
            className={field}
            value=""
            onChange={(e) => {
              const s = segments.find((s) => s.id === e.target.value)
              if (s) {
                edit(s.data.audience)
                change((s.data.audience.emails || []).join('\n'))
              }
            }}
          >
            <option value="">Choose an audience to copy</option>
            {segments.map((s) => (
              <option key={s.id} value={s.id}>
                {s.data.name}
              </option>
            ))}
          </select>
        </Field>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field title="Who should receive it?">
          <select
            className={field}
            value={value.group}
            onChange={(e) => {
              change('')
              edit({ group: e.target.value })
            }}
          >
            {Object.entries(labels).map(([id, l]) => (
              <option key={id} value={id}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field title="Filter by name or email">
          <input
            className={field}
            placeholder="Optional"
            value={value.query || ''}
            onChange={(e) => edit({ ...value, query: e.target.value })}
          />
        </Field>
      </div>
      {value.group === 'custom' && (
        <>
          <Field title="Addresses from your existing contacts">
            <textarea
              className={field}
              rows={5}
              value={text}
              placeholder="One address per line, or separate with commas"
              onChange={(e) => parse(e.target.value)}
            />
          </Field>
          <Field title="Import a list of email addresses">
            <input
              type="file"
              accept=".csv,.txt"
              className={field}
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (file) {
                  if (file.size > 500000) return window.alert('Choose a file under 500 KB.')
                  const s = await file.text()
                  parse((s.match(/[^\s,;"<>@]+@[^\s,;"<>@]+/g) || []).join('\n'))
                }
              }}
            />
          </Field>
        </>
      )}
      <button className={btn} onClick={async () => show(await check(value))}>
        Check recipients
      </button>
      {result && <Results result={result} />}
    </div>
  )
}

export default function Studio({ token, onTracking }: { token: string; onTracking: () => void }) {
  const [tab, setTab] = useState<Tab>('Templates')
  const [index, setIndex] = useState<Index>()
  const [error, setError] = useState(''),
    [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [form, edit] = useState<any>()
  const [preview, show] = useState<any>()
  const [review, confirmList] = useState<any>()
  const [history, inspect] = useState<any>()
  const [mobile, phone] = useState(false)
  const [mode, display] = useState<InboxMode>('normal')
  const [find, search] = useState('')
  const current = useRef<{ id?: string; revision?: number }>({})
  const pending = useRef(false)
  const root = useRef<HTMLElement>(null)
  const top = () => root.current?.scrollIntoView({ block: 'start' })
  const request = async (body?: any, makeStill = false) => {
    const file = body instanceof File
    const response = await fetch('/api/admin/campaign-studio', {
      method: body ? 'POST' : 'GET',
      cache: 'no-store',
      headers: {
        Authorization: 'Bearer ' + token,
        ...(file && makeStill ? { 'X-Helfi-Still': 'yes' } : {}),
        ...(body ? { 'Content-Type': file ? body.type : 'application/json' } : {}),
      },
      body: body ? (file ? body : JSON.stringify(body)) : undefined,
    })
    const result = await response
      .json()
      .catch(() => ({ error: 'Could not open the studio. Please refresh.' }))
    if (!response.ok || result.error) throw new Error(result.error || 'Could not complete that action.')
    return result
  }
  const refresh = async () => setIndex(await request())
  useEffect(() => {
    let active = true
    request()
      .then((r) => {
        if (active) setIndex(r)
      })
      .catch((e) => {
        if (active) setError(e.message)
      })
    return () => {
      active = false
    }
  }, [token])
  async function run(fn: () => Promise<any>) {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setError('')
    setNotice('')
    try {
      return await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please try again.')
      top()
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  function reset(page: Tab) {
    edit(undefined)
    show(undefined)
    confirmList(undefined)
    inspect(undefined)
    search('')
    setError('')
    setNotice('')
    setTab(page)
    top()
  }
  function open(kind: string, data: any, item?: Item) {
    current.current = item ? { id: item.id, revision: item.revision } : {}
    edit({ kind, data })
    setNotice('')
    setError('')
    top()
  }
  function change(patch: any) {
    edit({ ...form, data: { ...form.data, ...patch } })
  }
  const identity = (i: Item) => ({ id: i.id, revision: i.revision })
  const previewDoc = (doc: any) => request({
    action: 'previewDraft',
    data: { name: doc.name?.trim() || 'New design', subject: doc.subject?.trim() || 'No subject', doc },
  })
  async function saveDoc(doc: any) {
    const data = { name: doc.name, subject: doc.subject, doc }
    const saved = await request({ action: 'save', kind: 'template', ...current.current, data })
    current.current = saved
    return saved.id
  }
  function action(i: Item, what: string, extra: any = {}) {
    return run(async () => {
      await request({ action: what, ...identity(i), ...extra })
      confirmList(undefined)
      inspect(undefined)
      await refresh()
      setNotice(what === 'approve' ? 'Approved. Delivery still needs separate activation.' : 'Changes saved.')
    })
  }
  function save() {
    return run(async () => {
      await request({ action: 'save', ...current.current, ...form })
      await refresh()
      reset(tab)
      setNotice('Draft saved.')
    })
  }
  function sample(source: any, name = 'Alex') {
    return run(async () => {
      const content = await request({ ...source, sample: name })
      if (!preview) display('normal')
      show({ source, name, ...content })
      top()
    })
  }
  const previewTemplate = (id: string) => sample({ action: 'preview', id })
  const check = (data: any) => run(() => request({ action: 'audience', data }))
  const pick = (id: string, item?: Item, copy = false) =>
    run(async () => {
      const { design: d } = await request({ action: 'load', id })
      if (copy) d.name = 'Copy of ' + d.name
      if (d.doc) d.doc = { ...d.doc, name: d.name, id: copy ? undefined : id }
      open('template', d, copy ? undefined : item)
    })
  const create = (template = 'returning', a = { group: 'all' }) => {
    reset('Campaigns')
    open('campaign', { name: '', template, audience: a, start: null, mode: 'off', days: [] })
  }
  const upload = (file: File) => request(file)
  const data = form?.data
  const active = index?.items.filter((i) => i.state !== 'Archived') || []
  const segments = active.filter((i) => i.kind === 'segment')
  const saved = active.filter((i) => i.kind === 'template')
  const campaigns = active.filter((i) => i.kind === 'campaign')
  const week = active.find((i) => i.kind === 'automation')
  const library = [
    ...Object.entries(index?.originals || {}).map(([id, d]) => ({
      id,
      d,
      item: undefined as Item | undefined,
    })),
    ...saved.map((item) => ({ id: item.id, d: item.data as Design, item })),
  ]
  function options() {
    return library.map((t) => (
      <option key={t.id} value={t.id}>
        {t.d.name}
      </option>
    ))
  }
  const title = (id: string) => library.find((t) => t.id === id)?.d.name || 'Archived template'
  function controls(i: Item) {
    const held = !index?.enabled
    const button = (key: string, label: string, disabled = false) => (
      <button
        className={btn}
        disabled={busy || disabled}
        onClick={() => {
          if (window.confirm(label + ' “' + i.data.name + '”?')) action(i, key)
        }}
      >
        {label}
      </button>
    )
    return (
      <div className={row}>
        {i.state === 'Draft' && (
          <>
            <button className={btn} onClick={() => open(i.kind, i.data, i)}>
              Edit
            </button>
            {['automation', 'campaign'].includes(i.kind) && (
              <button
                className={green}
                onClick={() =>
                  run(async () => {
                    const result = await request({ action: 'review', ...identity(i) })
                    confirmList({ i, ...result })
                    top()
                  })
                }
              >
                Review
              </button>
            )}
            {i.kind !== 'automation' && button('archive', 'Archive')}
          </>
        )}
        {i.state === 'Approved' && (
          <>
            {button('revise', 'Return to draft')}
            {button(
              'activate',
              i.kind === 'automation'
                ? 'Activate follow-ups'
                : i.data.start
                  ? 'Activate schedule'
                  : 'Start sending',
              held,
            )}
          </>
        )}
        {i.state === 'Active' && (
          <>
            {button('pause', 'Pause')}
            {i.data.mode === 'manual' &&
              (i.data.round || 0) < i.data.days.length &&
              button('resend', 'Release next reminder', held)}
          </>
        )}
        {i.state === 'Paused' && (
          <>
            {button('resume', 'Resume', held)}
            {button('end', 'Stop remaining sends')}
          </>
        )}
        {i.state === 'Complete' && button('archive', 'Archive')}
        {i.state === 'Archived' && button('restore', 'Restore')}
        {i.kind === 'campaign' && (
          <>
            <button
              className={btn}
              onClick={() => sample({ action: 'sample', id: i.id, revision: i.revision })}
            >
              Preview
            </button>
            <button
              className={btn}
              onClick={() => {
                const { template, audience, mode, days, name } = i.data
                open('campaign', { template, audience, mode, days, name: 'Copy of ' + name, start: null })
              }}
            >
              Duplicate
            </button>
          </>
        )}
      </div>
    )
  }
  const issues = (
    <>
      {error && (
        <p role="alert" className="rounded-xl border border-gray-400 bg-white p-3 font-medium">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-xl bg-green-50 p-3">
          {notice}
        </p>
      )}
    </>
  )
  if (!index)
    return (
      <div>
        {issues}
        {error ? (
          <button className={btn} onClick={() => run(refresh)}>
            Try again
          </button>
        ) : (
          <p>Opening campaigns…</p>
        )}
      </div>
    )
  return (
    <section ref={root} className="space-y-5 text-gray-900" aria-busy={busy}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Email campaigns</h2>
          <p className={muted}>The Helfi Team · Replies go to support@helfi.ai</p>
        </div>
        <Status text={index.enabled ? 'Sending enabled' : 'Sending off · Drafts and previews only'} />
      </div>
      {!form && !preview && (
        <nav aria-label="Campaign tools" className="flex flex-wrap gap-1 rounded-xl border bg-white p-1.5">
          {tabs.map((t) => (
            <button
              key={t}
              aria-current={t === tab ? 'page' : undefined}
              className={t === tab ? green : 'rounded-lg px-3 py-2 text-sm font-semibold hover:bg-green-50'}
              onClick={() => reset(t)}
            >
              {t}
            </button>
          ))}
        </nav>
      )}
      {issues}
      {preview ? (
        <div className={panel}>
          <div className={row}>
            <button className={btn} onClick={() => show(undefined)}>
              ← Back
            </button>
            <button className={!mobile ? green : btn} onClick={() => phone(false)}>
              Desktop
            </button>
            <button className={mobile ? green : btn} onClick={() => phone(true)}>
              Phone
            </button>
            <button
              className={btn}
              onClick={() => {
                const url = URL.createObjectURL(new Blob([preview.html], { type: 'text/html' }))
                const link = document.createElement('a')
                link.href = url
                link.download = 'Helfi-preview.html'
                link.click()
                setTimeout(() => URL.revokeObjectURL(url), 5000)
              }}
            >
              Download sample
            </button>
            <button
              className={btn}
              disabled={busy || !index.enabled || preview.source.action === 'previewDraft'}
              onClick={() => {
                if (window.confirm('Send this test only to info@sonicweb.com.au?'))
                  run(async () => {
                    await request({
                      ...preview.source,
                      sample: preview.name,
                      action: preview.source.action === 'preview' ? 'testDesign' : 'testCampaign',
                    })
                    setNotice('Test accepted. Check email tracking for delivery.')
                  })
              }}
            >
              Send test to owner
            </button>
          </div>
          <div className={row}>
            <input
              aria-label="Sample first name"
              className="rounded-lg border-gray-300 text-sm"
              value={preview.name}
              maxLength={60}
              onChange={(e) => show({ ...preview, name: e.target.value })}
            />
            <button className={btn} onClick={() => sample(preview.source, preview.name)}>
              Update sample
            </button>
          </div>
          <div className={row}>
            <select aria-label="Inbox display" className="rounded-lg border-gray-300 text-sm" value={mode}
              onChange={e => display(e.target.value as InboxMode)}>
              {Object.entries(inboxModes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <span className={muted}>These checks simulate common inbox settings. Downloads keep the original formatting.</span>
          </div>
          {inboxAdvice(preview.html) && <p role="status" className={muted}>{inboxAdvice(preview.html)}</p>}
          <p className="font-semibold">{preview.subject}</p>
          <iframe
            title="Personalised email preview"
            sandbox=""
            className="mx-auto block w-full rounded-lg border"
            style={{ maxWidth: mobile ? 390 : '100%', height: '74vh' }}
            srcDoc={inboxHtml(preview.html, mode)}
          />
          <details>
            <summary>Plain text version</summary>
            <p className="mt-3 whitespace-pre-wrap break-words">{preview.text}</p>
          </details>
        </div>
      ) : form ? (
        <>
          {form.kind === 'template' && !data.base ? (
            <Designer
              initial={data.doc}
              upload={upload}
              preview={previewDoc}
              onSave={saveDoc}
              onClose={() => {
                edit(undefined)
                run(refresh)
              }}
            />
          ) : (
            <>
              <div className={panel}>
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="text-lg font-semibold">
                    {form.kind === 'automation'
                      ? 'First-week messages'
                      : form.kind === 'segment'
                        ? 'Save an audience'
                        : form.kind === 'campaign'
                          ? 'Plan a campaign'
                          : 'Edit animated email'}
                  </h3>
                  <div className={row}>
                    <button
                      className={btn}
                      onClick={() => {
                        if (window.confirm('Leave without saving these edits?')) edit(undefined)
                      }}
                    >
                      Cancel
                    </button>
                    {form.kind === 'template' && (
                      <button disabled={busy} className={btn} onClick={() => sample({
                        action: 'previewDraft', data: { ...data, name: data.name.trim() || 'New design', subject: data.subject.trim() || 'No subject' },
                      })}>Inbox preview</button>
                    )}
                    <button disabled={busy} className={green} onClick={save}>
                      Save draft
                    </button>
                  </div>
                </div>
                {form.kind !== 'automation' && (
                  <Field title="Name">
                    <input
                      className={field}
                      value={data.name}
                      maxLength={150}
                      onChange={(e) => change({ name: e.target.value })}
                    />
                  </Field>
                )}
                {form.kind === 'template' && (
                  <Field title="Subject">
                    <input
                      className={field}
                      value={data.subject}
                      maxLength={150}
                      onChange={(e) => change({ subject: e.target.value })}
                    />
                  </Field>
                )}
                {form.kind === 'automation' &&
                  Object.keys(rules).map((k) => (
                    <Field key={k} title={labels[k]}>
                      <select
                        className={field}
                        value={data.mapping[k]}
                        onChange={(e) => change({ mapping: { ...data.mapping, [k]: e.target.value } })}
                      >
                        {options()}
                      </select>
                    </Field>
                  ))}
                {form.kind === 'campaign' && (
                  <>
                    <Field title="Email template">
                      <select
                        className={field}
                        value={data.template}
                        onChange={(e) => change({ template: e.target.value })}
                      >
                        {options()}
                      </select>
                    </Field>
                    <button className={btn} onClick={() => previewTemplate(data.template)}>
                      Preview selected email
                    </button>
                  </>
                )}
                {data.audience && (
                  <AudienceForm
                    value={data.audience}
                    set={(audience) => change({ audience })}
                    segments={form.kind === 'campaign' ? segments : []}
                    check={check}
                  />
                )}
                {form.kind === 'campaign' && (
                  <>
                    <div className="grid gap-3 md:grid-cols-2">
                      <Field title="First send · local time">
                        <input
                          type="datetime-local"
                          className={field}
                          value={local(data.start)}
                          onChange={(e) =>
                            change({ start: e.target.value ? new Date(e.target.value).toISOString() : null })
                          }
                        />
                      </Field>
                      <Field title="Reminders">
                        <select
                          className={field}
                          value={data.mode}
                          onChange={(e) =>
                            change({ mode: e.target.value, days: e.target.value === 'off' ? [] : [3, 7] })
                          }
                        >
                          <option value="off">No reminders</option>
                          <option value="automatic">Automatic</option>
                          <option value="manual">Release manually</option>
                        </select>
                      </Field>
                    </div>
                    <p className={muted}>
                      Leave the date blank to start on activation. Saving or approving a draft never sends it.
                    </p>
                    {data.mode !== 'off' && (
                      <>
                        <div className={row}>
                          {data.days.map((v: number, n: number) => (
                            <Field key={n} title={'Reminder ' + (n + 1) + ' · days after first send'}>
                              <input
                                type="number"
                                className={field}
                                min={1}
                                max={90}
                                value={v || ''}
                                onChange={(e) =>
                                  change({
                                    days: data.days.map((x: number, i: number) =>
                                      n === i ? Number(e.target.value) : x,
                                    ),
                                  })
                                }
                              />
                            </Field>
                          ))}
                          <button
                            className={btn}
                            onClick={() =>
                              change({
                                days:
                                  data.days.length === 2 ? [data.days[0]] : [data.days[0], data.days[0] + 4],
                              })
                            }
                          >
                            {data.days.length === 2 ? 'Remove second reminder' : 'Add second reminder'}
                          </button>
                        </div>
                        <p className={muted}>
                          Only delivered messages with no recorded image load or click qualify. Unsubscribes
                          and delivery problems stop reminders. Use increasing delays of 1–90 days.
                        </p>
                      </>
                    )}
                  </>
                )}
              </div>
              {form.kind === 'template' && (
                <Animated
                  id={data.base}
                  edits={data.edits}
                  onChange={(edits) => change({ edits })}
                  upload={(file) => request(file, true)}
                />
              )}
            </>
          )}
        </>
      ) : review ? (
        <div className={panel}>
          <h3 className="text-xl font-semibold">Review · {review.i.data.name}</h3>
          <p>
            {review.i.kind === 'automation'
              ? 'After activation, eligibility is checked as each person reaches day seven. The count below is a sample of who qualifies today.'
              : title(review.i.data.template) +
                ' · ' +
                (review.i.data.start ? date(review.i.data.start) : 'On activation') +
                ' · ' +
                (review.i.data.days.length
                  ? review.i.data.mode + ' reminders after ' + review.i.data.days.join(' and ') + ' days'
                  : 'No reminders')}
          </p>
          <Results result={review} />
          <div className={row}>
            {(review.i.kind === 'automation' ? Object.keys(rules) : ['']).map((k) => (
              <button
                key={k}
                className={btn}
                onClick={() => sample({ action: 'sample', ...identity(review.i), variant: k || undefined })}
              >
                Preview {labels[k] || 'email'}
              </button>
            ))}
          </div>
          <p className={muted}>
            Approval locks this version of the email. Delivery requires a separate activation.
          </p>
          <div className={row}>
            <button className={btn} onClick={() => confirmList(undefined)}>
              Back
            </button>
            <button
              className={green}
              disabled={busy || (!review.count && review.i.kind === 'campaign')}
              onClick={() => action(review.i, 'approve', { approval: review.approval })}
            >
              Approve without sending
            </button>
          </div>
        </div>
      ) : (
        <>
          {tab === 'Templates' && (
            <>
              <div className={row}>
                <input
                  type="search"
                  aria-label="Find a template"
                  className="mr-auto rounded-lg border-gray-300 text-sm"
                  value={find}
                  placeholder="Search templates"
                  onChange={(e) => search(e.target.value)}
                />
                <button className={green} onClick={() => open('template', {
                  name: 'New Helfi email', subject: '', base: 'returning', edits: {},
                })}>
                  + New Helfi email
                </button>
                <button className={btn} onClick={() => open('template', { doc: { name: 'New design' } })}>
                  + New visual design
                </button>
              </div>
              <p className={muted}>Choose <strong>New Helfi email</strong> for the same full-width banners and responsive sections as the six templates. Choose <strong>New visual design</strong> for a freeform canvas.</p>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
                {library
                  .filter(({ d }) => (d.name + ' ' + d.subject).toLowerCase().includes(find.toLowerCase()))
                  .map(({ id, d, item }) => (
                    <article
                      key={id}
                      className="flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm"
                    >
                      <button
                        onClick={() => previewTemplate(id)}
                        aria-label={'Preview ' + d.name}
                        className="block w-full bg-green-50"
                      >
                        {d.base ? (
                          <img
                            alt=""
                            className="w-full"
                            src={
                              d.edits?.heroStill || '/helfi-campaigns/' + (d.base === 'returning' ? 'family' : 'firstweek') + '.jpg'
                            }
                          />
                        ) : (
                          <span className="block p-8 text-lg font-semibold text-[#267245]">
                            View saved design →
                          </span>
                        )}
                      </button>
                      <div className="flex grow flex-col items-start gap-2 p-4">
                        <Status text={item ? 'Saved design' : 'Animated template'} />
                        <h3 className="break-words text-lg font-bold">{d.name}</h3>
                        <p className={muted}>{d.subject}</p>
                        <div className={row + ' mt-auto pt-3'}>
                          <button className={green} onClick={() => create(id)}>
                            Use in campaign
                          </button>
                          <button className={btn} onClick={() => previewTemplate(id)}>
                            Preview
                          </button>
                          <button className={btn} onClick={() => pick(id, item)}>
                            {item ? 'Edit' : 'Customise'}
                          </button>
                          {item && (
                            <>
                              <button className={btn} onClick={() => pick(id, item, true)}>
                                Duplicate
                              </button>
                              <button className={btn} onClick={() => action(item, 'archive')}>
                                Archive
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
            </>
          )}
          {tab === 'Campaigns' && (
            <>
              <div className={row}>
                <button className={green} onClick={() => create()}>
                  + New campaign
                </button>
                <button className={btn} onClick={() => run(refresh)}>
                  Refresh
                </button>
              </div>
              {!campaigns.length && (
                <div className={panel}>
                  <h3 className="text-xl font-semibold">Plan your first campaign</h3>
                  <p className={muted}>
                    Choose a design, check who will receive it and set a time. You can review the exact
                    message before approving it.
                  </p>
                </div>
              )}
              {campaigns.map((i) => (
                <article className={panel} key={i.id}>
                  <Status text={i.state} />
                  <h3 className="text-lg font-semibold">{i.data.name}</h3>
                  <p className={muted}>
                    {title(i.data.template)} · {labels[i.data.audience.group]} ·{' '}
                    {i.data.start ? date(i.data.start) : 'On activation'} · {i.data.days.length} reminders
                    {i.data.count !== undefined ? ' · ' + i.data.count + ' approved recipients' : ''}
                  </p>
                  {controls(i)}
                </article>
              ))}
            </>
          )}
          {tab === 'Audiences' && (
            <>
              <button
                className={green}
                onClick={() => open('segment', { name: '', audience: { group: 'all' } })}
              >
                + New audience
              </button>
              <div className={panel}>
                <h3 className="text-lg font-semibold">Available groups</h3>
                <div className={row}>
                  {Object.entries(labels).map(([k, v]) => (
                    <button
                      key={k}
                      className={btn}
                      onClick={() => open('segment', { name: v, audience: { group: k } })}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <p className={muted}>
                  Save a group with optional filters, or import existing contacts from a list. Eligibility is
                  checked again before sending.
                </p>
              </div>
              {segments.map((i) => (
                <article className={panel} key={i.id}>
                  <h3 className="text-lg font-semibold">{i.data.name}</h3>
                  <p className={muted}>
                    {labels[i.data.audience.group]} {i.data.audience.query}{' '}
                    {i.data.audience.emails?.length
                      ? ' · ' + i.data.audience.emails.length + ' listed addresses'
                      : ''}
                  </p>
                  <div className={row}>
                    <button className={green} onClick={() => create('returning', i.data.audience)}>
                      Use in campaign
                    </button>
                    {controls(i)}
                  </div>
                </article>
              ))}
            </>
          )}
          {tab === 'First week' && week && (
            <div className={panel}>
              <Status text={week.state} />
              <h3 className="text-xl font-bold">One follow-up, seven days after joining</h3>
              <p className={muted}>
                When active, Helfi checks verified members from 168 to 192 hours after signup. Each person
                receives the first matching message below, once. Anyone who received another tracked campaign
                in the past week is skipped.
              </p>
              {Object.entries(rules).map(([k, r], n) => (
                <div key={k} className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <div>
                    <strong>
                      {n + 1}. {labels[k]}
                    </strong>
                    <p className={muted}>{r}</p>
                    <p className="text-sm font-medium text-[#267245]">{title(week.data.mapping[k])}</p>
                  </div>
                  <button
                    className={btn}
                    onClick={() => sample({ action: 'sample', ...identity(week), variant: k })}
                  >
                    Preview
                  </button>
                </div>
              ))}
              <p className={muted}>
                Activity is counted by day. Emails never include diary contents. Activating later will skip
                anyone who already passed the seven-day mark.
              </p>
              {controls(week)}
            </div>
          )}
          {tab === 'Reports' && (
            <>
              <div className={row}>
                <button className={green} onClick={onTracking}>
                  Open recipient history →
                </button>
                <button className={btn} onClick={() => run(refresh)}>
                  Refresh
                </button>
              </div>
              <p className={muted}>
                Image loads and link clicks can be automatic. Counts below show distinct messages in each
                round.
              </p>
              {index.items
                .filter((i) => ['campaign', 'automation'].includes(i.kind))
                .map((i) => (
                  <article key={i.id} className={panel}>
                    <h3 className="text-lg font-semibold">
                      {i.data.name} <Status text={i.state} />
                    </h3>
                    {!index.reports.some((r) => r.item === i.id) && (
                      <p className={muted}>No messages queued.</p>
                    )}
                    {index.reports
                      .filter((r) => r.item === i.id)
                      .map((r) => (
                        <div key={r.round}>
                          <strong>{r.round ? 'Reminder ' + r.round : 'First send'}</strong>
                          <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-4">
                            {Object.entries({
                              Queued: r.queued,
                              Accepted: r.accepted,
                              Delivered: r.delivered,
                              'Image loaded': r.opened,
                              Clicked: r.clicked,
                              Skipped: r.skipped,
                              'Delivery issues': r.failed,
                              'Check send': r.attention,
                            }).map(([k, v]) => (
                              <div className="rounded-lg bg-gray-50 p-3 text-sm" key={k}>
                                {k}
                                <strong className="block text-lg">{v}</strong>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    <button
                      className={btn}
                      onClick={() =>
                        run(async () =>
                          inspect({ id: i.id, ...(await request({ action: 'history', id: i.id })) }),
                        )
                      }
                    >
                      Activity and links
                    </button>
                    {history?.id === i.id && (
                      <div className={muted}>
                        {!history.history.length && !history.links.length && 'No recorded activity yet.'}
                        {history.links.map((r: any) => (
                          <div key={r.round + r.label}>
                            {r.label} · {r.people} recipients · {r.clicks} clicks
                          </div>
                        ))}
                        {history.history.map((h: any) => (
                          <div key={h.revision}>
                            {date(h.at)} · {h.action}
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
            </>
          )}
          {tab === 'Archive' && (
            <div className={panel}>
              {!index.items.some((i) => i.state === 'Archived') && (
                <p className={muted}>No archived items.</p>
              )}
              {index.items
                .filter((i) => i.state === 'Archived')
                .map((i) => (
                  <div key={i.id} className={row}>
                    <strong>{i.data.name}</strong>
                    <span>{i.kind}</span>
                    {controls(i)}
                  </div>
                ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
