# Environment configuration

Names only. Real values live in Vercel (per environment: Preview,
Production), in GitHub Environments (`development`, `staging`,
`production`, used by the migration and owner workflows) or in a local
`.env.local` ignored by Git. Never put values in Git, chat, logs or
documents, and never prefix secrets with `NEXT_PUBLIC_`.

Validation lives in `src/lib/env/schema.ts`. Errors name the variable,
never its value.

## Application and CMS

| Variable | Required | Rule | Used by |
| --- | --- | --- | --- |
| `APP_ENV` | CMS | `development`, `staging` or `production`. Separate from `NODE_ENV` (previews also build in production mode). | CMS, DEMO switch, migration guard |
| `APP_URL` | CMS; SEO | Origin only (`https://host`); HTTPS outside development. Used for canonical URLs, sitemap and Open Graph; Vercel's own URL is the fallback on Preview. | Payload `serverURL`, SEO |
| `CMS_ENABLED` | No | `1` turns on the CMS, studio and API. On Production it also needs `CMS_PRODUCTION_APPROVED` (`src/lib/env/cms-switch.ts`). | Selection points, studio |
| `CMS_PRODUCTION_APPROVED` | Production CMS only | `1` = Adi approved opening the CMS on Production. Leave empty until launch step E. | CMS switch |
| `PAYLOAD_SECRET` | CMS | At least 32 characters, unique per environment. Signs sessions. | Payload |
| `DATABASE_URL` | CMS | PostgreSQL URL of the least-privilege runtime role (pooled). TLS required outside development (`sslmode=require` or stricter). | Runtime |
| `DATABASE_MIGRATION_URL` | Migrations only | Direct URL of the role that owns the schema. Only `npm run db:migrate*` reads it; never set on Vercel. | Migration runner |

## Media storage (Cloudflare R2)

| Variable | Rule |
| --- | --- |
| `R2_ENVIRONMENT` | Must equal `APP_ENV` (stops a Preview writing to the Production bucket). |
| `R2_BUCKET` | Private bucket of that environment (`padi-media-development`, `-staging`, `-production`). |
| `R2_ENDPOINT` | `https://<account>.r2.cloudflarestorage.com`. |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Bucket-scoped Object Read & Write token of that environment (at least 16 characters each). |

The **Content copy** workflow also needs `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` as secrets of the GitHub Environments it reads from and writes to ([development/CONTENT_COPY.md](development/CONTENT_COPY.md)).

## Search indexing

| Variable | Rule |
| --- | --- |
| `SITE_INDEXING` | `1` allows indexing **only** together with `VERCEL_ENV=production`. Leave empty until launch. |
| `VERCEL_ENV` | Set by Vercel (`production`, `preview`, `development`); not set by hand. |

## Lead retention (GitHub Environment variable, not Vercel)

| Variable | Rule |
| --- | --- |
| `LEAD_RETENTION_DAYS` | Days without activity before a lead may be deleted (30–3650). Empty = off. Set only after the legal review; see [development/Q03_PRODUCTION.md](development/Q03_PRODUCTION.md). |

## Optional

| Variable | Rule |
| --- | --- |
| `DEEPL_API_KEY` | DeepL API Free key (ends with `:fx`) for the translation assist. Without it the button explains that translation is not enabled. |
| `DEEPL_API_URL` | Local end-to-end tests only (points to a stub). Leave unset everywhere else. |
| `NEXT_TELEMETRY_DISABLED`, `PAYLOAD_TELEMETRY_DISABLED` | `1` to disable framework telemetry. |

## Maintenance and tests only

| Variable | Where |
| --- | --- |
| `OWNER_EMAIL`, `OWNER_PASSWORD` | `npm run access:owner` or the "Account owner" workflow, for one run only. Remove the GitHub secrets afterwards. |
| `F02_TEST_ADMIN_URL` | Admin URL of a disposable PostgreSQL database for integration tests (CI provides its own). |
| `PLAYWRIGHT_BASE_URL`, `PLAYWRIGHT_PRODUCTION` | Browser tests against another server or a production build. |

## Per environment

| Environment | CMS | Database | Bucket | Indexing |
| --- | --- | --- | --- | --- |
| Local development | optional (`CMS_ENABLED=1`) | local PostgreSQL | development bucket | never |
| Vercel Preview | on (`CMS_ENABLED=1`, Preview scope) | Neon `padi-development` | `padi-media-development` | never |
| Staging | not set up yet | — | `padi-media-staging` exists | never |
| Vercel Production | off until approved | not created yet | `padi-media-production` exists | only with `SITE_INDEXING=1` |

See [DEPLOYMENT.md](DEPLOYMENT.md) for the launch order.
