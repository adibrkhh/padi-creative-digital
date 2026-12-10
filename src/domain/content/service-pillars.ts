import { servicePillarKeys, type ServicePillarKey } from '../../content/contracts/homepage'

// The four service pillars' names (PRD 05), shared by the panel and by the
// project card label fallback (S01, Adi 2026-11-30: a project's card label is
// optional; empty, it shows the name of its first service).
export const pillarLabels: Record<ServicePillarKey, { id: string; en: string }> = {
  'digital-marketing-growth': { id: 'Pemasaran Digital & Pertumbuhan Bisnis', en: 'Digital Marketing & Business Growth' },
  'creative-branding': { id: 'Desain Kreatif & Branding', en: 'Creative Design & Branding' },
  'website-development': { id: 'Pembuatan Website', en: 'Website Development' },
  'content-social-media': { id: 'Konten & Media Sosial', en: 'Content & Social Media' },
}

const isPillar = (value: unknown): value is ServicePillarKey => (servicePillarKeys as readonly unknown[]).includes(value)

/** The card label: the editor's own text, else the first service's name. */
export function projectLabel(category: unknown, services: unknown, locale: 'id' | 'en'): string {
  if (typeof category === 'string' && category.trim()) return category.trim()
  const first = Array.isArray(services) ? services.find(isPillar) : undefined
  return first ? pillarLabels[first][locale] : ''
}
