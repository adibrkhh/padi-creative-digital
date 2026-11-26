'use client'

import { toast } from '@payloadcms/ui'
import { useEffect } from 'react'
import { MAX_UPLOAD_BYTES, fitWithin, formatBytes, planUpload, webpName } from './upload-optimizer'

// M01 (Adi 2026-11-26, "seperti Tokopedia"): large photos are shrunk in the
// browser before upload — long side at most 2560 px, WebP at high quality —
// so they stay sharp, upload fast and fit the hosting limit. Works for the
// file picker and drag-and-drop anywhere in the content panel. Files that are
// still too large (e.g. long videos) are refused with a clear message.

async function shrink(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file)
  try {
    for (const [side, quality] of [[2560, 0.86], [2560, 0.78], [2048, 0.78], [1600, 0.75]] as const) {
      const { width, height } = fitWithin(bitmap.width, bitmap.height, side)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d')?.drawImage(bitmap, 0, 0, width, height)
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
      if (blob && blob.type === 'image/webp' && blob.size <= MAX_UPLOAD_BYTES) {
        return blob.size < file.size ? new File([blob], webpName(file.name), { type: 'image/webp', lastModified: Date.now() }) : file
      }
    }
  } finally {
    bitmap.close()
  }
  throw new Error('too-large')
}

/** Returns the files to upload, or null when the upload must stop. */
async function prepare(files: File[]): Promise<File[] | null> {
  const result: File[] = []
  for (const file of files) {
    const plan = planUpload(file)
    if (plan.action === 'reject') {
      toast.error(plan.reason)
      return null
    }
    if (plan.action === 'keep') {
      result.push(file)
      continue
    }
    try {
      const smaller = await shrink(file)
      if (smaller !== file) toast.success(`Foto diperkecil otomatis: ${formatBytes(file.size)} → ${formatBytes(smaller.size)}, tetap tajam.`)
      result.push(smaller)
    } catch {
      toast.error(`Foto ${file.name} tidak bisa diperkecil otomatis. Simpan ulang sebagai JPG atau PNG yang lebih kecil, lalu coba lagi.`)
      return null
    }
  }
  return result
}

const needsWork = (files: File[]) => files.some((file) => planUpload(file).action !== 'keep')

export function UploadOptimizer() {
  useEffect(() => {
    const passInputs = new WeakSet<HTMLInputElement>()
    const passDrops = new WeakSet<DataTransfer>()

    const onChange = (event: Event) => {
      const input = event.target
      if (!(input instanceof HTMLInputElement) || input.type !== 'file' || !input.files?.length) return
      if (passInputs.has(input)) {
        passInputs.delete(input)
        return
      }
      const files = Array.from(input.files)
      if (!needsWork(files)) return
      event.stopImmediatePropagation()
      void prepare(files).then((ready) => {
        if (!ready) {
          input.value = ''
          return
        }
        const transfer = new DataTransfer()
        for (const file of ready) transfer.items.add(file)
        input.files = transfer.files
        passInputs.add(input)
        input.dispatchEvent(new Event('change', { bubbles: true }))
      })
    }

    const onDrop = (event: DragEvent) => {
      const dropped = event.dataTransfer
      if (!dropped?.files.length || passDrops.has(dropped)) return
      const files = Array.from(dropped.files)
      if (!needsWork(files)) return
      event.preventDefault()
      event.stopImmediatePropagation()
      const target = event.target
      void prepare(files).then((ready) => {
        if (!ready || !target) return
        const transfer = new DataTransfer()
        for (const file of ready) transfer.items.add(file)
        passDrops.add(transfer)
        target.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }))
      })
    }

    document.addEventListener('change', onChange, true)
    document.addEventListener('drop', onDrop, true)
    return () => {
      document.removeEventListener('change', onChange, true)
      document.removeEventListener('drop', onDrop, true)
    }
  }, [])
  return null
}
