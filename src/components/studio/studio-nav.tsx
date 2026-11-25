'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export interface StudioNavItem {
  href: string
  label: string
}

// Studio navigation (A02). Items are filtered on the server by permission;
// hiding a link never replaces the server-side checks.
export function StudioNav({ items, label }: { items: StudioNavItem[]; label: string }) {
  const pathname = usePathname()
  return (
    <nav aria-label={label}>
      <ul className="studio-nav">
        {items.map((item) => {
          const current = item.href === '/studio' ? pathname === '/studio' : pathname.startsWith(item.href)
          return (
            <li key={item.href}>
              <Link href={item.href} aria-current={current ? 'page' : undefined} className={current ? 'is-current' : undefined}>
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
