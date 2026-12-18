'use client';

import React, { useState } from 'react';
import { passwordConsentText, reportConsent, reportConsentVersion } from '@/lib/report-consent';

interface ConsentGateProps {
  onConsent: (consent: ConsentData | null) => void;
  isPasswordProtected: boolean;
}

export interface ConsentData {
  version: string;
  processingConsent: boolean;
  decryptionConsent: boolean;
  passwordConsent: boolean;
  retentionConsent: boolean;
}

export default function ConsentGate({ onConsent, isPasswordProtected }: ConsentGateProps) {
  const [processing, setProcessing] = useState(false);
  const [password, setPassword] = useState(false);
  const canProceed = processing && (!isPasswordProtected || password);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canProceed) return;
    onConsent({
      version: reportConsentVersion,
      processingConsent: true,
      decryptionConsent: isPasswordProtected && password,
      passwordConsent: isPasswordProtected && password,
      retentionConsent: false,
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-5 max-w-2xl mx-auto text-gray-900">
      <h2 className="text-xl font-bold mb-3">Permission to process your report</h2>
      <p className="text-sm mb-4">Only upload your own records. Keep your original. AI sharing requires separate permission.</p>
      <label className="flex items-start gap-3 mb-4">
        <input type="checkbox" checked={processing} className="mt-1 h-5 w-5 shrink-0 accent-[#267245]"
          onChange={e => { setProcessing(e.target.checked); onConsent(null); }} />
        <span>{reportConsent}</span>
      </label>
      {isPasswordProtected && (
        <label className="flex items-start gap-3 mb-4">
          <input type="checkbox" checked={password} className="mt-1 h-5 w-5 shrink-0 accent-[#267245]"
            onChange={e => { setPassword(e.target.checked); onConsent(null); }} />
          <span>{passwordConsentText}</span>
        </label>
      )}
      <form onSubmit={handleSubmit}>
        <button
          type="submit"
          disabled={!canProceed}
          className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
            canProceed
              ? 'bg-[#267245] hover:bg-green-900 text-white'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {canProceed ? 'I Consent - Continue' : 'Please accept required consents'}
        </button>
      </form>

      <p className="text-xs text-gray-500 mt-4 text-center">
        Read our{' '}
        <a href="/terms" className="text-green-600 hover:underline">
          Terms of Use
        </a>{' '}
        and{' '}
        <a href="/privacy" className="text-green-600 hover:underline">
          Privacy Policy
        </a>
        .
      </p>
    </div>
  );
}
