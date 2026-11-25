import Link from 'next/link'
import type { ReactNode } from 'react'
import { can } from '@/domain/access'
import { ConfirmHost } from '@/components/studio/confirm-dialog'
import { MobileMenu } from '@/components/studio/mobile-menu'
import { ProfileMenu } from '@/components/studio/profile-menu'
import { SidebarFooter } from '@/components/studio/sidebar-footer'
import { StudioNav, type StudioNavItem } from '@/components/studio/studio-nav'
import { ThemeQuickToggle } from '@/components/studio/theme-quick-toggle'
import { UnsavedChangesGuard } from '@/components/studio/unsaved-changes'
import { ThemeProvider } from '@/components/theme/theme-provider'
import { accessPool } from '@/server/access/payload-access'
import { requireCmsEnabled, requireSubject, studioEnvironmentLabel, studioPayload } from '@/server/studio/runtime'
import { logoutAction } from '../actions'

// A02 studio shell, modelled on common admin apps: grouped sidebar with icons
// (collapsible) on desktop, a top bar with the account menu, and a compact
// menu on phones. Navigation is filtered by permission for clarity; every page
// and action re-checks access on the server.
export default async function StudioPanelLayout({ children }: { children: ReactNode }) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const subject = await requireSubject(payload)
  const db = accessPool(payload)
  const { rows } = await db.query<{ email: string; name: string | null }>('SELECT email, name FROM users WHERE id = $1', [subject.userId])
  const account = rows[0]
  const roleNames = subject.roles.length
    ? (await db.query<{ name: string }>('SELECT name FROM access_roles WHERE key = ANY($1) ORDER BY protected DESC, name', [subject.roles.map((role) => role.key)])).rows.map((row) => row.name)
    : []
  const environment = studioEnvironmentLabel()

  const items: StudioNavItem[] = [{ href: '/studio', label: 'Beranda', icon: 'home' }]
  // C01: the Payload content panel (opens in its own workspace at /studio/konten).
  if (can(subject, 'content.read')) items.push({ href: '/studio/konten', label: 'Konten website', icon: 'content', group: 'Konten' })
  if (can(subject, 'users.manage')) items.push({ href: '/studio/akun', label: 'Akun', icon: 'users', group: 'Akses & keamanan' })
  if (can(subject, 'roles.manage')) items.push({ href: '/studio/akses', label: 'Peran & izin', icon: 'roles', group: 'Akses & keamanan' })
  if (can(subject, 'audit.read')) items.push({ href: '/studio/audit', label: 'Audit log', icon: 'audit', group: 'Akses & keamanan' })
  items.push({ href: '/studio/profil', label: 'Profil saya', icon: 'user', group: 'Akun saya' })
  items.push({ href: '/studio/panduan', label: 'Panduan', icon: 'help', group: 'Bantuan' })

  const name = account?.name || account?.email || 'Akun'
  return (
    <ThemeProvider>
      <div className="studio-app">
        <aside className="studio-sidebar" aria-label="Menu studio">
          <Link className="studio-brand" href="/studio" title="Beranda studio">
            <span className="studio-brand-mark">PAdi</span>
            <span className="studio-brand-label">Studio</span>
          </Link>
          <StudioNav items={items} label="Navigasi studio" />
          <SidebarFooter environment={environment} />
        </aside>
        <div className="studio-column">
          <header className="studio-topbar">
            {/* Phones: brand and a compact menu; desktop shows the sidebar. */}
            <MobileMenu>
              <StudioNav items={items} label="Navigasi studio (ponsel)" />
            </MobileMenu>
            <Link className="studio-brand studio-topbar-brand" href="/studio">
              <span className="studio-brand-mark">PAdi</span>
              <span className="studio-brand-label">Studio</span>
            </Link>
            <div className="studio-topbar-actions">
              <ThemeQuickToggle />
              <ProfileMenu name={name} email={account?.email ?? ''} role={roleNames.join(', ') || 'Tanpa peran'} logout={logoutAction} />
            </div>
          </header>
          <main className="studio-main" id="main-content">{children}</main>
        </div>
        <ConfirmHost />
        <UnsavedChangesGuard />
      </div>
    </ThemeProvider>
  )
}
