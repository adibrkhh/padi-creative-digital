'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'
import { StudioIcon } from './icons'
import { StudioThemeSwitcher } from './studio-theme-switcher'

// Account menu in the top bar (A02), like common admin apps: who is signed in,
// shortcuts to the profile and password, the public site, theme, sign out.
export function ProfileMenu({ name, email, role, logout }: {
  name: string
  email: string
  role: string
  logout: () => void | Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || email[0]?.toUpperCase()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        root.current?.querySelector<HTMLButtonElement>('.studio-profile-trigger')?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="studio-profile" ref={root}>
      <button
        type="button"
        className="studio-profile-trigger"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="studio-avatar" aria-hidden="true">{initials}</span>
        <span className="studio-profile-name">{name}</span>
        <StudioIcon name="chevron" />
      </button>
      {open ? (
        <div className="studio-profile-menu" id={menuId}>
          <div className="studio-profile-head">
            <strong>{name}</strong>
            <span className="studio-muted studio-break">{email}</span>
            <span className="studio-badge">{role}</span>
          </div>
          <ul onClick={() => setOpen(false)}>
            <li><Link href="/studio/profil"><StudioIcon name="user" />Profil saya</Link></li>
            <li><Link href="/studio/profil#ganti-password"><StudioIcon name="key" />Ganti password</Link></li>
            <li><a href="/" target="_blank" rel="noreferrer"><StudioIcon name="external" />Lihat website</a></li>
          </ul>
          <div className="studio-profile-theme">
            <span>Tema</span>
            <StudioThemeSwitcher />
          </div>
          <form action={logout}>
            <button type="submit" className="studio-profile-logout"><StudioIcon name="logout" />Keluar</button>
          </form>
        </div>
      ) : null}
    </div>
  )
}
