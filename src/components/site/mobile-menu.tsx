'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

// Phone/tablet menu. A native <details> (works before JS loads), plus what
// people expect from an app menu: the button turns into "Close" with an ×,
// and the menu closes on a link, on Escape, on a tap outside it, or when the
// screen grows to the desktop layout. The page behind does not scroll.
export function MobileMenu({ menuLabel, closeLabel, children }: { menuLabel: string; closeLabel: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null)
  const [open, setOpen] = useState(false)

  // Always on, so Escape and outside taps work from the moment the menu
  // opens (not only once React has caught up with the toggle).
  useEffect(() => {
    const menu = ref.current
    if (!menu) return
    const summary = menu.querySelector('summary')
    const panel = menu.querySelector('.mobile-panel')
    const close = () => { menu.open = false }
    const onToggle = () => setOpen(menu.open)
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !menu.open) return
      close()
      summary?.focus()
    }
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (menu.open && !panel?.contains(target) && !summary?.contains(target)) close()
    }
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element).closest('.mobile-panel a')) close()
    }
    const desktop = window.matchMedia('(min-width: 72rem)')
    const onResize = () => { if (desktop.matches) close() }

    menu.addEventListener('toggle', onToggle)
    menu.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    desktop.addEventListener('change', onResize)
    return () => {
      menu.removeEventListener('toggle', onToggle)
      menu.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
      desktop.removeEventListener('change', onResize)
    }
  }, [])

  // The page behind the open menu does not scroll.
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    return () => document.documentElement.classList.remove('menu-open')
  }, [open])

  return (
    // `open` is native state: a tap before hydration (slow phones) opens the
    // menu without React, so its attribute may differ from the server HTML.
    <details className="mobile-menu" ref={ref} suppressHydrationWarning>
      <summary aria-label={open ? closeLabel : menuLabel}>
        <span className="mobile-menu-label">{open ? closeLabel : menuLabel}</span>
        <span className="mobile-menu-icon" aria-hidden="true"><span /><span /></span>
      </summary>
      <div className="mobile-menu-backdrop" aria-hidden="true" />
      {children}
    </details>
  )
}
