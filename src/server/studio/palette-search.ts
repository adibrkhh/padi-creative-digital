'use server'

import { statusLabel } from '@/components/studio/crm-labels'
import { accessPool } from '@/server/access/payload-access'
import { listLeads } from '@/server/crm/leads'
import { currentSubject, requireCmsEnabled, studioPayload } from '@/server/studio/runtime'

export interface PaletteLead {
  id: string
  name: string
  hint: string
}

// Studio search: enquiries by name, business, email or WhatsApp digits.
// Checks the session and crm.read on the server (listLeads); returns only
// what the result row shows, at most six.
export async function searchPaletteLeads(query: string): Promise<PaletteLead[]> {
  requireCmsEnabled()
  const text = String(query ?? '').trim().slice(0, 80)
  if (text.length < 2) return []
  const payload = await studioPayload()
  const actor = await currentSubject(payload)
  if (!actor?.active) return []
  const result = await listLeads(accessPool(payload), actor, { query: text, limit: 6 })
  if (!result.ok) return []
  return result.leads.map((lead) => ({
    id: lead.id,
    name: lead.name,
    hint: [lead.organization, statusLabel(lead.status)].filter(Boolean).join(' · '),
  }))
}
