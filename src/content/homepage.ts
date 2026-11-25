import 'server-only'
import { staticHomepageContent } from './adapters/static/homepage'
import type { HomepageContentService } from './contracts/homepage'

// Single selection point for the homepage content source. Swap to the Payload
// adapter here once F02/F04 enable the CMS; section components stay unchanged.
export const homepageContent: HomepageContentService = staticHomepageContent
