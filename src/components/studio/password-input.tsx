'use client'

import { useId, useState } from 'react'

// Password field with a show/hide toggle (A02).
export function PasswordInput({ label, name, autoComplete, minLength, maxLength = 128 }: {
  label: string
  name: string
  autoComplete: 'current-password' | 'new-password'
  minLength?: number
  maxLength?: number
}) {
  const [visible, setVisible] = useState(false)
  const id = useId()
  return (
    <div className="studio-field">
      <label htmlFor={id}>{label}</label>
      <div className="studio-password">
        <input id={id} name={name} type={visible ? 'text' : 'password'} autoComplete={autoComplete} minLength={minLength} maxLength={maxLength} required spellCheck={false} autoCapitalize="off" />
        <button type="button" className="studio-password-toggle" aria-pressed={visible} aria-controls={id} onClick={() => setVisible((value) => !value)}>
          {visible ? 'Sembunyikan' : 'Tampilkan'}
        </button>
      </div>
    </div>
  )
}
