'use client'

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type ThemePreference = 'auto' | 'light' | 'dark'
type ResolvedTheme = Exclude<ThemePreference, 'auto'>

const storageKey = 'padi-theme'
const ThemeContext = createContext<{
  preference: ThemePreference
  resolvedTheme: ResolvedTheme
  setPreference: (theme: ThemePreference) => void
} | null>(null)

function isThemePreference(value: string | null): value is ThemePreference {
  return value === 'auto' || value === 'light' || value === 'dark'
}

function systemTheme() : ResolvedTheme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(preference: ThemePreference) {
  const resolved = preference === 'auto' ? systemTheme() : preference
  document.documentElement.dataset.themePreference = preference
  document.documentElement.dataset.theme = resolved
  return resolved
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>('auto')
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light')

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey)
    const initial = isThemePreference(stored) ? stored : 'auto'
    const frame = window.requestAnimationFrame(() => {
      setPreferenceState(initial)
      setResolvedTheme(applyTheme(initial))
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

  function setPreference(next: ThemePreference) {
    window.localStorage.setItem(storageKey, next)
    setPreferenceState(next)
    setResolvedTheme(applyTheme(next))
  }

  const value = useMemo(() => ({ preference, resolvedTheme, setPreference }), [preference, resolvedTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme must be used within ThemeProvider')
  return value
}

export const themeBootScript = `(()=>{try{const k='${storageKey}';const s=localStorage.getItem(k);const p=s==='light'||s==='dark'||s==='auto'?s:'auto';const d=p==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p;document.documentElement.dataset.themePreference=p;document.documentElement.dataset.theme=d}catch{document.documentElement.dataset.themePreference='auto';document.documentElement.dataset.theme='light'}})()`
