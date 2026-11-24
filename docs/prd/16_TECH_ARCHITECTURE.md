# Technical Architecture & Environments

## Approved choices
- Next.js Full-Stack with TypeScript; Tailwind CSS plus scoped editorial styles.
- Payload CMS as initial headless content engine; custom Next.js operational dashboard.
- Managed PostgreSQL; separate object storage for photos/videos; transactional email provider to be selected; future AI-assisted translation provider.
- GitHub source control, Vercel deployment target.
- Development, Staging, Production with environment-specific secrets and separate production/staging data.
- AI-agent-first development, reviewed by Adi on a MacBook (changed from iPad on 2026-11-24): GitHub repository as source of truth, local run of the pushed branch or Vercel Preview URL for each reviewable UI section, optional GitHub Codespaces fallback.

## Component boundaries
`public-ui` → `content-service interfaces` → `Payload adapter` → PostgreSQL.

`quotation/contact forms` → `lead-domain service` → `CRM persistence` → `notification worker/provider`.

`custom-dashboard` → `authenticated business services` → `RBAC authorization` → CRM data.

Media URLs/reference are external object storage; validate uploads server-side. Avoid copying external framework internals into business logic.

## Deployment
- Vercel previews for Staging where suitable, confirmed staging URL secured as appropriate; official domain deferred.
- Staging must have independently restricted access, **separate database and media storage** from Production, non-production secrets and DEMO-only data. Validate Vercel deployment protection feature availability at implementation; use another suitable access gate if plan limitations apply.
- Production custom domain and sender-authenticated email are **Pre-Launch**, not blockers to developing frontend.
- Host database, storage, email and AI provider selection/compatibility require up-to-date official documentation and budget review before implementation.
- Environments do not share database credentials or writable media buckets; backups, migration rollback, secret rotation and monitoring included in deployment checklist.
- Seed scripts must refuse Production even if invoked accidentally, and should be repeatable in dev/staging. Preview content requires authorization and should not be indexable.

## Future custom CMS
Keep content contracts adapter-driven. Export/migrate content, preserve asset IDs and canonical URLs, test routing and redirect behavior. Payload removal requires its own approved migration PRD.

## Acceptance
- Local developer setup documented with `.env.example` names only; no secrets in git.
- Staging and production isolated; smoke checks, migration review and safe rollbacks before promotion.
- Hosting choices verified against actual installed Payload/Next compatibility at build time.

