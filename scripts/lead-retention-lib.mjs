// Lead retention (Q03; PRD 15/17/19, Adi 2026-11-27: built configurable and
// OFF until the period is decided after legal review). Pure rules, tested in
// tests/foundation/lead-retention.test.ts; scripts/lead-retention.mjs runs them.

export const minimumDays = 30
export const maximumDays = 3650

/**
 * What a run may do. The period comes from LEAD_RETENTION_DAYS; empty means
 * retention is off. "apply" deletes, anything else only counts (dry run).
 */
export function retentionPlan({ days, mode, target, appEnv, vercelEnv, confirm }) {
  if (!['development', 'staging', 'production'].includes(target)) return { refusal: 'target must be development, staging or production' }
  if (appEnv !== target) return { refusal: 'target must match APP_ENV' }
  if (vercelEnv === 'preview' && target === 'production') return { refusal: 'never from a Preview deployment' }
  const apply = mode === 'apply'
  if (mode !== 'apply' && mode !== 'dry-run') return { refusal: 'mode must be dry-run or apply' }
  if (apply && target === 'production' && confirm !== 'production') return { refusal: 'deleting on production needs the confirmation "production"' }
  const text = String(days ?? '').trim()
  if (!text) return { off: true }
  if (!/^\d+$/.test(text)) return { refusal: 'LEAD_RETENTION_DAYS must be a whole number of days' }
  const value = Number(text)
  if (value < minimumDays || value > maximumDays) return { refusal: `LEAD_RETENTION_DAYS must be between ${minimumDays} and ${maximumDays}` }
  return { days: value, apply }
}

/** Leads whose last activity happened before this moment are past the period. */
export const retentionCutoff = (now, days) => new Date(now.getTime() - days * 86_400_000)

/**
 * Last activity = the latest of the lead's own change, its history and its
 * notes. A lead someone worked on recently is kept, however old it is.
 */
export const staleLeadsSql = `
  SELECT l.id, l.status
  FROM crm_leads l
  WHERE GREATEST(
    l.updated_at,
    COALESCE((SELECT max(e.created_at) FROM crm_lead_events e WHERE e.lead_id = l.id), l.updated_at),
    COALESCE((SELECT max(n.created_at) FROM crm_lead_notes n WHERE n.lead_id = l.id), l.updated_at)
  ) < $1
  ORDER BY l.id`

/** Counts per stage, for the report (no personal data). */
export function countByStatus(rows) {
  const counts = {}
  for (const row of rows) counts[row.status] = (counts[row.status] ?? 0) + 1
  return counts
}
