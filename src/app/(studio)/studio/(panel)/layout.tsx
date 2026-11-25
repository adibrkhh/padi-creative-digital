import type { ReactNode } from 'react'
import { can } from '@/domain/access'
import { StudioNav, type StudioNavItem } from '@/components/studio/studio-nav'
import { StudioThemeSwitcher } from '@/components/studio/studio-theme-switcher'
import { ConfirmHost } from '@/components/studio/confirm-dialog'
import { ThemeProvider } from '@/components/theme/theme-provider'
import { UnsavedChangesGuard } from '@/components/studio/unsaved-changes'
import { accessPool } from '@/server/access/payload-access'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { logoutAction } from '../actions'

// A02 studio shell: sidebar on desktop, compact menu on phones. Navigation is
// filtered by permission for clarity; every page and action re-checks access.
export default async function StudioPanelLayout({ children }: { children: ReactNode }) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const subject = await requireSubject(payload)
  const { rows } = await accessPool(payload).query<{ email: string; name: string | null }>('SELECT email, name FROM users WHERE id = $1', [subject.userId])
  const account = rows[0]

  const items: StudioNavItem[] = [{ href: '/studio', label: 'Beranda' }]
  if (can(subject, 'roles.manage')) items.push({ href: '/studio/akses', label: 'Peran & izin' })
  if (can(subject, 'users.manage')) items.push({ href: '/studio/akun', label: 'Akun' })
  if (can(subject, 'audit.read')) items.push({ href: '/studio/audit', label: 'Audit log' })
  items.push({ href: '/studio/profil', label: 'Profil saya' })

  return (
    <ThemeProvider>
    <div className="studio-app">
      <aside className="studio-sidebar">
        <div className="studio-brand">
          <span className="studio-brand-mark">PAdi</span>
          <span className="studio-brand-label">Studio</span>
        </div>
        {/* Phones: collapsed menu. Desktop: always-visible sidebar navigation. */}
        <details className="studio-menu">
          <summary>Menu</summary>
          <StudioNav items={items} label="Navigasi studio (ponsel)" />
        </details>
        <div className="studio-desktop-nav">
          <StudioNav items={items} label="Navigasi studio" />
        </div>
        <div className="studio-account">
          <p className="studio-account-name">{account?.name || 'Akun'}</p>
          <p className="studio-muted studio-account-email">{account?.email}</p>
          <div className="studio-account-tools">
            <StudioThemeSwitcher />
            <form action={logoutAction}>
              <button className="studio-button secondary small" type="submit">Keluar</button>
            </form>
          </div>
        </div>
      </aside>
      <main className="studio-main" id="main-content">{children}</main>
      <ConfirmHost />
      <UnsavedChangesGuard />
    </div>
    </ThemeProvider>
  )
}
