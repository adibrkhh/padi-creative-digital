import type { AccessSubject, OverrideEffect } from '@/domain/access'

/** Minimal query interface satisfied by `pg` pools/clients and Payload's pool. */
export interface SqlQueryable {
  query<Row = Record<string, unknown>>(text: string, values?: readonly unknown[]): Promise<{ rows: Row[] }>
}

interface AccountRow { active: boolean; protected_owner: boolean }
interface RoleRow { key: string; protected: boolean; permissions: string[] | null }
interface OverrideRow { permission: string; effect: OverrideEffect }

/**
 * Loads one account's access data from the F04a tables. A user without an
 * `access_accounts` row is treated as inactive (default deny), so creating a
 * Payload user alone never grants any permission.
 */
export async function loadAccessSubject(db: SqlQueryable, userId: number): Promise<AccessSubject> {
  const [account, roles, overrides] = await Promise.all([
    db.query<AccountRow>('SELECT active, protected_owner FROM access_accounts WHERE user_id = $1', [userId]),
    db.query<RoleRow>(
      `SELECT r.key, r.protected, array_remove(array_agg(p.permission), NULL) AS permissions
         FROM access_user_roles ur
         JOIN access_roles r ON r.id = ur.role_id
         LEFT JOIN access_role_permissions p ON p.role_id = r.id
        WHERE ur.user_id = $1
        GROUP BY r.id
        ORDER BY r.key`,
      [userId],
    ),
    db.query<OverrideRow>('SELECT permission, effect FROM access_user_overrides WHERE user_id = $1 ORDER BY permission', [userId]),
  ])
  const row = account.rows[0]
  return {
    userId,
    active: row?.active ?? false,
    protectedOwner: row?.protected_owner ?? false,
    roles: roles.rows.map((role) => ({ key: role.key, protected: role.protected, permissions: role.permissions ?? [] })),
    overrides: overrides.rows.map((override) => ({ permission: override.permission, effect: override.effect })),
  }
}
