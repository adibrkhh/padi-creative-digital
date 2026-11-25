'use client'

import { useEffect } from 'react'
import { askConfirm } from './confirm-dialog'

// Unsaved-changes guard for the studio (A02). Forms with pending edits
// register here; one guard then protects them when the user follows a link,
// opens another section (accordion), saves another form or closes the tab.

interface DirtyEntry {
  /** Human description, e.g. "izin peran Admin". */
  subject: string
  save: () => void
  discard: () => void
}

const dirtyForms = new Map<HTMLFormElement, DirtyEntry>()

export function markDirty(form: HTMLFormElement, entry: DirtyEntry | null) {
  if (entry) dirtyForms.set(form, entry)
  else dirtyForms.delete(form)
  form.closest('details')?.toggleAttribute('data-unsaved', Boolean(entry))
}

const pendingSubjects = (except?: Element | null) =>
  [...dirtyForms.entries()].filter(([form]) => !except || !except.contains(form))

const describe = (entries: [HTMLFormElement, DirtyEntry][]) => entries.map(([, entry]) => entry.subject).join(', ')

/** Asks what to do with unsaved edits; true when the action may continue. */
async function resolvePending(entries: [HTMLFormElement, DirtyEntry][], consequence: string): Promise<boolean> {
  const choice = await askConfirm({
    title: 'Perubahan belum disimpan',
    message: `Perubahan pada ${describe(entries)} belum disimpan. ${consequence}`,
    confirmLabel: 'Buang perubahan',
    alternateLabel: entries.length === 1 ? 'Simpan perubahan' : undefined,
    cancelLabel: 'Kembali',
    tone: 'danger',
  })
  if (choice === 'alternate') {
    entries[0][1].save()
    return false
  }
  if (choice === 'confirm') {
    for (const [, entry] of entries) entry.discard()
    return true
  }
  return false
}

export function UnsavedChangesGuard() {
  useEffect(() => {
    let bypass = false

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (dirtyForms.size) event.preventDefault()
    }

    const onClick = (event: MouseEvent) => {
      if (bypass || !dirtyForms.size) return
      const target = event.target as Element | null
      const link = target?.closest?.('a[href]')
      const summary = target?.closest?.('summary')
      let entries: [HTMLFormElement, DirtyEntry][] = []
      let consequence = ''
      if (link) {
        entries = pendingSubjects()
        consequence = 'Jika Anda pindah halaman sekarang, perubahan tersebut akan hilang.'
      } else if (summary) {
        // Opening another section closes the current one (accordion).
        const details = summary.parentElement
        const group = details?.getAttribute('name')
        if (!group) return
        entries = pendingSubjects(details).filter(([form]) => form.closest(`details[name="${group}"]`))
        consequence = 'Simpan atau buang dulu sebelum membuka bagian lain.'
      }
      if (!entries.length) return
      event.preventDefault()
      event.stopPropagation()
      const element = (link ?? summary) as HTMLElement
      void resolvePending(entries, consequence).then((proceed) => {
        if (!proceed) return
        bypass = true
        element.click()
        bypass = false
      })
    }

    const onSubmit = (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement
      const entries = pendingSubjects().filter(([dirty]) => dirty !== form)
      if (bypass || !entries.length) return
      event.preventDefault()
      event.stopPropagation()
      const submitter = event.submitter as HTMLElement | null
      void resolvePending(entries, 'Menyimpan bagian lain sekarang akan memuat ulang halaman dan perubahan tersebut hilang.').then((proceed) => {
        if (!proceed) return
        bypass = true
        // requestSubmit keeps the clicked button's action without re-running its own confirmation.
        form.requestSubmit(submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement ? submitter : undefined)
        bypass = false
      })
    }

    window.addEventListener('beforeunload', onBeforeUnload)
    document.addEventListener('click', onClick, true)
    document.addEventListener('submit', onSubmit, true)
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload)
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('submit', onSubmit, true)
    }
  }, [])

  return null
}
