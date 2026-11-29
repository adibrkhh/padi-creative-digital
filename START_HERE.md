# START HERE — PAdi Creative Digital

Status (2026-11-29): **The build is complete and merged to `main` (PRs up to #48; #46 CI/docs pending). Production is still the static noindex site with every Production switch off; launch needs Adi's decisions, content and the steps in `docs/DEPLOYMENT.md`. Current overview: `README.md`, `docs/HANDOVER.md`, `docs/KNOWN_ISSUES.md`. Full history: `docs/tasks/TASK_MANIFEST.md`.**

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

