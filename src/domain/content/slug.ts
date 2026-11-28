// A page address (slug) suggested from a title (Adi, 2026-11-28): lower case,
// no accents, words joined by hyphens, at most `max` characters, cut at a
// word. "&" reads as "dan" (Indonesian) or "and" (English).
export function slugify(text: string, locale: 'id' | 'en' = 'id', max = 90): string {
  const words = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, locale === 'en' ? ' and ' : ' dan ')
    .replace(/['’]/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
  let slug = ''
  for (const word of words) {
    const next = slug ? `${slug}-${word}` : word
    if (next.length > max) break
    slug = next
  }
  return slug || words.join('-').slice(0, max)
}
