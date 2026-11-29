import { describe, expect, it } from 'vitest'
import { isDemoContentAllowed } from '../../src/content/adapters/static/demo'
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

  it('keeps the Indonesian step titles exactly as revised at the request of Adi (2026-11-24)', async () => {
    const section = await staticHomepageContent.getProcessSection('id')
    expect(section.steps.map((step) => step.title)).toEqual([
      'Pengenalan Bisnis',
      'Audit & Strategi',
      'Pengerjaan Proyek',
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

describe('static homepage adapter — Hero (PRD 03)', () => {
  it('uses the approved headline and CTA labels and paths', async () => {
    const [id, en] = await Promise.all([
      staticHomepageContent.getHeroSection('id'),
      staticHomepageContent.getHeroSection('en'),
    ])
    expect(id.heading).toBe('Ide kreatif. Dampak nyata.')
    expect(en.heading).toBe('Creative ideas. Real impact.')
    expect([id.primaryCta, id.secondaryCta]).toEqual([{ label: 'Jelajahi Karya', path: '/work' }, { label: 'Diskusikan Proyek', path: '/contact' }])
    expect([en.primaryCta, en.secondaryCta]).toEqual([{ label: 'Explore Our Work', path: '/work' }, { label: 'Discuss a Project', path: '/contact' }])
  })

  it('provides three labeled DEMO media with alt text outside Production', async () => {
    const hero = await staticHomepageContent.getHeroSection('en')
    expect(hero.media).toHaveLength(3)
    for (const media of hero.media) {
      expect(media.demo).toBe(true)
      expect(media.alt).toMatch(/DEMO/)
      expect(media.src).toMatch(/^\/demo\//)
    }
  })
})

describe('DEMO content gate (AGENTS rule 14)', () => {
  it.each([
    [{}, true],
    [{ VERCEL_ENV: 'preview' }, true],
    [{ APP_ENV: 'staging' }, true],
    [{ VERCEL_ENV: 'production' }, false],
    [{ APP_ENV: 'production' }, false],
  ])('allows DEMO content for %o: %s', (environment, expected) => {
    expect(isDemoContentAllowed(environment)).toBe(expected)
  })

  it('withholds Hero DEMO media when building for Production', async () => {
    const previous = process.env.VERCEL_ENV
    process.env.VERCEL_ENV = 'production'
    try {
      expect((await staticHomepageContent.getHeroSection('id')).media).toEqual([])
    } finally {
      if (previous === undefined) delete process.env.VERCEL_ENV
      else process.env.VERCEL_ENV = previous
    }
  })
})

describe('static homepage adapter — Selected Works (PRD 04)', () => {
  it('provides six fictional DEMO projects with approved pillar categories', async () => {
    const [id, en] = await Promise.all([
      staticHomepageContent.getSelectedWorks('id'),
      staticHomepageContent.getSelectedWorks('en'),
    ])
    const enPillars = (await staticHomepageContent.getExpertiseSection('en')).pillars.map((pillar) => pillar.title)
    for (const works of [id, en]) {
      expect(works.projects).toHaveLength(6)
      for (const project of works.projects) {
        expect(project.demo).toBe(true)
        expect(project.title).toMatch(/^DEMO · /)
        expect(project.poster.alt).toMatch(/DEMO/)
        expect(project.year).toBeUndefined()
      }
    }
    for (const project of en.projects) expect(enPillars).toContain(project.category)
    expect(en.projects.filter((project) => project.video).map((project) => project.slug)).toEqual(['demo-project-01', 'demo-project-04'])
    expect(id.projects.map((project) => project.slug)).toEqual(en.projects.map((project) => project.slug))
  })

  it('withholds DEMO projects when building for Production', async () => {
    const previous = process.env.APP_ENV
    process.env.APP_ENV = 'production'
    try {
      expect((await staticHomepageContent.getSelectedWorks('en')).projects).toEqual([])
    } finally {
      if (previous === undefined) delete process.env.APP_ENV
      else process.env.APP_ENV = previous
    }
  })
})

describe('static homepage adapter — The Studio (PRD 06)', () => {
  it('presents both founders with the PRD roles and never as a trained designer', async () => {
    const [id, en] = await Promise.all([
      staticHomepageContent.getStudioSection('id'),
      staticHomepageContent.getStudioSection('en'),
    ])
    expect(en.people.map((person) => [person.name, person.role])).toEqual([
      ['Adi', 'Founder & Digital Strategist'],
      ['Poetrie', 'Creative Partner'],
    ])
    expect(id.people.map((person) => person.name)).toEqual(['Adi', 'Poetrie'])
    for (const section of [id, en]) {
      const poetrie = section.people.find((person) => person.key === 'poetrie')!
      expect(`${poetrie.role} ${poetrie.description}`).not.toMatch(/design|desain/i)
      expect(section.paragraphs.join(' ')).toMatch(/Poetrie/)
      expect(section.paragraphs.join(' ')).toMatch(/Adi/)
    }
  })

  it('marks missing portraits PENDING in development only and invents no photos or links', async () => {
    const section = await staticHomepageContent.getStudioSection('en')
    expect(section.photoPendingLabel).toBe('Authentic photo — PENDING')
    for (const person of section.people) expect([person.photo, person.linkedin, person.email]).toEqual([undefined, undefined, undefined])
    const previous = process.env.VERCEL_ENV
    process.env.VERCEL_ENV = 'production'
    try {
      expect((await staticHomepageContent.getStudioSection('id')).photoPendingLabel).toBeUndefined()
    } finally {
      if (previous === undefined) delete process.env.VERCEL_ENV
      else process.env.VERCEL_ENV = previous
    }
  })
})

describe('static homepage adapter — Clients & Experience (PRD 07)', () => {
  it('lists labeled DEMO logos across all three attribution categories', async () => {
    const section = await staticHomepageContent.getClientsSection('en')
    expect(section.clients).toHaveLength(8)
    for (const client of section.clients) {
      expect(client.demo).toBe(true)
      expect(client.name).toMatch(/^DEMO /)
    }
    expect(new Set(section.clients.map((client) => client.category))).toEqual(new Set(['studio-client', 'founder-experience', 'creative-collaboration']))
    // The roles are named in the intro (no per-logo label since the marquee).
    expect(section.intro).toMatch(/studio.*founder.*collaborations/i)
  })

  it('supplies no testimonials until real, approved quotes exist', async () => {
    for (const locale of ['id', 'en'] as const) expect((await staticHomepageContent.getClientsSection(locale)).testimonials).toEqual([])
  })

  it('withholds DEMO logos when building for Production', async () => {
    const previous = process.env.VERCEL_ENV
    process.env.VERCEL_ENV = 'production'
    try {
      expect((await staticHomepageContent.getClientsSection('id')).clients).toEqual([])
    } finally {
      if (previous === undefined) delete process.env.VERCEL_ENV
      else process.env.VERCEL_ENV = previous
    }
  })
})

describe('static homepage adapter — Insights preview (PRD 10)', () => {
  it('features four clearly fictional DEMO articles, one per pillar, without dates or authors', async () => {
    for (const locale of ['id', 'en'] as const) {
      const section = await staticHomepageContent.getInsightsPreview(locale)
      expect(section.articles).toHaveLength(4)
      expect(new Set(section.articles.map((article) => article.category)).size).toBe(4)
      for (const article of section.articles) {
        expect(article.demo).toBe(true)
        expect(article.title).toMatch(/^DEMO · /)
        expect(article.cover.alt).toMatch(/DEMO/)
        expect(Object.keys(article)).not.toContain('author')
        expect(Object.keys(article)).not.toContain('date')
      }
    }
  })

  it('withholds DEMO articles when building for Production', async () => {
    const previous = process.env.APP_ENV
    process.env.APP_ENV = 'production'
    try {
      expect((await staticHomepageContent.getInsightsPreview('en')).articles).toEqual([])
    } finally {
      if (previous === undefined) delete process.env.APP_ENV
      else process.env.APP_ENV = previous
    }
  })
})

describe('static homepage adapter — Contact CTA (PRD 11)', () => {
  it('uses the PRD heading and links to the contact page without an unapproved WhatsApp number', async () => {
    const [id, en] = await Promise.all([
      staticHomepageContent.getContactCta('id'),
      staticHomepageContent.getContactCta('en'),
    ])
    expect(id.heading).toBe('Punya ide? Mari wujudkan bersama.')
    expect(en.heading).toBe("Have an idea? Let's make it real.")
    for (const cta of [id, en]) {
      expect(cta.primaryCta.path).toBe('/contact')
      expect(cta.whatsapp).toBeUndefined()
      expect(cta.pendingNote).toMatch(/PENDING/)
    }
  })

  it('withholds the PENDING note when building for Production', async () => {
    const previous = process.env.VERCEL_ENV
    process.env.VERCEL_ENV = 'production'
    try {
      expect((await staticHomepageContent.getContactCta('id')).pendingNote).toBeUndefined()
    } finally {
      if (previous === undefined) delete process.env.VERCEL_ENV
      else process.env.VERCEL_ENV = previous
    }
  })
})
