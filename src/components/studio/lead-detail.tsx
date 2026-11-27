import type { LeadEventRow, LeadNoteRow, LeadRow } from '@/server/crm/leads'
import { formatDateTime, formatWhatsApp, serviceLabels, statusLabel, whatsappLink } from './crm-labels'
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
}

const sourceLabel = (source: LeadRow['source']) => (source === 'pricing' ? 'Permintaan penawaran dari halaman Harga' : 'Pesan masuk dari formulir Hubungi Kami')

function describeEvent(event: Pick<LeadEventRow, 'event_type' | 'from_status' | 'to_status'>, source: LeadRow['source']) {
  if (event.event_type === 'created') return sourceLabel(source)
  if (event.event_type === 'status-changed') return `Tahap: ${statusLabel(event.from_status ?? '')} → ${statusLabel(event.to_status ?? '')}`
  return event.event_type
}

type Action = (formData: FormData) => Promise<void>

/** Keeps the list's tab and search when an action returns to the list. */
function ListContext({ context }: { context: { tahap?: string; cari?: string } }) {
  return (
    <>
      {context.tahap ? <input type="hidden" name="tahap" value={context.tahap} /> : null}
      {context.cari ? <input type="hidden" name="cari" value={context.cari} /> : null}
    </>
  )
}

// One enquiry: contact, message, stage (guarded change with undo), notes and
// history. Shown in the CRM side panel; viewing needs crm.read, changes need
// crm.write (the server checks both again).
export function LeadDetail({ lead, events, notes, canWrite, notice, undoFrom, context, changeStatus, addNote }: {
  lead: LeadRow
  events: LeadEventRow[]
  notes: LeadNoteRow[]
  canWrite: boolean
  notice?: { tone: 'ok' | 'error'; text: string }
  undoFrom: string | null
  context: { tahap?: string; cari?: string }
  changeStatus: Action
  addNote: Action
}) {
  return (
    <div className="studio-lead-detail">
      <header className="studio-lead-detail-head">
        <p className="studio-kicker">Calon klien</p>
        <h2 className="studio-lead-detail-title" id="lead-drawer-title">{lead.name}</h2>
        <p className="studio-muted">
          {lead.organization ? `${lead.organization} · ` : ''}{lead.source === 'pricing' ? 'Dari halaman Harga' : 'Dari Hubungi Kami'} · Masuk {formatDateTime(lead.created_at)} · versi {lead.locale === 'en' ? 'English' : 'Indonesia'}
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
    </div>
  )
}
