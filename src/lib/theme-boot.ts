// Theme boot scripts, inlined in <head> so they run before the first paint
// (a saved dark theme never flashes light). They were external files loaded
// through next/script "beforeInteractive", which in the App Router waits for
// the Next.js runtime and so ran after the first paint (found in Z01/C04).
// Inline scripts are allowed by the CSP ('unsafe-inline', src/lib/security/csp.ts).

/** Public site: the saved or system theme. */
export const siteThemeBoot = `(() => {
  let preference = 'auto'
  try {
    const stored = localStorage.getItem('padi-theme')
    if (['auto', 'light', 'dark'].includes(stored)) preference = stored
  } catch { /* Storage may be unavailable; system preference remains usable. */ }
  document.documentElement.dataset.themePreference = preference
  document.documentElement.dataset.theme = preference === 'auto'
    ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : preference
})()`

/**
 * Studio: the sign-in page follows the device; signed-in pages use the saved
 * choice (key "padi-theme", shared with the site). Also restores a collapsed
 * studio sidebar before the first paint.
 */
export const studioThemeBoot = `(() => {
  let preference = 'auto'
  if (!location.pathname.startsWith('/studio/login')) {
    try {
      const stored = localStorage.getItem('padi-theme')
      if (['auto', 'light', 'dark'].includes(stored)) preference = stored
    } catch { /* Storage may be unavailable; the device preference remains usable. */ }
  }
  document.documentElement.dataset.themePreference = preference
  document.documentElement.dataset.theme = preference === 'auto'
    ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : preference
  try {
    if (localStorage.getItem('padi-studio-sidebar') === 'collapsed') document.documentElement.dataset.studioSidebar = 'collapsed'
  } catch { /* ignore */ }
})()`
