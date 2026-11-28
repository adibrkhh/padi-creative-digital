# Deployment guide

Hosting: Vercel, project `padi-creative-digital`, region `sin1`
(`vercel.json`). Every push to a branch makes a **Preview**; merging to
`main` makes a **Production** deployment. Production is still the static,
noindex site until the launch steps below are approved by Adi
(AGENTS rule 10: no Production deploy, domain purchase or external
notification without explicit approval).

## Day-to-day flow (Preview)

1. An agent pushes a feature branch and opens a pull request.
2. GitHub Actions **Foundation checks** run: `foundation` (lint, typecheck,
   unit, browser development and production suites) and
   `postgres-integration` (migration lifecycle and privileges on
   PostgreSQL 17).
3. Vercel builds the Preview. Preview variables: the CMS ones
   (`CMS_ENABLED=1`, `APP_ENV=development`, Development `DATABASE_URL`,
   `PAYLOAD_SECRET`, `R2_*` for `padi-media-development`, optional
   `DEEPL_API_KEY`).
4. If the pull request adds a migration: GitHub → Actions → **Database
   migration** → branch of the PR, target `development`, command `status`,
   then `migrate`, then `status` again.
5. Optional: GitHub → Actions → **Demo data** → target `development`,
   action `seed`, for ten fictional CRM leads (`remove` deletes them).
6. Adi reviews the Preview and approves the merge.

## Launch checklist (Production)

Each step needs Adi's approval. Order matters.

### A. Decisions and content (Adi)

- [ ] Official domain, and the business email on that domain.
- [ ] WhatsApp number, social accounts, business address and legal details.
- [ ] Approved logo (light and dark), founder photo.
- [ ] Real projects, articles, client logos and testimonials, each with
      written permission where needed.
- [ ] Prices or "price on request" per package.
- [ ] Legal review of Privacy and Terms, including the lead retention
      period and governing law.
- [ ] Email provider for enquiry notifications (O02), if wanted at launch.

### B. Production services (Adi creates; values go straight into Vercel and GitHub)

- [ ] Neon Production project (PostgreSQL 17), with a migration role and a
      least-privilege runtime role (see
      [development/F02_CONNECTION_GUIDE.md](development/F02_CONNECTION_GUIDE.md)).
      Choose a plan whose restore window you accept.
- [ ] R2 token scoped to `padi-media-production` (bucket exists, private).
- [ ] New `PAYLOAD_SECRET` for Production (never reuse Preview's).
- [ ] GitHub Environment `production` with `DATABASE_MIGRATION_URL`,
      `DATABASE_URL`, `PAYLOAD_SECRET`, `APP_ENV=production`, `APP_URL`,
      `R2_*`.

### C. Code change (agent, reviewed pull request)

- [ ] Allow the CMS on Production: `src/lib/env/cms-switch.ts` returns
      `false` on Production today. Replace that guard with an explicit,
      approved switch, and adjust `tests/foundation/cms-switch.test.ts`.
- [ ] Add `production` to the target choices of the **Database migration**
      and **Account owner** workflows (`.github/workflows/db-migrate.yml`,
      `access-owner.yml`; today they offer only `development` and
      `staging`), passing `--confirm-production` / `confirm-production`
      only for that target.

### D. Database and owner

- [ ] **Database migration** workflow, target `production`, `status`, then
      `migrate` (the runner requires `--confirm-production`), then `status`.
- [ ] Runtime auth privileges (`scripts/sql/runtime-auth-privileges.sql`).
- [ ] **Account owner** workflow, `bootstrap`, target `production`; remove
      the owner password secret afterwards.

### E. Vercel Production variables

- [ ] `APP_ENV=production`, `APP_URL=https://<domain>`, `CMS_ENABLED=1`,
      `DATABASE_URL`, `PAYLOAD_SECRET`, `R2_ENVIRONMENT=production`,
      `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`,
      optional `DEEPL_API_KEY`. Leave `SITE_INDEXING` empty for now.

### F. Domain and HTTPS

- [ ] Add the domain in Vercel → Domains and set the DNS records Vercel
      shows. Vercel issues and renews the HTTPS certificate.
- [ ] The site sends HSTS with `includeSubDomains` for two years: every
      subdomain of the domain must also serve HTTPS.
- [ ] Redirect `www` to the apex (or the reverse) in Vercel.

### G. Content and soft launch

- [ ] Sign in at `https://<domain>/studio/login`, enter and publish the
      real content. DEMO content never appears on Production.
- [ ] Walk through every page in both languages, light and dark, phone and
      desktop; send one test enquiry and delete it in the CRM.

### H. Go live

- [ ] Set `SITE_INDEXING=1` on Vercel Production and redeploy.
- [ ] Check `https://<domain>/robots.txt` allows the site and lists the
      sitemap, and that pages no longer say `noindex`.
- [ ] Add the domain to Google Search Console and submit `/sitemap.xml`.

## Rollback

- **Code:** Vercel → Deployments → previous Production deployment →
  "Promote to Production" (instant).
- **Indexing:** remove `SITE_INDEXING` and redeploy.
- **CMS:** remove `CMS_ENABLED` on Production; the site falls back to the
  static content (no DEMO on Production).
- **Database:** restore the Neon branch made before the migration; `down`
  migrations exist for schema rollback.
