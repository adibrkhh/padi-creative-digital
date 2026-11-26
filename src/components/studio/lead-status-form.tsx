'use client'

import { useState } from 'react'
import type { LeadStatus } from '@/domain/crm/lead'
import { askConfirm } from './confirm-dialog'
import { pipeline, statusLabel } from './crm-labels'

// Guarded status change: pick a stage, the save button wakes up, and the
// studio confirmation names the change ("Baru → Sudah dihubungi") before
// anything is saved. Without JavaScript the form still posts; the server
// re-checks that nobody changed the stage meanwhile.
export function LeadStatusForm({ leadId, current, action, context = {} }: { leadId: string; current: LeadStatus; action: (formData: FormData) => Promise<void>; context?: { tahap?: string; cari?: string } }) {
  const [choice, setChoice] = useState<LeadStatus>(current)
  const changed = choice !== current

  return (
    <form
      action={action}
      className="studio-lead-status"
      onSubmit={async (event) => {
        const form = event.currentTarget
        if (form.dataset.confirmed) return
        event.preventDefault()
        const answer = await askConfirm({
          title: 'Ubah tahap calon klien?',
          message: `${statusLabel(current)} → ${statusLabel(choice)}. Perubahan dicatat di riwayat dan bisa dibatalkan sesudahnya.`,
          confirmLabel: 'Ya, ubah tahap',
          cancelLabel: 'Kembali',
        })
        if (answer !== 'confirm') return
        form.dataset.confirmed = 'yes'
        form.requestSubmit()
      }}
    >
      {context.tahap ? <input type="hidden" name="tahap" value={context.tahap} /> : null}
      {context.cari ? <input type="hidden" name="cari" value={context.cari} /> : null}
      <input type="hidden" name="leadId" value={leadId} />
      <input type="hidden" name="expected" value={current} />
      <fieldset className="studio-stage-picker">
        <legend className="studio-sr-only">Tahap calon klien</legend>
        {pipeline.map((stage, index) => (
          <label key={stage.status} className={`studio-stage${stage.status === current ? ' is-current' : ''}`}>
            <input type="radio" name="to" value={stage.status} checked={choice === stage.status} onChange={() => setChoice(stage.status)} />
            <span className="studio-stage-index" aria-hidden="true">{index + 1}</span>
            <span className="studio-stage-text">
              <strong>{stage.label}{stage.status === current ? <span className="studio-stage-now"> · sekarang</span> : null}</strong>
              <span className="studio-muted">{stage.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="studio-row">
        <button className="studio-button" type="submit" disabled={!changed}>Simpan tahap</button>
        {changed ? <button className="studio-button secondary" type="button" onClick={() => setChoice(current)}>Batal pilih</button> : null}
      </div>
    </form>
  )
}
