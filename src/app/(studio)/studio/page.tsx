import Link from 'next/link'
import { effectivePermissions } from '@/domain/access'
import { accessPool } from '@/server/access/payload-access'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { logoutAction } from './actions'

export const dynamic = 'force-dynamic'

export default async function StudioHomePage() {
  requireCmsEnabled()
  const payload = await studioPayload()
  const subject = await requireSubject(payload)
  const { rows } = await accessPool(payload).query<{ email: string; name: string | null }>('SELECT email, name FROM users WHERE id = $1', [subject.userId])
  const permissions = [...effectivePermissions(subject)].sort()
  const canAdminister = ['roles.manage', 'users.manage', 'audit.read'].some((permission) => permissions.includes(permission as never))

  return (
    <main className="studio-shell" id="main-content">
      <p className="studio-kicker">PAdi Studio · Preview</p>
      <h1>Halo{rows[0]?.name ? `, ${rows[0].name}` : ''}</h1>
      <div className="studio-card studio-grid">
        <p className="studio-muted">Masuk sebagai {rows[0]?.email}</p>
        <p>
          Peran: <strong>{subject.roles.map((role) => role.key).join(', ') || 'belum ada'}</strong>
          {subject.protectedOwner ? ' · akun pemilik (dilindungi)' : ''}
          {!subject.active ? ' · akun nonaktif' : ''}
        </p>
        <p className="studio-muted">Izin efektif: {permissions.length ? permissions.join(', ') : 'tidak ada'}</p>
        <div className="studio-row">
          {canAdminister ? <Link className="studio-button" href="/studio/akses">Kelola akses</Link> : null}
          <form action={logoutAction}>
            <button className="studio-button secondary" type="submit">Keluar</button>
          </form>
        </div>
      </div>
    </main>
  )
}
