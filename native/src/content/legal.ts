export type LegalSubsection = {
  title: string
  paragraphs?: string[]
  bullets?: string[]
}

export type LegalSection = {
  title: string
  paragraphs?: string[]
  bullets?: string[]
  subsections?: LegalSubsection[]
}

export type LegalDoc = {
  title: string
  lastUpdated: string
  companyLine: string
  intro: string[]
  sections: LegalSection[]
  closingNote?: string
  contactEmail?: string
  extraContactLines?: string[]
}

const companyLine = 'Global 22 Pty Ltd trading as Helfi (ACN 620 610 120 · ABN 46 620 610 120)'
const contactEmail = 'support@helfi.ai'
export const signupTermsVersion = '2026-12-18'
const lastUpdated = '18 December 2026'

export const termsOfUse: LegalDoc = {
  title: 'Helfi Terms of Use',
  lastUpdated, companyLine, contactEmail,
  intro: [
    'Helfi provides general information and personal tracking for adults. It does not provide medical advice, diagnosis, treatment or emergency care. No clinician is monitoring your entries.',
    'If you may be in danger, including risk of self-harm, call your local emergency number immediately (000 in Australia, 911 in the US). Do not wait for a reply, alert or report.',
  ],
  sections: [
    {
      title: '1. Medical disclaimer',
      paragraphs: [
        'Our website, apps, articles, chat, voice assistant, notifications, summaries and downloadable reports are educational tools. Using them creates no clinician–patient relationship with Helfi. Always ask a qualified health professional about your circumstances. Never delay care or disregard their advice because of something you read or hear here.',
        'AI and automated tools may give confident but incorrect answers, miss serious conditions, invent details or rely on incomplete, outdated or incorrectly transcribed information. An answer, a score, a reassuring result or the absence of a warning does not establish that you are safe.',
      ],
      bullets: [
        'Symptoms, images and mood entries cannot confirm or rule out illness, assess urgency reliably or provide crisis support. Seek prompt professional care for worrying, persistent or worsening symptoms.',
        'Check extracted results, dates, units and reference ranges against the original laboratory report. Review abnormal results and follow-up instructions directly with the ordering clinician.',
        'Interaction checks may miss dangerous combinations. Never start, stop, substitute or adjust medicines, doses, supplements or treatment based on Helfi. Check with your doctor or pharmacist first.',
        'Food identification, labels, ingredients, calories, exercise, hydration and targets are estimates. Do not use them for allergy safety, medical diets, insulin dosing or fluid restrictions. Check ingredients and cross-contact with the supplier and follow your care plan.',
        'Wearables can be inaccurate and reminders can fail. Keep independent records and reminders for important care. Discuss new diet or exercise plans with your clinician, especially during pregnancy or if you have a health condition.',
      ],
    },
    {
      title: '2. Your agreement and account',
      paragraphs: [
        'These terms apply between you and Global 22 Pty Ltd when you accept them for the Helfi website, apps or related services. Read them before registering. If you disagree, do not sign up. The Privacy Policy explains how we handle information. Accepting these terms does not give us separate permission for AI sharing.',
        'You must be at least 18. Use accurate information, check entries and voice actions before relying on them, safeguard your sign-in details and promptly report unauthorised access. Only submit information you are entitled to provide. Keep other people’s identifying and health information out of uploads.',
        'Do not use Helfi for clinical decisions, to treat someone else, to impersonate others, to disrupt the service, to bypass security or to access someone else’s data. Follow applicable laws, including export restrictions.',
      ],
    },
    {
      title: '3. Plans, renewals and refunds',
      paragraphs: [
        'Some features are free or include a limited allowance. Check the cost, currency, billing interval, credits and any trial or introductory period before purchase. Subscriptions renew automatically at the disclosed rate unless cancelled before renewal. Monthly credits refresh each month and do not roll over. Purchased top-ups are valid for 12 months, subject to any longer period required by law. AI features may use credits even if you disagree with an estimate.',
        'Cancel through Helfi web Billing, Apple subscriptions or Google Play subscriptions, wherever you bought the plan. Cancellation stops future renewals. You normally keep access until the paid period ends. Removing the app or deleting a Helfi account may not cancel a store subscription. Cancel separately before deleting your account.',
        'For a billing error or refund, contact support@helfi.ai or request a refund through the store you paid. Change-of-mind refunds depend on the purchase terms and applicable law. Store procedures and credit expiry never limit a legal right to a remedy.',
      ],
    },
    {
      title: '4. Practitioners, promotions and external services',
      paragraphs: [
        'Practitioners are independent. Location, relevance, listing details and paid boosts may affect placement. A listing, match, verification label or advertisement is no guarantee of clinical suitability, registration or results. Verify qualifications, fees and insurance directly. You arrange care and payment with the practitioner. External services have their own terms and privacy practices.',
        'Practitioners must maintain required registrations and insurance, keep listings accurate, protect enquiries and comply with professional and advertising rules. They are responsible for the care they provide. Listing subscriptions and boosts buy visibility, with no guarantee of enquiries, bookings or income. Affiliate promotions are also subject to the Affiliate Program Terms.',
      ],
    },
    {
      title: '5. Your content and our software',
      paragraphs: [
        'You retain rights to your content. You give us and our service providers a limited, non-exclusive, royalty-free permission to host, copy, process and transmit it where needed to run, secure and support your chosen services, including displaying information you choose to make public. This permission ends when the content is removed, except for lawful retention described in our Privacy Policy.',
        'Only upload your own reports. If you supply a document password, you authorise verification and decryption for that upload only. Keep your original records. If you export or share a report, check its accuracy, recipient and privacy first.',
        'We and our licensors retain the software, design and published content. You may use the service for its intended purposes, keep personal copies of reports and share them with your care team. Do not resell, scrape or redistribute protected material without permission or legal authority.',
      ],
    },
    {
      title: '6. Consumer rights come first',
      paragraphs: [
        'Nothing in these terms excludes, restricts or changes rights, guarantees, remedies or liabilities that the law does not allow us to limit. This includes Australian Consumer Law guarantees of due care and skill, fitness for a disclosed purpose where applicable, and supply within a reasonable time when no time is set.',
        'Depending on the failure, you may be entitled to have it fixed, cancel, obtain a refund or receive compensation for reasonably foreseeable loss. These rights apply to every section, including the medical disclaimer, liability limits and indemnity.',
      ],
    },
    {
      title: '7. Responsibility for losses',
      paragraphs: [
        'We do not promise specific health outcomes, error-free results or uninterrupted access. To the extent permitted by law, we exclude liability for loss that was not reasonably foreseeable, and for business losses such as lost profits from commercial reliance on personal wellness tools.',
        'Where the law allows, each party is responsible only to the extent it caused the loss. This includes losses arising from inaccurate inputs, use contrary to a clear warning, independent third-party acts or events beyond reasonable control. We remain responsible for our own conduct, including failure to take reasonable precautions. Each party should take reasonable steps to minimise loss.',
        'No exclusion here applies to fraud, wilful misconduct, death or personal injury resulting from our negligence, or any non-excludable duty, including under privacy law.',
      ],
    },
    {
      title: '8. Limited indemnity for business users',
      paragraphs: [
        'If you use Helfi in business as a practitioner, advertiser or affiliate, you agree to reimburse Global 22 Pty Ltd and its officers and staff for reasonable, documented losses and legal costs on third-party claims only to the extent directly caused by your unlawful advertising, negligent professional services, infringement of another person’s rights or deliberate misuse of their data.',
        'This does not apply to personal use, our share of fault, amounts we could reasonably have avoided or rights protected by law. We must promptly notify you, give you a fair opportunity to participate in the defence and minimise costs. Payment is limited to amounts finally awarded or settled with your written agreement. You do not have to take over our defence.',
      ],
    },
    {
      title: '9. Access, changes and ending your account',
      paragraphs: [
        'You can stop using Helfi and request account deletion in Account Settings or through support. Export records you need first. Practitioners can manage listings in their portal.',
        'We may restrict access where reasonably necessary to address a serious breach, safety threat, fraud or legal requirement. Where practicable we will explain why, allow you to correct the problem and consider a review request. Urgent protective action may come first.',
        'We may make reasonable changes for legal, safety or service needs. We will give notice of significant changes before they apply where practicable, seek agreement where required and let you cancel before an adverse change takes effect. Changes do not remove accrued rights. Neither party may transfer this agreement in a way that materially reduces the other’s rights without consent.',
      ],
    },
    {
      title: '10. Complaints and governing law',
      paragraphs: [
        'Contact support@helfi.ai with the issue and the outcome you seek. Please avoid sending medical records by ordinary email. You may also go to a regulator, tribunal or court with jurisdiction. No compulsory arbitration, class action waiver or exclusive venue applies.',
        'Victorian law, Australia, governs these terms subject to mandatory rights and local laws that apply where you live. If a provision is unenforceable, the rest continues to the extent it can operate fairly and lawfully.',
      ],
    },
  ],
}

export const privacyPolicy: LegalDoc = {
  title: 'Helfi Privacy Policy',
  lastUpdated, companyLine, contactEmail,
  intro: [
    'Global 22 Pty Ltd, trading as Helfi in Victoria, Australia, handles your information when you use our website, apps, directory, affiliate program or support. Contact our privacy team at support@helfi.ai.',
    'Health information is sensitive. Choose what you record. Reading this notice or accepting our terms does not give blanket permission to use your health information. We ask for permission where required. AI sharing is a separate choice.',
  ],
  sections: [
    {
      title: '1. Information and sources',
      bullets: [
        'From you and your sign-in provider we receive account identifiers, contact details, profile photos, sign-in and verification information, preferences and permission records.',
        'Your optional records can include age, sex, height, weight, goals, symptoms, conditions, allergies, medicines, supplements, mental health, mood, reproductive or sexual health information, journal entries, meals, movement, sleep, measurements and check-ins.',
        'Uploads and conversations can include photos, labels, audio, transcripts, typed questions, documents and health reports. Files can reveal names, locations and other details. Lab records may include results, units, reference ranges, dates, accession numbers and laboratory details.',
        'Connected devices and services such as Apple Health, Fitbit and Garmin can supply permitted activity, workout and wellness information. Available fields depend on the integration. Apple Health activity access covers selected steps, distance and active calories.',
        'We generate estimates, inferred health interests, summaries, trends, suggested questions, interaction flags, reports and chat histories from the information available to the feature.',
        'We receive account activity, IP address, browser and device information, notification identifiers, approximate location, session and referral identifiers, searches, diagnostics, errors and security logs. A directory search may reveal a health interest. Location features may use precise location if you allow access.',
        'Payment and app store providers supply transaction references, purchase, refund and subscription status. We also keep credit usage, support messages and attachments, practitioner profile and listing details, affiliate applications, referrals and payout records.',
      ],
    },
    {
      title: '2. Why we collect and use it',
      paragraphs: [
        'We use account and device details to sign you in, protect accounts, handle support and deliver reminders. We use your chosen health details to store and synchronise entries, calculate targets, display history and provide the reports, searches and insights you request. We use purchase records for billing, credits and fraud prevention.',
        'We also use information to fix problems, measure performance, meet legal obligations and resolve disputes. Where allowed, we use aggregated or de-identified information to improve features. We do not sell personal information or share personal health information for targeted advertising.',
        'You can browse public pages without an account. Without account details we cannot provide private tracking. Missing inputs can make estimates less useful. Declining a device, location, microphone, photo or AI permission may prevent that particular feature from working. You may still use ordinary non-AI tracking without AI permission.',
      ],
    },
    {
      title: '3. AI features and your choices',
      paragraphs: [
        'With your in-app AI permission, OpenAI, LLC may process typed text, audio, transcripts, images, notes, food logs, profile and health details, relevant history and lab report text to produce answers, extractions, estimates and reports. A request may include saved context as well as your latest message. Check what appears in uploads before sending.',
        'Where offered, Google Gemini can read a single food, menu, nutrition label or recipe photo only with your separate permission for that upload. Only that photo goes to Google for this feature. Anything visible can be read. OpenAI Sol can take over if needed. You can choose OpenAI only.',
        'Withdraw AI permission in Settings to stop future AI processing, including weekly AI reports. This does not recall information already processed or delete saved results. Ask us to delete those separately. Service providers may keep limited processing and security records under their own retention arrangements.',
      ],
    },
    {
      title: '4. Automated decisions and recommendations',
      paragraphs: [
        'Software uses your measurements, symptoms, images, medicine lists, lab results, logs, activity and goals to calculate targets, flag possible risks, select tips and prepare summaries. These outputs may inform your choices and can be wrong. They are not medical advice. Ask a health professional to review them before acting.',
        'Account, purchase, subscription, usage and security records can automatically determine sign-in checks, feature access and credit deductions. Location, search terms, listing details and paid boosts may affect directory ranking. We may check a practice name and address with Google Places. With separate permission and AI sharing enabled, OpenAI may assess public practice details and verification signals for automatic listing approval or referral to a person. You can choose human review. Affiliate applications may be automatically approved or sent for human review based on promotion details and screening results where screening is enabled.',
        'If an automated outcome seems wrong, contact support@helfi.ai to request human review or correction. Do not wait for support if you need medical attention.',
      ],
    },
    {
      title: '5. Who receives information',
      bullets: [
        'Authorised staff and providers for hosting, databases, storage, security, diagnostics, communications, support and AI processing receive information relevant to their work. These include Amazon Web Services for hosting and file storage, Cloudinary for images, Resend for email, Upstash for scheduling, OpenAI and, for separately approved food photos, Google. Nutrition, barcode, recipe, mapping and search services may receive queries, product codes, links or location details.',
        'Apple, Google and Stripe process relevant sign-in, purchases, subscriptions or payouts. Their own policies may also apply. Connected services receive the information needed to authorise and maintain your connection.',
        'Practitioner listings, images, locations and public contact details can be viewed and copied by others. Information you send to a practitioner goes to that independent practice. Affiliate reports concern referrals and commissions. Do not put health information into public listings or affiliate forms.',
        'Reports, reminders and support replies can go to your account email or device. Weekly emails may include health summaries. Others with access to your inbox, notifications, downloads or device may see them. Check recipients before forwarding or sharing.',
        'We may disclose information at your direction, where required or authorised by law, or in a lawful business transfer subject to applicable safeguards.',
      ],
    },
    {
      title: '6. International processing',
      paragraphs: [
        'Helfi operates from Australia. Hosting includes Sydney, Australia. Providers may process or access data overseas, particularly in the United States for cloud, AI, payment and communications services. Other locations may depend on the service, its subcontractors and your location. Local protections may differ. Ask us for current information about providers and locations.',
        'We take reasonable steps to protect overseas disclosures, including through provider selection, access restrictions and contractual arrangements where required. This notice does not ask you to waive protections for overseas disclosure.',
      ],
    },
    {
      title: '7. Storage, security and deletion',
      paragraphs: [
        'We use safeguards such as encryption, account checks and restricted access. No system is completely secure. Report suspected misuse promptly. We assess incidents and notify affected people and authorities when required by applicable breach notification laws.',
        'Your account and saved records generally remain while you use the service, until you remove them or request deletion. Photos, support attachments, messages and results can remain with the relevant record. Anyone with a working shared image link may be able to view it, including profile images and older label photos. Keep links private and report unintended access promptly. Some files have shorter cleanup periods. Food analysis can temporarily use an encrypted working copy. You can choose to save a smaller encrypted photo in the food diary on the web and in the apps. It expires seven days after upload. The meal and nutrition history remain. Cleanup runs daily and may be delayed. Older photos and backup versions may remain in restricted storage. Choosing to save a medical image note is separate and includes its image. Contact support to request removal or check the status of a photo.',
        'For protected lab files, the supplied password is used to verify and open that upload. A salted verification value can be stored with the report, not the readable password. We attempt to remove the original after successful extraction. A failed upload or cleanup may leave a file pending removal. Extracted results and upload history are separate records. Contact us if cleanup fails.',
        'Delete your account in Account Settings or contact us for help. Disconnecting a service stops new imports but does not automatically erase existing records. Copies you saved, sent or exported and records held independently by others may remain.',
        'After deletion, limited billing, audit, consent, security or dispute records may remain as legally required or permitted for those purposes. Backups and earlier file versions may persist until rotation, subject to legal deletion deadlines. Some diagnostic logs have no automatic expiry. They can include account details and may require manual removal. We delete or de-identify information when no longer needed unless we must keep it.',
      ],
    },
    {
      title: '8. Cookies, messages and device settings',
      paragraphs: [
        'We use cookies and local storage for sign-in, security, preferences, saved drafts, usage measurement and referral attribution. Affiliate links may set identifiers for 30 days. You can limit cookies or clear local data in your browser. This may sign you out or remove unsynced entries.',
        'Use app and device settings to control reminders, notifications, connected services and permissions. Opt out of promotional email using its unsubscribe option or contact us. Necessary account and security messages may still be sent.',
      ],
    },
    {
      title: '9. Access, correction and complaints',
      paragraphs: [
        'Ask for access, a copy, correction, deletion or withdrawal of consent through available account controls or email support@helfi.ai. Depending on local law you may also restrict or object to use, request portability or appeal a refusal. We may need to verify identity. Do not email passwords or full medical reports.',
        'For a privacy complaint, tell us what happened and how you would like it resolved. We will acknowledge it, investigate, explain the outcome and aim to respond within 30 days or sooner if required. If we cannot fulfil a request, we will explain the reason and available review options where permitted.',
        'You can contact the Office of the Australian Information Commissioner (oaic.gov.au), Victoria’s Health Complaints Commissioner (hcc.vic.gov.au) or your local privacy authority. Contact us for a free copy of this policy or an accessible format.',
      ],
    },
    {
      title: '10. Age and policy updates',
      paragraphs: [
        'Helfi accounts are for people aged 18 and over. If you believe a child has supplied information, contact us so we can investigate, restrict use and arrange removal where appropriate.',
        'We will date revisions and notify you of material changes through Helfi or email. We will ask for fresh permission where required before using information for a new purpose.',
      ],
    },
  ],
}
