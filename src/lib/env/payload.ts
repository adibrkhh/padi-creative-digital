import { parseCmsEnvironment } from './schema'

function isMigrationCommand(argv: string[]) {
  return argv.some((argument) => /^migrate(?::|$)/.test(argument))
}

export function isOfficialMigrationMode(
  argv: string[] = process.argv,
  environment: Record<string, string | undefined> = process.env,
) {
  return isMigrationCommand(argv) && environment.F02_MIGRATION_MODE === '1'
}

export function assertPayloadCliAccess(
  argv: string[] = process.argv,
  environment: Record<string, string | undefined> = process.env,
) {
  const migrationRequested = isMigrationCommand(argv)
  if (migrationRequested && !isOfficialMigrationMode(argv, environment)) {
    throw new Error('Payload migration refused: use an approved db:migrate script. No credential values were logged.')
  }
}

// Payload CLI loads this module outside the React Server Component resolver.
// Keep it framework-neutral; Next.js-only callers use server.ts instead.
export function getPayloadEnvironment() {
  assertPayloadCliAccess()
  return parseCmsEnvironment({
    APP_ENV: process.env.APP_ENV,
    APP_URL: resolveAppUrl(),
    DATABASE_URL: process.env.DATABASE_URL,
    PAYLOAD_SECRET: process.env.PAYLOAD_SECRET,
  })
}

/**
 * Owner bootstrap/recovery (`npm run access:owner`, F04d) runs Payload without
 * the R2 storage plugin: it never touches media, and storage credentials are
 * not needed for account maintenance.
 */
export function isAccessMaintenanceMode(environment: Record<string, string | undefined> = process.env) {
  return environment.PADI_ACCESS_MAINTENANCE === '1'
}

/**
 * APP_URL, or on Vercel Preview the deployment's own branch URL (A01), so a
 * preview never needs a hand-maintained origin. Production must set APP_URL.
 */
export function resolveAppUrl(environment: Record<string, string | undefined> = process.env) {
  if (environment.APP_URL) return environment.APP_URL
  if (environment.VERCEL_ENV === 'preview') {
    const host = environment.VERCEL_BRANCH_URL || environment.VERCEL_URL
    if (host) return `https://${host}`
  }
  return undefined
}
