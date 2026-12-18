import { termsVersion } from './terms-version'

export const practitionerActions = {
  create: 'Save draft listing',
  edit: 'Save listing changes',
  review: 'Submit saved listing for review',
  subscription: 'Continue to subscription checkout',
  boost: 'Continue to boost checkout',
} as const
export type PractitionerAction = keyof typeof practitionerActions

export const practitionerNotice = 'I am at least 18 and authorised to agree for this practice. I accept the Terms of Use, including the practitioner duties in section 4 and limited business indemnity in section 8.'
export const screeningNotice = 'For this submission only, I allow OpenAI to check the listing name, description, category, tags, languages and verification signals. AI may approve the listing or refer it to a person.'

export type PractitionerAgreement = {
  termsVersion: string
  termsAccepted: boolean
  action: PractitionerAction
  userId: string
  listingId: string | null
  screeningPermission: boolean
}

export function practitionerReceipt(
  agreement: Partial<PractitionerAgreement> | null | undefined,
  action: PractitionerAction, userId: string, listingId: string | null
) {
  if (!agreement || !userId || agreement.userId !== userId || agreement.listingId !== listingId ||
      agreement.action !== action || agreement.termsAccepted !== true || agreement.termsVersion !== termsVersion) return null
  const screening = action === 'review' && agreement.screeningPermission === true
  return {
    userId, consentType: 'DATA_PROCESSING' as const,
    consentText: [
      practitionerNotice, 'Terms version ' + termsVersion, practitionerActions[action],
      listingId ? 'Listing ' + listingId : 'New draft',
      action === 'review' ? (screening ? screeningNotice : 'Manual review requested') : '',
    ].filter(Boolean).join('\n'),
    decryptionConsent: false, passwordConsent: false, retentionConsent: false,
  }
}
