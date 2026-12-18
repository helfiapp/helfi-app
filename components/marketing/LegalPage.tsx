import Link from 'next/link'
import type { LegalDoc } from '@/native/src/content/legal'
import PublicHeader from './PublicHeader'
import PublicFooter from './PublicFooter'

export default function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <PublicHeader />
      <main className="mx-auto max-w-3xl bg-white px-5 py-10 sm:px-10">
        <h1 className="text-3xl font-bold">{doc.title}</h1>
        <p className="mt-2 text-sm text-gray-600">Last updated {doc.lastUpdated}</p>
        <p className="mt-1 text-sm text-gray-600">{doc.companyLine}</p>
        <div className="my-6 space-y-3 rounded-lg bg-green-50 p-5 leading-7 text-green-950">
          {doc.intro.map(text => <p key={text}>{text}</p>)}
        </div>
        <nav aria-label="On this page" className="mb-10 grid gap-2 text-[#267245] underline">
          {doc.sections.map(({title}, i) => <a key={title} href={`#section-${i + 1}`}>{title}</a>)}
        </nav>
        {doc.sections.map(({ title, paragraphs, bullets }, i) => (
          <section key={title} id={`section-${i + 1}`} className="mb-9 scroll-mt-24 space-y-4 leading-7">
            <h2 className="text-xl font-bold">{title}</h2>
            {paragraphs?.map(text => <p key={text}>{text}</p>)}
            {bullets && <ul className="list-disc space-y-3 pl-5">{bullets.map(text => <li key={text}>{text}</li>)}</ul>}
          </section>
        ))}
        <nav aria-label="Legal and contact" className="flex flex-wrap gap-4 border-t pt-6 text-[#267245] underline">
          {doc.contactEmail && <a href={`mailto:${doc.contactEmail}`}>{doc.contactEmail}</a>}
          <Link href="/terms">Terms of Use</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/consumer-health-data">Consumer Health Data Privacy Policy</Link>
          <Link href="/affiliate/terms">Affiliate Program Terms</Link>
        </nav>
      </main>
      <PublicFooter />
    </div>
  )
}
