// A01 activation switch. The CMS workspace (`/studio`) runs only where Adi
// configured CMS_ENABLED=1 together with the database/storage variables.
// Production activation needs a separate approval, so it stays off there
// even if the flag is set by mistake.
export function isCmsEnabled(environment: Record<string, string | undefined> = process.env) {
  if (environment.CMS_ENABLED !== '1') return false
  if (environment.VERCEL_ENV === 'production' || environment.APP_ENV === 'production') return false
  return true
}
