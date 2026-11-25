import { StatusBanner } from '@/components/studio/status-banner'
import { PasswordInput } from '@/components/studio/password-input'
import { ChangeForm } from '@/components/studio/change-form'
import { SubmitButton } from '@/components/studio/submit-button'
import { accessPool } from '@/server/access/payload-access'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { changePasswordAction, updateNameAction } from '../../actions'

export const dynamic = 'force-dynamic'

export default async function StudioProfilePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const status = (await searchParams).status
  const { rows } = await accessPool(payload).query<{ email: string; name: string | null }>('SELECT email, name FROM users WHERE id = $1', [actor.userId])
  const account = rows[0]

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">Profil saya</p>
        <h1>{account?.name || 'Profil'}</h1>
        <p className="studio-muted">{account?.email}</p>
      </header>
      <StatusBanner status={status} />

      <div className="studio-grid">
        <section className="studio-card">
          <h2 className="studio-card-title">Data diri</h2>
          <ChangeForm action={updateNameAction} className="studio-form" saveLabel="Simpan nama">
            <label className="studio-field">Nama tampilan<input name="name" type="text" maxLength={120} defaultValue={account?.name ?? ''} placeholder="Nama Anda" /></label>
            <p className="studio-muted">Email dipakai untuk masuk dan belum bisa diubah dari studio.</p>
          </ChangeForm>
        </section>

        <form className="studio-card studio-form" action={changePasswordAction}>
          <h2 className="studio-card-title">Ganti password</h2>
          <PasswordInput label="Password saat ini" name="current" autoComplete="current-password" />
          <div className="studio-form-row">
            <PasswordInput label="Password baru (min. 12 karakter)" name="password" autoComplete="new-password" minLength={12} />
            <PasswordInput label="Ulangi password baru" name="confirm" autoComplete="new-password" minLength={12} />
          </div>
          <p className="studio-muted">Setelah diganti, semua sesi di perangkat lain otomatis keluar. Simpan password baru di password manager.</p>
          <SubmitButton pendingLabel="Mengganti…">Ganti password</SubmitButton>
        </form>
      </div>
    </>
  )
}
