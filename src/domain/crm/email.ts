// Email checks for the contact form (P04). Strict format on the server; in
// the browser also a "did you mean …?" for common typos of the providers
// Indonesian visitors use (gnail.com, gmail,com, yahoo.co.di …).

/** Letters, digits and . _ % + - before @; a domain with dots and a letter-only ending. */
const strictEmail = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/

export function emailFormatOk(email: string): boolean {
  return strictEmail.test(email) && !email.includes('..') && !/^\.|\.@|@\./.test(email)
}

export const commonEmailDomains = [
  'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.id', 'ymail.com', 'rocketmail.com',
  'hotmail.com', 'outlook.com', 'outlook.co.id', 'live.com', 'msn.com', 'icloud.com', 'me.com',
  'mac.com', 'aol.com', 'protonmail.com', 'proton.me', 'zoho.com', 'mail.com', 'gmx.com',
  'yandex.com', 'telkom.net', 'plasa.com',
]

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1))
      previous = current
    }
  }
  return row[b.length]
}

/**
 * A corrected address when the typed one looks like a slip, else null:
 * commas or spaces instead of dots, a missing dot before the ending, or a
 * domain one or two letters away from a common provider (gnail.com →
 * gmail.com, yahoo.con → yahoo.com).
 */
export function suggestEmail(raw: string): string | null {
  const typed = raw.trim().toLowerCase()
  const at = typed.lastIndexOf('@')
  if (at < 1) return null
  const local = typed.slice(0, at).replace(/\s+/g, '')
  let domain = typed.slice(at + 1).replace(/[,;\s]+/g, '.').replace(/\.{2,}/g, '.').replace(/^\.|\.$/g, '')
  // "gmailcom" → "gmail.com"
  if (!domain.includes('.')) {
    const glued = commonEmailDomains.find((known) => known.replace(/\./g, '') === domain)
    if (glued) domain = glued
  }
  if (!commonEmailDomains.includes(domain)) {
    let best: string | null = null
    let bestDistance = 3
    for (const known of commonEmailDomains) {
      const gap = distance(domain, known)
      if (gap < bestDistance) {
        best = known
        bestDistance = gap
      }
    }
    if (best && bestDistance <= (domain.length > 8 ? 2 : 1)) domain = best
  }
  const suggestion = `${local}@${domain}`
  return suggestion !== typed && emailFormatOk(suggestion) ? suggestion : null
}
