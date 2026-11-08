import 'server-only'

// Integration boundary only. Real collection-to-contract mapping belongs to
// the approved content tasks; F01 does not return fabricated CMS content.
export type { ContentService } from '../../contracts/content-service'
