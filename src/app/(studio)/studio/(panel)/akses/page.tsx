import { can, permissionKeys } from '@/domain/access'
import { ConfirmButton } from '@/components/studio/confirm-button'
import { StatusBanner } from '@/components/studio/status-banner'
import { accessPool } from '@/server/access/payload-access'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { createRoleAction, deleteRoleAction, setRolePermissionsAction } from '../../actions'

export const dynamic = 'force-dynamic'

const permissionHelp: Record<string, string> = {
  'content.read': 'lihat konten',
  'content.write': 'tulis/ubah konten',
  'content.publish': 'terbitkan & hapus konten',
  'pricing.read': 'lihat harga',
  'pricing.write': 'ubah harga',
  'crm.read': 'lihat leads',
  'crm.write': 'kelola leads',
  'users.manage': 'kelola akun',
  'roles.manage': 'kelola peran',
  'system.manage': 'pengaturan sistem',
  'audit.read': 'baca audit log',
}

function PermissionBoxes({ selected, disabled }: { selected: readonly string[]; disabled?: boolean }) {
  return (
    <fieldset className="studio-permissions" disabled={disabled}>
      <legend className="studio-muted">Izin</legend>
      {permissionKeys.map((permission) => (
        <label key={permission} title={permissionHelp[permission]}>
          <input type="checkbox" name={`perm:${permission}`} defaultChecked={selected.includes(permission)} />
          <span><code>{permission}</code> <span className="studio-muted">{permissionHelp[permission]}</span></span>
        </label>
      ))}
    </fieldset>
  )
}

export default async function StudioRolesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const status = (await searchParams).status
  if (!can(actor, 'roles.manage')) {
    return (
      <header className="studio-page-header">
        <p className="studio-kicker">Peran & izin</p>
        <h1>Akses ditolak</h1>
        <p>Akun Anda tidak memiliki izin <code>roles.manage</code>.</p>
      </header>
    )
  }

  const roles = (await accessPool(payload).query<{ key: string; name: string; protected: boolean; permissions: string[] | null; members: number }>(
    `SELECT r.key, r.name, r.protected,
            array_remove(array_agg(DISTINCT p.permission), NULL) AS permissions,
            (SELECT count(*)::int FROM access_user_roles ur WHERE ur.role_id = r.id) AS members
       FROM access_roles r LEFT JOIN access_role_permissions p ON p.role_id = r.id
      GROUP BY r.id ORDER BY r.protected DESC, r.key`,
  )).rows

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">Peran & izin</p>
        <h1>Peran dan izin</h1>
        <p className="studio-muted">Perubahan berlaku pada permintaan berikutnya dari akun terkait dan tercatat di audit log.</p>
      </header>
      <StatusBanner status={status} />

      <div className="studio-grid">
        {roles.map((role) => (
          <form key={role.key} className="studio-card" action={setRolePermissionsAction}>
            <input type="hidden" name="role" value={role.key} />
            <div className="studio-card-head">
              <h2 className="studio-card-title">{role.name}</h2>
              <span className="studio-muted"><code>{role.key}</code> · {role.members} akun</span>
              {role.protected ? <span className="studio-badge">dilindungi · selalu semua izin</span> : null}
            </div>
            <PermissionBoxes selected={role.protected ? permissionKeys : (role.permissions ?? [])} disabled={role.protected} />
            {role.protected ? null : (
              <div className="studio-row">
                <button className="studio-button" type="submit">Simpan izin</button>
                <ConfirmButton className="studio-button danger" formAction={deleteRoleAction} message={`Hapus peran "${role.name}"? Peran yang masih dipakai akun tidak bisa dihapus.`}>
                  Hapus peran
                </ConfirmButton>
              </div>
            )}
          </form>
        ))}

        <form className="studio-card" action={createRoleAction}>
          <h2 className="studio-card-title">Peran baru</h2>
          <div className="studio-form-row">
            <label className="studio-field">Kunci (huruf kecil, angka, tanda hubung)
              <input name="key" type="text" pattern="[a-z][a-z0-9-]{1,63}" placeholder="reviewer" required />
            </label>
            <label className="studio-field">Nama tampilan
              <input name="name" type="text" maxLength={120} placeholder="Reviewer" required />
            </label>
          </div>
          <PermissionBoxes selected={[]} />
          <button className="studio-button" type="submit">Buat peran</button>
        </form>
      </div>
    </>
  )
}
