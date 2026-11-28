import { NextResponse } from 'next/server'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import type { IntakePool } from '@/server/crm/intake'
import { copyLeadData } from '@/server/crm/leads'
import { currentSubject, studioPayload } from '@/server/studio/runtime'

// O03: a copy of everything stored about one enquiry, for that person's
// privacy request. crm.delete only; recorded in the audit log. Never cached.
const refuse = (status: number, text: string) => new NextResponse(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } })

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isCmsEnabled()) return new NextResponse(null, { status: 404 })
  const payload = await studioPayload()
  const actor = await currentSubject(payload)
  if (!actor || !actor.active) return refuse(401, 'Masuk ke PAdi Studio terlebih dahulu.')
  const pool = (payload.db as unknown as { pool?: IntakePool }).pool
  if (!pool) return refuse(503, 'Database belum siap. Coba lagi.')
  const { id } = await params
  const result = await copyLeadData(pool, actor, id)
  if (!result.ok) return result.reason === 'forbidden' ? refuse(403, 'Akun Anda tidak memiliki izin Salin & hapus data leads.') : refuse(404, 'Calon klien tidak ditemukan.')
  return new NextResponse(JSON.stringify(result.copy, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="data-calon-klien-${id}.json"`,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}
