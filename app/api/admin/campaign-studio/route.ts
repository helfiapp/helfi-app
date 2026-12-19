import { canRefreshAdminSession, verifyAdminRefreshClaims } from '@/lib/admin-session'
import { prisma } from '@/lib/prisma'
import { changeStudio, studioIndex } from '@/lib/studio'
import { ReviewError } from '@/lib/studio-content'
import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { ZodError } from 'zod'
import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
const answer = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })

async function admin(request: Request) {
  const secret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET
  const header = request.headers.get('authorization')
  if (!secret || !header?.startsWith('Bearer ')) return
  const claims = verifyAdminRefreshClaims(header.slice(7), secret)
  if (!claims || claims.exp * 1000 <= Date.now() || claims.role !== 'SUPER_ADMIN') return
  const account = await prisma.adminUser.findUnique({ where: { id: claims.adminId } })
  if (account && canRefreshAdminSession(claims, account, secret)) return account.id
}

export async function GET(request: Request) {
  if (!(await admin(request))) return answer({ error: 'Admin access required.' }, 401)
  return answer(await studioIndex())
}

export async function POST(request: Request) {
  const actor = await admin(request)
  if (!actor) return answer({ error: 'Admin access required.' }, 401)
  const image = request.headers.get('content-type')?.startsWith('image/')
  const limit = image ? 3145728 : 1200000
  if (Number(request.headers.get('content-length')) > limit) return answer({ error: 'File too large.' }, 413)
  try {
    const bytes = Buffer.from(await request.arrayBuffer())
    if (bytes.length > limit) return answer({ error: 'File too large.' }, 413)
    if (image) {
      const info = await sharp(bytes, { animated: true, limitInputPixels: 60000000 })
        .metadata()
        .catch(() => null)
      if (
        !info?.width ||
        !info.height ||
        !['png', 'jpeg', 'gif', 'webp'].includes(info.format || '') ||
        info.width > 5000 ||
        (info.pageHeight || info.height) > 6000
      )
        return answer({ error: 'Choose a PNG, JPEG, GIF or WebP up to 3 MB.' }, 400)
      const id = randomUUID()
      await prisma.$executeRaw`INSERT INTO "HelfiStudioImage" (id,mime,bytes) VALUES (${id}::uuid,${'image/' + info.format},${bytes})`
      return answer({
        url: 'https://helfi.ai/api/campaign-image/' + id,
        width: info.width,
        height: info.pageHeight || info.height,
      })
    }
    return answer(await changeStudio(JSON.parse(bytes.toString()), actor))
  } catch (e) {
    if (e instanceof ReviewError) return answer({ error: e.message }, 409)
    if (e instanceof ZodError || e instanceof SyntaxError)
      return answer({ error: 'Check the required fields, email addresses and reminder dates.' }, 400)
    return answer({ error: 'Could not complete that action. Refresh before trying again.' }, 500)
  }
}
