import { NextRequest, NextResponse } from 'next/server'
import { CreditManager } from '@/lib/credit-system'
import { getWeeklyReportState, setWeeklyReportsEnabled } from '@/lib/weekly-health-report'
import { getWeeklyReportRequestUser, isWeeklyReportHealthSetupComplete } from '@/lib/weekly-report-request-auth'
import { hasAiSharingConsent } from '@/lib/ai-consent'

export async function GET(request: NextRequest) {
  const requestUser = await getWeeklyReportRequestUser(request)
  if (!requestUser?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const state = await getWeeklyReportState(requestUser.id)
  return NextResponse.json({
    reportsEnabled: state?.reportsEnabled ?? false,
    reportsEnabledAt: state?.reportsEnabledAt ?? null,
    nextReportDueAt: state?.nextReportDueAt ?? null,
    lastStatus: state?.lastStatus ?? null,
  })
}

export async function POST(request: NextRequest) {
  const requestUser = await getWeeklyReportRequestUser(request)
  if (!requestUser?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const enabled = typeof body?.enabled === 'boolean' ? body.enabled : null
  if (enabled === null) {
    return NextResponse.json({ error: 'invalid_payload' }, { status: 400 })
  }

  if (enabled) {
    if (!(await hasAiSharingConsent(requestUser.id))) {
      return NextResponse.json({ error: 'Please allow AI help before turning on weekly AI reports.', code: 'ai_consent_required' }, { status: 403 })
    }
    const healthSetupComplete = await isWeeklyReportHealthSetupComplete(requestUser.id)
    if (!healthSetupComplete) {
      return NextResponse.json({ error: 'health_setup_required' }, { status: 403 })
    }

    // Enforce paid access: require either a premium plan or available credits.
    const cm = new CreditManager(requestUser.id)
    const wallet = await cm.getWalletStatus().catch(() => null)
    if (!wallet) return NextResponse.json({ error: 'wallet_unavailable' }, { status: 503 })
    const totalAvailable = wallet.totalAvailableCents ?? 0
    const hasCredits = Number.isFinite(totalAvailable) && totalAvailable > 0
    const hasPlan = !!wallet?.plan
    if (!hasPlan && !hasCredits) {
      return NextResponse.json({ error: 'insufficient_credits' }, { status: 402 })
    }
  }

  // A purchase may start a first schedule, but it is not a user request
  // to override a previous opt-out. Older web builds omit the source.
  let checkout = body?.source === 'checkout'
  const referrer = request.headers.get('referer')
  if (referrer) {
    try { checkout ||= /^\/billing(?:\/|$)/.test(new URL(referrer).pathname) } catch {}
  }
  const state = await setWeeklyReportsEnabled(requestUser.id, enabled, {
    scheduleFrom: new Date(),
    explicit: !checkout,
  })

  return NextResponse.json({
    reportsEnabled: state?.reportsEnabled ?? false,
    reportsEnabledAt: state?.reportsEnabledAt ?? null,
    nextReportDueAt: state?.nextReportDueAt ?? null,
    lastStatus: state?.lastStatus ?? null,
  })
}
