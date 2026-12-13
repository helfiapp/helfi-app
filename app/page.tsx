'use client'

import React, { useState, useEffect, useRef } from 'react'
import styles from './home.module.css'
import Image from 'next/image'
import Link from 'next/link'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useSession } from 'next-auth/react'
import PublicHeader from '@/components/marketing/PublicHeader'
import { absoluteUrl } from '@/lib/site-url'
// Back to Top Button Component
function BackToTopButton() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true)
      } else {
        setIsVisible(false)
      }
    }

    window.addEventListener('scroll', toggleVisibility)
    return () => window.removeEventListener('scroll', toggleVisibility)
  }, [])

  if (!isVisible) return null

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    })
  }

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-5 right-5 z-40 hidden md:inline-flex bg-[#267245] text-white p-3 rounded-full shadow-lg hover:bg-green-900"
      aria-label="Back to top"
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
      </svg>
    </button>
  )
}

const plans = [
  { name: 'Starter', price: 'A$10', credits: 700, id: 'plan_10_monthly' },
  { name: 'Plus', price: 'US$20', credits: 1400, id: 'plan_20_monthly' },
  { name: 'Pro', price: 'US$30', credits: 2100, id: 'plan_30_monthly' },
  { name: 'Max', price: 'US$50', credits: 3500, id: 'plan_50_monthly' },
]
const packs = [
  { price: 'US$5', credits: 250, id: 'credits_250' },
  { price: 'US$10', credits: 500, id: 'credits_500' },
  { price: 'US$20', credits: 1000, id: 'credits_1000' },
]

const nutrients = [
  { name: 'Protein', grams: [64, 82, 70, 94, 76, 102, 86] },
  { name: 'Fibre', grams: [21, 30, 24, 28, 33, 22, 24] },
  { name: 'Carbs', grams: [181, 165, 242, 204, 220, 198, 190] },
]
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function WeeklyExample() {
  const [choice, setChoice] = useState(0)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!panel.current || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(panel.current)
    return () => observer.disconnect()
  }, [])

  const { name, grams } = nutrients[choice]
  const total = grams.reduce((sum, value) => sum + value, 0)
  const average = Math.round(total / 7 * 10) / 10
  const peak = Math.max(...grams)
  const points = grams.map((g, i) => [35 + i * 60, 180 - (g / peak) * 144])
  const line = points.map(([x, y]) => x + ',' + y).join(' ')

  return (
    <section id="why-helfi" ref={panel} className={styles.week} data-running={visible && !paused} data-paused={paused}>
      <div className={styles.spread}>
        <div>
          <p className={styles.kicker}>Weekly review</p>
          <h2>What changed<br />this week?</h2>
          <p className={styles.explain}>Helfi adds up the nutrients in your meals, calculates a daily average and highlights the days that stand out.</p>
          <ol className={styles.method}>
            <li>Group your meals by day</li>
            <li>Calculate your seven-day average</li>
            <li>Compare the days in your report</li>
          </ol>
          <Link className={styles.cta} href="/features/ai-insights">Explore weekly reports <span aria-hidden="true">→</span></Link>
        </div>
        <div className={styles.panel}>
          <div className="flex items-center justify-between gap-2">
            <span className={styles.kicker}>Example week</span>
            <button type="button" className={styles.pause} onClick={() => setPaused(p => !p)}
              aria-label={paused ? 'Play weekly animation' : 'Pause weekly animation'}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
                <path d={paused ? 'M3 1L15 8 3 15Z' : 'M3 2h4v12H3zm6 0h4v12H9z'} />
              </svg>
              {paused ? 'Play' : 'Pause'}
            </button>
          </div>
          <div className={styles.choices} role="group" aria-label="Nutrient to compare">
            {nutrients.map((item, i) => <button key={item.name} type="button"
              aria-pressed={choice === i} onClick={() => setChoice(i)}>{item.name}</button>)}
          </div>
          <div key={name} className={styles.graph}>
            <div className={styles.metric}>
              <strong>{average} g</strong> daily average
            </div>
            <p className="sr-only">{days.map((day, i) => day + ' ' + grams[i] + ' grams').join(', ')}</p>
            <svg aria-hidden="true" viewBox="0 0 430 220" width="100%" fill="none">
              {[36,84,132,180].map(y => <path key={y} d={'M12 ' + y + 'h406'} stroke="#dfede4" />)}
              {points.map(([x,y],i) => (
                <g key={x}>
                  <rect x={x-17} y={y} width="34" height={180-y} rx="8" fill={grams[i] === peak ? '#86d39d' : '#d9f3df'}
                    className={styles.bar} style={{ animationDelay: i * 0.28 + 's' }} />
                  <text x={x} y="205" fontSize="14" textAnchor="middle" fill="#46594e">{days[i].slice(0,3)}</text>
                </g>
              ))}
              <polyline points={line} pathLength="1" className={styles.trace} stroke="#267245" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"/>
              <path d={'M12 ' + (180 - average / peak * 144) + 'h406'} stroke="#1b482b" strokeDasharray="4 5" className={styles.mean} />
              {points.map(([x,y],i) => <g key={x} className={styles.point} style={{ animationDelay: i * 0.28 + 's' }}>
                <circle cx={x} cy={y} r="5" stroke="white" strokeWidth="2" fill="#267245" />
                <text x={x} y={y-13} textAnchor="middle" fill="#153d26" fontWeight="600" fontSize="15">{grams[i]}</text>
              </g>)}
            </svg>
            <div className={styles.result}>
              <strong>{days[grams.indexOf(peak)]} had the most {name.toLowerCase()} at {peak} g.</strong>
              <p>{total} g across 7 days · Dashed line shows the average</p>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.links}>
        <Link href="/features/health-tracking">Track your day →</Link>
        <Link href="/features/talk-to-helfi">Talk to Helfi →</Link>
        <Link href="/features">See all features →</Link>
      </div>
    </section>
  )
}

function AppleMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor" aria-hidden="true">
      <path d="M16.8 12.5c0-2.2 1.8-3.2 1.9-3.3-1-1.5-2.6-1.7-3.2-1.8-1.4-.1-2.7.8-3.4.8-.8 0-1.9-.8-3.1-.8-1.6 0-3 .9-3.8 2.4-1.6 2.9-.4 7 1.2 9.2.8 1.1 1.6 2.3 2.8 2.3 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 2-1.1 2.7-2.2.8-1.3 1.2-2.5 1.2-2.6-.1 0-1.9-.7-1.9-4z" />
      <path d="M14.7 6c.6-.8 1.1-2 1-3.1-1 .1-2.2.7-2.9 1.6-.6.7-1.2 1.9-1 3 .9.1 2.2-.5 2.9-1.5z" />
    </svg>
  )
}

function AndroidMark() {
  return (
    <svg width="28" height="24" viewBox="0 0 32 24" fill="currentColor" aria-hidden="true">
      <path d="M2 21a14 14 0 0 1 28 0Z" />
      <path d="m6 3 5 8m15-8-5 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="10" cy="15" r="1.4" fill="#142d20" />
      <circle cx="22" cy="15" r="1.4" fill="#142d20" />
    </svg>
  )
}

export default function SplashPage() {
  const { data: session, status } = useSession()
  const appNotice = useRef<HTMLDialogElement>(null)
  const [platform, setPlatform] = useState<'iPhone' | 'Android'>('iPhone')
  function showAppNotice(device: 'iPhone' | 'Android') {
    setPlatform(device)
    appNotice.current?.showModal()
  }
  const [videoPlaying, setVideoPlaying] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncPlayback = () => {
      if (reducedMotion.matches) video.pause()
      else void video.play().catch(() => {})
    }
    syncPlayback()
    reducedMotion.addEventListener('change', syncPlayback)
    return () => reducedMotion.removeEventListener('change', syncPlayback)
  }, [])

  function toggleVideo() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) void video.play().catch(() => {})
    else video.pause()
  }

  // Handle subscription plan selection
  const handlePlanSelection = async (planId: string) => {
    setCheckoutError('')
    // If user is authenticated, go directly to checkout
    if (status === 'authenticated' && session) {
      try {
        const res = await fetch('/api/billing/create-checkout-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ plan: planId }),
        })
        if (res.ok) {
          const { url } = await res.json()
          if (url) {
            window.location.href = url
            return
          }
        }
        setCheckoutError('We could not open the payment page. Please try again.')
        return
      } catch (error) {
        console.error('Checkout error:', error)
        setCheckoutError('We could not open the payment page. Please try again.')
        return
      }
    }
    // If not authenticated, redirect to signin with plan parameter
    window.location.href = `/auth/signin?plan=${encodeURIComponent(planId)}`
  }

  // Handle credit purchase
  const handleCreditPurchase = async (planId: string) => {
    setCheckoutError('')
    // If user is authenticated, go directly to checkout
    if (status === 'authenticated' && session) {
      try {
        const res = await fetch('/api/billing/create-checkout-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ plan: planId }),
        })
        if (res.ok) {
          const { url } = await res.json()
          if (url) {
            window.location.href = url
            return
          }
        }
        setCheckoutError('We could not open the payment page. Please try again.')
        return
      } catch (error) {
        console.error('Checkout error:', error)
        setCheckoutError('We could not open the payment page. Please try again.')
        return
      }
    }
    // If not authenticated, redirect to signin with plan parameter
    window.location.href = `/auth/signin?plan=${encodeURIComponent(planId)}`
  }

  const signupHref = '/auth/signin?mode=signup'
  const homepageSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': absoluteUrl('/#organization'),
        name: 'Helfi',
        url: absoluteUrl('/'),
        logo: absoluteUrl('/icons/app-512.png'),
        description:
          'Helfi helps you track meals, movement and daily health notes.',
      },
      {
        '@type': 'WebSite',
        '@id': absoluteUrl('/#website'),
        name: 'Helfi',
        url: absoluteUrl('/'),
        publisher: {
          '@id': absoluteUrl('/#organization'),
        },
        description:
          'Use AI to estimate calories from a meal photo, track your habits and review your week.',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${absoluteUrl('/practitioners')}?query={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'WebPage',
        '@id': absoluteUrl('/#webpage'),
        url: absoluteUrl('/'),
        name: 'Helfi | AI Health Tracking App',
        isPartOf: {
          '@id': absoluteUrl('/#website'),
        },
        about: {
          '@id': absoluteUrl('/#organization'),
        },
      },
      {
        '@type': 'MedicalBusiness',
        '@id': absoluteUrl('/#practitioner-directory'),
        name: 'Helfi Practitioner Directory',
        url: absoluteUrl('/practitioners'),
        description:
          'Find healthcare practitioners by category, location, and telehealth options.',
      },
    ],
  }
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <a href="#main" className="sr-only focus:not-sr-only focus:block focus:p-3 focus:text-center">Skip to main content</a>
      {/* Medical Disclaimer Banner */}
      <div className="bg-[#267245] text-white">
        <div className="max-w-6xl mx-auto px-4">
          <button
            type="button"
            onClick={() => setIsDisclaimerOpen((prev) => !prev)}
            className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold tracking-wide"
            aria-expanded={isDisclaimerOpen}
            aria-controls="medical-disclaimer-content"
          >
            <span>Medical Disclaimer</span>
            <svg
              className={`w-4 h-4 transition-transform duration-300 ${isDisclaimerOpen ? 'rotate-180' : ''}`}
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M10 14l-6-7h12l-6 7z" />
            </svg>
          </button>
          <div
            id="medical-disclaimer-content"
            hidden={!isDisclaimerOpen}
            className="pb-4"
          >
            <p className="text-sm text-white/95 text-center">
              Helfi is not a medical device and does not provide medical advice, diagnosis, or treatment. Always consult
              with a qualified healthcare provider before making health-related decisions.{' '}
              <Link href="/terms" className="font-bold text-white hover:text-white/90">
                View full disclaimer
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <PublicHeader />

      <main id="main">
      {/* Hero Section */}
      <section className="relative w-full min-h-[72vh] md:min-h-[78vh] flex flex-col justify-center overflow-visible bg-gray-900" style={{ overflow: 'visible' }}>
        {/* Full-Width Background Video */}
        <div className="absolute inset-0 z-0">
          <video
            ref={videoRef}
            aria-hidden="true"
            loop
            muted
            playsInline
            preload="none"
            poster="/screenshots/hero/hero-poster.jpg"
            className="absolute inset-0 w-full h-full object-cover z-0"
            onPlaying={() => setVideoPlaying(true)}
            onPause={() => setVideoPlaying(false)}
            onError={() => setVideoPlaying(false)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          >
            <source src="/screenshots/hero/hero-background.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          {/* Dark overlay on video */}
          <div className="absolute inset-0 bg-black/70 z-[1]" />
        </div>
        <button type="button" onClick={toggleVideo}
          aria-label={videoPlaying ? 'Pause banner video' : 'Play banner video'}
          className="absolute bottom-3 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/70 hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="currentColor">
            <path d={videoPlaying ? 'M5 4h5v16H5zm9 0h5v16h-5z' : 'M6 3l15 9-15 9z'} />
          </svg>
        </button>

        {/* Content Container */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 md:pt-16 md:pb-20">
          <div className="mx-auto max-w-3xl text-center text-white">
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight">
              Your meals, movement and mood in <span className="whitespace-nowrap text-[#61b147] [text-shadow:0_2px_10px_#000]">one place</span>
            </h1>
            <p className="mt-6 mx-auto max-w-2xl text-lg sm:text-xl leading-relaxed">
              Take a photo to estimate calories, log a walk and see how you felt across the week.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
              <Link href={signupHref} className="rounded-full bg-white px-7 py-4 font-semibold text-[#267245] hover:bg-green-50">
                Create a free account
              </Link>
              <Link href="/features" className="rounded-full border border-white px-7 py-4 font-semibold hover:bg-white/20">
                Take the feature tour
              </Link>
            </div>
            <div className={styles.heroLinks}>
              <div className="flex items-center gap-2" role="group" aria-label="Get the app">
                <span className="mr-1">Get the app</span>
                <button type="button" aria-label="Apple iPhone" aria-haspopup="dialog" onClick={() => showAppNotice('iPhone')}><AppleMark /></button>
                <button type="button" aria-label="Android" aria-haspopup="dialog" onClick={() => showAppNotice('Android')}><AndroidMark /></button>
              </div>
              <div className="flex items-center gap-5">
                <a href="#pricing">See pricing</a>
                <Link href="/practitioners">Find a practitioner</Link>
              </div>
            </div>
            <dialog ref={appNotice} aria-labelledby="app-notice-title" className={styles.appNotice}>
              <p className="font-semibold text-[#267245]">Helfi for {platform}</p>
              <h2 id="app-notice-title" className="mt-2 text-3xl font-bold">Coming soon</h2>
              <p className="mt-3 text-gray-600">You can use Helfi in your browser today.</p>
              <Link href="/auth/signin" className="mt-6 block rounded-xl bg-[#267245] py-3 font-semibold text-white hover:bg-[#185631]">Open Helfi on the web</Link>
              <form method="dialog"><button className="mt-2 w-full rounded-xl py-3 font-semibold hover:bg-green-50">Close</button></form>
            </dialog>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-14 md:grid-cols-2 md:gap-14 md:py-20">
        <div>
          <p className="font-semibold text-[#267245]">Food diary</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Log a meal from a photo</h2>
          <p className="mt-5 text-lg leading-relaxed text-gray-700">
            Photograph your meal and check the ingredients Helfi recognises. Adjust the portions,
            add anything the camera missed and review the estimated calories before saving.
          </p>
          <Link href="/features/nutrition-food#photo-camera-logging" data-chat-anchor="food-photo-analysis"
            className="mt-5 inline-block font-semibold text-[#267245] hover:text-[#143d24]">
            See how photo logging works
          </Link>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 border-t pt-5 text-sm font-medium text-[#267245]">
            <Link className="hover:text-[#143d24]" href="/features/nutrition-food#barcode-scanner">Scan a barcode</Link>
            <Link className="hover:text-[#143d24]" href="/features/nutrition-food#build-a-meal">Build a meal</Link>
            <Link className="hover:text-[#143d24]" href="/features/nutrition-food#import-recipe">Import a recipe</Link>
            <Link className="hover:text-[#143d24]" href="/features/nutrition-food#favorites-reusable-meals">Reuse a favourite</Link>
            <Link className="hover:text-[#143d24]" href="/features/nutrition-food#water-drinks-logging">Log a drink</Link>
            <Link className="hover:text-[#143d24]" href="/features/nutrition-food">Explore the food diary</Link>
          </div>
        </div>
        <Image
          src="/WEBSITE IMAGES/FOOD DIARY/WOMAN WITH SALMON MEAL.png"
          alt="A home-cooked meal of salmon and vegetables"
          width={2752}
          height={1536}
          sizes="(min-width: 1152px) 528px, (min-width: 768px) 46vw, 95vw"
          className="aspect-[5/4] w-full rounded-3xl object-cover"
        />
      </section>

      <WeeklyExample />

      <section id="mobile" className={styles.mobile}>
        <div className={styles.spread}>
          <div>
            <p className={styles.kicker}>Helfi on mobile</p>
            <h2>Your diary,<br />wherever you go.</h2>
            <p className={styles.explain}>Track meals, movement and mood from your phone. You can use Helfi on the web while you wait for the next app release.</p>
            <div className={styles.stores}>
              <button type="button" aria-haspopup="dialog" onClick={() => showAppNotice('Android')}>
                <svg viewBox="0 0 32 36" width="29" height="32" aria-hidden="true">
                  <path fill="#42c2fa" d="M2 2Q1 3 1 5v26q0 2 1 3l16-16Z"/>
                  <path fill="#41bf7b" d="M2 2Q3 1 5 2l18 10-5 6Z"/>
                  <path fill="#fff" d="M18 18l5-6 7 4q3 2 0 4l-7 4Z"/>
                  <path fill="#f25563" d="M2 34q1 1 3 0l18-10-5-6Z"/>
                </svg>
                <span><small>Coming soon to</small>Google Play</span>
              </button>
              <button type="button" aria-haspopup="dialog" onClick={() => showAppNotice('iPhone')}>
                <AppleMark />
                <span><small>Coming soon to the</small>App Store</span>
              </button>
            </div>
            <Link href="/auth/signin" className={styles.cta}>Open Helfi on the web <span aria-hidden="true">↗</span></Link>
          </div>
          <div className={styles.devices} aria-hidden="true">
            <Image src="/MOBILE MOCKUPS/FOOD DIARY/MOBILE PHONE MOCKUPS/WATER LOGGING-portrait.png"
              alt="" width={235} height={465} sizes="(max-width: 600px) 42vw, 235px" />
            <Image src="/MOBILE MOCKUPS/FOOD DIARY/MOBILE PHONE MOCKUPS/ENERGY SUMMARY CIRCLES-portrait.png"
              alt="" width={254} height={505} sizes="(max-width: 600px) 46vw, 254px" />
          </div>
        </div>
      </section>

      <section id="pricing" className={styles.pricing}>
        <p className={styles.kicker}>Web plans</p>
        <h2>Choose your monthly credits</h2>
        <p className={styles.explain}>Start with a free account. Pick a plan when you need more credits.</p>
        {checkoutError && <div role="alert" className="my-6 text-red-800">{checkoutError}</div>}
        <div className={styles.plans}>
          {plans.map(({ name, price, credits, id }, index) => (
            <article key={id}>
              <div className={styles.tier}><h3>{name}</h3>
                <span aria-hidden="true">{[8, 13, 18, 23].slice(0, index + 1).map(height => <i key={height} style={{ height }} />)}</span></div>
              <p className={styles.price}><strong>{price}</strong> / month</p>
              <p className={styles.allowance}>{credits.toLocaleString('en-US')} credits</p>
              <button type="button" onClick={() => handlePlanSelection(id)}>Choose {name}</button>
              <p className={styles.example}>If used only for meal photos</p>
              <strong>Up to {credits / 10} meal photos a month</strong>
            </article>
          ))}
        </div>
        <p className={styles.terms}>Credits refresh each month. Unused monthly credits do not roll over. A$ is Australian dollars and US$ is US dollars.</p>
        <div className={styles.costs}>
          <h3>What does a credit buy?</h3>
          <span>Photo recheck <b>1 credit</b></span><span>Barcode lookup <b>3 credits</b></span><span>Food photo <b>10 credits</b></span>
        </div>
        <div className={styles.extras}>
          <div><h3>One-time top-ups</h3><p>Valid for 12 months.</p></div>
          {packs.map(({ price, credits, id }) =>
            <button key={id} type="button" onClick={() => handleCreditPurchase(id)}>
              <span>{credits.toLocaleString('en-US')} credits</span><strong>{price} <span aria-hidden="true">↗</span></strong>
            </button>)}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-5 py-14 md:py-20">
        <h2 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">Frequently asked questions</h2>
        <div className="divide-y border-y">
          <details className="py-5">
            <summary className="cursor-pointer text-lg font-semibold">How accurate are meal photos?</summary>
            <p className="mt-3 leading-relaxed text-gray-700">
              Calories are estimates. Oil, sauces and ingredients hidden under other food can be hard to see.
              Check the portions and add missing ingredients before saving.
            </p>
          </details>
          <details className="py-5">
            <summary className="cursor-pointer text-lg font-semibold">Can I log a meal or walk by voice?</summary>
            <p className="mt-3 leading-relaxed text-gray-700">
              Voice access depends on your device and account. Talk to Helfi in the phone app requires an active
              subscription or purchased credits. Live calls are limited, even if you have credits.
              Where recording is available, a voice action starts at 3 credits and a spoken reply starts at 2 extra credits.
              Live calls are priced separately. You can also type your request and check the details before saving.
            </p>
          </details>
          <details className="py-5">
            <summary className="cursor-pointer text-lg font-semibold">What can I track besides meals?</summary>
            <p className="mt-3 leading-relaxed text-gray-700">
              Track <Link className="font-semibold text-[#267245] hover:text-[#143d24]" href="/features/mood-tracking">mood</Link>,{' '}
              <Link className="font-semibold text-[#267245] hover:text-[#143d24]" href="/features/symptom-tracking">symptoms</Link> and{' '}
              <Link className="font-semibold text-[#267245] hover:text-[#143d24]" href="/features/daily-check-ins">daily check-ins</Link>.
              You can also keep <Link className="font-semibold text-[#267245] hover:text-[#143d24]" href="/features/health-image-notes">photo notes</Link> and{' '}
              <Link className="font-semibold text-[#267245] hover:text-[#143d24]" href="/features/lab-reports">lab reports</Link> together.
            </p>
          </details>
          <details className="py-5">
            <summary className="cursor-pointer text-lg font-semibold">Can Helfi check supplements and medicines?</summary>
            <p className="mt-3 leading-relaxed text-gray-700">
              The <Link className="font-semibold text-[#267245] hover:text-[#143d24]" href="/features/supplement-safety">interaction check</Link> can miss risks.
              Review your list with a pharmacist or doctor before making changes.
            </p>
          </details>
          <details className="py-5">
            <summary className="cursor-pointer text-lg font-semibold">How does Helfi use my information?</summary>
            <p className="mt-3 leading-relaxed text-gray-700">
              Our <Link className="font-semibold text-[#267245] hover:text-[#143d24]" href="/privacy">privacy policy</Link> explains what Helfi collects,
              how it uses your information and how to request deletion.
            </p>
          </details>
        </div>
        <Link href="/faq" className="mt-5 inline-block font-semibold text-[#267245] hover:text-[#143d24]">See all questions</Link>
      </section>

      <section className="bg-green-50 px-5 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-3xl font-bold tracking-tight">News and guides</h2>
            <Link href="/news" className="font-semibold text-[#267245] hover:text-[#143d24]">All news</Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <Link href="/news/mobile-apps-coming-soon" className="text-lg font-semibold hover:text-[#267245]">How to use Helfi on Android and iPhone</Link>
            <Link href="/news/complete-food-tracking-workflow" className="text-lg font-semibold hover:text-[#267245]">Make everyday meals easier to log</Link>
            <Link href="/news/weekly-health-insights-you-can-use" className="text-lg font-semibold hover:text-[#267245]">Get more from your weekly report</Link>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-9 px-5 pt-14 md:grid-cols-2 md:gap-16">
        <section>
          <h2 className="text-2xl font-bold">Practitioner directory</h2>
          <p className="mt-2 text-gray-700">Search by location, specialty or telehealth availability.</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 font-semibold text-[#267245] [&_a:hover]:text-[#143d24]">
            <Link href="/practitioners">Find a practitioner</Link>
            <Link href="/list-your-practice">List your practice</Link>
          </div>
        </section>
        <section id="affiliate">
          <h2 className="text-2xl font-bold">Helfi affiliates</h2>
          <p className="mt-2 text-gray-700">Earn commission on qualifying referrals.</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 font-semibold text-[#267245] [&_a:hover]:text-[#143d24]">
            <Link href="/affiliate/apply">Apply to join</Link>
            <Link href="/affiliate/terms">Affiliate terms</Link>
          </div>
        </section>
      </div>
      <nav aria-label="On this page" className="mx-auto mt-10 flex max-w-6xl flex-wrap gap-x-6 gap-y-3 border-t px-5 pt-6 text-sm font-semibold text-[#267245] [&_a:hover]:text-[#143d24]">
        <a href="#features">Features</a>
        <a href="#why-helfi">Why Helfi</a>
        <a href="#pricing">Pricing</a>
        <a href="#faq">FAQ</a>
      </nav>
      </main>
      <PublicFooter />
      <BackToTopButton />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homepageSchema),
        }}
      />

    </div>
  )
} 
