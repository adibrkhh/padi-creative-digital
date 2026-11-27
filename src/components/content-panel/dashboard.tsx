import Link from 'next/link'
import type { Payload } from 'payload'
import { can } from '@/domain/access'
import { HelpLink } from '@/components/studio/help-link'
import { StudioIcon } from '@/components/studio/icons'
import { currentSubject } from '@/server/studio/runtime'

// Content overview (C01/C02a), in place of Payload's default dashboard: the
// same page header and cards as the studio, in homepage order, with what is
// published, still a draft, or still the approved starting text.
const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })

type GlobalSlug = 'hero' | 'services' | 'studio' | 'process' | 'site-settings'
type Status = { label: string; tone: '' | ' is-warning'; updated?: string }

function statusOf(doc: unknown): Status {
  const { _status, updatedAt } = (doc ?? {}) as { _status?: string; updatedAt?: string }
  if (_status === 'published') return { label: 'Terbit', tone: '', updated: updatedAt }
  // Never saved: Payload reports a draft without a date; the site uses the approved text.
  if (_status === 'draft' && updatedAt) return { label: 'Draf', tone: ' is-warning', updated: updatedAt }
  return { label: 'Teks awal', tone: '' }
}

function SectionCard({ icon, title, description, status, href, action, empty }: {
  icon: string
  title: string
  description: string
  status: Status
  href: string
  action: string
  empty: string
}) {
  return (
    <article className="studio-card padi-panel-card">
      <div className="padi-panel-card-head">
        <StudioIcon name={icon} />
        <h2 className="studio-card-title">{title}</h2>
        <span className={`studio-badge${status.tone}`}>{status.label}</span>
      </div>
      <p className="studio-muted">{description}</p>
      <p className="studio-muted">{status.updated ? `Terakhir diubah ${dateFormat.format(new Date(status.updated))}` : empty}</p>
      <div className="studio-row">
        <Link className="studio-button" href={href}>{action}</Link>
      </div>
    </article>
  )
}

export async function ContentDashboard({ payload }: { payload: Payload }) {
  const subject = await currentSubject(payload)
  if (!subject || !can(subject, 'content.read')) return null
  const canWrite = can(subject, 'content.write')
  const canPublish = can(subject, 'content.publish')
  const count = async (collection: 'projects' | 'media' | 'clients' | 'testimonials' | 'packages' | 'articles', where?: Record<string, unknown>) =>
    (await payload.count({ collection, where: where as never, overrideAccess: true })).totalDocs
  const readGlobal = (slug: GlobalSlug) => payload.findGlobal({ slug, draft: true, depth: 0, overrideAccess: true }).catch(() => null)
  const live = { and: [{ _status: { equals: 'published' } }, { 'permission.status': { equals: 'approved' } }] }
  const waiting = { 'permission.status': { equals: 'pending' } }
  const [hero, services, studio, process, settings, published, drafts, featured, media, clientsLive, clientsWaiting, quotesLive, quotesWaiting] = await Promise.all([
    readGlobal('hero'), readGlobal('services'), readGlobal('studio'), readGlobal('process'), readGlobal('site-settings'),
    count('projects', { _status: { equals: 'published' } }),
    count('projects', { _status: { equals: 'draft' } }),
    count('projects', { and: [{ _status: { equals: 'published' } }, { featured: { equals: true } }] }),
    count('media'),
    count('clients', live), count('clients', waiting),
    count('testimonials', live), count('testimonials', waiting),
  ])
  // C03b: articles live, waiting (draft or not reviewed) and featured on the homepage.
  const [articlesLive, articlesDraft, articlesFeatured] = await Promise.all([
    count('articles', { _status: { equals: 'published' } }),
    count('articles', { _status: { equals: 'draft' } }),
    count('articles', { and: [{ _status: { equals: 'published' } }, { featured: { equals: true } }] }),
  ])
  const canSeePricing = can(subject, 'pricing.read')
  const [packagesLive, packagesPriced] = canSeePricing
    ? await Promise.all([count('packages', { _status: { equals: 'published' } }), count('packages', { and: [{ _status: { equals: 'published' } }, { priceType: { equals: 'starting_from' } }] })])
    : [0, 0]
  const verb = canWrite ? 'Ubah' : 'Lihat'
  const startText = 'Belum diubah: website memakai teks yang sudah disetujui di PRD.'

  return (
    <div className="padi-panel-page">
      <header className="studio-page-header">
        <p className="studio-kicker">Konten website</p>
        <h1>Ringkasan konten</h1>
        <p className="studio-muted">
          Ubah isi website, simpan sebagai draf, lalu terbitkan. {canPublish ? 'Anda bisa menerbitkan perubahan.' : 'Perubahan Anda disimpan sebagai draf dan diterbitkan oleh admin.'}
        </p>
        <HelpLink section="konten" />
      </header>

      <h2 className="padi-panel-group">Bagian beranda (urut dari atas)</h2>
      <section className="padi-panel-cards" aria-label="Bagian beranda">
        <SectionCard icon="hero" title="Hero beranda" description="Judul, kalimat penjelas, dua tombol, dan galeri di bagian paling atas beranda." status={statusOf(hero)} href="/studio/konten/globals/hero" action={`${verb} hero`} empty="Belum pernah diubah." />

        <article className="studio-card padi-panel-card">
          <div className="padi-panel-card-head">
            <StudioIcon name="works" />
            <h2 className="studio-card-title">Karya</h2>
          </div>
          <p className="studio-muted">Portofolio. Karya terbit dan bertanda Unggulan tampil di beranda (maksimal 6).</p>
          <dl className="padi-panel-figures">
            <div><dt>Terbit</dt><dd>{published}</dd></div>
            <div><dt>Draf</dt><dd>{drafts}</dd></div>
            <div><dt>Di beranda</dt><dd>{Math.min(featured, 6)}</dd></div>
          </dl>
          <div className="studio-row">
            <Link className="studio-button" href="/studio/konten/collections/projects">Buka karya</Link>
            {canWrite ? <Link className="studio-button secondary" href="/studio/konten/collections/projects/create">+ Karya baru</Link> : null}
          </div>
        </article>

        <SectionCard icon="services" title="Layanan" description="Empat pilar layanan dengan ringkasan dan daftar layanannya." status={statusOf(services)} href="/studio/konten/globals/services" action={`${verb} layanan`} empty={startText} />
        <SectionCard icon="studio" title="Studio" description="Perkenalan PAdi, Adi dan Poetrie, serta foto asli berdua." status={statusOf(studio)} href="/studio/konten/globals/studio" action={`${verb} studio`} empty={startText} />
        <article className="studio-card padi-panel-card">
          <div className="padi-panel-card-head">
            <StudioIcon name="clients" />
            <h2 className="studio-card-title">Klien & testimoni</h2>
          </div>
          <p className="studio-muted">Logo klien dan kutipan asli. Hanya yang izinnya Disetujui dan sudah terbit yang tampil.</p>
          <dl className="padi-panel-figures">
            <div><dt>Logo tampil</dt><dd>{clientsLive}</dd></div>
            <div><dt>Menunggu izin</dt><dd>{clientsWaiting}</dd></div>
            <div><dt>Testimoni</dt><dd>{quotesLive}</dd></div>
          </dl>
          {quotesWaiting ? <p className="studio-muted">{quotesWaiting} testimoni menunggu persetujuan.</p> : null}
          <div className="studio-row">
            <Link className="studio-button" href="/studio/konten/collections/clients">Buka klien</Link>
            <Link className="studio-button secondary" href="/studio/konten/collections/testimonials">Testimoni</Link>
          </div>
        </article>
        {canSeePricing ? (
          <article className="studio-card padi-panel-card">
            <div className="padi-panel-card-head">
              <StudioIcon name="price" />
              <h2 className="studio-card-title">Paket harga</h2>
            </div>
            <p className="studio-muted">Paket retainer, proyek, dan satuan. Kartu &ldquo;Pilihan Kerja Sama&rdquo; di beranda mengambil nama dan harga terendah dari sini.</p>
            <dl className="padi-panel-figures">
              <div><dt>Terbit</dt><dd>{packagesLive}</dd></div>
              <div><dt>Dengan harga</dt><dd>{packagesPriced}</dd></div>
            </dl>
            <div className="studio-row">
              <Link className="studio-button" href="/studio/konten/collections/packages">Buka paket</Link>
              {can(subject, 'pricing.write') ? <Link className="studio-button secondary" href="/studio/konten/collections/packages/create">+ Paket baru</Link> : null}
            </div>
          </article>
        ) : null}
        <SectionCard icon="process" title="Alur kerja" description="Lima langkah cara PAdi bekerja dengan klien." status={statusOf(process)} href="/studio/konten/globals/process" action={`${verb} alur kerja`} empty={startText} />
        <article className="studio-card padi-panel-card">
          <div className="padi-panel-card-head">
            <StudioIcon name="article" />
            <h2 className="studio-card-title">Artikel</h2>
          </div>
          <p className="studio-muted">Blog dua bahasa. Artikel terbit, sudah ditinjau, dan bertanda Unggulan tampil di Artikel Terbaru beranda (maksimal 4).</p>
          <dl className="padi-panel-figures">
            <div><dt>Terbit</dt><dd>{articlesLive}</dd></div>
            <div><dt>Draf</dt><dd>{articlesDraft}</dd></div>
            <div><dt>Di beranda</dt><dd>{Math.min(articlesFeatured, 4)}</dd></div>
          </dl>
          <div className="studio-row">
            <Link className="studio-button" href="/studio/konten/collections/articles">Buka artikel</Link>
            {canWrite ? <Link className="studio-button secondary" href="/studio/konten/collections/articles/create">+ Artikel baru</Link> : null}
          </div>
        </article>
      </section>

      <h2 className="padi-panel-group">File & pengaturan</h2>
      <section className="padi-panel-cards" aria-label="File dan pengaturan">
        <article className="studio-card padi-panel-card">
          <div className="padi-panel-card-head">
            <StudioIcon name="media" />
            <h2 className="studio-card-title">Media</h2>
          </div>
          <p className="studio-muted">Gambar dan video untuk semua bagian. Isi teks alternatif dua bahasa.</p>
          <dl className="padi-panel-figures">
            <div><dt>File</dt><dd>{media}</dd></div>
          </dl>
          <div className="studio-row">
            <Link className="studio-button" href="/studio/konten/collections/media">Buka media</Link>
            {canWrite ? <Link className="studio-button secondary" href="/studio/konten/collections/media/create">+ Unggah</Link> : null}
          </div>
        </article>
        <SectionCard icon="settings" title="Pengaturan situs" description="Logo, ikon tab browser, email, WhatsApp, dan media sosial." status={statusOf(settings)} href="/studio/konten/globals/site-settings" action={`${verb} pengaturan`} empty="Belum diisi: website menampilkan tulisan PAdi dan tanpa kontak." />
      </section>
    </div>
  )
}
