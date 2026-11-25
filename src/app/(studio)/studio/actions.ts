'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { can, passwordProblems, permissionKeys, type OverrideEffect } from '@/domain/access'
import { createAccessAdmin, type AccessAdminPool, type AdminResult } from '@/server/access/admin-service'
import { accessPool } from '@/server/access/payload-access'
import { roleKeyFromName } from '@/components/studio/permission-catalog'
import { loadAccessSubject } from '@/server/access/subject-source'
import {
  clearSessionCookie,
  requireCmsEnabled,
  requireSubject,
  setSessionCookie,
  studioPayload,
} from '@/server/studio/runtime'

// Studio server actions (A01/A02). Next.js rejects cross-origin posts; every
// action re-checks the session and permissions on the server (F04) and
// redirects to a fixed page with a status key (never user-supplied URLs).

type StudioPage = '/studio/akses' | '/studio/akun' | '/studio/profil' | `/studio/akun/${number}`

/** Detail page of one account; ids are validated integers, never raw input. */
const accountPage = (userId: number): StudioPage => (Number.isInteger(userId) && userId > 0 ? `/studio/akun/${userId}` : '/studio/akun')

/** Shared password policy (min 6, no spaces, not common, not the email); null when acceptable. */
const passwordIssue = (password: string, confirm: string, email = ''): 'password-mismatch' | 'weak-password' | null =>
  password !== confirm ? 'password-mismatch' : passwordProblems(password, email).length ? 'weak-password' : null

export async function loginAction(formData: FormData) {
  requireCmsEnabled()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  if (!email || !password) redirect('/studio/login?error=1')
  const payload = await studioPayload()
  let token: string | undefined
  let exp: number | undefined
  let userId: number | undefined
  try {
    const result = await payload.login({ collection: 'users', data: { email, password } })
    token = result.token
    exp = result.exp
    userId = Number(result.user?.id)
  } catch (error) {
    // Wrong email and wrong password share one message (no account
    // enumeration); a temporary lock is explained like common apps do.
    redirect((error as { name?: string })?.name === 'LockedAuth' ? '/studio/login?error=locked' : '/studio/login?error=1')
  }
  if (!token || !userId) redirect('/studio/login?error=1')
  // Suspended accounts (or accounts without access rows) may not sign in (A02).
  const db = accessPool(payload)
  if (!(await loadAccessSubject(db, userId)).active) {
    await db.query('DELETE FROM users_sessions WHERE _parent_id = $1', [userId])
    redirect('/studio/login?error=suspended')
  }
  await setSessionCookie(token, exp)
  redirect('/studio')
}

export async function logoutAction() {
  requireCmsEnabled()
  const payload = await studioPayload()
  const { user } = await payload.auth({ headers: await headers() })
  const sessionId = (user as { _sid?: unknown } | null)?._sid
  if (user && typeof sessionId === 'string') {
    // Ends the server-side session, not only the browser cookie.
    await accessPool(payload).query('DELETE FROM users_sessions WHERE id = $1 AND _parent_id = $2', [sessionId, user.id])
  }
  await clearSessionCookie()
  redirect('/studio/login?logout=1')
}

async function administer(
  page: StudioPage,
  run: (admin: ReturnType<typeof createAccessAdmin>, actor: Awaited<ReturnType<typeof requireSubject>>) => Promise<AdminResult>,
) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const admin = createAccessAdmin(accessPool(payload) as unknown as AccessAdminPool)
  const result = await run(admin, actor)
  // Navigation and names live in the shared layout; refresh it after changes.
  revalidatePath('/studio', 'layout')
  redirect(`${page}?status=${result.ok ? 'ok' : result.reason}`)
}

const selectedPermissions = (formData: FormData) =>
  permissionKeys.filter((permission) => formData.get(`perm:${permission}`) === 'on')

export async function setRolePermissionsAction(formData: FormData) {
  const roleKey = String(formData.get('role') ?? '')
  await administer('/studio/akses', (admin, actor) => admin.setRolePermissions(actor, roleKey, selectedPermissions(formData)))
}

export async function createRoleAction(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim().slice(0, 60)
  if (!name) redirect('/studio/akses?status=invalid-input')
  // The role key is derived from the name, so the owner only types a name.
  const key = roleKeyFromName(name)
  requireCmsEnabled()
  const payload = await studioPayload()
  // Sign-in and permission first; createRole re-checks inside its transaction.
  if (!can(await requireSubject(payload), 'roles.manage')) redirect('/studio/akses?status=forbidden')
  const taken = await accessPool(payload).query('SELECT 1 FROM access_roles WHERE key = $1 OR lower(name) = lower($2)', [key, name])
  if (taken.rows.length) redirect('/studio/akses?status=role-taken')
  await administer('/studio/akses', (admin, actor) => admin.createRole(actor, { key, name, permissions: selectedPermissions(formData) }))
}

export async function deleteRoleAction(formData: FormData) {
  const roleKey = String(formData.get('role') ?? '')
  await administer('/studio/akses', (admin, actor) => admin.deleteRole(actor, roleKey))
}

export async function setUserRolesAction(formData: FormData) {
  const userId = Number(formData.get('user'))
  const roles = formData.getAll('roles').map(String)
  await administer(accountPage(userId), (admin, actor) => admin.setUserRoles(actor, userId, roles))
}

export async function setUserActiveAction(formData: FormData) {
  const userId = Number(formData.get('user'))
  const active = formData.get('active') === 'true'
  await administer(accountPage(userId), (admin, actor) => admin.setUserActive(actor, userId, active))
}

export async function setOverrideAction(formData: FormData) {
  const userId = Number(formData.get('user'))
  const permission = String(formData.get('permission') ?? '')
  const effect = String(formData.get('effect') ?? '')
  if (effect === 'remove') {
    await administer(accountPage(userId), (admin, actor) => admin.removeOverride(actor, userId, permission))
    return
  }
  if (effect !== 'allow' && effect !== 'deny') redirect(`${accountPage(userId)}?status=invalid-input`)
  await administer(accountPage(userId), (admin, actor) => admin.setOverride(actor, userId, permission, effect as OverrideEffect))
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Creates an account with an initial password and roles (A02). */
export async function createAccountAction(formData: FormData) {
  requireCmsEnabled()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const name = String(formData.get('name') ?? '').trim().slice(0, 120)
  const password = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm') ?? '')
  const roles = formData.getAll('roles').map(String)
  if (!emailPattern.test(email)) redirect('/studio/akun?status=invalid-input')
  const createIssue = passwordIssue(password, confirm, email)
  if (createIssue) redirect(`/studio/akun?status=${createIssue}`)

  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const admin = createAccessAdmin(accessPool(payload) as unknown as AccessAdminPool)
  // Authorize and check every role before anything is written.
  const allowed = await admin.checkNewAccountRoles(actor, roles)
  if (!allowed.ok) redirect(`/studio/akun?status=${allowed.reason}`)
  const taken = await accessPool(payload).query('SELECT 1 FROM users WHERE lower(email) = $1', [email])
  if (taken.rows.length) redirect('/studio/akun?status=email-taken')

  const actorDoc = await payload.findByID({ collection: 'users', id: actor.userId, overrideAccess: true })
  // Payload hashes the password; access is enforced again (users.manage).
  const created = await payload.create({
    collection: 'users',
    data: { email, password, name: name || undefined },
    overrideAccess: false,
    user: { ...actorDoc, collection: 'users' },
  })
  const result = await admin.registerAccount(actor, Number(created.id), roles)
  revalidatePath('/studio', 'layout')
  redirect(result.ok ? `${accountPage(Number(created.id))}?status=created` : `/studio/akun?status=${result.reason}`)
}

/** Self-service password change; ends every other session (A02). */
export async function changePasswordAction(formData: FormData) {
  requireCmsEnabled()
  const current = String(formData.get('current') ?? '')
  const next = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm') ?? '')
  if (next !== confirm) redirect('/studio/profil?status=password-mismatch')

  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const db = accessPool(payload)
  const { rows } = await db.query<{ email: string }>('SELECT email FROM users WHERE id = $1', [actor.userId])
  const email = rows[0]?.email
  if (!email) redirect('/studio/login')
  if (passwordIssue(next, confirm, email)) redirect('/studio/profil?status=weak-password')
  if (next === current) redirect('/studio/profil?status=same-password')
  try {
    // Re-authenticate with the current password (counts towards the lock).
    await payload.login({ collection: 'users', data: { email, password: current } })
  } catch {
    redirect('/studio/profil?status=wrong-password')
  }
  // Own account only, after re-authentication: a trusted server-side update.
  await payload.update({ collection: 'users', id: actor.userId, data: { password: next }, overrideAccess: true })
  await db.query('DELETE FROM users_sessions WHERE _parent_id = $1', [actor.userId])
  await createAccessAdmin(db as unknown as AccessAdminPool).recordPasswordChange(actor)
  const fresh = await payload.login({ collection: 'users', data: { email, password: next } })
  if (fresh.token) await setSessionCookie(fresh.token, fresh.exp)
  redirect('/studio/profil?status=password-changed')
}

/** Sets a new password for another account (A02; no email service yet). */
export async function resetPasswordAction(formData: FormData) {
  requireCmsEnabled()
  const userId = Number(formData.get('user'))
  const password = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm') ?? '')
  if (!Number.isInteger(userId) || userId <= 0) redirect('/studio/akun?status=invalid-input')
  if (password !== confirm) redirect(`${accountPage(userId)}?status=password-mismatch`)
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const admin = createAccessAdmin(accessPool(payload) as unknown as AccessAdminPool)
  // Authorized first: users.manage, not yourself, not the owner, not a more powerful account.
  const allowed = await admin.checkPasswordReset(actor, userId)
  if (!allowed.ok) redirect(`${accountPage(userId)}?status=${allowed.reason}`)
  const target = await accessPool(payload).query<{ email: string }>('SELECT email FROM users WHERE id = $1', [userId])
  if (passwordIssue(password, confirm, target.rows[0]?.email ?? '')) redirect(`${accountPage(userId)}?status=weak-password`)
  await payload.update({ collection: 'users', id: userId, data: { password }, overrideAccess: true })
  const result = await admin.completePasswordReset(actor, userId)
  revalidatePath('/studio', 'layout')
  redirect(`${accountPage(userId)}?status=${result.ok ? 'password-reset' : result.reason}`)
}

/** Changes the signed-in account's display name (A02). */
export async function updateNameAction(formData: FormData) {
  requireCmsEnabled()
  const name = String(formData.get('name') ?? '').trim().slice(0, 120)
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  await accessPool(payload).query('UPDATE users SET name = $2, updated_at = now() WHERE id = $1', [actor.userId, name || null])
  revalidatePath('/studio', 'layout')
  redirect('/studio/profil?status=ok')
}
