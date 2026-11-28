// Demo CRM data (Q01, PRD 12): `npm run seed:demo -- <status|seed|remove> --target=<development|staging>`.
// Uses DATABASE_URL (the runtime role is enough). Prints counts only, never
// connection details. See scripts/seed-demo-lib.mjs for the data and rules.
import pg from 'pg'
import { demoEmail, demoKeyPrefix, demoLeads, demoWhatsapp, seedRefusal, stagePath } from './seed-demo-lib.mjs'

const action = process.argv[2]
const target = (process.argv.find((argument) => argument.startsWith('--target=')) ?? '').slice('--target='.length)
const refusal = seedRefusal({ action, target, appEnv: process.env.APP_ENV, vercelEnv: process.env.VERCEL_ENV })
if (refusal) {
  console.error(`Demo data refused: ${refusal}.`)
  process.exit(1)
}
if (!process.env.DATABASE_URL) {
  console.error('Demo data refused: DATABASE_URL is not set.')
  process.exit(1)
}

const keys = demoLeads.map((lead) => lead.key)
const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()
try {
  const count = async () => Number((await client.query('SELECT count(*) FROM crm_leads WHERE idempotency_key = ANY($1::uuid[])', [keys])).rows[0].count)
  if (action === 'status') {
    console.log(`Demo leads on ${target}: ${await count()} of ${demoLeads.length}.`)
  } else if (action === 'remove') {
    // Their history and notes go with them (ON DELETE CASCADE).
    const { rowCount } = await client.query('DELETE FROM crm_leads WHERE idempotency_key = ANY($1::uuid[])', [keys])
    console.log(`Removed ${rowCount} demo leads from ${target}.`)
  } else {
    let added = 0
    await client.query('BEGIN')
    for (const [index, lead] of demoLeads.entries()) {
      const n = index + 1
      const created = new Date(Date.now() - lead.daysAgo * 86_400_000 - n * 3_600_000)
      const { rows } = await client.query(
        `INSERT INTO crm_leads (source, locale, status, name, organization, whatsapp, email, services, message, package, priority,
                                consent_at, consent_version, idempotency_key, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'demo-seed', $13, $12, $12)
         ON CONFLICT (idempotency_key) DO NOTHING
         RETURNING id`,
        [lead.source, lead.locale, lead.status, lead.name, lead.organization, demoWhatsapp(n), demoEmail(n), lead.services, lead.message, lead.packageName ?? null, lead.priority, created, lead.key],
      )
      if (!rows.length) continue
      added += 1
      const id = rows[0].id
      await client.query(`INSERT INTO crm_lead_events (lead_id, event_type, to_status, details, created_at) VALUES ($1, 'created', 'new', '{"demo":true}', $2)`, [id, created])
      let from = 'new'
      for (const [step, to] of stagePath(lead.status).entries()) {
        const at = new Date(created.getTime() + (step + 1) * 7_200_000)
        await client.query(`INSERT INTO crm_lead_events (lead_id, event_type, from_status, to_status, details, created_at) VALUES ($1, 'status-changed', $2, $3, '{"demo":true}', $4)`, [id, from, to, at])
        from = to
      }
    }
    await client.query('COMMIT')
    console.log(`Seeded ${added} demo leads on ${target} (${demoLeads.length - added} already present). Keys start with ${demoKeyPrefix}.`)
  }
} catch (error) {
  await client.query('ROLLBACK').catch(() => {})
  // The message names the failing step, not the data or the connection.
  console.error(`Demo data failed: ${error instanceof Error ? error.message : 'unknown error'}`)
  process.exitCode = 1
} finally {
  await client.end()
}
