// CRM lead reads and the first pipeline step (F05/P04). Every function checks
// the actor's permission itself (crm.read / crm.write), so a caller cannot
// skip it. The full pipeline board, notes and assignment are O01.
import { can, type AccessSubject } from '../../domain/access'
import type { LeadServiceKey, LeadSource, LeadStatus } from '../../domain/crm/lead'
import type { SqlQueryable } from '../access/subject-source'
import type { IntakePool } from './intake'

export interface LeadRow {
  id: string
  source: LeadSource
  locale: 'id' | 'en'
  status: LeadStatus
  name: string
  organization: string | null
  whatsapp: string
  email: string | null
  services: LeadServiceKey[]
  message: string
  created_at: Date
}

export type LeadListResult = { ok: true; leads: LeadRow[]; newCount: number } | { ok: false; reason: 'forbidden' }

export async function listLeads(db: SqlQueryable, actor: AccessSubject, limit = 100): Promise<LeadListResult> {
  if (!can(actor, 'crm.read')) return { ok: false, reason: 'forbidden' }
  const [{ rows: leads }, { rows: [counts] }] = await Promise.all([
    db.query<LeadRow>(
      `SELECT id::text AS id, source, locale, status, name, organization, whatsapp, email, services, message, created_at
         FROM crm_leads ORDER BY created_at DESC, id DESC LIMIT $1`,
      [Math.min(Math.max(limit, 1), 500)],
    ),
    db.query<{ count: string }>(`SELECT count(*)::text AS count FROM crm_leads WHERE status = 'new'`),
  ])
  return { ok: true, leads, newCount: Number(counts?.count ?? 0) }
}

/** Number of leads still marked new, or null without crm.read. */
export async function countNewLeads(db: SqlQueryable, actor: AccessSubject): Promise<number | null> {
  if (!can(actor, 'crm.read')) return null
  const { rows: [row] } = await db.query<{ count: string }>(`SELECT count(*)::text AS count FROM crm_leads WHERE status = 'new'`)
  return Number(row?.count ?? 0)
}

export type MarkContactedResult = { ok: true } | { ok: false; reason: 'forbidden' | 'not-found' | 'not-new' }

/** New → Contacted, with the change recorded as a lead event (who and when). */
export async function markLeadContacted(pool: IntakePool, actor: AccessSubject, leadId: string): Promise<MarkContactedResult> {
  if (!can(actor, 'crm.write')) return { ok: false, reason: 'forbidden' }
  if (!/^[1-9]\d{0,18}$/.test(leadId)) return { ok: false, reason: 'not-found' }
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    const { rows: [lead] } = await db.query<{ status: LeadStatus }>('SELECT status FROM crm_leads WHERE id = $1 FOR UPDATE', [leadId])
    if (!lead || lead.status !== 'new') {
      await db.query('ROLLBACK')
      return { ok: false, reason: lead ? 'not-new' : 'not-found' }
    }
    await db.query(`UPDATE crm_leads SET status = 'contacted', updated_at = now() WHERE id = $1`, [leadId])
    await db.query(
      `INSERT INTO crm_lead_events (lead_id, actor_user_id, event_type, from_status, to_status) VALUES ($1, $2, 'status-changed', 'new', 'contacted')`,
      [leadId, actor.userId],
    )
    await db.query('COMMIT')
    return { ok: true }
  } catch (error) {
    await db.query('ROLLBACK').catch(() => {})
    throw error
  } finally {
    db.release()
  }
}
