'use client'

import { useId, useState } from 'react'

// Password field with a show/hide toggle and a Caps Lock warning (A02).
export function PasswordInput({ label, name, autoComplete, minLength, maxLength = 128 }: {
  label: string
  name: string
  autoComplete: 'current-password' | 'new-password'
  minLength?: number
  maxLength?: number
}) {
  const [visible, setVisible] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const checkCaps = (event: React.KeyboardEvent<HTMLInputElement>) => setCapsLock(event.getModifierState('CapsLock'))
  const id = useId()
  return (
    <div className="studio-field">
      <label htmlFor={id}>{label}</label>
      <div className="studio-password">
        <input id={id} name={name} type={visible ? 'text' : 'password'} autoComplete={autoComplete} minLength={minLength} maxLength={maxLength} required spellCheck={false} autoCapitalize="off" onKeyDown={checkCaps} onKeyUp={checkCaps} onBlur={() => setCapsLock(false)} />
        <button type="button" className="studio-password-toggle" aria-pressed={visible} aria-controls={id} onClick={() => setVisible((value) => !value)}>
          {visible ? 'Sembunyikan' : 'Tampilkan'}
        </button>
      </div>
      {capsLock ? <span className="studio-hint is-warning" role="status">Caps Lock aktif.</span> : null}
    </div>
  )
}
