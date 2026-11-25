'use client'

import { useEffect, useRef, useState } from 'react'

// Studio confirmation dialog (A02): replaces window.confirm with an
// accessible modal (native <dialog>: focus trap, Escape to cancel) that can
// offer up to three choices, e.g. "Simpan perubahan / Buang perubahan / Batal".

export type ConfirmChoice = 'confirm' | 'alternate' | 'cancel'

export interface ConfirmRequest {
  title: string
  message: string
  confirmLabel: string
  /** Optional middle action (for example "Simpan perubahan"). */
  alternateLabel?: string
  cancelLabel?: string
  tone?: 'danger' | 'default'
}

type Pending = ConfirmRequest & { resolve: (choice: ConfirmChoice) => void }

let show: ((request: Pending) => void) | null = null

/** Opens the studio dialog; resolves with the chosen action. */
export function askConfirm(request: ConfirmRequest): Promise<ConfirmChoice> {
  return new Promise((resolve) => {
    if (!show) {
      // Host not mounted (should not happen inside the studio): fall back.
      resolve(window.confirm(`${request.title}\n\n${request.message}`) ? 'confirm' : 'cancel')
      return
    }
    show({ ...request, resolve })
  })
}

export function ConfirmHost() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [request, setRequest] = useState<Pending | null>(null)

  useEffect(() => {
    show = (next) => setRequest(next)
    return () => {
      show = null
    }
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (request && dialog && !dialog.open) dialog.showModal()
  }, [request])

  function finish(choice: ConfirmChoice) {
    dialogRef.current?.close()
    request?.resolve(choice)
    setRequest(null)
  }

  return (
    <dialog
      ref={dialogRef}
      className="studio-dialog"
      aria-labelledby="studio-dialog-title"
      aria-describedby="studio-dialog-message"
      onCancel={(event) => {
        event.preventDefault()
        finish('cancel')
      }}
    >
      {request ? (
        <div className="studio-dialog-body">
          <h2 id="studio-dialog-title" className="studio-card-title">{request.title}</h2>
          <p id="studio-dialog-message">{request.message}</p>
          <div className="studio-dialog-actions">
            <button className="studio-button secondary" type="button" autoFocus onClick={() => finish('cancel')}>
              {request.cancelLabel ?? 'Batal'}
            </button>
            {request.alternateLabel ? (
              <button className="studio-button secondary" type="button" onClick={() => finish('alternate')}>
                {request.alternateLabel}
              </button>
            ) : null}
            <button className={`studio-button ${request.tone === 'danger' ? 'danger-solid' : ''}`} type="button" onClick={() => finish('confirm')}>
              {request.confirmLabel}
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
