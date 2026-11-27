import type { Locale } from './locales'

// P03 Insights pages. Interface labels; the intro line is drafted
// (2026-11-27) and awaits Adi's review like other drafted copy.
export const insightsCopy = {
  id: {
    title: 'Artikel',
    intro: 'Catatan dan panduan dari tim PAdi seputar pemasaran digital, branding, website, dan konten.',
    all: 'Semua',
    categories: 'Kategori artikel',
    empty: 'Belum ada artikel yang diterbitkan.',
    emptyCategory: 'Belum ada artikel di kategori ini.',
    showAll: 'Lihat semua artikel',
    read: 'Baca artikel',
    previous: 'Sebelumnya',
    next: 'Berikutnya',
    pageOf: 'Halaman {page} dari {total}',
    pagination: 'Halaman artikel',
    back: 'Semua artikel',
    by: 'Oleh',
    related: 'Artikel terkait',
    demoNotice: 'DEMO · Artikel contoh untuk pengembangan; tidak tampil di website resmi.',
  },
  en: {
    title: 'Insights',
    intro: 'Notes and guides from the PAdi team on digital marketing, branding, websites and content.',
    all: 'All',
    categories: 'Article categories',
    empty: 'No articles have been published yet.',
    emptyCategory: 'No articles in this category yet.',
    showAll: 'View all insights',
    read: 'Read article',
    previous: 'Previous',
    next: 'Next',
    pageOf: 'Page {page} of {total}',
    pagination: 'Article pages',
    back: 'All insights',
    by: 'By',
    related: 'Related articles',
    demoNotice: 'DEMO · Sample article for development; never shown on the live website.',
  },
} as const satisfies Record<Locale, Record<string, string>>

export function formatArticleDate(iso: string | undefined, locale: Locale): string | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(date)
}
