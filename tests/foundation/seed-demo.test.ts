import { describe, expect, it } from 'vitest'
// @ts-expect-error -- plain ESM script without type declarations
import { demoEmail, demoKeyPrefix, demoLeads, demoWhatsapp, seedRefusal, stagePath } from '../../scripts/seed-demo-lib.mjs'

type DemoLead = { key: string; name: string; organization: string | null; message: string | null; status: string; source: string; locale: string }

describe('Demo CRM seed (Q01, PRD 12)', () => {
  it('has ten clearly labelled, fictional leads that cannot reach anyone', () => {
    const leads = demoLeads as DemoLead[]
    expect(leads).toHaveLength(10)
    for (const [index, lead] of leads.entries()) {
      expect(lead.name.startsWith('DEMO · ')).toBe(true)
      if (lead.organization) expect(lead.organization.startsWith('DEMO · ')).toBe(true)
      if (lead.message) expect(lead.message.startsWith('DEMO · ')).toBe(true)
      expect(lead.key.startsWith(demoKeyPrefix)).toBe(true)
      expect(demoWhatsapp(index + 1)).toMatch(/^\+999\d{10}$/)
      expect(demoEmail(index + 1)).toMatch(/@example\.invalid$/)
    }
    expect(new Set(leads.map((lead) => lead.key)).size).toBe(10)
    // Every stage, both sources and both languages are represented.
    expect(new Set(leads.map((lead) => lead.status))).toEqual(new Set(['new', 'contacted', 'in_discussion', 'proposal_sent', 'won', 'lost']))
    expect(new Set(leads.map((lead) => lead.source))).toEqual(new Set(['contact', 'pricing']))
    expect(new Set(leads.map((lead) => lead.locale))).toEqual(new Set(['id', 'en']))
  })

  it('builds a believable stage history', () => {
    expect(stagePath('new')).toEqual([])
    expect(stagePath('in_discussion')).toEqual(['contacted', 'in_discussion'])
    expect(stagePath('won')).toEqual(['contacted', 'in_discussion', 'proposal_sent', 'won'])
  })

  it('runs only on development or staging, for the matching APP_ENV, never on Production', () => {
    expect(seedRefusal({ action: 'seed', target: 'development', appEnv: 'development' })).toBeNull()
    expect(seedRefusal({ action: 'remove', target: 'staging', appEnv: 'staging', vercelEnv: 'preview' })).toBeNull()
    expect(seedRefusal({ action: 'seed', target: 'production', appEnv: 'production' })).toMatch(/only on development or staging/)
    expect(seedRefusal({ action: 'seed', target: 'development', appEnv: 'staging' })).toMatch(/match APP_ENV/)
    expect(seedRefusal({ action: 'seed', target: 'development', appEnv: 'development', vercelEnv: 'production' })).toMatch(/Production/)
    expect(seedRefusal({ action: 'drop', target: 'development', appEnv: 'development' })).toMatch(/action/)
  })
})
