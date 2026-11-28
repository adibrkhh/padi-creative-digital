// Q01 / PRD 12 seed data: ten fictional CRM leads for Development and Staging
// only (AGENTS rules 7 and 14). Every lead is labelled DEMO; emails use the
// reserved .invalid domain and WhatsApp numbers the unassigned +999 country
// code, so no real person can be reached. Fixed idempotency keys make the
// seed repeatable (no duplicates) and removable.

export const demoKeyPrefix = '00000000-0000-4000-8000-0000000d'

const lead = (n, fields) => ({ key: `${demoKeyPrefix}${String(n).padStart(4, '0')}`, ...fields })

/** Ten leads across every stage, both sources and languages, with history. */
export const demoLeads = [
  lead(1, { name: 'DEMO · Rina Contoh', organization: 'DEMO · Kedai Kopi Contoh', locale: 'id', source: 'contact', services: ['creative-branding'], message: 'DEMO · Ingin menyegarkan logo dan kemasan kedai.', status: 'new', priority: 'normal', daysAgo: 1 }),
  lead(2, { name: 'DEMO · Budi Sampel', organization: null, locale: 'id', source: 'contact', services: ['website-development'], message: 'DEMO · Butuh website profil usaha dua bahasa.', status: 'new', priority: 'high', daysAgo: 2 }),
  lead(3, { name: 'DEMO · Sarah Example', organization: 'DEMO · Example Studio', locale: 'en', source: 'pricing', services: ['digital-marketing-growth'], message: 'DEMO · Interested in a monthly retainer.', status: 'contacted', priority: 'normal', packageName: 'DEMO · Monthly Retainer', daysAgo: 4 }),
  lead(4, { name: 'DEMO · Dewi Percobaan', organization: 'DEMO · Toko Batik Contoh', locale: 'id', source: 'contact', services: ['content-social-media'], message: 'DEMO · Konten Instagram rutin tiap minggu.', status: 'contacted', priority: 'low', daysAgo: 6 }),
  lead(5, { name: 'DEMO · Andi Uji', organization: null, locale: 'id', source: 'pricing', services: ['creative-branding', 'website-development'], message: null, status: 'in_discussion', priority: 'high', packageName: 'DEMO · Proyek Branding', daysAgo: 9 }),
  lead(6, { name: 'DEMO · Mark Sample', organization: 'DEMO · Sample Coffee Co.', locale: 'en', source: 'contact', services: ['website-development'], message: 'DEMO · A new online shop for our roastery.', status: 'in_discussion', priority: 'normal', daysAgo: 12 }),
  lead(7, { name: 'DEMO · Sinta Contoh', organization: 'DEMO · Klinik Gigi Contoh', locale: 'id', source: 'contact', services: ['digital-marketing-growth', 'content-social-media'], message: 'DEMO · Meningkatkan janji temu lewat iklan digital.', status: 'proposal_sent', priority: 'high', daysAgo: 16 }),
  lead(8, { name: 'DEMO · Joko Sampel', organization: 'DEMO · Bengkel Contoh', locale: 'id', source: 'pricing', services: ['website-development'], message: 'DEMO · Website sederhana dengan tombol WhatsApp.', status: 'won', priority: 'normal', packageName: 'DEMO · Website Profil', daysAgo: 21 }),
  lead(9, { name: 'DEMO · Lisa Example', organization: null, locale: 'en', source: 'contact', services: ['other'], message: 'DEMO · Help with a one-off event poster.', status: 'lost', priority: 'low', daysAgo: 25 }),
  lead(10, { name: 'DEMO · Tono Percobaan', organization: 'DEMO · Usaha Catering Contoh', locale: 'id', source: 'contact', services: ['creative-branding'], message: 'DEMO · Logo baru untuk usaha katering.', status: 'new', priority: 'normal', daysAgo: 0 }),
]

/** Fictional, unreachable contact details for lead n (1-based). */
export const demoWhatsapp = (n) => `+9990000000${String(n).padStart(3, '0')}`
export const demoEmail = (n) => `demo-${String(n).padStart(2, '0')}@example.invalid`

/** The pipeline steps a lead passed through to reach its stage. */
const pipeline = ['new', 'contacted', 'in_discussion', 'proposal_sent']
export function stagePath(status) {
  if (status === 'won' || status === 'lost') return [...pipeline.slice(1), status]
  const index = pipeline.indexOf(status)
  return index > 0 ? pipeline.slice(1, index + 1) : []
}

/**
 * Seed and removal run only on Development or Staging, and only when the
 * requested target matches APP_ENV (same rule as migrations). Never on a
 * Vercel Production deployment.
 */
export function seedRefusal({ action, target, appEnv, vercelEnv }) {
  if (!['status', 'seed', 'remove'].includes(action)) return 'action must be status, seed or remove'
  if (target !== 'development' && target !== 'staging') return 'demo data is allowed only on development or staging'
  if (appEnv !== target) return 'target must match APP_ENV'
  if (vercelEnv === 'production') return 'never on a Vercel Production deployment'
  return null
}
