import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const cmsVariables = [
  'APP_ENV',
  'APP_URL',
  'DATABASE_URL',
  'DATABASE_MIGRATION_URL',
  'PAYLOAD_SECRET',
  'R2_ENVIRONMENT',
  'R2_BUCKET',
  'R2_ENDPOINT',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
]
for (const file of ['.env', '.env.local', '.env.production', '.env.production.local']) {
  const location = path.join(root, file)
  if (existsSync(location) && /^\s*(?:export\s+)?(?:APP_ENV|APP_URL|DATABASE_URL|DATABASE_MIGRATION_URL|PAYLOAD_SECRET|R2_ENVIRONMENT|R2_BUCKET|R2_ENDPOINT|R2_ACCESS_KEY_ID|R2_SECRET_ACCESS_KEY)\s*=/m.test(readFileSync(location, 'utf8'))) {
    throw new Error(`Production test requires CMS/database/storage variables absent from ${file}; file was not modified.`)
  }
}
const env = { ...process.env }
for (const name of cmsVariables) delete env[name]
// Do not let an external test URL substitute a different server's results.
delete env.PLAYWRIGHT_BASE_URL
env.PLAYWRIGHT_PRODUCTION = '1'
env.NEXT_TELEMETRY_DISABLED = '1'
env.PAYLOAD_TELEMETRY_DISABLED = '1'
env.NODE_OPTIONS = `${env.NODE_OPTIONS ?? ''} --import=${new URL('./f01-no-postgres.mjs', import.meta.url).href}`.trim()

console.log('F02: ten CMS/database/storage variables unset; PostgreSQL driver tripwire enabled.')
for (const script of ['build', 'test:browser']) {
  const result = spawnSync(process.execPath, [process.env.npm_execpath, 'run', script], { cwd: root, env, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
