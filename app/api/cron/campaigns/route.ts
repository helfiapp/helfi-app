import { dispatch } from '@/lib/studio-worker'
export const dynamic = 'force-dynamic'
export async function POST(request: Request) {
  const secret = process.env.SCHEDULER_SECRET
  if (!secret || request.headers.get('authorization') !== 'Bearer ' + secret)
    return new Response(null, { status: 401 })
  try {
    return Response.json(await dispatch())
  } catch {
    return new Response(null, { status: 503 })
  }
}
