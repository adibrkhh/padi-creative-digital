// Studio: run before body parsing so the first paint uses the right theme.
// The sign-in page follows the device; signed-in pages use the saved choice
// (shared with the public site, key "padi-theme"). Also restores a collapsed
// studio sidebar before the first paint.
(() => {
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
})()
