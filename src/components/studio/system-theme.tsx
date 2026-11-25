'use client'

import { useEffect } from 'react'

// Sign-in page (A02): always follow the device's light/dark setting, without
// changing the theme saved for the studio. Also corrects the theme after
// signing out from a studio page that used a saved preference.
export function SystemTheme() {
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      document.documentElement.dataset.themePreference = 'auto'
      document.documentElement.dataset.theme = media.matches ? 'dark' : 'light'
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])
  return null
}
