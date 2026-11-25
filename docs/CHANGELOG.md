# Changelog

Entries below are derived from available Git history, in newest-first order. Commit IDs identify evidence; dates are not inferred from task names.

## Proposed — A01 CMS activation on Preview

Branch `feature/a01-cms-activation`. `/studio` login, home and access editor (role permissions, roles, user roles, suspension, per-user rules, audit) behind `CMS_ENABLED=1`, never in Production; secure session cookie and server-side logout; Preview origin fallback; lazy Payload config import. Fixes runtime auth privileges so login works with the least-privilege role (`scripts/sql/runtime-auth-privileges.sql`), with a runtime-role integration test. Pending Adi's review.

## F04d access administration — merged 2026-11-25 (`ad58cd8`, PR #20)

Branch `feature/f04d-access-admin`. `src/server/access/admin-service.ts`: transactional role create/update/delete, user role assignment, allow/deny overrides, suspension and audit listing, authorized by stored permissions, F04a guards and a no-privilege-escalation rule, each change recorded in the append-only audit trail. `npm run access:owner` + manual `Account owner` workflow: one-time owner bootstrap and owner recovery (password reset, unlock, end sessions). Users deletion also refuses accounts that performed audited changes. Integration tests: 22 (auth, enforcement, administration, owner). Owner bootstrapped on Development.

## F04c enforcement — merged 2026-11-25 (`dd984a0`, PR #19)

Branch `feature/f04c-enforcement`. Payload access for Users (own record, or all with `users.manage`) and Media (`content.read|write|publish`) now comes from stored effective permissions via `src/server/access/payload-access.ts` (per-request cache, live-session check for HTTP sessions); a `beforeDelete` guard blocks deleting the protected owner or the last active Super Admin; `authorizeRequest`/`deniedResponse` guard custom endpoints (401/403). Integration tests cover PRD 14 negative access through the Payload API, the endpoint guard, database-driven permission changes and suspension. Admin workspace stays closed.

## F04b authentication — merged 2026-11-25 (`941c9f9`, PR #18)

Branch `feature/f04b-auth`. Explicit Payload `Users` auth collection (local strategy, salted hashes, server-side sessions, 2-hour expiry, lock for 15 minutes after 5 failed attempts, secure same-site cookies outside development, no API keys, account management closed), migration `20261125_100000_users_auth` (optional `users.name`), server resolver from session to F04a permissions with an extra unexpired-session check, and a PostgreSQL auth integration test in CI. Login page and CMS activation deferred to the activation stage (Adi, 2026-11-25). Applied to Development (migration workflow runs #9–#11).

## F04a access core — merged 2026-11-25 (`22273f1`, PR #17)

Branch `feature/f04a-access-core`. CMS-independent access domain in `src/domain/access` (permission catalog, default roles per PRD 14/19, effective permissions with allow/deny overrides, default deny, owner and last-Super-Admin guards, session-recheck rule, audit vocabulary) and migration `20261125_090000_access_control` (six access tables, default roles, database triggers protecting the owner and protected roles, append-only audit). No accounts, UI or CMS activation. Records the cost principle and authentication decisions in PRD 19. Applied to Development (migration workflow runs #7/#8).

## F02 connection — Development (2026-11-25)

Merged as PR #15 (`b0f0a19`): manual `Database migration` workflow and connection guide. Adi created the `padi_runtime` role, configured GitHub Environment `development` and ran the workflow (status, migrate, status): migration `20261108_213308_initial_media` applied, 9 tables, runtime privileges verified. Adi enabled Cloudflare R2; three private APAC Standard buckets verified via API (no public access). Status recorded in `F02_CONNECTION_GUIDE.md`.

## F02 connection (Neon Development) — proposal

Branch `feature/f02-connect-neon`. Adds a manual `Database migration` workflow (development/staging only, GitHub Environment secrets, status or migrate) and an Indonesian connection guide. A Neon PostgreSQL 17 Development project was created for Adi via the API (existing project runs PostgreSQL 18). Pending Adi's setup steps and review.

## F02 merge — 2026-11-25 (`76efd1f`)

Merged PR #4 into `main` with Adi's approval after updating the branch with current `main`; CI `foundation` and `postgres-integration` (PostgreSQL 17) passed. CMS remains dormant; no service or credential is configured by the merge.

## Homepage merge — 2026-11-25 (`6688152` … `507466c`)

With Adi's approval, merged the stacked homepage PRs into `main` in order, each as a merge commit: #5 H06 (`6688152`), #6 H03 (`9c56289`), #7 H01 (`d8390ef`), #8 H02 (`687ae8b`), #9 H04 (`ecdb708`), #10 H05 (`4d30833`), #11 H07 (`c7ae2be`), #12 H08 (`12e91f9`), #13 H09 (`507466c`). The resulting tree equals the tested H09 head `9a25c4a`. Production on `*.vercel.app` deploys from `main` and withholds all DEMO/PENDING content. CMS connection and dedicated pages remain open.

## H09 Contact CTA and footer — UI stage accepted 2026-11-25 (`97339ce`)

Branch `feature/h09-contact-footer`, stacked on H08. Adds the homepage Contact CTA (PRD 11 heading, link to `/contact`, WhatsApp only when an approved number exists) and the site-wide Complete Studio Footer (brand description, navigation, service shortcuts, contact, social, legal links, copyright year, Back to top). No unapproved contact details or social accounts; PENDING text in development/staging only. Copy recorded in PRD 11.

## H08 Insights preview — UI stage accepted 2026-11-25 (`2efcbe4`, `bdbd9fc`)

Branch `feature/h08-insights-preview`, stacked on H07. Adds the Insights preview (PRD 10): one main and three supporting articles in manual order (Adi changed two to three on 2026-11-25), main cover beside its text and three cards below, fixed cover ratios; missing slots collapse, section hidden when empty; four fictional DEMO articles withheld from Production. Copy and layout recorded in PRDs 10 and 19. Also revises Indonesian Hero descriptor, Studio intro (drops the literal "independen") and two How We Work steps after a client-perspective review (PRDs 03, 06, 08); English unchanged.

## H07 Pricing preview — UI stage accepted 2026-11-24 (`bd37340`, `bda7744`)

Branch `feature/h07-pricing-preview`, stacked on H05. Adds the homepage pricing preview (PRD 09): Monthly Retainer and Custom Projects cards, quote-only with no amounts, a tested price formatter for future approved starting prices, quotation CTAs and a full-pricing link. Copy recorded in PRD 09. Pending Adi's review.

## H05 Clients & Experience — UI stage accepted 2026-11-24 (`37c338f`)

Branch `feature/h05-clients`, stacked on H04. Adds Clients & Experience (PRD 07): filterable DEMO logo grid with three attribution categories (in-place filtering, `aria-pressed`, announced result count, keyboard operable), category label on every logo, no testimonials until approved; DEMO logos withheld from Production. Pending Adi's review.

## H04 The Studio — UI stage accepted 2026-11-24 (`ac33394` … `767884c`)

Branch `feature/h04-studio`, stacked on H02. Adds The Studio (PRD 06): studio-first introduction (draft copy), Adi Barokah and Poetrie with PRD roles, development-only PENDING portrait slot (no people imagery; omitted in Production). Copy recorded in PRD 06. Also revises Indonesian copy site-wide from a prospective client's perspective (header: Portofolio, Tentang Kami, Hubungi Kami; Hero, Expertise, How We Work, Selected Works, Studio) at Adi's request; English unchanged. Pending Adi's review.

## H02 Selected Works and Indonesian copy review — UI stage accepted 2026-11-24 (`df43412`, `2b67eff`)

Branch `feature/h02-selected-works`, stacked on H01. Adds Selected Works (PRD 04): six fictional DEMO projects in an asymmetric editorial grid, always-visible title and category, card links to `/work/[slug]`, smart muted video previews (in-view playback, offscreen/hidden-tab pause, single audible preview, reduced-motion posters). Corrects Indonesian copy site-wide for natural reading at Adi's request (English unchanged); recorded in PRDs 02, 03, 04, 05, 08 and 19. Pending Adi's review.

## H01 Hero — UI stage accepted 2026-11-24 (`2efc51e`)

Branch `feature/h01-hero`, stacked on the H03 branch. Replaces the interim homepage introduction with the Hero (PRD 03): approved headline, draft descriptor, dual CTA (English labels approved 2026-11-24), desktop three-media composition and mobile/tablet swipe carousel with indicators and previous/next controls. Three labeled DEMO placeholder SVGs are withheld from Production builds. Records Hero copy in PRD 03 and draft pillar summaries in PRD 05. Pending Adi's review.

## H03 Our Expertise — UI stage accepted 2026-11-24 (`0f54119` … `563e943`)

Branch `feature/h03-our-expertise`, stacked on the H06 branch. Adds the Expertise accordion (PRD 05): four approved pillars and twenty services, all closed initially, one open at a time, WAI-ARIA accordion keyboard support and per-pillar pricing links. Indonesian names recorded in PRD 05; pricing anchors recorded in PRD 09. Pending Adi's review.

## H06 How We Work — UI stage accepted 2026-11-24 (`061afcb`, `5b94aed`)

Branch `feature/h06-how-we-work` from `41d27bf`. Adds the homepage content contracts, a static adapter and the How We Work timeline (PRD 08) with Indonesian translations recorded in PRD 08; records Adi's 2026-11-24 decisions (PRD 05 pillars, Featured Gallery = Hero gallery, UI-first homepage, faithful copy completion) in PRD 19, PRD 03 and the task manifest; makes the F03 theme test hydration-safe. Pending Adi's review.

## F03 merge — `41d27bf`

Merged [PR #3](https://github.com/adibrkhh/padi-creative-digital/pull/3) into `main` with Adi's approval.

## F03 acceptance (2026-11-24)

Adi accepted F03 on 2026-11-24 (Asia/Jakarta) at `4f5e87f`, after GitHub Actions passed on draft PR #3 and the Vercel project was connected for preview review. Merge into `main` is not yet authorized.

## F03 header finalization and status reconciliation — `6ac7f2d`, `4f5e87f`

Builds on `feature/f03-ui-foundation` (`5d5dd65`). Adds the single prominent header contact CTA required by PRD 02, fixes a 1.3px vertical misalignment of desktop navigation labels, adds CTA and alignment browser tests, and reconciles F02/F03 status in the task manifest, handover, F03 report and START_HERE with verified GitHub state. Records Adi's 2026-11-24 decision to switch from iPad-first to MacBook-first review in AGENTS.md, START_HERE, PRDs 00/16/18/19, the acceptance matrix and task manifest.

## Verification — draft PRs #3 and #4 (2026-11-24)

Opened draft [PR #3](https://github.com/adibrkhh/padi-creative-digital/pull/3) (F03) and [PR #4](https://github.com/adibrkhh/padi-creative-digital/pull/4) (F02) against `main` for CI verification only; both passed GitHub Actions. Not approved for merge.

## F03 UI foundation — `0d38cc7` … `5d5dd65`

Bilingual `/id` and `/en` routing, Light/Dark/Auto theme system with anti-flash bootstrap, icon-only theme switcher, responsive header and accessibility foundations, followed by theme-bootstrap, locale-navigation and header-layout fixes. Branched from `main` `84b25f7`; independent of F02.

## F02 database and storage foundation — `961b219`, `86cad09`

Guarded Payload/PostgreSQL migration wrapper, initial Media migration, vendor-neutral object storage contract with R2 adapter, tightened environment validation, PostgreSQL integration test and CI job; R2 setup skipped only during guarded migrations. Branched from `main` `84b25f7`; independent of F03.

## Cross-account handover documentation — merged in `84b25f7`

Branch `docs/cross-account-handover`, based on `c35fba3`: adds the [handover snapshot](HANDOVER.md), this changelog, cross-account agent rules and updated entry instructions. Documentation only; merged via [PR #2](https://github.com/adibrkhh/padi-creative-digital/pull/2).

## F01 merge — `c35fba3`

Merged [PR #1](https://github.com/adibrkhh/padi-creative-digital/pull/1) into main from `feature/f01-project-foundation`. F01 is accepted; F02 remains not started.

## F01 acceptance — `3ec1257`

Recorded Adi's acceptance, successful checks, independent APPROVE review and prerequisites for CLI compatibility, environment validation, dependency security and staging/production isolation in the task manifest.

## F01 foundation — `97a90cc`

Added Next.js/Payload scaffold, exact dependencies and lockfile, dormant CMS boundaries, environment validation, tests, CI and development/security documentation. No operational CMS, database, auth or CRM implementation.

## PRD baseline — `c1ba9fb`

Added extracted V1 PRDs, agent/start instructions, architecture boundaries, task manifest and acceptance matrix.

## Initial upload — `17acb4c`

Added `PAdi-Creative-Digital-PRD-Handover.zip`. The available history contains no earlier implementation commit.
