import { redirect } from 'next/navigation'
import { currentSubject, requireCmsEnabled, studioPayload } from '@/server/studio/runtime'
import { PasswordInput } from '@/components/studio/password-input'
import { SubmitButton } from '@/components/studio/submit-button'
import { SystemTheme } from '@/components/studio/system-theme'
import { loginAction } from '../actions'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Masuk' }

const errors: Record<string, string> = {
  '1': 'Email atau password salah. Silakan coba lagi.',
  locked: 'Terlalu banyak percobaan masuk yang gagal. Demi keamanan, akun dikunci sementara. Silakan coba lagi dalam 15 menit.',
  suspended: 'Akun ini sedang dinonaktifkan. Hubungi admin studio untuk mengaktifkannya kembali.',
}

// Sign-in follows the device theme; the saved theme applies after sign-in.
export default async function StudioLoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  requireCmsEnabled()
  if ((await currentSubject(await studioPayload()))?.active) redirect('/studio')
  const params = await searchParams
  const error = params.error ? (errors[params.error] ?? errors['1']) : null

  return (
    <main className="studio-shell studio-login" id="main-content">
      <SystemTheme />
      <p className="studio-kicker">PAdi Studio</p>
      <h1>Masuk</h1>
      <p className="studio-muted">Masuk untuk mengelola PAdi Studio.</p>
      {error ? <p className="studio-notice is-error" role="alert">{error}</p> : null}
      {params.logout ? <p className="studio-notice is-ok" role="status">Anda telah keluar.</p> : null}
      <form className="studio-form studio-card" action={loginAction}>
        <label className="studio-field">
          Email
          <input name="email" type="email" autoComplete="username" inputMode="email" autoCapitalize="off" spellCheck={false} required autoFocus />
        </label>
        <PasswordInput label="Password" name="password" autoComplete="current-password" />
        <SubmitButton pendingLabel="Memeriksa…">Masuk</SubmitButton>
      </form>
      <p className="studio-muted">Lupa password? Hubungi admin studio untuk mengatur ulang password Anda.</p>
    </main>
  )
}
