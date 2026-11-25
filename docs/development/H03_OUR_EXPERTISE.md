# H03 Our Expertise

Status: UI stage **accepted** by Adi on 2026-11-24 at `563e943` on
`feature/h03-our-expertise`; PR #6 merged to `main` on 2026-11-25 as `9c56289`. Pillar summaries approved and added the same day.
PRD: `docs/prd/05_OUR_EXPERTISE.md`. The branch is stacked on
`feature/h06-how-we-work` because it extends the H06 homepage content foundation;
it should be merged after H06 (or retargeted to `main` once H06 is merged).

## Scope

- `ExpertiseSectionContent` contract and canonical pillar keys in
  `src/content/contracts/homepage.ts`; static adapter data in
  `src/content/adapters/static/homepage.ts`.
- `src/components/home/expertise-section.tsx` (client component) and scoped styles.
- Homepage renders Expertise before How We Work, matching the PRD 00 order;
  `id="expertise"` is the target of the header "Keahlian / Expertise" link.

Copy: pillar and service names in English are exactly PRD 05. Indonesian names,
the heading/kicker and the pricing link label were added on 2026-11-24 and recorded
in PRD 05. One-sentence pillar summaries were drafted at Adi's request, approved
on 2026-11-24 and are shown at the top of each expanded panel.

## Interaction and accessibility

- Four rows, all closed on load; opening one closes any other; clicking an open
  row closes it.
- WAI-ARIA accordion pattern: `h3 > button[aria-expanded][aria-controls]`, panel
  `role="region"` labelled by its button and `hidden` when closed (not reachable
  by keyboard or screen reader). Enter/Space toggle; ArrowUp/ArrowDown wrap
  between headers; Home/End jump to first/last.
- Short open fade (220ms) removed by the global reduced-motion rule.
- Each panel lists five services and a "Lihat harga / View pricing" link to
  `/{locale}/pricing#{pillar key}`.

## Service list layout fix (Adi's review, 2026-11-24)

Adi noticed the Enso rule beside "Desain Media Sosial" extended below its text.
Cause: the two-column grid stretched each item to its row's tallest neighbour
("Materi Kreatif Pemasaran & Kampanye" wraps to two lines at ~1150–1300px).
The list now uses CSS multi-column flow (`columns: 2`, items `break-inside: avoid`):
items run down each column with uniform spacing and no row-alignment gaps, and
each rule matches its own text. Reading order is unchanged (PRD 05 order, down
the first column then the second). A browser test now requires every item's
height to equal its rendered line count × line height (±1px); it failed on the
previous CSS ("Desain Media Sosial: 23.3px off its 1-line text").

## Hydration and tests

CI run 45428280091 failed once on the tablet project: the test clicked the first
pillar immediately after navigation, before React hydrated the client component,
so the click was lost and `aria-expanded` stayed `false`. Reproduced locally by
delaying JavaScript chunks by 3s (immediate click: `false`; click after
hydration: `true`). The section now sets `data-hydrated` once interactive, and the
Expertise browser tests wait for it before interacting. Behavioral assertions are
unchanged; the Expertise spec then passed 60 of 60 repeated runs.

## Verification

Node 24.22.1 / npm 11.9.0, Chromium, 2026-11-24:

- ESLint and TypeScript: passed.
- Vitest: 25 tests passed (3 new: exact four pillars and twenty English services,
  Indonesian key parity, unique keys).
- Development browser suite: 72 passed (15 new across desktop, tablet, mobile).
- Production build and production browser suite: 72 passed.
- `npm ls --all` and `git diff --check`: passed.

New browser tests: initial closed state, single-open behavior, panel contents,
pricing link target, full keyboard operation, header link landing on the section,
no horizontal overflow.

## Known gaps

- `/pricing` does not exist yet (P02), so the pricing links currently lead to a
  404. PRD 05's "working pricing navigation" is complete only after P02 provides
  the anchors recorded in PRD 09.
- Pillar/service copy is not CMS-editable until the Payload adapter exists.
- Adi's review on the Vercel preview.
