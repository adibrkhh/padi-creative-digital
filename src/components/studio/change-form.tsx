'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

// Form that knows when it has unsaved changes (A02): its save button stays
// disabled until something changes, a hint appears, and leaving the page
// (closing the tab, following a link or saving another form) asks first.
export function ChangeForm({ action, children, className, saveLabel, pendingLabel = 'Menyimpan…' }: {
  action: (formData: FormData) => void | Promise<void>
  children: ReactNode
  className?: string
  saveLabel: string
  pendingLabel?: string
}) {
  const formRef = useRef<HTMLFormElement>(null)
  const initial = useRef<string>('')
  const [dirty, setDirty] = useState(false)
  const [pending, setPending] = useState(false)

  const snapshot = () => {
    const form = formRef.current
    if (!form) return ''
    return JSON.stringify([...new FormData(form).entries()].map(([key, value]) => [key, String(value)]))
  }

  useEffect(() => {
    initial.current = snapshot()
  }, [])

  useEffect(() => {
    if (!dirty || pending) return
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    const guardLinks = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]')
      if (link && !window.confirm('Ada perubahan yang belum disimpan. Tinggalkan halaman ini?')) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    // Saving another form reloads the page and would drop these edits.
    const guardOtherForms = (event: SubmitEvent) => {
      if (event.target !== formRef.current && !window.confirm('Ada perubahan lain yang belum disimpan dan akan hilang. Lanjutkan?')) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', warn)
    document.addEventListener('click', guardLinks, true)
    document.addEventListener('submit', guardOtherForms, true)
    return () => {
      window.removeEventListener('beforeunload', warn)
      document.removeEventListener('click', guardLinks, true)
      document.removeEventListener('submit', guardOtherForms, true)
    }
  }, [dirty, pending])

  return (
    <form
      ref={formRef}
      className={className}
      action={action}
      onChange={() => setDirty(snapshot() !== initial.current)}
      onSubmit={() => setPending(true)}
    >
      {children}
      <div className="studio-row">
        <button className="studio-button" type="submit" disabled={!dirty || pending} aria-busy={pending || undefined}>
          {pending ? pendingLabel : saveLabel}
        </button>
        {dirty && !pending ? <span className="studio-muted" role="status">Ada perubahan yang belum disimpan.</span> : null}
      </div>
    </form>
  )
}
