'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { StudioIcon } from './icons'

export interface StudioNavItem {
  href: string
  label: string
  icon: string
  group?: string
  /** Current only on this exact path (not its sub-pages). */
  exact?: boolean
}

// Studio navigation (A02). Items are filtered on the server by permission;
// hiding a link never replaces the server-side checks. Grouped like common
// admin apps; in the collapsed sidebar only icons show (label as tooltip).
export function StudioNav({ items, label }: { items: StudioNavItem[]; label: string }) {
  const pathname = usePathname()
  const navRef = useRef<HTMLElement>(null)
  // The menu scrolls on its own: keep the current page's item in view.
  useEffect(() => {
    navRef.current?.querySelector('a.is-current')?.scrollIntoView({ block: 'nearest' })
  }, [pathname])
  const groups = [...new Set(items.map((item) => item.group ?? ''))]
  return (
    <nav aria-label={label} className="studio-nav-wrap" ref={navRef}>
      {groups.map((group) => (
        <div key={group || 'main'} className="studio-nav-group">
          {group ? <p className="studio-nav-heading">{group}</p> : null}
          <ul className="studio-nav">
            {items.filter((item) => (item.group ?? '') === group).map((item) => {
              const current = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? 'page' : undefined}
                    className={current ? 'is-current' : undefined}
                    title={item.label}
                    // Phones: close the compact menu after choosing a page.
                    onClick={(event) => event.currentTarget.closest('details')?.removeAttribute('open')}
                  >
                    <StudioIcon name={item.icon} />
                    <span className="studio-nav-label">{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
