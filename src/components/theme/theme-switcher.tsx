'use client'

import { useTheme, type ThemePreference } from './theme-provider'

export function ThemeSwitcher({ labels, groupLabel }: { labels: Record<ThemePreference, string>; groupLabel: string }) {
  const { preference, setPreference } = useTheme()
  const themes: ThemePreference[] = ['auto', 'light', 'dark']

  return (
    <div className="control-group" role="group" aria-label={groupLabel}>
      {themes.map((theme) => (
        <button
          className="control-option"
          type="button"
          key={theme}
          aria-pressed={preference === theme}
          onClick={() => setPreference(theme)}
        >
          {labels[theme]}
        </button>
      ))}
    </div>
  )
}
