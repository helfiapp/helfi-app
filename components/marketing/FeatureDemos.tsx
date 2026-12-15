'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import styles from './FeatureDemos.module.css'

export type Demo = { title: string; clip: string; duration: string }

const media = '/tutorials/marin/'

function Player({ demo, close }: { demo: Demo; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [failed, setFailed] = useState(false)
  const path = media + demo.clip
  // Choose one file when Play is pressed. A skipped landscape source can
  // otherwise send an error event while the portrait video plays normally.
  const [wide] = useState(() => window.matchMedia('(orientation: landscape)').matches)

  useLayoutEffect(() => {
    const modal = dialog.current!
    const recording = video.current!
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    modal.showModal()
    // Start only from the visitor's Play action. Native controls remain available
    // when the browser requires a second tap for audible playback.
    recording.play().catch(() => {})
    return () => {
      recording.pause()
      modal.close()
      document.body.style.overflow = overflow
    }
  }, [])

  return (
    <dialog ref={dialog} className={styles.dialog} aria-label={demo.title} onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className={styles.player}>
        <header>
          <h2>{demo.title}</h2>
          <button type="button" onClick={close} aria-label="Close tutorial">Close</button>
        </header>
        <video ref={video} controls playsInline aria-label={demo.title} src={path + (wide ? '-wide.mp4' : '.mp4')}
          onError={event => { if (event.currentTarget.error) setFailed(true) }}>
          <track kind="captions" srcLang="en" label="English" src={path + '.vtt'} />
        </video>
        {failed ? <p role="alert">This video couldn’t play here. <a href={path + '.mp4'}>Open the recording</a></p>
          : <p>Helfi demo account · AI narration by Marin</p>}
      </div>
    </dialog>
  )
}

export function FeatureDemos({ demos, home, anchors }: { demos: Demo[]; anchors?: string[]; home?: boolean }) {
  const [selected, setSelected] = useState<Demo | null>(null)
  if (!demos.length) return null
  return (
    <div className={home ? styles.home : styles.gallery}>
      <div className={styles.phones}>
        {demos.map((demo, index) => (
          <button type="button" id={anchors?.[index]} key={demo.clip} className={styles.launch}
            onClick={() => setSelected(demo)} aria-haspopup="dialog" aria-label={'Play tutorial, ' + demo.title + ', ' + demo.duration}>
            <Image src={media + demo.clip + '.jpg'} width={480} height={1044}
              className={styles.screen} alt="" unoptimized />
            <span className={styles.title}>{demo.title}</span>
            <span className={styles.play}>
              <svg width="13" height="14" viewBox="0 0 13 14" aria-hidden="true"><path fill="currentColor" d="M1 0v14l12-7z" /></svg>
              Play · {demo.duration}
            </span>
          </button>
        ))}
      </div>
      {selected && <Player demo={selected} close={() => setSelected(null)} />}
    </div>
  )
}
