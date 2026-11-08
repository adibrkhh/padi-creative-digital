# START HERE — PAdi Creative Digital

Status: **F01 ACCEPTED and merged; F02 has not started.** The application is a dormant-CMS scaffold, not a completed public website.

Start with the [current handover](docs/HANDOVER.md), [change history](docs/CHANGELOG.md) and [task manifest](docs/tasks/TASK_MANIFEST.md).

**Preferred workflow:** Adi works from an iPad. Codex handles repository changes and automated tests. GitHub is the durable source of truth, Codespaces is an optional browser-based terminal, and Vercel preview URLs are the review surface.

## Instructions for Codex / AI coding agents
1. Read `AGENTS.md`, `docs/HANDOVER.md`, `docs/tasks/TASK_MANIFEST.md`, `docs/prd/00_MASTER_PRD.md`, `docs/prd/16_TECH_ARCHITECTURE.md`, and `docs/prd/18_DEVELOPMENT_ROADMAP.md` before making changes.
2. Read the relevant *section-specific* PRD and task in `docs/tasks/` before each implementation.
3. Inspect the repository and current code. Do not assume application scaffolding exists.
4. Implement **one approved task/section at a time**. Briefly state plan, touched files, and dependencies before implementation.
5. Validate acceptance criteria and test desktop/mobile, ID/EN, light/dark/auto where applicable.
6. Present result, changed files, test output, known gaps; **wait for Adi's approval** before moving on.
7. `PENDING` means obtain a decision or use clearly labeled non-public placeholders; never invent client names, pricing, achievements or credentials.
8. Use `/id/...` and `/en/...` for public pages. The root redirects according to saved preference, falling back to `/id`. Preserve equivalent page when changing locale.
9. Never ask Adi to run a mandatory Mac-only command. Explain any service configuration requiring browser access on iPad in one step at a time.

## Suggested first prompt
> Read START_HERE.md, AGENTS.md, docs/HANDOVER.md and docs/tasks/TASK_MANIFEST.md. Verify the latest GitHub branch, commits and PR state. Report current status and outstanding F02 prerequisites; await explicit authorization before implementation.

## Handover checklist
- [ ] Review and approve PRDs; resolve launch-critical `PENDING` items.
- [x] Repository and F01 foundation are committed on GitHub; fetch the latest state in each new environment.
- [ ] Attach actual logo, media assets, couple portrait and approved portfolio materials.
- [ ] Configure service credentials in environment secrets (never commit them).
- [ ] Start with Phase 1; implement one task and approve before continuing.
- [ ] Review `docs/tasks/ACCEPTANCE_MATRIX.md` and `docs/prd/19_FINAL_AUDIT_DECISIONS.md`.

