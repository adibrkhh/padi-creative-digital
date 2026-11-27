# P03 — Insights pages

Status: implemented on `feature/p03-insights` (stacked on
`feature/c03b-articles`); awaiting Adi's review. PRD 10 (Insights), PRD 17
(SEO), AGENTS rules 4, 8 and 14. Adi: "okay lanjut" (2026-11-27) after C03b.

## Pages

- **`/{locale}/insights`**: published, reviewed articles of that language,
  newest first, 9 per page (`?page=2`), with a category filter
  (`?category=slug`) that lists only categories that have articles. Phones
  get the compact list (16:10 thumbnail beside category and title); the
  filter row scrolls sideways with a soft edge. Empty states for "no
  articles yet" and an empty category.
- **`/{locale}/insights/{slug}`**: back link, category (links to the
  filtered list), title, excerpt, author and date (when set), cover, the
  body and up to three related articles (same category first, then the
  latest). Each language has its own slug: a slug of the other language
  redirects to this language's version (so the language switch works), and
  `hreflang` alternates point to both versions only when both are
  published and reviewed. Title and description use the SEO fields when
  filled. Unknown or malformed slugs return 404.

## Content and safety

- CMS-neutral contract `src/content/contracts/insights.ts`; the Payload
  adapter maps Lexical rich text into plain blocks (paragraph, H2/H3, list,
  quote, image, divider; bold/italic/underline; links). The page renders
  them as semantic HTML: no CMS HTML is injected, links are limited to
  http(s), mailto, tel and site paths (others keep their text, unlinked),
  internal links go to the same-language article.
- Visitor access only (published + reviewed for that language, no locale
  fallback), cached with the homepage tag that every article change
  refreshes.
- Without reviewed CMS articles: the four labelled DEMO articles (with a
  short DEMO body and a DEMO notice) in development/staging, nothing in
  Production (empty state). No author, date or advice is invented.
- The intro line under "Artikel / Insights" is drafted copy awaiting
  review.

## Tests

`tests/foundation/insights-pages.test.ts` (link safety, rich-text mapping,
reviewed-only listing, DEMO only outside Production),
`tests/browser/insights-pages.spec.ts` (list, filter, article page,
related, 404; desktop/tablet/phone), boundary test (adapter loads Payload
lazily behind the CMS switch). Local end-to-end with the CMS: listing,
article, hreflang, language switch, cross-language redirect, 404, filter.

## Not in P03

Pagination numbers beyond previous/next, search, RSS, article structured
data (JSON-LD) and the sitemap (with PRD 17 launch work).
