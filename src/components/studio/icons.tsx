import type { ReactNode } from 'react'

// Small line icons for the studio shell (A02). Decorative: labels carry the meaning.
const paths: Record<string, ReactNode> = {
  content: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
  hero: <><rect x="3.5" y="4.5" width="17" height="15" rx="1.5" /><path d="M3.5 13.5h17M7 17h6" /></>,
  works: <><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" /><rect x="4" y="13" width="7" height="7" rx="1" /><rect x="13" y="13" width="7" height="7" rx="1" /></>,
  media: <><rect x="3.5" y="5" width="17" height="14" rx="1.5" /><circle cx="9" cy="10" r="1.75" /><path d="m4 17 5-4.5 3.5 3 3-2.5 4.5 4" /></>,
  services: <><path d="m12 4 8 4-8 4-8-4 8-4Z" /><path d="m4 12 8 4 8-4" /><path d="m4 16 8 4 8-4" /></>,
  process: <><circle cx="6" cy="6" r="2" /><circle cx="6" cy="18" r="2" /><path d="M6 8v8" /><path d="M11 6h9M11 18h9M11 12h6" /></>,
  studio: <><circle cx="8.5" cy="9" r="3" /><circle cx="15.5" cy="9" r="3" /><path d="M3 19c.6-3 2.7-4.7 5.5-4.7S13.4 16 14 19" /><path d="M14.5 14.4c2.6.1 4.4 1.7 5 4.6" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" /></>,
  clients: <><rect x="3.5" y="6" width="7" height="5" rx="1" /><rect x="13.5" y="6" width="7" height="5" rx="1" /><rect x="3.5" y="14" width="7" height="5" rx="1" /><rect x="13.5" y="14" width="7" height="5" rx="1" /></>,
  quote: <><path d="M5 18c2.5-1 4-3.2 4-6.5V7H5v5h3" /><path d="M14 18c2.5-1 4-3.2 4-6.5V7h-4v5h3" /></>,
  article: <><path d="M6 3.5h9l3.5 3.5v13.5H6z" /><path d="M14.5 3.5V7.5h4M9 11h6.5M9 14.5h6.5M9 18h4" /></>,
  tag: <><path d="M4 12.5 11.5 5H19v7.5L11.5 20 4 12.5Z" /><path d="M9 15l4-4" /></>,
  price: <><path d="M4 12.5 11.5 5H19v7.5L11.5 20 4 12.5Z" /><circle cx="15" cy="9" r="1.25" /></>,
  home: <><path d="M4 11.5 12 5l8 6.5" /><path d="M6 10v9h12v-9" /><path d="M10 19v-5h4v5" /></>,
  roles: <><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>,
  users: <><circle cx="9" cy="8" r="3.25" /><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.2c2.3.1 4 1.6 4.5 4.3" /></>,
  leads: <><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A1.5 1.5 0 0 1 4 14.5z" /><path d="M8.5 9h7M8.5 12h4" /></>,
  audit: <><rect x="5" y="3.5" width="14" height="17" rx="1.5" /><path d="M8.5 8h7M8.5 12h7M8.5 16h4" /></>,
  user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6" /></>,
  key: <><circle cx="8" cy="15" r="4" /><path d="m11 12 8-8M16 7l2 2M14 9l2 2" /></>,
  external: <><path d="M14 4h6v6" /><path d="M20 4 11 13" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  logout: <><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 16 6 12l4-4M6 12h10" /></>,
  collapse: <><rect x="3.5" y="4.5" width="17" height="15" rx="1.5" /><path d="M9 4.5v15M15 10l-2 2 2 2" /></>,
  expand: <><rect x="3.5" y="4.5" width="17" height="15" rx="1.5" /><path d="M9 4.5v15M13 10l2 2-2 2" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  sun: <><circle cx="12" cy="12" r="3.25" /><path d="M12 2.5v2M12 19.5v2M4.5 12h-2M21.5 12h-2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" /></>,
  moon: <path d="M20.4 14.4A8.6 8.6 0 0 1 9.6 3.6 8.65 8.65 0 1 0 20.4 14.4Z" />,
  help: <><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.7" /><path d="M12 17h.01" /></>,
  chevron: <path d="m7 10 5 5 5-5" />,
  search: <><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  enter: <path d="M19 6v5a3 3 0 0 1-3 3H6m0 0 3.5-3.5M6 14l3.5 3.5" />,
}

export type StudioIconName = keyof typeof paths

export function StudioIcon({ name }: { name: string }) {
  return (
    <svg className="studio-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {paths[name] ?? null}
    </svg>
  )
}
