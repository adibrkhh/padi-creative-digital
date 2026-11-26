'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { accessPool } from '@/server/access/payload-access'
import type { IntakePool } from '@/server/crm/intake'
import { addLeadNote, changeLeadStatus } from '@/server/crm/leads'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'

// CRM actions. The server re-checks the session and crm.write; pages only
// hide controls. Redirects go to fixed pages with fixed status keys; the
// lead id is validated before it is put in a URL.
const leadPage = (leadId: string) => (/^[1-9]\d{0,18}$/.test(leadId) ? `/studio/crm/${leadId}` : '/studio/crm')

export async function changeLeadStatusAction(formData: FormData) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const leadId = String(formData.get('leadId') ?? '')
  const pool = (payload.db as unknown as { pool?: IntakePool }).pool
  if (!pool) redirect(`${leadPage(leadId)}?status=failed`)
  const result = await changeLeadStatus(pool, actor, { leadId, to: String(formData.get('to') ?? ''), expected: String(formData.get('expected') ?? '') })
  revalidatePath('/studio/crm')
  revalidatePath(leadPage(leadId))
  // On success the page offers "Batalkan" (back to the previous stage).
  redirect(result.ok ? `${leadPage(leadId)}?status=changed&from=${result.from}` : `${leadPage(leadId)}?status=${result.reason}`)
}

export async function addLeadNoteAction(formData: FormData) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const leadId = String(formData.get('leadId') ?? '')
  const result = await addLeadNote(accessPool(payload), actor, { leadId, body: String(formData.get('body') ?? '') })
  revalidatePath(leadPage(leadId))
  redirect(`${leadPage(leadId)}?status=${result.ok ? 'noted' : `note-${result.reason}`}#catatan`)
}
