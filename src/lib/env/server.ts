import 'server-only'
import { parseCmsEnvironment } from './schema'

export function getCmsEnvironment() {
  return parseCmsEnvironment({
    APP_ENV: process.env.APP_ENV,
    APP_URL: process.env.APP_URL,
    DATABASE_URL: process.env.DATABASE_URL,
    PAYLOAD_SECRET: process.env.PAYLOAD_SECRET,
  })
}
