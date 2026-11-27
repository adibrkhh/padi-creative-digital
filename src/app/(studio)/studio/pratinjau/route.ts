import { draftMode } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'
import { can } from '@/domain/access'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import { safePreviewPath, sameHostRedirect } from '@/lib/preview-path'
import { currentSubject, studioPayload } from '@/server/studio/runtime'

// C04 Draft Preview (PRD 12): an editor with content.read opens a public
// page with the latest drafts. Turns on Next.js draft mode for this browser;
// every previewed request re-checks the session (src/content/adapters/
// payload/preview.ts), so preview ends with the studio session.
export async function GET(request: NextRequest) {
  if (!isCmsEnabled()) return new NextResponse(null, { status: 404 })
  const path = safePreviewPath(request.nextUrl.searchParams.get('path'))
  if (!path) return new NextResponse('Alamat pratinjau tidak valid.', { status: 400 })
  const subject = await currentSubject(await studioPayload())
  if (!subject || !subject.active) return sameHostRedirect('/studio/login')
  if (!can(subject, 'content.read')) return sameHostRedirect('/studio?status=forbidden')
  ;(await draftMode()).enable()
  return sameHostRedirect(path)
}
