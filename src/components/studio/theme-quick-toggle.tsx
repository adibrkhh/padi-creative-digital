'use client'

import { useTheme } from '@/components/theme/theme-provider'
import { StudioIcon } from './icons'

// One-click light/dark toggle in the top bar (A02); "ikuti perangkat" stays
// available in the account menu.
export function ThemeQuickToggle() {
  const { resolvedTheme, setPreference } = useTheme()
  const next = resolvedTheme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      className="studio-icon-button"
      aria-label={next === 'dark' ? 'Ganti ke tema gelap' : 'Ganti ke tema terang'}
      title={next === 'dark' ? 'Tema gelap' : 'Tema terang'}
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect()
        setPreference(next, { x: box.left + box.width / 2, y: box.top + box.height / 2 })
      }}
    >
      <StudioIcon name={resolvedTheme === 'dark' ? 'sun' : 'moon'} />
    </button>
  )
}
