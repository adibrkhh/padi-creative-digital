// WhatsApp number rules (F05/P04). No dependencies, so the contact form can
// use the same rules in the browser for instant feedback.

/**
 * Indonesian WhatsApp numbers in any common spelling (0812…, 62812…,
 * +62 812-…) become E.164 (+62812…). Other countries keep their +code.
 * Returns null when the result cannot be a phone number.
 */
export function normalizeWhatsApp(raw: string): string | null {
  const trimmed = raw.trim()
  const digits = trimmed.replace(/[^\d]/g, '')
  let e164: string
  if (trimmed.startsWith('+')) e164 = `+${digits}`
  else if (digits.startsWith('62')) e164 = `+${digits}`
  else if (digits.startsWith('0')) e164 = `+62${digits.slice(1)}`
  else if (digits.startsWith('8')) e164 = `+62${digits}`
  else return null
  return /^\+[1-9]\d{8,14}$/.test(e164) ? e164 : null
}

/**
 * Joins the chosen country code and the number typed after it. People often
 * add the leading 0 (0812…) or repeat the code (62812…); both are dropped. A
 * number typed with its own "+" wins over the picker.
 */
export function composeWhatsApp(dialCode: string, local: string): string {
  const typed = local.trim()
  if (typed.startsWith('+')) return typed
  const code = dialCode.replace(/\D/g, '')
  let digits = typed.replace(/\D/g, '').replace(/^0+/, '')
  if (code && digits.startsWith(code) && digits.length > code.length + 6) digits = digits.slice(code.length)
  return digits ? `+${code}${digits}` : ''
}
