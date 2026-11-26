import { GuideBrowser } from '@/components/studio/guide-browser'
import { guideFaq, guideGlossary, guideSections } from '@/components/studio/guide-content'
import { requireCmsEnabled, requireSubject, studioPayload } from '@/server/studio/runtime'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Panduan' }

// Panduan (help centre): what each menu is for and how to use it.
export default async function StudioGuidePage() {
  requireCmsEnabled()
  await requireSubject(await studioPayload())
  return (
    <>
      <header className="studio-page-header">
        <p className="studio-kicker">Panduan</p>
        <h1>Panduan PAdi Studio</h1>
        <p className="studio-muted">Fungsi setiap menu dan langkah memakainya. Ketik kata kunci untuk mencari, atau pilih dari daftar isi.</p>
      </header>
      <GuideBrowser sections={guideSections} faq={guideFaq} glossary={guideGlossary} />
    </>
  )
}
