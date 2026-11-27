import { servicePillarKeys, type ServicePillarKey } from '../../contracts/homepage'
import { packageTypes, type PackageType, type PricingPackage } from '../../contracts/pricing'
import { packagePrice } from './homepage-mapping'

// P02: Payload package documents -> pricing cards (pure, tested). A package
// needs its own name and summary in this language (no Indonesian on /en).

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)
const list = (value: unknown) => (Array.isArray(value) ? value.map((row) => text((row as { title?: unknown })?.title)).filter((item): item is string => Boolean(item)) : [])

export function mapPackage(doc: Record<string, unknown>): PricingPackage | null {
  const title = text(doc.title)
  const summary = text(doc.summary)
  if (!title || !summary || !(packageTypes as readonly unknown[]).includes(doc.type)) return null
  return {
    key: String(doc.id),
    type: doc.type as PackageType,
    title,
    summary,
    price: packagePrice(doc),
    pillar: (servicePillarKeys as readonly unknown[]).includes(doc.pillar) ? (doc.pillar as ServicePillarKey) : undefined,
    inclusions: list(doc.inclusions),
    exclusions: list(doc.exclusions),
    addOns: list(doc.addOns),
    terms: text(doc.terms),
  }
}
