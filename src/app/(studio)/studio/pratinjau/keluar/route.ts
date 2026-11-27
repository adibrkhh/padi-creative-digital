import { draftMode } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import { safePreviewPath, sameHostRedirect } from '@/lib/preview-path'

// C04: leaves draft preview and returns to the same page, now published.
// Anyone may leave; no sign-in needed.
export async function GET(request: NextRequest) {
  if (!isCmsEnabled()) return new NextResponse(null, { status: 404 })
  ;(await draftMode()).disable()
  return sameHostRedirect(safePreviewPath(request.nextUrl.searchParams.get('path')) ?? '/')
}
