import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { buildConfig } from 'payload'
import { getCmsEnvironment } from './lib/env/server'

const directory = path.dirname(fileURLToPath(import.meta.url))
const env = getCmsEnvironment()

export default buildConfig({
  admin: {
    disable: true, // F04 must establish auth/RBAC before enabling the CMS workspace.
    importMap: { baseDir: directory },
  },
  collections: [], // No editorial models, accounts, CRM, or migrations in F01.
  globals: [],
  secret: env.PAYLOAD_SECRET,
  serverURL: env.APP_URL,
  graphQL: { disable: true },
  telemetry: false,
  db: postgresAdapter({
    pool: { connectionString: env.DATABASE_URL },
    push: false,
    disableCreateDatabase: true,
  }),
  typescript: { autoGenerate: false, outputFile: path.resolve(directory, 'payload-types.ts') },
})
