const allowedCommands = new Set(['migrate:create', 'migrate:status', 'migrate', 'migrate:down'])
const allowedEnvironments = new Set(['development', 'staging', 'production'])

function fail(reason) {
  throw new Error(`Migration refused: ${reason}. No credential values were logged.`)
}

function parsePostgresUrl(value, label, appEnvironment) {
  let url
  try {
    url = new URL(value)
  } catch {
    fail(`${label} is not a valid URL`)
  }

  if (!['postgres:', 'postgresql:'].includes(url.protocol)
    || !url.hostname
    || !url.username
    || !url.password
    || !url.pathname.slice(1)
    || url.pathname.slice(1).includes('/')
    || url.hash) {
    fail(`${label} is not a complete PostgreSQL connection URL`)
  }

  const sslMode = url.searchParams.get('sslmode')
  if (appEnvironment !== 'development' && !['require', 'verify-ca', 'verify-full'].includes(sslMode)) {
    fail(`${label} must require TLS outside development`)
  }

  return url
}

function normalizeNeonHost(hostname) {
  const [first, ...rest] = hostname.split('.')
  return [first.replace(/-pooler$/, ''), ...rest].join('.')
}

function parseOptions(args) {
  const passthrough = []
  let target
  let allowRollback = false
  let confirmProduction = false

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index]
    if (argument === '--target') {
      target = args[index + 1]
      index += 1
    } else if (argument.startsWith('--target=')) {
      target = argument.slice('--target='.length)
    } else if (argument === '--allow-rollback') {
      allowRollback = true
    } else if (argument === '--confirm-production') {
      confirmProduction = true
    } else {
      passthrough.push(argument)
    }
  }

  return { target, allowRollback, confirmProduction, passthrough }
}

export function prepareMigrationCommand(command, args, inputEnvironment) {
  if (!allowedCommands.has(command)) fail('unsupported command')

  const appEnvironment = inputEnvironment.APP_ENV
  if (!allowedEnvironments.has(appEnvironment)) fail('APP_ENV is missing or invalid')

  const { target, allowRollback, confirmProduction, passthrough } = parseOptions(args)
  if (!allowedEnvironments.has(target) || target !== appEnvironment) {
    fail('--target must explicitly match APP_ENV')
  }
  if (command === 'migrate:create' && appEnvironment !== 'development') {
    fail('migration creation is allowed only in development')
  }
  if (command === 'migrate:down' && !allowRollback) {
    fail('rollback requires --allow-rollback')
  }
  if (appEnvironment === 'production' && command !== 'migrate:status' && !confirmProduction) {
    fail('production changes require --confirm-production')
  }

  const runtimeValue = inputEnvironment.DATABASE_URL
  const migrationValue = inputEnvironment.DATABASE_MIGRATION_URL
  if (!runtimeValue || !migrationValue) fail('both database URL variables are required')
  if (runtimeValue === migrationValue) fail('runtime and migration URLs must be separate credentials')

  const runtimeUrl = parsePostgresUrl(runtimeValue, 'DATABASE_URL', appEnvironment)
  const migrationUrl = parsePostgresUrl(migrationValue, 'DATABASE_MIGRATION_URL', appEnvironment)
  if (runtimeUrl.pathname !== migrationUrl.pathname) {
    fail('runtime and migration URLs must select the same database')
  }
  if (normalizeNeonHost(runtimeUrl.hostname) !== normalizeNeonHost(migrationUrl.hostname)) {
    fail('runtime and migration URLs must select compatible database hosts')
  }

  const environment = { ...inputEnvironment, DATABASE_URL: migrationValue, F02_MIGRATION_MODE: '1' }
  delete environment.DATABASE_MIGRATION_URL

  return {
    environment,
    payloadArguments: [command, ...passthrough],
    target,
  }
}
