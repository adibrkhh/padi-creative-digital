import Link from 'next/link'
import { can, effectivePermissions } from '@/domain/access'
import { permissionGroups, permissionLabel } from '@/components/studio/permission-catalog'
import { accessPool } from '@/server/access/payload-access'
import { countNewLeads } from '@/server/crm/leads'
import { requireCmsEnabled, requireSubject, studioEnvironmentLabel, studioPayload } from '@/server/studio/runtime'
import { HelpLink } from '@/components/studio/help-link'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Beranda' }

export default async function StudioHomePage() {
  requireCmsEnabled()
  const payload = await studioPayload()
  const subject = await requireSubject(payload)
  const db = accessPool(payload)
  const { rows } = await db.query<{ name: string | null }>('SELECT name FROM users WHERE id = $1', [subject.userId])
  const permissions = new Set<string>(effectivePermissions(subject))
  const roleNames = subject.roles.length
    ? (await db.query<{ name: string }>('SELECT name FROM access_roles WHERE key = ANY($1) ORDER BY protected DESC, name', [subject.roles.map((role) => role.key)])).rows.map((row) => row.name)
    : []
  const counts = can(subject, 'users.manage')
    ? (await db.query<{ accounts: number; active: number; roles: number }>(
        `SELECT (SELECT count(*)::int FROM users) AS accounts,
                (SELECT count(*)::int FROM access_accounts WHERE active) AS active,
                (SELECT count(*)::int FROM access_roles) AS roles`,
      )).rows[0]
    : null
  const newLeads = await countNewLeads(db, subject)

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">Beranda</p>
        <h1>Halo{rows[0]?.name ? `, ${rows[0].name}` : ''}</h1>
        <p className="studio-muted">Lingkungan {studioEnvironmentLabel()}</p>
        <HelpLink section="mulai" />
      </header>

      {newLeads !== null ? (
        <section className={`studio-card studio-grid studio-leads-card${newLeads ? ' has-new' : ''}`} aria-labelledby="leads-heading">
          <h2 id="leads-heading" className="studio-card-title">Calon klien</h2>
          <p className="studio-muted">{newLeads ? <><strong>{newLeads} pesan baru</strong> dari formulir Hubungi Kami belum dihubungi.</> : 'Tidak ada pesan baru dari formulir Hubungi Kami.'}</p>
          <div className="studio-row"><Link className={`studio-button${newLeads ? '' : ' secondary'}`} href="/studio/calon-klien">Buka calon klien</Link></div>
        </section>
      ) : null}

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
          Peran: <strong>{roleNames.join(', ') || 'belum ada'}</strong>
          {subject.protectedOwner ? <span className="studio-badge">pemilik · dilindungi</span> : null}
          {!subject.active ? <span className="studio-badge is-warning">nonaktif</span> : null}
        </p>
        {permissions.size ? (
          <dl className="studio-access-list">
            {permissionGroups.map((group) => {
              const granted = group.permissions.filter((permission) => permissions.has(permission))
              return granted.length ? (
                <div key={group.title}>
                  <dt>{group.title}</dt>
                  <dd>{granted.map(permissionLabel).join(' · ')}</dd>
                </div>
              ) : null
            })}
          </dl>
        ) : <p className="studio-muted">Belum ada izin. Hubungi pemilik studio.</p>}
      </section>

      {can(subject, 'content.read') ? (
        <section className="studio-card studio-grid" aria-labelledby="content-heading">
          <h2 id="content-heading" className="studio-card-title">Konten website</h2>
          <p className="studio-muted">Ubah isi website (hero, karya, layanan, klien, paket harga, dan lainnya), simpan sebagai draf, lalu terbitkan. {can(subject, 'content.publish') ? 'Anda bisa menerbitkan perubahan.' : 'Perubahan Anda disimpan sebagai draf dan diterbitkan oleh admin.'}</p>
          <div className="studio-row"><Link className="studio-button" href="/studio/konten">Buka panel konten</Link></div>
        </section>
      ) : null}

      <section className="studio-quick" aria-label="Pintasan">
        {can(subject, 'users.manage') ? <Link className="studio-quick-link" href="/studio/akun">Kelola akun<span aria-hidden="true">→</span></Link> : null}
        {can(subject, 'roles.manage') ? <Link className="studio-quick-link" href="/studio/akses">Atur peran & izin<span aria-hidden="true">→</span></Link> : null}
        <Link className="studio-quick-link" href="/studio/profil">Ganti password<span aria-hidden="true">→</span></Link>
      </section>
    </>
  )
}
