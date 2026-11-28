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

/** What the visitor typed in front of the number that the picker already covers. */
export type PhoneTyping = 'plus' | 'country-code' | 'leading-zero' | null

/**
 * The country code comes from the picker, so the number box takes only the
 * national number. Returns the cleaned text and what was removed, so the
 * form can say why ("+62 sudah dipilih").
 */
export function cleanNationalNumber(dialCode: string, typed: string): { value: string; removed: PhoneTyping } {
  const code = dialCode.replace(/\D/g, '')
  let value = typed.replace(/[^\d\s()-]/g, '')
  let removed: PhoneTyping = value.length !== typed.length && typed.includes('+') ? 'plus' : null
  const digitsOnly = value.replace(/\D/g, '')
  if (code && digitsOnly.startsWith(code) && digitsOnly.length > code.length + 3) {
    value = value.replace(new RegExp(`^[\\s()-]*${code.split('').join('[\\s()-]*')}[\\s()-]*`), '')
    removed = 'country-code'
  }
  if (/^[\s()-]*0/.test(value)) {
    value = value.replace(/^[\s()-]*0+/, '')
    removed = removed ?? 'leading-zero'
  }
  return { value, removed }
}

/**
 * Joins the chosen country code and the national number. A leading 0, a "+"
 * or a repeated country code are dropped (the picker owns the code).
 */
export function composeWhatsApp(dialCode: string, local: string): string {
  const code = dialCode.replace(/\D/g, '')
  let digits = local.replace(/\D/g, '').replace(/^0+/, '')
  if (code && digits.startsWith(code) && digits.length > code.length + 6) digits = digits.slice(code.length)
  return digits ? `+${code}${digits}` : ''
}

/**
 * Rejects numbers that cannot be a real WhatsApp line or look made up:
 * Indonesian mobiles start with 8 and have 9–12 digits after +62; any number
 * of one repeated digit or a straight run (12345678…) is refused.
 */
export function whatsappLooksWrong(e164: string): boolean {
  const national = e164.startsWith('+62') ? e164.slice(3) : e164.replace(/^\+\d{1,3}/, '')
  if (e164.startsWith('+62') && !/^8\d{8,11}$/.test(national)) return true
  if (/(\d)\1{6,}/.test(national)) return true
  // Seven or more digits counting up or down (…1234567…, …9876543…, with
  // 9→0 / 0→9 wrapping, as in 34567890).
  let up = 1
  let down = 1
  for (let index = 1; index < national.length; index += 1) {
    const step = (Number(national[index]) - Number(national[index - 1]) + 10) % 10
    up = step === 1 ? up + 1 : 1
    down = step === 9 ? down + 1 : 1
    if (up >= 7 || down >= 7) return true
  }
  return false
}

/**
 * An E.164 number as people read it: the country code, then the number in
 * groups. Indonesia 3-4-4 (+62 811 1003 8368, as Indonesian banks show their
 * WhatsApp lines), North America 3-3-4, elsewhere groups of four
 * (+65 9123 4567). Unknown shapes are returned unchanged.
 */
export function formatWhatsAppDisplay(e164: string): string {
  const match = /^\+(62|60|65|1)(\d+)$/.exec(e164) ?? /^\+(\d{2,3})(\d+)$/.exec(e164)
  if (!match) return e164
  const [, code, rest] = match
  const groups = code === '62' ? rest.match(/^(\d{3})(\d{0,4})(\d*)$/)?.slice(1)
    : code === '1' ? rest.match(/^(\d{3})(\d{0,3})(\d*)$/)?.slice(1)
      : rest.match(/\d{1,4}/g)
  return `+${code} ${(groups ?? [rest]).filter(Boolean).join(' ')}`
}

/** The wa.me link of an E.164 number (digits only, no plus or leading zero). */
export const whatsappHref = (e164: string) => `https://wa.me/${e164.replace(/\D/g, '')}`
