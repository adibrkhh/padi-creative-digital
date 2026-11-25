'use client'

import { useRef, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { askConfirm } from './confirm-dialog'

// Submit button that shows progress and blocks double submissions (A02).
// With `confirm`, asks first in the studio dialog (destructive actions); the
// server still authorizes and guards every action.
export function SubmitButton({ children, pendingLabel = 'Menyimpan…', className = 'studio-button', confirm, formAction }: {
  children: ReactNode
  pendingLabel?: string
  className?: string
  confirm?: { title: string; message: string; confirmLabel: string; tone?: 'danger' | 'default' }
  formAction?: (formData: FormData) => void | Promise<void>
}) {
  const { pending } = useFormStatus()
  const confirmed = useRef(false)
  return (
    <button
      className={className}
      type="submit"
      formAction={formAction}
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={confirm ? (event) => {
        if (confirmed.current) {
          confirmed.current = false
          return
        }
        event.preventDefault()
        const button = event.currentTarget
        void askConfirm({ ...confirm, tone: confirm.tone ?? 'danger' }).then((choice) => {
          if (choice !== 'confirm') return
          confirmed.current = true
          button.click()
        })
      } : undefined}
    >
      {pending ? pendingLabel : children}
    </button>
  )
}
