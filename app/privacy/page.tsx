import LegalPage from '@/components/marketing/LegalPage'
import { privacyPolicy } from '@/native/src/content/legal'

export default function PrivacyPage() {
  return <LegalPage doc={privacyPolicy} />
}
