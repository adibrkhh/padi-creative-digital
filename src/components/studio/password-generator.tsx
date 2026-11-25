'use client'

import { useState } from 'react'

// Fills the initial-password fields of the create-account form with a random
// password and shows it once so the owner can save it in a password manager
// (A02). Generated in the browser only; never sent anywhere else.
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'

function randomPassword(length = 16) {
  const values = new Uint32Array(length)
  crypto.getRandomValues(values)
  return Array.from(values, (value) => alphabet[value % alphabet.length]).join('')
}

export function PasswordGenerator({ fields }: { fields: readonly string[] }) {
  const [password, setPassword] = useState('')

  function generate(event: React.MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form
    if (!form) return
    const next = randomPassword()
    for (const name of fields) {
      const input = form.elements.namedItem(name)
      if (input instanceof HTMLInputElement) {
        input.value = next
        // Let live validation (PasswordPair) see the generated value.
        input.dispatchEvent(new Event('input', { bubbles: true }))
      }
    }
    setPassword(next)
  }

  return (
    <div className="studio-generator">
      <button className="studio-button secondary small" type="button" onClick={generate}>Buat password acak</button>
      {password ? (
        <p className="studio-muted" aria-live="polite">
          Password awal: <code className="studio-secret">{password}</code> — simpan di password manager sebelum menekan Buat akun.
        </p>
      ) : null}
    </div>
  )
}
