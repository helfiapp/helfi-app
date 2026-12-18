import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import MedicalDisclaimerBanner from '@/components/marketing/MedicalDisclaimerBanner'
import PublicHeader from '@/components/marketing/PublicHeader'
import PublicFooter from '@/components/marketing/PublicFooter'
import { absoluteUrl } from '@/lib/site-url'
import { featurePages } from '@/data/feature-pages'

const title = 'Helfi features and demonstrations'
const description = 'See how Helfi works. Watch a meal photo become a diary entry, log a drink, track your mood or explore a weekly report.'
const url = absoluteUrl('/features')
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
}

export default function FeaturesIndexPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', name: title, url, description },
      { '@type': 'ItemList', itemListElement: featurePages.map((page,index) => ({
        '@type': 'ListItem', position: index + 1, name: page.title, url: absoluteUrl('/features/' + page.slug),
      })) },
    ],
  }
  return (
    <div className="bg-white text-[#102f22]">
      <MedicalDisclaimerBanner />
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-5 pb-8">
        <header className="mx-auto max-w-2xl py-12 text-center md:py-16">
          <h1 className="text-5xl font-bold tracking-[-.055em] md:text-6xl">See Helfi <span className="text-[#267245]">in action</span></h1>
          <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-[#465e50]">Explore Helfi without signing in. Follow along with captioned videos recorded in a demo account and narrated by Marin, an AI voice.</p>
        </header>
        <div className="grid gap-6 md:grid-cols-2">
          {featurePages.map((page, i) => (
            <Link key={page.slug} href={'/features/' + page.slug}
              className="group relative isolate flex min-h-80 flex-col justify-end overflow-hidden rounded-[28px] bg-[#102f22] p-7 text-white md:min-h-96 md:p-10">
              <Image priority={i < 2} src={page.banner} fill sizes="(max-width:768px) 100vw,550px" alt=""
                className="-z-20 object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#021c12] via-[#041b11]/75 to-transparent"/>
              <h2 className="text-3xl font-bold tracking-tight">{page.title}</h2>
              <p className="mt-2 max-w-md leading-relaxed">{page.summary}</p>
              <span className="mt-6 inline-flex items-center gap-2 self-start whitespace-nowrap rounded-full bg-[#c2facb] px-5 py-3 text-sm font-semibold text-[#113e24] group-hover:bg-white">
                {page.slug === 'health-tracking' ? 'Explore health tracking →' : <>
                  <svg width="13" height="13" viewBox="0 0 10 10" aria-hidden="true"><path fill="currentColor" d="M2 0L10 5 2 10Z"/></svg>
                  Watch tutorials
                </>}
              </span>
            </Link>
          ))}
        </div>
        <h2 className="mt-14 text-2xl font-bold tracking-tight">Helfi guides</h2>
        <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3 font-semibold text-[#267245]">
          <Link href="/news/complete-food-tracking-workflow">Food Diary →</Link>
          <Link href="/news/weekly-health-insights-you-can-use">Weekly insights →</Link>
          <Link href="/news/meal-water-sleep-consistency">Meals, water and sleep →</Link>
          <Link href="/auth/signin?mode=signup">Create account →</Link>
        </div>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}} />
      <PublicFooter/>
    </div>
  )
}
