// DEMO content is development/staging-only (AGENTS rule 14, PRD 19). It is
// withheld whenever the build targets Production — the Vercel Production
// environment (`main`) or `APP_ENV=production` — so it can never ship there
// by default.
export function isDemoContentAllowed(environment: Record<string, string | undefined> = process.env) {
  return environment.VERCEL_ENV !== 'production' && environment.APP_ENV !== 'production'
}
