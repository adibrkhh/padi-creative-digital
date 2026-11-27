import Link from 'next/link'
import { can } from '@/domain/access'
import { CrmSearchInput } from '@/components/studio/crm-search-input'
import { HelpLink } from '@/components/studio/help-link'
import { LeadDetail, leadNotices } from '@/components/studio/lead-detail'
import { LeadDrawer } from '@/components/studio/lead-drawer'
import { formatDateTime, formatWhatsApp, pipeline, serviceLabels, statusLabel } from '@/components/studio/crm-labels'
import { accessPool } from '@/server/access/payload-access'
import { getLead, listLeads } from '@/server/crm/leads'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { addLeadNoteAction, changeLeadStatusAction } from './actions'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'CRM' }

// CRM (P04 + PRD 13 pipeline): every enquiry from the website in one place,
// filtered by stage and searchable. Contact details are personal data: only
// crm.read sees this page (checked again in the query).
export default async function StudioCrmPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const params = await searchParams
  const stage = pipeline.some((item) => item.status === params.tahap) ? params.tahap : undefined
  const query = (params.cari ?? '').slice(0, 80)
  const db = accessPool(payload)
  const [result, opened] = await Promise.all([
    listLeads(db, actor, { status: stage, query }),
    params.lihat ? getLead(db, actor, params.lihat) : Promise.resolve(null),
  ])
  if (!result.ok) {
    return (
      <header className="studio-page-header">
        <p className="studio-kicker">CRM</p>
        <h1>Akses ditolak</h1>
        <p>Akun Anda tidak memiliki izin <strong>Lihat leads</strong>.</p>
      </header>
    )
  }
  // Builds a list address. A field left out keeps its current value; null
  // clears it ("Semua" clears the stage, "Hapus pencarian" the search).
  const listHref = ({ status, search, open }: { status?: string | null; search?: string | null; open?: string } = {}) => {
    const params = new URLSearchParams()
    const nextStage = status === undefined ? stage : status
    const nextSearch = search === undefined ? query : search
    if (nextStage) params.set('tahap', nextStage)
    if (nextSearch) params.set('cari', nextSearch)
    if (open) params.set('lihat', open)
    const text = params.toString()
    return text ? `/studio/crm?${text}` : '/studio/crm'
  }
  const tabHref = (status: string | null) => listHref({ status })
  const context = { tahap: stage, cari: query || undefined }
  // "Batalkan" right after a change: back to the stage it came from.
  const undoFrom = opened?.ok && params.status === 'changed' && params.from && params.from !== opened.lead.status ? params.from : null

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">CRM</p>
        <h1>Calon klien</h1>
        <p className="studio-muted">
          Semua pesan dari formulir Hubungi Kami, dari masuk sampai deal. {result.counts.new ? <strong>{result.counts.new} baru belum dihubungi.</strong> : 'Tidak ada pesan baru.'} Data ini bersifat pribadi: jangan dibagikan di luar tim.
        </p>
        <HelpLink section="crm" />
      </header>

      <nav className="studio-tabs" aria-label="Tahap">
        <Link href={tabHref(null)} aria-current={!stage ? 'page' : undefined}>Semua <span className="studio-tab-count">{result.counts.all}</span></Link>
        {pipeline.map((item) => (
          <Link key={item.status} href={tabHref(item.status)} aria-current={stage === item.status ? 'page' : undefined}>
            {item.label} <span className={`studio-tab-count${item.status === 'new' && result.counts.new ? ' is-new' : ''}`}>{result.counts[item.status]}</span>
          </Link>
        ))}
      </nav>

      <form className="studio-filter" method="get" role="search">
        {stage ? <input type="hidden" name="tahap" value={stage} /> : null}
        <label className="studio-field">Cari
          <CrmSearchInput key={query} defaultValue={query} clearHref={listHref({ search: null })} />
        </label>
        <button className="studio-button secondary" type="submit">Cari</button>
        {query ? <Link className="studio-button secondary" href={listHref({ search: null })}>Hapus pencarian</Link> : null}
      </form>

      {result.leads.length ? (
        <div className="studio-table-wrap">
          <table className="studio-table studio-crm-table">
            <thead>
              <tr><th scope="col">Calon klien</th><th scope="col">Layanan</th><th scope="col">Tahap</th><th scope="col">Masuk (WIB)</th></tr>
            </thead>
            <tbody>
              {result.leads.map((lead) => (
                <tr key={lead.id} className={[lead.status === 'new' ? 'is-new' : '', opened?.ok && opened.lead.id === lead.id ? 'is-open' : ''].filter(Boolean).join(' ') || undefined}>
                  <td data-label="Calon klien">
                    <Link className="studio-crm-name" href={listHref({ open: lead.id })} scroll={false}>{lead.name}</Link>
                    <span className="studio-muted studio-break">{[lead.organization, formatWhatsApp(lead.whatsapp)].filter(Boolean).join(' · ')}</span>
                  </td>
                  <td data-label="Layanan">
                    {lead.services.length ? lead.services.map((key) => serviceLabels[key] ?? key).join(', ') : <span className="studio-muted">—</span>}
                    {lead.source === 'pricing' ? <span className="studio-muted studio-break">Penawaran{lead.package ? `: ${lead.package}` : ''}</span> : null}
                  </td>
                  <td data-label="Tahap"><span className={`studio-badge studio-stage-badge is-${lead.status}`}>{statusLabel(lead.status)}</span></td>
                  <td data-label="Masuk">{formatDateTime(lead.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="studio-card">
          <p className="studio-muted">
            {query || stage ? 'Tidak ada calon klien yang cocok.' : 'Belum ada pesan. Pesan dari halaman Hubungi Kami dan permintaan penawaran dari halaman Harga akan muncul di sini.'}
          </p>
        </div>
      )}

      {opened ? (
        <LeadDrawer closeHref={listHref()}>
          {opened.ok ? (
            <LeadDetail
              lead={opened.lead}
              events={opened.events}
              notes={opened.notes}
              canWrite={can(actor, 'crm.write')}
              notice={leadNotices[params.status ?? '']}
              undoFrom={undoFrom}
              context={context}
              changeStatus={changeLeadStatusAction}
              addNote={addLeadNoteAction}
            />
          ) : (
            <div className="studio-lead-detail">
              <h2 className="studio-lead-detail-title" id="lead-drawer-title">Calon klien tidak ditemukan</h2>
              <p className="studio-muted">Mungkin alamatnya salah. Tutup panel ini untuk kembali ke daftar.</p>
            </div>
          )}
        </LeadDrawer>
      ) : null}
    </>
  )
}
