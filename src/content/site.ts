import 'server-only'
import { staticSiteContent } from './adapters/static/site'
import type { SiteContentService } from './contracts/site'

// Single selection point for site-wide content; swap to the CMS global
// settings adapter once F02/F04 enable it.
export const siteContent: SiteContentService = staticSiteContent
