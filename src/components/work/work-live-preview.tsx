'use client'

import { useLivePreview } from '@payloadcms/live-preview-react'
import { useSyncExternalStore, type MouseEvent } from 'react'
import type { WorkPreview } from '@/content/adapters/payload/work-preview'
import type { Locale } from '@/lib/i18n/locales'
import { SelectedWorkCard } from '@/components/home/selected-works-section'
import { ProjectDetail, type ProjectService } from './project-detail'
import { WorkFormatCard } from './work-format-card'

// P07 (Adi, 2026-12-10): beside the Karya form, the three places a project
// appears, redrawn as the editor types (Payload Live Preview sends the
// unsaved form; /studio/pratinjau-langsung/karya/data maps it). Links do
// not navigate inside the preview.

export interface LivePreviewLabels {
  kicker: string
  heading: string
  soundLabel: string
  viewProjectLabel: string
  view: string
  portfolio: string
  formats: Record<'video' | 'photo' | 'design', string>
}

type Props = { locale: Locale; pillars: ProjectService[]; labels: LivePreviewLabels }

const initial: WorkPreview & { waiting?: boolean } = { project: null, featured: false, notes: [], waiting: true }

const requestHandler = async ({ data }: { data: { data?: unknown; locale?: unknown } }) =>
  fetch('/studio/pratinjau-langsung/karya/data', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: data.data, locale: data.locale }),
  })

const stopLinks = (event: MouseEvent) => {
  if ((event.target as HTMLElement).closest('a')) event.preventDefault()
}

const noSubscription = () => () => {}

export function WorkLivePreview(props: Props) {
  // The preview only listens to the studio on this same site.
  const origin = useSyncExternalStore(noSubscription, () => window.location.origin, () => null)
  return origin ? <Live {...props} origin={origin} /> : <Waiting />
}

function Waiting() {
  return <p className="live-preview-empty">Memuat pratinjau…</p>
}

function Live({ locale, pillars, labels, origin }: Props & { origin: string }) {
  const { data, isLoading } = useLivePreview<WorkPreview & { waiting?: boolean }>({ initialData: initial, serverURL: origin, requestHandler: requestHandler as never })
  if (data.waiting) return <Waiting />
  const { project, featured, notes } = data
  const errors = notes.filter((note) => note.level === 'error')
  const tips = notes.filter((note) => note.level === 'tip')
  const services = project ? pillars.filter((pillar) => (project.services as string[]).includes(pillar.key)) : []

  return (
    <main id="main-content" className="live-preview" onClickCapture={stopLinks} aria-busy={isLoading}>
      <div className="live-preview-bar">
        <span className="live-preview-badge">Pratinjau · belum dipublikasikan</span>
        <span>{locale === 'en' ? 'English' : 'Bahasa Indonesia'}</span>
      </div>

      {notes.length ? (
        <section className="live-preview-review" aria-label="Tinjau isian">
          {errors.length ? (
            <div className="live-preview-errors">
              <p className="live-preview-review-title">Perlu dilengkapi ({errors.length})</p>
              <ul>{errors.map((note) => <li key={note.text}>{note.text}</li>)}</ul>
            </div>
          ) : null}
          {tips.length ? (
            <div className="live-preview-tips">
              <p className="live-preview-review-title">Saran</p>
              <ul>{tips.map((note) => <li key={note.text}>{note.text}</li>)}</ul>
            </div>
          ) : null}
        </section>
      ) : (
        <p className="live-preview-ok">Isian lengkap. Tekan Publikasikan bila sudah sesuai.</p>
      )}

      {project ? (
        <>
          <section className="live-preview-section" aria-labelledby="lp-home">
            <h2 className="live-preview-label" id="lp-home">1 · Beranda — {labels.heading}</h2>
            {featured ? (
              <div className="works-section live-preview-cards">
                <ul className="works-grid">
                  <SelectedWorkCard project={project} index={0} locale={locale} soundLabel={labels.soundLabel} viewProjectLabel={labels.viewProjectLabel} />
                </ul>
              </div>
            ) : (
              <p className="live-preview-note">Tidak tampil di beranda. Centang “Tampilkan di beranda” di bagian 5 · Beranda bila ingin tampil.</p>
            )}
          </section>

          <section className="live-preview-section" aria-labelledby="lp-list">
            <h2 className="live-preview-label" id="lp-list">2 · {labels.portfolio} — {labels.formats[project.format]}</h2>
            <div className="live-preview-cards">
              <ul className="work-grid" data-format={project.format}>
                <WorkFormatCard project={project} locale={locale} index={0} />
              </ul>
            </div>
          </section>

          <section className="live-preview-section" aria-labelledby="lp-page">
            <h2 className="live-preview-label" id="lp-page">3 · Halaman karya</h2>
            <div className="project-page live-preview-page">
              <ProjectDetail project={project} locale={locale} services={services} />
            </div>
          </section>
        </>
      ) : (
        <p className="live-preview-empty">Isi Judul dan pilih Gambar utama: kartu dan halaman karya akan tampil di sini.</p>
      )}
    </main>
  )
}
