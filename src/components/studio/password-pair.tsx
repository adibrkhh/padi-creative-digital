'use client'

import { useRef, useState } from 'react'
import { PasswordInput } from './password-input'

const MIN = 12

// New password + confirmation with live feedback (A02): length hint and a
// mismatch warning while typing; the browser blocks submitting a mismatch.
// The server validates again.
export function PasswordPair({ label = 'Password baru', confirmLabel = 'Ulangi password baru' }: { label?: string; confirmLabel?: string }) {
  const wrapper = useRef<HTMLDivElement>(null)
  const [state, setState] = useState({ length: 0, confirm: '', match: true })

  function update() {
    const root = wrapper.current
    if (!root) return
    const password = root.querySelector<HTMLInputElement>('input[name="password"]')
    const confirm = root.querySelector<HTMLInputElement>('input[name="confirm"]')
    if (!password || !confirm) return
    const match = !confirm.value || confirm.value === password.value
    confirm.setCustomValidity(confirm.value && !match ? 'Password tidak sama.' : '')
    setState({ length: password.value.length, confirm: confirm.value, match })
  }

  const longEnough = state.length >= MIN
  return (
    <div ref={wrapper} className="studio-form-row" onInput={update}>
      <div className="studio-field">
        <PasswordInput label={`${label} (min. ${MIN} karakter)`} name="password" autoComplete="new-password" minLength={MIN} />
        <span className={`studio-hint ${state.length === 0 ? '' : longEnough ? 'is-ok' : 'is-error'}`} aria-live="polite">
          {state.length === 0 ? `Minimal ${MIN} karakter.` : longEnough ? `${state.length} karakter — cukup.` : `${state.length} dari ${MIN} karakter.`}
        </span>
      </div>
      <div className="studio-field">
        <PasswordInput label={confirmLabel} name="confirm" autoComplete="new-password" minLength={MIN} />
        <span className={`studio-hint ${!state.confirm ? '' : state.match ? 'is-ok' : 'is-error'}`} aria-live="polite">
          {!state.confirm ? 'Ketik ulang password yang sama.' : state.match ? 'Password sama.' : 'Password tidak sama.'}
        </span>
      </div>
    </div>
  )
}
