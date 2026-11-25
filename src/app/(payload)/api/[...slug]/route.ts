import { isCmsEnabled } from '@/lib/env/cms-switch'

// Payload REST API (C01). Closed (503) unless the studio switch is on. Account
// endpoints are blocked: signing in, password recovery and account changes
// happen only in the studio, which applies the F04/A02 rules and audit.
const blockedAccountEndpoints = /^users\/(login|forgot-password|reset-password|first-register|unlock|verify|init)(\/|$)/

function unavailable() {
  return Response.json({ error: 'CMS_NOT_AVAILABLE' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
}

function blocked() {
  return Response.json({ error: 'USE_STUDIO' }, { status: 404, headers: { 'Cache-Control': 'no-store' } })
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'OPTIONS'
type Context = { params: Promise<{ slug: string[] }> }

function handler(method: Method) {
  return async (request: Request, context: Context) => {
    if (!isCmsEnabled()) return unavailable()
    const slug = (await context.params).slug.join('/')
    if (blockedAccountEndpoints.test(slug)) return blocked()
    const [routes, { default: config }] = await Promise.all([import('@payloadcms/next/routes'), import('@payload-config')])
    const handlers = {
      GET: routes.REST_GET,
      POST: routes.REST_POST,
      PATCH: routes.REST_PATCH,
      DELETE: routes.REST_DELETE,
      OPTIONS: routes.REST_OPTIONS,
    }
    return handlers[method](config)(request as never, context as never)
  }
}

export const GET = handler('GET')
export const POST = handler('POST')
export const PATCH = handler('PATCH')
export const DELETE = handler('DELETE')
export const OPTIONS = handler('OPTIONS')
// Payload has no PUT routes: closed like every method while the CMS is off.
export async function PUT() {
  if (!isCmsEnabled()) return unavailable()
  return Response.json({ error: 'METHOD_NOT_ALLOWED' }, { status: 405, headers: { 'Cache-Control': 'no-store' } })
}
