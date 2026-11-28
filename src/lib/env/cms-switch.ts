// A01 activation switch. The CMS workspace (`/studio`) runs only where Adi
// configured CMS_ENABLED=1 together with the database/storage variables.
// Q03: Production additionally needs CMS_PRODUCTION_APPROVED=1, a separate
// variable Adi sets only after approving the Production launch (AGENTS rule
// 10). Without it Production stays static, even if CMS_ENABLED is set by
// mistake.
export function isCmsEnabled(environment: Record<string, string | undefined> = process.env) {
  if (environment.CMS_ENABLED !== '1') return false
  const production = environment.VERCEL_ENV === 'production' || environment.APP_ENV === 'production'
  if (production && environment.CMS_PRODUCTION_APPROVED !== '1') return false
  return true
}
