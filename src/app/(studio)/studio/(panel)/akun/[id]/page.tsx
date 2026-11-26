import Link from 'next/link'
import { notFound } from 'next/navigation'
import { can, effectivePermissions } from '@/domain/access'
import { ChangeForm } from '@/components/studio/change-form'
import { groupedPermissions, permissionGroups, permissionLabel } from '@/components/studio/permission-catalog'
import { PasswordGenerator } from '@/components/studio/password-generator'
import { PasswordPair } from '@/components/studio/password-pair'
import { StatusBanner } from '@/components/studio/status-banner'
import { SubmitButton } from '@/components/studio/submit-button'
import { accessPool } from '@/server/access/payload-access'
import { loadAccessSubject } from '@/server/access/subject-source'
import { canAssign, loadStudioRoles, manageBlock } from '@/server/studio/accounts'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { resetPasswordAction, setOverrideAction, setUserActiveAction, setUserRolesAction } from '../../../actions'
import { HelpLink } from '@/components/studio/help-link'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Kelola akun' }

const blockText = {
  owner: 'Akun pemilik dilindungi. Pemulihan hanya lewat workflow GitHub "Account owner".',
  self: 'Ini akun Anda. Untuk mencegah Anda terkunci sendiri, akun Anda diubah oleh Super Admin lain. Password Anda diganti di Profil saya.',
  higher: 'Akun ini memiliki akses lebih tinggi dari Anda, jadi hanya bisa dilihat.',
} as const

// Account detail (A02): one place per account, one form per kind of change,
// so unsaved edits in one account never mix with another.
export default async function StudioAccountPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | undefined>>
}) {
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
  const userId = Number((await params).id)
  if (!Number.isInteger(userId) || userId <= 0) notFound()

  const db = accessPool(payload)
  const { rows } = await db.query<{ email: string; name: string | null; locked: boolean }>(
    'SELECT email, name, coalesce(lock_until > now(), false) AS locked FROM users WHERE id = $1',
    [userId],
  )
  const account = rows[0]
  if (!account) notFound()
  const target = await loadAccessSubject(db, userId)
  const roles = await loadStudioRoles(db)
  const block = manageBlock(actor, target)
  const assigned = new Set(target.roles.map((role) => role.key))
  const permissions = new Set<string>(effectivePermissions(target))

  return (
    <>
      <p className="studio-back"><Link className="studio-link" href="/studio/akun">← Semua akun</Link></p>
      <header className="studio-page-header">
        <p className="studio-kicker">Kelola akun</p>
        <h1>{account.name || 'Tanpa nama'}</h1>
        <p className="studio-muted studio-break">
          {account.email}
          {target.protectedOwner ? <span className="studio-badge">pemilik</span> : null}
          <span className={`studio-badge ${target.active ? 'is-ok' : 'is-warning'}`}>{target.active ? 'aktif' : 'nonaktif'}</span>
          {account.locked ? <span className="studio-badge is-warning">terkunci sementara</span> : null}
        </p>
        <HelpLink section="akun" />
      </header>
      <StatusBanner status={status} />

      {block ? (
        <section className="studio-card studio-grid">
          <p>{blockText[block]}</p>
          <p className="studio-muted">Peran: {roles.filter((role) => assigned.has(role.key)).map((role) => role.name).join(', ') || 'belum ada'}</p>
        </section>
      ) : (
        <div className="studio-grid">
          <section className="studio-card" aria-labelledby="roles-heading">
            <h2 id="roles-heading" className="studio-card-title">Peran</h2>
            <ChangeForm action={setUserRolesAction} className="studio-form" saveLabel="Simpan peran" subject={`peran ${account.name || account.email}`}>
              <input type="hidden" name="user" value={userId} />
              <fieldset className="studio-permissions">
                <legend className="studio-sr-only">Peran {account.email}</legend>
                {roles.map((role) => (
                  <label key={role.key}>
                    <input type="checkbox" name="roles" value={role.key} defaultChecked={assigned.has(role.key)} disabled={!canAssign(actor, role)} />
                    {role.name}
                  </label>
                ))}
              </fieldset>
              {roles.some((role) => !canAssign(actor, role)) ? <p className="studio-muted">Peran dengan izin yang tidak Anda miliki tampil nonaktif.</p> : null}
            </ChangeForm>
          </section>

          <section className="studio-card studio-grid" aria-labelledby="access-heading">
            <h2 id="access-heading" className="studio-card-title">Akses saat ini</h2>
            {permissions.size ? (
              <dl className="studio-access-list">
                {permissionGroups.map((group) => {
                  const granted = group.permissions.filter((permission) => permissions.has(permission))
                  return granted.length ? (
                    <div key={group.title}><dt>{group.title}</dt><dd>{granted.map(permissionLabel).join(' · ')}</dd></div>
                  ) : null
                })}
              </dl>
            ) : <p className="studio-muted">Tidak ada izin{target.active ? '' : ' (akun nonaktif)'}.</p>}
          </section>

          <section className="studio-card studio-grid" aria-labelledby="override-heading">
            <h2 id="override-heading" className="studio-card-title">Pengecualian izin</h2>
            <p className="studio-muted">Untuk akun ini saja, di luar perannya. Biasanya tidak diperlukan.</p>
            {target.overrides.length ? (
              <ul className="studio-list">
                {target.overrides.map((override) => (
                  <li key={override.permission}>
                    <span>{permissionLabel(override.permission)}: <strong>{override.effect === 'allow' ? 'diizinkan' : 'dilarang'}</strong></span>
                    <form action={setOverrideAction}>
                      <input type="hidden" name="user" value={userId} />
                      <input type="hidden" name="permission" value={override.permission} />
                      <input type="hidden" name="effect" value="remove" />
                      <SubmitButton className="studio-button secondary small" pendingLabel="Menghapus…">Hapus</SubmitButton>
                    </form>
                  </li>
                ))}
              </ul>
            ) : null}
            <form action={setOverrideAction} className="studio-form-row studio-inline-form">
              <input type="hidden" name="user" value={userId} />
              <label className="studio-field">Izin
                <select name="permission" defaultValue={groupedPermissions[0]}>
                  {groupedPermissions.map((permission) => <option key={permission} value={permission}>{permissionLabel(permission)}</option>)}
                </select>
              </label>
              <label className="studio-field">Aturan
                <select name="effect" defaultValue="allow">
                  <option value="allow">Izinkan</option>
                  <option value="deny">Larang</option>
                </select>
              </label>
              <SubmitButton className="studio-button secondary small">Tambah pengecualian</SubmitButton>
            </form>
          </section>

          <section className="studio-card studio-grid" aria-labelledby="password-heading">
            <h2 id="password-heading" className="studio-card-title">Atur ulang password</h2>
            <p className="studio-muted">Untuk akun yang lupa password. Akun ini akan keluar dari semua perangkat dan kuncinya dibuka.</p>
            <form action={resetPasswordAction} className="studio-form">
              <input type="hidden" name="user" value={userId} />
              <PasswordPair email={account.email} />
              <PasswordGenerator fields={['password', 'confirm']} />
              <SubmitButton className="studio-button secondary" confirm={{ title: 'Atur ulang password?', message: `${account.email} akan keluar dari semua perangkat dan harus masuk dengan password baru.`, confirmLabel: 'Atur ulang password', tone: 'default' }}>Simpan password baru</SubmitButton>
            </form>
          </section>

          <section className="studio-card studio-grid studio-danger-zone" aria-labelledby="status-heading">
            <h2 id="status-heading" className="studio-card-title">Status akun</h2>
            <form action={setUserActiveAction} className="studio-grid">
              <input type="hidden" name="user" value={userId} />
              <input type="hidden" name="active" value={target.active ? 'false' : 'true'} />
              {target.active ? (
                <>
                  <p className="studio-muted">Akun yang dinonaktifkan langsung keluar dan tidak bisa masuk sampai diaktifkan lagi. Datanya tetap tersimpan.</p>
                  <SubmitButton className="studio-button danger" pendingLabel="Memproses…" confirm={{ title: 'Nonaktifkan akun?', message: `${account.email} akan langsung keluar dan tidak bisa masuk sampai diaktifkan lagi. Datanya tetap tersimpan.`, confirmLabel: 'Nonaktifkan akun' }}>Nonaktifkan akun</SubmitButton>
                </>
              ) : (
                <>
                  <p className="studio-muted">Akun ini sedang nonaktif.</p>
                  <SubmitButton className="studio-button secondary" pendingLabel="Memproses…">Aktifkan kembali</SubmitButton>
                </>
              )}
            </form>
          </section>
        </div>
      )}
    </>
  )
}
