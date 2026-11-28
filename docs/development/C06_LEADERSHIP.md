# C06: Leadership carousel

Status: implemented on `feature/c06-leadership-carousel`, stacked on C05
(#43). Awaiting Adi's review. The branch adds one migration.

Requested by Adi on 2026-11-28 with a mockup: replace the founder list in
the homepage Studio section with a "Fluid Interactive Carousel" for
"Leadership / Founder & Co-Founder", using the project's colours ("nanti
kamu improvisasi saja, yang jelas saya ingin seperti itu").

## What the visitor sees

- Header "03 / About Us" (ID "03 / Tentang Kami") and the serif heading
  "The people behind PAdi." (ID "Orang-orang di balik PAdi."), with the
  introduction paragraphs next to it. (First drafted as "The Leadership" /
  "The minds behind the vision."; Adi asked to keep the original "Tentang
  Kami" idea and a personal introduction, so the copy was rewritten.)
- A large thin circle behind the active card.
- **One card per person**, the active one in the middle. Phones and
  tablets show a portrait card (Adi's second mockup); desktops from 1024 px
  show a wide landscape card with the photo on the left and the same
  content on the right (Adi's third reference). The waiting card fades out
  at the screen edge. Both cards hold:
  - the photo on top, in black and white, or the initial until a photo
    exists;
  - the name in serif uppercase, with a faint "01" on the same line;
  - the role, a script signature and a one or two sentence bio;
  - at the bottom, "Read bio ↗" on the left and small icons on the right
    (LinkedIn, personal social accounts, email);
  - each button or icon appears only when it is filled in.
- **"Read bio"** opens a pop-up on the same page:
  - it shows the photo, role, name, the full bio and the same icons;
  - the page behind is dimmed and blurred and does not scroll;
  - it closes with ×, Escape or a click outside, and focus returns to the
    button.
- **The other card waits at the side**: 90 % size, 50 % opacity,
  grayscale. Clicking it makes it active. On desktop it is fully visible;
  on tablets and phones it peeks in from the edge.
- **Navigation**: ← arrow, "01 • 02", → arrow. Arrow keys work while
  focus is in the carousel, and phones and tablets can swipe.
- The slide takes 700 ms (ease-in-out); with reduced motion it is instant.

## Adaptations to the mockup

| Mockup | Built | Why |
| --- | --- | --- |
| Stock portraits | Authentic photos uploaded in the CMS; initials until then, with a PENDING mark in development and Preview only | AGENTS rule 4, PRD 06 |
| "Founder & Co-Founder" | Adi: Founder & Digital Strategist; Poetrie: Creative Partner (editable) | PRD 06: do not claim roles Poetrie does not hold |
| Hand-written signature | The person's name in a script font, hidden from screen readers | No real signature has been supplied |
| Colours | Project tokens (paper, ink, enso red), light and dark themes | Japanese Editorial Light identity |

## Content panel (Studio)

Per person (Adi, Poetrie): display name, role, short bio (on the card),
**Foto potret**, **Bio lengkap** (pop-up), **Profil LinkedIn** (must be a
linkedin.com address), **Email** and **Media sosial pribadi** (Instagram,
TikTok, Facebook, YouTube, Behance, Dribbble, X, Threads; https only). The
couple photo field is hidden; its data stays in the database.

Two migrations: `20261128_090116_c06_leadership` (columns) and
`20261128_094409_c06b_leader_socials` (social account tables). Development
needs the **Database migration** workflow before the new code reads it.
New tables get their permissions from the migration role's default
privileges (F02 connection guide), as before.

The kicker and heading defaults changed. A database that already saved the
Studio section keeps its stored texts; change them in the panel if needed.

## Accessibility

- Carousel region with `aria-roledescription="carousel"`; each card is a
  group "1 of 2: Adi"; a polite live region announces the new card.
- The inactive card is `inert` (not reachable with Tab); the arrows are
  real buttons with names and are disabled at the ends.
- "Read bio" opens a modal `<dialog>` named after the person; icon links
  have names ("Adi on LinkedIn", "Adi on Instagram", "Email Adi").

## Checks

- `npm run check`: lint, typecheck, 235 unit tests (photo, bio, links and
  social accounts; invalid addresses and unknown platforms are dropped;
  nothing is invented in the static content).
- PostgreSQL migration test (19 migrations, 110 foreign keys, table list):
  apply, no-op, rollback, re-apply. Run locally on PostgreSQL 16 with the
  version guard removed; CI runs it on PostgreSQL 17.
- Payload integration: 54.
- Browser (`homepage-studio.spec.ts`, desktop/tablet/phone): arrows, keys,
  side card, live announcement, inert inactive card; axe on every public
  page in light and dark themes.
- End to end on a production build with the CMS (25 checks): invalid
  LinkedIn refused; photo, bio, LinkedIn, Instagram and email appear; the
  pop-up opens without leaving the page, ignores arrow keys, closes with
  Escape, ×, or a click outside, and returns focus; swipe on tablet and
  phone; axe clean in light and dark; reduced motion.
- Size sweep, light and dark, with a 900-character bio: 320, 360, 375,
  390, 414, 600, 768, 820, 1024, 1180, 1280, 1366, 1440, 1920 and phone
  landscape 844×390. Checks: no page overflow, active card fully visible,
  nothing outside the card or cut, name and number do not overlap, arrows
  do not cover the card, the side card is visible, the pop-up fits the
  screen and is centred. All clean.
- Found and fixed during the sweep: the pop-up sat in the top-left corner
  (the global reset removed the dialog's automatic centring); icons
  wrapped to a second row on 390 px phones.
