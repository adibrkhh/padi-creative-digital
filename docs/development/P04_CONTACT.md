# P04 + F05 — Contact page, lead intake and legal pages

Status: implemented on `feature/p04-contact`; awaiting Adi's review.
PRD 11 (contact), PRD 13 (CRM intake), PRD 15 (data), PRD 17 (security,
privacy). Decisions (Adi, 2026-11-26): notifications in the studio first
(email later, after a provider is chosen and approved); short form; legal
pages as labelled drafts until reviewed.

## What visitors get

- `/{locale}/contact`: approved contact copy (PRD 11), the lead form, and
  the official email/WhatsApp once published in Site settings.
- Form: Nama*, Nomor WhatsApp*, Ceritakan kebutuhan*, consent*; optional
  Nama usaha, Email, services of interest (the four PRD 05 pillars). No
  budget field until ranges are approved (PRD 13 PENDING).
- Errors are shown per field (and announced), focus moves to the first
  problem, and what was typed is kept. Success ("Terima kasih…") is shown
  only after the lead is saved; no response time is promised (PRD 11).
- `/{locale}/privacy` and `/{locale}/terms`: DRAFT pages describing what the
  site actually does; open points (retention period, contact address,
  governing law) are marked PENDING. Legal review is required before
  Production.
- The floating contact button is hidden on `/contact` itself.

## Data and safety (F05)

- Hand-written migration `20261126_150000_f05_crm_leads`: `crm_leads`,
  `crm_lead_events` (append-only, enforced by a trigger) and
  `crm_intake_attempts`. Not Payload collections, so Payload's APIs cannot
  expose them. Database checks: source, locale, status, E.164 WhatsApp,
  message length.
- Shared intake (`src/server/crm/intake.ts`) for `/contact` now and the
  `/pricing` quotation later (P02): one transaction saves the lead and its
  `created` event; a per-form idempotency key means double clicks and
  retries never create two leads; at most 5 attempts per client per 10
  minutes (salted hash of the network address, kept one day).
- Spam: a hidden honeypot field and a minimum fill time (3 s, only when
  JavaScript provided the start time) — answered like success, nothing
  saved. Validation always runs first, so people who press Send early see
  what is missing.
- No personal data in logs or URLs; errors log only a database error code.
- Saving requires the CMS switch (Preview). Elsewhere the form validates but
  answers "cannot send in this environment" — never a false success.

## Studio

- **Calon klien** (`/studio/calon-klien`, needs *Lihat leads*): newest
  first, *Baru* badge and count, WhatsApp opens `wa.me`, email opens mail.
  *Tandai sudah dihubungi* needs *Kelola leads* and records who and when.
- Beranda shows a "Calon klien" card with the number of new messages.
- Panduan has a "Calon klien" section.
- The full pipeline (all statuses, notes, assignment, board) is O01; email
  notification is a follow-up once Adi chooses a provider.

## Applying on Development (before testing the Preview)

Run the **Database migration** workflow for Development on this branch (or
on `main` after merge) so `20261126_150000_f05_crm_leads` is applied.
Default privileges already give the runtime role access to new tables.

## Checks

Unit (lead rules), PostgreSQL integration (schema, append-only events, phone
check), Payload/pg integration (intake, idempotency, rate limit, crm.read /
crm.write), browser (form errors, kept values, no false success, legal
pages, English labels), boundaries (lazy Payload bridge behind the switch).
