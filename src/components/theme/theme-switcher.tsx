'use client'

import type { KeyboardEvent, ReactNode } from 'react'
import { useTheme, type ThemePreference } from './theme-provider'

const themes: ThemePreference[] = ['light', 'auto', 'dark']

function ThemeIcon({ theme }: { theme: ThemePreference }) {
  const paths: Record<ThemePreference, ReactNode> = {
    light: (
      <>
        <circle cx="12" cy="12" r="3.25" />
        <path d="M12 2.5v2M12 19.5v2M4.5 12h-2M21.5 12h-2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
      </>
    ),
    auto: (
      <>
        <rect x="3" y="4.5" width="18" height="12.5" rx="1.75" />
        <path d="M8.5 21h7M12 17v4" />
      </>
    ),
    dark: <path d="M20.4 14.4A8.6 8.6 0 0 1 9.6 3.6 8.65 8.65 0 1 0 20.4 14.4Z" />,
  }

  return (
    <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {paths[theme]}
    </svg>
  )
}

function centerOf(element: Element) {
  const box = element.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}

export function ThemeSwitcher({ labels, groupLabel }: { labels: Record<ThemePreference, string>; groupLabel: string }) {
  const { preference, setPreference } = useTheme()

  function moveSelection(event: KeyboardEvent<HTMLButtonElement>, theme: ThemePreference) {
    const index = themes.indexOf(theme)
    let nextIndex: number | undefined
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + themes.length) % themes.length
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % themes.length
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = themes.length - 1
    if (nextIndex === undefined) return

    event.preventDefault()
    const nextTheme = themes[nextIndex]
    setPreference(nextTheme, centerOf(event.currentTarget))
    event.currentTarget.parentElement
      ?.querySelector<HTMLButtonElement>(`[data-theme-option="${nextTheme}"]`)
      ?.focus()
  }

  return (
    <div className="control-group theme-control" role="group" aria-label={groupLabel}>
      {themes.map((theme) => (
        <button
          className="theme-option"
          type="button"
          key={theme}
          data-theme-option={theme}
          aria-label={labels[theme]}
          aria-pressed={preference === theme}
          title={labels[theme]}
          onClick={(event) => setPreference(theme, event.detail === 0 ? centerOf(event.currentTarget) : { x: event.clientX, y: event.clientY })}
          onKeyDown={(event) => moveSelection(event, theme)}
        >
          <ThemeIcon theme={theme} />
        </button>
      ))}
    </div>
  )
}
