import LegalPage from '@/components/marketing/LegalPage'

export const metadata = {
  title: 'Consumer Health Data Privacy Policy | Helfi',
  alternates: { canonical: '/consumer-health-data' },
}

export default function ConsumerHealthDataPage() {
  return <LegalPage doc={{
    title: 'Consumer Health Data Privacy Policy',
    lastUpdated: '18 December 2026',
    companyLine: 'Global 22 Pty Ltd trading as Helfi',
    contactEmail: 'support@helfi.ai',
    intro: ['This notice describes how Helfi collects, uses and shares consumer health data and how to exercise your rights.'],
    sections: [
      {
        title: '1. Categories, sources and uses',
        paragraphs: [
          'We collect health data from you, your uploads and messages, the devices and services you connect, and your use of Helfi. We derive estimates, trends and possible health interests from those sources.',
        ],
        bullets: [
          'We use physical and mental health information, symptoms, conditions, medicines, supplements, treatment details, reproductive or sexual health information, laboratory results, photos, recordings and journals to keep your records and provide the features you request.',
          'We use body measurements, nutrition, exercise, device readings, mood, sleep, goals and daily ratings to calculate targets, display changes and prepare requested reports, reminders and AI responses.',
          'Practitioner searches, location, enquiries, and information about care sought may reveal health needs. We use them to show directory results and facilitate contact.',
          'We use identifiers, contact details, device and network records, purchase history and support messages linked to health activities to operate, secure, bill for and support the requested service.',
        ],
      },
      {
        title: '2. Categories disclosed and recipients',
        paragraphs: [
          'We do not sell consumer health data or share it for targeted advertising. We do not share it with corporate affiliates. Referral partners do not receive your health records.',
          'Hosting, database, storage, communications, diagnostics and support processors may handle the data above as necessary to provide the service. With AI permission, relevant health entries, images, conversations and history may be processed by OpenAI. Google Gemini may receive a single food photo with separate permission for that upload.',
          'Payment and sign-in providers receive relevant identifiers and transaction or account details. Connected fitness providers may exchange permitted activity data. Mapping and search providers may receive location, search terms or product queries. Practitioners and recipients you choose may receive the contact details, messages or health records you direct to them. We disclose information to authorities when legally required.',
        ],
      },
      {
        title: '3. Requests and appeals',
        paragraphs: [
          'Use signed-in support or email support@helfi.ai from your account address with the subject “Health data request”. You can ask whether we collect, share or sell your health data, access it, obtain a list of recipients and their contact methods, withdraw permission for collection or sharing, or request deletion. Please do not attach health records or passwords. We will verify identity before acting.',
          'You can also withdraw AI permission in Settings and disconnect devices. To appeal a refusal, reply to the decision or use the same contact with the subject “Health data appeal”. We will review the decision and provide reasons. Washington residents may complain to the Washington Attorney General at atg.wa.gov/file-complaint.',
        ],
      },
    ],
  }} />
}
