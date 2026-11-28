// Images that next/image must not optimize: SVG files, and CMS media served by
// /api/media, which redirects (302) to a short-lived private R2 link that the
// Next.js image optimizer rejects ("internal image response failed ... 302").
export const skipImageOptimization = (src: string) => src.endsWith('.svg') || src.startsWith('/api/')
