import { redirect } from 'next/navigation'
import { WorkLivePreview } from '@/components/work/work-live-preview'
import { homepageContent } from '@/content/homepage'
import { can } from '@/domain/access'
import { workCopy } from '@/lib/i18n/work'
import { currentSubject, requireCmsEnabled, studioPayload } from '@/server/studio/runtime'

// P07 (Adi, 2026-12-10): the live preview beside the Karya form in the
// content panel (Payload Live Preview). Editors with content.read only; the
// form data itself is checked again by ./data on every change.
export const dynamic = 'force-dynamic'

export default async function WorkLivePreviewPage({ searchParams }: { searchParams: Promise<{ locale?: string }> }) {
  requireCmsEnabled()
  const subject = await currentSubject(await studioPayload())
  if (!subject || !subject.active) redirect('/studio/login')
  if (!can(subject, 'content.read')) redirect('/studio?status=forbidden')
  const locale = (await searchParams).locale === 'en' ? 'en' : 'id'
  const [works, expertise] = await Promise.all([homepageContent.getSelectedWorks(locale), homepageContent.getExpertiseSection(locale)])
  return (
    <WorkLivePreview
      locale={locale}
      pillars={expertise.pillars.map(({ key, title }) => ({ key, title }))}
      labels={{ kicker: works.kicker, heading: works.heading, soundLabel: works.soundLabel, viewProjectLabel: works.viewProjectLabel, view: workCopy[locale].view, portfolio: workCopy[locale].title, formats: { video: workCopy[locale].video, photo: workCopy[locale].photo, design: workCopy[locale].design } }}
    />
  )
}
