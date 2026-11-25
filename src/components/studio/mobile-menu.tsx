'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { StudioIcon } from './icons'

// Phone menu (A02): opens from the top bar and closes after choosing a page,
// on a tap outside or with Escape.
export function MobileMenu({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const close = (event: Event) => {
      const menu = ref.current
      if (!menu?.open) return
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !menu.contains(event.target as Node)) menu.open = false
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])

  return (
    <details className="studio-menu" ref={ref}>
      <summary aria-label="Buka menu"><StudioIcon name="menu" /></summary>
      <div className="studio-menu-panel">{children}</div>
    </details>
  )
}
