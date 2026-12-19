'use client'

import { useEffect, useState } from 'react'
import type { Detail } from '@/lib/campaign-events'

type Message = {
  id: string; recipient: string; subject: string; campaign: string; startedAt: string
  status: string; events: Detail[]; stop: string | null
}
const date = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'Australia/Melbourne', day: 'numeric', month: 'short', year: 'numeric',
  hour: 'numeric', minute: '2-digit', second: '2-digit',
})
const when = (s: string) => date.format(new Date(s))
const count = (m: Message, kind: string) => m.events.filter(e => e.kind === kind).length
const problems = ['Failed', 'Bounced', 'Complaint', 'Rejected', 'Delayed', 'Unconfirmed']
const filters: Record<string, (m: Message) => boolean> = {
  Messages: () => true, Delivered: m => !!count(m, 'Delivered'),
  'Image loaded': m => !!count(m, 'Opened'), Clicked: m => !!count(m, 'Clicked'),
  'Needs attention': m => problems.includes(m.status), 'Mail stopped': m => !!m.stop,
}

export default function EmailTracking({ token }: { token: string }) {
  const [page, setPage] = useState(0)
  const [refresh, setRefresh] = useState(0)
  const [data, setData] = useState<{ more: boolean; messages: Message[] }>()
  const [error, setError] = useState(false)
  const [filter, setFilter] = useState('Messages')
  const [search, setSearch] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setData(undefined)
    setError(false)
    fetch('/api/admin/email-tracking?page=' + page, {
      headers: { Authorization: 'Bearer ' + token }, signal: controller.signal, cache: 'no-store',
    }).then(res => {
      if (!res.ok) throw new Error()
      return res.json()
    }).then(body => {
      if (!controller.signal.aborted) setData(body)
    }).catch(() => { if (!controller.signal.aborted) setError(true) })
    return () => controller.abort()
  }, [token, page, refresh])

  const matches = data?.messages.filter(m =>
    [m.recipient, m.subject, m.campaign, m.status, m.stop || ''].join(' ').toLowerCase().includes(search.trim().toLowerCase())
  ) || []
  const visible = matches.filter(filters[filter])
  const button = 'rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 disabled:opacity-50'
  return (
    <section className="space-y-5 text-gray-900" aria-labelledby="tracking-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="tracking-title" className="text-2xl font-bold">Email tracking</h2>
        <button className={button} onClick={() => setRefresh(n => n + 1)}>Refresh</button>
      </div>
      <p className="text-sm text-gray-600">Delivery means the receiving mail server accepted the message. Mail apps can load images automatically and security tools can click links. Neither confirms a person read the email.</p>
      {error ? <p role="alert">Couldn’t load email activity. Check your admin session and refresh.</p>
        : !data ? <p role="status">Loading email activity…</p>
        : !data.messages.length && !page ?
          <div className="rounded-xl border bg-white p-8 text-center">
            <h3 className="font-semibold">No tracked emails yet</h3>
            <p className="mt-2 text-sm text-gray-600">New campaigns and feedback requests will appear here. Earlier emails can’t be tracked retroactively.</p>
          </div> : <>
          <input type="search" value={search} onChange={e => setSearch(e.target.value)} aria-label="Search this page"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm" placeholder="Search this page by email, campaign, subject or status" />
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
            {Object.entries(filters).map(([name, test]) => (
              <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}
                className={'rounded-xl border p-3 text-left text-sm ' + (filter === name ? 'border-[#267245] bg-[#267245] text-white' : 'bg-white hover:bg-green-50')}>
                <span className="block text-2xl font-bold">{matches.filter(test).length}</span>{name}
              </button>
            ))}
          </div>
          <p className="text-sm text-gray-600" aria-live="polite">Showing {visible.length} of {data.messages.length} messages on page {page + 1}. Times are in Melbourne. Select a message for its history.</p>
          <div className="divide-y rounded-xl border bg-white">
            {visible.map(m => (
              <details key={m.id} className="p-4">
                <summary className="cursor-pointer break-words text-sm">
                  <strong>{m.recipient}</strong>
                  <span className="ml-2 inline-block rounded-md bg-green-50 px-2 py-1 font-semibold text-[#267245]">{m.status}</span>
                  {m.stop && <span className="ml-2 font-medium">Mail stopped · {m.stop}</span>}
                  <span className="mt-1 block">{m.subject}</span>
                  <span className="mt-1 block text-gray-600">{m.campaign} · {when(m.startedAt)} · Image loads {count(m, 'Opened')} · Clicks {count(m, 'Clicked')}</span>
                </summary>
                <ol className="mt-3 space-y-2 border-l-2 border-green-200 pl-4 text-sm">
                  <li>{when(m.startedAt)} · Send attempted</li>
                  {m.events.map((event, i) => <li key={i}>{when(event.at)} · {event.kind === 'Opened' ? 'Image loaded' : event.kind}{event.label && ' · ' + event.label}</li>)}
                </ol>
              </details>
            ))}
          </div>
          <div className="flex gap-2">
            <button className={button} disabled={!page} onClick={() => setPage(page - 1)}>Newer</button>
            <button className={button} disabled={!data.more} onClick={() => setPage(page + 1)}>Older</button>
          </div>
        </>}
    </section>
  )
}
