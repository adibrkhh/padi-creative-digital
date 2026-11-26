import Link from 'next/link'
import type { ReactNode } from 'react'
import { ConfirmHost } from '@/components/studio/confirm-dialog'
import { MobileMenu } from '@/components/studio/mobile-menu'
import { ProfileMenu } from '@/components/studio/profile-menu'
import { SidebarFooter } from '@/components/studio/sidebar-footer'
import { StudioNav } from '@/components/studio/studio-nav'
import { CommandPalette } from '@/components/studio/command-palette'
import { ThemeQuickToggle } from '@/components/studio/theme-quick-toggle'
import { UnsavedChangesGuard } from '@/components/studio/unsaved-changes'
import { ThemeProvider } from '@/components/theme/theme-provider'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { loadStudioShell } from '@/server/studio/shell'
import { logoutAction } from '../actions'

// A02 studio shell, modelled on common admin apps: grouped sidebar with icons
// (collapsible) on desktop, a top bar with the account menu, and a compact
// menu on phones. Navigation is filtered by permission for clarity; every page
// and action re-checks access on the server.
export default async function StudioPanelLayout({ children }: { children: ReactNode }) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const subject = await requireSubject(payload)
  const { items, palette, name, email, role, environment } = await loadStudioShell(payload, subject)

  return (
    <ThemeProvider syncContentPanel>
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
              <CommandPalette palette={palette} />
              <ThemeQuickToggle />
              <ProfileMenu name={name} email={email} role={role} logout={logoutAction} />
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
