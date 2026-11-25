import 'server-only'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import { createPayloadHomepageContent } from './adapters/payload/homepage'
import { staticHomepageContent } from './adapters/static/homepage'
import type { HomepageContentService } from './contracts/homepage'

// Single selection point for the homepage content source (C01): where the
// studio/CMS is switched on (Preview, never Production) Hero and Selected
// Works come from Payload with the static adapter as fallback; elsewhere the
// static adapter alone. Section components stay unchanged.
export const homepageContent: HomepageContentService = isCmsEnabled()
  ? createPayloadHomepageContent(staticHomepageContent)
  : staticHomepageContent
