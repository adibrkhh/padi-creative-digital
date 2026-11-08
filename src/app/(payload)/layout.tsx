import type { ReactNode } from 'react'

// No CMS initialization while these routes are disabled in F01.
// The dormant integration lives in content/adapters/payload/admin-layout.tsx.
export default function PayloadLayout({ children }: { children: ReactNode }) {
  return <html lang="id"><body>{children}</body></html>
}
