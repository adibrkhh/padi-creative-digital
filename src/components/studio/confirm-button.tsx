'use client'

import type { ReactNode } from 'react'

// Asks for confirmation before a destructive studio action (A02). The server
// still authorizes and guards every action; this only prevents mistakes.
export function ConfirmButton({ message, className, children, formAction }: {
  message: string
  className?: string
  children: ReactNode
  formAction?: (formData: FormData) => void | Promise<void>
}) {
  return (
    <button
      className={className}
      type="submit"
      formAction={formAction}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault()
      }}
    >
      {children}
    </button>
  )
}
