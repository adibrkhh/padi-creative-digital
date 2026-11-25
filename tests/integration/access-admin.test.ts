import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import pg from 'pg'
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { AccessSubject } from '../../src/domain/access'

// F04d: owner bootstrap/recovery script and the access administration
// service (dynamic RBAC with guards and audit) against the migrated
// disposable database from scripts/test-postgres-integration.mjs.
const adminUrl = process.env.F02_TEST_ADMIN_URL
if (!adminUrl) throw new Error('F02_TEST_ADMIN_URL is required for the access admin integration test.')
const target = new URL(adminUrl)
if (!['127.0.0.1', 'localhost', '::1'].includes(target.hostname) || !/^\/f02_[a-z0-9_]+$/.test(target.pathname)) {
  throw new Error('Access admin integration test refused: loopback f02_ database required.')
}

const secret = randomBytes(32).toString('hex')
Object.assign(process.env, {
  APP_ENV: 'development',
  APP_URL: 'http://localhost:3000',
  DATABASE_URL: adminUrl,
  PAYLOAD_SECRET: secret,
  R2_ENVIRONMENT: 'development',
  R2_BUCKET: 'f04-ci-development',
  R2_ENDPOINT: 'https://localtest.r2.cloudflarestorage.com',
  R2_ACCESS_KEY_ID: randomBytes(16).toString('hex'),
  R2_SECRET_ACCESS_KEY: randomBytes(32).toString('hex'),
})

const db = new pg.Pool({ connectionString: adminUrl })
const suffix = randomBytes(4).toString('hex')
let payload: Payload
let admin: ReturnType<typeof import('../../src/server/access/admin-service').createAccessAdmin>
let load: (userId: number) => Promise<AccessSubject>
let ownerId: number
let ownerEmail: string
const created: number[] = []

function ownerScript(args: string[], env: Record<string, string>) {
  return spawnSync('npm', ['run', '--silent', 'access:owner', '--', ...args], {
    encoding: 'utf8',
    env: { ...process.env, PAYLOAD_SECRET: secret, ...env },
    timeout: 120_000,
  })
}

async function makeUser(role: string) {
  const doc = await payload.create({
    collection: 'users',
    data: { email: `f04d-${role}-${randomBytes(3).toString('hex')}-${suffix}@example.invalid`, password: randomBytes(18).toString('base64url') },
    overrideAccess: true,
  })
  const id = Number(doc.id)
  created.push(id)
  await db.query('INSERT INTO access_accounts (user_id) VALUES ($1)', [id])
  await db.query('INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = $2', [id, role])
  return id
}

beforeAll(async () => {
  const existing = await db.query('SELECT a.user_id, u.email FROM access_accounts a JOIN users u ON u.id = a.user_id WHERE a.protected_owner')
  ownerEmail = existing.rowCount ? String(existing.rows[0].email) : `f04d-owner-${suffix}@example.invalid`
  if (!existing.rowCount) {
    const bootstrap = ownerScript(['bootstrap', 'development'], { OWNER_EMAIL: ownerEmail, OWNER_PASSWORD: randomBytes(18).toString('base64url') })
    if (bootstrap.status !== 0) throw new Error(`bootstrap failed: ${bootstrap.stderr}${bootstrap.stdout}`)
  }
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  payload = await getPayload({ config })
  const { createAccessAdmin } = await import('../../src/server/access/admin-service')
  const { loadAccessSubject } = await import('../../src/server/access/subject-source')
  admin = createAccessAdmin(db as never)
  load = (userId) => loadAccessSubject(db, userId)
  ownerId = Number((await db.query('SELECT user_id FROM access_accounts WHERE protected_owner')).rows[0].user_id)
})

afterAll(async () => {
  await db.query("DELETE FROM access_user_roles WHERE role_id IN (SELECT id FROM access_roles WHERE key LIKE 'f04d-%')").catch(() => {})
  await db.query("DELETE FROM access_roles WHERE key LIKE 'f04d-%'").catch(() => {})
  await db.query("DELETE FROM access_role_permissions WHERE permission = 'pricing.write' AND role_id = (SELECT id FROM access_roles WHERE key = 'admin')").catch(() => {})
  for (const id of created) await db.query('DELETE FROM users WHERE id = $1', [id]).catch(() => {})
  await db.end()
  await payload?.destroy?.()
})

describe('owner bootstrap and recovery (F04d)', () => {
  it('exactly one protected Super Admin owner exists and bootstrap refuses a second', async () => {
    const owners = await db.query('SELECT count(*)::int AS total FROM access_accounts WHERE protected_owner')
    expect(owners.rows[0].total).toBe(1)
    const owner = await load(ownerId)
    expect(owner.roles.map((role) => role.key)).toContain('super-admin')
    const again = ownerScript(['bootstrap', 'development'], { OWNER_EMAIL: `other-${suffix}@example.invalid`, OWNER_PASSWORD: 'x'.repeat(16) })
    expect(again.status).not.toBe(0)
    expect(`${again.stderr}${again.stdout}`).toContain('an owner already exists')
  })

  it('recover resets the password, unlocks the account and ends every session', async () => {
    await db.query("UPDATE users SET login_attempts = 5, lock_until = now() + interval '1 hour' WHERE id = $1", [ownerId])
    const newPassword = randomBytes(18).toString('base64url')
    const recovered = ownerScript(['recover', 'development'], { OWNER_EMAIL: ownerEmail, OWNER_PASSWORD: newPassword })
    expect(recovered.status, recovered.stderr).toBe(0)
    expect(recovered.stdout + recovered.stderr).not.toContain(newPassword)
    const login = await payload.login({ collection: 'users', data: { email: ownerEmail, password: newPassword } })
    expect(Number(login.user?.id)).toBe(ownerId)
    const audit = await db.query("SELECT count(*)::int AS total FROM access_audit_events WHERE action = 'owner.recovered' AND target_id = $1", [String(ownerId)])
    expect(audit.rows[0].total).toBeGreaterThanOrEqual(1)
  })

  it('refuses mismatched targets, a wrong owner email and weak passwords without leaking values', () => {
    const weak = ownerScript(['recover', 'development'], { OWNER_EMAIL: ownerEmail, OWNER_PASSWORD: 'short' })
    expect(weak.status).not.toBe(0)
    const mismatch = ownerScript(['recover', 'staging'], { OWNER_EMAIL: ownerEmail, OWNER_PASSWORD: 'y'.repeat(16) })
    expect(`${mismatch.stderr}${mismatch.stdout}`).toContain('must explicitly match APP_ENV')
    const wrong = ownerScript(['recover', 'development'], { OWNER_EMAIL: `wrong-${suffix}@example.invalid`, OWNER_PASSWORD: 'z'.repeat(16) })
    expect(`${wrong.stderr}${wrong.stdout}`).toContain('does not match the protected owner')
    expect(`${wrong.stderr}${wrong.stdout}`).not.toContain('z'.repeat(16))
  })
})

describe('access administration service (F04d)', () => {
  it('lets the owner create a role, change its permissions and assign it, with an audit trail', async () => {
    const owner = await load(ownerId)
    const userId = await makeUser('viewer')
    expect(await admin.createRole(owner, { key: `f04d-${suffix}`, name: 'Reviewer', permissions: ['content.read', 'crm.read'] })).toEqual({ ok: true })
    expect(await admin.setRolePermissions(owner, `f04d-${suffix}`, ['content.read', 'crm.read', 'content.write'])).toEqual({ ok: true })
    expect(await admin.setUserRoles(owner, userId, ['viewer', `f04d-${suffix}`])).toEqual({ ok: true })
    const subject = await load(userId)
    expect(subject.roles.map((role) => role.key).sort()).toEqual([`f04d-${suffix}`, 'viewer'])
    expect(await admin.deleteRole(owner, `f04d-${suffix}`)).toEqual({ ok: false, reason: 'role-in-use' })
    const events = await admin.listAuditEvents(owner, 20)
    expect(events.ok && events.events.map((event) => event.action)).toEqual(expect.arrayContaining(['role.created', 'role.permissions-changed', 'user.roles-changed']))
  })

  it('refuses Poetrie (Admin) every role, user and audit change', async () => {
    const poetrie = await load(await makeUser('admin'))
    const target = await makeUser('viewer')
    expect(await admin.createRole(poetrie, { key: `f04d-p-${suffix}`, name: 'X', permissions: ['content.read'] })).toEqual({ ok: false, reason: 'forbidden' })
    expect(await admin.setRolePermissions(poetrie, 'admin', ['pricing.write'])).toEqual({ ok: false, reason: 'forbidden' })
    expect(await admin.setUserRoles(poetrie, target, ['admin'])).toEqual({ ok: false, reason: 'forbidden' })
    expect(await admin.setUserActive(poetrie, target, false)).toEqual({ ok: false, reason: 'forbidden' })
    expect(await admin.listAuditEvents(poetrie)).toEqual({ ok: false, reason: 'forbidden' })
  })

  it('blocks privilege escalation by a user manager who is not a Super Admin', async () => {
    const managerId = await makeUser('viewer')
    const owner = await load(ownerId)
    expect(await admin.setOverride(owner, managerId, 'users.manage', 'allow')).toEqual({ ok: true })
    const manager = await load(managerId)
    const target = await makeUser('viewer')
    expect(await admin.setUserRoles(manager, target, ['viewer', 'super-admin'])).toEqual({ ok: false, reason: 'privilege-escalation' })
    expect(await admin.setUserRoles(manager, managerId, ['viewer', 'admin'])).toEqual({ ok: false, reason: 'self-change' })
    expect(await admin.setOverride(manager, target, 'pricing.write', 'allow')).toEqual({ ok: false, reason: 'privilege-escalation' })
  })

  it('protects the owner and the protected role', async () => {
    const owner = await load(ownerId)
    expect(await admin.setUserRoles(owner, ownerId, ['admin'])).toEqual({ ok: false, reason: 'protected-owner' })
    expect(await admin.setUserActive(owner, ownerId, false)).toEqual({ ok: false, reason: 'protected-owner' })
    expect(await admin.setOverride(owner, ownerId, 'users.manage', 'deny')).toEqual({ ok: false, reason: 'protected-owner' })
    expect(await admin.setRolePermissions(owner, 'super-admin', ['content.read'])).toEqual({ ok: false, reason: 'protected-role' })
    expect(await admin.deleteRole(owner, 'super-admin')).toEqual({ ok: false, reason: 'protected-role' })
  })

  it('applies grants, overrides and suspensions on the next request and records them', async () => {
    const owner = await load(ownerId)
    const userId = await makeUser('editor')
    const { can } = await import('../../src/domain/access')
    expect(can(await load(userId), 'crm.read')).toBe(false)
    expect(await admin.setOverride(owner, userId, 'crm.read', 'allow')).toEqual({ ok: true })
    expect(can(await load(userId), 'crm.read')).toBe(true)
    expect(await admin.removeOverride(owner, userId, 'crm.read')).toEqual({ ok: true })
    expect(can(await load(userId), 'crm.read')).toBe(false)
    expect(await admin.setUserActive(owner, userId, false)).toEqual({ ok: true })
    expect(can(await load(userId), 'content.read')).toBe(false)
    const audit = await db.query('SELECT action FROM access_audit_events WHERE target_id = $1 ORDER BY id', [String(userId)])
    expect(audit.rows.map((row) => row.action)).toEqual(['user.override-set', 'user.override-removed', 'user.suspended'])
  })

  it('creates accounts only with roles the actor may assign, and records them (A02)', async () => {
    const owner = await load(ownerId)
    const managerId = await makeUser('viewer')
    expect(await admin.setOverride(owner, managerId, 'users.manage', 'allow')).toEqual({ ok: true })
    const manager = await load(managerId)
    expect(await admin.checkNewAccountRoles(manager, ['admin'])).toEqual({ ok: false, reason: 'privilege-escalation' })
    expect(await admin.checkNewAccountRoles(manager, ['viewer'])).toEqual({ ok: true })
    expect(await admin.checkNewAccountRoles(manager, ['nope'])).toEqual({ ok: false, reason: 'unknown-role' })
    const poetrie = await load(await makeUser('admin'))
    expect(await admin.checkNewAccountRoles(poetrie, ['viewer'])).toEqual({ ok: false, reason: 'forbidden' })

    const fresh = Number((await payload.create({ collection: 'users', data: { email: `f04d-new-${suffix}@example.invalid`, password: randomBytes(18).toString('base64url') }, overrideAccess: true })).id)
    created.push(fresh)
    expect(await admin.registerAccount(owner, fresh, ['admin'])).toEqual({ ok: true })
    const subject = await load(fresh)
    expect(subject.active).toBe(true)
    expect(subject.roles.map((role) => role.key)).toEqual(['admin'])
    const audit = await db.query("SELECT details FROM access_audit_events WHERE action = 'user.created' AND target_id = $1", [String(fresh)])
    expect(audit.rows[0].details).toEqual({ roles: ['admin'] })
    expect(await admin.recordPasswordChange(subject)).toEqual({ ok: true })
  })

  it('refuses self-changes and acting on more powerful accounts, and resets passwords safely (A02)', async () => {
    const owner = await load(ownerId)
    const managerId = await makeUser('viewer')
    expect(await admin.setOverride(owner, managerId, 'users.manage', 'allow')).toEqual({ ok: true })
    const manager = await load(managerId)
    expect(await admin.setUserActive(manager, managerId, false)).toEqual({ ok: false, reason: 'self-change' })
    expect(await admin.setOverride(manager, managerId, 'content.read', 'deny')).toEqual({ ok: false, reason: 'self-change' })
    expect(await admin.checkPasswordReset(manager, managerId)).toEqual({ ok: false, reason: 'self-change' })

    const stronger = await makeUser('admin')
    expect(await admin.setUserActive(manager, stronger, false)).toEqual({ ok: false, reason: 'privilege-escalation' })
    expect(await admin.setUserRoles(manager, stronger, ['viewer'])).toEqual({ ok: false, reason: 'privilege-escalation' })
    expect(await admin.setOverride(manager, stronger, 'crm.read', 'deny')).toEqual({ ok: false, reason: 'privilege-escalation' })
    expect(await admin.checkPasswordReset(manager, stronger)).toEqual({ ok: false, reason: 'privilege-escalation' })
    expect(await admin.checkPasswordReset(manager, ownerId)).toEqual({ ok: false, reason: 'protected-owner' })
    expect(await admin.checkPasswordReset(await load(stronger), managerId)).toEqual({ ok: false, reason: 'forbidden' })

    const weaker = await makeUser('viewer')
    expect(await admin.setUserActive(manager, weaker, false)).toEqual({ ok: true })
    expect(await admin.setUserActive(manager, weaker, true)).toEqual({ ok: true })
    expect(await admin.checkPasswordReset(manager, weaker)).toEqual({ ok: true })
    expect(await admin.completePasswordReset(manager, weaker)).toEqual({ ok: true })
    const audit = await db.query("SELECT actor_user_id FROM access_audit_events WHERE action = 'user.password-reset' AND target_id = $1", [String(weaker)])
    expect(audit.rows).toEqual([{ actor_user_id: managerId }])
  })

  it('lets a role manager edit only roles within their own access, never their own role (A02)', async () => {
    const owner = await load(ownerId)
    const key = `f04d-rm-${suffix}`
    expect(await admin.createRole(owner, { key, name: 'Pengelola Peran', permissions: ['roles.manage', 'content.read'] })).toEqual({ ok: true })
    const managerId = await makeUser('viewer')
    expect(await admin.setUserRoles(owner, managerId, ['viewer', key])).toEqual({ ok: true })
    const manager = await load(managerId)
    expect(await admin.setRolePermissions(manager, 'admin', ['content.read'])).toEqual({ ok: false, reason: 'privilege-escalation' })
    expect(await admin.deleteRole(manager, 'admin')).toEqual({ ok: false, reason: 'privilege-escalation' })
    expect(await admin.setRolePermissions(manager, key, ['roles.manage'])).toEqual({ ok: false, reason: 'self-change' })
    expect(await admin.setRolePermissions(manager, 'viewer', ['content.read', 'content.write'])).toEqual({ ok: false, reason: 'self-change' })
    expect(await admin.setRolePermissions(manager, 'editor', ['content.read'])).toEqual({ ok: false, reason: 'privilege-escalation' })
    const own = `f04d-rm2-${suffix}`
    expect(await admin.createRole(manager, { key: own, name: 'Pembaca', permissions: ['content.read'] })).toEqual({ ok: true })
    expect(await admin.setRolePermissions(manager, own, ['content.read', 'roles.manage'])).toEqual({ ok: true })
    expect(await admin.setRolePermissions(manager, own, ['content.read', 'crm.read'])).toEqual({ ok: false, reason: 'privilege-escalation' })
    expect(await admin.deleteRole(manager, own)).toEqual({ ok: true })
  })
})
