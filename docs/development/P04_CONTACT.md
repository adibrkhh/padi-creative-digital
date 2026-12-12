# P04 + F05 — Contact page, lead intake and legal pages

Status: implemented on `feature/p04-contact`; awaiting Adi's review.
PRD 11 (contact), PRD 13 (CRM intake), PRD 15 (data), PRD 17 (security,
privacy). Decisions (Adi, 2026-11-26): notifications in the studio first
(email later, after a provider is chosen and approved); short form; legal
pages as labelled drafts until reviewed.

## What visitors get

- `/{locale}/contact`: approved contact copy (PRD 11), the lead form, and
  the official email/WhatsApp once published in Site settings.
- Form (Adi, 2026-11-26 guards):
  - Nama*; Nama usaha (optional).
  - **Nomor WhatsApp / Telepon*** with a country code picker (Indonesia +62
    by default). The box takes only the national number: a typed +, the
    country code or a leading 0 is removed with a short note why; the full
    number is previewed. Server and browser refuse impossible or made-up
    numbers (Indonesian mobiles must start with 8 and have 9–12 digits; one
    digit repeated 7+ times or 7+ consecutive digits are refused).
  - Email (optional) with a strict format check (no commas, spaces, double
    @) and a "did you mean …?" for typos of common providers (gnail.com,
    gmail,com, yahoo.co.di, hotmial.com …): one tap to fix, or "Alamat saya
    sudah benar" for a real but unusual address.
  - **Layanan yang dibutuhkan*** — required: the four pillars or **Lainnya**.
  - Ceritakan kebutuhan — optional when a listed service is ticked;
    required (10+ characters) when only Lainnya is ticked.
  - Consent*. No budget field until ranges are approved (PRD 13 PENDING).
- Errors are shown per field as the visitor leaves it and again before
  sending (announced, same rules as the server), focus moves to the first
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

## Studio — CRM (Adi, 2026-11-26: one menu, safe changes)

- Menu **CRM · Calon klien** (`/studio/crm`, needs *Lihat leads*); the old
  `/studio/calon-klien` address redirects here.
- List: tabs per stage with counts (Semua, Baru, Sudah dihubungi, Dalam
  diskusi, Penawaran dikirim, Deal, Tidak lanjut), search by name, business,
  email or WhatsApp digits; newest first; cards on phones.
- Detail opens in a **side panel over the list** (Adi, 2026-11-26: no page
  change): `/studio/crm?lihat={id}` keeps the tab and search, closes with ×,
  Escape or a click outside, and old `/studio/crm/{id}` links redirect to
  it. It shows contact with *Chat WhatsApp*, the message, consent time,
  **Tahap** (stage picker), **Catatan** and **Riwayat**; full screen on
  phones.
- Guarded stage change (needs *Kelola leads*): the save button wakes only
  after another stage is picked; a confirmation names the change
  ("Baru → Sudah dihubungi"); after saving, **Batalkan** returns to the
  previous stage. Stages can move back any time (PRD 13). If someone else
  changed the stage meanwhile, the save is refused instead of overwriting.
- Notes (needs *Kelola leads*) are permanent (no edit/delete; database
  trigger), with author and time. Every stage change is in the history
  with who and when.
- Migration `20261126_170000_f05b_crm_notes` adds `crm_lead_notes`.
- Beranda shows the number of new enquiries; Panduan has a "CRM · Calon
  klien" section. Assignment, priority and a board view remain O01; email
  notification follows once a provider is chosen.

## Studio search (command palette, Adi 2026-11-26)

- Search button left of the light/dark toggle in the studio and the content
  panel; also Ctrl/⌘+K or "/". ↑ ↓ choose, Enter open, Esc or a click
  outside close.
- Finds pages (with descriptions and extra words such as "harga", "logo",
  "leads"), quick actions (new project, upload media, new client,
  testimonial or package, create account, change password, view website,
  new enquiries) and, with *Lihat leads*, enquiries by name, business,
  email or WhatsApp digits (server action, checks the session and
  permission; at most six results), opening them in the CRM side panel.
- Recently opened pages come first (kept in this browser only). Everything
  is filtered by the account's permissions.
- Jump keys: outside a text box, G then a letter opens a page directly
  (B Beranda, C CRM, R Ringkasan konten, H Hero, K Karya, L Layanan,
  T Testimoni, M Media, P Paket harga, S Pengaturan situs, A Akun,
  I Peran & izin, U Audit log, O Profil saya, N Panduan, E Artikel). The letters show
  next to each page in the search list. Desktop only: on phones and
  tablets (touch or narrower than 64rem) the keys and hints are off.
- The search box is tall (fixed height, up to 42rem) rather than square.
- Every pop-up blurs what is behind it (8px, like Payload's own modals):
  search, confirmations, the CRM side panel, the studio and content panel
  phone/tablet menus and the website's phone menu.
- Studio phone/tablet menu (below 60rem): the menu button opens the
  sidebar as a full-height drawer from the left over the blurred page, the
  same as the content panel (replaces the small drop-down).

## Website language (Adi, 2026-11-26)

- Hero and Selected Works no longer fall back to Indonesian on `/en`: an
  empty English hero text uses the approved English copy (media still from
  the CMS), and a project appears on `/en` once its English title is filled
  (the Karya panel says so; DeepL assist fills it). *Superseded for
  projects on 2026-12-12 (Adi): /en lists the same projects as /id, with
  the Indonesian text where English is empty.*

## Applying on Development (before testing the Preview)

Run the **Database migration** workflow for Development on this branch (or
on `main` after merge) so `20261126_150000_f05_crm_leads`,
`20261126_170000_f05b_crm_notes` and
`20261126_190000_f05c_lead_message_optional` are applied.
Default privileges already give the runtime role access to new tables.

## Checks

Unit (lead rules), PostgreSQL integration (schema, append-only events, phone
check), Payload/pg integration (intake, idempotency, rate limit, crm.read /
crm.write), browser (form errors, kept values, no false success, legal
pages, English labels), boundaries (lazy Payload bridge behind the switch).
