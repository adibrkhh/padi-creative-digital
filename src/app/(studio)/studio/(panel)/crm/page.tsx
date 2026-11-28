import Link from 'next/link'
import { can } from '@/domain/access'
import { CrmSearchInput } from '@/components/studio/crm-search-input'
import { HelpLink } from '@/components/studio/help-link'
import { LeadDetail, leadNotices } from '@/components/studio/lead-detail'
import { LeadDrawer } from '@/components/studio/lead-drawer'
import type { CrmContext } from '@/components/studio/crm-context'
import { formatDateTime, formatWhatsApp, pipeline, priorityLabels, serviceLabels, statusLabel } from '@/components/studio/crm-labels'
import { accessPool } from '@/server/access/payload-access'
import { getLead, listCrmTeam, listLeads, type LeadRow } from '@/server/crm/leads'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'
import { addLeadNoteAction, assignLeadAction, changeLeadStatusAction, deleteLeadAction, setLeadPriorityAction } from './actions'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'CRM' }

// CRM (P04 + O01, PRD 13 pipeline): every enquiry from the website in one
// place, as a list or a board by stage, filtered by stage, source, person
// responsible and priority, and searchable. Contact details are personal
// data: only crm.read sees this page (checked again in the query).
export default async function StudioCrmPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  requireCmsEnabled()
  const payload = await studioPayload()
  const actor = await requireSubject(payload)
  const params = await searchParams
  const board = params.tampilan === 'papan'
  // On the board every stage is a column, so the stage tab does not apply.
  const stage = !board && pipeline.some((item) => item.status === params.tahap) ? params.tahap : undefined
  const query = (params.cari ?? '').slice(0, 80)
  const source = params.sumber === 'contact' || params.sumber === 'pricing' ? params.sumber : undefined
  const owner = params.pj && /^(me|none|[1-9]\d{0,9})$/.test(params.pj) ? params.pj : undefined
  const priority = params.prioritas === 'high' || params.prioritas === 'normal' || params.prioritas === 'low' ? params.prioritas : undefined
  const db = accessPool(payload)
  const [result, opened, team] = await Promise.all([
    listLeads(db, actor, { status: stage, query, source, assignee: owner, priority, limit: board ? 500 : 200 }),
    params.lihat ? getLead(db, actor, params.lihat) : Promise.resolve(null),
    listCrmTeam(db, actor),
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
  const context: CrmContext = { tahap: stage, cari: query || undefined, sumber: source, pj: owner, prioritas: priority, tampilan: board ? 'papan' : undefined }
  // Builds a list address. A key left out keeps its current value; null
  // clears it ("Semua" clears the stage, "Hapus pencarian" the search).
  const listHref = (changes: Partial<Record<keyof CrmContext, string | null>> & { open?: string } = {}) => {
    const next = new URLSearchParams()
    for (const key of ['tahap', 'cari', 'sumber', 'pj', 'prioritas', 'tampilan'] as const) {
      const value = key in changes ? changes[key] : context[key]
      if (value) next.set(key, value)
    }
    if (changes.open) next.set('lihat', changes.open)
    const text = next.toString()
    return text ? `/studio/crm?${text}` : '/studio/crm'
  }
  const filtered = Boolean(query || source || owner || priority)
  // "Batalkan" right after a change: back to the stage it came from.
  const undoFrom = opened?.ok && params.status === 'changed' && params.from && params.from !== opened.lead.status ? params.from : null
  const isOpen = (lead: LeadRow) => opened?.ok && opened.lead.id === lead.id
  const ownerLabel = (lead: LeadRow) => lead.assignee ?? 'Belum ada'
  const priorityBadge = (lead: LeadRow) => (lead.priority === 'normal' ? null : <span className={`studio-badge studio-priority is-${lead.priority}`}>{priorityLabels[lead.priority]}</span>)

  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">CRM</p>
        <h1>Calon klien</h1>
        <p className="studio-muted">
          Semua pesan dari formulir Hubungi Kami dan permintaan penawaran dari halaman Harga, dari masuk sampai deal. {result.counts.new ? <strong>{result.counts.new} baru belum dihubungi.</strong> : 'Tidak ada pesan baru.'} Data ini bersifat pribadi: jangan dibagikan di luar tim.
        </p>
        <HelpLink section="crm" />
      </header>

      {params.status === 'deleted' && !opened ? (
        <div className="studio-notice is-ok studio-crm-notice" role="status"><span>Data calon klien sudah dihapus permanen. Kejadiannya tercatat di Audit log.</span></div>
      ) : null}

      <div className="studio-crm-toolbar">
        <nav className="studio-segmented" aria-label="Tampilan">
          <Link href={listHref({ tampilan: null })} aria-current={!board ? 'page' : undefined}>Daftar</Link>
          <Link href={listHref({ tampilan: 'papan', tahap: null })} aria-current={board ? 'page' : undefined}>Papan</Link>
        </nav>
      </div>

      {!board ? (
        <nav className="studio-tabs" aria-label="Tahap">
          <Link href={listHref({ tahap: null })} aria-current={!stage ? 'page' : undefined}>Semua <span className="studio-tab-count">{result.counts.all}</span></Link>
          {pipeline.map((item) => (
            <Link key={item.status} href={listHref({ tahap: item.status })} aria-current={stage === item.status ? 'page' : undefined}>
              {item.label} <span className={`studio-tab-count${item.status === 'new' && result.counts.new ? ' is-new' : ''}`}>{result.counts[item.status]}</span>
            </Link>
          ))}
        </nav>
      ) : null}

      <form className="studio-filter studio-crm-filters" method="get" role="search">
        {stage ? <input type="hidden" name="tahap" value={stage} /> : null}
        {board ? <input type="hidden" name="tampilan" value="papan" /> : null}
        <label className="studio-field">Cari
          <CrmSearchInput key={query} defaultValue={query} clearHref={listHref({ cari: null })} />
        </label>
        <label className="studio-field">Sumber
          <select name="sumber" defaultValue={source ?? ''}>
            <option value="">Semua</option>
            <option value="contact">Hubungi Kami</option>
            <option value="pricing">Halaman Harga</option>
          </select>
        </label>
        <label className="studio-field">Penanggung jawab
          <select name="pj" defaultValue={owner ?? ''}>
            <option value="">Semua</option>
            <option value="me">Saya</option>
            <option value="none">Belum ada</option>
            {team.filter((member) => member.id !== String(actor.userId)).map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
          </select>
        </label>
        <label className="studio-field">Prioritas
          <select name="prioritas" defaultValue={priority ?? ''}>
            <option value="">Semua</option>
            <option value="high">Tinggi</option>
            <option value="normal">Normal</option>
            <option value="low">Rendah</option>
          </select>
        </label>
        <button className="studio-button secondary" type="submit">Terapkan</button>
        {filtered ? <Link className="studio-button secondary" href={listHref({ cari: null, sumber: null, pj: null, prioritas: null })}>Hapus filter</Link> : null}
      </form>

      {board ? (
        <div className="studio-board" aria-label="Papan tahap calon klien">
          {pipeline.map((column) => {
            const leads = result.leads.filter((lead) => lead.status === column.status)
            return (
              <section key={column.status} className="studio-board-column" aria-labelledby={`board-${column.status}`}>
                <h2 id={`board-${column.status}`} className="studio-board-title">
                  <span className={`studio-badge studio-stage-badge is-${column.status}`}>{column.label}</span>
                  <span className="studio-tab-count">{leads.length}</span>
                </h2>
                {leads.length ? (
                  <ul className="studio-board-cards">
                    {leads.map((lead) => (
                      <li key={lead.id} className={`studio-board-card${isOpen(lead) ? ' is-open' : ''}`}>
                        <Link className="studio-crm-name" href={listHref({ open: lead.id })} scroll={false}>{lead.name}</Link>
                        {lead.organization ? <span className="studio-muted">{lead.organization}</span> : null}
                        <span className="studio-muted">{lead.services.map((key) => serviceLabels[key] ?? key).join(', ')}</span>
                        {lead.source === 'pricing' ? <span className="studio-muted">Penawaran{lead.package ? `: ${lead.package}` : ''}</span> : null}
                        <span className="studio-board-meta">
                          {priorityBadge(lead)}
                          <span className="studio-muted">{ownerLabel(lead)} · {formatDateTime(lead.created_at)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : <p className="studio-muted studio-board-empty">Kosong</p>}
              </section>
            )
          })}
        </div>
      ) : result.leads.length ? (
        <div className="studio-table-wrap">
          <table className="studio-table studio-crm-table">
            <thead>
              <tr><th scope="col">Calon klien</th><th scope="col">Layanan</th><th scope="col">Tahap</th><th scope="col">Penanggung jawab</th><th scope="col">Masuk (WIB)</th></tr>
            </thead>
            <tbody>
              {result.leads.map((lead) => (
                <tr key={lead.id} className={[lead.status === 'new' ? 'is-new' : '', isOpen(lead) ? 'is-open' : ''].filter(Boolean).join(' ') || undefined}>
                  <td data-label="Calon klien">
                    <Link className="studio-crm-name" href={listHref({ open: lead.id })} scroll={false}>{lead.name}</Link> {priorityBadge(lead)}
                    <span className="studio-muted studio-break">{[lead.organization, formatWhatsApp(lead.whatsapp)].filter(Boolean).join(' · ')}</span>
                  </td>
                  <td data-label="Layanan">
                    {lead.services.length ? lead.services.map((key) => serviceLabels[key] ?? key).join(', ') : <span className="studio-muted">—</span>}
                    {lead.source === 'pricing' ? <span className="studio-muted studio-break">Penawaran{lead.package ? `: ${lead.package}` : ''}</span> : null}
                  </td>
                  <td data-label="Tahap"><span className={`studio-badge studio-stage-badge is-${lead.status}`}>{statusLabel(lead.status)}</span></td>
                  <td data-label="Penanggung jawab">{lead.assignee ?? <span className="studio-muted">Belum ada</span>}</td>
                  <td data-label="Masuk">{formatDateTime(lead.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="studio-card">
          <p className="studio-muted">
            {filtered || stage ? 'Tidak ada calon klien yang cocok.' : 'Belum ada pesan. Pesan dari halaman Hubungi Kami dan permintaan penawaran dari halaman Harga akan muncul di sini.'}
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
              canDelete={can(actor, 'crm.delete')}
              notice={leadNotices[params.status ?? '']}
              undoFrom={undoFrom}
              context={context}
              team={team}
              changeStatus={changeLeadStatusAction}
              addNote={addLeadNoteAction}
              assign={assignLeadAction}
              setPriority={setLeadPriorityAction}
              deleteLead={deleteLeadAction}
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
