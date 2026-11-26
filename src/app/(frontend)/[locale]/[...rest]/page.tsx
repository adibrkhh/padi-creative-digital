import { notFound } from 'next/navigation'

// Any address under /{locale} without its own page (including pages that
// are planned but not built yet, such as /contact or /work) shows the
// branded, localized 404 page with the site header and footer.
export default function UnknownPage() {
  notFound()
}
