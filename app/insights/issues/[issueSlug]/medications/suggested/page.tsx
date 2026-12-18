'use client'

import InsightMoreInfo from '@/components/InsightMoreInfo'
import { buildDetailBullets } from '@/lib/insights/detail-bullets'
import { useMedicationsContext } from '../MedicationsShell'

export default function MedicationsSuggestedPage() {
  const { extras } = useMedicationsContext()
  const suggestions = extras.suggestedAdditions ?? []

  if (!suggestions.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 text-sm text-gray-700">
        There are no medication topics to discuss here. Ask your doctor about your treatment needs.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {suggestions.map((item, index) => (
        <div key={`${item.title}-${index}`} className="border border-gray-200 bg-white rounded-2xl p-5">
          <h3 className="text-base font-semibold text-gray-900">{item.title}</h3>
          <p className="text-sm text-gray-700 mt-1 leading-relaxed">{item.reason}</p>
          {item.suggestion && (
            <p className="mt-3 text-sm text-helfi-green font-semibold">
              Ask your clinician whether this is appropriate for you. Never use Helfi to choose a dose.
            </p>
          )}
          <InsightMoreInfo
            bullets={buildDetailBullets({
              variant: 'suggested',
              reason: item.reason,
            })}
          />
        </div>
      ))}
      <p className="text-xs text-gray-500 mt-4">
        Ask your doctor or pharmacist before making any changes. Helfi cannot monitor your response.
      </p>
    </div>
  )
}
