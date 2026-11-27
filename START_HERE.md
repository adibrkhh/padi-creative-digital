# START HERE — PAdi Creative Digital

Status (2026-11-27): **Everything through Q02a is merged to `main`; Q02b is PR #38; Z01 finalization is local only (see `docs/HANDOVER.md`). Current overview: `README.md`, `docs/ARCHITECTURE.md`, `docs/KNOWN_ISSUES.md`, `docs/DEPLOYMENT.md`. History: F01 and F03 ACCEPTED and merged. F02 merged to `main` 2026-11-25 as `76efd1f` (PR #4, CMS still dormant); Development database (Neon, PostgreSQL 17) connected and migrated; R2 buckets provisioned. F04a access core merged (PR #17) and applied to Development; F04b authentication merged (PR #18) and applied to Development; F04 complete (F04a–F04d merged, PRs #17–#20); owner account bootstrapped on Development. A01 CMS activation on Preview merged (PR #21, `88469b4`) and verified by Adi on the Preview. A02 studio polish merged (PR #22, `b856bd6`). C01 content panel (Hero, Projects, Panduan, studio look) accepted by Adi and merged via PR #23 (polish PR #24); T01 DeepL translation assist merged (PR #25); C02a site sections (Services, Process, Studio, Site settings) merged (PR #26); M01 logo and media optimization merged (PR #27) with homepage spacing (PR #28); C02b clients and testimonials merged (PR #29); C03a pricing packages implemented, awaiting review (`feature/c03a-pricing`). H06 How We Work UI stage accepted (PR #5, merged to `main` 2026-11-25 as `6688152`). H03 Our Expertise UI stage accepted (PR #6, merged to `main` 2026-11-25 as `9c56289`). H01 Hero UI stage accepted (PR #7, merged to `main` 2026-11-25 as `d8390ef`). H02 Selected Works UI stage accepted (PR #8, merged to `main` 2026-11-25 as `687ae8b`). H04 Studio UI stage accepted (PR #9, merged to `main` 2026-11-25 as `ecdb708`). H05 Clients UI stage accepted (PR #10, merged to `main` 2026-11-25 as `4d30833`). H07 Pricing preview UI stage accepted (PR #11, merged to `main` 2026-11-25 as `c7ae2be`). H08 Insights preview UI stage accepted (PR #12, merged to `main` 2026-11-25 as `12e91f9`). H09 Contact CTA & footer UI stage accepted (PR #13, merged to `main` 2026-11-25 as `507466c`). All homepage sections are accepted at UI stage and merged to `main` (PRs #5–#13, 2026-11-25, with Adi's approval).** The public site, CMS and CRM are built; Production launch still needs Adi's decisions and content (see `docs/KNOWN_ISSUES.md`).

Start with the [current handover](docs/HANDOVER.md), [change history](docs/CHANGELOG.md) and [task manifest](docs/tasks/TASK_MANIFEST.md).

**Preferred workflow (updated 2026-11-24):** Adi works from a MacBook (no longer iPad-first). AI agents handle repository changes and automated tests. GitHub is the durable source of truth. Review surface: the pushed branch run locally on the Mac (`npm run dev`, http://localhost:3000) or a Vercel preview URL when connected; Codespaces is an optional fallback.

## Instructions for Codex / AI coding agents
1. Read `AGENTS.md`, `docs/HANDOVER.md`, `docs/tasks/TASK_MANIFEST.md`, `docs/prd/00_MASTER_PRD.md`, `docs/prd/16_TECH_ARCHITECTURE.md`, and `docs/prd/18_DEVELOPMENT_ROADMAP.md` before making changes.
2. Read the relevant *section-specific* PRD and task in `docs/tasks/` before each implementation.
3. Inspect the repository and current code. Do not assume application scaffolding exists.
4. Implement **one approved task/section at a time**. Briefly state plan, touched files, and dependencies before implementation.
5. Validate acceptance criteria and test desktop/mobile, ID/EN, light/dark/auto where applicable.
6. Present result, changed files, test output, known gaps; **wait for Adi's approval** before moving on.
7. `PENDING` means obtain a decision or use clearly labeled non-public placeholders; never invent client names, pricing, achievements or credentials.
8. Use `/id/...` and `/en/...` for public pages. The root redirects according to saved preference, falling back to `/id`. Preserve equivalent page when changing locale.
9. Adi may run local commands on the MacBook; give exact commands one step at a time, and explain any service configuration in the browser one step at a time.

## Suggested first prompt
> Read START_HERE.md, AGENTS.md, docs/HANDOVER.md and docs/tasks/TASK_MANIFEST.md. Verify the latest GitHub branch, commits and PR state. Report current status and outstanding F02 prerequisites; await explicit authorization before implementation.

## Handover checklist
- [ ] Review and approve PRDs; resolve launch-critical `PENDING` items.
- [x] Repository and F01 foundation are committed on GitHub; fetch the latest state in each new environment.
- [ ] Attach actual logo, media assets, couple portrait and approved portfolio materials.
- [ ] Configure service credentials in environment secrets (never commit them).
- [ ] Start with Phase 1; implement one task and approve before continuing.
- [ ] Review `docs/tasks/ACCEPTANCE_MATRIX.md` and `docs/prd/19_FINAL_AUDIT_DECISIONS.md`.

