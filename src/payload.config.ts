import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { buildConfig } from 'payload'
import { Media } from './collections/Media'
import { Users } from './collections/Users'
import { getPayloadEnvironment, isAccessMaintenanceMode, isOfficialMigrationMode } from './lib/env/payload'
import { getObjectStorageEnvironment } from './lib/env/storage'
import { createR2StoragePlugin } from './storage/r2'

const directory = path.dirname(fileURLToPath(import.meta.url))
const env = getPayloadEnvironment()
const migrationMode = isOfficialMigrationMode()
const plugins = migrationMode || isAccessMaintenanceMode()
  ? []
  : [createR2StoragePlugin(getObjectStorageEnvironment())]

export default buildConfig({
  admin: {
    disable: true, // F04 must establish auth/RBAC before enabling the CMS workspace.
    importMap: { baseDir: directory },
    user: Users.slug,
  },
  collections: [Users, Media],
  globals: [],
  plugins,
  secret: env.PAYLOAD_SECRET,
  serverURL: env.APP_URL,
  graphQL: { disable: true },
  telemetry: false,
  db: postgresAdapter({
    migrationDir: path.resolve(directory, 'migrations'),
    pool: { connectionString: env.DATABASE_URL },
    push: false,
    disableCreateDatabase: true,
  }),
  typescript: { autoGenerate: false, outputFile: path.resolve(directory, 'payload-types.ts') },
})
