import { redirect } from 'next/navigation'
import { currentSubject, requireCmsEnabled, studioPayload } from '@/server/studio/runtime'
import { PasswordInput } from '@/components/studio/password-input'
import { StudioThemeSwitcher } from '@/components/studio/studio-theme-switcher'
import { SubmitButton } from '@/components/studio/submit-button'
import { loginAction } from '../actions'

export const dynamic = 'force-dynamic'

export default async function StudioLoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  requireCmsEnabled()
  if ((await currentSubject(await studioPayload()))?.active) redirect('/studio')
  const params = await searchParams

  return (
    <main className="studio-shell studio-login" id="main-content">
      <div className="studio-login-theme"><StudioThemeSwitcher /></div>
      <p className="studio-kicker">PAdi Studio</p>
      <h1>Masuk</h1>
      {params.error === 'suspended' ? (
        <p className="studio-notice is-error" role="alert">Akun ini sedang dinonaktifkan. Hubungi Super Admin studio.</p>
      ) : params.error ? (
        <p className="studio-notice is-error" role="alert">Email atau password salah, atau akun sedang terkunci. Coba lagi beberapa saat lagi.</p>
      ) : null}
      {params.logout ? <p className="studio-notice" role="status">Anda sudah keluar.</p> : null}
      <form className="studio-form studio-card" action={loginAction}>
        <label>
          Email
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <PasswordInput label="Password" name="password" autoComplete="current-password" />
        <SubmitButton pendingLabel="Memeriksa…">Masuk</SubmitButton>
      </form>
      <p className="studio-muted">Akun terkunci 15 menit setelah 5 kali salah password. Lupa password? Minta Super Admin mengatur ulang lewat menu Akun. Pemilik studio memakai workflow GitHub &ldquo;Account owner&rdquo; (recover).</p>
    </main>
  )
}
