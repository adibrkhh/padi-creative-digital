// Shared CRM lead intake (F05, PRD 13). The contact page uses it now and the
// pricing quotation (P02) will too, so there is one pipeline. A lead is
// saved, with its "created" event, in one transaction before the visitor is
// told it worked. Relative imports: usable from scripts and integration tests.
import { consentTextVersion, type LeadInput } from '../../domain/crm/lead'
import type { TransactionClient } from '../access/admin-service'

export interface IntakePool {
  connect(): Promise<TransactionClient>
}

/** At most this many attempts per client within the window. */
export const intakeRateLimit = { attempts: 5, windowMinutes: 10 } as const

export type IntakeResult = { ok: true; leadId: string; duplicate: boolean } | { ok: false; reason: 'rate-limited' }

export async function submitLead(
  pool: IntakePool,
  lead: LeadInput,
  { clientHash, idempotencyKey }: { clientHash: string; idempotencyKey: string },
): Promise<IntakeResult> {
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    // Serialize attempts from one client so parallel requests cannot slip
    // past the limit.
    await db.query('SELECT pg_advisory_xact_lock(hashtext($1))', [clientHash])
    const { rows: [recent] } = await db.query<{ count: string }>(
      `SELECT count(*)::text AS count FROM crm_intake_attempts
        WHERE client_hash = $1 AND created_at > now() - make_interval(mins => $2)`,
      [clientHash, intakeRateLimit.windowMinutes],
    )
    if (Number(recent?.count ?? 0) >= intakeRateLimit.attempts) {
      await db.query('ROLLBACK')
      return { ok: false, reason: 'rate-limited' }
    }
    await db.query('INSERT INTO crm_intake_attempts (client_hash) VALUES ($1)', [clientHash])
    // Housekeeping: attempt rows are only needed for the rate-limit window.
    await db.query(`DELETE FROM crm_intake_attempts WHERE created_at < now() - interval '1 day'`)

    const { rows: [created] } = await db.query<{ id: string }>(
      `INSERT INTO crm_leads (source, locale, name, organization, whatsapp, email, services, message, package, consent_at, consent_version, idempotency_key)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now(), $10, $11)
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING id::text AS id`,
      [lead.source, lead.locale, lead.name, lead.organization, lead.whatsapp, lead.email, lead.services, lead.message, lead.package, consentTextVersion, idempotencyKey],
    )
    if (!created) {
      // The same form was sent twice (double click, retry): one lead only.
      const { rows: [existing] } = await db.query<{ id: string }>('SELECT id::text AS id FROM crm_leads WHERE idempotency_key = $1', [idempotencyKey])
      await db.query('COMMIT')
      return { ok: true, leadId: existing.id, duplicate: true }
    }
    await db.query(
      `INSERT INTO crm_lead_events (lead_id, event_type, to_status, details) VALUES ($1, 'created', 'new', $2)`,
      [created.id, JSON.stringify({ source: lead.source, services: lead.services })],
    )
    await db.query('COMMIT')
    return { ok: true, leadId: created.id, duplicate: false }
  } catch (error) {
    await db.query('ROLLBACK').catch(() => {})
    throw error
  } finally {
    db.release()
  }
}
