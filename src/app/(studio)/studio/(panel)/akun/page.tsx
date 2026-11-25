import Link from 'next/link'
import { can } from '@/domain/access'
import { PasswordGenerator } from '@/components/studio/password-generator'
import { PasswordInput } from '@/components/studio/password-input'
import { SubmitButton } from '@/components/studio/submit-button'
import { StatusBanner } from '@/components/studio/status-banner'
import { accessPool } from '@/server/access/payload-access'
import { loadAccessSubject } from '@/server/access/subject-source'
import { canAssign, loadStudioRoles, manageBlock } from '@/server/studio/accounts'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { createAccountAction } from '../../actions'

export const dynamic = 'force-dynamic'

const blockText = { owner: 'Dilindungi', self: 'Akun Anda', higher: 'Akses lebih tinggi' } as const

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
  const roles = await loadStudioRoles(db)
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
        <p className="studio-muted">Pilih <strong>Kelola</strong> untuk mengubah peran, status, password, atau pengecualian izin sebuah akun.</p>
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
                <input type="checkbox" name="roles" value={role.key} defaultChecked={role.key === 'viewer' && canAssign(actor, role)} disabled={!canAssign(actor, role)} />
                {role.name}
              </label>
            ))}
          </fieldset>
          {roles.some((role) => !canAssign(actor, role)) ? <p className="studio-muted">Peran dengan izin yang tidak Anda miliki tampil nonaktif.</p> : null}
          <p className="studio-muted">Bagikan password awal lewat jalur aman (bukan chat grup), lalu minta pemilik akun menggantinya di menu Profil saya.</p>
          <SubmitButton pendingLabel="Membuat akun…">Buat akun</SubmitButton>
        </form>
      </details>

      <div className="studio-table-wrap">
        <table className="studio-table studio-accounts">
          <thead><tr><th scope="col">Akun</th><th scope="col">Status</th><th scope="col">Peran</th><th scope="col"><span className="studio-sr-only">Tindakan</span></th></tr></thead>
          <tbody>
            {users.map((user) => {
              const block = manageBlock(actor, user.access)
              return (
                <tr key={user.id}>
                  <td data-label="Akun">
                    <strong>{user.name || 'Tanpa nama'}</strong>
                    {user.id === actor.userId ? <span className="studio-badge">Anda</span> : null}
                    <div className="studio-muted studio-break">{user.email}</div>
                  </td>
                  <td data-label="Status">
                    {user.access.protectedOwner ? <span className="studio-badge">pemilik</span> : null}
                    <span className={`studio-badge ${user.access.active ? 'is-ok' : 'is-warning'}`}>{user.access.active ? 'aktif' : 'nonaktif'}</span>
                    {user.locked ? <span className="studio-badge is-warning">terkunci sementara</span> : null}
                    {user.access.overrides.length ? <span className="studio-badge">pengecualian izin</span> : null}
                  </td>
                  <td data-label="Peran">{roleNames(user.access.roles.map((role) => role.key)) || 'Belum ada peran'}</td>
                  <td data-label="Tindakan" className="studio-cell-action">
                    {block === null ? (
                      <Link className="studio-button secondary small" href={`/studio/akun/${user.id}`}>Kelola</Link>
                    ) : block === 'self' ? (
                      <Link className="studio-link" href="/studio/profil">Profil saya</Link>
                    ) : (
                      <span className="studio-muted">{blockText[block]}</span>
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
