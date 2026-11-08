import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'

it.each(["import 'pg'", "import { createRequire } from 'node:module'; createRequire(import.meta.url)('pg')"])(
  'PostgreSQL tripwire rejects ESM/CJS driver loading: %s', (source) => {
    const env = { ...process.env }
    for (const name of ['APP_ENV', 'APP_URL', 'DATABASE_URL', 'PAYLOAD_SECRET']) delete env[name]
    const result = spawnSync(process.execPath, ['--import', fileURLToPath(new URL('../../scripts/f01-no-postgres.mjs', import.meta.url)), '--input-type=module', '--eval', source], { env, encoding: 'utf8' })
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('F01_POSTGRES_DRIVER_FORBIDDEN')
  },
)
