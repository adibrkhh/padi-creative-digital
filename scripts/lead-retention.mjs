// Lead retention run (Q03): `npm run crm:retention -- --target=<env> [--apply] [--confirm=production]`.
// Off while LEAD_RETENTION_DAYS is empty. Without --apply it only counts.
// Deleting removes each lead with its notes and history (ON DELETE CASCADE)
// and records one audit event with counts only. Prints counts, never names,
// contact details or connection details.
import pg from 'pg'
import { countByStatus, retentionCutoff, retentionPlan, staleLeadsSql } from './lead-retention-lib.mjs'

const argument = (name) => (process.argv.find((value) => value.startsWith(`--${name}=`)) ?? '').slice(name.length + 3)
const target = argument('target')
const plan = retentionPlan({
  days: process.env.LEAD_RETENTION_DAYS,
  mode: process.argv.includes('--apply') ? 'apply' : 'dry-run',
  target,
  appEnv: process.env.APP_ENV,
  vercelEnv: process.env.VERCEL_ENV,
  confirm: argument('confirm'),
})
if (plan.refusal) {
  console.error(`Lead retention refused: ${plan.refusal}.`)
  process.exit(1)
}
if (plan.off) {
  console.log(`Lead retention is off on ${target}: LEAD_RETENTION_DAYS is empty. Nothing was read or deleted.`)
  process.exit(0)
}
if (!process.env.DATABASE_URL) {
  console.error('Lead retention refused: DATABASE_URL is not set.')
  process.exit(1)
}

const cutoff = retentionCutoff(new Date(), plan.days)
const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()
try {
  await client.query('BEGIN')
  const { rows } = await client.query(`${staleLeadsSql} FOR UPDATE OF l`, [cutoff])
  const counts = JSON.stringify(countByStatus(rows))
  if (!plan.apply) {
    await client.query('ROLLBACK')
    console.log(`Dry run on ${target}: ${rows.length} lead(s) without activity since ${cutoff.toISOString().slice(0, 10)} (${plan.days} days) would be deleted. By stage: ${counts}.`)
  } else {
    if (rows.length) {
      await client.query('DELETE FROM crm_leads WHERE id = ANY($1::bigint[])', [rows.map((row) => row.id)])
      await client.query(
        "INSERT INTO access_audit_events (actor_user_id, action, target_type, target_id, details) VALUES (NULL, 'lead.retention-deleted', 'crm_lead', 'retention', $1)",
        [JSON.stringify({ days: plan.days, before: cutoff.toISOString().slice(0, 10), deleted: rows.length, environment: target })],
      )
    }
    await client.query('COMMIT')
    console.log(`Retention on ${target}: deleted ${rows.length} lead(s) without activity since ${cutoff.toISOString().slice(0, 10)} (${plan.days} days). By stage: ${counts}.`)
  }
} catch (error) {
  await client.query('ROLLBACK').catch(() => {})
  console.error(`Lead retention failed: ${error instanceof Error ? error.message : 'unknown error'}.`)
  process.exitCode = 1
} finally {
  await client.end()
}
