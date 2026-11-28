'use client'

import { useConfig, useDocumentInfo, useEditDepth } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

// After a new entry is created, go back to its list (Adi, 2026-11-28: a new
// article category stayed open and the list had to be found again).
// - Entries made in one step (categories, media): after the first save.
// - Entries with drafts (articles, projects, packages, clients,
//   testimonials): only once published; "Simpan Draf" keeps the work open.
// - Never inside a drawer (e.g. "+ new category" from an article): the page
//   being edited must stay. Saving an existing entry keeps it open.
// Invisible: a UI field that only watches the create form.
const key = (collection: string) => `padi-return-after-create:${collection}`

export function ReturnAfterCreate({ onlyWhenPublished = false }: { onlyWhenPublished?: boolean }) {
  const { id, collectionSlug, hasPublishedDoc, savedDocumentData, initialData } = useDocumentInfo()
  const depth = useEditDepth()
  const { config } = useConfig()
  const router = useRouter()
  const createdAt = (savedDocumentData?.createdAt ?? initialData?.createdAt) as string | undefined

  useEffect(() => {
    if (!collectionSlug || depth > 1) return
    const storageKey = key(collectionSlug)
    if (!id) {
      // Create form: remember that a new entry is being made here.
      try { window.sessionStorage.setItem(storageKey, String(Date.now())) } catch { /* no storage: stay on the entry */ }
      return
    }
    let started = 0
    try { started = Number(window.sessionStorage.getItem(storageKey) ?? 0) } catch { /* no storage */ }
    if (!started) return
    // The entry opened now is the one just created from that form: it did
    // not exist before the form was opened and was created moments ago.
    const created = createdAt ? Date.parse(createdAt) : NaN
    if (!Number.isFinite(created) || created < started - 1000 || Date.now() - created > 20000) return
    if (onlyWhenPublished && !hasPublishedDoc) return
    try { window.sessionStorage.removeItem(storageKey) } catch { /* no storage */ }
    router.replace(`${config.routes.admin}/collections/${collectionSlug}`)
  }, [id, collectionSlug, depth, hasPublishedDoc, onlyWhenPublished, createdAt, config.routes.admin, router])

  return null
}
