'use client'

import { ThemeSwitcher } from '@/components/theme/theme-switcher'

// Studio wrapper with Indonesian labels (A02).
export function StudioThemeSwitcher() {
  return (
    <ThemeSwitcher
      groupLabel="Tema tampilan"
      labels={{ light: 'Tema terang', auto: 'Ikuti tema perangkat', dark: 'Tema gelap' }}
    />
  )
}
