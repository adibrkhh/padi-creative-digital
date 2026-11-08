import { z } from 'zod'

function hasProtocol(value: string, protocols: string[]) {
  try {
    return protocols.includes(new URL(value).protocol)
  } catch {
    return false
  }
}

const cmsEnvironment = z.object({
  APP_ENV: z.enum(['development', 'staging', 'production']),
  APP_URL: z.url().refine((value) => hasProtocol(value, ['http:', 'https:'])),
  DATABASE_URL: z.url().refine((value) => hasProtocol(value, ['postgres:', 'postgresql:'])),
  PAYLOAD_SECRET: z.string().min(32),
}).superRefine((env, ctx) => {
  if (env.APP_ENV !== 'development' && !env.APP_URL.startsWith('https://')) {
    ctx.addIssue({ code: 'custom', path: ['APP_URL'], message: 'HTTPS required outside development' })
  }
})

export function parseCmsEnvironment(input: Record<string, string | undefined>) {
  const result = cmsEnvironment.safeParse(input)
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((issue) => issue.path[0]))].join(', ')
    // Do not include submitted values or validation details in logs/errors.
    throw new Error(`Konfigurasi CMS belum valid: ${names}. Lihat docs/development/SETUP.md. F02 diperlukan untuk PostgreSQL.`)
  }
  return result.data
}
