import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function GET(_: Request, { params }: { params: { id: string } }) {
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(params.id))
    return new Response(null, { status: 404 })
  const [img] = await prisma.$queryRaw<
    { mime: string; bytes: Buffer }[]
  >`SELECT mime,bytes FROM "HelfiStudioImage" WHERE id=${params.id}::uuid`
  if (!img) return new Response(null, { status: 404 })
  return new Response(new Uint8Array(img.bytes), {
    headers: {
      'Content-Type': img.mime,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  })
}
