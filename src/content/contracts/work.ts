// P01 Work pages (PRD 04): CMS-neutral shapes for /work and /work/[slug].
import type { ProjectCard, ServicePillarKey } from './homepage'
import type { ContentLocale } from './content-service'

export interface WorkCard extends ProjectCard {
  services: ServicePillarKey[]
}

export type WorkMedia =
  | { kind: 'image'; src: string; alt: string; width: number; height: number; caption?: string }
  | { kind: 'video'; src: string; type: string; poster?: string; width: number; height: number; caption?: string }

export interface WorkDetail extends WorkCard {
  summary?: string
  template: 'visual' | 'case'
  /** Shown only for a published client entry with approved permission. */
  client?: string
  /** Case Study sections that are filled (Case Study template only). */
  caseStudy: Array<{ key: 'challenge' | 'approach' | 'solution' | 'outcome'; text: string }>
  gallery: WorkMedia[]
  seo: { title?: string; description?: string }
  next?: { slug: string; title: string }
  /** YouTube/Vimeo video behind a play button (preview, 2026-11-29). */
  externalVideo?: { provider: 'youtube' | 'vimeo'; id: string; start?: number; end?: number }
  /** Posts of this project on social media, shown as plain links. */
  socialLinks: Array<{ platform: string; label: string; url: string }>
  /** The same project in the other language, when that version is published. */
  alternate?: { locale: ContentLocale; slug: string }
}

export type WorkLookup = { kind: 'found'; project: WorkDetail } | { kind: 'missing' }

export interface WorkContentService {
  /** Every published project of this language, in panel order. */
  listProjects(locale: ContentLocale): Promise<WorkCard[]>
  getProject(locale: ContentLocale, slug: string): Promise<WorkLookup>
}
