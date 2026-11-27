// CRM pipeline (F05/P04, PRD 13): lead list with filters, lead detail with
// history and notes, status changes and notes. Every function checks the
// actor's permission itself (crm.read / crm.write), so a caller cannot skip
// it. Relative imports: usable from integration tests.
import { can, type AccessSubject } from '../../domain/access'
import { leadStatuses, type LeadServiceChoice, type LeadSource, type LeadStatus } from '../../domain/crm/lead'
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
  services: LeadServiceChoice[]
  message: string | null
  /** P02: package chosen on /pricing. */
  package: string | null
  consent_at: Date
  created_at: Date
  updated_at: Date
}

export interface LeadEventRow {
  id: string
  event_type: string
  from_status: LeadStatus | null
  to_status: LeadStatus | null
  actor: string | null
  created_at: Date
}

export interface LeadNoteRow {
  id: string
  body: string
  author: string | null
  created_at: Date
}

const isStatus = (value: unknown): value is LeadStatus => typeof value === 'string' && (leadStatuses as readonly string[]).includes(value)
const isLeadId = (value: string) => /^[1-9]\d{0,18}$/.test(value)
const leadColumns = 'id::text AS id, source, locale, status, name, organization, whatsapp, email, services, message, package, consent_at, created_at, updated_at'

export type LeadListResult =
  | { ok: true; leads: LeadRow[]; counts: Record<LeadStatus | 'all', number> }
  | { ok: false; reason: 'forbidden' }

/** Leads newest first, optionally by status and a search over name, business, WhatsApp and email. */
export async function listLeads(
  db: SqlQueryable,
  actor: AccessSubject,
  { status, query, limit = 200 }: { status?: string; query?: string; limit?: number } = {},
): Promise<LeadListResult> {
  if (!can(actor, 'crm.read')) return { ok: false, reason: 'forbidden' }
  const search = (query ?? '').trim().slice(0, 80)
  const pattern = search ? `%${search.replace(/[\\%_]/g, (character) => `\\${character}`)}%` : null
  const digits = search.replace(/\D/g, '')
  const [{ rows: leads }, { rows: grouped }] = await Promise.all([
    db.query<LeadRow>(
      `SELECT ${leadColumns} FROM crm_leads
        WHERE ($1::text IS NULL OR status = $1)
          AND ($2::text IS NULL OR name ILIKE $2 OR organization ILIKE $2 OR email ILIKE $2 OR ($3::text <> '' AND whatsapp LIKE '%' || $3 || '%'))
        ORDER BY created_at DESC, id DESC LIMIT $4`,
      [isStatus(status) ? status : null, pattern, digits.length >= 4 ? digits : '', Math.min(Math.max(limit, 1), 500)],
    ),
    db.query<{ status: LeadStatus; count: string }>('SELECT status, count(*)::text AS count FROM crm_leads GROUP BY status'),
  ])
  const counts = Object.fromEntries([...leadStatuses, 'all'].map((key) => [key, 0])) as Record<LeadStatus | 'all', number>
  for (const row of grouped) {
    counts[row.status] = Number(row.count)
    counts.all += Number(row.count)
  }
  return { ok: true, leads, counts }
}

/** Number of leads still marked new, or null without crm.read. */
export async function countNewLeads(db: SqlQueryable, actor: AccessSubject): Promise<number | null> {
  if (!can(actor, 'crm.read')) return null
  const { rows: [row] } = await db.query<{ count: string }>(`SELECT count(*)::text AS count FROM crm_leads WHERE status = 'new'`)
  return Number(row?.count ?? 0)
}

export type LeadDetailResult =
  | { ok: true; lead: LeadRow; events: LeadEventRow[]; notes: LeadNoteRow[] }
  | { ok: false; reason: 'forbidden' | 'not-found' }

/** One lead with its history (who changed what) and notes, newest first. */
export async function getLead(db: SqlQueryable, actor: AccessSubject, leadId: string): Promise<LeadDetailResult> {
  if (!can(actor, 'crm.read')) return { ok: false, reason: 'forbidden' }
  if (!isLeadId(leadId)) return { ok: false, reason: 'not-found' }
  const [{ rows: [lead] }, { rows: events }, { rows: notes }] = await Promise.all([
    db.query<LeadRow>(`SELECT ${leadColumns} FROM crm_leads WHERE id = $1`, [leadId]),
    db.query<LeadEventRow>(
      `SELECT e.id::text AS id, e.event_type, e.from_status, e.to_status, coalesce(u.name, u.email) AS actor, e.created_at
         FROM crm_lead_events e LEFT JOIN users u ON u.id = e.actor_user_id
        WHERE e.lead_id = $1 ORDER BY e.created_at DESC, e.id DESC`,
      [leadId],
    ),
    db.query<LeadNoteRow>(
      `SELECT n.id::text AS id, n.body, coalesce(u.name, u.email) AS author, n.created_at
         FROM crm_lead_notes n LEFT JOIN users u ON u.id = n.author_user_id
        WHERE n.lead_id = $1 ORDER BY n.created_at DESC, n.id DESC`,
      [leadId],
    ),
  ])
  if (!lead) return { ok: false, reason: 'not-found' }
  return { ok: true, lead, events, notes }
}

export type ChangeStatusResult =
  | { ok: true; from: LeadStatus; to: LeadStatus }
  | { ok: false; reason: 'forbidden' | 'not-found' | 'invalid' | 'unchanged' | 'stale' }

/**
 * Moves a lead to another stage (forward or back, PRD 13), recorded with
 * who and when. `expected` is the status the person saw: if someone else
 * changed it meanwhile, nothing happens ("stale") instead of overwriting.
 */
export async function changeLeadStatus(
  pool: IntakePool,
  actor: AccessSubject,
  { leadId, to, expected }: { leadId: string; to: string; expected: string },
): Promise<ChangeStatusResult> {
  if (!can(actor, 'crm.write')) return { ok: false, reason: 'forbidden' }
  if (!isLeadId(leadId)) return { ok: false, reason: 'not-found' }
  if (!isStatus(to) || !isStatus(expected)) return { ok: false, reason: 'invalid' }
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    const { rows: [lead] } = await db.query<{ status: LeadStatus }>('SELECT status FROM crm_leads WHERE id = $1 FOR UPDATE', [leadId])
    const fail = async (reason: 'not-found' | 'unchanged' | 'stale') => {
      await db.query('ROLLBACK')
      return { ok: false as const, reason }
    }
    if (!lead) return await fail('not-found')
    if (lead.status !== expected) return await fail('stale')
    if (lead.status === to) return await fail('unchanged')
    await db.query('UPDATE crm_leads SET status = $2, updated_at = now() WHERE id = $1', [leadId, to])
    await db.query(
      `INSERT INTO crm_lead_events (lead_id, actor_user_id, event_type, from_status, to_status) VALUES ($1, $2, 'status-changed', $3, $4)`,
      [leadId, actor.userId, lead.status, to],
    )
    await db.query('COMMIT')
    return { ok: true, from: lead.status, to }
  } catch (error) {
    await db.query('ROLLBACK').catch(() => {})
    throw error
  } finally {
    db.release()
  }
}

export type AddNoteResult = { ok: true } | { ok: false; reason: 'forbidden' | 'not-found' | 'empty' | 'too-long' }

/** A permanent note on a lead (e.g. what was discussed), recorded with its author. */
export async function addLeadNote(db: SqlQueryable, actor: AccessSubject, { leadId, body }: { leadId: string; body: string }): Promise<AddNoteResult> {
  if (!can(actor, 'crm.write')) return { ok: false, reason: 'forbidden' }
  if (!isLeadId(leadId)) return { ok: false, reason: 'not-found' }
  const text = body.trim()
  if (!text) return { ok: false, reason: 'empty' }
  if (text.length > 2000) return { ok: false, reason: 'too-long' }
  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO crm_lead_notes (lead_id, author_user_id, body)
     SELECT id, $2, $3 FROM crm_leads WHERE id = $1
     RETURNING id::text AS id`,
    [leadId, actor.userId, text],
  )
  return rows.length ? { ok: true } : { ok: false, reason: 'not-found' }
}
