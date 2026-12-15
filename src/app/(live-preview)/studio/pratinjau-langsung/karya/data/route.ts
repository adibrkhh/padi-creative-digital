import { NextResponse, type NextRequest } from 'next/server'
import type { MediaDoc } from '@/content/adapters/payload/homepage-mapping'
import { buildWorkPreview, previewMediaIds, relationId } from '@/content/adapters/payload/work-preview'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import { authorizeRequest, deniedResponse } from '@/server/access/request-subject'
import { studioPayload } from '@/server/studio/runtime'

// P07: turns the unsaved Karya form (sent by the live preview on every
// change) into the site's cards and page. content.read is checked on every
// request; nothing is saved. Media is loaded by id; the client name follows
// the visitor rule (published and approved only), as on the site.
const maxBody = 200_000
const validId = (id: string | number) => (typeof id === 'number' ? Number.isInteger(id) && id > 0 : /^\d{1,12}$/.test(id))
const noStore = { 'Cache-Control': 'no-store' }

export async function POST(request: NextRequest) {
  if (!isCmsEnabled()) return new NextResponse(null, { status: 404 })
  const payload = await studioPayload()
  const auth = await authorizeRequest(payload, request.headers, 'content.read')
  if (!auth.ok) return deniedResponse(auth.status)
  const raw = await request.text()
  if (raw.length > maxBody) return NextResponse.json({ error: 'too_large' }, { status: 413 })
  let body: { data?: unknown; locale?: unknown }
  try {
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ error: 'invalid' }, { status: 400 })
  }
  if (!body?.data || typeof body.data !== 'object' || Array.isArray(body.data)) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  const data = body.data as Record<string, unknown>
  const locale = body.locale === 'en' ? 'en' : 'id'

  const ids = previewMediaIds(data).filter(validId).slice(0, 30)
  const media = new Map<string, MediaDoc>()
  if (ids.length) {
    const found = await payload.find({ collection: 'media', where: { id: { in: ids } }, depth: 0, limit: ids.length, pagination: false, overrideAccess: true })
    for (const doc of found.docs) media.set(String(doc.id), doc as unknown as MediaDoc)
  }
  const clientId = relationId(data.client)
  let clientName: string | undefined
  if (clientId !== null && validId(clientId)) {
    const found = await payload.find({ collection: 'clients', where: { id: { equals: clientId } }, depth: 0, limit: 1, overrideAccess: false, locale })
    const name = (found.docs[0] as { name?: unknown } | undefined)?.name
    clientName = typeof name === 'string' && name.trim() ? name.trim() : undefined
  }
  return NextResponse.json(buildWorkPreview(data, media, { chosen: clientId !== null, name: clientName }, locale), { headers: noStore })
}
