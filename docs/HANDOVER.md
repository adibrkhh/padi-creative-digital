# Cross-Account AI Agent Handover

Verified: 2026-11-27 (phase table and current-state summary; older sections below are historical snapshots). This is a snapshot; recheck GitHub before continuing.

**Current state (2026-12-15):** PR #55 (S01 Studio simplification, P07 Karya live preview, P08 video-only works, Karya by format, simpler Karya form, click-anywhere popups, English pages listing the same projects as Indonesian; includes PR #56 and #57) merged into `main` at `ad45e27` with Adi's approval after green CI (foundation with browser suites, PostgreSQL 17 integration). Vercel deployed Production: still the static noindex site, Studio 404, API 503, no DEMO content, no console errors (checked 2026-12-15). Development database has every migration through `20261211_021501_p08_video_only_works`. Adi created the Production services on 2026-12-15 (DEPLOYMENT step B: Neon `padi-production` with migration role `padi_owner` and runtime role `padi_runtime`, new `PAYLOAD_SECRET`, GitHub Environment `production` with required reviewer); nothing in Vercel Production yet. Production migrations, owner bootstrap and CMS activation remain launch steps D–E in [DEPLOYMENT.md](DEPLOYMENT.md) (separate approval). Open: video uploads over about 4 MB and an auto-captured video cover both need a CORS rule on the R2 bucket (Adi, Cloudflare); test works named "Klip Uji …" may remain on the Development database.

**Current state (2026-11-29):** `main` holds everything through Q03, plus #48 and #47 (2026-11-29): PRs #38 (Q02b CSP), #39 (Z01), #40 (C04), #41 (Q01), #42 (O03), #43 (C05), #44 (C06) and #45 (Q03) were merged on 2026-11-28 with Adi's approval (#45 while the GitHub Actions minutes were used up; its previous head had passed CI). Production is still the static noindex site; every Production switch is off. O02 (email) is deferred to a later version. Open items: run the Database migration workflow on Development for `20261128_134021_c06d_media_subject` once Actions minutes renew (about 1 December); then Adi's decisions, content and the launch checklist in [DEPLOYMENT.md](DEPLOYMENT.md). PR #48 (homepage Clients as a monochrome card grid with one-colour logo silhouettes, colour on hover) and PR #47 (K01 content copy, see [development/CONTENT_COPY.md](development/CONTENT_COPY.md)) merged 2026-11-29. CI saves minutes since 2026-11-28 (draft and documentation-only pull requests skipped, browser suites only for pull requests into `main`). Launch status and blockers: [KNOWN_ISSUES.md](KNOWN_ISSUES.md). Project overview: [README](../README.md), [ARCHITECTURE.md](ARCHITECTURE.md). PR #46 (CI minutes, docs) merged 2026-11-29. Z02 finalization audit (all suites re-run, an order-dependent integration test fixed, one shared R2 reader, docs updated) is PR from `feature/z02-finalization`; see `docs/TESTING_REPORT.md`.

## Project and authority

[PAdi Creative Digital](https://github.com/adibrkhh/padi-creative-digital) is a bilingual Indonesian/English creative studio website with editorial CMS and separate operational CRM. Adi approves scope and acceptance. The intended identity is Japanese Editorial Light; do not invent business copy, prices, logos or claims.

Read [START_HERE](../START_HERE.md), [AGENTS](../AGENTS.md), the [task manifest](tasks/TASK_MANIFEST.md), [master PRD](prd/00_MASTER_PRD.md), [architecture](prd/16_TECH_ARCHITECTURE.md) and [roadmap](prd/18_DEVELOPMENT_ROADMAP.md). GitHub is durable; local files and chat history do not transfer between accounts.

## Verified Git state

- Latest fetched `main`: `41d27bf` (merge of [PR #3](https://github.com/adibrkhh/padi-creative-digital/pull/3), F03 UI foundation, approved by Adi 2026-11-24).
- [PR #1](https://github.com/adibrkhh/padi-creative-digital/pull/1): MERGED into `main`; source branch `feature/f01-project-foundation`, final head `3ec125705450cf21a51cfa3daaaaeb47c08cb3d5`.
- Implementation reviewed: `97a90cc`; acceptance recorded: `3ec1257`; merge: `c35fba3`.
- `feature/f02-database-storage` at `86cad09`, branched from `84b25f7`; draft [PR #4](https://github.com/adibrkhh/padi-creative-digital/pull/4) open for CI verification only, GitHub Actions passed (`foundation` and `postgres-integration`). Not accepted or merged.
- F03 merged into `main` via PR #3 (`41d27bf`) after acceptance at `4f5e87f` and recording at `79050f9`; CI and Vercel preview checks passed.
- Homepage sections H01–H09 (stacked PRs #5–#13) merged into `main` on 2026-11-25 with Adi's approval; `main` at `507466c`. See the changelog for each merge commit.
- F02 and F03 are independent siblings of `main`; neither contains the other. They merge without conflicts and the combined tree passed local checks.
- Older README/development reports and PR #1 body still contain pre-acceptance wording. The accepted manifest and verified merge above supersede that historical status. Historical prohibitions in the manifest describe the earlier acceptance update, not a reversal of the observed merge.

## Architecture and installed baseline

Next.js 16.4.6 App Router/Webpack, React 19.3.1, TypeScript 5.7.3 strict, Tailwind 4.3.5, Payload 3.94.2 with PostgreSQL adapter; Node 24.22.3/npm 11.19. Exact versions are in [package.json](../package.json) and its lockfile.

Public UI consumes CMS-independent content contracts through server adapters. CRM business services must remain separate from editorial CMS models. Vercel is the deployment target, not evidence of an existing deployment; draft PRs #3/#4 received no Vercel status.

On `main`, the frontend has F03 bilingual routing, themes and header, plus the full homepage (H01–H09) served from a static content adapter with DEMO/PENDING data withheld from Production, and a site-wide footer; the CMS is dormant: admin 404, API 503, no GraphQL route; route graphs do not import CMS config. Schema push/database creation are disabled. See the [F03 report](development/F03_UI_FOUNDATION.md). The unmerged F02 branch adds guarded migrations, Media schema and R2 storage contract ([migrations](development/F02_MIGRATIONS.md), [storage](development/F02_STORAGE.md)). R2 provisioning is intentionally postponed and R2 remains mandatory for normal CMS runtime. (Historical F01/F02 snapshot: authentication, RBAC and the CRM have since been implemented in F04, A02, F05/P04 and O01.) See [setup](development/SETUP.md) and [foundation report](development/F01_FOUNDATION.md).

## Phase and task status

| Phase | Tasks | Verified status |
| --- | --- | --- |
| 1 — Foundation | F01 | ACCEPTED; merged in PR #1 |
| 1 — Foundation | F02 | MERGED 2026-11-25 as `76efd1f` (PR #4); CMS dormant; Development database connected and migrated; R2 buckets provisioned (see `F02_CONNECTION_GUIDE.md`) |
| 1 — Foundation | F03 | ACCEPTED and MERGED 2026-11-24 (PR #3, `41d27bf`) |
| 1 — Foundation | F04 | F04a MERGED 2026-11-25 as `22273f1` (PR #17) and applied to Development (batch 2); F04b MERGED as `941c9f9` (PR #18) and applied to Development (batch 3); F04c MERGED as `dd984a0` (PR #19); F04d MERGED as `ad58cd8` (PR #20); owner bootstrapped on Development (Account owner run #1) |
| 1 — Foundation | A01 | CMS activation on Vercel Preview MERGED 2026-11-25 as `88469b4` (PR #21); Adi signed in on the Preview |
| 1 — Foundation | A02 | Studio polish MERGED 2026-11-25 as `b856bd6` (PR #22) |
| 4 — Operations | C01 | Content panel (Payload, branded, Indonesian) with Hero and Projects plus Panduan help centre and studio look ACCEPTED by Adi 2026-11-25, merged via PR #23; migration `20261125_130640_c01_content` applied to Development; Production stays static until Adi approves activation |
| 4 — Operations | T01 | DeepL translation assist MERGED (PR #25); `DEEPL_API_KEY` on Vercel Preview |
| 4 — Operations | C02a | Services, Process, Studio and Site settings in the CMS MERGED (PR #26); migration `20261126_022927_c02a_site_sections` applied to Development |
| 4 — Operations | M01 | Logo and media optimization MERGED (PR #27); homepage spacing and logo-to-top MERGED (PR #28); apply migration `20261126_032820_m01_media_optimization` to Development |
| 4 — Operations | C02b | Clients and Testimonials MERGED (PR #29); migrations `20261126_051258_c02b_clients_testimonials` and `20261126_054352_c02b_orderable` |
| 4 — Operations | C03a | Pricing packages plus Adi's UI/UX review MERGED (PR #30, `736ecb7`); apply migration `20261126_101038_c03a_packages` to Development |
| 4 — Operations | C03b | Articles and categories MERGED (PR #32, `4ee0c90`), migrated on Development |
| 3 — Dedicated pages | P03 | `/insights` and article pages MERGED (PR #33, `8110eab`) |
| 3 — Dedicated pages | P01 | `/work` and project pages MERGED (PR #34, `a378a6b`), migrated on Development |
| 3 — Dedicated pages | P02 | `/pricing` with quotation MERGED (PR #35, `790cf69`), migrated on Development |
| 1 — Foundation | F05 | CRM lead schema and shared intake MERGED with P04 (PR #31, accepted by Adi 2026-11-26); apply migrations `20261126_150000_f05_crm_leads`, `20261126_170000_f05b_crm_notes` and `20261126_190000_f05c_lead_message_optional` to Development |
| 2 — Homepage | H06 | UI stage ACCEPTED 2026-11-24 at `5b94aed` (PR #5, merged to `main` 2026-11-25 as `6688152`); CMS connection pending |
| 2 — Homepage | H03 | UI stage ACCEPTED 2026-11-24 at `563e943` (PR #6, merged to `main` 2026-11-25 as `9c56289`) |
| 2 — Homepage | H01 | UI stage ACCEPTED 2026-11-24 (PR #7, merged to `main` 2026-11-25 as `d8390ef`) |
| 2 — Homepage | H02 | UI stage ACCEPTED 2026-11-24 at `2b67eff` (PR #8, merged to `main` 2026-11-25 as `687ae8b`) |
| 2 — Homepage | H04 | UI stage ACCEPTED 2026-11-24 at `767884c` (PR #9, merged to `main` 2026-11-25 as `ecdb708`) |
| 2 — Homepage | H05 | UI stage ACCEPTED 2026-11-24 at `37c338f` (PR #10, merged to `main` 2026-11-25 as `4d30833`) |
| 2 — Homepage | H07 | UI stage ACCEPTED 2026-11-24 at `bda7744` (PR #11, merged to `main` 2026-11-25 as `c7ae2be`) |
| 2 — Homepage | H08 | UI stage ACCEPTED 2026-11-25 at `bdbd9fc` (PR #12, merged to `main` 2026-11-25 as `12e91f9`) |
| 2 — Homepage | H09 | UI stage ACCEPTED 2026-11-25 at `97339ce` (PR #13, merged to `main` 2026-11-25 as `507466c`) |
| 3 — Dedicated pages | P04 | Contact page with working lead form, draft legal pages, studio CRM and studio search MERGED (PR #31, accepted by Adi 2026-11-26; see `docs/development/P04_CONTACT.md`) |
| 4 — Operations | O01 | CRM board, person responsible, priority, filters MERGED (PR #36, `2499055`), migrated on Development (see `docs/development/O01_CRM.md`) |
| 4 — Operations | O02 | DEFERRED to a later version (Adi 2026-11-28); provider when resumed: Resend |
| 5 — QA/pre-launch | Q02a | Technical SEO (sitemap, robots, JSON-LD, indexing switch) MERGED (PR #37, `b09839c`) |
| 5 — QA/pre-launch | Q02b | Content-Security-Policy and robots header MERGED (PR #38) |
| 5 — QA/pre-launch | Z01 | Finalization audit, fixes and docs MERGED (PR #39) |
| 4 — Operations | C04 | Draft Preview (PRD 12) MERGED (PR #40) |
| 5 — QA/pre-launch | Q01 | Accessibility checks and fixes, demo CRM seed MERGED (PR #41) |
| 4 — Operations | O03 | Site settings behind system.manage; CRM privacy copy/delete (crm.delete); migration `20261128_090000_o03_crm_delete` MERGED (PR #42) |
| 4 — Operations | C05 | WhatsApp format and contact icons MERGED (PR #43) |
| 2 — Homepage | C06 | People carousel, CMS people list, automatic portrait framing MERGED (PR #44); run migration c06d on Development |
| 5 — QA/pre-launch | Q03 | Production switches, all OFF (`CMS_PRODUCTION_APPROVED`, typed confirmation, lead retention) MERGED (PR #45, `f7248a7`) |
| 5 — QA/pre-launch | Remaining checks | Safari and screen-reader review, Lighthouse, privacy/legal review, Production launch steps (see DEPLOYMENT.md) |

Phases 1–4 are implemented except O02 (email, deferred to a later version by Adi 2026-11-28); phase 5 is in progress. Deliverables and dependencies remain in the task manifest; no PRD scope is changed by this handover.

## Last verified checks

[Foundation checks run #2](https://github.com/adibrkhh/padi-creative-digital/actions/runs/42519815173), associated with PR head `3ec1257`: completed SUCCESS, verified through GitHub. This is PR-head evidence, not a claim that a separate main-merge run executed.

The accepted manifest records successful installation, lint, TypeScript, 11 unit/boundary tests, 9 Chromium development tests, dependency tree validation, production build with CMS variables absent and PostgreSQL tripwire active, 9 production smoke tests and diff checks. Independent review of `97a90cc` returned APPROVE and reproduced these checks. CMS/PostgreSQL runtime and Safari iPad remain unverified.

2026-11-24, GitHub Actions: draft PR #3 (F03 at `5d5dd65`) and draft PR #4 (F02 at `86cad09`) both passed, including F02's PostgreSQL 17 migration lifecycle job. Local re-run on Node 24.22.1/npm 11.9.0: F01, F02, F03 and the combined F02+F03 tree each passed install, lint, typecheck, unit tests (11/86/17/92), development and production browser suites and `npm ls --all`. After header finalization, F03 passed 17 unit and 42 browser tests in development and production. Adi's manual MacBook review and Vercel preview remain pending. Workflow changed on 2026-11-24 from iPad-first to MacBook-first (AGENTS.md rule 12, PRD 18/19); historical F01 setup/report documents still describe the earlier iPad workflow.

## Unresolved risks and prerequisites

Before F02 activates database/CMS tooling:

- Payload CLI compatibility and stricter environment validation are implemented on the F02 branch (`src/lib/env/payload.ts`, `tests/foundation/env.test.ts`); they still need Adi's review of PR #4.
- Re-evaluate dependency security and tooling support. Recorded audit: production 5 moderate/6 low; all dependencies 13 moderate/6 low, no high/critical. These are historical results, not a new audit. ESLint 9 is unsupported. The [temporary exception](development/F01_SECURITY_EXCEPTION.md) is F01-only.
- Verify actual separation of staging/production databases, storage and secrets, restricted staging access and DEMO-only seed safeguards; `APP_ENV` alone does not prove isolation.

Other review warnings: boundary tests use a limited source resolver; shared-component coverage must grow with implementation. Noindex is not access control. `vercel.json` disables Git deployment only for the F01 branch; it does not globally block deployment. No Vercel settings or live deployment were verified in this handover task.

## Decisions still PENDING

Per the master PRD: official domain/business email, contact/social/address/legal details; prices and quotation bands; approved bilingual copy, founder portraits and portfolio media; permissions for client logos/testimonials and metrics; database/storage/email/AI vendors and budget; privacy/terms and retention policy. Do not treat installed adapters as vendor approval. Preserve all approved PRD decisions.

## Progress and next-agent procedure

Current status (2026-11-25): F02 is connected for Development. Neon project `padi-development` (PostgreSQL 17, Singapore) holds database `padi`; `padi_migrator` owns the schema and the least-privilege `padi_runtime` role was created by Adi in SQL. The initial migration ran through the manual `Database migration` workflow (GitHub Environment `development`; runs #1 status, #2 migrate, #3 status = applied) and Adi verified 9 tables and the runtime privileges. Cloudflare R2 is enabled with three private APAC Standard buckets (`padi-media-development|staging|production`; no r2.dev, custom domain or CORS, verified via API) and Adi reports three bucket-scoped Object Read & Write tokens in the password manager. R2 values are not yet in GitHub/Vercel. Network secrets for read-only checks (Cloudflare read token, expires 2026-12-02; Neon API key) are stored on the session environment `padi-creative-digital`, never in Git. Next candidates (each needs Adi's approval): Staging/Production databases, F04 auth/RBAC, then CMS activation with R2 upload tests. The old Neon project (PostgreSQL 18) may be deleted by Adi. No Production database or paid plan is authorized.

1. Obtain repository access in the new account without putting credentials in chat or Git.
2. Fetch GitHub and inspect status/log/PRs; preserve any local work. Check the state of draft PRs #3 and #4 before selecting a branch.
3. Read the mandatory entry documents and relevant PRDs; reconcile snapshot differences against GitHub and Adi's latest instructions.
4. Report F02 prerequisites and propose scope/files/tests. Wait for explicit F02 authorization before implementation.
5. For every authorized task, record progress, evidence, risks and approval state. Update this snapshot and the manifest as applicable.
6. Before handing over, commit and push important authorized changes, verify the remote commit, and report branch/commit/PR. Explicitly identify anything that remains local or blocked. Never assume uncommitted work is available elsewhere.

Never put secrets, tokens, passwords, credential-bearing URLs or production personal data in these records. Refer only to variable names and secure environment configuration procedures.
