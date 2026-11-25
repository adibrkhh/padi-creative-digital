'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { permissionKeys, type OverrideEffect } from '@/domain/access'
import { createAccessAdmin, type AccessAdminPool, type AdminResult } from '@/server/access/admin-service'
import { accessPool } from '@/server/access/payload-access'
import {
  clearSessionCookie,
  requireCmsEnabled,
  requireSubject,
  setSessionCookie,
  studioPayload,
} from '@/server/studio/runtime'

// A01 studio actions. Next.js server actions reject cross-origin posts; every
// action re-checks the session and permissions on the server (F04).

export async function loginAction(formData: FormData) {
  requireCmsEnabled()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  if (!email || !password) redirect('/studio/login?error=1')
  const payload = await studioPayload()
  let token: string | undefined
  let exp: number | undefined
  try {
    const result = await payload.login({ collection: 'users', data: { email, password } })
    token = result.token
    exp = result.exp
  } catch {
    // Same message for wrong credentials and locked accounts (no enumeration).
    redirect('/studio/login?error=1')
  }
  if (!token) redirect('/studio/login?error=1')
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

async function administer(run: (admin: ReturnType<typeof createAccessAdmin>, actor: Awaited<ReturnType<typeof requireSubject>>) => Promise<AdminResult>) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const admin = createAccessAdmin(accessPool(payload) as unknown as AccessAdminPool)
  const result = await run(admin, actor)
  redirect(`/studio/akses?status=${result.ok ? 'ok' : result.reason}`)
}

const selectedPermissions = (formData: FormData) =>
  permissionKeys.filter((permission) => formData.get(`perm:${permission}`) === 'on')

export async function setRolePermissionsAction(formData: FormData) {
  const roleKey = String(formData.get('role') ?? '')
  await administer((admin, actor) => admin.setRolePermissions(actor, roleKey, selectedPermissions(formData)))
}

export async function createRoleAction(formData: FormData) {
  const key = String(formData.get('key') ?? '').trim()
  const name = String(formData.get('name') ?? '').trim()
  await administer((admin, actor) => admin.createRole(actor, { key, name, permissions: selectedPermissions(formData) }))
}

export async function deleteRoleAction(formData: FormData) {
  const roleKey = String(formData.get('role') ?? '')
  await administer((admin, actor) => admin.deleteRole(actor, roleKey))
}

export async function setUserRolesAction(formData: FormData) {
  const userId = Number(formData.get('user'))
  const roles = formData.getAll('roles').map(String)
  await administer((admin, actor) => admin.setUserRoles(actor, userId, roles))
}

export async function setUserActiveAction(formData: FormData) {
  const userId = Number(formData.get('user'))
  const active = formData.get('active') === 'true'
  await administer((admin, actor) => admin.setUserActive(actor, userId, active))
}

export async function setOverrideAction(formData: FormData) {
  const userId = Number(formData.get('user'))
  const permission = String(formData.get('permission') ?? '')
  const effect = String(formData.get('effect') ?? '')
  if (effect === 'remove') {
    await administer((admin, actor) => admin.removeOverride(actor, userId, permission))
    return
  }
  if (effect !== 'allow' && effect !== 'deny') redirect('/studio/akses?status=invalid-input')
  await administer((admin, actor) => admin.setOverride(actor, userId, permission, effect as OverrideEffect))
}
