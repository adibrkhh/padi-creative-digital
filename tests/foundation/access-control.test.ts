import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  AccessDeniedError,
  assertCan,
  can,
  checkOverride,
  checkRoleDeletion,
  checkRolePermissionsChange,
  checkUserDeletion,
  checkUserRolesChange,
  checkUserStatusChange,
  defaultRoles,
  effectivePermissions,
  permissionKeys,
  requiresSessionRecheck,
  superAdminRoleKey,
  type AccessSubject,
  type PermissionOverride,
  type RoleGrant,
} from '../../src/domain/access'

const role = (key: string): RoleGrant => {
  const definition = defaultRoles.find((candidate) => candidate.key === key)
  if (!definition) throw new Error(`Unknown role ${key}`)
  return { key: definition.key, protected: definition.protected, permissions: [...definition.permissions] }
}

const subject = (roles: RoleGrant[], extra: Partial<AccessSubject> = {}): AccessSubject => ({
  userId: 1,
  active: true,
  protectedOwner: false,
  roles,
  overrides: [],
  ...extra,
})

const adi = subject([role('super-admin')], { protectedOwner: true })
const poetrie = subject([role('admin')], { userId: 2 })
const editor = subject([role('editor')], { userId: 3 })
const viewer = subject([role('viewer')], { userId: 4 })

describe('access permissions — PRD 14 initial negative access', () => {
  it('Poetrie (Admin) cannot change prices, users, roles or system settings', () => {
    for (const permission of ['pricing.write', 'users.manage', 'roles.manage', 'system.manage']) expect(can(poetrie, permission)).toBe(false)
    for (const permission of ['content.read', 'content.write', 'content.publish', 'crm.read', 'crm.write', 'pricing.read']) expect(can(poetrie, permission)).toBe(true)
  })

  it('Editor cannot see or change leads and cannot publish by default', () => {
    expect(can(editor, 'crm.read')).toBe(false)
    expect(can(editor, 'crm.write')).toBe(false)
    expect(can(editor, 'content.publish')).toBe(false)
    expect(can(editor, 'content.write')).toBe(true)
  })

  it('Viewer cannot mutate anything and has no CRM access', () => {
    for (const permission of permissionKeys) expect(can(viewer, permission)).toBe(permission === 'content.read')
  })

  it('Adi (protected Super Admin) holds every permission', () => {
    expect([...effectivePermissions(adi)].sort()).toEqual([...permissionKeys].sort())
  })
})

describe('dynamic RBAC — changes through data, not code', () => {
  it('granting pricing.write to the Admin role gives Poetrie price editing', () => {
    const updated = subject([{ ...role('admin'), permissions: [...role('admin').permissions, 'pricing.write'] }])
    expect(can(updated, 'pricing.write')).toBe(true)
  })

  it('applies allow overrides, then deny overrides win', () => {
    const overrides: PermissionOverride[] = [
      { permission: 'audit.read', effect: 'allow' },
      { permission: 'crm.write', effect: 'deny' },
    ]
    const custom = subject([role('admin')], { overrides })
    expect(can(custom, 'audit.read')).toBe(true)
    expect(can(custom, 'crm.write')).toBe(false)
    expect(can(custom, 'crm.read')).toBe(true)
  })

  it('a deny override beats a role grant and an allow override for the same key', () => {
    const custom = subject([role('admin')], { overrides: [{ permission: 'crm.read', effect: 'deny' }] })
    expect(can(custom, 'crm.read')).toBe(false)
  })

  it('an unprotected role named like Super Admin does not grant everything', () => {
    const impostor = subject([{ key: superAdminRoleKey, protected: false, permissions: ['content.read'] }])
    expect(can(impostor, 'users.manage')).toBe(false)
  })
})

describe('default deny', () => {
  it('denies unknown permissions, missing subjects and inactive accounts', () => {
    expect(can(adi, 'everything')).toBe(false)
    expect(can(null, 'content.read')).toBe(false)
    expect(can(subject([role('admin')], { active: false }), 'content.read')).toBe(false)
  })

  it('ignores unknown stored permission keys', () => {
    const custom = subject([{ key: 'custom', protected: false, permissions: ['content.read', 'root.all'] }])
    expect([...effectivePermissions(custom)]).toEqual(['content.read'])
  })

  it('assertCan throws AccessDeniedError naming the permission', () => {
    expect(() => assertCan(viewer, 'content.write')).toThrow(AccessDeniedError)
    expect(() => assertCan(viewer, 'content.read')).not.toThrow()
  })

  it('the protected owner keeps every permission despite deny overrides', () => {
    const owner = subject([role('super-admin')], { protectedOwner: true, overrides: [{ permission: 'users.manage', effect: 'deny' }] })
    expect(can(owner, 'users.manage')).toBe(true)
  })
})

describe('session recheck after permission changes', () => {
  it('is required when any permission is removed, not when only added', () => {
    const reduced = subject([role('editor')])
    expect(requiresSessionRecheck(poetrie, reduced)).toBe(true)
    expect(requiresSessionRecheck(reduced, poetrie)).toBe(false)
    expect(requiresSessionRecheck(poetrie, { ...poetrie, active: false })).toBe(true)
  })
})

describe('privileged account safeguards (AGENTS rule 13)', () => {
  const known = defaultRoles.map((definition) => definition.key)
  const superAdmin = defaultRoles.find((definition) => definition.key === superAdminRoleKey)!

  it('protected roles cannot be edited or deleted', () => {
    expect(checkRolePermissionsChange(superAdmin, ['content.read'])).toEqual({ ok: false, reason: 'protected-role' })
    expect(checkRoleDeletion(superAdmin)).toEqual({ ok: false, reason: 'protected-role' })
    expect(checkRolePermissionsChange({ key: 'admin', protected: false }, ['pricing.write'])).toEqual({ ok: true })
    expect(checkRolePermissionsChange({ key: 'admin', protected: false }, ['root.all'])).toEqual({ ok: false, reason: 'unknown-permission' })
  })

  it('the protected owner cannot lose Super Admin, be suspended, deleted or denied', () => {
    const context = { activeSuperAdmins: 2 }
    expect(checkUserRolesChange(adi, ['admin'], known, context)).toEqual({ ok: false, reason: 'protected-owner' })
    expect(checkUserStatusChange(adi, false, context)).toEqual({ ok: false, reason: 'protected-owner' })
    expect(checkUserDeletion(adi, context)).toEqual({ ok: false, reason: 'protected-owner' })
    expect(checkOverride(adi, { permission: 'users.manage', effect: 'deny' })).toEqual({ ok: false, reason: 'protected-owner' })
    expect(checkOverride(adi, { permission: 'users.manage', effect: 'allow' })).toEqual({ ok: true })
  })

  it('the last active Super Admin cannot be demoted or suspended', () => {
    const other = subject([role('super-admin')], { userId: 9 })
    expect(checkUserRolesChange(other, ['admin'], known, { activeSuperAdmins: 1 })).toEqual({ ok: false, reason: 'last-super-admin' })
    expect(checkUserStatusChange(other, false, { activeSuperAdmins: 1 })).toEqual({ ok: false, reason: 'last-super-admin' })
    expect(checkUserRolesChange(other, ['admin'], known, { activeSuperAdmins: 2 })).toEqual({ ok: true })
  })

  it('rejects unknown roles and permissions', () => {
    expect(checkUserRolesChange(poetrie, ['owner'], known, { activeSuperAdmins: 1 })).toEqual({ ok: false, reason: 'unknown-role' })
    expect(checkOverride(poetrie, { permission: 'root.all', effect: 'allow' })).toEqual({ ok: false, reason: 'unknown-permission' })
  })
})

describe('access-control migration matches the domain defaults', () => {
  const migration = readFileSync('src/migrations/20261125_090000_access_control.ts', 'utf8')

  it('seeds exactly the default roles and their permissions', () => {
    const pairs = [...migration.matchAll(/\('([a-z-]+)', '([a-z]+\.[a-z]+)'\)/g)].map(([, key, permission]) => `${key}:${permission}`).sort()
    // Permissions added after F04a are granted by their own migrations.
    const laterGrants: Record<string, string> = { 'super-admin:crm.delete': 'src/migrations/20261128_090000_o03_crm_delete.ts' }
    const expected = defaultRoles.flatMap((definition) => definition.permissions.map((permission) => `${definition.key}:${permission}`)).filter((pair) => !(pair in laterGrants)).sort()
    expect(pairs).toEqual(expected)
    for (const [pair, file] of Object.entries(laterGrants)) {
      const [role, permission] = pair.split(':')
      const later = readFileSync(file, 'utf8')
      expect(later).toContain(`'${permission}'`)
      expect(later).toContain(`r.key = '${role}'`)
    }
    for (const definition of defaultRoles) expect(migration).toContain(`('${definition.key}', '${definition.name}', ${definition.protected})`)
  })

  it('creates no accounts and keeps the owner and audit invariants in the database', () => {
    expect(migration).not.toMatch(/INSERT INTO "?users"?/i)
    expect(migration).not.toMatch(/INSERT INTO "?access_accounts"?/i)
    for (const trigger of ['access_accounts_protect_owner', 'access_user_roles_protect_owner', 'access_roles_protect', 'access_audit_events_append_only', 'access_audit_events_no_truncate']) {
      expect(migration).toContain(`CREATE TRIGGER "${trigger}"`)
    }
  })
})
