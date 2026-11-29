import type { ContentLocale } from '../../contracts/content-service'
import type { WorkCard, WorkContentService, WorkDetail } from '../../contracts/work'
import { isDemoContentAllowed } from './demo'
import { demoProjectPillars, demoProjects } from './homepage'

// Static Work (P01): the six labelled DEMO projects in development/staging,
// alternating Visual Showcase and Case Study so both templates can be
// reviewed. Their case-study text is marked DEMO; no client, year or result
// is invented. Production has none: /work shows its empty state.

function demoCards(locale: ContentLocale): WorkCard[] {
  if (!isDemoContentAllowed()) return []
  return demoProjects(locale).map((project, index) => ({ ...project, services: [demoProjectPillars[index]] }))
}

const demoCase = (locale: ContentLocale): WorkDetail['caseStudy'] => locale === 'id'
  ? [
      { key: 'challenge', text: 'DEMO · Contoh tantangan klien untuk menguji tata letak Studi Kasus.' },
      { key: 'approach', text: 'DEMO · Contoh pendekatan yang dipilih tim.' },
      { key: 'solution', text: 'DEMO · Contoh pekerjaan yang dilakukan.' },
    ]
  : [
      { key: 'challenge', text: 'DEMO · A sample client challenge to test the Case Study layout.' },
      { key: 'approach', text: 'DEMO · A sample approach chosen by the team.' },
      { key: 'solution', text: 'DEMO · A sample of the work delivered.' },
    ]

export const staticWorkContent: WorkContentService = {
  async listProjects(locale) {
    return demoCards(locale)
  },
  async getProject(locale, slug) {
    const cards = demoCards(locale)
    const index = cards.findIndex((card) => card.slug === slug)
    if (index < 0) return { kind: 'missing' }
    const card = cards[index]
    const template = index % 2 === 0 ? 'visual' : 'case'
    const next = cards[(index + 1) % cards.length]
    return {
      kind: 'found',
      project: {
        ...card,
        summary: locale === 'id' ? 'DEMO · Ringkasan proyek contoh untuk menguji halaman karya.' : 'DEMO · Sample project summary to test the project page.',
        template,
        caseStudy: template === 'case' ? demoCase(locale) : [],
        gallery: [card.video
          ? { kind: 'video', src: card.video.src, type: card.video.type, poster: card.poster.src, width: card.poster.width, height: card.poster.height }
          : { kind: 'image', ...card.poster }],
        seo: {},
        // DEMO: project 03 (no uploaded video) shows a YouTube link and the
        // social buttons (made-up video id, example.com links, development only).
        externalVideo: index === 2 ? { provider: 'youtube', id: 'DEMOclip001', start: 30, end: 45 } : undefined,
        socialLinks: index === 2 ? [{ platform: 'instagram', label: 'Instagram', url: 'https://example.com/demo-instagram-post' }, { platform: 'tiktok', label: 'TikTok', url: 'https://example.com/demo-tiktok-post' }] : [],
        next: next && next.slug !== slug ? { slug: next.slug, title: next.title } : undefined,
        // DEMO projects exist in both languages under the same slug.
        alternate: { locale: locale === 'id' ? 'en' : 'id', slug },
      },
    }
  },
}
