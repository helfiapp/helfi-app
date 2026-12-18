import React from 'react'
import { Text } from 'react-native'

const emergency = 'In an emergency, call local emergency services now (000 in Australia).'
const notes = 'AI can miss serious problems. It cannot diagnose or judge urgency. Speak to a doctor before making medical decisions.'
const messages = {
  notes: notes + ' ' + emergency,
  reply: 'AI replies can be wrong. Check with a doctor before acting. ' + emergency,
  overview: 'Patterns can be wrong or incomplete. Discuss them with your doctor before acting. ' + emergency,
  medications: 'Interaction checks can miss risks. Ask your doctor or pharmacist before starting, stopping or changing any medicine or dose.',
  supplements: 'Supplements can interact with medicines. Check safety and doses with your doctor or pharmacist before making changes.',
  labs: 'Check values and units against the original report. Ask your doctor to interpret results. Never delay care while waiting for Helfi.',
  nutrition: 'Estimates can miss ingredients and allergens. Check labels or ask the food provider. Follow your clinician’s dietary advice.',
  coach: 'Tips may be wrong or delayed. Helfi does not monitor your safety. Check changes with your doctor. ' + emergency,
  sleep: 'Sleep estimates and alerts can miss problems. They cannot diagnose sleep disorders. Discuss concerns with a doctor. ' + emergency,
  mood: 'These ratings cannot assess mental health or safety. If you may harm yourself or someone else, call local emergency services now.',
  trends: 'Your ratings show only what you recorded. They cannot rule out illness. Talk to a doctor about any concerns.',
}

// Show fixed guidance independently of any text in an AI response or saved record.
export function MedicalNotice({ topic }: { topic: keyof typeof messages }) {
  return (
    <Text style={{ color: '#183929', backgroundColor: '#EDF8F0', borderRadius: 10, padding: 10, fontSize: 14, lineHeight: 20 }}>
      <Text style={{ color: '#267245', fontWeight: '700' }}>Not medical advice. </Text>
      {messages[topic]}
    </Text>
  )
}
