import Image from 'next/image'
import Link from 'next/link'
import type { FeaturePageContent } from '@/data/feature-pages'
import demos from '@/data/feature-demos.json'
import foodDemos from '@/data/food-demos.json'
import MedicalDisclaimerBanner from '@/components/marketing/MedicalDisclaimerBanner'
import PublicHeader from './PublicHeader'
import PublicFooter from './PublicFooter'
import { FeatureDemos, type Demo } from './FeatureDemos'
import { absoluteUrl } from '@/lib/site-url'

const demonstrations: Record<string, Demo[]> = { ...demos, 'nutrition-food': foodDemos }
const diaryLinks = [
  'photo-camera-logging', 'build-a-meal', 'barcode-scanner', 'water-drinks-logging',
  'import-recipe', 'ai-recommended-meals', 'favorites-reusable-meals', 'copy-duplicate-combine-tools',
  'create-recipe', 'android-camera', 'portion-control',
]

type FeaturePageProps = {
  page: FeaturePageContent
  related?: Array<{ label: string; href: string }>
}

export default function FeaturePage({ page, related }: FeaturePageProps) {
  const food = page.slug === 'nutrition-food'
  const examples = demonstrations[page.slug]
  const url = absoluteUrl('/features/' + page.slug)
  const crumbs = [['Home', absoluteUrl('/')], ['Features', absoluteUrl('/features')], [page.title, url]]
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', name: page.title, url, description: page.summary },
      { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], i) =>
        ({ '@type': 'ListItem', position: i + 1, name, item })) },
    ],
  }
  return (
    <div className="min-h-screen bg-white text-[#102f22]">
      <MedicalDisclaimerBanner />
      <PublicHeader />
      <main>
        <section id="gallery" aria-labelledby="feature-heading" className="relative isolate bg-[#102f22] px-4 pt-10 pb-12 text-white md:px-10 md:pt-7 md:pb-14">
          <Image priority src={page.banner} alt="" fill sizes="100vw" className="-z-20 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#031b12]/85 via-[#051d13]/45 to-[#041c12]/95"/>
          <div id="demos" className="mx-auto max-w-6xl scroll-mt-28">
            <div className="mx-auto mb-9 max-w-2xl text-center md:mb-8">
              <Link href="/features" className="inline-block py-2 text-sm font-semibold text-[#bbf9c7] hover:text-white">← All features</Link>
              <h1 id="feature-heading" className="mt-2 text-4xl font-bold tracking-[-.05em] md:text-5xl">{page.title}</h1>
              <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-white md:text-lg">{page.summary}</p>
            </div>
            <FeatureDemos demos={examples.slice(0,4)} anchors={food ? diaryLinks.slice(0,4) : undefined} />
          </div>
        </section>
        <section id="overview" className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-[.9fr_1fr] md:gap-16 md:py-24">
          <div id="capabilities">
            <h2 className="text-4xl font-bold tracking-[-.045em] md:text-5xl">{page.headline}</h2>
            <p className="mt-5 text-lg leading-relaxed text-[#465e50]">{page.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3 text-sm font-semibold">
              <Link href="/auth/signin?mode=signup" className="whitespace-nowrap rounded-full bg-[#267245] px-6 py-4 text-white hover:bg-[#154e30]">Create account</Link>
              <a href="/#pricing" className="whitespace-nowrap rounded-full bg-[#e7f6ec] px-6 py-4 hover:bg-[#d8f3e2]">View pricing</a>
            </div>
          </div>
          <div id="walkthrough" className="divide-y divide-[#dce9e0]">
            {page.tips.map(([question,answer],i) => (
              <div className="py-5 first:pt-0 last:pb-0 scroll-mt-12" key={question}
                id={food ? ['ai-photo-scan','meal-categories-nutrition-totals'][i] : undefined}>
                <h3 className="text-lg font-semibold tracking-tight">{question}</h3>
                <p className="mt-2 leading-relaxed text-[#465e50]">{answer}</p>
              </div>
            ))}
          </div>
        </section>
        <div id="use-cases">
          {food && (
            <section className="bg-[#0b3323] px-4 py-14 text-white md:px-10 md:py-20">
              <div className="mx-auto max-w-6xl">
                <h2 className="mb-10 text-center text-3xl font-bold tracking-tight md:text-4xl">Recipes, portions and saved meals</h2>
                <FeatureDemos demos={examples.slice(4)} anchors={diaryLinks.slice(4)} />
              </div>
            </section>
          )}
        </div>
        <section id="outcomes" className="mx-auto max-w-6xl px-6 pb-5 pt-10">
          <h2 className="mb-6 text-2xl font-bold tracking-tight">Explore more features</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {related?.map(item => (
              <Link className="flex items-center justify-between rounded-2xl bg-[#edf7ef] p-6 font-semibold hover:bg-[#daf1df]" href={item.href} key={item.href}>
                {item.label} <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}} />
      <PublicFooter/>
    </div>
  )
}
