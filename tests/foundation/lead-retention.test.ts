import { describe, expect, it } from 'vitest'
import { countByStatus, retentionCutoff, retentionPlan } from '../../scripts/lead-retention-lib.mjs'

const base = { target: 'development', appEnv: 'development', mode: 'dry-run' }

describe('lead retention rules (Q03)', () => {
  it('is off while no period is set', () => {
    expect(retentionPlan({ ...base, days: undefined })).toEqual({ off: true })
    expect(retentionPlan({ ...base, days: '  ' })).toEqual({ off: true })
    expect(retentionPlan({ ...base, mode: 'apply', days: '' })).toEqual({ off: true })
  })

  it('only counts unless asked to apply', () => {
    expect(retentionPlan({ ...base, days: '365' })).toEqual({ days: 365, apply: false })
    expect(retentionPlan({ ...base, mode: 'apply', days: '365' })).toEqual({ days: 365, apply: true })
  })

  it('refuses unclear periods and mismatched environments', () => {
    expect(retentionPlan({ ...base, days: '12' }).refusal).toMatch(/between 30 and 3650/)
    expect(retentionPlan({ ...base, days: '1 year' }).refusal).toMatch(/whole number/)
    expect(retentionPlan({ ...base, days: '365', appEnv: 'staging' }).refusal).toMatch(/match APP_ENV/)
    expect(retentionPlan({ ...base, days: '365', target: 'prod' }).refusal).toMatch(/target must be/)
    expect(retentionPlan({ ...base, days: '365', mode: 'delete' }).refusal).toMatch(/mode/)
  })

  it('deletes on production only with the typed confirmation', () => {
    const production = { days: '365', target: 'production', appEnv: 'production' }
    expect(retentionPlan({ ...production, mode: 'dry-run' })).toEqual({ days: 365, apply: false })
    expect(retentionPlan({ ...production, mode: 'apply' }).refusal).toMatch(/confirmation/)
    expect(retentionPlan({ ...production, mode: 'apply', confirm: 'production' })).toEqual({ days: 365, apply: true })
    expect(retentionPlan({ ...production, mode: 'dry-run', vercelEnv: 'preview' }).refusal).toMatch(/Preview/)
  })

  it('computes the cut-off and per-stage counts without personal data', () => {
    expect(retentionCutoff(new Date('2026-11-28T00:00:00Z'), 30).toISOString()).toBe('2026-10-29T00:00:00.000Z')
    expect(countByStatus([{ status: 'lost' }, { status: 'lost' }, { status: 'won' }])).toEqual({ lost: 2, won: 1 })
  })
})
