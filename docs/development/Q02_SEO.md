# Q02a — Technical SEO (sitemap, robots, structured data)

Status: implemented on `feature/q02-seo`; awaiting Adi's review. PRD 17 (SEO
& bilingual). Adi: "sudah migrate lanjut" (2026-11-27) after O01.

- **Indexing switch:** every page says `noindex` and `robots.txt`
  disallows everything until launch. Indexing turns on only when the
  Production deployment has `SITE_INDEXING=1` (Vercel environment variable,
  set at launch with Adi's approval, together with the final `APP_URL`
  domain). Previews and staging can never be indexed.
- **robots.txt** after launch: allow the site, disallow `/studio` and
  `/api` (access is still enforced by sign-in), point to the sitemap.
- **sitemap.xml:** home, Work, Insights, Pricing, Contact, Privacy and Terms
  in both languages with `hreflang` alternates and `x-default` (Indonesian),
  plus published projects and reviewed articles per language. DEMO entries
  never appear. Refreshed hourly.
- **Metadata:** `metadataBase` from `APP_URL` (absolute canonical and Open
  Graph URLs), canonical on the homepage, `x-default` on every page with
  alternates, Open Graph site name and locale.
- **Structured data (JSON-LD):** `Organization` on the homepage (name,
  approved description, uploaded logo, verified social accounts only),
  `Article` on reviewed articles (headline, description, cover, date,
  author, section, publisher) and `CreativeWork` on projects. Nothing for
  DEMO content; no ratings, prices or claims are invented. Text is escaped
  so it cannot break out of the script tag.

At launch (Q03, needs approval): set `APP_URL` to the final domain and
`SITE_INDEXING=1` on Vercel Production, then submit the sitemap in Google
Search Console.

Tests: `tests/foundation/seo.test.ts` (origin, switch, escaping),
`tests/browser/seo.spec.ts` (robots before launch, sitemap content without
DEMO, Organization data, noindex, x-default, no data on DEMO pages). Local
check with the CMS: sitemap lists real projects and articles; Article and
CreativeWork data render.
