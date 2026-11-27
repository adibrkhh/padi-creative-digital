import 'server-only'
import type { Payload } from 'payload'
import { can, type AccessSubject } from '@/domain/access'
import type { StudioNavItem } from '@/components/studio/studio-nav'
import { accessPool } from '@/server/access/payload-access'
import { studioPalette, type StudioPalette } from './palette'
import { studioEnvironmentLabel } from './runtime'

// One studio shell for every workspace page (A02/C01): the studio pages and
// the content panel show the same sidebar, account menu and environment, so
// they read as one app. Links are filtered by permission for clarity only;
// pages and actions re-check access on the server.
export interface StudioShell {
  items: StudioNavItem[]
  palette: StudioPalette
  name: string
  email: string
  role: string
  environment: string
}

export function studioNavItems(subject: AccessSubject): StudioNavItem[] {
  const items: StudioNavItem[] = [{ href: '/studio', label: 'Beranda', icon: 'home', exact: true }]
  // P04: the CRM (website enquiries through to deals) sits right under
  // Beranda, since it is checked daily.
  if (can(subject, 'crm.read')) items.push({ href: '/studio/crm', label: 'CRM · Calon klien', icon: 'leads' })
  if (can(subject, 'content.read')) {
    // C01 content panel (Payload) at /studio/konten.
    items.push(
      { href: '/studio/konten', label: 'Ringkasan konten', icon: 'content', group: 'Konten website', exact: true },
      { href: '/studio/konten/globals/hero', label: 'Hero beranda', icon: 'hero', group: 'Konten website' },
      { href: '/studio/konten/collections/projects', label: 'Karya', icon: 'works', group: 'Konten website' },
      { href: '/studio/konten/globals/services', label: 'Layanan', icon: 'services', group: 'Konten website' },
      { href: '/studio/konten/globals/studio', label: 'Studio', icon: 'studio', group: 'Konten website' },
      { href: '/studio/konten/collections/clients', label: 'Klien', icon: 'clients', group: 'Konten website' },
      { href: '/studio/konten/collections/testimonials', label: 'Testimoni', icon: 'quote', group: 'Konten website' },
      { href: '/studio/konten/globals/process', label: 'Alur kerja', icon: 'process', group: 'Konten website' },
      // C03b: articles and their categories.
      { href: '/studio/konten/collections/articles', label: 'Artikel', icon: 'article', group: 'Konten website' },
      { href: '/studio/konten/collections/article-categories', label: 'Kategori artikel', icon: 'tag', group: 'Konten website' },
      { href: '/studio/konten/collections/media', label: 'Media', icon: 'media', group: 'Konten website' },
      { href: '/studio/konten/globals/site-settings', label: 'Pengaturan situs', icon: 'settings', group: 'Pengaturan' },
    )
  }
  // C03a: pricing packages, for accounts that may read prices (PRD 14).
  if (can(subject, 'pricing.read')) items.push({ href: '/studio/konten/collections/packages', label: 'Paket harga', icon: 'price', group: 'Konten website' })
  if (can(subject, 'users.manage')) items.push({ href: '/studio/akun', label: 'Akun', icon: 'users', group: 'Akses & keamanan' })
  if (can(subject, 'roles.manage')) items.push({ href: '/studio/akses', label: 'Peran & izin', icon: 'roles', group: 'Akses & keamanan' })
  if (can(subject, 'audit.read')) items.push({ href: '/studio/audit', label: 'Audit log', icon: 'audit', group: 'Akses & keamanan' })
  return items
}

export async function loadStudioShell(payload: Payload, subject: AccessSubject): Promise<StudioShell> {
  const db = accessPool(payload)
  const { rows } = await db.query<{ email: string; name: string | null }>('SELECT email, name FROM users WHERE id = $1', [subject.userId])
  const account = rows[0]
  const roleNames = subject.roles.length
    ? (await db.query<{ name: string }>('SELECT name FROM access_roles WHERE key = ANY($1) ORDER BY protected DESC, name', [subject.roles.map((role) => role.key)])).rows.map((row) => row.name)
    : []
  const items = studioNavItems(subject)
  return {
    items,
    palette: studioPalette(subject, items),
    name: account?.name || account?.email || 'Akun',
    email: account?.email ?? '',
    role: roleNames.join(', ') || 'Tanpa peran',
    environment: studioEnvironmentLabel(),
  }
}
