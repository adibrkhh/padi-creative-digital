// Run before body parsing so the initial paint uses the saved or system theme.
(() => {
  let preference = 'auto'
  try {
    const stored = localStorage.getItem('padi-theme')
    if (['auto', 'light', 'dark'].includes(stored)) preference = stored
  } catch { /* Storage may be unavailable; system preference remains usable. */ }
  document.documentElement.dataset.themePreference = preference
  document.documentElement.dataset.theme = preference === 'auto'
    ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : preference
})()
