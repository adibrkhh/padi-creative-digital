'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from 'react'
import type { PaletteEntry, StudioPalette } from '@/server/studio/palette'
import { searchPaletteLeads, type PaletteLead } from '@/server/studio/palette-search'
import { StudioIcon } from './icons'

// Studio search (command palette), like in common admin apps: one box to
// find any page, run a common action or jump to an enquiry by name or
// number. Opens with the search button, Ctrl/⌘+K or "/"; ↑ ↓ to choose,
// Enter to open, Esc to close. Recently opened pages come first.
// On desktops, outside a text box, G then a letter jumps straight to a page (G C = CRM);
// the letters are shown next to each page in the list.

const recentKey = 'padi-studio-recent'
type Row = PaletteEntry & { section: string; key: string }

const noSubscription = () => () => {}
/** G + letter jumps are for desktops only (same rule as the CSS hints). */
const desktopQuery = '(min-width: 64rem) and (hover: hover) and (pointer: fine)'
/** Apple keyboards show ⌘ instead of Ctrl. */
const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

function readRecent(): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(recentKey) ?? '[]')
    return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string').slice(0, 5) : []
  } catch {
    return []
  }
}

function rememberRecent(href: string) {
  try {
    window.localStorage.setItem(recentKey, JSON.stringify([href, ...readRecent().filter((entry) => entry !== href)].slice(0, 5)))
  } catch {
    // Storage blocked: search still works, it just forgets.
  }
}

/** Every word must appear in the label, description or extra keywords. */
function matches(entry: PaletteEntry, words: string[]): boolean {
  const haystack = fold(`${entry.label} ${entry.hint} ${entry.keywords ?? ''}`)
  return words.every((word) => haystack.includes(word))
}

export function CommandPalette({ palette }: { palette: StudioPalette }) {
  const router = useRouter()
  const pathname = usePathname()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [recent, setRecent] = useState<string[]>([])
  const [leads, setLeads] = useState<{ query: string; found: PaletteLead[] }>({ query: '', found: [] })
  const [searching, startSearch] = useTransition()
  const apple = useSyncExternalStore(noSubscription, isApple, () => false)
  const shortcut = apple ? '⌘K' : 'Ctrl+K'

  // Pages opened from the sidebar count as recent too.
  useEffect(() => {
    if (palette.pages.some((page) => page.href === pathname)) rememberRecent(pathname)
  }, [pathname, palette.pages])

  useEffect(() => {
    // Time (ms) at which "G" was pressed; the next letter within 1.5 s jumps.
    let pendingG = 0
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName))
      if ((event.key === 'k' || event.key === 'K') && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((now) => !now)
        return
      }
      if (typing || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
      if (event.key === '/' && !open) {
        event.preventDefault()
        setOpen(true)
        return
      }
      if (open || document.querySelector('dialog[open]') || !window.matchMedia(desktopQuery).matches) return
      const letter = event.key.length === 1 ? event.key.toUpperCase() : ''
      if (pendingG && Date.now() - pendingG < 1500) {
        pendingG = 0
        const page = palette.pages.find((entry) => entry.jump === letter)
        if (page) {
          event.preventDefault()
          rememberRecent(page.href)
          router.push(page.href)
          return
        }
      }
      pendingG = letter === 'G' ? Date.now() : 0
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, palette.pages, router])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      setRecent(readRecent())
      dialog.showModal()
      inputRef.current?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Enquiries are looked up on the server as the visitor types.
  useEffect(() => {
    if (!palette.searchLeads || query.trim().length < 2) return
    const timer = window.setTimeout(() => {
      startSearch(async () => {
        const found = await searchPaletteLeads(query)
        setLeads({ query, found })
      })
    }, 200)
    return () => window.clearTimeout(timer)
  }, [query, palette.searchLeads])


  const rows = useMemo<Row[]>(() => {
    const words = fold(query).split(/\s+/).filter(Boolean)
    const tag = (section: string) => (entry: PaletteEntry): Row => ({ ...entry, section, key: `${section}:${entry.href}:${entry.label}` })
    if (!words.length) {
      const recentRows = recent.map((href) => palette.pages.find((page) => page.href === href)).filter((page): page is PaletteEntry => Boolean(page))
      return [...recentRows.map(tag('Terakhir dibuka')), ...palette.actions.map(tag('Aksi cepat')), ...palette.pages.filter((page) => !recent.includes(page.href)).map(tag('Halaman'))]
    }
    // Only results for what is typed now (an older answer is ignored).
    const shownLeads = leads.query === query && query.trim().length >= 2 ? leads.found : []
    const leadRows: Row[] = shownLeads.map((lead) => ({ href: `/studio/crm?lihat=${lead.id}`, label: lead.name, hint: lead.hint, icon: 'leads', section: 'Calon klien', key: `lead:${lead.id}` }))
    return [
      ...palette.pages.filter((entry) => matches(entry, words)).map(tag('Halaman')),
      ...palette.actions.filter((entry) => matches(entry, words)).map(tag('Aksi cepat')),
      ...leadRows,
    ].filter((row, index, list) => list.findIndex((other) => other.key === row.key) === index)
  }, [query, recent, leads, palette])

  const current = Math.min(active, Math.max(rows.length - 1, 0))

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${current}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [current])

  function close() {
    setOpen(false)
    setQuery('')
    setActive(0)
  }

  function choose(row: Row | undefined) {
    if (!row) return
    close()
    if (row.external) {
      window.open(row.href, '_blank', 'noopener')
      return
    }
    if (palette.pages.some((page) => page.href === row.href)) rememberRecent(row.href)
    router.push(row.href)
  }

  let lastSection = ''
  return (
    <>
      <button type="button" className="studio-icon-button studio-search-button" aria-label={`Cari di studio (${shortcut})`} title={`Cari (${shortcut})`} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <StudioIcon name="search" />
      </button>
      <dialog
        ref={dialogRef}
        className="studio-palette"
        aria-label="Cari di studio"
        onCancel={(event) => {
          event.preventDefault()
          close()
        }}
        onClick={(event) => {
          // A click on the dimmed area outside the box closes it.
          if (event.target === event.currentTarget) close()
        }}
      >
        <div className="studio-palette-box">
          <div className="studio-palette-search">
            <StudioIcon name="search" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              placeholder="Cari halaman, aksi, atau calon klien…"
              aria-label="Cari halaman, aksi, atau calon klien"
              aria-controls="studio-palette-list"
              aria-activedescendant={rows[current] ? `palette-${current}` : undefined}
              role="combobox"
              aria-expanded="true"
              autoComplete="off"
              onChange={(event) => {
                setQuery(event.target.value)
                setActive(0)
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault()
                  setActive(rows.length ? (current + 1) % rows.length : 0)
                } else if (event.key === 'ArrowUp') {
                  event.preventDefault()
                  setActive(rows.length ? (current - 1 + rows.length) % rows.length : 0)
                } else if (event.key === 'Enter') {
                  event.preventDefault()
                  choose(rows[current])
                }
              }}
            />
            <kbd>Esc</kbd>
          </div>
          <div className="studio-palette-list" id="studio-palette-list" role="listbox" ref={listRef} aria-label="Hasil">
            {rows.length ? rows.map((row, index) => {
              const heading = row.section !== lastSection ? row.section : null
              lastSection = row.section
              return (
                <div key={row.key}>
                  {heading ? <p className="studio-palette-section">{heading}</p> : null}
                  <div
                    id={`palette-${index}`}
                    data-index={index}
                    role="option"
                    aria-selected={index === current}
                    className={`studio-palette-item${index === current ? ' is-active' : ''}`}
                    onMouseMove={() => setActive(index)}
                    onClick={() => choose(row)}
                  >
                    <span className="studio-palette-icon"><StudioIcon name={row.icon} /></span>
                    <span className="studio-palette-text">
                      <strong>{row.label}</strong>
                      {row.hint ? <span>{row.hint}</span> : null}
                    </span>
                    {row.jump ? <span className="studio-palette-jump" aria-label={`Pintasan G lalu ${row.jump}`}><kbd>G</kbd><kbd>{row.jump}</kbd></span> : null}
                    {index === current ? <span className="studio-palette-enter" aria-hidden="true"><StudioIcon name="enter" /></span> : null}
                  </div>
                </div>
              )
            }) : (
              <p className="studio-palette-empty">{searching ? 'Mencari…' : `Tidak ada hasil untuk “${query}”.`}</p>
            )}
            {searching && rows.length ? <p className="studio-palette-hint">Mencari calon klien…</p> : null}
          </div>
          <div className="studio-palette-footer" aria-hidden="true">
            <span><kbd>↑</kbd><kbd>↓</kbd> pilih</span>
            <span><kbd>↵</kbd> buka</span>
            <span><kbd>Esc</kbd> tutup</span>
            <span className="studio-palette-shortcut"><kbd>G</kbd> lalu huruf = lompat halaman</span>
          </div>
        </div>
      </dialog>
    </>
  )
}
