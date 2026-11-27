# O01 — CRM pipeline: board, responsibility, priority, filters

Status: implemented on `feature/o01-crm`; awaiting Adi's review. PRD 13
(pipeline: "Kanban and table/list views, assignee, notes, timestamps,
filters, source and priority"), PRD 14 (crm.read / crm.write). Adi: "lanjut"
(2026-11-27) after P02.

- **Daftar / Papan**: the list (with stage tabs) or a board with the six
  stages side by side (all six fit from 90rem wide; narrower screens scroll
  the board sideways inside the page). Cards show name, business, services,
  quotation package, priority, person responsible and date; the whole card
  opens the side panel. Stage changes stay in the side panel with their
  confirmation and undo (no drag and drop, so nothing moves by accident).
- **Penanggung jawab** (person responsible): an active account with *Lihat
  leads*; others are refused on the server. Deleting an account keeps the
  lead and clears the field.
- **Prioritas**: Tinggi / Normal / Rendah (default Normal); Tinggi is marked
  red in the list and on the board.
- **Filters**: Sumber (Hubungi Kami / Halaman Harga), Penanggung jawab
  (Saya, Belum ada, a team member) and Prioritas, with search; all of them,
  the tab and the view stay in the address, so actions in the side panel
  return to the same list or board.
- **History**: 'assigned' (with the name at that time) and
  'priority-changed' events, with who and when, in the append-only lead
  history. Changes need *Kelola leads* and are checked on the server.
- Studio search: "Calon klien saya" and "Papan CRM" actions. Panduan CRM
  updated.
- Migration `20261127_120000_o01_crm_assignment` (assignee foreign key with
  ON DELETE SET NULL, priority with a check, index).

Not in O01: drag and drop, email notifications (O02, needs a provider
decision), editable permission matrix (O03).

Tests: `tests/integration/crm.test.ts` (team list by permission, assign and
priority permissions and validation, filters, history, account deletion),
PostgreSQL migration checks (16 migrations, 102 foreign keys). Local studio
end-to-end: assign, prioritize, history, filters, board, board drawer and
stage change returning to the board, phone layout.

Before testing the Preview: **Database migration** on `feature/o01-crm`,
target `development`, command `migrate`.
