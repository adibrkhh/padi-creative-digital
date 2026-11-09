import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { prepareMigrationCommand } from './migration-guard.mjs'

const [command, ...args] = process.argv.slice(2)

try {
  const prepared = prepareMigrationCommand(command, args, process.env)
  const payloadBin = fileURLToPath(new URL('../node_modules/payload/bin.js', import.meta.url))
  console.log(`Payload migration authorized for ${prepared.target}: ${command}.`)
  const result = spawnSync(process.execPath, [payloadBin, ...prepared.payloadArguments], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    env: prepared.environment,
    stdio: 'inherit',
  })
  if (result.error) throw result.error
  process.exit(result.status ?? 1)
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Migration refused.')
  process.exit(1)
}
