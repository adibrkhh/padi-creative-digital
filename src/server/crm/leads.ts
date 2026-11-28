// CRM pipeline (F05/P04, PRD 13): lead list with filters, lead detail with
// history and notes, status changes and notes. Every function checks the
// actor's permission itself (crm.read / crm.write), so a caller cannot skip
// it. Relative imports: usable from integration tests.
import { can, type AccessSubject } from '../../domain/access'
import { leadPriorities, leadSources, leadStatuses, type LeadPriority, type LeadServiceChoice, type LeadSource, type LeadStatus } from '../../domain/crm/lead'
import { loadAccessSubject } from '../access/subject-source'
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
  /** O01: person responsible (id and display name), and priority. */
  assignee_id: string | null
  assignee: string | null
  priority: LeadPriority
  consent_at: Date
  created_at: Date
  updated_at: Date
}

export interface LeadEventRow {
  id: string
  event_type: string
  from_status: LeadStatus | null
  to_status: LeadStatus | null
  /** O01: { name } for 'assigned', { from, to } for 'priority-changed'. */
  details: Record<string, unknown>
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
const leadColumns = `l.id::text AS id, l.source, l.locale, l.status, l.name, l.organization, l.whatsapp, l.email, l.services, l.message, l.package,
  l.assignee_user_id::text AS assignee_id, coalesce(au.name, au.email) AS assignee, l.priority, l.consent_at, l.created_at, l.updated_at`
const leadFrom = 'crm_leads l LEFT JOIN users au ON au.id = l.assignee_user_id'
const isPriority = (value: unknown): value is LeadPriority => typeof value === 'string' && (leadPriorities as readonly string[]).includes(value)
const isSource = (value: unknown): value is LeadSource => typeof value === 'string' && (leadSources as readonly string[]).includes(value)

export type LeadListResult =
  | { ok: true; leads: LeadRow[]; counts: Record<LeadStatus | 'all', number> }
  | { ok: false; reason: 'forbidden' }

export interface LeadFilters {
  status?: string
  query?: string
  /** 'contact' | 'pricing' */
  source?: string
  /** 'me', 'none' or a user id */
  assignee?: string
  priority?: string
  limit?: number
}

/**
 * Leads newest first, optionally by status, source, person responsible and
 * priority, and a search over name, business, WhatsApp and email.
 */
export async function listLeads(db: SqlQueryable, actor: AccessSubject, { status, query, source, assignee, priority, limit = 200 }: LeadFilters = {}): Promise<LeadListResult> {
  if (!can(actor, 'crm.read')) return { ok: false, reason: 'forbidden' }
  const search = (query ?? '').trim().slice(0, 80)
  const pattern = search ? `%${search.replace(/[\\%_]/g, (character) => `\\${character}`)}%` : null
  const digits = search.replace(/\D/g, '')
  const assigneeFilter = assignee === 'me' ? String(actor.userId) : assignee === 'none' ? 'none' : assignee && /^[1-9]\d{0,9}$/.test(assignee) ? assignee : null
  const [{ rows: leads }, { rows: grouped }] = await Promise.all([
    db.query<LeadRow>(
      `SELECT ${leadColumns} FROM ${leadFrom}
        WHERE ($1::text IS NULL OR l.status = $1)
          AND ($2::text IS NULL OR l.name ILIKE $2 OR l.organization ILIKE $2 OR l.email ILIKE $2 OR ($3::text <> '' AND l.whatsapp LIKE '%' || $3 || '%'))
          AND ($5::text IS NULL OR l.source = $5)
          AND ($6::text IS NULL OR ($6 = 'none' AND l.assignee_user_id IS NULL) OR l.assignee_user_id::text = $6)
          AND ($7::text IS NULL OR l.priority = $7)
        ORDER BY l.created_at DESC, l.id DESC LIMIT $4`,
      [isStatus(status) ? status : null, pattern, digits.length >= 4 ? digits : '', Math.min(Math.max(limit, 1), 500), isSource(source) ? source : null, assigneeFilter, isPriority(priority) ? priority : null],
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
    db.query<LeadRow>(`SELECT ${leadColumns} FROM ${leadFrom} WHERE l.id = $1`, [leadId]),
    db.query<LeadEventRow>(
      `SELECT e.id::text AS id, e.event_type, e.from_status, e.to_status, e.details, coalesce(u.name, u.email) AS actor, e.created_at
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

export interface TeamMember {
  id: string
  name: string
}

/** O01: accounts that may be made responsible for a lead (active, with crm.read). */
export async function listCrmTeam(db: SqlQueryable, actor: AccessSubject): Promise<TeamMember[]> {
  if (!can(actor, 'crm.read')) return []
  const { rows } = await db.query<{ id: number; name: string }>(
    `SELECT u.id, coalesce(u.name, u.email) AS name FROM users u JOIN access_accounts a ON a.user_id = u.id WHERE a.active ORDER BY lower(coalesce(u.name, u.email))`,
  )
  const members: TeamMember[] = []
  for (const row of rows) {
    if (can(await loadAccessSubject(db, row.id), 'crm.read')) members.push({ id: String(row.id), name: row.name })
  }
  return members
}

export type AssignResult = { ok: true; changed: boolean } | { ok: false; reason: 'forbidden' | 'not-found' | 'invalid' }

/**
 * O01: makes a team member responsible for a lead (or nobody), recorded as
 * an 'assigned' event with the name at that time. Only accounts that may
 * read leads can be chosen.
 */
export async function assignLead(pool: IntakePool, actor: AccessSubject, { leadId, assignee }: { leadId: string; assignee: string }): Promise<AssignResult> {
  if (!can(actor, 'crm.write')) return { ok: false, reason: 'forbidden' }
  if (!isLeadId(leadId)) return { ok: false, reason: 'not-found' }
  const target = assignee === '' ? null : /^[1-9]\d{0,9}$/.test(assignee) ? Number(assignee) : NaN
  if (Number.isNaN(target)) return { ok: false, reason: 'invalid' }
  const db = await pool.connect()
  try {
    let name: string | null = null
    if (target !== null) {
      const { rows: [user] } = await db.query<{ name: string }>('SELECT coalesce(u.name, u.email) AS name FROM users u JOIN access_accounts a ON a.user_id = u.id WHERE u.id = $1 AND a.active', [target])
      if (!user || !can(await loadAccessSubject(db, target), 'crm.read')) return { ok: false, reason: 'invalid' }
      name = user.name
    }
    await db.query('BEGIN')
    const { rows: [lead] } = await db.query<{ assignee_user_id: number | null }>('SELECT assignee_user_id FROM crm_leads WHERE id = $1 FOR UPDATE', [leadId])
    if (!lead) {
      await db.query('ROLLBACK')
      return { ok: false, reason: 'not-found' }
    }
    if ((lead.assignee_user_id ?? null) === target) {
      await db.query('ROLLBACK')
      return { ok: true, changed: false }
    }
    await db.query('UPDATE crm_leads SET assignee_user_id = $2, updated_at = now() WHERE id = $1', [leadId, target])
    await db.query(`INSERT INTO crm_lead_events (lead_id, actor_user_id, event_type, details) VALUES ($1, $2, 'assigned', $3)`, [leadId, actor.userId, JSON.stringify({ name })])
    await db.query('COMMIT')
    return { ok: true, changed: true }
  } catch (error) {
    await db.query('ROLLBACK').catch(() => {})
    throw error
  } finally {
    db.release()
  }
}

export type PriorityResult = { ok: true; changed: boolean } | { ok: false; reason: 'forbidden' | 'not-found' | 'invalid' }

/** O01: sets a lead's priority, recorded as a 'priority-changed' event. */
export async function setLeadPriority(pool: IntakePool, actor: AccessSubject, { leadId, priority }: { leadId: string; priority: string }): Promise<PriorityResult> {
  if (!can(actor, 'crm.write')) return { ok: false, reason: 'forbidden' }
  if (!isLeadId(leadId)) return { ok: false, reason: 'not-found' }
  if (!isPriority(priority)) return { ok: false, reason: 'invalid' }
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    const { rows: [lead] } = await db.query<{ priority: LeadPriority }>('SELECT priority FROM crm_leads WHERE id = $1 FOR UPDATE', [leadId])
    if (!lead) {
      await db.query('ROLLBACK')
      return { ok: false, reason: 'not-found' }
    }
    if (lead.priority === priority) {
      await db.query('ROLLBACK')
      return { ok: true, changed: false }
    }
    await db.query('UPDATE crm_leads SET priority = $2, updated_at = now() WHERE id = $1', [leadId, priority])
    await db.query(`INSERT INTO crm_lead_events (lead_id, actor_user_id, event_type, details) VALUES ($1, $2, 'priority-changed', $3)`, [leadId, actor.userId, JSON.stringify({ from: lead.priority, to: priority })])
    await db.query('COMMIT')
    return { ok: true, changed: true }
  } catch (error) {
    await db.query('ROLLBACK').catch(() => {})
    throw error
  } finally {
    db.release()
  }
}

// ---------- O03: privacy requests (PRD 14/17) ----------
// A person may ask for a copy of their data or for its deletion (the draft
// Privacy Policy promises both). Only crm.delete may do either; each action
// is written to the audit log with the lead number and when, never the
// person's data.

/** Everything stored about one enquiry, for a copy handed to that person. */
export interface LeadDataCopy {
  exportedAt: string
  enquiry: Omit<LeadRow, 'assignee_id'>
  notes: Array<{ body: string; author: string | null; created_at: Date }>
  history: Array<{ event_type: string; from_status: string | null; to_status: string | null; created_at: Date }>
}

export type LeadCopyResult = { ok: true; copy: LeadDataCopy } | { ok: false; reason: 'forbidden' | 'not-found' }

async function auditLead(db: SqlQueryable, actor: AccessSubject, action: 'lead.exported' | 'lead.deleted', leadId: string, details: Record<string, string>) {
  await db.query(
    'INSERT INTO access_audit_events (actor_user_id, action, target_type, target_id, details) VALUES ($1, $2, $3, $4, $5)',
    [actor.userId, action, 'crm_lead', leadId, JSON.stringify(details)],
  )
}

export async function copyLeadData(pool: IntakePool, actor: AccessSubject, leadId: string): Promise<LeadCopyResult> {
  if (!can(actor, 'crm.delete')) return { ok: false, reason: 'forbidden' }
  if (!isLeadId(leadId)) return { ok: false, reason: 'not-found' }
  const db = await pool.connect()
  try {
    const { rows: [lead] } = await db.query<LeadRow>(`SELECT ${leadColumns} FROM ${leadFrom} WHERE l.id = $1`, [leadId])
    if (!lead) return { ok: false, reason: 'not-found' }
    const { rows: notes } = await db.query<{ body: string; author: string | null; created_at: Date }>(
      `SELECT n.body, coalesce(u.name, u.email) AS author, n.created_at FROM crm_lead_notes n LEFT JOIN users u ON u.id = n.author_user_id WHERE n.lead_id = $1 ORDER BY n.created_at, n.id`,
      [leadId],
    )
    const { rows: history } = await db.query<{ event_type: string; from_status: string | null; to_status: string | null; created_at: Date }>(
      'SELECT event_type, from_status, to_status, created_at FROM crm_lead_events WHERE lead_id = $1 ORDER BY created_at, id',
      [leadId],
    )
    await auditLead(db, actor, 'lead.exported', leadId, { source: lead.source })
    // The internal account id of the person responsible is not the requester's data.
    const enquiry: Omit<LeadRow, 'assignee_id'> & { assignee_id?: string | null } = { ...lead }
    delete enquiry.assignee_id
    return { ok: true, copy: { exportedAt: new Date().toISOString(), enquiry, notes, history } }
  } finally {
    db.release()
  }
}

export type DeleteLeadResult = { ok: true } | { ok: false; reason: 'forbidden' | 'not-found' | 'mismatch' }

/**
 * Permanently deletes one enquiry with its notes and history. The person
 * must type the enquiry's name exactly (confirmation against mistakes). The
 * audit event keeps only the lead number, source and enquiry date.
 */
export async function deleteLead(pool: IntakePool, actor: AccessSubject, { leadId, confirmName }: { leadId: string; confirmName: string }): Promise<DeleteLeadResult> {
  if (!can(actor, 'crm.delete')) return { ok: false, reason: 'forbidden' }
  if (!isLeadId(leadId)) return { ok: false, reason: 'not-found' }
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    const { rows: [lead] } = await db.query<{ name: string; source: string; created_at: Date }>('SELECT name, source, created_at FROM crm_leads WHERE id = $1 FOR UPDATE', [leadId])
    if (!lead) {
      await db.query('ROLLBACK')
      return { ok: false, reason: 'not-found' }
    }
    if (confirmName.trim() !== lead.name.trim()) {
      await db.query('ROLLBACK')
      return { ok: false, reason: 'mismatch' }
    }
    await db.query('DELETE FROM crm_leads WHERE id = $1', [leadId])
    await auditLead(db, actor, 'lead.deleted', leadId, { source: lead.source, received: lead.created_at.toISOString().slice(0, 10) })
    await db.query('COMMIT')
    return { ok: true }
  } catch (error) {
    await db.query('ROLLBACK').catch(() => {})
    throw error
  } finally {
    db.release()
  }
}
