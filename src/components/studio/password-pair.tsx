'use client'

import { useRef, useState } from 'react'
import { PASSWORD_MAX, PASSWORD_MIN, passwordProblems, passwordProblemText, passwordStrength, type PasswordStrength } from '@/domain/access/password-policy'
import { PasswordInput } from './password-input'

const strengthText: Record<PasswordStrength, string> = {
  lemah: 'Lemah — tambahkan huruf besar, angka, atau simbol.',
  sedang: 'Sedang — bisa dipakai, lebih panjang lebih aman.',
  kuat: 'Kuat',
}

// New password + confirmation with live feedback (A02): strength meter
// (lemah/sedang/kuat), the rule that is not met yet and a mismatch warning
// while typing. The browser blocks submitting until the rules pass; the
// server checks the same policy again.
export function PasswordPair({ label = 'Password baru', confirmLabel = 'Ulangi password baru', email }: {
  label?: string
  confirmLabel?: string
  /** Known email of the account (or read from the form's email field). */
  email?: string
}) {
  const wrapper = useRef<HTMLDivElement>(null)
  const [state, setState] = useState({ value: '', confirm: '', problems: [] as string[], strength: 'lemah' as PasswordStrength })

  function update() {
    const root = wrapper.current
    if (!root) return
    const password = root.querySelector<HTMLInputElement>('input[name="password"]')
    const confirm = root.querySelector<HTMLInputElement>('input[name="confirm"]')
    if (!password || !confirm) return
    const formEmail = password.form?.querySelector<HTMLInputElement>('input[name="email"]')?.value ?? ''
    const problems = password.value ? passwordProblems(password.value, email ?? formEmail).map((problem) => passwordProblemText[problem]) : []
    password.setCustomValidity(problems[0] ?? '')
    confirm.setCustomValidity(confirm.value && confirm.value !== password.value ? 'Password tidak sama.' : '')
    setState({ value: password.value, confirm: confirm.value, problems, strength: passwordStrength(password.value) })
  }

  const match = !state.confirm || state.confirm === state.value
  const level = state.problems.length ? 'lemah' : state.strength
  return (
    <div ref={wrapper} className="studio-form-row" onInput={update}>
      <div className="studio-field">
        <PasswordInput label={label} name="password" autoComplete="new-password" minLength={PASSWORD_MIN} maxLength={PASSWORD_MAX} />
        {state.value ? (
          <div className="studio-strength" data-level={level} aria-live="polite">
            <span className="studio-strength-bar" aria-hidden="true"><span /><span /><span /></span>
            <span className={`studio-hint ${state.problems.length ? 'is-error' : level === 'kuat' ? 'is-ok' : ''}`}>
              {state.problems.length ? state.problems[0] : strengthText[level]}
            </span>
          </div>
        ) : (
          <span className="studio-hint">Minimal {PASSWORD_MIN} karakter, tanpa spasi. Campurkan huruf besar, angka, dan simbol agar kuat.</span>
        )}
      </div>
      <div className="studio-field">
        <PasswordInput label={confirmLabel} name="confirm" autoComplete="new-password" minLength={PASSWORD_MIN} maxLength={PASSWORD_MAX} />
        <span className={`studio-hint ${!state.confirm ? '' : match ? 'is-ok' : 'is-error'}`} aria-live="polite">
          {!state.confirm ? 'Ketik ulang password yang sama.' : match ? 'Password sama.' : 'Password tidak sama.'}
        </span>
      </div>
    </div>
  )
}
