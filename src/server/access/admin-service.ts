// Access administration (F04d, PRD 14 dynamic RBAC). Every change is
// authorized against the actor's stored effective permissions, checked by the
// F04a guards, applied in one transaction together with its audit event, and
// takes effect on the affected account's next request (permissions are
// resolved per request). Relative imports: also used by maintenance scripts.
import type { AccessSubject, AuditAction, GuardFailure, OverrideEffect, Permission } from '../../domain/access'
import {
  checkOverride,
  checkRoleDeletion,
  checkRolePermissionsChange,
  checkUserRolesChange,
  checkUserStatusChange,
  effectivePermissions,
  isPermission,
  permissionKeys,
} from '../../domain/access'
import { countActiveSuperAdmins, loadAccessSubject, type SqlQueryable } from './subject-source'

export interface TransactionClient extends SqlQueryable {
  release(): void
}

export interface AccessAdminPool {
  connect(): Promise<TransactionClient>
}

export type AdminFailure = GuardFailure | 'forbidden' | 'not-found' | 'privilege-escalation' | 'role-in-use' | 'invalid-input' | 'self-change'
export type AdminResult = { ok: true } | { ok: false; reason: AdminFailure }

interface RoleRow { id: number; key: string; protected: boolean; permissions: string[] }

const ok: AdminResult = { ok: true }
const fail = (reason: AdminFailure): AdminResult => ({ ok: false, reason })

class Rejected extends Error {
  constructor(readonly reason: AdminFailure) {
    super(reason)
  }
}

const roleKeyPattern = /^[a-z][a-z0-9-]{1,63}$/

export function createAccessAdmin(pool: AccessAdminPool) {
  async function transaction(work: (db: TransactionClient) => Promise<void>): Promise<AdminResult> {
    const db = await pool.connect()
    try {
      await db.query('BEGIN')
      await work(db)
      await db.query('COMMIT')
      return ok
    } catch (error) {
      await db.query('ROLLBACK').catch(() => {})
      if (error instanceof Rejected) return fail(error.reason)
      if ((error as { code?: string })?.code === '23503') return fail('role-in-use')
      if ((error as { code?: string })?.code === 'P0001') return fail('protected-owner')
      throw error
    } finally {
      db.release()
    }
  }

  const require = (actor: AccessSubject, permission: Permission) => {
    if (!effectivePermissions(actor).has(permission)) throw new Rejected('forbidden')
  }

  /** Nobody can hand out permissions they do not hold themselves. */
  const requireHolds = (actor: AccessSubject, permissions: readonly string[]) => {
    const held = effectivePermissions(actor)
    if (!permissions.every((permission) => isPermission(permission) && held.has(permission))) throw new Rejected('privilege-escalation')
  }

  /**
   * A02: accounts are managed by others, never by themselves (prevents
   * self-lockout), and only by an actor holding every permission the target
   * would have when active (no acting on a more powerful account).
   */
  const requireManageable = (actor: AccessSubject, target: AccessSubject) => {
    if (target.userId === actor.userId) throw new Rejected('self-change')
    requireHolds(actor, [...effectivePermissions({ ...target, active: true })])
  }

  /**
   * A02: a role is edited or deleted only by someone holding every permission
   * it grants, and never by a member of that role (no self-change).
   */
  const requireEditableRole = (actor: AccessSubject, role: RoleRow) => {
    if (actor.roles.some((held) => held.key === role.key)) throw new Rejected('self-change')
    requireHolds(actor, role.permissions)
  }

  const rolePermissions = (role: RoleRow): readonly string[] => (role.protected ? permissionKeys : role.permissions)

  async function roles(db: SqlQueryable): Promise<RoleRow[]> {
    const { rows } = await db.query<RoleRow>(
      `SELECT r.id, r.key, r.protected, array_remove(array_agg(p.permission), NULL) AS permissions
         FROM access_roles r LEFT JOIN access_role_permissions p ON p.role_id = r.id
        GROUP BY r.id ORDER BY r.key`,
    )
    return rows.map((row) => ({ ...row, permissions: row.permissions ?? [] }))
  }

  async function lockAccount(db: SqlQueryable, userId: number) {
    const { rows } = await db.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [userId])
    if (rows.length !== 1) throw new Rejected('not-found')
    await db.query('INSERT INTO access_accounts (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING', [userId])
  }

  async function audit(
    db: SqlQueryable,
    actor: AccessSubject,
    action: AuditAction,
    targetType: 'role' | 'user',
    targetId: string,
    details: Record<string, unknown>,
  ) {
    await db.query(
      'INSERT INTO access_audit_events (actor_user_id, action, target_type, target_id, details) VALUES ($1, $2, $3, $4, $5)',
      [actor.userId, action, targetType, targetId, JSON.stringify(details)],
    )
  }

  const guard = (result: { ok: true } | { ok: false; reason: GuardFailure }) => {
    if (!result.ok) throw new Rejected(result.reason)
  }

  return {
    /**
     * Pre-check before creating a Payload account (A02): the actor manages
     * users and may assign every requested role (no privilege escalation).
     */
    async checkNewAccountRoles(actor: AccessSubject, roleKeys: readonly string[]): Promise<AdminResult> {
      const db = await pool.connect()
      try {
        require(actor, 'users.manage')
        const all = await roles(db)
        const requested = all.filter((role) => roleKeys.includes(role.key))
        if (requested.length !== new Set(roleKeys).size) throw new Rejected('unknown-role')
        for (const role of requested) requireHolds(actor, rolePermissions(role))
        return ok
      } catch (error) {
        if (error instanceof Rejected) return fail(error.reason)
        throw error
      } finally {
        db.release()
      }
    },

    /** Activates a freshly created Payload account with its roles (A02). */
    async registerAccount(actor: AccessSubject, userId: number, roleKeys: readonly string[]): Promise<AdminResult> {
      return transaction(async (db) => {
        require(actor, 'users.manage')
        await lockAccount(db, userId)
        const all = await roles(db)
        const requested = all.filter((role) => roleKeys.includes(role.key))
        if (requested.length !== new Set(roleKeys).size) throw new Rejected('unknown-role')
        for (const role of requested) requireHolds(actor, rolePermissions(role))
        for (const role of requested) {
          await db.query('INSERT INTO access_user_roles (user_id, role_id, assigned_by) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [userId, role.id, actor.userId])
        }
        await audit(db, actor, 'user.created', 'user', String(userId), { roles: requested.map((role) => role.key).sort() })
      })
    },

    /** Records a self-service password change (A02); no secrets are stored. */
    /**
     * Password reset by a user manager (A02; no email service yet). Checked
     * before Payload updates the password; the owner is reset only through the
     * protected GitHub workflow.
     */
    async checkPasswordReset(actor: AccessSubject, userId: number): Promise<AdminResult> {
      const db = await pool.connect()
      try {
        require(actor, 'users.manage')
        const { rows } = await db.query('SELECT id FROM users WHERE id = $1', [userId])
        if (rows.length !== 1) throw new Rejected('not-found')
        const target = await loadAccessSubject(db, userId)
        if (target.protectedOwner) throw new Rejected('protected-owner')
        requireManageable(actor, target)
        return ok
      } catch (error) {
        if (error instanceof Rejected) return fail(error.reason)
        throw error
      } finally {
        db.release()
      }
    },

    /** Ends every session of the target and records the reset (A02). */
    async completePasswordReset(actor: AccessSubject, userId: number): Promise<AdminResult> {
      return transaction(async (db) => {
        require(actor, 'users.manage')
        await db.query('DELETE FROM users_sessions WHERE _parent_id = $1', [userId])
        // A fresh password also lifts a temporary lock from failed attempts.
        await db.query('UPDATE users SET login_attempts = 0, lock_until = NULL WHERE id = $1', [userId])
        await audit(db, actor, 'user.password-reset', 'user', String(userId), {})
      })
    },

    async recordPasswordChange(actor: AccessSubject): Promise<AdminResult> {
      return transaction(async (db) => {
        await audit(db, actor, 'user.password-changed', 'user', String(actor.userId), {})
      })
    },

    async createRole(actor: AccessSubject, input: { key: string; name: string; permissions: readonly string[] }): Promise<AdminResult> {
      return transaction(async (db) => {
        require(actor, 'roles.manage')
        if (!roleKeyPattern.test(input.key) || input.name.trim() === '' || input.name.length > 120) throw new Rejected('invalid-input')
        guard(checkRolePermissionsChange({ key: input.key, protected: false }, input.permissions))
        requireHolds(actor, input.permissions)
        const { rows } = await db.query<{ id: number }>(
          'INSERT INTO access_roles (key, name) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING RETURNING id',
          [input.key, input.name.trim()],
        )
        if (rows.length !== 1) throw new Rejected('invalid-input')
        for (const permission of new Set(input.permissions)) {
          await db.query('INSERT INTO access_role_permissions (role_id, permission) VALUES ($1, $2)', [rows[0].id, permission])
        }
        await audit(db, actor, 'role.created', 'role', input.key, { name: input.name.trim(), permissions: [...new Set(input.permissions)].sort() })
      })
    },

    async setRolePermissions(actor: AccessSubject, roleKey: string, permissions: readonly string[]): Promise<AdminResult> {
      return transaction(async (db) => {
        require(actor, 'roles.manage')
        const role = (await roles(db)).find((candidate) => candidate.key === roleKey)
        if (!role) throw new Rejected('not-found')
        guard(checkRolePermissionsChange(role, permissions))
        requireEditableRole(actor, role)
        const before = new Set(role.permissions)
        const next = new Set(permissions)
        requireHolds(actor, [...next].filter((permission) => !before.has(permission)))
        await db.query('DELETE FROM access_role_permissions WHERE role_id = $1', [role.id])
        for (const permission of next) await db.query('INSERT INTO access_role_permissions (role_id, permission) VALUES ($1, $2)', [role.id, permission])
        await db.query('UPDATE access_roles SET updated_at = now() WHERE id = $1', [role.id])
        await audit(db, actor, 'role.permissions-changed', 'role', roleKey, { before: [...before].sort(), after: [...next].sort() })
      })
    },

    async deleteRole(actor: AccessSubject, roleKey: string): Promise<AdminResult> {
      return transaction(async (db) => {
        require(actor, 'roles.manage')
        const role = (await roles(db)).find((candidate) => candidate.key === roleKey)
        if (!role) throw new Rejected('not-found')
        guard(checkRoleDeletion(role))
        requireEditableRole(actor, role)
        const inUse = await db.query('SELECT 1 FROM access_user_roles WHERE role_id = $1 LIMIT 1', [role.id])
        if (inUse.rows.length) throw new Rejected('role-in-use')
        await db.query('DELETE FROM access_roles WHERE id = $1', [role.id])
        await audit(db, actor, 'role.deleted', 'role', roleKey, { permissions: [...role.permissions].sort() })
      })
    },

    async setUserRoles(actor: AccessSubject, userId: number, roleKeys: readonly string[]): Promise<AdminResult> {
      return transaction(async (db) => {
        require(actor, 'users.manage')
        await lockAccount(db, userId)
        const all = await roles(db)
        const target = await loadAccessSubject(db, userId)
        guard(checkUserRolesChange(target, roleKeys, all.map((role) => role.key), { activeSuperAdmins: await countActiveSuperAdmins(db) }))
        requireManageable(actor, target)
        const current = new Set(target.roles.map((role) => role.key))
        const next = new Set(roleKeys)
        for (const role of all) {
          if (next.has(role.key) && !current.has(role.key)) requireHolds(actor, rolePermissions(role))
        }
        await db.query('DELETE FROM access_user_roles WHERE user_id = $1 AND NOT (role_id = ANY($2::int[]))', [userId, all.filter((role) => next.has(role.key)).map((role) => role.id)])
        for (const role of all.filter((candidate) => next.has(candidate.key) && !current.has(candidate.key))) {
          await db.query('INSERT INTO access_user_roles (user_id, role_id, assigned_by) VALUES ($1, $2, $3)', [userId, role.id, actor.userId])
        }
        await audit(db, actor, 'user.roles-changed', 'user', String(userId), { before: [...current].sort(), after: [...next].sort() })
      })
    },

    async setOverride(actor: AccessSubject, userId: number, permission: string, effect: OverrideEffect): Promise<AdminResult> {
      return transaction(async (db) => {
        require(actor, 'users.manage')
        await lockAccount(db, userId)
        const target = await loadAccessSubject(db, userId)
        guard(checkOverride(target, { permission, effect }))
        requireManageable(actor, target)
        if (effect === 'allow') requireHolds(actor, [permission])
        await db.query(
          `INSERT INTO access_user_overrides (user_id, permission, effect, changed_by) VALUES ($1, $2, $3, $4)
           ON CONFLICT (user_id, permission) DO UPDATE SET effect = EXCLUDED.effect, changed_by = EXCLUDED.changed_by, changed_at = now()`,
          [userId, permission, effect, actor.userId],
        )
        await audit(db, actor, 'user.override-set', 'user', String(userId), { permission, effect })
      })
    },

    async removeOverride(actor: AccessSubject, userId: number, permission: string): Promise<AdminResult> {
      return transaction(async (db) => {
        require(actor, 'users.manage')
        if (!isPermission(permission)) throw new Rejected('unknown-permission')
        await lockAccount(db, userId)
        requireManageable(actor, await loadAccessSubject(db, userId))
        const { rows } = await db.query('DELETE FROM access_user_overrides WHERE user_id = $1 AND permission = $2 RETURNING effect', [userId, permission])
        if (rows.length !== 1) throw new Rejected('not-found')
        await audit(db, actor, 'user.override-removed', 'user', String(userId), { permission })
      })
    },

    async setUserActive(actor: AccessSubject, userId: number, active: boolean): Promise<AdminResult> {
      return transaction(async (db) => {
        require(actor, 'users.manage')
        await lockAccount(db, userId)
        const target = await loadAccessSubject(db, userId)
        guard(checkUserStatusChange(target, active, { activeSuperAdmins: await countActiveSuperAdmins(db) }))
        requireManageable(actor, target)
        await db.query('UPDATE access_accounts SET active = $2, changed_by = $3, changed_at = now() WHERE user_id = $1', [userId, active, actor.userId])
        await audit(db, actor, active ? 'user.activated' : 'user.suspended', 'user', String(userId), {})
      })
    },

    async listAuditEvents(actor: AccessSubject, limit = 50): Promise<{ ok: true; events: Record<string, unknown>[] } | { ok: false; reason: AdminFailure }> {
      if (!effectivePermissions(actor).has('audit.read')) return { ok: false, reason: 'forbidden' }
      const db = await pool.connect()
      try {
        const { rows } = await db.query(
          'SELECT id, actor_user_id, action, target_type, target_id, details, created_at FROM access_audit_events ORDER BY id DESC LIMIT $1',
          [Math.min(Math.max(Math.trunc(limit), 1), 200)],
        )
        return { ok: true, events: rows }
      } finally {
        db.release()
      }
    },
  }
}

export type AccessAdmin = ReturnType<typeof createAccessAdmin>
