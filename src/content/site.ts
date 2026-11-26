import 'server-only'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import { createPayloadSiteContent } from './adapters/payload/site'
import { staticSiteContent } from './adapters/static/site'
import type { SiteContentService } from './contracts/site'
import { homepageContent } from './homepage'

// Single selection point for site-wide content (C02a): site settings from the
// CMS where the studio is switched on (Preview, never Production), with the
// static adapter as fallback; elsewhere the static adapter alone.
export const siteContent: SiteContentService = isCmsEnabled()
  ? createPayloadSiteContent(staticSiteContent, homepageContent)
  : staticSiteContent
