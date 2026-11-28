'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { pipeline } from '@/components/studio/crm-labels'
import { accessPool } from '@/server/access/payload-access'
import type { IntakePool } from '@/server/crm/intake'
import { addLeadNote, assignLead, changeLeadStatus, deleteLead, setLeadPriority } from '@/server/crm/leads'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'

// CRM actions. The server re-checks the session and crm.write; the panel
// only hides controls. They return to the list with the side panel open on
// the same enquiry (and the same tab and search), with a fixed status key.
// Every value put in the URL is validated or encoded first.
function backToPanel(formData: FormData, leadId: string, extra: Record<string, string>): string {
  const search = new URLSearchParams()
  const value = (key: string) => String(formData.get(key) ?? '')
  if (pipeline.some((stage) => stage.status === value('tahap'))) search.set('tahap', value('tahap'))
  const cari = value('cari').slice(0, 80)
  if (cari) search.set('cari', cari)
  if (['contact', 'pricing'].includes(value('sumber'))) search.set('sumber', value('sumber'))
  if (/^(me|none|[1-9]\d{0,9})$/.test(value('pj'))) search.set('pj', value('pj'))
  if (['high', 'normal', 'low'].includes(value('prioritas'))) search.set('prioritas', value('prioritas'))
  if (value('tampilan') === 'papan') search.set('tampilan', 'papan')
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

export async function assignLeadAction(formData: FormData) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const leadId = String(formData.get('leadId') ?? '')
  const pool = (payload.db as unknown as { pool?: IntakePool }).pool
  if (!pool) redirect(backToPanel(formData, leadId, { status: 'failed' }))
  const result = await assignLead(pool, actor, { leadId, assignee: String(formData.get('assignee') ?? '') })
  revalidatePath('/studio/crm')
  redirect(backToPanel(formData, leadId, { status: result.ok ? 'assigned' : `assign-${result.reason}` }))
}

export async function setLeadPriorityAction(formData: FormData) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const leadId = String(formData.get('leadId') ?? '')
  const pool = (payload.db as unknown as { pool?: IntakePool }).pool
  if (!pool) redirect(backToPanel(formData, leadId, { status: 'failed' }))
  const result = await setLeadPriority(pool, actor, { leadId, priority: String(formData.get('priority') ?? '') })
  revalidatePath('/studio/crm')
  redirect(backToPanel(formData, leadId, { status: result.ok ? 'prioritized' : `priority-${result.reason}` }))
}

/** O03: permanently deletes one enquiry (privacy request); needs crm.delete. */
export async function deleteLeadAction(formData: FormData) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const leadId = String(formData.get('leadId') ?? '')
  const pool = (payload.db as unknown as { pool?: IntakePool }).pool
  if (!pool) redirect(backToPanel(formData, leadId, { status: 'failed' }))
  const result = await deleteLead(pool, actor, { leadId, confirmName: String(formData.get('confirmName') ?? '') })
  revalidatePath('/studio/crm')
  if (result.ok) {
    // The panel closes: the enquiry no longer exists.
    const back = new URL(backToPanel(formData, '', { status: 'deleted' }), 'http://studio.local')
    redirect(`${back.pathname}${back.search}`)
  }
  redirect(backToPanel(formData, leadId, { status: `delete-${result.reason}` }))
}
