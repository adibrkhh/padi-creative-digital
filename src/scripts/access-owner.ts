// Owner bootstrap and recovery (F04d; AGENTS rule 13; PRD 14). Run only
// through the protected `Account owner` GitHub workflow or
// `npm run access:owner -- <bootstrap|recover> <environment> [confirm-production]`
// (positional: `payload run` drops `--flag` arguments before the script).
//   bootstrap: creates Adi's protected Super Admin account when none exists.
//   recover:   resets the owner's password, unlocks the account, ends every
//              session and restores the Super Admin role.
// Inputs come from OWNER_EMAIL / OWNER_PASSWORD; values are never logged.
import { getPayload } from 'payload'
import config from '../payload.config'
import { accessPool } from '../server/access/payload-access'

const [action, target, confirmation] = process.argv.slice(2)
const confirmProduction = confirmation === 'confirm-production'
const appEnvironment = process.env.APP_ENV

function refuse(message: string): never {
  throw new Error(`Owner maintenance refused: ${message}. No credential values were logged.`)
}

if (action !== 'bootstrap' && action !== 'recover') refuse('action must be bootstrap or recover')
if (!target || target !== appEnvironment) refuse('the environment argument must explicitly match APP_ENV')
if (target === 'production' && !confirmProduction) refuse('production requires the confirm-production argument')
const email = process.env.OWNER_EMAIL?.trim().toLowerCase() ?? ''
const password = process.env.OWNER_PASSWORD ?? ''
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) refuse('OWNER_EMAIL is missing or invalid')
if (password.length < 12 || password.length > 128) refuse('OWNER_PASSWORD must be 12-128 characters')

const payload = await getPayload({ config })
const db = accessPool(payload)

async function auditOwner(userId: number, eventAction: 'owner.bootstrapped' | 'owner.recovered') {
  await db.query(
    "INSERT INTO access_audit_events (actor_user_id, action, target_type, target_id, details) VALUES (NULL, $1, 'user', $2, $3)",
    [eventAction, String(userId), JSON.stringify({ via: 'maintenance-workflow', environment: target })],
  )
}

async function ensureOwnerAccess(userId: number) {
  await db.query(
    `INSERT INTO access_accounts (user_id, active, protected_owner) VALUES ($1, true, true)
     ON CONFLICT (user_id) DO UPDATE SET active = true, protected_owner = true, changed_at = now()`,
    [userId],
  )
  await db.query(
    `INSERT INTO access_user_roles (user_id, role_id)
     SELECT $1, id FROM access_roles WHERE key = 'super-admin' AND protected
     ON CONFLICT DO NOTHING`,
    [userId],
  )
}

const owner = await db.query<{ user_id: number }>('SELECT user_id FROM access_accounts WHERE protected_owner')
const ownerId = owner.rows[0]?.user_id

if (action === 'bootstrap') {
  if (ownerId !== undefined) refuse('an owner already exists; use recover')
  const existing = await payload.find({ collection: 'users', where: { email: { equals: email } }, overrideAccess: true, limit: 1 })
  const userId = existing.docs[0]
    ? Number(existing.docs[0].id)
    : Number((await payload.create({ collection: 'users', data: { email, password, name: 'Adi' }, overrideAccess: true })).id)
  if (existing.docs[0]) await payload.update({ collection: 'users', id: userId, data: { password }, overrideAccess: true })
  await ensureOwnerAccess(userId)
  await auditOwner(userId, 'owner.bootstrapped')
  console.log(`Owner account is ready on ${target}.`)
} else {
  if (ownerId === undefined) refuse('no owner exists yet; use bootstrap')
  const current = await payload.findByID({ collection: 'users', id: ownerId, overrideAccess: true })
  if (String(current.email).toLowerCase() !== email) refuse('OWNER_EMAIL does not match the protected owner')
  await payload.update({ collection: 'users', id: ownerId, data: { password }, overrideAccess: true })
  await db.query('UPDATE users SET login_attempts = 0, lock_until = NULL WHERE id = $1', [ownerId])
  await db.query('DELETE FROM users_sessions WHERE _parent_id = $1', [ownerId])
  await ensureOwnerAccess(ownerId)
  await auditOwner(ownerId, 'owner.recovered')
  console.log(`Owner account recovered on ${target}: password reset, unlocked, all sessions ended.`)
}
