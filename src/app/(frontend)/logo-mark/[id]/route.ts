import { isCmsEnabled } from '@/lib/env/cms-switch'
import { logoMark, logoMarkVersion } from '@/server/media/logo-mark'

// Logo mark of a published client's logo (Adi, 2026-11-28): a small PNG whose
// alpha is the logo's ink; the homepage paints it in the theme colour. Only
// logos of published clients are served, and only with the CMS on (Payload
// is loaded lazily through the homepage adapter).
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isCmsEnabled() || !/^\d{1,12}$/.test(id)) return new Response('Not found', { status: 404 })
  const { findPublishedClientLogo } = await import('@/content/adapters/payload/homepage')
  const media = await findPublishedClientLogo(Number(id)).catch(() => null)
  if (!media) return new Response('Not found', { status: 404 })
  const mark = await logoMark(media)
  if (!mark) return new Response('Not found', { status: 404 })
  // The URL carries the media version (?v=…), so the image can be cached for long.
  const versioned = new URL(request.url).searchParams.get('v') === logoMarkVersion(media)
  return new Response(Buffer.from(mark.png, 'base64'), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': versioned ? 'public, max-age=31536000, immutable' : 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
