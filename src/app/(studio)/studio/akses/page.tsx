import Link from 'next/link'
import { can, permissionKeys } from '@/domain/access'
import { createAccessAdmin, type AccessAdminPool } from '@/server/access/admin-service'
import { accessPool } from '@/server/access/payload-access'
import { loadAccessSubject } from '@/server/access/subject-source'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import {
  createRoleAction,
  deleteRoleAction,
  setOverrideAction,
  setRolePermissionsAction,
  setUserActiveAction,
  setUserRolesAction,
} from '../actions'

export const dynamic = 'force-dynamic'

const messages: Record<string, string> = {
  ok: 'Perubahan tersimpan.',
  forbidden: 'Anda tidak memiliki izin untuk perubahan ini.',
  'privilege-escalation': 'Ditolak: Anda tidak bisa memberikan peran atau izin yang tidak Anda miliki sendiri.',
  'protected-owner': 'Ditolak: akun pemilik dilindungi.',
  'protected-role': 'Ditolak: peran Super Admin dilindungi.',
  'last-super-admin': 'Ditolak: harus selalu ada minimal satu Super Admin aktif.',
  'role-in-use': 'Peran masih dipakai oleh akun. Lepaskan dulu dari akun terkait.',
  'unknown-permission': 'Izin tidak dikenal.',
  'unknown-role': 'Peran tidak dikenal.',
  'not-found': 'Data tidak ditemukan.',
  'invalid-input': 'Isian belum valid. Kunci peran: huruf kecil, angka dan tanda hubung.',
}

export default async function StudioAccessPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const canRoles = can(actor, 'roles.manage')
  const canUsers = can(actor, 'users.manage')
  const canAudit = can(actor, 'audit.read')
  const status = (await searchParams).status

  if (!canRoles && !canUsers && !canAudit) {
    return (
      <main className="studio-shell" id="main-content">
        <p className="studio-kicker">PAdi Studio</p>
        <h1>Akses ditolak</h1>
        <p>Akun Anda tidak memiliki izin pengelolaan akses.</p>
        <Link href="/studio">Kembali</Link>
      </main>
    )
  }

  const db = accessPool(payload)
  const roles = (await db.query<{ key: string; name: string; protected: boolean; permissions: string[] | null }>(
    `SELECT r.key, r.name, r.protected, array_remove(array_agg(p.permission ORDER BY p.permission), NULL) AS permissions
       FROM access_roles r LEFT JOIN access_role_permissions p ON p.role_id = r.id
      GROUP BY r.id ORDER BY r.protected DESC, r.key`,
  )).rows
  const users = canUsers
    ? await Promise.all((await db.query<{ id: number; email: string; name: string | null }>('SELECT id, email, name FROM users ORDER BY id')).rows
      .map(async (user) => ({ ...user, access: await loadAccessSubject(db, user.id) })))
    : []
  const audit = canAudit ? await createAccessAdmin(db as unknown as AccessAdminPool).listAuditEvents(actor, 50) : null

  return (
    <main className="studio-shell" id="main-content">
      <p className="studio-kicker"><Link href="/studio">PAdi Studio</Link></p>
      <h1>Kelola akses</h1>
      {status ? <p className="studio-notice" role="status">{messages[status] ?? 'Perubahan tidak dapat disimpan.'}</p> : null}

      {canRoles ? (
        <section aria-labelledby="roles-heading">
          <h2 id="roles-heading">Peran dan izin</h2>
          <div className="studio-grid">
            {roles.map((role) => (
              <form key={role.key} className="studio-card" action={setRolePermissionsAction}>
                <input type="hidden" name="role" value={role.key} />
                <strong>{role.name}</strong> <span className="studio-muted">({role.key}{role.protected ? ', dilindungi — selalu semua izin' : ''})</span>
                <fieldset className="studio-permissions" disabled={role.protected}>
                  <legend className="studio-muted">Izin</legend>
                  {permissionKeys.map((permission) => (
                    <label key={permission}>
                      <input type="checkbox" name={`perm:${permission}`} defaultChecked={role.protected || (role.permissions ?? []).includes(permission)} />
                      {permission}
                    </label>
                  ))}
                </fieldset>
                {role.protected ? null : (
                  <div className="studio-row">
                    <button className="studio-button" type="submit">Simpan izin</button>
                    <button className="studio-button secondary" type="submit" formAction={deleteRoleAction}>Hapus peran</button>
                  </div>
                )}
              </form>
            ))}
            <form className="studio-card studio-form" action={createRoleAction}>
              <strong>Peran baru</strong>
              <label>Kunci (contoh: reviewer)<input name="key" type="text" pattern="[a-z][a-z0-9-]{1,63}" required /></label>
              <label>Nama<input name="name" type="text" maxLength={120} required /></label>
              <fieldset className="studio-permissions">
                <legend className="studio-muted">Izin</legend>
                {permissionKeys.map((permission) => (
                  <label key={permission}><input type="checkbox" name={`perm:${permission}`} />{permission}</label>
                ))}
              </fieldset>
              <button className="studio-button" type="submit">Buat peran</button>
            </form>
          </div>
        </section>
      ) : null}

      {canUsers ? (
        <section aria-labelledby="users-heading">
          <h2 id="users-heading">Akun</h2>
          <div className="studio-grid">
            {users.map((user) => (
              <div key={user.id} className="studio-card">
                <strong>{user.name || user.email}</strong> <span className="studio-muted">{user.email}{user.access.protectedOwner ? ' · pemilik (dilindungi)' : ''}{user.access.active ? '' : ' · nonaktif'}</span>
                <form action={setUserRolesAction}>
                  <input type="hidden" name="user" value={user.id} />
                  <fieldset className="studio-permissions">
                    <legend className="studio-muted">Peran</legend>
                    {roles.map((role) => (
                      <label key={role.key}>
                        <input type="checkbox" name="roles" value={role.key} defaultChecked={user.access.roles.some((assigned) => assigned.key === role.key)} />
                        {role.key}
                      </label>
                    ))}
                  </fieldset>
                  <div className="studio-row">
                    <button className="studio-button" type="submit">Simpan peran</button>
                  </div>
                </form>
                <form action={setUserActiveAction} className="studio-row">
                  <input type="hidden" name="user" value={user.id} />
                  <input type="hidden" name="active" value={user.access.active ? 'false' : 'true'} />
                  <button className="studio-button secondary" type="submit">{user.access.active ? 'Nonaktifkan akun' : 'Aktifkan akun'}</button>
                </form>
                <form action={setOverrideAction} className="studio-row">
                  <input type="hidden" name="user" value={user.id} />
                  <label className="studio-field">Izin khusus
                    <select name="permission" defaultValue={permissionKeys[0]}>
                      {permissionKeys.map((permission) => <option key={permission} value={permission}>{permission}</option>)}
                    </select>
                  </label>
                  <label className="studio-field">Aturan
                    <select name="effect" defaultValue="allow">
                      <option value="allow">izinkan</option>
                      <option value="deny">larang</option>
                      <option value="remove">hapus aturan</option>
                    </select>
                  </label>
                  <button className="studio-button secondary" type="submit">Terapkan</button>
                </form>
                {user.access.overrides.length ? (
                  <p className="studio-muted">Aturan khusus: {user.access.overrides.map((override) => `${override.permission} (${override.effect === 'allow' ? 'izinkan' : 'larang'})`).join(', ')}</p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {audit?.ok ? (
        <section aria-labelledby="audit-heading">
          <h2 id="audit-heading">Audit log (50 terakhir)</h2>
          <div className="studio-table-wrap">
            <table className="studio-table">
              <thead><tr><th>Waktu</th><th>Aksi</th><th>Target</th><th>Oleh</th></tr></thead>
              <tbody>
                {audit.events.map((event) => (
                  <tr key={String(event.id)}>
                    <td>{new Date(String(event.created_at)).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}</td>
                    <td>{String(event.action)}</td>
                    <td>{String(event.target_type)} {String(event.target_id)}</td>
                    <td>{event.actor_user_id === null ? 'sistem' : String(event.actor_user_id)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </main>
  )
}
