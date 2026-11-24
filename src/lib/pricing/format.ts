import type { PackagePrice } from '@/content/contracts/homepage'

interface PriceLabels {
  quoteOnlyLabel: string
  startingFromLabel: string
  perMonthLabel: string
}

// PRD 09/15: amounts are whole rupiah (integer minor units are not used for IDR);
// quote-only prices never render a number.
export function formatPackagePrice(price: PackagePrice, locale: 'id' | 'en', labels: PriceLabels) {
  if (price.type === 'quote_only') return labels.quoteOnlyLabel
  const amount = new Intl.NumberFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    style: 'currency',
    currency: price.currency,
    maximumFractionDigits: 0,
  }).format(price.amount)
  return labels.startingFromLabel.replace('{price}', amount) + (price.period === 'month' ? labels.perMonthLabel : '')
}
