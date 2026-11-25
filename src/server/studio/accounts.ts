import 'server-only'
import { effectivePermissions, permissionKeys, type AccessSubject } from '@/domain/access'
import type { SqlQueryable } from '@/server/access/subject-source'

// Studio account helpers (A02). The UI mirrors the server rules in
// admin-service.ts; the server always re-checks.

export interface StudioRole {
  key: string
  name: string
  protected: boolean
  permissions: string[]
}

/** Roles with their permissions (the protected role always has all). */
export async function loadStudioRoles(db: SqlQueryable): Promise<StudioRole[]> {
  const { rows } = await db.query<StudioRole>(
    `SELECT r.key, r.name, r.protected,
            CASE WHEN r.protected THEN $1::text[] ELSE coalesce(array_remove(array_agg(p.permission), NULL), '{}') END AS permissions
       FROM access_roles r LEFT JOIN access_role_permissions p ON p.role_id = r.id
      GROUP BY r.id ORDER BY r.protected DESC, r.name`,
    [[...permissionKeys]],
  )
  return rows
}

/** A role can be given only by someone holding all of its permissions. */
export function canAssign(actor: AccessSubject, role: StudioRole): boolean {
  const held: ReadonlySet<string> = effectivePermissions(actor)
  return role.permissions.every((permission) => held.has(permission))
}

export type ManageBlock = 'owner' | 'self' | 'higher' | null

/** Why the actor may not manage this account, or null when it may. */
export function manageBlock(actor: AccessSubject, target: AccessSubject): ManageBlock {
  if (target.protectedOwner) return 'owner'
  if (target.userId === actor.userId) return 'self'
  const held: ReadonlySet<string> = effectivePermissions(actor)
  return [...effectivePermissions({ ...target, active: true })].every((permission) => held.has(permission)) ? null : 'higher'
}
