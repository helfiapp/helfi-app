import Link from 'next/link'

export default function MedicalDisclaimerBanner() {
  return (
    <aside aria-label="Medical disclaimer" className="bg-[#267245] px-4 py-3 text-center text-sm leading-5 text-white">
      <strong>General information only. Not medical advice.</strong>{' '}
      AI can miss serious problems. Ask a clinician before acting. For emergencies call local emergency services now.{' '}
      <Link href="/terms#section-1" className="font-semibold underline">Full disclaimer</Link>
    </aside>
  )
}
