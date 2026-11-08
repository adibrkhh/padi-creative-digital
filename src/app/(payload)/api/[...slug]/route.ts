// Do not expose Payload's collection/auth API before the F04 access controls.
// The config/plugin are installed in F01; REST handlers are wired after F04.
function unavailable() {
  return Response.json({ error: 'CMS_NOT_AVAILABLE' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
}

export const GET = unavailable
export const POST = unavailable
export const PATCH = unavailable
export const PUT = unavailable
export const DELETE = unavailable
export const OPTIONS = unavailable
