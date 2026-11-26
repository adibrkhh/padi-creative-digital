# CRM & Smart Quotation

## Shared lead intake
Both `/pricing` quotation and `/contact` submit to one validated backend endpoint/domain service; distinguish `origin` and prefilled service/package. Suggested fields: contact name, organization optional, WhatsApp, email optional (notification preference and reliable contact validation), requested services, budget band **PENDING**, project details, consent, created timestamp. Do not collect unnecessary clinical or other sensitive information.

Lead schema, validation, idempotency and persistence are delivered in **Phase 1** before public form integration in Phase 3. Full pipeline UI remains Phase 4; Phase 3 forms must already create genuine persisted records and return valid success/error states.

Implemented with P04 (Adi, 2026-11-26): contact form fields name, WhatsApp/phone (country code picker, normalized to E.164, made-up numbers refused), at least one service (four pillars or Lainnya) and consent required; business name and email (typo suggestions) optional; the story is optional unless only Lainnya is chosen; budget band still PENDING. Notifications start in the studio ("Calon klien" with a New count on Beranda); email notification follows once a provider is chosen and approved. Spam defense: honeypot, minimum fill time, 5 attempts per client per 10 minutes; idempotency key per form.

## Pipeline
`New` → `Contacted` → `In Discussion` → `Proposal Sent` → `Won` OR `Lost`. Admin can move between statuses with recorded audit events; flexible backtracking permitted if documented. Kanban and table/list views, assignee, notes, timestamps, filters, source and priority.

## Notifications
- V1: Email to configured admin recipients + in-dashboard notification when valid new lead is saved. Failure to deliver email must not discard lead. Retry/log failures safely.
- **WhatsApp-Ready:** visitors can open official WhatsApp direct contact; automated WhatsApp lead notifications are **future** pending provider, consent and approval.

## Security & privacy
Server validation, rate limiting/spam defense, consent recording, access checks, no PII in analytics/URLs/logs. Server-side persistence first; show user success only after saved. Prevent duplicate submissions and limit attachment types if introduced later.

## Acceptance
1. Valid submission becomes one `New` lead with accurate source and selected services.
2. Authorized Adi/Poetrie users see leads according to roles; unauthorized requests fail.
3. Status changes, assignment and notes are logged; notifications are resilient and do not expose client details publicly.
4. Invalid/spam requests fail safely and never send ghost notifications.

