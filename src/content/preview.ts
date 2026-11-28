import { isCmsEnabled } from '@/lib/env/cms-switch'

// C04 selection point: whether this request is an authorized editor's draft
// preview. Always false without the CMS; the Payload adapter is loaded only
// when the switch is on.
export async function isContentPreview(): Promise<boolean> {
  if (!isCmsEnabled()) return false
  const { isPayloadPreview } = await import('./adapters/payload/preview')
  return isPayloadPreview()
}
