import Link from 'next/link'

// Contextual help (A02/C01): every studio page links to its Panduan section.
export function HelpLink({ section }: { section: string }) {
  return (
    <Link className="studio-help-link" href={`/studio/panduan#${section}`}>
      <span aria-hidden="true">?</span> Cara pakai halaman ini
    </Link>
  )
}
