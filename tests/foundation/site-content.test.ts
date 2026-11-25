import { describe, expect, it } from 'vitest'
import { staticSiteContent } from '../../src/content/adapters/static/site'
import { servicePillarKeys } from '../../src/content/contracts/homepage'

describe('static site adapter — Footer (PRD 11)', () => {
  it('lists the four service pillars and supplies no unapproved contact methods or social accounts', async () => {
    for (const locale of ['id', 'en'] as const) {
      const footer = await staticSiteContent.getFooter(locale)
      expect(footer.services.map((service) => service.key)).toEqual([...servicePillarKeys])
      expect(footer.contactMethods).toEqual([])
      expect(footer.socialAccounts).toEqual([])
      expect(footer.description.trim()).not.toBe('')
      expect(footer.copyright).toContain('{year}')
      for (const item of [...footer.pendingContact, ...footer.pendingSocial]) expect(item).toMatch(/PENDING/)
    }
  })

  it('withholds PENDING placeholders when building for Production', async () => {
    const previous = process.env.APP_ENV
    process.env.APP_ENV = 'production'
    try {
      const footer = await staticSiteContent.getFooter('en')
      expect(footer.pendingContact).toEqual([])
      expect(footer.pendingSocial).toEqual([])
    } finally {
      if (previous === undefined) delete process.env.APP_ENV
      else process.env.APP_ENV = previous
    }
  })
})
