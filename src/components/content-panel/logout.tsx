'use client'

import { logoutAction } from '@/app/(studio)/studio/actions'

// Replaces Payload's logout link (C01): signing out always ends the studio
// session on the server, like "Keluar" in the studio.
export function ContentPanelLogout() {
  return (
    <form action={logoutAction}>
      <button type="submit" className="padi-panel-logout" aria-label="Keluar" title="Keluar">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
          <path d="M10 16 6 12l4-4M6 12h10" />
        </svg>
      </button>
    </form>
  )
}
