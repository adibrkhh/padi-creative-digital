import { describe, expect, it } from 'vitest'
import { staticHomepageContent } from '../../src/content/adapters/static/homepage'
import { processStepKeys } from '../../src/content/contracts/homepage'

describe('static homepage adapter — How We Work (PRD 08)', () => {
  it.each(['id', 'en'] as const)('returns exactly the five approved steps in order for %s', async (locale) => {
    const section = await staticHomepageContent.getProcessSection(locale)
    expect(section.steps.map((step) => step.key)).toEqual([...processStepKeys])
    expect(section.heading.trim()).not.toBe('')
    for (const step of section.steps) {
      expect(step.title.trim()).not.toBe('')
      expect(step.description.trim()).not.toBe('')
    }
  })

  it('keeps the English step titles exactly as approved in PRD 08', async () => {
    const section = await staticHomepageContent.getProcessSection('en')
    expect(section.steps.map((step) => step.title)).toEqual([
      'Discover',
      'Audit & Strategy',
      'Create & Execute',
      'Review & Refine',
      'Deliver & Grow',
    ])
  })

  it('keeps the Indonesian step titles exactly as approved by Adi (2026-11-24)', async () => {
    const section = await staticHomepageContent.getProcessSection('id')
    expect(section.steps.map((step) => step.title)).toEqual([
      'Eksplorasi',
      'Audit & Strategi',
      'Kreasi & Eksekusi',
      'Evaluasi & Penyempurnaan',
      'Serah Terima & Pengembangan',
    ])
  })

  it('provides a distinct Indonesian translation for every step', async () => {
    const [id, en] = await Promise.all([
      staticHomepageContent.getProcessSection('id'),
      staticHomepageContent.getProcessSection('en'),
    ])
    id.steps.forEach((step, index) => expect(step.description).not.toBe(en.steps[index].description))
  })
})
