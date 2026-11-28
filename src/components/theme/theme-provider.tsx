'use client'

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

export type ThemePreference = 'auto' | 'light' | 'dark'
type ResolvedTheme = Exclude<ThemePreference, 'auto'>

const storageKey = 'padi-theme'
const ThemeContext = createContext<{
  preference: ThemePreference
  resolvedTheme: ResolvedTheme
  /** `origin`: screen point the new theme spreads from (the clicked control). */
  setPreference: (theme: ThemePreference, origin?: { x: number; y: number }) => void
} | null>(null)

function isThemePreference(value: string | null): value is ThemePreference {
  return value === 'auto' || value === 'light' || value === 'dark'
}

function systemTheme() : ResolvedTheme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// The content panel (Payload, C01) renders its first paint from its own
// cookie; the studio keeps that cookie in step with the shared choice so the
// panel opens in the same theme. Never set on the public site.
const contentPanelCookie = 'payload-theme'

function syncContentPanelCookie(preference: ThemePreference) {
  document.cookie = preference === 'auto'
    ? `${contentPanelCookie}=; path=/; max-age=0; samesite=lax`
    : `${contentPanelCookie}=${preference}; path=/; max-age=31536000; samesite=lax`
}

function applyTheme(preference: ThemePreference, syncPanel = false) {
  const resolved = preference === 'auto' ? systemTheme() : preference
  document.documentElement.dataset.themePreference = preference
  document.documentElement.dataset.theme = resolved
  if (syncPanel) syncContentPanelCookie(preference)
  return resolved
}

export function ThemeProvider({ children, syncContentPanel = false }: { children: ReactNode; syncContentPanel?: boolean }) {
  const [preference, setPreferenceState] = useState<ThemePreference>('auto')
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light')
  const syncPanel = useRef(syncContentPanel)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      // Read the saved choice now, not before the frame: a choice the visitor
      // made in between must not be replaced by the older stored value.
      const stored = window.localStorage.getItem(storageKey)
      const initial = isThemePreference(stored) ? stored : 'auto'
      setPreferenceState(initial)
      setResolvedTheme(applyTheme(initial, syncPanel.current))
    })

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const updateAutoTheme = () => {
      if ((window.localStorage.getItem(storageKey) ?? 'auto') === 'auto') {
        setResolvedTheme(applyTheme('auto'))
      }
    }
    media.addEventListener('change', updateAutoTheme)
    return () => {
      window.cancelAnimationFrame(frame)
      media.removeEventListener('change', updateAutoTheme)
    }
  }, [])

  function setPreference(next: ThemePreference, origin?: { x: number; y: number }) {
    const commit = () => {
      try {
        window.localStorage.setItem(storageKey, next)
      } catch { /* Storage may be unavailable; the choice still applies to this page. */ }
      setPreferenceState(next)
      setResolvedTheme(applyTheme(next, syncPanel.current))
    }
    const root = document.documentElement
    const target = next === 'auto' ? systemTheme() : next
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || root.dataset.theme === target) {
      commit()
      return
    }
    // Circular reveal from the clicked control (View Transitions API), or a
    // short colour cross-fade where the API is not available.
    const doc = document as Document & { startViewTransition?: (update: () => void) => { ready: Promise<void> } }
    if (!doc.startViewTransition) {
      root.classList.add('theme-animating')
      commit()
      window.setTimeout(() => root.classList.remove('theme-animating'), 500)
      return
    }
    const x = origin?.x ?? window.innerWidth / 2
    const y = origin?.y ?? window.innerHeight / 2
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    const transition = doc.startViewTransition(() => flushSync(commit))
    transition.ready
      .then(() => root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 600, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      ))
      .catch(() => { /* The theme is already applied; only the animation was skipped. */ })
  }

  const value = useMemo(() => ({ preference, resolvedTheme, setPreference }), [preference, resolvedTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme must be used within ThemeProvider')
  return value
}
