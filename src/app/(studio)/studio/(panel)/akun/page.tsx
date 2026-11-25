import Link from 'next/link'
import { can, effectivePermissions, permissionKeys } from '@/domain/access'
import { groupedPermissions, permissionLabel } from '@/components/studio/permission-catalog'
import { PasswordGenerator } from '@/components/studio/password-generator'
import { PasswordInput } from '@/components/studio/password-input'
import { SubmitButton } from '@/components/studio/submit-button'
import { StatusBanner } from '@/components/studio/status-banner'
import { accessPool } from '@/server/access/payload-access'
import { loadAccessSubject } from '@/server/access/subject-source'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { createAccountAction, resetPasswordAction, setOverrideAction, setUserActiveAction, setUserRolesAction } from '../../actions'

export const dynamic = 'force-dynamic'

export default async function StudioAccountsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const status = (await searchParams).status
  if (!can(actor, 'users.manage')) {
    return (
      <header className="studio-page-header">
        <p className="studio-kicker">Akun</p>
        <h1>Akses ditolak</h1>
        <p>Akun Anda tidak memiliki izin <strong>Kelola akun</strong>.</p>
      </header>
    )
  }

  const db = accessPool(payload)
  const roles = (await db.query<{ key: string; name: string; permissions: string[] }>(
    `SELECT r.key, r.name,
            CASE WHEN r.protected THEN $1::text[] ELSE coalesce(array_remove(array_agg(p.permission), NULL), '{}') END AS permissions
       FROM access_roles r LEFT JOIN access_role_permissions p ON p.role_id = r.id
      GROUP BY r.id ORDER BY r.protected DESC, r.key`,
    [[...permissionKeys]],
  )).rows
  const held: ReadonlySet<string> = effectivePermissions(actor)
  // A role can be given only by someone holding all of its permissions (server rule).
  const assignable = (role: { permissions: string[] }) => role.permissions.every((permission) => held.has(permission))
  const roleNames = (keys: string[]) => roles.filter((role) => keys.includes(role.key)).map((role) => role.name).join(', ')
  const users = await Promise.all(
    (await db.query<{ id: number; email: string; name: string | null; locked: boolean }>('SELECT id, email, name, coalesce(lock_until > now(), false) AS locked FROM users ORDER BY id')).rows
      .map(async (user) => ({ ...user, access: await loadAccessSubject(db, user.id) })),
  )

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">Akun</p>
        <h1>Akun</h1>
        <p className="studio-muted">Akun baru hanya mendapat izin dari peran yang Anda pilih. Anda tidak bisa memberi peran yang tidak Anda miliki sendiri.</p>
      </header>
      <StatusBanner status={status} />

      <details className="studio-card studio-disclosure">
        <summary className="studio-card-title">+ Buat akun baru</summary>
        <form className="studio-form" action={createAccountAction}>
          <div className="studio-form-row">
            <label className="studio-field">Email<input name="email" type="email" autoComplete="off" required /></label>
            <label className="studio-field">Nama<input name="name" type="text" maxLength={120} placeholder="mis. Poetrie" /></label>
          </div>
          <div className="studio-form-row">
            <PasswordInput label="Password awal (min. 12 karakter)" name="password" autoComplete="new-password" minLength={12} />
            <PasswordInput label="Ulangi password" name="confirm" autoComplete="new-password" minLength={12} />
          </div>
          <PasswordGenerator fields={['password', 'confirm']} />
          <fieldset className="studio-permissions">
            <legend>Peran</legend>
            {roles.map((role) => (
              <label key={role.key}>
                <input type="checkbox" name="roles" value={role.key} defaultChecked={role.key === 'viewer' && assignable(role)} disabled={!assignable(role)} />
                {role.name}
              </label>
            ))}
          </fieldset>
          {roles.some((role) => !assignable(role)) ? <p className="studio-muted">Peran dengan izin yang tidak Anda miliki tampil nonaktif.</p> : null}
          <p className="studio-muted">Bagikan password awal lewat jalur aman (bukan chat grup), lalu minta pemilik akun menggantinya di menu Profil saya.</p>
          <SubmitButton pendingLabel="Membuat akun…">Buat akun</SubmitButton>
        </form>
      </details>

      <div className="studio-table-wrap">
        <table className="studio-table studio-accounts">
          <thead><tr><th scope="col">Akun</th><th scope="col">Status</th><th scope="col">Peran</th><th scope="col">Tindakan</th></tr></thead>
          <tbody>
            {users.map((user) => {
              const self = user.id === actor.userId
              // Same rule as the server: not yourself, not the owner, not a more powerful account.
              const manageable = !user.access.protectedOwner && !self
                && [...effectivePermissions({ ...user.access, active: true })].every((permission) => held.has(permission))
              return (
                <tr key={user.id}>
                  <td data-label="Akun">
                    <strong>{user.name || 'Tanpa nama'}</strong>
                    {self ? <span className="studio-badge">Anda</span> : null}
                    <div className="studio-muted studio-break">{user.email}</div>
                    {user.access.overrides.length ? (
                      <div className="studio-muted">Pengecualian: {user.access.overrides.map((override) => `${permissionLabel(override.permission)} (${override.effect === 'allow' ? 'diizinkan' : 'dilarang'})`).join(', ')}</div>
                    ) : null}
                  </td>
                  <td data-label="Status">
                    {user.access.protectedOwner ? <span className="studio-badge">pemilik</span> : null}
                    <span className={`studio-badge ${user.access.active ? 'is-ok' : 'is-warning'}`}>{user.access.active ? 'aktif' : 'nonaktif'}</span>
                    {user.locked ? <span className="studio-badge is-warning">terkunci sementara</span> : null}
                  </td>
                  <td data-label="Peran">
                    {manageable ? (
                      <form action={setUserRolesAction}>
                        <input type="hidden" name="user" value={user.id} />
                        <fieldset className="studio-permissions compact">
                          <legend className="studio-sr-only">Peran {user.email}</legend>
                          {roles.map((role) => (
                            <label key={role.key}>
                              <input type="checkbox" name="roles" value={role.key} defaultChecked={user.access.roles.some((assigned) => assigned.key === role.key)} disabled={!assignable(role)} />
                              {role.name}
                            </label>
                          ))}
                        </fieldset>
                        <SubmitButton className="studio-button small">Simpan peran</SubmitButton>
                      </form>
                    ) : (
                      <span>{roleNames(user.access.roles.map((role) => role.key)) || 'Belum ada peran'}</span>
                    )}
                  </td>
                  <td data-label="Tindakan">
                    {user.access.protectedOwner ? <span className="studio-muted">Dilindungi</span> : self ? (
                      <span className="studio-muted">Akun Anda. Ganti password di <Link href="/studio/profil">Profil saya</Link>.</span>
                    ) : !manageable ? (
                      <span className="studio-muted">Akses akun ini lebih tinggi dari Anda.</span>
                    ) : (
                      <div className="studio-stack">
                        <form action={setUserActiveAction}>
                          <input type="hidden" name="user" value={user.id} />
                          <input type="hidden" name="active" value={user.access.active ? 'false' : 'true'} />
                          {user.access.active ? (
                            <SubmitButton className="studio-button danger small" pendingLabel="Memproses…" confirm={`Nonaktifkan ${user.email}? Akun ini langsung keluar dan tidak bisa masuk sampai diaktifkan lagi.`}>Nonaktifkan</SubmitButton>
                          ) : (
                            <SubmitButton className="studio-button secondary small" pendingLabel="Memproses…">Aktifkan</SubmitButton>
                          )}
                        </form>
                        <details>
                          <summary className="studio-muted">Atur ulang password</summary>
                          <form action={resetPasswordAction} className="studio-stack">
                            <input type="hidden" name="user" value={user.id} />
                            <PasswordInput label="Password baru" name="password" autoComplete="new-password" minLength={12} />
                            <PasswordInput label="Ulangi" name="confirm" autoComplete="new-password" minLength={12} />
                            <PasswordGenerator fields={['password', 'confirm']} />
                            <SubmitButton className="studio-button secondary small" confirm={`Atur ulang password ${user.email}? Akun ini akan keluar dari semua perangkat.`}>Simpan password</SubmitButton>
                          </form>
                        </details>
                        <details>
                          <summary className="studio-muted">Pengecualian izin</summary>
                          <form action={setOverrideAction} className="studio-stack">
                            <input type="hidden" name="user" value={user.id} />
                            <p className="studio-muted">Untuk akun ini saja, di luar perannya.</p>
                            <select name="permission" defaultValue={groupedPermissions[0]} aria-label="Izin">
                              {groupedPermissions.map((permission) => <option key={permission} value={permission}>{permissionLabel(permission)}</option>)}
                            </select>
                            <select name="effect" defaultValue="allow" aria-label="Aturan">
                              <option value="allow">Izinkan</option>
                              <option value="deny">Larang</option>
                              <option value="remove">Hapus pengecualian</option>
                            </select>
                            <SubmitButton className="studio-button secondary small">Terapkan</SubmitButton>
                          </form>
                        </details>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
