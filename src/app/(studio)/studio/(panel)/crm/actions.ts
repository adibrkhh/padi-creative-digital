'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { pipeline } from '@/components/studio/crm-labels'
import { accessPool } from '@/server/access/payload-access'
import type { IntakePool } from '@/server/crm/intake'
import { addLeadNote, changeLeadStatus } from '@/server/crm/leads'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'

// CRM actions. The server re-checks the session and crm.write; the panel
// only hides controls. They return to the list with the side panel open on
// the same enquiry (and the same tab and search), with a fixed status key.
// Every value put in the URL is validated or encoded first.
function backToPanel(formData: FormData, leadId: string, extra: Record<string, string>): string {
  const search = new URLSearchParams()
  const tahap = String(formData.get('tahap') ?? '')
  if (pipeline.some((stage) => stage.status === tahap)) search.set('tahap', tahap)
  const cari = String(formData.get('cari') ?? '').slice(0, 80)
  if (cari) search.set('cari', cari)
  if (/^[1-9]\d{0,18}$/.test(leadId)) search.set('lihat', leadId)
  for (const [key, value] of Object.entries(extra)) search.set(key, value)
  return `/studio/crm?${search.toString()}`
}

export async function changeLeadStatusAction(formData: FormData) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const leadId = String(formData.get('leadId') ?? '')
  const pool = (payload.db as unknown as { pool?: IntakePool }).pool
  if (!pool) redirect(backToPanel(formData, leadId, { status: 'failed' }))
  const result = await changeLeadStatus(pool, actor, { leadId, to: String(formData.get('to') ?? ''), expected: String(formData.get('expected') ?? '') })
  revalidatePath('/studio/crm')
  // On success the panel offers "Batalkan" (back to the previous stage).
  redirect(backToPanel(formData, leadId, result.ok ? { status: 'changed', from: result.from } : { status: result.reason }))
}

export async function addLeadNoteAction(formData: FormData) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const leadId = String(formData.get('leadId') ?? '')
  const result = await addLeadNote(accessPool(payload), actor, { leadId, body: String(formData.get('body') ?? '') })
  revalidatePath('/studio/crm')
  redirect(backToPanel(formData, leadId, { status: result.ok ? 'noted' : `note-${result.reason}` }))
}
