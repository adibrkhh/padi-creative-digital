import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

function runGuard(url: string, appEnvironment = 'development') {
  return spawnSync(process.execPath, ['scripts/test-postgres-integration.mjs'], {
    encoding: 'utf8',
    env: { ...process.env, APP_ENV: appEnvironment, F02_TEST_ADMIN_URL: url },
  })
}

describe('PostgreSQL integration target guard', () => {
  it('rejects every non-loopback database host before connecting', () => {
    const result = runGuard('postgresql://remote.invalid/f02_integration')
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('PostgreSQL host must be loopback')
  })

  it('rejects a database without the disposable F02 prefix', () => {
    const result = runGuard('postgresql://127.0.0.1/production')
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('database name must use the f02_ test prefix')
  })

  it.each(['staging', 'production'])('rejects APP_ENV=%s before connecting', (environment) => {
    const result = runGuard('postgresql://127.0.0.1/f02_integration', environment)
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('refused outside Development')
  })
})
