import { can, effectivePermissions, permissionKeys } from '@/domain/access'
import { permissionGroups, permissionLabels } from '@/components/studio/permission-catalog'
import { ChangeForm } from '@/components/studio/change-form'
import { SubmitButton } from '@/components/studio/submit-button'
import { StatusBanner } from '@/components/studio/status-banner'
import { accessPool } from '@/server/access/payload-access'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { createRoleAction, deleteRoleAction, setRolePermissionsAction } from '../../actions'
import { HelpLink } from '@/components/studio/help-link'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Peran & izin' }

function PermissionBoxes({ selected, disabled, grantable }: { selected: readonly string[]; disabled?: boolean; grantable?: ReadonlySet<string> }) {
  return (
    <div className="studio-permission-groups">
      {permissionGroups.map((group) => (
        <fieldset key={group.title} className="studio-permissions" disabled={disabled}>
          <legend>{group.title}</legend>
          {group.permissions.map((permission) => (
            <label key={permission}>
              <input
                type="checkbox"
                name={`perm:${permission}`}
                defaultChecked={selected.includes(permission)}
                disabled={grantable ? !grantable.has(permission) : undefined}
              />
              {permissionLabels[permission]}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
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
        <p>Akun Anda tidak memiliki izin <strong>Kelola peran & izin</strong>.</p>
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

  // Same rules as the server (admin-service): hold every permission of the role, and not be a member of it.
  const held: ReadonlySet<string> = effectivePermissions(actor)
  const actorRoles = new Set(actor.roles.map((role) => role.key))
  const editable = (role: { key: string; protected: boolean; permissions: string[] | null }) =>
    !role.protected && !actorRoles.has(role.key) && (role.permissions ?? []).every((permission) => held.has(permission))

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">Peran & izin</p>
        <h1>Peran dan izin</h1>
        <p className="studio-muted">Peran adalah kumpulan izin. Buka sebuah peran, centang izin yang boleh dipakai, lalu simpan. Perubahan langsung berlaku untuk semua akun dengan peran tersebut dan tercatat di audit log.</p>
        <HelpLink section="peran" />
      </header>
      <StatusBanner status={status} />

      <details name="peran" className="studio-card studio-disclosure studio-create">
        <summary className="studio-card-title">Buat peran baru</summary>
        <form className="studio-form" action={createRoleAction}>
          <label className="studio-field">Nama peran
            <input name="name" type="text" maxLength={60} placeholder="mis. Penulis" required />
          </label>
          <PermissionBoxes selected={[]} grantable={held} />
          {held.size < permissionKeys.length ? <p className="studio-muted">Izin yang tidak Anda miliki tidak bisa diberikan, jadi tampil nonaktif.</p> : null}
          <SubmitButton pendingLabel="Membuat peran…">Buat peran</SubmitButton>
        </form>
      </details>

      <div className="studio-grid">
        {roles.map((role) => (
          <details key={role.key} name="peran" className="studio-card studio-disclosure">
            <summary className="studio-role-summary">
              <span className="studio-card-title">{role.name}</span>
              <span className="studio-muted">
                {role.members} akun · {role.protected ? 'semua izin' : `${(role.permissions ?? []).length} izin`}
              </span>
              {role.protected ? <span className="studio-badge">dilindungi</span> : !editable(role) ? <span className="studio-badge">hanya lihat</span> : null}
            </summary>
            {editable(role) ? (
              <>
                <ChangeForm action={setRolePermissionsAction} saveLabel="Simpan izin" subject={`izin peran ${role.name}`}>
                  <input type="hidden" name="role" value={role.key} />
                  <PermissionBoxes selected={role.permissions ?? []} grantable={held} />
                </ChangeForm>
                <form action={deleteRoleAction} className="studio-row studio-role-delete">
                  <input type="hidden" name="role" value={role.key} />
                  <SubmitButton className="studio-button danger small" pendingLabel="Menghapus…" confirm={{ title: `Hapus peran ${role.name}?`, message: role.members ? `Peran ini masih dipakai ${role.members} akun. Lepaskan dulu dari akun tersebut sebelum menghapus.` : 'Peran akan dihapus permanen. Tindakan ini tercatat di audit log.', confirmLabel: 'Hapus peran' }}>
                    Hapus peran
                  </SubmitButton>
                </form>
              </>
            ) : (
              <>
                <PermissionBoxes selected={role.protected ? permissionKeys : (role.permissions ?? [])} disabled />
                <p className="studio-muted">
                  {role.protected
                    ? 'Super Admin selalu memiliki semua izin dan tidak bisa diubah atau dihapus.'
                    : actorRoles.has(role.key)
                      ? 'Anda memiliki peran ini, jadi perubahannya harus dilakukan oleh Super Admin lain.'
                      : 'Peran ini memiliki izin yang tidak Anda miliki, jadi hanya bisa dilihat.'}
                </p>
              </>
            )}
          </details>
        ))}

      </div>
    </>
  )
}
