'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

// Phones and tablets: the contact link floats at the bottom right once the
// visitor has scrolled past the hero, instead of crowding the top bar. It
// steps aside while the contact section or the footer (which both carry the
// same link) are on screen. Desktop keeps the link in the header.
export function ContactFab({ href, label }: { href: string; label: string }) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [covered, setCovered] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const targets = [document.getElementById('contact'), document.querySelector('.site-footer')].filter((element): element is Element => element !== null)
    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      setCovered(visible.size > 0)
    })
    targets.forEach((target) => observer.observe(target))
    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [pathname])

  // Not on the page it leads to.
  if (pathname === href) return null
  const shown = scrolled && !covered
  return (
    <Link className="contact-fab" href={href} prefetch={false} data-visible={shown ? 'true' : 'false'} aria-hidden={shown ? undefined : true} tabIndex={shown ? undefined : -1}>
      <svg className="contact-fab-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" />
      </svg>
      <span>{label}</span>
    </Link>
  )
}
