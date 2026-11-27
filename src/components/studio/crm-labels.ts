import type { LeadServiceChoice, LeadStatus } from '@/domain/crm/lead'

// Studio wording for the CRM pipeline (PRD 13 stages, in order).
export const pipeline: { status: LeadStatus; label: string; hint: string }[] = [
  { status: 'new', label: 'Baru', hint: 'Pesan masuk, belum dihubungi.' },
  { status: 'contacted', label: 'Sudah dihubungi', hint: 'Sudah dibalas lewat WhatsApp atau email.' },
  { status: 'in_discussion', label: 'Dalam diskusi', hint: 'Sedang membahas kebutuhan.' },
  { status: 'proposal_sent', label: 'Penawaran dikirim', hint: 'Penawaran sudah dikirim, menunggu jawaban.' },
  { status: 'won', label: 'Deal', hint: 'Klien setuju, proyek berjalan.' },
  { status: 'lost', label: 'Tidak lanjut', hint: 'Tidak jadi, atau tidak ada kabar.' },
]

/** O01 priorities, most urgent first. */
export const priorityLabels = { high: 'Tinggi', normal: 'Normal', low: 'Rendah' } as const

export const statusLabel = (status: string) => pipeline.find((stage) => stage.status === status)?.label ?? status

export const serviceLabels: Record<LeadServiceChoice, string> = {
  'digital-marketing-growth': 'Pemasaran Digital',
  'creative-branding': 'Desain & Branding',
  'website-development': 'Website',
  'content-social-media': 'Konten & Media Sosial',
  other: 'Lainnya',
}

/** wa.me wants digits only (no +). */
export const whatsappLink = (e164: string) => `https://wa.me/${e164.replace(/\D/g, '')}`

export const formatDateTime = (value: Date | string) =>
  new Date(value).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })

/** "+62 812 3456 7890": easier to read and to dial than one long run of digits. */
export function formatWhatsApp(e164: string): string {
  const match = /^\+(62|60|65|1)(\d+)$/.exec(e164) ?? /^\+(\d{2,3})(\d+)$/.exec(e164)
  if (!match) return e164
  const [, code, rest] = match
  return `+${code} ${rest.replace(/(\d{3})(\d{0,4})(\d*)/, (_, a: string, b: string, c: string) => [a, b, c].filter(Boolean).join(' '))}`
}
