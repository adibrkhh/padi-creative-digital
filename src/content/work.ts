import 'server-only'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import { createPayloadWorkContent } from './adapters/payload/work'
import { staticWorkContent } from './adapters/static/work'
import type { WorkContentService } from './contracts/work'

// Single selection point for the Work pages (P01): projects from the CMS
// where the studio is switched on (never Production yet), with the static
// adapter (DEMO in development/staging, nothing in Production) as fallback.
export const workContent: WorkContentService = isCmsEnabled()
  ? createPayloadWorkContent(staticWorkContent)
  : staticWorkContent
