import { registerHooks } from 'node:module'

// Test-only tripwire, not a mock database. Fail before loading either PG driver.
for (const name of ['APP_ENV', 'APP_URL', 'DATABASE_URL', 'DATABASE_MIGRATION_URL', 'PAYLOAD_SECRET']) {
  if (process.env[name] !== undefined) throw new Error(`F01_TEST_REQUIRES_UNSET_${name}`)
}

const isPostgres = (value) => /^(pg|pg-pool)(\/|$)/.test(value) || /[/\\]node_modules[/\\](pg|pg-pool)[/\\]/.test(value)

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (isPostgres(specifier)) throw new Error('F01_POSTGRES_DRIVER_FORBIDDEN')
    const resolved = nextResolve(specifier, context)
    if (isPostgres(resolved.url)) throw new Error('F01_POSTGRES_DRIVER_FORBIDDEN')
    return resolved
  },
})
