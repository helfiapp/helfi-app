export const reportConsentVersion = '2026-12-18'
export const reportConsent = 'I consent to Helfi processing my uploaded files and storing the extracted lab results in my account. Helfi will try to remove the original after extraction. If cleanup fails, I may need to retry.'
export const passwordConsentText = 'I authorise Helfi to verify and open this upload using the supplied password. Helfi stores a verification value with the report, not the readable password.'
export function reportPermissionText(protectedFile: boolean) {
  return [reportConsentVersion, reportConsent, ...(protectedFile ? [passwordConsentText] : [])].join(' ')
}
