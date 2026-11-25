import Link from 'next/link'
import { can, effectivePermissions } from '@/domain/access'
import { accessPool } from '@/server/access/payload-access'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'

export const dynamic = 'force-dynamic'

export default async function StudioHomePage() {
  requireCmsEnabled()
  const payload = await studioPayload()
  const subject = await requireSubject(payload)
  const db = accessPool(payload)
  const { rows } = await db.query<{ name: string | null }>('SELECT name FROM users WHERE id = $1', [subject.userId])
  const permissions = [...effectivePermissions(subject)].sort()
  const counts = can(subject, 'users.manage')
    ? (await db.query<{ accounts: number; active: number; roles: number }>(
        `SELECT (SELECT count(*)::int FROM users) AS accounts,
                (SELECT count(*)::int FROM access_accounts WHERE active) AS active,
                (SELECT count(*)::int FROM access_roles) AS roles`,
      )).rows[0]
    : null

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">Beranda</p>
        <h1>Halo{rows[0]?.name ? `, ${rows[0].name}` : ''}</h1>
        <p className="studio-muted">Lingkungan Preview · data Development</p>
      </header>

      {counts ? (
        <section className="studio-stats" aria-label="Ringkasan">
          <div className="studio-stat"><span className="studio-stat-value">{counts.accounts}</span><span className="studio-muted">akun</span></div>
          <div className="studio-stat"><span className="studio-stat-value">{counts.active}</span><span className="studio-muted">akun aktif</span></div>
          <div className="studio-stat"><span className="studio-stat-value">{counts.roles}</span><span className="studio-muted">peran</span></div>
        </section>
      ) : null}

      <section className="studio-card studio-grid" aria-labelledby="me-heading">
        <h2 id="me-heading" className="studio-card-title">Akses Anda</h2>
        <p>
          Peran: <strong>{subject.roles.map((role) => role.key).join(', ') || 'belum ada'}</strong>
          {subject.protectedOwner ? <span className="studio-badge">pemilik · dilindungi</span> : null}
          {!subject.active ? <span className="studio-badge is-warning">nonaktif</span> : null}
        </p>
        <ul className="studio-chips" aria-label="Izin efektif">
          {permissions.length ? permissions.map((permission) => <li key={permission}>{permission}</li>) : <li>tidak ada izin</li>}
        </ul>
      </section>

      <section className="studio-quick" aria-label="Pintasan">
        {can(subject, 'users.manage') ? <Link className="studio-quick-link" href="/studio/akun">Kelola akun<span aria-hidden="true">→</span></Link> : null}
        {can(subject, 'roles.manage') ? <Link className="studio-quick-link" href="/studio/akses">Atur peran & izin<span aria-hidden="true">→</span></Link> : null}
        <Link className="studio-quick-link" href="/studio/profil">Ganti password<span aria-hidden="true">→</span></Link>
      </section>
    </>
  )
}
