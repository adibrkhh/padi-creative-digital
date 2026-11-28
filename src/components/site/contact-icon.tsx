import { brandIconPaths } from './brand-icon-paths'

// C05: the icon in front of a contact method or social account (footer and
// /contact), like the footers of major Indonesian brands. Decorative: the
// link keeps its name for screen readers through visible text or a hidden
// label next to it.
export function ContactIcon({ name }: { name: string }) {
  const common = { className: 'contact-icon', viewBox: '0 0 24 24', width: 18, height: 18, 'aria-hidden': true, focusable: false } as const
  if (name === 'email') {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    )
  }
  const path = brandIconPaths[name]
  if (path) {
    return (
      <svg {...common} fill="currentColor">
        <path d={path} />
      </svg>
    )
  }
  // Platforms without a brand icon (e.g. LinkedIn): a generic link.
  return (
    <svg {...common} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
    </svg>
  )
}
