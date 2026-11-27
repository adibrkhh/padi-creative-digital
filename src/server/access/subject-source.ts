import type { AccessSubject, OverrideEffect } from '../../domain/access'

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
  // One query at a time: `db` may be a single transaction client (account
  // administration, CRM assignment), which must not run queries in parallel
  // (deprecated in pg 8, an error in pg 9).
  const account = await db.query<AccountRow>('SELECT active, protected_owner FROM access_accounts WHERE user_id = $1', [userId])
  const roles = await db.query<RoleRow>(
    `SELECT r.key, r.protected, array_remove(array_agg(p.permission), NULL) AS permissions
       FROM access_user_roles ur
       JOIN access_roles r ON r.id = ur.role_id
       LEFT JOIN access_role_permissions p ON p.role_id = r.id
      WHERE ur.user_id = $1
      GROUP BY r.id
      ORDER BY r.key`,
    [userId],
  )
  const overrides = await db.query<OverrideRow>('SELECT permission, effect FROM access_user_overrides WHERE user_id = $1 ORDER BY permission', [userId])
  const row = account.rows[0]
  return {
    userId,
    active: row?.active ?? false,
    protectedOwner: row?.protected_owner ?? false,
    roles: roles.rows.map((role) => ({ key: role.key, protected: role.protected, permissions: role.permissions ?? [] })),
    overrides: overrides.rows.map((override) => ({ permission: override.permission, effect: override.effect })),
  }
}

/** Server-side session row must exist, belong to the user and be unexpired. */
export async function hasLiveSession(db: SqlQueryable, userId: number, sessionId: unknown): Promise<boolean> {
  if (typeof sessionId !== 'string' || sessionId === '') return false
  const { rows } = await db.query(
    'SELECT 1 FROM users_sessions WHERE id = $1 AND _parent_id = $2 AND expires_at > now()',
    [sessionId, userId],
  )
  return rows.length === 1
}

/** Active accounts currently holding the Super Admin role (guards, F04a). */
export async function countActiveSuperAdmins(db: SqlQueryable): Promise<number> {
  const { rows } = await db.query<{ total: number }>(
    `SELECT count(DISTINCT ur.user_id)::int AS total
       FROM access_user_roles ur
       JOIN access_roles r ON r.id = ur.role_id AND r.key = 'super-admin'
       JOIN access_accounts a ON a.user_id = ur.user_id AND a.active`,
  )
  return rows[0]?.total ?? 0
}
