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
    if (typeof entry === 'string' && /(^|\/)(page|layout|route)\.tsx?$/.test(entry)) visit(path.resolve('src/app', entry))
  }
  expect(visited.size).toBeGreaterThan(0)
  expect(violations).toEqual([])
})
