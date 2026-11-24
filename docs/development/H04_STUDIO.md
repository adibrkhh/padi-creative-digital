# H04 The Studio

Status: implemented on `feature/h04-studio`; awaiting Adi's review. PRD:
`docs/prd/06_THE_STUDIO.md`. Stacked on `feature/h02-selected-works`.

## Scope

- `StudioSectionContent` contract (people, paragraphs, optional portrait that is
  either an authentic image or a PENDING slot) and static adapter copy.
- `src/components/home/studio-section.tsx`, rendered after Our Expertise (PRD 00
  order); `id="studio"` is the target of the header "Studio" link.

## Content rules applied

- Studio-first, founder-backed: the studio is introduced first; Adi Barokah and
  Poetrie appear together with small role labels.
- Roles and descriptions follow PRD 06. Poetrie is "Creative Partner / Mitra
  Kreatif" and is never described as a designer (unit test guards this). Her
  medical profession is not published without Adi's approval.
- Introduction paragraphs are drafts (EN/ID) recorded in PRD 06.
- No stock or generated people imagery: until the authentic photo exists,
  development/staging show a dashed PENDING slot labeled "Foto asli Adi &
  Poetrie — PENDING"; Production renders no portrait.

## Layout

- Desktop: portrait left, story and people right.
- Tablet/mobile: heading and story first, portrait after (max 26rem) so the
  header link lands on readable content — found by a browser test on tablet.

## Verification

Node 24.22.1 / npm 11.9.0, Chromium, 2026-11-24 — see PR for final numbers:
lint, typecheck, unit (38), Studio browser spec 9/9 across desktop, tablet,
mobile; full dev/production suites and Production gate check in the PR.

## Known gaps

- Authentic founders' portrait (PENDING).
- Intro copy review; CMS editing after F02/F04.
