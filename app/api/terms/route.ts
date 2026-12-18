import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { termsNotice, termsVersion } from '@/lib/terms-version'

export const dynamic = 'force-dynamic'
const respond = (body: object, status = 200) => NextResponse.json(body, {
  status, headers: { 'Cache-Control': 'private, no-store' },
})

// Record the version shown at Health Setup. This is not a grant of AI permission.
const receipt = (userId: string) => ({
  userId, consentType: 'DATA_PROCESSING' as const, consentText: termsNotice,
})

export async function GET() {
  const userId = (await getServerSession(authOptions))?.user?.id
  if (!userId) return respond({ accepted: false }, 401)
  const record = await prisma.consentRecord.findFirst({ where: receipt(userId), select: { id: true } })
  return respond({ userId, version: termsVersion, accepted: Boolean(record) })
}

export async function POST(request: Request) {
  const userId = (await getServerSession(authOptions))?.user?.id
  if (!userId) return respond({ accepted: false }, 401)
  if (request.headers.get('sec-fetch-site') === 'cross-site' ||
      request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return respond({ accepted: false }, 403)
  }
  const body = await request.json().catch(() => null)
  if (body?.userId !== userId || body?.version !== termsVersion || body?.accepted !== true) {
    return respond({ accepted: false }, 400)
  }
  const where = receipt(userId)
  if (!(await prisma.consentRecord.findFirst({ where, select: { id: true } }))) {
    await prisma.consentRecord.create({
      data: { ...where, decryptionConsent: false, passwordConsent: false, retentionConsent: false },
    })
  }
  return respond({ userId, version: termsVersion, accepted: true })
}
