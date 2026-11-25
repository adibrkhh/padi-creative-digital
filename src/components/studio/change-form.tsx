'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { markDirty } from './unsaved-changes'

// Form that knows when it has unsaved changes (A02): its save button stays
// disabled until something changes, a hint appears, and the studio's
// UnsavedChangesGuard asks before those edits could be lost.
export function ChangeForm({ action, children, className, saveLabel, subject, pendingLabel = 'Menyimpan…' }: {
  action: (formData: FormData) => void | Promise<void>
  children: ReactNode
  className?: string
  saveLabel: string
  /** What is being edited, used in the warning: e.g. "izin peran Admin". */
  subject: string
  pendingLabel?: string
}) {
  const formRef = useRef<HTMLFormElement>(null)
  const initial = useRef<string>('')
  const [dirty, setDirty] = useState(false)
  const [pending, setPending] = useState(false)

  const snapshot = (form: HTMLFormElement | null) =>
    form ? JSON.stringify([...new FormData(form).entries()].map(([key, value]) => [key, String(value)])) : ''

  useEffect(() => {
    initial.current = snapshot(formRef.current)
  }, [])

  useEffect(() => {
    const form = formRef.current
    if (!form) return
    markDirty(form, dirty && !pending ? {
      subject,
      save: () => form.requestSubmit(),
      discard: () => {
        form.reset()
        setDirty(false)
      },
    } : null)
    return () => markDirty(form, null)
  }, [dirty, pending, subject])

  return (
    <form
      ref={formRef}
      className={className}
      action={action}
      onChange={(event) => setDirty(snapshot(event.currentTarget) !== initial.current)}
      onSubmit={() => setPending(true)}
    >
      {children}
      <div className="studio-row">
        <button className="studio-button" type="submit" disabled={!dirty || pending} aria-busy={pending || undefined}>
          {pending ? pendingLabel : saveLabel}
        </button>
        {dirty && !pending ? <span className="studio-unsaved" role="status">Ada perubahan yang belum disimpan.</span> : null}
      </div>
    </form>
  )
}
