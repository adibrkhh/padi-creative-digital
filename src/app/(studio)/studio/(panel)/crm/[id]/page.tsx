import Link from 'next/link'
import { can } from '@/domain/access'
import { HelpLink } from '@/components/studio/help-link'
import { LeadStatusForm } from '@/components/studio/lead-status-form'
import { formatDateTime, formatWhatsApp, serviceLabels, statusLabel, whatsappLink } from '@/components/studio/crm-labels'
import { accessPool } from '@/server/access/payload-access'
import { getLead } from '@/server/crm/leads'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { addLeadNoteAction, changeLeadStatusAction } from '../actions'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Calon klien' }

const notices: Record<string, { tone: 'ok' | 'error'; text: string }> = {
  changed: { tone: 'ok', text: 'Tahap disimpan.' },
  noted: { tone: 'ok', text: 'Catatan disimpan.' },
  stale: { tone: 'error', text: 'Tahap sudah diubah orang lain sebelum Anda menyimpan. Periksa tahap terbaru di bawah, lalu ulangi jika perlu.' },
  unchanged: { tone: 'error', text: 'Tahap tidak berubah.' },
  forbidden: { tone: 'error', text: 'Akun Anda tidak memiliki izin Kelola leads.' },
  invalid: { tone: 'error', text: 'Tahap tidak dikenal.' },
  'note-empty': { tone: 'error', text: 'Catatan masih kosong.' },
  'note-too-long': { tone: 'error', text: 'Catatan terlalu panjang (maksimal 2.000 karakter).' },
  'note-forbidden': { tone: 'error', text: 'Akun Anda tidak memiliki izin Kelola leads.' },
  failed: { tone: 'error', text: 'Perubahan belum tersimpan. Coba lagi.' },
}

function describeEvent(event: { event_type: string; from_status: string | null; to_status: string | null }) {
  if (event.event_type === 'created') return 'Pesan masuk dari formulir Hubungi Kami'
  if (event.event_type === 'status-changed') return `Tahap: ${statusLabel(event.from_status ?? '')} → ${statusLabel(event.to_status ?? '')}`
  return event.event_type
}

// One lead: contact, message, stage (guarded change with undo), notes and
// the full history. Viewing needs crm.read; changes need crm.write.
export default async function StudioLeadPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const { id } = await params
  const query = await searchParams
  const result = await getLead(accessPool(payload), actor, id)
  if (!result.ok) {
    return (
      <header className="studio-page-header">
        <p className="studio-kicker"><Link href="/studio/crm">CRM</Link></p>
        <h1>{result.reason === 'forbidden' ? 'Akses ditolak' : 'Calon klien tidak ditemukan'}</h1>
        <p>{result.reason === 'forbidden' ? <>Akun Anda tidak memiliki izin <strong>Lihat leads</strong>.</> : <Link href="/studio/crm">Kembali ke daftar</Link>}</p>
      </header>
    )
  }
  const { lead, events, notes } = result
  const canWrite = can(actor, 'crm.write')
  const notice = notices[query.status ?? '']
  // "Batalkan" right after a change: back to the stage it came from.
  const undoFrom = query.status === 'changed' && query.from && query.from !== lead.status ? query.from : null

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker"><Link href="/studio/crm">CRM</Link> / Calon klien</p>
        <h1>{lead.name}</h1>
        <p className="studio-muted">
          {lead.organization ? `${lead.organization} · ` : ''}Masuk {formatDateTime(lead.created_at)} · versi {lead.locale === 'en' ? 'English' : 'Indonesia'}
          {' '}<span className={`studio-badge studio-stage-badge is-${lead.status}`}>{statusLabel(lead.status)}</span>
        </p>
        <HelpLink section="crm" />
      </header>

      {notice ? (
        <div className={`studio-notice ${notice.tone === 'error' ? 'is-error' : 'is-ok'} studio-crm-notice`} role="status">
          <span>{notice.text}</span>
          {undoFrom && canWrite ? (
            <form action={changeLeadStatusAction}>
              <input type="hidden" name="leadId" value={lead.id} />
              <input type="hidden" name="expected" value={lead.status} />
              <input type="hidden" name="to" value={undoFrom} />
              <button className="studio-button secondary small" type="submit">Batalkan (kembali ke {statusLabel(undoFrom)})</button>
            </form>
          ) : null}
        </div>
      ) : null}

      <div className="studio-crm-detail">
        <div className="studio-grid">
          <section className="studio-card studio-grid" aria-labelledby="contact-heading">
            <h2 id="contact-heading" className="studio-card-title">Kontak</h2>
            <dl className="studio-lead-contact">
              <div><dt>WhatsApp</dt><dd>{formatWhatsApp(lead.whatsapp)}</dd></div>
              {lead.email ? <div><dt>Email</dt><dd><a href={`mailto:${lead.email}`}>{lead.email}</a></dd></div> : null}
              <div><dt>Layanan</dt><dd>{lead.services.length ? lead.services.map((key) => serviceLabels[key] ?? key).join(', ') : 'Belum dipilih'}</dd></div>
            </dl>
            <div className="studio-row">
              <a className="studio-button" href={whatsappLink(lead.whatsapp)} target="_blank" rel="noopener noreferrer">Chat WhatsApp</a>
              {lead.email ? <a className="studio-button secondary" href={`mailto:${lead.email}`}>Kirim email</a> : null}
            </div>
          </section>

          <section className="studio-card studio-grid" aria-labelledby="message-heading">
            <h2 id="message-heading" className="studio-card-title">Kebutuhan</h2>
            <p className="studio-lead-message">{lead.message}</p>
            <p className="studio-muted">Persetujuan penyimpanan data diberikan {formatDateTime(lead.consent_at)}.</p>
          </section>

          <section className="studio-card studio-grid" id="catatan" aria-labelledby="notes-heading">
            <h2 id="notes-heading" className="studio-card-title">Catatan</h2>
            {canWrite ? (
              <form action={addLeadNoteAction} className="studio-form">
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
        </div>

        <div className="studio-grid">
          <section className="studio-card studio-grid" aria-labelledby="stage-heading">
            <h2 id="stage-heading" className="studio-card-title">Tahap</h2>
            {canWrite
              ? <LeadStatusForm key={lead.status} leadId={lead.id} current={lead.status} action={changeLeadStatusAction} />
              : <p>Sekarang: <strong>{statusLabel(lead.status)}</strong>. Mengubah tahap butuh izin <strong>Kelola leads</strong>.</p>}
          </section>

          <section className="studio-card studio-grid" aria-labelledby="history-heading">
            <h2 id="history-heading" className="studio-card-title">Riwayat</h2>
            <ol className="studio-timeline">
              {events.map((event) => (
                <li key={event.id}>
                  <span>{describeEvent(event)}</span>
                  <span className="studio-muted">{event.actor ?? (event.event_type === 'created' ? 'Website' : 'akun yang sudah dihapus')} · {formatDateTime(event.created_at)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  )
}
