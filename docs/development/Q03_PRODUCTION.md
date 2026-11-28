# Q03 — Production readiness (switches built, all OFF)

Status: implemented on `feature/q03-production-readiness`, awaiting review.
Decision (Adi, 2026-11-27): lead retention is built configurable and stays
OFF until the period is decided after the legal review. Nothing in this
task activates Production; each step in [DEPLOYMENT.md](../DEPLOYMENT.md)
still needs Adi's approval.

## 1. CMS on Production: explicit approval switch

`src/lib/env/cms-switch.ts` turns the CMS on only when `CMS_ENABLED=1`.
On Production (`VERCEL_ENV=production` or `APP_ENV=production`) it also
requires `CMS_PRODUCTION_APPROVED=1`. Without it the studio stays at 404,
the API at 503 and the site serves the static content (DEMO is never shown
on Production). Tests: `tests/foundation/cms-switch.test.ts`.

Rollback: remove `CMS_PRODUCTION_APPROVED` on Vercel Production and redeploy.

## 2. Workflows with a Production target

**Database migration** (`db-migrate.yml`) and **Account owner**
(`access-owner.yml`) now list `production`. A Production run stops unless
the `confirm` input is exactly `production`; only then the runner gets
`--confirm-production` (migration guard) or `confirm-production` (owner).
Add Adi as a required reviewer on the GitHub Environment `production` so
each run also waits for an approval click.

## 3. Lead retention (OFF by default)

- Period: GitHub Environment variable `LEAD_RETENTION_DAYS` (30–3650).
  Empty = off: the run reads and deletes nothing.
- A lead is "stale" when its latest activity (lead update, history event or
  note) is older than the period.
- **Lead retention** workflow (manual only, no schedule): `dry-run` counts
  per status; `apply` deletes the stale leads with their notes and history
  in one transaction and writes one audit event
  `lead.retention-deleted` (counts only, no names or contact details).
  Production `apply` needs `confirm` = `production`.
- Local: `npm run crm:retention -- --target=development [--apply]`.
- Code: `scripts/lead-retention-lib.mjs` (rules, tested in
  `tests/foundation/lead-retention.test.ts`) and `scripts/lead-retention.mjs`.
- After the legal review: set the period, run `dry-run`, then `apply`; a
  schedule can then be added to the workflow (separate approval).

## Checks

- Unit tests (switch, retention rules), lint, typecheck: see the PR.
- Real-database run on local PostgreSQL 16: off without a period; dry-run
  counted one stale lead; apply deleted it with notes and events, kept a lead
  with a recent note, left no orphan rows and wrote the audit row.
