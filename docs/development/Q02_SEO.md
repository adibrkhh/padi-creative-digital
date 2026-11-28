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

## Q02b — Content-Security-Policy and the robots header

Status: implemented on `feature/q02-csp`; awaiting Adi's review.

- **Content-Security-Policy** on every response (`src/lib/security/csp.ts`):
  scripts, styles, frames, workers and connections from this site only;
  images and video also from the private R2 storage the media route
  redirects to (`*.r2.cloudflarestorage.com`); `object-src 'none'`,
  `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'self'`;
  `upgrade-insecure-requests` on Vercel. Next.js and Payload emit inline
  bootstrap scripts, so `script-src` keeps `'unsafe-inline'` (nonces would
  force every page to render on each request); the policy still blocks
  scripts and frames from other sites. Previews also allow the Vercel
  toolbar; the dev server gets `'unsafe-eval'` and websockets.
- **X-Robots-Tag** now follows the launch switch (it was always `noindex`,
  which would have kept the site out of search after launch); `/studio` and
  `/api` stay `noindex` even after launch.
- Checked locally on a production build with the CMS: 25 pages (public
  site, studio, content panel including the article editor and search) load
  without a single CSP violation, and a test injection of a foreign script
  and frame is blocked and reported. After merge, open a page with images on
  the Preview to confirm media from R2 still load.
