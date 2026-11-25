import { redirect } from 'next/navigation'
import { currentSubject, requireCmsEnabled, studioPayload } from '@/server/studio/runtime'
import { loginAction } from '../actions'

export const dynamic = 'force-dynamic'

export default async function StudioLoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  requireCmsEnabled()
  if (await currentSubject(await studioPayload())) redirect('/studio')
  const params = await searchParams

  return (
    <main className="studio-shell studio-login" id="main-content">
      <p className="studio-kicker">PAdi Studio</p>
      <h1>Masuk</h1>
      {params.error ? (
        <p className="studio-notice" role="alert">Email atau password salah, atau akun sedang terkunci. Coba lagi beberapa saat lagi.</p>
      ) : null}
      {params.logout ? <p className="studio-notice" role="status">Anda sudah keluar.</p> : null}
      <form className="studio-form studio-card" action={loginAction}>
        <label>
          Email
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required minLength={12} />
        </label>
        <button className="studio-button" type="submit">Masuk</button>
      </form>
      <p className="studio-muted">Akun terkunci 15 menit setelah 5 kali salah password. Lupa password: jalankan workflow GitHub &ldquo;Account owner&rdquo; (recover).</p>
    </main>
  )
}
