import type { LeadEventRow, LeadNoteRow, LeadRow, TeamMember } from '@/server/crm/leads'
import { CrmContextInputs, type CrmContext } from './crm-context'
import { formatDateTime, formatWhatsApp, priorityLabels, serviceLabels, statusLabel, whatsappLink } from './crm-labels'
import { LeadStatusForm } from './lead-status-form'

export const leadNotices: Record<string, { tone: 'ok' | 'error'; text: string }> = {
  changed: { tone: 'ok', text: 'Tahap disimpan.' },
  noted: { tone: 'ok', text: 'Catatan disimpan.' },
  stale: { tone: 'error', text: 'Tahap sudah diubah orang lain sebelum Anda menyimpan. Periksa tahap terbaru di bawah, lalu ulangi jika perlu.' },
  unchanged: { tone: 'error', text: 'Tahap tidak berubah.' },
  forbidden: { tone: 'error', text: 'Akun Anda tidak memiliki izin Kelola leads.' },
  invalid: { tone: 'error', text: 'Tahap tidak dikenal.' },
  'not-found': { tone: 'error', text: 'Calon klien tidak ditemukan.' },
  'note-empty': { tone: 'error', text: 'Catatan masih kosong.' },
  'note-too-long': { tone: 'error', text: 'Catatan terlalu panjang (maksimal 2.000 karakter).' },
  'note-forbidden': { tone: 'error', text: 'Akun Anda tidak memiliki izin Kelola leads.' },
  'note-not-found': { tone: 'error', text: 'Calon klien tidak ditemukan.' },
  failed: { tone: 'error', text: 'Perubahan belum tersimpan. Coba lagi.' },
  assigned: { tone: 'ok', text: 'Penanggung jawab disimpan.' },
  'assign-invalid': { tone: 'error', text: 'Akun itu tidak bisa dipilih (tidak aktif atau tidak punya izin Lihat leads).' },
  'assign-forbidden': { tone: 'error', text: 'Akun Anda tidak memiliki izin Kelola leads.' },
  'assign-not-found': { tone: 'error', text: 'Calon klien tidak ditemukan.' },
  prioritized: { tone: 'ok', text: 'Prioritas disimpan.' },
  'priority-invalid': { tone: 'error', text: 'Prioritas tidak dikenal.' },
  'priority-forbidden': { tone: 'error', text: 'Akun Anda tidak memiliki izin Kelola leads.' },
  'priority-not-found': { tone: 'error', text: 'Calon klien tidak ditemukan.' },
  'delete-mismatch': { tone: 'error', text: 'Nama yang diketik tidak sama persis. Data belum dihapus.' },
  'delete-forbidden': { tone: 'error', text: 'Akun Anda tidak memiliki izin Salin & hapus data leads.' },
  'delete-not-found': { tone: 'error', text: 'Calon klien tidak ditemukan (mungkin sudah dihapus).' },
}

const sourceLabel = (source: LeadRow['source']) => (source === 'pricing' ? 'Permintaan penawaran dari halaman Harga' : 'Pesan masuk dari formulir Hubungi Kami')

function describeEvent(event: Pick<LeadEventRow, 'event_type' | 'from_status' | 'to_status' | 'details'>, source: LeadRow['source']) {
  if (event.event_type === 'created') return sourceLabel(source)
  if (event.event_type === 'assigned') return typeof event.details?.name === 'string' ? `Penanggung jawab: ${event.details.name}` : 'Penanggung jawab dilepas'
  if (event.event_type === 'priority-changed') return `Prioritas: ${priorityLabels[String(event.details?.from) as keyof typeof priorityLabels] ?? '—'} → ${priorityLabels[String(event.details?.to) as keyof typeof priorityLabels] ?? '—'}`
  if (event.event_type === 'status-changed') return `Tahap: ${statusLabel(event.from_status ?? '')} → ${statusLabel(event.to_status ?? '')}`
  return event.event_type
}

type Action = (formData: FormData) => Promise<void>

const ListContext = CrmContextInputs

// One enquiry: contact, message, stage (guarded change with undo), notes and
// history. Shown in the CRM side panel; viewing needs crm.read, changes need
// crm.write (the server checks both again).
export function LeadDetail({ lead, events, notes, canWrite, canDelete = false, notice, undoFrom, context, team, changeStatus, addNote, assign, setPriority, deleteLead }: {
  lead: LeadRow
  events: LeadEventRow[]
  notes: LeadNoteRow[]
  canWrite: boolean
  /** O03: copy and permanently delete this person's data (crm.delete). */
  canDelete?: boolean
  notice?: { tone: 'ok' | 'error'; text: string }
  undoFrom: string | null
  context: CrmContext
  team: TeamMember[]
  changeStatus: Action
  addNote: Action
  assign: Action
  setPriority: Action
  deleteLead?: Action
}) {
  return (
    <div className="studio-lead-detail">
      <header className="studio-lead-detail-head">
        <p className="studio-kicker">Calon klien</p>
        <h2 className="studio-lead-detail-title" id="lead-drawer-title">{lead.name}</h2>
        <p className="studio-muted">
          {lead.organization ? `${lead.organization} · ` : ''}{lead.source === 'pricing' ? 'Dari halaman Harga' : 'Dari Hubungi Kami'} · Prioritas {priorityLabels[lead.priority].toLowerCase()} · Masuk {formatDateTime(lead.created_at)} · versi {lead.locale === 'en' ? 'English' : 'Indonesia'}
          {' '}<span className={`studio-badge studio-stage-badge is-${lead.status}`}>{statusLabel(lead.status)}</span>
        </p>
      </header>

      {notice ? (
        <div className={`studio-notice ${notice.tone === 'error' ? 'is-error' : 'is-ok'} studio-crm-notice`} role="status">
          <span>{notice.text}</span>
          {undoFrom && canWrite ? (
            <form action={changeStatus}>
              <ListContext context={context} />
              <input type="hidden" name="leadId" value={lead.id} />
              <input type="hidden" name="expected" value={lead.status} />
              <input type="hidden" name="to" value={undoFrom} />
              <button className="studio-button secondary small" type="submit">Batalkan (kembali ke {statusLabel(undoFrom)})</button>
            </form>
          ) : null}
        </div>
      ) : null}

      <section className="studio-lead-section" aria-labelledby="contact-heading">
        <h3 id="contact-heading" className="studio-card-title">Kontak</h3>
        <dl className="studio-lead-contact">
          <div><dt>WhatsApp</dt><dd>{formatWhatsApp(lead.whatsapp)}</dd></div>
          {lead.email ? <div><dt>Email</dt><dd><a href={`mailto:${lead.email}`}>{lead.email}</a></dd></div> : null}
          {lead.package ? <div><dt>Paket</dt><dd>{lead.package}</dd></div> : null}
          <div><dt>Layanan</dt><dd>{lead.services.length ? lead.services.map((key) => serviceLabels[key] ?? key).join(', ') : 'Belum dipilih'}</dd></div>
        </dl>
        <div className="studio-row">
          <a className="studio-button" href={whatsappLink(lead.whatsapp)} target="_blank" rel="noopener noreferrer">Chat WhatsApp</a>
          {lead.email ? <a className="studio-button secondary" href={`mailto:${lead.email}`}>Kirim email</a> : null}
        </div>
      </section>

      <section className="studio-lead-section" aria-labelledby="message-heading">
        <h3 id="message-heading" className="studio-card-title">Kebutuhan</h3>
        {lead.message ? <p className="studio-lead-message">{lead.message}</p> : <p className="studio-muted">Calon klien tidak menulis cerita; lihat layanan yang dipilih di atas.</p>}
        <p className="studio-muted">Persetujuan penyimpanan data diberikan {formatDateTime(lead.consent_at)}.</p>
      </section>

      <section className="studio-lead-section" aria-labelledby="owner-heading">
        <h3 id="owner-heading" className="studio-card-title">Penanggung jawab & prioritas</h3>
        {canWrite ? (
          <div className="studio-lead-owner">
            <form action={assign} className="studio-inline-form">
              <ListContext context={context} />
              <input type="hidden" name="leadId" value={lead.id} />
              <label className="studio-field">Penanggung jawab
                <select name="assignee" defaultValue={lead.assignee_id ?? ''}>
                  <option value="">Belum ada</option>
                  {team.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
                </select>
              </label>
              <button className="studio-button secondary small" type="submit">Simpan</button>
            </form>
            <form action={setPriority} className="studio-inline-form">
              <ListContext context={context} />
              <input type="hidden" name="leadId" value={lead.id} />
              <label className="studio-field">Prioritas
                <select name="priority" defaultValue={lead.priority}>
                  {(['high', 'normal', 'low'] as const).map((key) => <option key={key} value={key}>{priorityLabels[key]}</option>)}
                </select>
              </label>
              <button className="studio-button secondary small" type="submit">Simpan</button>
            </form>
          </div>
        ) : (
          <p>{lead.assignee ? <>Penanggung jawab: <strong>{lead.assignee}</strong></> : 'Belum ada penanggung jawab'} · Prioritas <strong>{priorityLabels[lead.priority]}</strong></p>
        )}
      </section>

      <section className="studio-lead-section" aria-labelledby="stage-heading">
        <h3 id="stage-heading" className="studio-card-title">Tahap</h3>
        {canWrite
          ? <LeadStatusForm key={lead.status} leadId={lead.id} current={lead.status} action={changeStatus} context={context} />
          : <p>Sekarang: <strong>{statusLabel(lead.status)}</strong>. Mengubah tahap butuh izin <strong>Kelola leads</strong>.</p>}
      </section>

      <section className="studio-lead-section" id="catatan" aria-labelledby="notes-heading">
        <h3 id="notes-heading" className="studio-card-title">Catatan</h3>
        {canWrite ? (
          <form action={addNote} className="studio-form">
            <ListContext context={context} />
            <input type="hidden" name="leadId" value={lead.id} />
            <label className="studio-field">Tambah catatan
              <textarea name="body" rows={3} maxLength={2000} required placeholder="Mis. sudah telepon, minta penawaran website toko, budget sekitar 10 juta." />
            </label>
            <div className="studio-row"><button className="studio-button secondary" type="submit">Simpan catatan</button></div>
          </form>
        ) : null}
        {notes.length ? (
          <ul className="studio-notes">
            {notes.map((note) => (
              <li key={note.id}>
                <p className="studio-lead-message">{note.body}</p>
                <p className="studio-muted">{note.author ?? 'akun yang sudah dihapus'} · {formatDateTime(note.created_at)}</p>
              </li>
            ))}
          </ul>
        ) : <p className="studio-muted">Belum ada catatan.</p>}
      </section>

      <section className="studio-lead-section" aria-labelledby="history-heading">
        <h3 id="history-heading" className="studio-card-title">Riwayat</h3>
        <ol className="studio-timeline">
          {events.map((event) => (
            <li key={event.id}>
              <span>{describeEvent(event, lead.source)}</span>
              <span className="studio-muted">{event.actor ?? (event.event_type === 'created' ? 'Website' : 'akun yang sudah dihapus')} · {formatDateTime(event.created_at)}</span>
            </li>
          ))}
        </ol>
      </section>

      {canDelete && deleteLead ? (
        <section className="studio-lead-section studio-danger-zone" aria-labelledby="privacy-heading">
          <h3 id="privacy-heading" className="studio-card-title">Permintaan data pribadi</h3>
          <p className="studio-muted">
            Untuk permintaan dari orang ini sendiri (Kebijakan Privasi): salinan semua data yang kami simpan, atau penghapusan permanen. Keduanya dicatat di Audit log tanpa menyimpan datanya.
          </p>
          <div className="studio-row">
            <a className="studio-button secondary" href={`/studio/crm/salin/${lead.id}`} download>Salin data (file JSON)</a>
          </div>
          <form action={deleteLead} className="studio-form">
            <ListContext context={context} />
            <input type="hidden" name="leadId" value={lead.id} />
            <label className="studio-field">Untuk menghapus permanen, ketik namanya persis: <strong>{lead.name}</strong>
              <input name="confirmName" type="text" autoComplete="off" required />
            </label>
            <p className="studio-muted">Pesan, catatan, dan riwayatnya ikut terhapus dan tidak bisa dikembalikan.</p>
            <div className="studio-row"><button className="studio-button danger" type="submit">Hapus permanen</button></div>
          </form>
        </section>
      ) : null}
    </div>
  )
}
