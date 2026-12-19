import { NextResponse } from 'next/server'
import { canRefreshAdminSession, verifyAdminRefreshClaims } from '@/lib/admin-session'
import { prisma } from '@/lib/prisma'
import { deliveryStatus, type Detail } from '@/lib/campaign-events'

export const dynamic = 'force-dynamic'

type Attempt = {
  id: string; recipient: string; subject: string; campaign: string; startedAt: Date
  accepted: boolean; failed: boolean; events: Detail[]; stop: string | null
}

export async function GET(request: Request) {
  const auth = request.headers.get('authorization')
  const secret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET
  const claims = secret && auth?.startsWith('Bearer ') && verifyAdminRefreshClaims(auth.slice(7), secret)
  if (!secret || !claims || claims.exp * 1000 <= Date.now() || claims.role !== 'SUPER_ADMIN') {
    return new Response(null, { status: 401 })
  }
  const admin = await prisma.adminUser.findUnique({ where: { id: claims.adminId } })
  if (!admin || !canRefreshAdminSession(claims, admin, secret)) return new Response(null, { status: 403 })

  const page = Number(new URL(request.url).searchParams.get('page') || 0)
  if (!Number.isSafeInteger(page) || page < 0 || page > 100000) return new Response(null, { status: 400 })
  const rows = await prisma.$queryRaw<Attempt[]>`
    SELECT m.id, recipient, subject, campaign, "startedAt", receipt IS NOT NULL AS accepted, failed,
      (SELECT reason FROM "HelfiCampaignStop" WHERE address = encode(sha256(convert_to(recipient,'UTF8')), 'hex')) AS stop,
      COALESCE((SELECT json_agg(json_build_object('kind', kind, 'at', at, 'label', label) ORDER BY at)
        FROM "HelfiCampaignEvent" WHERE message = m.id), '[]') AS events
    FROM "HelfiCampaignMessage" m ORDER BY "startedAt" DESC, m.id LIMIT 201 OFFSET ${page * 200}`
  return NextResponse.json({
    more: rows.length > 200,
    messages: rows.slice(0, 200).map(({ accepted, failed, ...row }) => ({
      ...row, status: deliveryStatus(row.events, accepted, failed),
    })),
  }, { headers: { 'Cache-Control': 'private, no-store' } })
}
