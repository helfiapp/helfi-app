import LegalPage from '@/components/marketing/LegalPage'
import { termsOfUse } from '@/native/src/content/legal'

export default function TermsPage() {
  return <LegalPage doc={termsOfUse} />
}
