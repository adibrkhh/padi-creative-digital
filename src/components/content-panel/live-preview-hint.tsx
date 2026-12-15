'use client'

import { useDocumentInfo, useEditDepth, useLivePreviewContext } from '@payloadcms/ui'
import { useEffect } from 'react'

// P07: Payload offers the live preview once an entry exists. The create form
// says how to open it, and right after the first "Simpan Draf" the preview
// opens by itself (Payload keeps the create form's closed state otherwise).
const key = 'padi-live-preview-after-create'

export function LivePreviewHint() {
  const { id, collectionSlug, savedDocumentData, initialData } = useDocumentInfo()
  const createdAt = (savedDocumentData?.createdAt ?? initialData?.createdAt) as string | undefined
  const depth = useEditDepth()
  const { isLivePreviewEnabled, isLivePreviewing, setIsLivePreviewing } = useLivePreviewContext()

  useEffect(() => {
    if (depth > 1 || !collectionSlug) return
    try {
      if (!id) {
        window.sessionStorage.setItem(key, collectionSlug)
        return
      }
      if (!isLivePreviewEnabled || window.sessionStorage.getItem(key) !== collectionSlug) return
      window.sessionStorage.removeItem(key)
      // Only the entry just created from that form (not one opened later).
      if (!createdAt || Date.now() - Date.parse(createdAt) > 60_000) return
    } catch {
      return
    }
    if (!isLivePreviewing) setIsLivePreviewing(true)
  }, [id, collectionSlug, createdAt, depth, isLivePreviewEnabled, isLivePreviewing, setIsLivePreviewing])

  if (id || depth > 1) return null
  return (
    <div className="padi-translate padi-live-preview-hint">
      <p className="padi-translate-hint">
        <strong>Pratinjau langsung:</strong> isi Judul, lalu tekan <em>Simpan Draf</em>. Tampilan kartu dan halaman karya akan muncul di samping form dan berubah saat Anda mengetik (belum tampil di situs sebelum dipublikasikan).
      </p>
    </div>
  )
}
