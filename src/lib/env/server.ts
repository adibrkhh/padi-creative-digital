import 'server-only'
import { getPayloadEnvironment } from './payload'

export function getCmsEnvironment() {
  return getPayloadEnvironment()
}
