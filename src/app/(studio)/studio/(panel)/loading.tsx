// Shown instantly while a studio page loads on the server (A02).
export default function StudioLoading() {
  return (
    <div className="studio-loading" role="status" aria-live="polite">
      <span className="studio-sr-only">Memuat…</span>
      <div className="studio-skeleton is-kicker" />
      <div className="studio-skeleton is-title" />
      <div className="studio-skeleton is-card" />
      <div className="studio-skeleton is-card" />
    </div>
  )
}
