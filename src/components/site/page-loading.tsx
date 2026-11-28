// Shown at once while a list or detail page loads on the server (Adi,
// 2026-11-28: a click on "Artikel" or "Lihat semua artikel" looked like it
// did nothing until the page arrived). A calm skeleton in the page's place;
// screen readers hear that the page is loading.
export function PageLoading({ variant = 'list' }: { variant?: 'list' | 'article' }) {
  return (
    <main id="main-content" className="site-container page-loading" aria-busy="true">
      <p className="sr-only" role="status">Memuat… / Loading…</p>
      <div className="page-loading-line is-kicker" />
      <div className="page-loading-line is-title" />
      <div className="page-loading-line is-text" />
      {variant === 'list' ? (
        <div className="page-loading-grid">
          {[0, 1, 2].map((key) => (
            <div key={key} className="page-loading-card">
              <div className="page-loading-cover" />
              <div className="page-loading-line is-text" />
              <div className="page-loading-line is-short" />
            </div>
          ))}
        </div>
      ) : (
        <div className="page-loading-cover is-wide" />
      )}
    </main>
  )
}
