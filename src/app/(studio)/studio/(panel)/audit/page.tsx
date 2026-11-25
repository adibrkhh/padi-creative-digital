import { can } from '@/domain/access'
import { createAccessAdmin, type AccessAdminPool } from '@/server/access/admin-service'
import { accessPool } from '@/server/access/payload-access'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'

export const dynamic = 'force-dynamic'

const actionLabels: Record<string, string> = {
  'owner.bootstrapped': 'Akun pemilik dibuat',
  'owner.recovered': 'Akun pemilik dipulihkan',
  'role.created': 'Peran dibuat',
  'role.permissions-changed': 'Izin peran diubah',
  'role.deleted': 'Peran dihapus',
  'user.created': 'Akun dibuat',
  'user.roles-changed': 'Peran akun diubah',
  'user.override-set': 'Pengecualian izin diatur',
  'user.override-removed': 'Pengecualian izin dihapus',
  'user.activated': 'Akun diaktifkan',
  'user.suspended': 'Akun dinonaktifkan',
  'user.password-changed': 'Password diganti',
  'user.password-reset': 'Password diatur ulang',
}

export default async function StudioAuditPage() {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  if (!can(actor, 'audit.read')) {
    return (
      <header className="studio-page-header">
        <p className="studio-kicker">Audit log</p>
        <h1>Akses ditolak</h1>
        <p>Akun Anda tidak memiliki izin <strong>Lihat audit log</strong>.</p>
      </header>
    )
  }
  const db = accessPool(payload)
  const audit = await createAccessAdmin(db as unknown as AccessAdminPool).listAuditEvents(actor, 100)
  const roleNames = new Map((await db.query<{ key: string; name: string }>('SELECT key, name FROM access_roles')).rows.map((row) => [row.key, row.name]))
  const emails = new Map((await db.query<{ id: number; email: string }>('SELECT id, email FROM users')).rows.map((row) => [String(row.id), row.email]))

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">Audit log</p>
        <h1>Audit log</h1>
        <p className="studio-muted">100 perubahan akses terakhir. Catatan tidak bisa diubah atau dihapus.</p>
      </header>
      <div className="studio-table-wrap">
        <table className="studio-table">
          <thead><tr><th scope="col">Waktu (WIB)</th><th scope="col">Kejadian</th><th scope="col">Untuk</th><th scope="col">Oleh</th></tr></thead>
          <tbody>
            {audit.ok ? audit.events.map((event) => {
              const target = event.target_type === 'user'
                ? (emails.get(String(event.target_id)) ?? 'akun yang sudah dihapus')
                : `Peran ${roleNames.get(String(event.target_id)) ?? `${String(event.target_id)} (sudah dihapus)`}`
              const by = event.actor_user_id === null ? 'Sistem (GitHub workflow)' : (emails.get(String(event.actor_user_id)) ?? 'akun yang sudah dihapus')
              return (
                <tr key={String(event.id)}>
                  <td>{new Date(String(event.created_at)).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })}</td>
                  <td>{actionLabels[String(event.action)] ?? String(event.action)}</td>
                  <td>{target}</td>
                  <td>{by}</td>
                </tr>
              )
            }) : null}
          </tbody>
        </table>
      </div>
    </>
  )
}
