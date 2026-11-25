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
  'user.override-set': 'Aturan izin khusus diatur',
  'user.override-removed': 'Aturan izin khusus dihapus',
  'user.activated': 'Akun diaktifkan',
  'user.suspended': 'Akun dinonaktifkan',
  'user.password-changed': 'Password diganti',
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
        <p>Akun Anda tidak memiliki izin <code>audit.read</code>.</p>
      </header>
    )
  }
  const db = accessPool(payload)
  const audit = await createAccessAdmin(db as unknown as AccessAdminPool).listAuditEvents(actor, 100)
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
          <thead><tr><th scope="col">Waktu (WIB)</th><th scope="col">Kejadian</th><th scope="col">Target</th><th scope="col">Oleh</th></tr></thead>
          <tbody>
            {audit.ok ? audit.events.map((event) => {
              const target = event.target_type === 'user' ? (emails.get(String(event.target_id)) ?? `akun #${String(event.target_id)}`) : `peran ${String(event.target_id)}`
              const by = event.actor_user_id === null ? 'sistem (workflow)' : (emails.get(String(event.actor_user_id)) ?? `akun #${String(event.actor_user_id)}`)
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
