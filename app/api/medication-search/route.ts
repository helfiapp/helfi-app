import { NextRequest, NextResponse } from 'next/server'
import { searchMedicationReferenceNames } from '@/lib/health-intake-review-match'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const headers = { 'Cache-Control': 'no-store' }
  try {
    const query = new URL(request.url).searchParams.get('q')?.trim() || ''
    const results = query.length >= 2 ? await searchMedicationReferenceNames(query, 10) : []
    return NextResponse.json({ results }, { headers })
  } catch {
    return NextResponse.json({ results: [] }, { headers, status: 503 })
  }
}
