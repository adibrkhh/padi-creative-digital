import { can } from '@/domain/access'
import { HelpLink } from '@/components/studio/help-link'
import { accessPool } from '@/server/access/payload-access'
import { listLeads } from '@/server/crm/leads'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { markLeadContactedAction } from './actions'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Calon klien' }

const statusLabels: Record<string, string> = {
  new: 'Baru',
  contacted: 'Sudah dihubungi',
  in_discussion: 'Dalam diskusi',
  proposal_sent: 'Penawaran dikirim',
  won: 'Deal',
  lost: 'Tidak lanjut',
}

const serviceLabels: Record<string, string> = {
  'digital-marketing-growth': 'Pemasaran Digital',
  'creative-branding': 'Desain & Branding',
  'website-development': 'Website',
  'content-social-media': 'Konten & Media Sosial',
}

const notices: Record<string, { tone: 'ok' | 'error'; text: string }> = {
  contacted: { tone: 'ok', text: 'Ditandai sudah dihubungi.' },
  forbidden: { tone: 'error', text: 'Akun Anda tidak memiliki izin Kelola leads.' },
  'not-found': { tone: 'error', text: 'Calon klien tidak ditemukan.' },
  'not-new': { tone: 'error', text: 'Calon klien ini sudah tidak berstatus Baru.' },
  failed: { tone: 'error', text: 'Perubahan belum tersimpan. Coba lagi.' },
}

/** wa.me wants digits only (no +). */
const whatsappLink = (e164: string) => `https://wa.me/${e164.replace(/\D/g, '')}`
const formatDate = (value: Date) => new Date(value).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })

// P04 lead inbox: every contact-form submission, newest first. Contact
// details are personal data: only crm.read sees this page (checked again in
// the server query), only crm.write changes a status.
export default async function StudioLeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const result = await listLeads(accessPool(payload), actor)
  if (!result.ok) {
    return (
      <header className="studio-page-header">
        <p className="studio-kicker">Calon klien</p>
        <h1>Akses ditolak</h1>
        <p>Akun Anda tidak memiliki izin <strong>Lihat leads</strong>.</p>
      </header>
    )
  }
  const notice = notices[(await searchParams).status ?? '']
  const canWrite = can(actor, 'crm.write')

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">Calon klien</p>
        <h1>Calon klien</h1>
        <p className="studio-muted">
          Pesan dari formulir Hubungi Kami, terbaru di atas. {result.newCount ? <strong>{result.newCount} baru belum dihubungi.</strong> : 'Semua sudah dihubungi.'} Data ini bersifat pribadi: jangan dibagikan di luar tim.
        </p>
        <HelpLink section="calon-klien" />
      </header>
      {notice ? <p className={`studio-notice ${notice.tone === "error" ? "is-error" : "is-ok"}`} role="status">{notice.text}</p> : null}
      {result.leads.length ? (
        <ul className="studio-leads">
          {result.leads.map((lead) => (
            <li key={lead.id} className={`studio-card studio-lead${lead.status === 'new' ? ' is-new' : ''}`}>
              <div className="studio-lead-head">
                <div>
                  <h2 className="studio-card-title">{lead.name}{lead.organization ? <span className="studio-muted"> · {lead.organization}</span> : null}</h2>
                  <p className="studio-muted">{formatDate(lead.created_at)} · {lead.locale === 'en' ? 'English' : 'Indonesia'}</p>
                </div>
                <span className={`studio-badge${lead.status === 'new' ? ' is-new' : ''}`}>{statusLabels[lead.status] ?? lead.status}</span>
              </div>
              <dl className="studio-lead-contact">
                <div><dt>WhatsApp</dt><dd><a href={whatsappLink(lead.whatsapp)} target="_blank" rel="noopener noreferrer">{lead.whatsapp}</a></dd></div>
                {lead.email ? <div><dt>Email</dt><dd><a href={`mailto:${lead.email}`}>{lead.email}</a></dd></div> : null}
                {lead.services.length ? <div><dt>Layanan</dt><dd>{lead.services.map((key) => serviceLabels[key] ?? key).join(', ')}</dd></div> : null}
              </dl>
              <p className="studio-lead-message">{lead.message}</p>
              {canWrite && lead.status === 'new' ? (
                <form action={markLeadContactedAction}>
                  <input type="hidden" name="leadId" value={lead.id} />
                  <button className="studio-button secondary" type="submit">Tandai sudah dihubungi</button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="studio-card">
          <p className="studio-muted">Belum ada pesan. Pesan dari halaman Hubungi Kami akan muncul di sini.</p>
        </div>
      )}
    </>
  )
}
