import type { AccessSubject, PermissionOverride } from './effective'
import { isPermission } from './permissions'
import { superAdminRoleKey } from './roles'

export type GuardFailure =
  | 'protected-role'
  | 'protected-owner'
  | 'last-super-admin'
  | 'unknown-permission'
  | 'unknown-role'

export type GuardResult = { ok: true } | { ok: false; reason: GuardFailure }

const ok: GuardResult = { ok: true }
const fail = (reason: GuardFailure): GuardResult => ({ ok: false, reason })

export interface RoleRecord {
  key: string
  protected: boolean
}

/** How many active accounts currently hold the Super Admin role. */
export interface AccessContext {
  activeSuperAdmins: number
}

const isSuperAdmin = (subject: AccessSubject) =>
  subject.active && subject.roles.some((role) => role.key === superAdminRoleKey)

/** Protected roles keep their definition; permission keys must be known. */
export function checkRolePermissionsChange(role: RoleRecord, permissions: readonly string[]): GuardResult {
  if (role.protected) return fail('protected-role')
  return permissions.every(isPermission) ? ok : fail('unknown-permission')
}

export function checkRoleDeletion(role: RoleRecord): GuardResult {
  return role.protected ? fail('protected-role') : ok
}

/** Owner keeps Super Admin; the last active Super Admin cannot lose it. */
export function checkUserRolesChange(
  subject: AccessSubject,
  nextRoleKeys: readonly string[],
  knownRoleKeys: readonly string[],
  context: AccessContext,
): GuardResult {
  if (!nextRoleKeys.every((key) => knownRoleKeys.includes(key))) return fail('unknown-role')
  const losesSuperAdmin = subject.roles.some((role) => role.key === superAdminRoleKey) && !nextRoleKeys.includes(superAdminRoleKey)
  if (!losesSuperAdmin) return ok
  if (subject.protectedOwner) return fail('protected-owner')
  if (isSuperAdmin(subject) && context.activeSuperAdmins <= 1) return fail('last-super-admin')
  return ok
}

export function checkUserStatusChange(subject: AccessSubject, nextActive: boolean, context: AccessContext): GuardResult {
  if (nextActive) return ok
  if (subject.protectedOwner) return fail('protected-owner')
  if (isSuperAdmin(subject) && context.activeSuperAdmins <= 1) return fail('last-super-admin')
  return ok
}

export function checkUserDeletion(subject: AccessSubject, context: AccessContext): GuardResult {
  return checkUserStatusChange(subject, false, context)
}

/** Overrides use known permissions; the owner cannot receive deny overrides. */
export function checkOverride(subject: AccessSubject, override: PermissionOverride): GuardResult {
  if (!isPermission(override.permission)) return fail('unknown-permission')
  if (subject.protectedOwner && override.effect === 'deny') return fail('protected-owner')
  return ok
}
