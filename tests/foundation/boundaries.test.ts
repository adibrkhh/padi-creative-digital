import { ESLint } from 'eslint'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const eslint = new ESLint()

describe('public content boundary', () => {
  it.each(['payload', '@payloadcms/db-postgres', '@payload-config', '@/content/adapters/payload/index'])('rejects direct import of %s in public UI', async (module) => {
    const [result] = await eslint.lintText(`import '${module}'\n`, { filePath: 'src/app/(frontend)/boundary-probe.ts' })
    expect(result.messages.some((message) => message.ruleId === 'no-restricted-imports')).toBe(true)
  })

  it('allows CMS-independent typed contracts in public UI', async () => {
    const [result] = await eslint.lintText("export type { ContentLocale } from '@/content/contracts/content-service'\n", { filePath: 'src/app/(frontend)/boundary-probe.ts' })
    expect(result.errorCount).toBe(0)
  })
})

it('active F01 route graphs do not reach CMS configuration or database packages', () => {
  const visited = new Set<string>()
  const violations: string[] = []
  function visit(file: string) {
    if (visited.has(file)) return
    visited.add(file)
    // C01: the Payload homepage adapter is the one allowed bridge from public
    // pages to the CMS. It is selected only when the switch is on and loads
    // Payload lazily (checked in the content panel guard test).
    // P03: the Insights adapter is the same kind of bridge for the article pages.
    // C04: the draft-preview check (session re-checked, Payload loaded lazily).
    if (['homepage', 'site', 'insights', 'work', 'pricing', 'preview'].some((name) => file === path.resolve(`src/content/adapters/payload/${name}.ts`))) return
    // P04: the contact form's server action is the bridge to the CRM tables.
    // It loads the studio runtime lazily, only when the switch is on (checked
    // in the CRM intake guard test below).
    if (file === path.resolve('src/server/crm/contact-action.ts')) return
    for (const entry of ts.preProcessFile(readFileSync(file, 'utf8'), true, true).importedFiles) {
      const specifier = entry.fileName
      if (specifier === '@payload-config' || /^(payload|pg|pg-pool)(\/|$)/.test(specifier) || specifier.startsWith('@payloadcms/')) {
        violations.push(`${file} -> ${specifier}`)
        continue
      }
      const base = specifier.startsWith('@/') ? path.resolve('src', specifier.slice(2))
        : specifier.startsWith('.') ? path.resolve(path.dirname(file), specifier) : undefined
      if (!base) continue
      const resolved = [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')]
        .find((candidate) => /\.(ts|tsx)$/.test(candidate) && existsSync(candidate))
      if (resolved) {
        if (resolved === path.resolve('src/payload.config.ts')) violations.push(`${file} -> ${resolved}`)
        else visit(resolved)
      }
    }
  }
  for (const entry of readdirSync('src/app', { recursive: true })) {
    // The (studio) group is the A01 CMS workspace: it may reach Payload, but only
    // behind the activation switch (see the studio guard test below).
    if (typeof entry === 'string' && entry.startsWith('(studio)')) continue
    // The (payload) group is the C01 content panel, behind the same switch
    // (see the content panel guard test below).
    if (typeof entry === 'string' && entry.startsWith('(payload)')) continue
    // P07: the Karya live preview beside the content panel, behind the same
    // switch and content.read (see tests/foundation/work-live-preview.test.ts).
    if (typeof entry === 'string' && entry.startsWith('(live-preview)')) continue
    if (typeof entry === 'string' && /(^|\/)(page|layout|route)\.tsx?$/.test(entry)) visit(path.resolve('src/app', entry))
  }
  expect(visited.size).toBeGreaterThan(0)
  expect(violations).toEqual([])
})

describe('A01 studio workspace guard', () => {
  const studioFiles = (readdirSync('src/app/(studio)', { recursive: true }) as string[])
    .filter((entry) => /(^|\/)(page|actions)\.tsx?$/.test(entry))
    .map((entry) => path.join('src/app/(studio)', entry))

  it('every studio page and server action checks the activation switch first', () => {
    expect(studioFiles.length).toBeGreaterThanOrEqual(4)
    for (const file of studioFiles) {
      const source = readFileSync(file, 'utf8')
      const functions = [...source.matchAll(/export (?:default )?async function (\w+)/g)].map((match) => match[1])
      expect(functions.length, file).toBeGreaterThan(0)
      const guarded = source.match(/requireCmsEnabled\(\)/g)?.length ?? 0
      const viaAdminister = source.match(/await administer\(/g)?.length ?? 0
      expect(guarded + viaAdminister, file).toBeGreaterThanOrEqual(functions.length)
    }
  })

  it('imports the Payload config only lazily, so builds without CMS credentials stay safe', () => {
    const runtime = readFileSync('src/server/studio/runtime.ts', 'utf8')
    expect(runtime).toMatch(/import\('@payload-config'\)/)
    expect(runtime).not.toMatch(/^import .*@payload-config/m)
    for (const file of studioFiles) expect(readFileSync(file, 'utf8')).not.toMatch(/@payload-config|payload\.config/)
  })
})

describe('C01 content panel guard', () => {
  const panelFiles = ['layout.tsx', 'server-function.ts', 'studio/konten/[[...segments]]/page.tsx', 'api/[...slug]/route.ts']
    .map((file) => path.join('src/app/(payload)', file))

  it('opens the panel and API only behind the activation switch and loads Payload lazily', () => {
    for (const file of panelFiles) {
      const source = readFileSync(file, 'utf8')
      expect(source, file).not.toMatch(/^import (?!type ).*(@payload-config|from 'payload'|@payloadcms\/next\/(layouts|views|routes))/m)
      if (!file.endsWith('server-function.ts')) expect(source, file).toMatch(/isCmsEnabled\(\)/)
    }
  })

  it('selects the CMS homepage adapter only when the switch is on, and the adapter imports Payload lazily', () => {
    expect(readFileSync('src/content/homepage.ts', 'utf8')).toMatch(/isCmsEnabled\(\)\s*\?\s*createPayloadHomepageContent/)
    expect(readFileSync('src/content/site.ts', 'utf8')).toMatch(/isCmsEnabled\(\)\s*\?\s*createPayloadSiteContent/)
    expect(readFileSync('src/content/insights.ts', 'utf8')).toMatch(/isCmsEnabled\(\)\s*\?\s*createPayloadInsightsContent/)
    expect(readFileSync('src/content/work.ts', 'utf8')).toMatch(/isCmsEnabled\(\)\s*\?\s*createPayloadWorkContent/)
    expect(readFileSync('src/content/pricing.ts', 'utf8')).toMatch(/isCmsEnabled\(\)\s*\?\s*createPayloadPricingContent/)
    for (const file of ['src/content/adapters/payload/homepage.ts', 'src/content/adapters/payload/site.ts', 'src/content/adapters/payload/insights.ts', 'src/content/adapters/payload/work.ts', 'src/content/adapters/payload/pricing.ts']) {
      const adapter = readFileSync(file, 'utf8')
      expect(adapter, file).toMatch(/import\('@payload-config'\)/)
      expect(adapter, file).not.toMatch(/^import (?!type ).*(@payload-config|from 'payload')/m)
    }
  })

  it('keeps the generated import map in sync with the panel components (run `payload generate:importmap`)', () => {
    const importMap = readFileSync('src/app/(payload)/studio/konten/importMap.ts', 'utf8')
    const config = readFileSync('src/payload.config.ts', 'utf8')
    const referenced = [...config.matchAll(/'(@\/components\/content-panel\/[^']+#[A-Za-z]+)'/g)].map((match) => match[1])
    expect(referenced.length).toBeGreaterThanOrEqual(4)
    // CollectionCards fills the dashboard; without it the panel home is blank.
    for (const key of [...referenced, '@payloadcms/next/rsc#CollectionCards']) expect(importMap, key).toContain(`"${key}"`)
  })

  it('blocks Payload account endpoints so accounts change only in the studio', () => {
    expect(readFileSync('src/app/(payload)/api/[...slug]/route.ts', 'utf8')).toMatch(/login\|forgot-password\|reset-password\|first-register\|unlock/)
  })
})

describe('P04 CRM intake guard', () => {
  it('saves leads only when the CMS switch is on and loads Payload lazily', () => {
    const source = readFileSync('src/server/crm/contact-action.ts', 'utf8')
    expect(source).toMatch(/^'use server'/)
    expect(source).not.toMatch(/^import (?!type ).*(@payload-config|from 'payload'|server\/studio\/runtime)/m)
    const guard = source.indexOf('if (!isCmsEnabled())')
    expect(guard).toBeGreaterThan(-1)
    expect(source.indexOf("import('@/server/studio/runtime')")).toBeGreaterThan(guard)
  })
})
