// M01 upload optimizer, pure part (unit-tested): which files need work and
// how large the result may be. The browser part is in upload-optimizer-client.

/** One upload request must stay under the hosting limit (Vercel ≈ 4.5 MB). */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024
/** Larger originals are refused before any work (very large camera files). */
export const MAX_ORIGINAL_IMAGE_BYTES = 25 * 1024 * 1024
/** Photos above this size are shrunk in the browser before upload. */
export const COMPRESS_FROM_BYTES = 1024 * 1024
export const MAX_IMAGE_SIDE = 2560

const compressible = /^image\/(jpeg|png|webp)$/

export type UploadPlan = { action: 'keep' } | { action: 'compress' } | { action: 'reject'; reason: string }

export function planUpload(file: { type: string; size: number }): UploadPlan {
  if (compressible.test(file.type)) {
    if (file.size > MAX_ORIGINAL_IMAGE_BYTES) return { action: 'reject', reason: `Foto terlalu besar (${formatBytes(file.size)}). Maksimal ${formatBytes(MAX_ORIGINAL_IMAGE_BYTES)}.` }
    return file.size > COMPRESS_FROM_BYTES ? { action: 'compress' } : { action: 'keep' }
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    const kind = file.type.startsWith('video/') ? 'Video' : 'File'
    return { action: 'reject', reason: `${kind} terlalu besar (${formatBytes(file.size)}). Maksimal ${formatBytes(MAX_UPLOAD_BYTES)} per file. Untuk video, ekspor ulang ke MP4 1080p yang lebih pendek atau lebih ringan.` }
  }
  return { action: 'keep' }
}

/** Target size that keeps the long side at most MAX_IMAGE_SIDE. */
export function fitWithin(width: number, height: number, max = MAX_IMAGE_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

export function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export const webpName = (name: string) => `${name.replace(/\.[^./]+$/, '') || 'gambar'}.webp`
