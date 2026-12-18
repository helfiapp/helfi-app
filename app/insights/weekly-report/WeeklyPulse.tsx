'use client'

import { useState, type CSSProperties } from 'react'
import {
  ChartBarIcon,
  BeakerIcon,
  HeartIcon,
  BoltIcon,
  ShieldCheckIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline'
import { weekData, useful, nextSteps, type Section } from './weekly-trends'
import styles from './WeeklyPulse.module.css'

type Props = {
  days: string[]
  summary: Parameters<typeof weekData>[1]
  sections: Record<string, Section>
  entries?: number
  activeDays?: number
}
const icons = [ChartBarIcon, BeakerIcon, BoltIcon, HeartIcon]
const fmt = (n: number) => n.toLocaleString('en-AU', { maximumFractionDigits: 1 })
const dayName = (day: string, long = false) =>
  new Date(day + 'T00:00:00Z').toLocaleDateString('en-AU', {
    weekday: long ? 'long' : 'short',
    ...(long ? ({ month: 'short', day: 'numeric' } as const) : {}),
    timeZone: 'UTC',
  })
const delay = (index: number): CSSProperties => ({ animationDelay: index * 75 + 'ms' })

export default function WeeklyPulse({ days, summary, sections, entries, activeDays }: Props) {
  const series = weekData(days, summary)
  const [choice, choose] = useState(() =>
    Math.max(
      0,
      series.findIndex((s) => s.count > 0),
    ),
  )
  const [focus, setFocus] = useState<number | null>(null)
  const [replay, play] = useState(0)
  const [suggestion, setSuggestion] = useState(0)
  const current = series[choice]
  const point = focus === null ? current.average : current.points[focus]
  const forSection = nextSteps(sections[current.key])
  const options = forSection.length ? forSection : nextSteps(sections.overview)
  const advice = options[suggestion] || options[0]
  const extra = useful(sections[current.key]?.working)[0]
  const recorded = days.filter((_, i) => current.points[i] !== null)
  const missing = days.filter((_, i) => current.points[i] === null)
  const cautions = [...useful(sections.medications?.avoid), ...useful(sections.supplements?.avoid)]
  const needsCheck = cautions.some((c) => /interaction check needed/i.test(c.name))
  const topics = Array.isArray(summary?.reviewedTopics) ? summary.reviewedTopics : []
  const products = topics.filter((t) => /^(supplements|medications)\[/.test(t)).length
  const helper = !recorded.length
    ? 'There are no dated ' + current.label.toLowerCase() + ' values in this report.'
    : missing.length
      ? 'Only recorded days are included. A dash marks missing data.'
      : 'Select a day to see its value.'
  const dateCount = days.length === 8
  const finite = (n?: number) => typeof n === 'number' && Number.isFinite(n) && n >= 0

  return (
    <section className={styles.pulse} id="data" aria-label="Your weekly activity">
      {cautions.length > 0 && (
        <details className={styles.safety}>
          <summary>
            <ShieldCheckIcon aria-hidden="true" width={26} />
            <span>
              <b>{needsCheck ? 'Interaction check needed' : 'Medication and supplement cautions'}</b>
              <small>
                {needsCheck ? 'Your list does not have a complete matching check. ' : ''}Review with a pharmacist
                before making changes.
              </small>
            </span>
            <strong>View {cautions.length}</strong>
          </summary>
          {cautions.map((c, i) => (
            <p key={i}>
              <b>{c.name}</b> {c.reason}
            </p>
          ))}
        </details>
      )}
      <div className={styles.board}>
        <div className={styles.stats}>
          <div className={styles.statTitle}>Your week in numbers</div>
          <div className={styles.orbit}>
            <svg
              key={replay}
              viewBox="0 0 232 232"
              role="img"
              aria-label="Rings show days recorded for each category"
            >
              {series.map((s, i) => {
                const radius = 107 - 14 * i
                return (
                  <g key={s.key} transform="rotate(-90 116 116)" fill="none" strokeWidth="9">
                    <circle cx="116" cy="116" r={radius} stroke="#ffffff20" />
                    {s.count > 0 && (
                      <circle
                        className={styles.ring}
                        cx="116"
                        cy="116"
                        r={radius}
                        stroke={'var(--c' + i + ')'}
                        strokeLinecap="round"
                        pathLength="100"
                        strokeDasharray={(100 * s.count) / days.length + ' 100'}
                        style={delay(i)}
                      />
                    )}
                  </g>
                )
              })}
            </svg>
            <div>
              {finite(activeDays) && activeDays! <= days.length ? (
                <>
                  <b>
                    {activeDays}
                    <span>/{days.length}</span>
                  </b>
                  {dateCount ? 'Dates logged' : 'Days logged'}
                </>
              ) : (
                <>
                  <b>{finite(entries) ? fmt(entries!) : '—'}</b>Entries
                </>
              )}
            </div>
          </div>
          <div className={styles.legend}>
            {series.map((s, i) => {
              const Icon = icons[i]
              return (
                <button
                  key={s.key}
                  type="button"
                  aria-pressed={choice === i}
                  onClick={() => {
                    choose(i)
                    setFocus(null)
                    setSuggestion(0)
                  }}
                >
                  <Icon aria-hidden="true" width={21} style={{ color: 'var(--c' + i + ')' }} />
                  {s.label}
                  <b>
                    {s.count} {s.count === 1 ? 'day' : 'days'}
                  </b>
                </button>
              )
            })}
          </div>
          <div className={styles.foot}>
            {finite(entries) ? fmt(entries!) + ' entries  ·  ' : ''}
            {dateCount
              ? 'A rolling week can include two partial dates. Rings count dates with records.'
              : 'Rings show the days you logged.'}
          </div>
        </div>
        <div className={styles.chart}>
          <div className={styles.top}>
            <span>{current.label}</span>
            <button
              type="button"
              onClick={() => {
                play((n) => n + 1)
                setFocus(null)
              }}
            >
              <ArrowPathIcon width={16} aria-hidden="true" /> Replay
            </button>
          </div>
          <div key={choice + '-' + replay} className={styles.plot}>
            <div aria-live="polite" aria-atomic="true">
              <div className={styles.value}>
                {point == null ? 'No entry' : fmt(point)} <span>{point != null ? current.unit : ''}</span>
              </div>
              <div className={styles.caption}>
                {focus === null
                  ? current.count
                    ? 'Average on ' + current.count + ' recorded ' + (current.count === 1 ? 'day' : 'days')
                    : 'No dated values'
                  : dayName(days[focus], true)}
              </div>
            </div>
            <div className={styles.bars} role="group" aria-label={current.label + ' values by day'}>
              {days.map((day, i) => {
                const n = current.points[i]
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={focus === i}
                    aria-label={dayName(day, true) + ', ' + (n == null ? 'no entry' : fmt(n) + ' ' + current.unit)}
                    onClick={() => setFocus(focus === i ? null : i)}
                  >
                    <span className={styles.track}>
                      {n == null ? (
                        <span>—</span>
                      ) : (
                        <i
                          style={{
                            height: (100 * n) / current.peak + '%',
                            ...delay(i),
                            backgroundColor: 'var(--c' + choice + ')',
                          }}
                        />
                      )}
                    </span>
                    {dayName(day)}
                  </button>
                )
              })}
            </div>
            <div className={styles.hint}>
              {focus !== null ? (
                <button type="button" onClick={() => setFocus(null)}>
                  Show weekly average
                </button>
              ) : (
                helper
              )}
            </div>
          </div>
        </div>
      </div>
      <div className={styles.plan} key={choice} aria-live="polite">
        <div>
          <div className={styles.kicker}>
            {forSection.length ? current.label + ' · Next step' : 'Your next step'}
          </div>
          <h2 key={suggestion}>
            {advice?.name ||
              (!days.length
                ? 'No dates available'
                : missing.length
                  ? 'Fill a gap in your ' + current.label.toLowerCase() + ' records'
                  : 'Compare your ' + current.label.toLowerCase() + ' entries')}
          </h2>
          <p>
            {advice?.reason ||
              (!days.length
                ? 'There are no valid dates to compare for this report.'
                : missing.length
                  ? 'If you have a record for ' +
                    dayName(missing[0], true) +
                    ', check whether it was saved. Leave the day blank if you are unsure.'
                  : recorded.length < 2
                    ? 'One date is not enough to compare days.'
                    : 'Compare ' +
                      dayName(recorded[0], true) +
                      ' and ' +
                      dayName(recorded[recorded.length - 1], true) +
                      ' in your diary. What was different about your routine?')}
          </p>
          {options.length > 1 && (
            <div className={styles.pager}>
              <span>
                {suggestion + 1} of {options.length}
              </span>
              <button type="button" onClick={() => setSuggestion((suggestion + 1) % options.length)}>
                Next suggestion →
              </button>
            </div>
          )}
        </div>
        <div className={styles.evidence}>
          <div className={styles.kicker}>
            {extra ? 'From your ' + current.label.toLowerCase() + ' records' : 'What went into this report'}
          </div>
          {extra ? (
            <>
              <h3>{extra.name}</h3>
              <p>{extra.reason}</p>
            </>
          ) : (
            <>
              <h3>
                {topics.length
                  ? topics.length + ' Health Setup topics reviewed'
                  : 'Your ' + current.label.toLowerCase() + ' records'}
              </h3>
              <p>
                {products ? products + ' product entries were included in the review. ' : ''}
                {helper}
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
