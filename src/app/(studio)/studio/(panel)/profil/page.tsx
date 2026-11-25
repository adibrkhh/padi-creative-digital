import { StatusBanner } from '@/components/studio/status-banner'
import { accessPool } from '@/server/access/payload-access'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { changePasswordAction } from '../../actions'

export const dynamic = 'force-dynamic'

export default async function StudioProfilePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const status = (await searchParams).status
  const { rows } = await accessPool(payload).query<{ email: string; name: string | null }>('SELECT email, name FROM users WHERE id = $1', [actor.userId])

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">Profil saya</p>
        <h1>{rows[0]?.name || 'Profil'}</h1>
        <p className="studio-muted">{rows[0]?.email}</p>
      </header>
      <StatusBanner status={status} />
      <form className="studio-card studio-form" action={changePasswordAction}>
        <h2 className="studio-card-title">Ganti password</h2>
        <label className="studio-field">Password saat ini<input name="current" type="password" autoComplete="current-password" required /></label>
        <div className="studio-form-row">
          <label className="studio-field">Password baru (min. 12 karakter)<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
          <label className="studio-field">Ulangi password baru<input name="confirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
        </div>
        <p className="studio-muted">Setelah diganti, semua sesi lain di perangkat lain otomatis keluar. Simpan password baru di password manager.</p>
        <button className="studio-button" type="submit">Ganti password</button>
      </form>
    </>
  )
}
