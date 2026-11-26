'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { StudioIcon } from './icons'

export interface StudioNavItem {
  href: string
  label: string
  icon: string
  group?: string
  /** Current only on this exact path (not its sub-pages). */
  exact?: boolean
}

const openGroupsKey = 'padi-studio-nav-open'
const openGroupsEvent = 'padi-studio-nav-open'

function isCurrent(item: StudioNavItem, pathname: string) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`)
}

// Groups the person opened stay open across pages and reloads. The server
// render has none, so the first browser render matches it.
function subscribeOpenGroups(onChange: () => void) {
  window.addEventListener(openGroupsEvent, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(openGroupsEvent, onChange)
    window.removeEventListener('storage', onChange)
  }
}

function readOpenGroupsSnapshot(): string {
  try {
    return window.localStorage.getItem(openGroupsKey) ?? '[]'
  } catch {
    return '[]'
  }
}

function parseOpenGroups(snapshot: string): string[] {
  try {
    const value: unknown = JSON.parse(snapshot)
    return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : []
  } catch {
    return []
  }
}

function saveOpenGroups(groups: string[]) {
  try {
    window.localStorage.setItem(openGroupsKey, JSON.stringify(groups))
  } catch {
    // Storage blocked: the menu still works, it just forgets on reload.
  }
  window.dispatchEvent(new Event(openGroupsEvent))
}

function NavLink({ item, pathname }: { item: StudioNavItem; pathname: string }) {
  const current = isCurrent(item, pathname)
  return (
    <li>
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
}

// Studio navigation (A02). Items are filtered on the server by permission;
// hiding a link never replaces the server-side checks. Groups with several
// pages fold away behind their heading (the one holding the current page
// opens by itself); pages alone in their group are listed together below. In the
// collapsed sidebar only icons show (label as tooltip) and every page shows.
export function StudioNav({ items, label }: { items: StudioNavItem[]; label: string }) {
  const pathname = usePathname()
  const navRef = useRef<HTMLElement>(null)
  const baseId = useId()
  const groups = [...new Set(items.flatMap((item) => (item.group ? [item.group] : [])))]
  const groupSize = (group: string) => items.filter((item) => item.group === group).length
  const foldingGroups = groups.filter((group) => groupSize(group) > 1)
  // Pages alone in their group (site settings, profile, guide) sit together
  // below the folding groups, after a divider, instead of between them.
  const singleItems = items.filter((item) => item.group && groupSize(item.group) === 1)
  const currentGroup = items.find((item) => isCurrent(item, pathname))?.group ?? ''
  const remembered = parseOpenGroups(useSyncExternalStore(subscribeOpenGroups, readOpenGroupsSnapshot, () => '[]'))
  // The current page's group is open unless folded away on this very page.
  const [foldedAt, setFoldedAt] = useState<string | null>(null)
  const isOpen = (group: string) =>
    group === currentGroup ? foldedAt !== `${pathname}|${group}` : remembered.includes(group)
  const openKey = groups.filter(isOpen).join('|')

  // The menu scrolls on its own: keep the current page's item in view.
  useEffect(() => {
    navRef.current?.querySelector('a.is-current')?.scrollIntoView({ block: 'nearest' })
  }, [pathname, openKey])

  function toggle(group: string) {
    if (group === currentGroup) {
      setFoldedAt(isOpen(group) ? `${pathname}|${group}` : null)
      return
    }
    saveOpenGroups(isOpen(group) ? remembered.filter((entry) => entry !== group) : [...remembered, group])
  }

  return (
    <nav aria-label={label} className="studio-nav-wrap" ref={navRef}>
      <ul className="studio-nav">
        {items.filter((item) => !item.group).map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
      </ul>
      {foldingGroups.map((group, index) => {
        const groupItems = items.filter((item) => item.group === group)
        const expanded = isOpen(group)
        const listId = `${baseId}-group-${index}`
        return (
          <div key={group} className="studio-nav-group" data-open={expanded ? 'true' : 'false'}>
            <button
              type="button"
              className="studio-nav-heading"
              aria-expanded={expanded}
              aria-controls={listId}
              onClick={() => toggle(group)}
            >
              <span>{group}</span>
              <StudioIcon name="chevron" />
            </button>
            <ul id={listId} className="studio-nav">
              {groupItems.map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
            </ul>
          </div>
        )
      })}
      {singleItems.length ? (
        <ul className="studio-nav studio-nav-extra">
          {singleItems.map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
        </ul>
      ) : null}
    </nav>
  )
}
