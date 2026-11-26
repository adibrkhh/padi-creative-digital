import Link from 'next/link'
import type { Payload } from 'payload'
import { logoutAction } from '@/app/(studio)/studio/actions'
import { ProfileMenu } from '@/components/studio/profile-menu'
import { SidebarFooter } from '@/components/studio/sidebar-footer'
import { StudioNav } from '@/components/studio/studio-nav'
import { CommandPalette } from '@/components/studio/command-palette'
import { ThemeQuickToggle } from '@/components/studio/theme-quick-toggle'
import { ThemeProvider } from '@/components/theme/theme-provider'
import { currentSubject } from '@/server/studio/runtime'
import { loadStudioShell } from '@/server/studio/shell'
import { PanelChrome } from './panel-chrome'

// C01, Adi 2026-11-25 ("samakan tampilan"): the content panel uses the studio
// shell itself — same sidebar, theme toggle and account menu — in place of
// Payload's navigation, so the studio and the panel read as one app.
export async function ContentPanelNav({ payload }: { payload: Payload }) {
  const subject = await currentSubject(payload)
  if (!subject) return null
  const { items, palette, name, email, role, environment } = await loadStudioShell(payload, subject)
  return (
    <ThemeProvider syncContentPanel>
      <PanelChrome
        sidebar={
          <>
            <Link className="studio-brand" href="/studio" title="Beranda studio">
              <span className="studio-brand-mark">PAdi</span>
              <span className="studio-brand-label">Studio</span>
            </Link>
            <StudioNav items={items} label="Navigasi studio" />
            <SidebarFooter environment={environment} />
          </>
        }
        actions={
          <>
            <CommandPalette palette={palette} />
            <ThemeQuickToggle />
            <ProfileMenu name={name} email={email} role={role} logout={logoutAction} />
          </>
        }
      />
    </ThemeProvider>
  )
}
