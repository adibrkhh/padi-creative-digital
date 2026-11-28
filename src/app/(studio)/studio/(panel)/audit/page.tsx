import { can } from '@/domain/access'
import { permissionLabel } from '@/components/studio/permission-catalog'
import { createAccessAdmin, type AccessAdminPool } from '@/server/access/admin-service'
import { accessPool } from '@/server/access/payload-access'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { HelpLink } from '@/components/studio/help-link'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Audit log' }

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
  'lead.exported': 'Data calon klien disalin',
  'lead.deleted': 'Data calon klien dihapus permanen',
  'lead.retention-deleted': 'Retensi: data calon klien lama dihapus',
}

type Details = Record<string, unknown>
const list = (value: unknown) => (Array.isArray(value) ? value.map(String) : [])

/** Human-readable change summary from the stored event details (no secrets are ever stored). */
function describeChange(action: string, details: Details, roleName: (key: string) => string): string[] {
  const roles = (keys: string[]) => keys.map(roleName).join(', ') || 'tanpa peran'
  const perms = (keys: string[]) => keys.map(permissionLabel).join(', ')
  const diff = (before: string[], after: string[]) => ({
    added: after.filter((item) => !before.includes(item)),
    removed: before.filter((item) => !after.includes(item)),
  })
  switch (action) {
    case 'user.created':
      return [`Peran: ${roles(list(details.roles))}`]
    case 'user.roles-changed': {
      const { added, removed } = diff(list(details.before), list(details.after))
      return [
        ...(added.length ? [`Ditambahkan: ${roles(added)}`] : []),
        ...(removed.length ? [`Dilepas: ${roles(removed)}`] : []),
        `Sekarang: ${roles(list(details.after))}`,
      ]
    }
    case 'role.created':
      return [`Nama: ${String(details.name ?? '')}`, `Izin: ${perms(list(details.permissions)) || 'tidak ada'}`]
    case 'role.permissions-changed': {
      const { added, removed } = diff(list(details.before), list(details.after))
      if (!added.length && !removed.length) return ['Tidak ada perubahan izin']
      return [...(added.length ? [`Izin ditambahkan: ${perms(added)}`] : []), ...(removed.length ? [`Izin dicabut: ${perms(removed)}`] : [])]
    }
    case 'role.deleted':
      return [`Izin terakhir: ${perms(list(details.permissions)) || 'tidak ada'}`]
    case 'user.override-set':
      return [`${permissionLabel(String(details.permission ?? ''))}: ${details.effect === 'deny' ? 'dilarang' : 'diizinkan'}`]
    case 'user.override-removed':
      return [`${permissionLabel(String(details.permission ?? ''))}: pengecualian dihapus`]
    case 'user.password-reset':
      return ['Semua sesi akun ini diakhiri']
    case 'user.password-changed':
      return ['Sesi di perangkat lain diakhiri']
    case 'lead.retention-deleted':
      return [`${details.deleted ?? 0} data tanpa aktivitas sejak ${details.before ?? '-'} (${details.days ?? '-'} hari)`]
    case 'lead.exported':
    case 'lead.deleted':
      return [`Sumber: ${details.source === 'pricing' ? 'halaman Harga' : 'Hubungi Kami'}`, ...(typeof details.received === 'string' ? [`Masuk: ${details.received}`] : [])]
    default:
      return []
  }
}

const filters = {
  semua: { label: 'Semua kejadian', match: () => true },
  akun: { label: 'Akun', match: (action: string) => action.startsWith('user.') || action.startsWith('owner.') },
  peran: { label: 'Peran & izin', match: (action: string) => action.startsWith('role.') || action.startsWith('user.override') || action === 'user.roles-changed' },
  password: { label: 'Password', match: (action: string) => action.includes('password') || action === 'owner.recovered' },
  data: { label: 'Data calon klien', match: (action: string) => action.startsWith('lead.') },
} as const
type FilterKey = keyof typeof filters

export default async function StudioAuditPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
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
  const requested = (await searchParams).jenis ?? 'semua'
  const filter: FilterKey = requested in filters ? (requested as FilterKey) : 'semua'
  const db = accessPool(payload)
  const audit = await createAccessAdmin(db as unknown as AccessAdminPool).listAuditEvents(actor, 200)
  const roleNames = new Map((await db.query<{ key: string; name: string }>('SELECT key, name FROM access_roles')).rows.map((row) => [row.key, row.name]))
  // Deleted roles keep their display name from the event that created them.
  const createdNames = new Map(
    (audit.ok ? audit.events : [])
      .filter((event) => event.action === 'role.created' && typeof (event.details as Details | null)?.name === 'string')
      .map((event) => [String(event.target_id), String((event.details as Details).name)]),
  )
  const roleName = (key: string) => roleNames.get(key) ?? `${createdNames.get(key) ?? key} (sudah dihapus)`
  const emails = new Map((await db.query<{ id: number; email: string }>('SELECT id, email FROM users')).rows.map((row) => [String(row.id), row.email]))
  const events = audit.ok ? audit.events.filter((event) => filters[filter].match(String(event.action))).slice(0, 100) : []

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">Audit log</p>
        <h1>Audit log</h1>
        <p className="studio-muted">Riwayat perubahan akun, peran, izin, dan password, serta permintaan data calon klien (maksimal 100 terbaru per filter). Catatan tidak bisa diubah atau dihapus, dan password tidak pernah dicatat.</p>
        <HelpLink section="audit" />
      </header>
      <form className="studio-filter" method="get">
        <label className="studio-field">Tampilkan
          <select name="jenis" defaultValue={filter}>
            {Object.entries(filters).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
          </select>
        </label>
        <button className="studio-button secondary" type="submit">Terapkan</button>
      </form>
      <div className="studio-table-wrap">
        <table className="studio-table studio-audit">
          <thead><tr><th scope="col">Waktu (WIB)</th><th scope="col">Kejadian</th><th scope="col">Untuk</th><th scope="col">Rincian</th><th scope="col">Oleh</th></tr></thead>
          <tbody>
            {events.length ? events.map((event) => {
              const target = event.target_type === 'user'
                ? (emails.get(String(event.target_id)) ?? 'akun yang sudah dihapus')
                : event.target_type === 'crm_lead'
                  ? `Calon klien #${String(event.target_id)}`
                  : `Peran ${roleName(String(event.target_id))}`
              const by = event.actor_user_id === null ? 'Sistem (GitHub workflow)' : (emails.get(String(event.actor_user_id)) ?? 'akun yang sudah dihapus')
              const lines = describeChange(String(event.action), (event.details ?? {}) as Details, roleName)
              return (
                <tr key={String(event.id)}>
                  <td data-label="Waktu">{new Date(String(event.created_at)).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })}</td>
                  <td data-label="Kejadian">{actionLabels[String(event.action)] ?? String(event.action)}</td>
                  <td data-label="Untuk" className="studio-break">{target}</td>
                  <td data-label="Rincian">{lines.length ? lines.map((line) => <div key={line}>{line}</div>) : <span className="studio-muted">—</span>}</td>
                  <td data-label="Oleh" className="studio-break">{by}</td>
                </tr>
              )
            }) : (
              <tr><td colSpan={5} className="studio-muted">Belum ada kejadian untuk filter ini.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
