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
