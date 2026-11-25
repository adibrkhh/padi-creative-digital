import { can } from '@/domain/access'
import { groupedPermissions, permissionLabel } from '@/components/studio/permission-catalog'
import { PasswordGenerator } from '@/components/studio/password-generator'
import { ConfirmButton } from '@/components/studio/confirm-button'
import { StatusBanner } from '@/components/studio/status-banner'
import { accessPool } from '@/server/access/payload-access'
import { loadAccessSubject } from '@/server/access/subject-source'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { createAccountAction, setOverrideAction, setUserActiveAction, setUserRolesAction } from '../../actions'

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
  const roles = (await db.query<{ key: string; name: string }>('SELECT key, name FROM access_roles ORDER BY protected DESC, key')).rows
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
            <label className="studio-field">Nama<input name="name" type="text" maxLength={120} placeholder="Poetrie" /></label>
          </div>
          <div className="studio-form-row">
            <label className="studio-field">Password awal (min. 12 karakter)<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
            <label className="studio-field">Ulangi password<input name="confirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
          </div>
          <PasswordGenerator fields={['password', 'confirm']} />
          <fieldset className="studio-permissions">
            <legend>Peran</legend>
            {roles.map((role) => (
              <label key={role.key}><input type="checkbox" name="roles" value={role.key} defaultChecked={role.key === 'viewer'} />{role.name}</label>
            ))}
          </fieldset>
          <p className="studio-muted">Bagikan password awal lewat jalur aman (bukan chat grup), lalu minta pemilik akun menggantinya di menu Profil.</p>
          <button className="studio-button" type="submit">Buat akun</button>
        </form>
      </details>

      <div className="studio-table-wrap">
        <table className="studio-table studio-accounts">
          <thead><tr><th scope="col">Akun</th><th scope="col">Status</th><th scope="col">Peran</th><th scope="col">Tindakan</th></tr></thead>
          <tbody>
            {users.map((user) => {
              const locked = user.locked
              return (
                <tr key={user.id}>
                  <td>
                    <strong>{user.name || 'Tanpa nama'}</strong>
                    {user.id === actor.userId ? <span className="studio-badge">Anda</span> : null}
                    <div className="studio-muted">{user.email}</div>
                    {user.access.overrides.length ? (
                      <div className="studio-muted">Aturan khusus: {user.access.overrides.map((override) => `${permissionLabel(override.permission)} (${override.effect === 'allow' ? 'diizinkan' : 'dilarang'})`).join(', ')}</div>
                    ) : null}
                  </td>
                  <td>
                    {user.access.protectedOwner ? <span className="studio-badge">pemilik</span> : null}
                    <span className={`studio-badge ${user.access.active ? 'is-ok' : 'is-warning'}`}>{user.access.active ? 'aktif' : 'nonaktif'}</span>
                    {locked ? <span className="studio-badge is-warning">terkunci sementara</span> : null}
                  </td>
                  <td>
                    <form action={setUserRolesAction}>
                      <input type="hidden" name="user" value={user.id} />
                      <fieldset className="studio-permissions compact" disabled={user.access.protectedOwner}>
                        <legend className="studio-sr-only">Peran {user.email}</legend>
                        {roles.map((role) => (
                          <label key={role.key}>
                            <input type="checkbox" name="roles" value={role.key} defaultChecked={user.access.roles.some((assigned) => assigned.key === role.key)} />
                            {role.name}
                          </label>
                        ))}
                      </fieldset>
                      {user.access.protectedOwner ? null : <button className="studio-button small" type="submit">Simpan peran</button>}
                    </form>
                  </td>
                  <td>
                    {user.access.protectedOwner ? <span className="studio-muted">Dilindungi</span> : (
                      <div className="studio-stack">
                        <form action={setUserActiveAction}>
                          <input type="hidden" name="user" value={user.id} />
                          <input type="hidden" name="active" value={user.access.active ? 'false' : 'true'} />
                          {user.access.active ? (
                            <ConfirmButton className="studio-button danger small" message={`Nonaktifkan ${user.email}? Akun ini langsung kehilangan akses.`}>Nonaktifkan</ConfirmButton>
                          ) : (
                            <button className="studio-button secondary small" type="submit">Aktifkan</button>
                          )}
                        </form>
                        <details>
                          <summary className="studio-muted">Pengecualian izin</summary>
                          <form action={setOverrideAction} className="studio-stack">
                            <input type="hidden" name="user" value={user.id} />
                            <p className="studio-muted">Pengecualian untuk akun ini saja, di luar perannya.</p>
                            <select name="permission" defaultValue={groupedPermissions[0]} aria-label="Izin">
                              {groupedPermissions.map((permission) => <option key={permission} value={permission}>{permissionLabel(permission)}</option>)}
                            </select>
                            <select name="effect" defaultValue="allow" aria-label="Aturan">
                              <option value="allow">Izinkan</option>
                              <option value="deny">Larang</option>
                              <option value="remove">Hapus pengecualian</option>
                            </select>
                            <button className="studio-button secondary small" type="submit">Terapkan</button>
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
