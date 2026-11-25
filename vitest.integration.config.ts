import path from 'node:path'
import { defineConfig } from 'vitest/config'

// Database-backed tests; run only through `npm run test:integration:payload`
// against a disposable loopback PostgreSQL (CI postgres-integration job).
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      'server-only': path.resolve(__dirname, 'tests/integration/server-only-stub.ts'),
    },
  },
  test: { environment: 'node', include: ['tests/integration/**/*.test.ts'], testTimeout: 60_000, hookTimeout: 120_000, fileParallelism: false },
})
