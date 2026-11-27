// P02 Pricing page (PRD 09): CMS-neutral package shapes.
import type { PackagePrice, ServicePillarKey } from './homepage'
import type { ContentLocale } from './content-service'

export const packageTypes = ['retainer', 'project', 'a-la-carte', 'custom'] as const
export type PackageType = (typeof packageTypes)[number]

export interface PricingPackage {
  /** Stable key used in `?package=` and stored as a name on the lead. */
  key: string
  type: PackageType
  title: string
  summary: string
  price: PackagePrice
  pillar?: ServicePillarKey
  inclusions: string[]
  exclusions: string[]
  addOns: string[]
  terms?: string
}

export interface PricingContentService {
  /** Published packages of this language, in panel order (none are invented). */
  listPackages(locale: ContentLocale): Promise<PricingPackage[]>
}
