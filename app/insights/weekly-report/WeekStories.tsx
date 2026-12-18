'use client'
import { useEffect, useState, type CSSProperties } from 'react'
import { nutritionStats, type FoodWeek, type MealDay } from '@/lib/weekly-nutrition'
import { weekData, nextSteps, type Section } from './weekly-trends'
import css from './WeekStories.module.css'

const fmt = (n: number) => n.toLocaleString('en-AU', { maximumFractionDigits: 1 })
const weekday = (date: string, long = false) =>
  new Date(date + 'T12:00:00Z').toLocaleDateString('en-AU', { weekday: long ? 'long' : 'short', timeZone: 'UTC' })
const delay = (i: number): CSSProperties => ({ animationDelay: 65 * i + 'ms' })
const names = (row?: MealDay) =>
  Array.isArray(row?.foods)
    ? row.foods
        .map((item) => item?.name)
        .filter(Boolean)
        .slice(0, 3)
        .join(', ')
    : ''
const plural = (n: number) => n + (n === 1 ? ' day' : ' days')

export function Nutrition({ week, days, advice }: { week?: FoodWeek; days: string[]; advice?: Section }) {
  const [choice, setChoice] = useState('')
  const [selected, select] = useState('')
  const stats = nutritionStats(week).filter((item) => item.average != null)
  const step = nextSteps(advice)[0]
  const stat =
    stats.find((s) => s.key === choice) ??
    stats.find((s) => s.key === 'fiber_g' && s.target) ??
    stats.find((s) => s.target) ??
    stats[0]
  if (!stat || stat.average == null) return null
  const { target, average, label, unit, rows, count } = stat
  const sorted = rows.slice().sort((a, b) => a.value - b.value)
  const low = sorted[0],
    high = sorted[count - 1]
  const valid = days.filter(
    (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)),
  )
  const dates = Array.from(new Set([...valid, ...rows.map((r) => r.day.date)])).sort()
  const points = dates.map((date) => rows.find((r) => r.day.date === date))
  const max = Math.max(1, high.value, target || 0)
  const focus = points.find((r) => r?.day.date === selected)
  const compare = focus === high ? low : high
  const detail = focus ?? low
  const showPair = count > 1 && low.value !== high.value
  const delta = target ? +(average - target).toFixed(1) : 0
  const x = (i: number) => (dates.length === 1 ? 320 : 32 + (576 * i) / (dates.length - 1))
  const y = (v: number) => 135 - (v / max) * 108
  const path = points.map((r, i) => (r ? (points[i - 1] ? 'L' : 'M') + x(i) + ' ' + y(r.value) : '')).join(' ')
  return (
    <section aria-label="Nutrition in detail" className={css.food} data-food="">
      <div className={css.head}>
        <h3>Nutrition</h3>
        <span>Choose a nutrient, then a day</span>
      </div>
      <div className={css.choices}>
        {stats.map((s) => (
          <button
            type="button"
            key={s.key}
            aria-pressed={s.key === stat.key}
            onClick={() => {
              setChoice(s.key)
              select('')
            }}
          >
            {s.label}
            <b>
              {fmt(s.average!)} {s.unit}
            </b>
          </button>
        ))}
      </div>
      <div className={css.detail} key={stat.key}>
        <div className={css.plot}>
          <small>{label} · Daily totals</small>
          <div className={css.number}>
            <b>
              {fmt(average)} {unit}
            </b>{' '}
            averaged over {plural(count)}
          </div>
          {target != null && (
            <p>
              Saved target {fmt(target)} {unit} ·{' '}
              {delta
                ? fmt(Math.abs(delta)) + ' ' + unit + (delta > 0 ? ' above' : ' below') + ' on average'
                : 'Average matches target'}
            </p>
          )}
          <div className={css.graph}>
            <svg viewBox="0 0 640 148" preserveAspectRatio="none" aria-hidden="true">
              {[27, 81, 135].map((v) => (
                <path key={v} d={'M0 ' + v + 'H640'} stroke="#dceae2" />
              ))}
              {target != null && (
                <path d={'M0 ' + y(target) + 'H640'} stroke="#557565" strokeWidth="2" strokeDasharray="6 6" />
              )}
              <path
                className={css.line}
                d={path}
                fill="none"
                stroke="#267245"
                strokeWidth="4"
                strokeLinecap="round"
                pathLength="1"
              />
            </svg>
            {points.map((r, i) => (
              <button
                type="button"
                key={dates[i]}
                style={{ left: x(i) / 6.4 + '%', width: Math.min(10, 86 / points.length) + '%' }}
                disabled={!r}
                aria-pressed={!!r && detail === r}
                aria-label={
                  weekday(dates[i], true) + ' ' + dates[i] + (r ? ', ' + fmt(r.value) + ' ' + unit : ', no value')
                }
                onClick={() => select(r === focus ? '' : dates[i])}
              >
                {r ? <b style={{ top: y(r.value) / 1.48 + '%', ...delay(i) }}>{fmt(r.value)}</b> : <span>—</span>}
                <small>{weekday(dates[i])}</small>
              </button>
            ))}
          </div>
        </div>
        <div className={css.contrast} aria-live="polite">
          <small>{focus ? 'Selected day' : showPair ? 'Lowest and highest totals' : 'Your record'}</small>
          {[detail, ...(showPair ? [compare] : [])].map((r) => (
            <div key={r.day.date}>
              <strong>
                {weekday(r.day.date, true)}{' '}
                <span>
                  {fmt(r.value)} {unit}
                </span>
              </strong>
              <div className={css.track}>
                <i style={{ width: (r.value / max) * 100 + '%' }} />
              </div>
              {names(r.day) && <p>{names(r.day)}</p>}
            </div>
          ))}
          {showPair ? (
            <p>
              {fmt(Math.abs(detail.value - compare.value))} {unit} difference in daily {label.toLowerCase()}.{' '}
              {names(detail.day) ? 'The totals include all recorded foods.' : ''}
            </p>
          ) : (
            <p>
              {count === 1 ? 'One date is too little for a comparison.' : 'All recorded totals were the same.'}
            </p>
          )}
        </div>
      </div>
      {step && (
        <div className={css.step}>
          <b>{step.name}</b> {step.reason}
        </div>
      )}
      <p className={css.note}>
        {stat.partial ? 'Some foods have no ' + label.toLowerCase() + ' value. ' : ''}Averages use dates with
        values for each nutrient. {points.includes(undefined) ? 'Dashes mark gaps. ' : ''}Meals may be missing.
        {dates.length === 8 ? ' The first and last dates may be partial.' : ''}
      </p>
    </section>
  )
}

type Props = {
  days: string[]
  summary: Parameters<typeof weekData>[1]
  previous: Parameters<typeof weekData>[1]
  previousDays: string[]
  previousDates: string
  coverage?: Record<string, number | undefined>
}
const categories = [
  ['Food', 'food'],
  ['Water', 'water'],
  ['Check-ins', 'checkin'],
  ['Mood', 'mood'],
  ['Movement', 'exercise'],
  ['Journal', 'journal'],
  ['Symptoms', 'symptom'],
  ['Chat', 'talkToAi'],
  ['Images', 'medicalImage'],
]
const colors = ['#15623e', '#42a375', '#90dfac', '#567263', '#31865b', '#a4beb0', '#15452d', '#c9f2d2', '#6ac580']

export function ChartReel({ days, summary, previous, previousDays, previousDates, coverage }: Props) {
  const [slide, set] = useState(0)
  const [playing, play] = useState(false)
  const series = weekData(days, summary),
    prior = weekData(previousDays, previous)
  const pairs = series.flatMap((s, i) => (s.count >= 2 && prior[i].count >= 2 ? [{ s, p: prior[i] }] : []))
  const parts = categories
    .map(([name, k]) => ({ name, n: coverage?.[k + 'Count'] ?? 0 }))
    .filter((r) => Number.isFinite(r.n) && r.n > 0)
    .sort((a, b) => b.n - a.n)
  const total = parts.reduce((sum, r) => sum + r.n, 0)
  const available = [
    ...(series.some((s) => s.count) ? ['By day'] : []),
    ...(parts.length ? ['Diary mix'] : []),
    ...(pairs.length ? ['Compare'] : []),
  ]
  const current = available[slide] ?? available[0]
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => set((s) => (s + 1) % available.length), 6500)
    return () => clearInterval(timer)
  }, [playing, available.length])
  if (!available.length) return null
  return (
    <section className={css.reel} data-tour="" aria-label="Weekly chart tour">
      <div className={css.head}>
        <div className={css.nav}>
          {available.map((name, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={current === name}
              onClick={() => {
                set(i)
                play(false)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        {available.length > 1 && (
          <button type="button" onClick={() => play(!playing)}>
            {playing ? 'Ⅱ Pause' : '▶ Play charts'}
          </button>
        )}
      </div>
      <div key={current} className={css.frame}>
        {playing && <div className={css.timer} />}
        {current === 'By day' ? (
          <>
            <h3>Your week at a glance</h3>
            <p>
              Each row shows your recorded {days.length === 8 ? 'dates, including partial days' : 'days'}. A dash
              means there’s no value.
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Records</th>
                  {days.map((d) => (
                    <th key={d} scope="col">
                      {weekday(d)}
                      <br />
                      {Number(d.slice(-2))}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {series.map((s, i) => (
                  <tr key={s.key}>
                    <th scope="row">
                      {s.label}
                      <small>{s.unit}</small>
                    </th>
                    {s.points.map((n, j) => (
                      <td key={j}>
                        <span
                          style={{
                            ...delay(j + i),
                            background:
                              n === null ? '#f0f5f2' : 'rgba(116,214,152,' + (0.14 + (0.65 * n) / s.peak) + ')',
                          }}
                        >
                          {n == null ? '—' : fmt(n)}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : current === 'Diary mix' ? (
          <div className={css.mix}>
            <div className={css.donut}>
              <svg viewBox="0 0 216 216" aria-hidden="true">
                {parts.map((r, i) => (
                  <circle
                    key={r.name}
                    cx="108"
                    cy="108"
                    r="90"
                    pathLength="100"
                    strokeWidth="26"
                    fill="none"
                    stroke={colors[i]}
                    strokeDasharray={(r.n / total) * 100 + ' 100'}
                    strokeDashoffset={(-parts.slice(0, i).reduce((sum, p) => sum + p.n, 0) / total) * 100}
                    transform="rotate(-90 108 108)"
                    style={delay(i)}
                  />
                ))}
              </svg>
              <strong>
                {fmt(total)}
                <small>Entries</small>
              </strong>
            </div>
            <div>
              <h3>What you recorded</h3>
              <p>Each entry counts once, whatever its size.</p>
              {parts.map((r, i) => (
                <div key={r.name} className={css.split}>
                  <strong>{r.name}</strong>
                  <div className={css.track}>
                    <i style={{ width: (100 * r.n) / parts[0].n + '%', background: colors[i], ...delay(i) }} />
                  </div>
                  <b>{r.n}</b>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <h3>What changed?</h3>
            <p>
              Average per recorded day. The earlier report covers {previousDates}. Different logging days can
              change the averages.
            </p>
            <div className={css.pairs}>
              {pairs.map(({ s, p }, i) => {
                const diff = +(s.average! - p.average!).toFixed(1)
                return (
                  <div key={s.key}>
                    <strong>
                      {s.label}
                      <span>{diff ? (diff > 0 ? '+' : '') + fmt(diff) + ' ' + s.unit : 'Same average'}</span>
                    </strong>
                    {[p, s].map((v, j) => (
                      <div key={j} className={css.compare}>
                        <small>
                          {j ? 'Now' : 'Earlier'} · {plural(v.count)}
                        </small>
                        <div className={css.track}>
                          <i
                            style={{
                              ...delay(i + j),
                              width: (100 * v.average!) / Math.max(1, p.average!, s.average!) + '%',
                              background: j ? '#267245' : '#92b8a1',
                            }}
                          />
                        </div>
                        <b>
                          {fmt(v.average!)} {v.unit}
                        </b>
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
