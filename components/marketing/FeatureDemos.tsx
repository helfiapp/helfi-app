'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import {
  Battery100Icon, CalendarDaysIcon, CameraIcon, ChartBarIcon, ChatBubbleLeftRightIcon,
  CheckIcon, ChevronLeftIcon, ChevronRightIcon, ClipboardDocumentListIcon, ClockIcon, Cog6ToothIcon,
  DevicePhoneMobileIcon, DocumentTextIcon, EllipsisVerticalIcon, HomeIcon, MicrophoneIcon,
  PauseIcon, PlayIcon, ArrowPathIcon, ShoppingBagIcon, XMarkIcon, BeakerIcon,
} from '@heroicons/react/24/outline'
import MoodFaceIcon from '@/components/mood/MoodFaceIcon'
import styles from './FeatureDemos.module.css'

type Step = {
  screen: string
  caption: string
  rows: string[][]
  action?: string
  target?: number
  visual: string
}
export type Demo = { title: string; steps: Step[]; preview: number }

const artwork: Record<string, typeof ClockIcon> = {
  devices: DevicePhoneMobileIcon, document: DocumentTextIcon, calendar: CalendarDaysIcon,
  camera: CameraIcon, pills: BeakerIcon, chat: ChatBubbleLeftRightIcon, success: CheckIcon,
  list: ClipboardDocumentListIcon,
}
const nav = [HomeIcon, ChartBarIcon, ShoppingBagIcon, EllipsisVerticalIcon, Cog6ToothIcon]
const drinks = ['Water', 'Coffee', 'Tea', 'Juice']

function Artwork({ step }: { step: Step }) {
  const { visual, rows } = step
  if (visual === 'photo' || visual === 'scan') return (
    <span className={styles.photo}>
      <Image src="/FOOD TEST IMAGES/FOOD-SCAN-SALMON-MEAL-01-09-2026_01_31_AM.jpg"
        alt="" fill sizes="320px" className="object-cover" />
      {visual === 'scan' ? <i /> : <CameraIcon />}
    </span>
  )
  if (visual === 'water') return (
    <span className={styles.drinks}>{drinks.map((drink,i) => (
      <span key={drink} data-selected={drink === 'Tea'} data-tap={rows[0][0] === 'Water' && i === step.target}>
        <Image src={'/mobile-assets/MOBILE ICONS/' + drink.toUpperCase() + '.png'} width={48} height={48} alt="" />
        {drink}
      </span>
    ))}</span>
  )
  if (visual === 'mood') return (
    <span className={styles.faces}>{[1,2,3,4,5,6,7].map(level =>
      <span key={level} data-tap={step.screen === 'Pick your mood' && level === 6}><MoodFaceIcon level={level} /></span>)}</span>
  )
  if (visual === 'chart') return (
    <span className={styles.bars}>{[42,67,46,84,68,96,78].map((height,i) =>
      <i key={i} style={{height: height + '%', animationDelay: i * 60 + 'ms'}} />)}</span>
  )
  if (visual === 'voice') return (
    <span className={styles.voice}><MicrophoneIcon />{[20,40,52,24,68,46,93,64,38,67,26,52,30,16].map((height,i) =>
      <i key={i} style={{height: height + '%', animationDelay: -i * 125 + 'ms'}} />)}</span>
  )
  if (visual === 'barcode') return <span className={styles.barcode}><i /></span>
  if (visual === 'pie') return <span className={styles.pie} />
  if (visual === 'energy') {
    const total = rows.find(([label]) => ['Calories', 'Meal totals', 'Energy'].includes(label))?.[1]
    return <span className={styles.ring}><b>{total}</b></span>
  }
  if (visual === 'rating') {
    const score = rows.map(row => row[1]).find(value => value?.match(/^[0-6]/))?.[0]
    return <span className={styles.rating}>{[0,1,2,3,4,5,6].map(n =>
      <b key={n} data-selected={String(n) === score}>{n}</b>)}</span>
  }
  if (visual === 'devices') return <span className={styles.watch}><span><DevicePhoneMobileIcon/><b>Helfi</b></span><ArrowPathIcon/><span><ClockIcon/><b>{step.screen.includes('Fitbit') ? 'Fitbit' : 'Activity'}</b></span></span>
  if (visual === 'calendar' && /Reminder/.test(step.screen)) return <span className={styles.clock}><ClockIcon/>{rows.find(row => row[0] === 'Reminder 1')?.[1] || '7:30 pm'}</span>
  if (visual === 'list' && step.screen === 'Food Diary') return <span className={styles.add}>＋ Add Food Entry</span>
  const Icon = artwork[visual] || ClipboardDocumentListIcon
  return <span className={styles.symbol} data-icon={visual}><Icon /></span>
}

function Phone({ step, moving, food }: { step: Step; moving: boolean; food: boolean }) {
  const pickingDrink = step.visual === 'water' && step.rows[0][0] === 'Water'
  const pickingMood = step.screen === 'Pick your mood'
  return (
    <span aria-hidden="true" className={styles.phone} data-moving={moving}>
      <span className={styles.status}>9:41<i/><Battery100Icon /></span>
      <span className={styles.screen} key={step.caption}>
        <strong>{step.screen}</strong>
        {pickingDrink && <span className={styles.subhead}>Quick Add</span>}
        <span className={styles.art} data-picker={pickingDrink}><Artwork step={step}/></span>
        {pickingDrink ? <span className={styles.subhead}>Tea selected</span> :
        <span className={styles.rows} data-chat={step.visual === 'chat'}>
          {step.rows.map(([text, value], i) =>
            <span key={i} data-tap={!pickingMood && i === step.target}>
              <span>{text}</span>{value && <b>{value}</b>}
            </span>)}
        </span>}
        {step.action && <span className={styles.action} data-tap={step.target == null}>{step.action}</span>}
      </span>
      <span className={styles.nav}>{nav.map((Icon,i) =>
        <span key={i} data-current={food ? i === 2 : /Insights|Report/.test(step.screen) ? i === 1 : i === 0}>
          <Icon/>{['Dashboard','Insights','Food','More','Settings'][i]}
        </span>)}</span>
    </span>
  )
}

function Player({ demo, food, close }: { demo: Demo; food: boolean; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const step = demo.steps[index]
  const last = index === demo.steps.length - 1

  useEffect(() => {
    const dialog = ref.current!
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      dialog.close()
      document.body.style.overflow = previous
    }
  }, [])
  useEffect(() => {
    if (!playing || last) return
    const timer = window.setTimeout(() => setIndex(i => i + 1), 3900)
    return () => window.clearTimeout(timer)
  }, [playing, index, last])

  function jump(i: number) {
    setPlaying(false)
    setIndex(i)
  }
  return (
    <dialog ref={ref} className={styles.dialog} aria-label={demo.title} onCancel={close}
      onClick={e => { if (e.target === e.currentTarget) close() }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft' && index > 0) jump(index - 1)
        if (e.key === 'ArrowRight' && !last) jump(index + 1)
      }}>
      <div className={styles.player}>
        <button type="button" className={styles.close} onClick={close} aria-label="Close demonstration"><XMarkIcon/></button>
        <div className={styles.stage}>
          <button type="button" disabled={last} onClick={() => jump(index + 1)} aria-label="Try the next step">
            <Phone step={step} moving={playing && !last} food={food}/>
          </button>
        </div>
        <div className={styles.notes}>
          <p>Step {index + 1} of {demo.steps.length}</p>
          <h2>{demo.title}</h2>
          <div className={styles.caption} aria-live="polite">
            {step.caption}
            <span className="sr-only">{step.screen}. {step.rows.map(row => row.join(' ')).join('. ')}. {step.action}</span>
          </div>
          <div className={styles.dots}>{demo.steps.map((s,i) =>
            <button type="button" key={i} data-past={i <= index} aria-current={i === index ? 'step' : undefined}
              aria-label={'Step ' + (i + 1) + ', ' + s.screen} onClick={() => jump(i)} />)}</div>
          <div className={styles.controls}>
            <button type="button" disabled={!index} onClick={() => jump(index - 1)} aria-label="Previous step"><ChevronLeftIcon/></button>
            <button type="button" onClick={() => {
              if (last) setIndex(0)
              setPlaying(last || !playing)
            }}>{last ? <><ArrowPathIcon/> Replay</> : playing ? <><PauseIcon/> Pause</> : <><PlayIcon/> Play</>}</button>
            <button type="button" disabled={last} onClick={() => jump(index + 1)} aria-label="Next step"><ChevronRightIcon/></button>
          </div>
          <small>Example only. Nothing is saved or charged.</small>
        </div>
      </div>
    </dialog>
  )
}

export function FeatureDemos({ demos, home = false, food = false, anchors }: { demos: Demo[]; anchors?: string[]; home?: boolean; food?: boolean }) {
  const [selected, setSelected] = useState<Demo>()
  const [running, setRunning] = useState(false)
  const [visible, setVisible] = useState(false)
  const [tick, setTick] = useState(0)
  const group = useRef<HTMLDivElement>(null)
  const animate = running && visible && !selected
  useEffect(() => {
    if (!home) return
    setRunning(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .25 })
    observer.observe(group.current!)
    return () => observer.disconnect()
  }, [home])
  useEffect(() => {
    if (!animate) return
    const interval = window.setInterval(() => setTick(i => i + 1), 3100)
    return () => window.clearInterval(interval)
  }, [animate])

  return (
    <div ref={group} className={home ? styles.home : styles.gallery}>
      <div className={styles.phones}>
        {demos.map((demo, i) => {
          const step = demo.steps[home ? (tick + demo.preview) % demo.steps.length : demo.preview]
          return (
            <button type="button" id={anchors?.[i]} key={demo.title} onClick={() => setSelected(demo)} aria-haspopup="dialog"
              aria-label={'Play demonstration, ' + demo.title} className={styles.launch}>
              <Phone step={step} moving={!!animate} food={food} />
              <span className={styles.title}>{demo.title}</span>
              <span className={styles.play}><PlayIcon/><span>Play<span className={styles.long}> demonstration</span></span></span>
            </button>
          )
        })}
      </div>
      {home && <button className={styles.toggle} type="button" onClick={() => setRunning(!running)}>
        {running ? <><PauseIcon/> Pause previews</> : <><PlayIcon/> Play previews</>}
      </button>}
      {selected && <Player demo={selected} food={food} close={() => setSelected(undefined)}/>}
    </div>
  )
}
