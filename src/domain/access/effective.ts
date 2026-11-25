import type { Permission } from './permissions'
import { isPermission, permissionKeys } from './permissions'
import { superAdminRoleKey } from './roles'

export type OverrideEffect = 'allow' | 'deny'

export interface RoleGrant {
  key: string
  protected: boolean
  /** Stored permission keys; unknown keys are ignored (default deny). */
  permissions: readonly string[]
}

export interface PermissionOverride {
  permission: string
  effect: OverrideEffect
}

/** Everything authorization needs to know about one account. */
export interface AccessSubject {
  userId: number
  active: boolean
  /** Adi's protected Super Admin recovery account (AGENTS rule 13). */
  protectedOwner: boolean
  roles: readonly RoleGrant[]
  overrides: readonly PermissionOverride[]
}

const everything: ReadonlySet<Permission> = new Set(permissionKeys)

/**
 * Effective permissions = role permissions, plus allow overrides, minus deny
 * overrides. Inactive accounts have none. The protected owner and the
 * protected Super Admin role always resolve to every permission, so ordinary
 * edits can never lock the owner out.
 */
export function effectivePermissions(subject: AccessSubject): ReadonlySet<Permission> {
  if (!subject.active) return new Set()
  if (subject.protectedOwner) return everything
  if (subject.roles.some((role) => role.protected && role.key === superAdminRoleKey)) return everything

  const granted = new Set<Permission>()
  for (const role of subject.roles) {
    for (const permission of role.permissions) if (isPermission(permission)) granted.add(permission)
  }
  for (const { permission, effect } of subject.overrides) {
    if (!isPermission(permission)) continue
    if (effect === 'allow') granted.add(permission)
  }
  for (const { permission, effect } of subject.overrides) {
    if (isPermission(permission) && effect === 'deny') granted.delete(permission)
  }
  return granted
}

export function can(subject: AccessSubject | null | undefined, permission: string): boolean {
  if (!subject || !isPermission(permission)) return false
  return effectivePermissions(subject).has(permission)
}

export class AccessDeniedError extends Error {
  readonly permission: string

  constructor(permission: string) {
    super(`Access denied: ${permission}`)
    this.name = 'AccessDeniedError'
    this.permission = permission
  }
}

/** Throws unless the subject holds the permission (default deny). */
export function assertCan(subject: AccessSubject | null | undefined, permission: string): void {
  if (!can(subject, permission)) throw new AccessDeniedError(permission)
}

/**
 * True when a change removes any permission the account had, so existing
 * sessions must be re-checked or invalidated (PRD 14).
 */
export function requiresSessionRecheck(before: AccessSubject, after: AccessSubject): boolean {
  const next = effectivePermissions(after)
  for (const permission of effectivePermissions(before)) if (!next.has(permission)) return true
  return false
}
