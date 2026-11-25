// Password policy for studio accounts (A02, Adi 2026-11-25: minimum 6 like
// common apps, with a strength indicator). Shared by the browser (live hints)
// and the server (final check). Pure and CMS-independent.

export const PASSWORD_MIN = 6
export const PASSWORD_MAX = 64

export type PasswordProblem = 'too-short' | 'too-long' | 'whitespace' | 'unsupported-character' | 'too-common' | 'same-as-email'
export type PasswordStrength = 'lemah' | 'sedang' | 'kuat'

// Frequently leaked passwords (subset of public breach lists); always refused.
const commonPasswords = new Set([
  '123456', '1234567', '12345678', '123456789', '1234567890', '111111', '000000', '123123', '654321', '666666',
  '112233', '121212', '123321', '159753', '987654321', 'abc123', 'abcdef', 'qwerty', 'qwerty123', 'qwertyuiop',
  'asdfgh', 'asdfghjkl', 'zxcvbnm', 'password', 'password1', 'password123', 'passw0rd', 'admin', 'admin123',
  'administrator', 'welcome', 'welcome1', 'letmein', 'iloveyou', 'sayang', 'bismillah', 'indonesia', 'rahasia',
  'katasandi', 'superadmin', 'padi123', 'padistudio',
])

const allowed = /^[\x21-\x7e]+$/ // printable ASCII letters, digits and symbols, no spaces

/** Problems that block saving the password (empty when acceptable). */
export function passwordProblems(password: string, email = ''): PasswordProblem[] {
  const problems: PasswordProblem[] = []
  if (password.length < PASSWORD_MIN) problems.push('too-short')
  if (password.length > PASSWORD_MAX) problems.push('too-long')
  if (/\s/.test(password)) problems.push('whitespace')
  else if (password && !allowed.test(password)) problems.push('unsupported-character')
  if (commonPasswords.has(password.toLowerCase())) problems.push('too-common')
  const local = email.split('@')[0]?.toLowerCase() ?? ''
  if (email && (password.toLowerCase() === email.toLowerCase() || (local.length >= 4 && password.toLowerCase() === local))) problems.push('same-as-email')
  return problems
}

/** Strength shown to the user; only problems above block saving. */
export function passwordStrength(password: string): PasswordStrength {
  const classes = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((pattern) => pattern.test(password)).length
  if (password.length >= 12 && classes >= 3) return 'kuat'
  if (password.length >= 16 && classes >= 2) return 'kuat'
  if (password.length >= 8 && classes >= 2) return 'sedang'
  return 'lemah'
}

export const passwordProblemText: Record<PasswordProblem, string> = {
  'too-short': `Minimal ${PASSWORD_MIN} karakter.`,
  'too-long': `Maksimal ${PASSWORD_MAX} karakter.`,
  whitespace: 'Tidak boleh mengandung spasi.',
  'unsupported-character': 'Gunakan huruf, angka, dan simbol biasa saja (tanpa emoji atau huruf beraksen).',
  'too-common': 'Password ini terlalu umum dan mudah ditebak.',
  'same-as-email': 'Password tidak boleh sama dengan email.',
}
