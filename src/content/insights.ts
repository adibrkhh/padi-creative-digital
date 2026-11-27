import 'server-only'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import { createPayloadInsightsContent } from './adapters/payload/insights'
import { staticInsightsContent } from './adapters/static/insights'
import type { InsightsContentService } from './contracts/insights'

// Single selection point for the Insights pages (P03): articles from the CMS
// where the studio is switched on (Preview, never Production yet), with the
// static adapter (DEMO in development/staging, nothing in Production) as
// fallback; elsewhere the static adapter alone.
export const insightsContent: InsightsContentService = isCmsEnabled()
  ? createPayloadInsightsContent(staticInsightsContent)
  : staticInsightsContent
