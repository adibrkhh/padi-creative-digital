import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores(['.next/**', 'next-env.d.ts', 'work/**', 'test-results/**', 'playwright-report/**']),
  {
    files: ['src/migrations/*.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^(payload|req)$' }],
    },
  },
  {
    files: ['src/app/(frontend)/**/*.{ts,tsx}', 'src/content/contracts/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['payload', 'payload/*', '@payloadcms/*', '@payload-config', '**/payload.config*', '**/adapters/payload/**'], message: 'Use typed content contracts; Payload stays behind its server adapter.' },
        ],
      }],
    },
  },
])
