'use server'

import type { ServerFunctionClientArgs } from 'payload'

// Payload admin server functions (C01). The config is imported lazily so builds
// without CMS variables never evaluate it.
export async function payloadServerFunction(args: ServerFunctionClientArgs) {
  const [{ handleServerFunctions }, { default: config }, { importMap }] = await Promise.all([
    import('@payloadcms/next/layouts'),
    import('@payload-config'),
    import('./studio/konten/importMap'),
  ])
  return handleServerFunctions({ ...args, config, importMap })
}
