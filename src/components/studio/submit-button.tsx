'use client'

import type { ReactNode } from 'react'
import { useFormStatus } from 'react-dom'

// Submit button that shows progress and blocks double submissions (A02).
// With `confirm`, asks first (destructive actions); the server still
// authorizes and guards every action.
export function SubmitButton({ children, pendingLabel = 'Menyimpan…', className = 'studio-button', confirm, formAction }: {
  children: ReactNode
  pendingLabel?: string
  className?: string
  confirm?: string
  formAction?: (formData: FormData) => void | Promise<void>
}) {
  const { pending } = useFormStatus()
  return (
    <button
      className={className}
      type="submit"
      formAction={formAction}
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={confirm ? (event) => { if (!window.confirm(confirm)) event.preventDefault() } : undefined}
    >
      {pending ? pendingLabel : children}
    </button>
  )
}
