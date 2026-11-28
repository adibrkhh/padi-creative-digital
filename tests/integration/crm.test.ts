import { randomBytes, randomUUID } from 'node:crypto'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { AccessSubject } from '../../src/domain/access'
import { validateLead, type LeadInput } from '../../src/domain/crm/lead'
import { intakeRateLimit, submitLead } from '../../src/server/crm/intake'
import { addLeadNote, assignLead, changeLeadStatus, copyLeadData, countNewLeads, deleteLead, getLead, listCrmTeam, listLeads, setLeadPriority } from '../../src/server/crm/leads'

// F05/P04 (PRD 13): a valid submission becomes exactly one New lead with its
// event; retries never duplicate; one client is rate-limited; only crm.read
// lists and only crm.write changes status, with the change recorded.
const adminUrl = process.env.F02_TEST_ADMIN_URL
if (!adminUrl) throw new Error('F02_TEST_ADMIN_URL is required for the CRM integration test.')
const target = new URL(adminUrl)
if (!['127.0.0.1', 'localhost', '::1'].includes(target.hostname) || !/^\/f02_[a-z0-9_]+$/.test(target.pathname)) {
  throw new Error('CRM integration test refused: loopback f02_ database required.')
}

const db = new pg.Pool({ connectionString: adminUrl })
const suffix = randomBytes(4).toString('hex')
let userId: number

const subject = (permissions: string[]): AccessSubject => ({
  userId,
  active: true,
  protectedOwner: false,
  roles: [{ key: 'ci', protected: false, permissions }],
  overrides: [],
})

function lead(overrides: Record<string, unknown> = {}): LeadInput {
  const result = validateLead({
    source: 'contact',
    locale: 'id',
    name: `CI ${suffix}`,
    organization: '',
    whatsapp: '0812 7391 4826',
    email: '',
    services: ['creative-branding'],
    message: 'Pesan uji integrasi CRM.',
    consent: true,
    ...overrides,
  })
  if (!result.ok) throw new Error('fixture invalid')
  return result.lead
}

beforeAll(async () => {
  const { rows: [user] } = await db.query<{ id: number }>('INSERT INTO users (email) VALUES ($1) RETURNING id', [`crm-${suffix}@example.invalid`])
  userId = user.id
})

afterAll(async () => {
  await db.query('DELETE FROM crm_leads WHERE name = $1', [`CI ${suffix}`])
  await db.query("DELETE FROM crm_intake_attempts WHERE client_hash LIKE $1", [`${suffix}%`])
  // An account that appears in the append-only audit log (O03 test) stays.
  await db.query('DELETE FROM users WHERE id = $1', [userId]).catch(() => {})
  await db.end()
})

const hash = (label: string) => `${suffix}${label}`.padEnd(64, '0')

describe('CRM lead intake', () => {
  it('saves one New lead with a created event, and a retry with the same key saves nothing new', async () => {
    const key = randomUUID()
    const first = await submitLead(db, lead(), { clientHash: hash('a'), idempotencyKey: key })
    const retry = await submitLead(db, lead(), { clientHash: hash('a'), idempotencyKey: key })
    expect(first).toMatchObject({ ok: true, duplicate: false })
    expect(retry).toEqual({ ok: true, leadId: (first as { leadId: string }).leadId, duplicate: true })
    const { rows } = await db.query('SELECT status, whatsapp, services, consent_version FROM crm_leads WHERE idempotency_key = $1', [key])
    expect(rows).toEqual([{ status: 'new', whatsapp: '+6281273914826', services: ['creative-branding'], consent_version: 'contact-2026-11-26' }])
    const { rows: events } = await db.query('SELECT event_type, to_status FROM crm_lead_events WHERE lead_id = $1', [(first as { leadId: string }).leadId])
    expect(events).toEqual([{ event_type: 'created', to_status: 'new' }])
  })

  it('records a quotation from /pricing with its source and chosen package (P02)', async () => {
    const key = randomUUID()
    const quotation = lead({ source: 'pricing', package: 'Layanan Bulanan (Retainer)', message: '' })
    expect(quotation).toMatchObject({ source: 'pricing', package: 'Layanan Bulanan (Retainer)', message: null })
    await submitLead(db, quotation, { clientHash: hash('p'), idempotencyKey: key })
    const { rows } = await db.query('SELECT source, package, message FROM crm_leads WHERE idempotency_key = $1', [key])
    expect(rows).toEqual([{ source: 'pricing', package: 'Layanan Bulanan (Retainer)', message: null }])
    // A contact-page lead has no package.
    expect(lead().package).toBeNull()
    await expect(db.query("UPDATE crm_leads SET package = '' WHERE idempotency_key = $1", [key])).rejects.toMatchObject({ code: '23514' })
  })

  it('limits one client to a few attempts per window, without affecting others', async () => {
    for (let index = 0; index < intakeRateLimit.attempts; index += 1) {
      expect((await submitLead(db, lead(), { clientHash: hash('b'), idempotencyKey: randomUUID() })).ok).toBe(true)
    }
    expect(await submitLead(db, lead(), { clientHash: hash('b'), idempotencyKey: randomUUID() })).toEqual({ ok: false, reason: 'rate-limited' })
    expect((await submitLead(db, lead(), { clientHash: hash('c'), idempotencyKey: randomUUID() })).ok).toBe(true)
  })

  it('shows leads only with crm.read, filters and searches them', async () => {
    expect(await listLeads(db, subject(['content.read']))).toEqual({ ok: false, reason: 'forbidden' })
    expect(await countNewLeads(db, subject([]))).toBeNull()
    const listed = await listLeads(db, subject(['crm.read']), { status: 'new', query: `CI ${suffix}` })
    if (!listed.ok) throw new Error('crm.read should list')
    expect(listed.leads.length).toBeGreaterThan(0)
    expect(listed.leads.every((row) => row.status === 'new' && row.name === `CI ${suffix}`)).toBe(true)
    expect(listed.counts.all).toBeGreaterThanOrEqual(listed.counts.new)
    const byPhone = await listLeads(db, subject(['crm.read']), { query: '7391 4826' })
    expect(byPhone.ok && byPhone.leads.some((row) => row.name === `CI ${suffix}`)).toBe(true)
    const odd = await listLeads(db, subject(['crm.read']), { query: "%' OR 1=1 --" })
    expect(odd.ok && odd.leads.length).toBe(0)
  })

  it('changes stage only with crm.write, refuses stale changes, records who, and allows going back', async () => {
    const listed = await listLeads(db, subject(['crm.read']), { query: `CI ${suffix}` })
    if (!listed.ok) throw new Error('list')
    const id = listed.leads[0].id
    const write = subject(['crm.read', 'crm.write'])
    expect(await changeLeadStatus(db, subject(['crm.read']), { leadId: id, to: 'contacted', expected: 'new' })).toEqual({ ok: false, reason: 'forbidden' })
    expect(await changeLeadStatus(db, write, { leadId: id, to: 'contacted', expected: 'new' })).toEqual({ ok: true, from: 'new', to: 'contacted' })
    // A second person still looking at "new" cannot overwrite the change.
    expect(await changeLeadStatus(db, write, { leadId: id, to: 'lost', expected: 'new' })).toEqual({ ok: false, reason: 'stale' })
    expect(await changeLeadStatus(db, write, { leadId: id, to: 'contacted', expected: 'contacted' })).toEqual({ ok: false, reason: 'unchanged' })
    expect(await changeLeadStatus(db, write, { leadId: id, to: 'hacked', expected: 'contacted' })).toEqual({ ok: false, reason: 'invalid' })
    expect(await changeLeadStatus(db, write, { leadId: '1; DROP TABLE crm_leads', to: 'won', expected: 'new' })).toEqual({ ok: false, reason: 'not-found' })
    // Undo: back to the previous stage.
    expect(await changeLeadStatus(db, write, { leadId: id, to: 'new', expected: 'contacted' })).toEqual({ ok: true, from: 'contacted', to: 'new' })

    expect(await addLeadNote(db, subject(['crm.read']), { leadId: id, body: 'x' })).toEqual({ ok: false, reason: 'forbidden' })
    expect(await addLeadNote(db, write, { leadId: id, body: '   ' })).toEqual({ ok: false, reason: 'empty' })
    expect(await addLeadNote(db, write, { leadId: id, body: 'Sudah telepon, minta penawaran.' })).toEqual({ ok: true })

    const detail = await getLead(db, subject(['crm.read']), id)
    if (!detail.ok) throw new Error('detail')
    expect(detail.lead.status).toBe('new')
    expect(detail.events.map((event) => [event.from_status, event.to_status])).toEqual([['contacted', 'new'], ['new', 'contacted'], [null, 'new']])
    expect(detail.events[0].actor).toBe(`crm-${suffix}@example.invalid`)
    expect(detail.notes.map((note) => note.body)).toEqual(['Sudah telepon, minta penawaran.'])
    expect(await getLead(db, subject([]), id)).toEqual({ ok: false, reason: 'forbidden' })
  })

  it('assigns a person responsible and a priority, filters by them, and records both (O01)', async () => {
    // A team member who may read leads, and one who may not.
    const { rows: [member] } = await db.query<{ id: number }>("INSERT INTO users (email, name) VALUES ($1, 'Poetrie Uji') RETURNING id", [`crm-member-${suffix}@example.invalid`])
    const { rows: [outsider] } = await db.query<{ id: number }>('INSERT INTO users (email) VALUES ($1) RETURNING id', [`crm-outsider-${suffix}@example.invalid`])
    await db.query('INSERT INTO access_accounts (user_id) VALUES ($1), ($2)', [member.id, outsider.id])
    await db.query("INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = 'admin'", [member.id])
    await db.query("INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = 'editor'", [outsider.id])
    try {
      const read = subject(['crm.read'])
      const write = subject(['crm.read', 'crm.write'])
      const team = await listCrmTeam(db, read)
      expect(team.map((entry) => entry.name)).toContain('Poetrie Uji')
      expect(team.map((entry) => entry.id)).not.toContain(String(outsider.id))
      expect(await listCrmTeam(db, subject([]))).toEqual([])

      const created = await submitLead(db, lead({ name: `CI ${suffix}` }), { clientHash: hash('o'), idempotencyKey: randomUUID() })
      const id = (created as { leadId: string }).leadId
      expect(await assignLead(db, read, { leadId: id, assignee: String(member.id) })).toEqual({ ok: false, reason: 'forbidden' })
      expect(await assignLead(db, write, { leadId: id, assignee: String(outsider.id) })).toEqual({ ok: false, reason: 'invalid' })
      expect(await assignLead(db, write, { leadId: id, assignee: 'x' })).toEqual({ ok: false, reason: 'invalid' })
      expect(await assignLead(db, write, { leadId: id, assignee: String(member.id) })).toEqual({ ok: true, changed: true })
      expect(await assignLead(db, write, { leadId: id, assignee: String(member.id) })).toEqual({ ok: true, changed: false })
      expect(await setLeadPriority(db, write, { leadId: id, priority: 'urgent' })).toEqual({ ok: false, reason: 'invalid' })
      expect(await setLeadPriority(db, write, { leadId: id, priority: 'high' })).toEqual({ ok: true, changed: true })

      const byOwner = await listLeads(db, read, { assignee: String(member.id), priority: 'high', query: suffix })
      expect(byOwner.ok && byOwner.leads.map((row) => [row.id, row.assignee, row.priority])).toEqual([[id, 'Poetrie Uji', 'high']])
      const unassigned = await listLeads(db, read, { assignee: 'none', query: suffix, limit: 500 })
      expect(unassigned.ok && unassigned.leads.some((row) => row.id === id)).toBe(false)
      const fromPricing = await listLeads(db, read, { source: 'pricing', query: suffix, limit: 500 })
      expect(fromPricing.ok && fromPricing.leads.every((row) => row.source === 'pricing')).toBe(true)

      // Unassign, then history shows both changes with who did them.
      expect(await assignLead(db, write, { leadId: id, assignee: '' })).toEqual({ ok: true, changed: true })
      const detail = await getLead(db, read, id)
      if (!detail.ok) throw new Error('detail')
      expect(detail.lead.assignee).toBeNull()
      expect(detail.events.slice(0, 3).map((event) => [event.event_type, event.details])).toEqual([
        ['assigned', { name: null }],
        ['priority-changed', { from: 'normal', to: 'high' }],
        ['assigned', { name: 'Poetrie Uji' }],
      ])
      // Deleting the account keeps the lead (responsible person cleared).
      await assignLead(db, write, { leadId: id, assignee: String(member.id) })
      await db.query('DELETE FROM users WHERE id = $1', [member.id])
      const after = await getLead(db, read, id)
      expect(after.ok && after.lead.assignee_id).toBeNull()
    } finally {
      await db.query('DELETE FROM users WHERE id = ANY($1)', [[member.id, outsider.id]])
    }
  })

  it('copies and permanently deletes one person\'s data only with crm.delete, and audits without personal data (O03)', async () => {
    const created = await submitLead(db, lead({ name: `CI ${suffix}`, email: `hapus-${suffix}@example.invalid` }), { clientHash: hash('d'), idempotencyKey: randomUUID() })
    const id = (created as { leadId: string }).leadId
    const manager = subject(['crm.read', 'crm.write'])
    const privacy = subject(['crm.read', 'crm.delete'])
    await addLeadNote(db, subject(['crm.read', 'crm.write']), { leadId: id, body: 'Catatan uji O03.' })

    // crm.write (Admin by default) can do neither.
    expect(await copyLeadData(db, manager, id)).toEqual({ ok: false, reason: 'forbidden' })
    expect(await deleteLead(db, manager, { leadId: id, confirmName: `CI ${suffix}` })).toEqual({ ok: false, reason: 'forbidden' })
    expect(await copyLeadData(db, privacy, 'x')).toEqual({ ok: false, reason: 'not-found' })

    const copy = await copyLeadData(db, privacy, id)
    if (!copy.ok) throw new Error('copy')
    expect(copy.copy.enquiry).toMatchObject({ id, name: `CI ${suffix}`, email: `hapus-${suffix}@example.invalid` })
    expect(copy.copy.notes.map((note) => note.body)).toEqual(['Catatan uji O03.'])
    expect(copy.copy.history[0].event_type).toBe('created')

    // A wrong name deletes nothing.
    expect(await deleteLead(db, privacy, { leadId: id, confirmName: 'orang lain' })).toEqual({ ok: false, reason: 'mismatch' })
    expect((await getLead(db, privacy, id)).ok).toBe(true)
    expect(await deleteLead(db, privacy, { leadId: id, confirmName: `  CI ${suffix} ` })).toEqual({ ok: true })
    expect(await getLead(db, privacy, id)).toEqual({ ok: false, reason: 'not-found' })
    const { rows: leftovers } = await db.query('SELECT (SELECT count(*) FROM crm_lead_events WHERE lead_id = $1)::int AS events, (SELECT count(*) FROM crm_lead_notes WHERE lead_id = $1)::int AS notes', [id])
    expect(leftovers[0]).toEqual({ events: 0, notes: 0 })

    // Both actions are in the audit log, with no name, email or message.
    const { rows: audit } = await db.query("SELECT action, details::text AS details FROM access_audit_events WHERE target_type = 'crm_lead' AND target_id = $1 ORDER BY id", [id])
    expect(audit.map((row) => row.action)).toEqual(['lead.exported', 'lead.deleted'])
    for (const row of audit) expect(row.details).not.toMatch(new RegExp(`${suffix}|example\\.invalid|Pesan uji`))
    await db.query("DELETE FROM access_audit_events WHERE target_type = 'crm_lead' AND target_id = $1", [id]).catch(() => {})
  })
})
