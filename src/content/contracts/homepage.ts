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

export interface HomepageContentService {
  getProcessSection(locale: ContentLocale): Promise<ProcessSectionContent>
}
