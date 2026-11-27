import 'server-only'
import { can, type AccessSubject } from '@/domain/access'
import type { StudioNavItem } from '@/components/studio/studio-nav'

// Studio search (command palette): every page the account may open and the
// common actions, with a short description and extra words people search
// for ("harga", "logo", "leads"). Filtered by permission for clarity only;
// pages and actions re-check access on the server.
export interface PaletteEntry {
  href: string
  label: string
  hint: string
  icon: string
  /** Extra search words, lower case. */
  keywords?: string
  /** Opens outside the studio (new tab). */
  external?: boolean
  /** Jump letter: press G, then this letter, to open the page. */
  jump?: string
}

export interface StudioPalette {
  pages: PaletteEntry[]
  actions: PaletteEntry[]
  /** Whether the account may look up enquiries by name or number. */
  searchLeads: boolean
}

const pageDetails: Record<string, { hint: string; keywords?: string; jump?: string }> = {
  '/studio': { hint: 'Ringkasan akses dan pintasan', keywords: 'dashboard home awal', jump: 'B' },
  '/studio/crm': { hint: 'Pesan dari formulir Hubungi Kami sampai deal', keywords: 'leads klien prospek pesan kontak whatsapp pipeline', jump: 'C' },
  '/studio/konten': { hint: 'Semua bagian beranda dan statusnya', keywords: 'dashboard konten website cms', jump: 'R' },
  '/studio/konten/globals/hero': { hint: 'Judul besar, tombol, dan galeri teratas beranda', keywords: 'banner header judul utama', jump: 'H' },
  '/studio/konten/collections/projects': { hint: 'Portofolio dan Karya Pilihan beranda', keywords: 'portofolio proyek work project', jump: 'K' },
  '/studio/konten/globals/services': { hint: 'Empat pilar layanan dan daftarnya', keywords: 'keahlian expertise jasa', jump: 'L' },
  '/studio/konten/globals/studio': { hint: 'Perkenalan PAdi, Adi dan Poetrie', keywords: 'tentang kami about tim foto' },
  '/studio/konten/collections/clients': { hint: 'Logo klien dan pengalaman', keywords: 'logo brand partner' },
  '/studio/konten/collections/testimonials': { hint: 'Kutipan klien yang sudah disetujui', keywords: 'review ulasan kutipan', jump: 'T' },
  '/studio/konten/globals/process': { hint: 'Lima langkah cara kerja', keywords: 'how we work tahapan langkah' },
  '/studio/konten/collections/articles': { hint: 'Blog dua bahasa dan Artikel Terbaru beranda', keywords: 'blog insights tulisan berita post', jump: 'E' },
  '/studio/konten/collections/article-categories': { hint: 'Kategori untuk artikel', keywords: 'kategori blog topik tag' },
  '/studio/konten/collections/media': { hint: 'Gambar dan video untuk semua bagian', keywords: 'foto gambar video upload unggah file', jump: 'M' },
  '/studio/konten/collections/packages': { hint: 'Paket retainer, proyek, dan harga', keywords: 'harga pricing biaya retainer', jump: 'P' },
  '/studio/konten/globals/site-settings': { hint: 'Logo, favicon, email, WhatsApp, media sosial', keywords: 'logo favicon kontak sosial instagram', jump: 'S' },
  '/studio/akun': { hint: 'Tambah dan kelola akun tim', keywords: 'user pengguna tim anggota', jump: 'A' },
  '/studio/akses': { hint: 'Peran dan izin akses', keywords: 'role permission hak akses', jump: 'I' },
  '/studio/audit': { hint: 'Riwayat perubahan akun dan izin', keywords: 'log riwayat history keamanan', jump: 'U' },
}

export function studioPalette(subject: AccessSubject, navItems: StudioNavItem[]): StudioPalette {
  const pages: PaletteEntry[] = navItems.map((item) => ({ href: item.href, label: item.label, icon: item.icon, hint: pageDetails[item.href]?.hint ?? '', keywords: pageDetails[item.href]?.keywords, jump: pageDetails[item.href]?.jump }))
  pages.push(
    { href: '/studio/profil', label: 'Profil saya', icon: 'user', hint: 'Nama tampilan dan password Anda', keywords: 'akun saya profile', jump: 'O' },
    { href: '/studio/panduan', label: 'Panduan', icon: 'help', hint: 'Cara memakai setiap menu', keywords: 'bantuan help tutorial cara', jump: 'N' },
  )
  const actions: PaletteEntry[] = []
  if (can(subject, 'crm.read')) {
    actions.push(
      { href: '/studio/crm?tahap=new', label: 'Calon klien baru', icon: 'leads', hint: 'Pesan yang belum dihubungi', keywords: 'baru belum dihubungi leads' },
      { href: '/studio/crm?pj=me', label: 'Calon klien saya', icon: 'leads', hint: 'Yang menjadi tanggung jawab Anda', keywords: 'saya penanggung jawab assigned milik' },
      { href: '/studio/crm?tampilan=papan', label: 'Papan CRM', icon: 'leads', hint: 'Semua tahap berdampingan (kanban)', keywords: 'papan kanban board pipeline' },
    )
  }
  if (can(subject, 'content.write')) {
    actions.push(
      { href: '/studio/konten/collections/projects/create', label: 'Tambah karya', icon: 'plus', hint: 'Portofolio baru', keywords: 'buat karya baru proyek portofolio' },
      { href: '/studio/konten/collections/media/create', label: 'Unggah media', icon: 'plus', hint: 'Gambar atau video baru', keywords: 'upload foto gambar video' },
      { href: '/studio/konten/collections/articles/create', label: 'Tulis artikel', icon: 'plus', hint: 'Artikel baru (draf)', keywords: 'buat artikel blog tulisan baru post' },
      { href: '/studio/konten/collections/clients/create', label: 'Tambah klien', icon: 'plus', hint: 'Logo klien baru', keywords: 'buat klien logo' },
      { href: '/studio/konten/collections/testimonials/create', label: 'Tambah testimoni', icon: 'plus', hint: 'Kutipan klien baru', keywords: 'buat testimoni review' },
    )
  }
  if (can(subject, 'pricing.write')) actions.push({ href: '/studio/konten/collections/packages/create', label: 'Tambah paket harga', icon: 'plus', hint: 'Paket retainer atau proyek baru', keywords: 'buat paket harga' })
  if (can(subject, 'users.manage')) actions.push({ href: '/studio/akun', label: 'Buat akun', icon: 'plus', hint: 'Undang anggota tim', keywords: 'tambah user pengguna' })
  actions.push(
    { href: '/studio/profil#ganti-password', label: 'Ganti password', icon: 'key', hint: 'Password akun Anda', keywords: 'kata sandi keamanan' },
    { href: '/', label: 'Lihat website', icon: 'external', hint: 'Buka website di tab baru', keywords: 'situs publik preview', external: true },
  )
  return { pages, actions, searchLeads: can(subject, 'crm.read') }
}
