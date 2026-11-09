import { z } from 'zod'

const placeholderPattern = /(change[-_ ]?me|replace[-_ ]?me|example|password|pending)/i
const storageCredential = z.string()
  .min(16)
  .refine((value) => value === value.trim())
  .refine((value) => !placeholderPattern.test(value))

function parseUrl(value: string) {
  try {
    return new URL(value)
  } catch {
    return null
  }
}

const cmsEnvironment = z.object({
  APP_ENV: z.enum(['development', 'staging', 'production']),
  APP_URL: z.string().min(1),
  DATABASE_URL: z.string().min(1),
  PAYLOAD_SECRET: z.string()
    .min(32)
    .refine((value) => value === value.trim())
    .refine((value) => new Set(value).size >= 8)
    .refine((value) => !placeholderPattern.test(value)),
}).superRefine((env, ctx) => {
  const appUrl = parseUrl(env.APP_URL)
  const appProtocolAllowed = appUrl && ['http:', 'https:'].includes(appUrl.protocol)
  const appIsOrigin = appUrl
    && !appUrl.username
    && !appUrl.password
    && appUrl.pathname === '/'
    && !appUrl.search
    && !appUrl.hash

  if (!appProtocolAllowed || !appIsOrigin || (env.APP_ENV !== 'development' && appUrl.protocol !== 'https:')) {
    ctx.addIssue({ code: 'custom', path: ['APP_URL'], message: 'Invalid application origin' })
  }

  const databaseUrl = parseUrl(env.DATABASE_URL)
  const databaseProtocolAllowed = databaseUrl && ['postgres:', 'postgresql:'].includes(databaseUrl.protocol)
  const databaseName = databaseUrl?.pathname.slice(1)
  const hasConnectionParts = databaseUrl
    && databaseUrl.hostname
    && databaseUrl.username
    && databaseUrl.password
    && databaseName
    && !databaseName.includes('/')
    && !databaseUrl.hash
  const sslMode = databaseUrl?.searchParams.get('sslmode')
  const requiresTls = env.APP_ENV !== 'development'
  const tlsEnabled = sslMode && ['require', 'verify-ca', 'verify-full'].includes(sslMode)

  if (!databaseProtocolAllowed || !hasConnectionParts || (requiresTls && !tlsEnabled)) {
    ctx.addIssue({ code: 'custom', path: ['DATABASE_URL'], message: 'Invalid PostgreSQL connection URL' })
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

const objectStorageEnvironment = z.object({
  APP_ENV: z.enum(['development', 'staging', 'production']),
  R2_ENVIRONMENT: z.enum(['development', 'staging', 'production']),
  R2_BUCKET: z.string().regex(/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/),
  R2_ENDPOINT: z.string().min(1),
  R2_ACCESS_KEY_ID: storageCredential,
  R2_SECRET_ACCESS_KEY: storageCredential,
}).superRefine((env, ctx) => {
  if (env.R2_ENVIRONMENT !== env.APP_ENV) {
    ctx.addIssue({ code: 'custom', path: ['R2_ENVIRONMENT'], message: 'Storage environment does not match application environment' })
  }

  const endpoint = parseUrl(env.R2_ENDPOINT)
  const validEndpoint = endpoint
    && endpoint.protocol === 'https:'
    && !endpoint.username
    && !endpoint.password
    && endpoint.pathname === '/'
    && !endpoint.search
    && !endpoint.hash
    && /^[a-z0-9]+\.r2\.cloudflarestorage\.com$/i.test(endpoint.hostname)

  if (!validEndpoint) {
    ctx.addIssue({ code: 'custom', path: ['R2_ENDPOINT'], message: 'Invalid R2 endpoint' })
  }
})

export type ObjectStorageEnvironment = z.infer<typeof objectStorageEnvironment>

export function parseObjectStorageEnvironment(input: Record<string, string | undefined>) {
  const result = objectStorageEnvironment.safeParse(input)
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((issue) => issue.path[0]))].join(', ')
    throw new Error(`Konfigurasi object storage belum valid: ${names}. Lihat docs/development/F02_STORAGE.md.`)
  }
  return result.data
}
