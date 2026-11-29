# Architecture

Verified against the code on 2026-11-27 (branch `feature/z01-finalization`).
Requirements live in [PRD 16](prd/16_TECH_ARCHITECTURE.md); module rules in
[architecture/BOUNDARIES.md](architecture/BOUNDARIES.md).

## Stack

| Layer | Choice (exact versions in `package.json`) |
| --- | --- |
| Runtime | Node.js 24.22.1, npm 11.9.0 |
| Web framework | Next.js 16.4.5 App Router (Webpack), React 19.3.1, TypeScript 5.7 strict |
| Styling | Tailwind CSS 4.3 plus scoped CSS (`src/app/**.css`, design tokens) |
| CMS | Payload 3.93.0 with `@payloadcms/db-postgres` and Lexical rich text |
| Database | PostgreSQL (Neon, PostgreSQL 17 on Development; local and CI tests run 16/17) |
| Media storage | Cloudflare R2, private buckets, through `@payloadcms/storage-s3` |
| Validation | Zod 4 for environment variables; domain validators for leads and passwords |
| Hosting | Vercel (region `sin1`) |
| Translation | DeepL API Free (optional, editor assist only) |

## Route groups (`src/app`)

| Group | Routes | Purpose |
| --- | --- | --- |
| `(root)`, `robots.ts`, `sitemap.ts` | `/`, `/robots.txt`, `/sitemap.xml` | Language redirect (saved preference, else `/id`), SEO files |
| `(frontend)/[locale]` | `/id/...`, `/en/...` | Public site: home, `/work`, `/work/[slug]`, `/pricing`, `/insights`, `/insights/[slug]`, `/contact`, `/privacy`, `/terms`, branded 404 |
| `(studio)/studio` | `/studio/login`, `/studio`, `/studio/crm`, `/studio/akun`, `/studio/akses`, `/studio/audit`, `/studio/profil`, `/studio/panduan` | Custom studio (sign-in, CRM, accounts, roles, audit, profile, help) |
| `(payload)` | `/studio/konten/...`, `/api/...` | Payload admin (branded, Indonesian) and Payload REST API |

## Content: CMS-neutral contracts and adapters

The public pages never import Payload. Each content area has:

1. a **contract** in `src/content/contracts/` (homepage, site, work,
   insights, pricing): plain TypeScript shapes;
2. a **static adapter** in `src/content/adapters/static/`: approved PRD
   copy, plus DEMO/PENDING placeholders that appear only outside Production
   (`isDemoContentAllowed`);
3. a **Payload adapter** in `src/content/adapters/payload/`: reads published
   documents with visitor access (`overrideAccess: false`), maps them through
   pure, unit-tested mapping functions, and falls back to the static adapter
   when nothing is published or the CMS fails;
4. a **selection point** in `src/content/*.ts`:
   `isCmsEnabled() ? createPayloadX(static) : static`.

Reads are cached with `unstable_cache` and the `homepage` tag; Payload
`afterChange` hooks revalidate the tag, so a publish shows on the next page
load. Replacing the CMS means writing new adapters only (AGENTS rule 8).
`tests/foundation/boundaries.test.ts` enforces that only these adapters
import Payload.

## CRM and access: outside Payload

- **Access control** (`src/domain/access`, `src/server/access`): permission
  catalog, roles, per-user overrides, a protected owner and Super Admin role,
  database triggers that keep at least one active owner. Every Payload
  collection access function and every custom server action re-checks
  permissions on the server.
- **CRM** (`src/domain/crm`, `src/server/crm`): leads live in SQL tables
  (`crm_*`), not Payload collections. One intake service serves `/contact`
  and the `/pricing` quotation: validation, honeypot, idempotency key,
  rate limit (5 per 10 minutes per hashed client), consent version.
- **Studio** (`src/server/studio`, `src/components/studio`): server
  components and server actions for the CRM, accounts, roles, audit and the
  command palette (Ctrl/⌘ + K).

## Media

Uploads go to private R2. `/api/media/file/<name>` checks read access and
redirects (302) to a short-lived signed R2 URL. The browser shrinks photos
before upload (long side 2560 px, WebP); the server makes 480/1280 px WebP
sizes. Because the Next.js image optimizer rejects redirects, every image
from `/api/` (and every SVG) is rendered with `unoptimized`
(`src/lib/media-src.ts`).

## Environments and switches

| Switch | Effect |
| --- | --- |
| `CMS_ENABLED=1` | Turns on the CMS, studio and API. Ignored on Production (`src/lib/env/cms-switch.ts`) until activation is approved. |
| `APP_ENV` / `VERCEL_ENV` | DEMO and PENDING content only outside Production. |
| `SITE_INDEXING=1` + `VERCEL_ENV=production` | The only combination that allows indexing (robots.txt, meta robots, `X-Robots-Tag`, sitemap link). `/studio` and `/api` are never indexed. |

## Security headers (`next.config.ts`)

Content-Security-Policy (`src/lib/security/csp.ts`: same-origin scripts,
styles, frames and connections; images and media also from R2;
`object-src 'none'`), HSTS, `X-Content-Type-Options`, `Referrer-Policy`,
`X-Frame-Options: SAMEORIGIN`, `Permissions-Policy`, and `X-Robots-Tag`.

## Folder map

```
src/app/            routes (see above)
src/collections/    Payload collections: Users, Media, Projects, Clients,
                    Testimonials, Packages, Articles, ArticleCategories
src/globals/        Payload globals: Hero, Services, Process, Studio, SiteSettings
src/content/        contracts, static and Payload adapters, selection points
src/domain/         pure rules: access, CRM leads, articles, slugs, portrait
                    framing, logo silhouettes, content copy
src/server/         server-only services: access, CRM, studio, translation,
                    media (logo silhouettes read from R2)
src/components/     site, home, work, insights, contact, studio, content-panel
src/lib/            env validation, i18n copy, SEO, CSP, phone, pricing format
src/migrations/     Payload and hand-written SQL migrations
scripts/            migration runner and guard, production check, PG tests
tests/              foundation (unit), integration (PostgreSQL), browser (Playwright)
```
