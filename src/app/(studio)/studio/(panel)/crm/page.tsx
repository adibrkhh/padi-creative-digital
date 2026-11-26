import Link from 'next/link'
import { HelpLink } from '@/components/studio/help-link'
import { formatDateTime, formatWhatsApp, pipeline, serviceLabels, statusLabel } from '@/components/studio/crm-labels'
import { accessPool } from '@/server/access/payload-access'
import { listLeads } from '@/server/crm/leads'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'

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
  const result = await listLeads(accessPool(payload), actor, { status: stage, query })
  if (!result.ok) {
    return (
      <header className="studio-page-header">
        <p className="studio-kicker">CRM</p>
        <h1>Akses ditolak</h1>
        <p>Akun Anda tidak memiliki izin <strong>Lihat leads</strong>.</p>
      </header>
    )
  }
  const tabHref = (status?: string) => {
    const search = new URLSearchParams()
    if (status) search.set('tahap', status)
    if (query) search.set('cari', query)
    const text = search.toString()
    return text ? `/studio/crm?${text}` : '/studio/crm'
  }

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
        <Link href={tabHref()} aria-current={!stage ? 'page' : undefined}>Semua <span className="studio-tab-count">{result.counts.all}</span></Link>
        {pipeline.map((item) => (
          <Link key={item.status} href={tabHref(item.status)} aria-current={stage === item.status ? 'page' : undefined}>
            {item.label} <span className={`studio-tab-count${item.status === 'new' && result.counts.new ? ' is-new' : ''}`}>{result.counts[item.status]}</span>
          </Link>
        ))}
      </nav>

      <form className="studio-filter" method="get" role="search">
        {stage ? <input type="hidden" name="tahap" value={stage} /> : null}
        <label className="studio-field">Cari
          <input name="cari" type="search" defaultValue={query} placeholder="Nama, usaha, email, atau nomor WhatsApp" />
        </label>
        <button className="studio-button secondary" type="submit">Cari</button>
        {query ? <Link className="studio-button secondary" href={tabHref(stage)}>Hapus pencarian</Link> : null}
      </form>

      {result.leads.length ? (
        <div className="studio-table-wrap">
          <table className="studio-table studio-crm-table">
            <thead>
              <tr><th scope="col">Calon klien</th><th scope="col">Layanan</th><th scope="col">Tahap</th><th scope="col">Masuk (WIB)</th></tr>
            </thead>
            <tbody>
              {result.leads.map((lead) => (
                <tr key={lead.id} className={lead.status === 'new' ? 'is-new' : undefined}>
                  <td data-label="Calon klien">
                    <Link className="studio-crm-name" href={`/studio/crm/${lead.id}`}>{lead.name}</Link>
                    <span className="studio-muted studio-break">{[lead.organization, formatWhatsApp(lead.whatsapp)].filter(Boolean).join(' · ')}</span>
                  </td>
                  <td data-label="Layanan">{lead.services.length ? lead.services.map((key) => serviceLabels[key] ?? key).join(', ') : <span className="studio-muted">—</span>}</td>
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
            {query || stage ? 'Tidak ada calon klien yang cocok.' : 'Belum ada pesan. Pesan dari halaman Hubungi Kami akan muncul di sini.'}
          </p>
        </div>
      )}
    </>
  )
}
