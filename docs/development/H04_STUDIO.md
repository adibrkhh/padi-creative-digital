# H04 The Studio

Status: UI stage **accepted** by Adi on 2026-11-24 at `767884c`; PR #9 merged to `main` on 2026-11-25 as `ecdb708`.
Poetrie's profession is not shown (Adi's decision); first names only. PRD:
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

## Indonesian copy revision (Adi, 2026-11-24)

At Adi's request all Indonesian copy was reviewed again from a prospective client's
perspective, using wording common on professional Indonesian websites (e.g. header
"Portofolio", "Tentang Kami", "Hubungi Kami"; "Pembuatan Website"; "Iklan Meta
(Facebook & Instagram)"). English unchanged. Revisions recorded in PRDs 02–06 and 08;
rule in PRD 19. Hero headline and CTAs remain as fixed by PRD 03.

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
