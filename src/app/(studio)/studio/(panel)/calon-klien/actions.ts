'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { markLeadContacted } from '@/server/crm/leads'
import type { IntakePool } from '@/server/crm/intake'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'

// The server re-checks the session and crm.write; the page only hides the
// button. Redirects carry a fixed status key, never user input.
export async function markLeadContactedAction(formData: FormData) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const pool = (payload.db as unknown as { pool?: IntakePool }).pool
  if (!pool) redirect('/studio/calon-klien?status=failed')
  const result = await markLeadContacted(pool, actor, String(formData.get('leadId') ?? ''))
  revalidatePath('/studio/calon-klien')
  redirect(`/studio/calon-klien?status=${result.ok ? 'contacted' : result.reason}`)
}
