import { describe, expect, it } from 'vitest'
import { staticHomepageContent } from '../../src/content/adapters/static/homepage'
import { processStepKeys, servicePillarKeys } from '../../src/content/contracts/homepage'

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

describe('static homepage adapter — Our Expertise (PRD 05)', () => {
  const approved = {
    'Digital Marketing & Growth': ['Meta Ads Management', 'Google Ads Management', 'Digital Marketing Strategy', 'Campaign Audit & Optimization', 'Performance Analytics & Reporting'],
    'Creative & Branding': ['Graphic Design', 'Brand Identity & Visual Direction', 'Social Media Design', 'Marketing & Campaign Creative', 'Presentation & Company Profile Design'],
    'Website & Development': ['Company Profile Website', 'Landing Page Development', 'WordPress Development', 'Website Redesign & Optimization', 'Custom Website & Web Application'],
    'Content & Social Media': ['Social Media Management', 'Content Strategy & Planning', 'Content Calendar', 'Short-form Video Editing', 'Content Production & Copywriting'],
  }

  it('has exactly the four approved pillars and twenty services in English', async () => {
    const section = await staticHomepageContent.getExpertiseSection('en')
    expect(section.pillars.map((pillar) => pillar.key)).toEqual([...servicePillarKeys])
    expect(Object.fromEntries(section.pillars.map((pillar) => [pillar.title, pillar.services.map((service) => service.title)]))).toEqual(approved)
  })

  it('mirrors the same pillar and service keys in Indonesian with translated titles', async () => {
    const [id, en] = await Promise.all([
      staticHomepageContent.getExpertiseSection('id'),
      staticHomepageContent.getExpertiseSection('en'),
    ])
    expect(id.pillars.map((pillar) => pillar.services.map((service) => service.key)))
      .toEqual(en.pillars.map((pillar) => pillar.services.map((service) => service.key)))
    expect(id.pillars.flatMap((pillar) => pillar.services)).toHaveLength(20)
    id.pillars.forEach((pillar, index) => expect(pillar.title).not.toBe(en.pillars[index].title))
  })

  it('gives every pillar a one-sentence summary in both locales', async () => {
    for (const locale of ['id', 'en'] as const) {
      const section = await staticHomepageContent.getExpertiseSection(locale)
      for (const pillar of section.pillars) expect(pillar.summary).toMatch(/^\S.{20,140}\.$/)
    }
  })

  it('uses unique service keys', async () => {
    const section = await staticHomepageContent.getExpertiseSection('en')
    const keys = section.pillars.flatMap((pillar) => pillar.services.map((service) => service.key))
    expect(new Set(keys).size).toBe(keys.length)
  })
})
