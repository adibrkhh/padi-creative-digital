import { siteContent } from '@/content/site'
import { NotFoundContent } from '@/components/site/not-found-content'

// Branded 404 inside the locale layout (header and footer stay). Next.js
// gives not-found pages no route params, so both languages' contact
// details are loaded here and the client part picks the visitor's locale.
export default async function LocaleNotFound() {
  const [id, en] = await Promise.all([siteContent.getFooter('id'), siteContent.getFooter('en')])
  return <NotFoundContent contacts={{ id: id.contactMethods, en: en.contactMethods }} />
}
