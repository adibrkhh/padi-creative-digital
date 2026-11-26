import { randomBytes, randomUUID } from 'node:crypto'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { AccessSubject } from '../../src/domain/access'
import { validateLead, type LeadInput } from '../../src/domain/crm/lead'
import { intakeRateLimit, submitLead } from '../../src/server/crm/intake'
import { countNewLeads, listLeads, markLeadContacted } from '../../src/server/crm/leads'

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
    whatsapp: '0812 3456 7890',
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
  await db.query('DELETE FROM users WHERE id = $1', [userId])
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
    expect(rows).toEqual([{ status: 'new', whatsapp: '+6281234567890', services: ['creative-branding'], consent_version: 'contact-2026-11-26' }])
    const { rows: events } = await db.query('SELECT event_type, to_status FROM crm_lead_events WHERE lead_id = $1', [(first as { leadId: string }).leadId])
    expect(events).toEqual([{ event_type: 'created', to_status: 'new' }])
  })

  it('limits one client to a few attempts per window, without affecting others', async () => {
    for (let index = 0; index < intakeRateLimit.attempts; index += 1) {
      expect((await submitLead(db, lead(), { clientHash: hash('b'), idempotencyKey: randomUUID() })).ok).toBe(true)
    }
    expect(await submitLead(db, lead(), { clientHash: hash('b'), idempotencyKey: randomUUID() })).toEqual({ ok: false, reason: 'rate-limited' })
    expect((await submitLead(db, lead(), { clientHash: hash('c'), idempotencyKey: randomUUID() })).ok).toBe(true)
  })

  it('shows leads only with crm.read and changes status only with crm.write, recording who', async () => {
    expect(await listLeads(db, subject(['content.read']))).toEqual({ ok: false, reason: 'forbidden' })
    expect(await countNewLeads(db, subject([]))).toBeNull()
    const listed = await listLeads(db, subject(['crm.read']))
    if (!listed.ok) throw new Error('crm.read should list')
    const mine = listed.leads.find((row) => row.name === `CI ${suffix}`)!
    expect(mine.status).toBe('new')
    expect(await markLeadContacted(db, subject(['crm.read']), mine.id)).toEqual({ ok: false, reason: 'forbidden' })
    expect(await markLeadContacted(db, subject(['crm.write']), mine.id)).toEqual({ ok: true })
    expect(await markLeadContacted(db, subject(['crm.write']), mine.id)).toEqual({ ok: false, reason: 'not-new' })
    expect(await markLeadContacted(db, subject(['crm.write']), '999999999')).toEqual({ ok: false, reason: 'not-found' })
    expect(await markLeadContacted(db, subject(['crm.write']), '1; DROP TABLE crm_leads')).toEqual({ ok: false, reason: 'not-found' })
    const { rows } = await db.query('SELECT event_type, from_status, to_status, actor_user_id FROM crm_lead_events WHERE lead_id = $1 ORDER BY id', [mine.id])
    expect(rows.at(-1)).toEqual({ event_type: 'status-changed', from_status: 'new', to_status: 'contacted', actor_user_id: userId })
  })
})
