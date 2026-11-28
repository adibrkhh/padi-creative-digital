# C06: Leadership carousel

Status: implemented on `feature/c06-leadership-carousel`, stacked on C05
(#43). Awaiting Adi's review. The branch adds one migration.

Requested by Adi on 2026-11-28 with a mockup: replace the founder list in
the homepage Studio section with a "Fluid Interactive Carousel" for
"Leadership / Founder & Co-Founder", using the project's colours ("nanti
kamu improvisasi saja, yang jelas saya ingin seperti itu").

## What the visitor sees

- Header "03 / The Leadership" (ID "03 / Kepemimpinan") and the serif
  heading "The minds behind the vision." (ID "Sosok di balik visi kami."),
  the introduction paragraphs next to it, and a large thin circle in the
  background.
- One card per person, the active one in the middle:
  - white (raised paper) card, rounded, soft shadow;
  - portrait in black and white, or the initial while no photo exists;
  - large faint number "01", role, serif uppercase name, script signature,
    one or two sentence bio;
  - "Read bio ↗" opens the full bio inside the card (only when a full bio
    is filled in);
  - LinkedIn and email icons (only when filled in).
- The other card peeks at the side: 90 % size, 50 % opacity, grayscale.
  Clicking it makes it active.
- Below: ← arrow, "01 • 02", → arrow. Arrow keys work while focus is in
  the carousel, and phones and tablets can swipe.
- The slide takes 700 ms (ease-in-out); with reduced motion it is instant.
- Phone: photo above the text. Tablet and desktop: photo left, text right.

## Adaptations to the mockup

| Mockup | Built | Why |
| --- | --- | --- |
| Stock portraits | Authentic photos uploaded in the CMS; initials until then, with a PENDING mark in development and Preview only | AGENTS rule 4, PRD 06 |
| "Founder & Co-Founder" | Adi: Founder & Digital Strategist; Poetrie: Creative Partner (editable) | PRD 06: do not claim roles Poetrie does not hold |
| Hand-written signature | The person's name in a script font, hidden from screen readers | No real signature has been supplied |
| Colours | Project tokens (paper, ink, enso red), light and dark themes | Japanese Editorial Light identity |

## Content panel (Studio)

Per person (Adi, Poetrie): display name, role, short bio (on the card),
**Foto potret**, **Bio lengkap**, **Profil LinkedIn** (must be a
linkedin.com address), **Email**. The couple photo field is hidden; its
data stays in the database. Migration `20261128_090116_c06_leadership`
adds the columns (Development needs the **Database migration** workflow
after merge).

The kicker and heading defaults changed. A database that already saved the
Studio section keeps its stored texts; change them in the panel if needed.

## Accessibility

- Carousel region with `aria-roledescription="carousel"`; each card is a
  group "1 of 2: Adi"; a polite live region announces the new card.
- The inactive card is `inert` (not reachable with Tab); the arrows are
  real buttons with names and are disabled at the ends.
- "Read bio" has `aria-expanded`/`aria-controls`; icon links have names
  ("Adi on LinkedIn", "Email Adi").

## Checks

- `npm run check`: lint, typecheck, 235 unit tests (mapping of photo, bio
  and links; invalid LinkedIn/email addresses are dropped; nothing is
  invented in the static content).
- PostgreSQL migration test (18 migrations, 106 foreign keys): apply,
  no-op, rollback, re-apply. Run locally on PostgreSQL 16 with the version
  guard removed; CI runs it on PostgreSQL 17.
- Payload integration: 54.
- Browser (`homepage-studio.spec.ts`, desktop/tablet/phone): arrows, keys,
  side card, live announcement, inert inactive card; axe on every public
  page in light and dark themes.
- End to end on a production build with the CMS (17 checks): a
  non-LinkedIn address is refused; photo, bio, LinkedIn and email appear
  after publishing; "Read bio" opens; empty fields show no buttons; swipe
  on tablet and phone; no horizontal overflow; axe clean in light and dark;
  reduced motion has no slide animation.
