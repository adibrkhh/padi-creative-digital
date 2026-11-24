// CMS-independent homepage section contracts. Adapters (static now, Payload
// later) map their storage to these shapes; public UI depends only on them.
import type { ContentLocale } from './content-service'

/** Stable identifiers for the five approved process steps (PRD 08). */
export const processStepKeys = ['discover', 'audit-strategy', 'create-execute', 'review-refine', 'deliver-grow'] as const
export type ProcessStepKey = (typeof processStepKeys)[number]

export interface ProcessStep {
  key: ProcessStepKey
  title: string
  description: string
}

export interface ProcessSectionContent {
  kicker: string
  heading: string
  steps: ProcessStep[]
}

/** Canonical identifiers for the four approved service pillars (PRD 05). */
export const servicePillarKeys = ['digital-marketing-growth', 'creative-branding', 'website-development', 'content-social-media'] as const
export type ServicePillarKey = (typeof servicePillarKeys)[number]

export interface ServiceItem {
  key: string
  title: string
}

export interface ServicePillar {
  key: ServicePillarKey
  title: string
  /** One-sentence localized summary shown when the pillar is expanded. */
  summary: string
  services: ServiceItem[]
}

export interface ExpertiseSectionContent {
  kicker: string
  heading: string
  /** Label of the per-pillar link to the matching Pricing section. */
  pricingLinkLabel: string
  pillars: ServicePillar[]
}

export interface HomepageContentService {
  getExpertiseSection(locale: ContentLocale): Promise<ExpertiseSectionContent>
  getProcessSection(locale: ContentLocale): Promise<ProcessSectionContent>
}
