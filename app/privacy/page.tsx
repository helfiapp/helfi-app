'use client'

import React from 'react';
import PublicHeader from '@/components/marketing/PublicHeader';
import PublicFooter from '@/components/marketing/PublicFooter';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader />

      {/* Page Title */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-lg md:text-xl font-semibold text-gray-900">Privacy Policy</h1>
          <p className="text-sm text-gray-500 hidden sm:block">How we collect, use, and protect your information</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-8 bg-white mt-8 rounded-lg shadow-sm">
        <div className="prose prose-lg max-w-none">
          <h1 className="text-4xl font-bold text-center mb-2 text-gray-900">Helfi Privacy Policy</h1>
          <p className="text-center text-gray-600 text-lg">Last updated: December 17, 2026</p>
          <p className="text-center text-sm text-gray-500 mb-8">
            Global 22 Pty Ltd trading as Helfi (ACN 620 610 120 · ABN 46 620 610 120 · DUNS 744832520)
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <p className="text-gray-700 leading-relaxed">
              This Privacy Policy explains how Helfi ("we," "us," or "our") collects, uses, discloses, and protects your information when you use our mobile application and associated services (collectively, the "App").
            </p>
            <p className="text-gray-700 leading-relaxed mt-3">
              By using the App, you consent to the practices described in this policy. If you do not agree with this Privacy Policy, do not use the App.
            </p>
          </div>

          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">1. Information We Collect</h2>
              
              <div className="mb-4">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">a. Information You Provide Directly:</h3>
                <ul className="text-gray-700 leading-relaxed space-y-2 list-disc pl-6">
                  <li>Name, email address, gender, age, height, weight, and other demographic data</li>
                  <li>Health goals, daily check-in notes, supplement and medication data</li>
                  <li>Uploaded content you choose to provide (e.g., supplement labels, food photos, journal notes, voice notes, profile photos, and lab reports)</li>
                  <li>Laboratory report PDFs and extracted lab test results (analyte names, values, units, reference ranges, collection dates, accession numbers, and laboratory names)</li>
                  <li>Payment and subscription information</li>
                  <li>Customer support communications</li>
                </ul>
              </div>

              <div className="mb-4">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">b. Automatically Collected Data:</h3>
                <ul className="text-gray-700 leading-relaxed space-y-2 list-disc pl-6">
                  <li>Device information (type, OS version, IP address)</li>
                  <li>App usage logs and activity patterns</li>
                  <li>Error and crash reports</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">c. Data from Wearables & Third-Party Integrations (with your permission):</h3>
                <ul className="text-gray-700 leading-relaxed space-y-2 list-disc pl-6">
                  <li>Supported connected services, such as Fitbit, Garmin Connect, Apple Health, Google Fit, or similar services, if you choose to connect them</li>
                  <li>Health and fitness data from connected services, such as steps, heart rate, distance, sleep, calories, or similar metrics</li>
                </ul>
              </div>

              <div className="mb-4 mt-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">d. Practitioner directory information (for practitioners):</h3>
                <ul className="text-gray-700 leading-relaxed space-y-2 list-disc pl-6">
                  <li>Business name, category, description, and services offered</li>
                  <li>Practice address, service area, and location details</li>
                  <li>Public contact details you choose to display (phone, email, website)</li>
                  <li>Business hours, languages, and listing images</li>
                </ul>
              </div>

              <div className="mb-4 mt-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">User Consent for Report Uploads</h3>
                <p className="text-gray-700 leading-relaxed mb-3">
                  When you upload a laboratory or medical report (for example, a PDF of blood results) and supply any associated password, you explicitly authorise Helfi to temporarily use that password to decrypt the file and extract relevant medical markers.
                </p>
                <ul className="text-gray-700 leading-relaxed space-y-2 list-disc pl-6">
                  <li>The password is never stored, logged, or reused.</li>
                  <li>Once extraction is complete, the structured data is securely stored in encrypted form and the original file is deleted.</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">2. How We Use Your Data</h2>
              <div className="text-gray-700 leading-relaxed mb-3">We use your data to:</div>
              <ul className="text-gray-700 leading-relaxed space-y-2 list-disc pl-6">
                <li>Provide and personalize the App's features</li>
                <li>Deliver AI-generated reports, chat responses, food photo notes, and other AI assistance after you give in-app permission</li>
                <li>Parse, normalize, display, and analyze laboratory test results for your personal use</li>
                <li>Improve app functionality using aggregated or de-identified information where allowed, and only in line with your choices and applicable law</li>
                <li>Process payments and manage subscriptions</li>
                <li>Send reminders, updates, and relevant notifications</li>
                <li>Respond to support requests and inquiries</li>
                <li>Comply with legal obligations and enforce our Terms of Use</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">2a. AI Features and Your Permission</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                Before Helfi sends your information to an AI provider, the App asks for your in-app permission. The usual provider is OpenAI, LLC.
              </p>
              <p className="text-gray-700 leading-relaxed mb-3">
                If you agree, Helfi may send the content you choose to use with AI features, such as typed text, voice audio or transcripts, uploaded photos, notes, food logs, health profile details, and lab report text, to OpenAI, LLC. This is used to create your AI response, report, summary, or analysis inside Helfi.
              </p>
              <p className="text-gray-700 leading-relaxed mb-3">
                For a single food photo, menu, nutrition label or recipe photo, Helfi may separately ask whether Google Gemini can read food details from it. If you agree, Helfi sends Google only that photo. Anything visible in it may be read. OpenAI Sol can take over if needed. You can choose OpenAI only. This permission applies to one upload.
              </p>
              <p className="text-gray-700 leading-relaxed">
                You can decline AI data sharing and still use non-AI tracking features such as food, water, mood, device logs, and account tools. OpenAI, LLC is required to protect the data it processes for Helfi to a level at least equivalent to this Privacy Policy and applicable privacy requirements.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">3. How We Share Your Data</h2>
              <div className="text-gray-700 leading-relaxed mb-3">
                We do not sell your personal data. We only share it as follows:
              </div>
              <ul className="text-gray-700 leading-relaxed space-y-2 list-disc pl-6">
                <li><strong>Service Providers:</strong> For hosting, analytics, payment processing, email delivery, file storage, technical support, and AI processing with OpenAI, LLC after you give in-app permission, or Google Gemini for a food photo you separately approve</li>
                <li><strong>No health-data advertising sale:</strong> We do not sell your personal health data or share it for targeted advertising.</li>
                <li><strong>Legal Requirements:</strong> If required by law, court order, or regulatory request</li>
                <li><strong>Business Transfers:</strong> If Helfi is involved in a merger, acquisition, or sale of assets, your data may be transferred</li>
                <li><strong>With Consent:</strong> We may share data if you provide explicit permission</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">3a. Practitioner listings and public display</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                If you are a practitioner, your listing details are displayed to users so they can find and contact you. This may
                include your business name, services, location, and any public contact information you provide.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Users and practitioners connect directly. Helfi does not manage appointments, payments, or disputes between them.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">4. Data Security</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                We use encryption, secure cloud storage, and access control measures to protect your data. Despite best efforts, no system is completely secure. You use the App at your own risk.
              </p>

              <div className="mt-6 mb-4">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Data Security and Encryption</h3>
                <p className="text-gray-700 leading-relaxed mb-3">
                  We use industry-standard encryption to protect your data both in transit and at rest. All data transmitted between the App and our servers uses TLS 1.2 or higher.
                </p>
                <ul className="text-gray-700 leading-relaxed space-y-2 list-disc pl-6">
                  <li>Uploaded documents (such as laboratory reports or blood test PDFs) are stored securely in encrypted cloud storage.</li>
                  <li>Sensitive health data and structured lab results are encrypted at rest using AES-256-GCM encryption, which is an industry-standard encryption algorithm.</li>
                  <li>Structured health data is encrypted at the field level with unique per-record encryption keys, ensuring that each piece of data has its own encryption key.</li>
                  <li>Data encryption keys are protected using envelope encryption, where keys are encrypted with a master key stored securely in environment variables.</li>
                  <li>We maintain strict access controls — only authorised personnel can access sensitive data, and all access is logged and audited.</li>
                </ul>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <h3 className="text-blue-900 font-semibold mb-2">Laboratory Report Security</h3>
                <ul className="text-blue-800 text-sm space-y-1 list-disc list-inside">
                  <li><strong>TLS in transit:</strong> All data is encrypted during transmission using TLS 1.2 or higher</li>
                  <li><strong>Encryption at rest:</strong> Structured lab data is encrypted using AES-256-GCM with per-record encryption keys</li>
                  <li><strong>Envelope encryption:</strong> Data encryption keys are wrapped using a master encryption key for additional security</li>
                  <li><strong>Secure cloud storage:</strong> Temporary original PDFs are stored only for processing and then deleted after extraction</li>
                  <li><strong>Restricted access:</strong> Only authorized systems and personnel can decrypt and process PDFs</li>
                  <li><strong>Audit logs:</strong> Full audit trail maintained for all processing activities, including uploads, decryption, extraction, and deletion</li>
                  <li><strong>Password handling:</strong> PDF passwords are used only once for decryption and are never stored, logged, or reused</li>
                </ul>
              </div>
              <p className="text-gray-700 leading-relaxed mt-4">
                <strong>Breach notification:</strong> If a breach occurs that may cause harm, Helfi will notify affected users and authorities as required by the Australian Notifiable Data Breaches scheme and other applicable breach-notification laws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">5. Your Rights and Choices</h2>
              <div className="text-gray-700 leading-relaxed mb-3">
                Depending on your location, you may have the right to:
              </div>
              <ul className="text-gray-700 leading-relaxed space-y-2 list-disc pl-6">
                <li>Access the data we hold about you</li>
                <li>Request correction or deletion of your data</li>
                <li>Object to or restrict our data processing</li>
                <li>Withdraw consent at any time (affects future processing only)</li>
                <li>Lodge a complaint with a data protection authority</li>
              </ul>
              <p className="text-gray-700 leading-relaxed mt-3">
                To exercise your rights, contact us at: <a href="mailto:support@helfi.ai" className="text-green-600 hover:text-green-800 font-medium">support@helfi.ai</a>
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">6. International Users</h2>
              <p className="text-gray-700 leading-relaxed">
                We are based in Australia but serve users worldwide. Your information may be processed in countries with different data protection laws. We use service providers in multiple countries and handle international transfers in line with applicable law.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">7. Data Retention and Deletion</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                Helfi deletes original uploaded media and documents (such as photos, voice notes, and PDFs) after extraction. Only structured health data needed for reports is retained.
              </p>
              <ul className="text-gray-700 leading-relaxed space-y-2 list-disc pl-6 mb-3">
                <li>Structured health data is retained until you delete your account or request deletion.</li>
                <li>Any local copies kept on your own device may be removed if you clear browser/app storage data.</li>
                <li>System audit logs are maintained for security and compliance purposes. We retain audit logs as necessary to comply with legal obligations and for security monitoring.</li>
                <li>You can request data deletion or export at any time via in-app settings or by contacting us at <a href="mailto:support@helfi.ai" className="text-green-600 hover:text-green-800 font-medium">support@helfi.ai</a></li>
              </ul>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-4">
                <h3 className="text-gray-900 font-semibold mb-2">Laboratory Report Retention</h3>
                <ul className="text-gray-700 text-sm space-y-1 list-disc list-inside">
                  <li><strong>Structured data:</strong> Lab values are retained until account deletion or until you request deletion</li>
                  <li><strong>Original PDFs:</strong> Deleted immediately after extraction</li>
                  <li><strong>Consent records:</strong> Retained for compliance and audit purposes</li>
                  <li><strong>Audit events:</strong> Retained for security monitoring and compliance with legal requirements</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">8. Children's Privacy</h2>
              <p className="text-gray-700 leading-relaxed">
                The App is not intended for users under the age of 18. We do not knowingly collect data from anyone under 18. If we become aware of such data, we will delete it immediately.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">9. Cookies & Tracking Technologies</h2>
              <p className="text-gray-700 leading-relaxed">
                We may use cookies or similar technologies for app functionality, usage analytics, and performance measurement. You can adjust available cookie, analytics, and tracking settings through the App, your browser, or your device settings.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">10. Changes to This Policy</h2>
              <p className="text-gray-700 leading-relaxed">
                We may update this Privacy Policy from time to time. Material changes will be notified within the App or via email. Continued use of the App after changes are posted constitutes your acceptance.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b-2 border-green-500 pb-2">11. Contact Us</h2>
              <div className="text-gray-700 leading-relaxed">
                <p className="mb-2">For questions about this Privacy Policy or your personal data, contact:</p>
                <p><strong>Email:</strong> <a href="mailto:support@helfi.ai" className="text-green-600 hover:text-green-800 font-medium">support@helfi.ai</a></p>
                <p><strong>Company:</strong> Global 22 Pty Ltd trading as Helfi (ACN 620 610 120 · ABN 46 620 610 120 · DUNS 744832520)</p>
                <p><strong>Privacy contact:</strong> <a href="mailto:support@helfi.ai" className="text-green-600 hover:text-green-800 font-medium">support@helfi.ai</a></p>
              </div>
            </section>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mt-12">
            <p className="text-gray-700 leading-relaxed font-medium">
              By using Helfi, you confirm that you have read, understood, and agreed to the terms of this Privacy Policy.
            </p>
          </div>

          <div className="text-center mt-8 pt-8 border-t border-gray-200">
            <p className="text-gray-600">
              For questions or concerns about your privacy, please contact us at: <a href="mailto:support@helfi.ai" className="text-green-600 hover:text-green-800 font-medium">support@helfi.ai</a>
            </p>
          </div>
        </div>
      </div>
      <PublicFooter />
    </div>
  );
} 
