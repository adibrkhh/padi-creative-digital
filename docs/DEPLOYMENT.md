# Deployment guide

Hosting: Vercel, project `padi-creative-digital`, region `sin1`
(`vercel.json`). Every push to a branch makes a **Preview**; merging to
`main` makes a **Production** deployment. Production is still the static,
noindex site until the launch steps below are approved by Adi
(AGENTS rule 10: no Production deploy, domain purchase or external
notification without explicit approval).

Runtime: Node.js 24.x (at least 24.22.3, required by Payload 3.94). In
Vercel → Settings → General → Node.js Version, keep **24.x**.

## Day-to-day flow (Preview)

1. An agent pushes a feature branch and opens a pull request.
2. GitHub Actions **Foundation checks** run: `foundation` (lint, typecheck,
   unit, and for pull requests into `main` also the browser development and
   production suites) and `postgres-integration` (migration lifecycle and
   privileges on PostgreSQL 17). To save Actions minutes, changes to
   documentation only and draft pull requests are not checked, and a new
   push cancels the previous run. If the minutes run out (Settings →
   Billing and licensing → Budgets: Actions at 100 %), jobs fail within
   seconds without a log; they come back when the monthly quota renews.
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
- [x] Email notifications for enquiries (O02): not at launch; deferred to a later version (Adi, 2026-11-28).

### B. Production services (Adi creates; values go straight into Vercel and GitHub)

Done by Adi on 2026-12-15 (values only in the password manager and GitHub):

- [x] Neon Production project `padi-production` (PostgreSQL 17, Singapore,
      Free plan, branch `production`), database `padi`. The database owner
      is **`padi_owner`**, so `padi_owner` is the migration role here (the
      Development project uses `padi_migrator`; the code does not require a
      name). `padi_runtime` was created in SQL as `padi_owner` with the
      grants from
      [development/F02_CONNECTION_GUIDE.md](development/F02_CONNECTION_GUIDE.md),
      default privileges `FOR ROLE padi_owner`; checked: not a member of
      `neon_superuser`. An unused dashboard role `padi_migrator` exists and
      may be deleted later. The Free plan has a short restore window.
- [x] R2 token scoped to `padi-media-production` (bucket exists, private).
- [x] New `PAYLOAD_SECRET` for Production (not Preview's).
- [x] GitHub Environment `production`: secrets `DATABASE_MIGRATION_URL`
      (`padi_owner`, direct), `DATABASE_URL` (`padi_runtime`, pooled),
      `PAYLOAD_SECRET`, `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`,
      `R2_SECRET_ACCESS_KEY`; variable `APP_URL` (the vercel.app address
      until the domain is chosen). `APP_ENV` comes from the workflow input.
      Nothing was added to Vercel Production yet.

### C. Production safeguards (built in Q03; nothing to change in code)

The switches below exist and are **off** by default. Details:
[development/Q03_PRODUCTION.md](development/Q03_PRODUCTION.md).

- [x] In the GitHub Environment `production`, add Adi as a **required
      reviewer**, so every Production workflow run waits for approval
      (done 2026-12-15, deployment branch limited to `main`).
- [ ] The **Database migration** and **Account owner** workflows offer the
      target `production`; it runs only when the `confirm` box says
      exactly `production`.
- [ ] The CMS on Production needs both `CMS_ENABLED=1` **and**
      `CMS_PRODUCTION_APPROVED=1` (step E). Without the second one the
      site keeps serving the static content.
- [ ] Lead retention (**Lead retention** workflow) stays off until the
      legal review in A sets a period; then set the repository/Environment
      variable `LEAD_RETENTION_DAYS`, run `dry-run` first, then `apply`.

### D. Database and owner

- [ ] **Database migration** workflow, target `production`, `status`, then
      `migrate` (the runner requires `--confirm-production`), then `status`.
- [ ] Runtime auth privileges (`scripts/sql/runtime-auth-privileges.sql`),
      run as `padi_owner` on Production (the schema owner there).
- [ ] **Account owner** workflow, `bootstrap`, target `production`; remove
      the owner password secret afterwards.

### E. Vercel Production variables

- [ ] `APP_ENV=production`, `APP_URL=https://<domain>`, `CMS_ENABLED=1`,
      `CMS_PRODUCTION_APPROVED=1` (Adi's approval to open the CMS),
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

- [ ] Copy the content entered on Development: **Content copy** workflow,
      from `development` into `production`, confirm `production`
      ([development/CONTENT_COPY.md](development/CONTENT_COPY.md)). Or enter
      it by hand.
- [ ] Sign in at `https://<domain>/studio/login`, check and publish the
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
- **CMS:** remove `CMS_PRODUCTION_APPROVED` (or `CMS_ENABLED`) on
  Production and redeploy; the site falls back to the static content (no
  DEMO on Production).
- **Database:** restore the Neon branch made before the migration; `down`
  migrations exist for schema rollback.
