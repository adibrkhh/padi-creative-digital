# C06: Leadership carousel

Status: implemented on `feature/c06-leadership-carousel`, stacked on C05
(#43). Awaiting Adi's review. The branch adds one migration.

Requested by Adi on 2026-11-28 with a mockup: replace the founder list in
the homepage Studio section with a "Fluid Interactive Carousel" for
"Leadership / Founder & Co-Founder", using the project's colours ("nanti
kamu improvisasi saja, yang jelas saya ingin seperti itu").

## What the visitor sees

- Label "About Us" (ID "Tentang Kami", no number), the serif heading "The
  people behind PAdi Creative Digital." (ID "Orang-orang di balik PAdi
  Creative Digital.") and the introduction under it, in one left-aligned
  column. (First drafted as "The Leadership" /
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
  - the role and the short bio (no signature, Adi 2026-11-28);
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
- **Infinite loop in center mode** (Adi, 2026-11-28): the active card is
  always in the middle, with the previous person on the left and the next
  person on the right, going round (on the last card the first person waits
  on the right; on the first card the last person waits on the left). It
  works for any number of people; with two, the other person waits on both
  sides. The side cards fade out softly at the screen edge.
- **Navigation**: ← arrow, "01 • 02 • …", → arrow, arrow keys, a swipe on
  phones and tablets, a two-finger trackpad swipe and dragging with the
  mouse.
- **Native scrolling** (Adi, 2026-11-28, after testing on a MacBook: the
  gallery at the top felt right, the scripted carousel felt delayed). The
  strip scrolls like that gallery: real horizontal scrolling with
  scroll snapping, so trackpads, touch and momentum behave exactly as the
  system does. `scroll-snap-stop: always` keeps it to one card per swipe,
  even a strong one. The endless loop repeats the list and, once the
  scroll rests in an outer copy, jumps by whole copies to the middle one,
  which cannot be seen. The middle card is decided when the scroll rests
  (restyling cards during the scroll made the browser snap back). The fade
  at the edge sits on a wrapper (on the scrolling element it stopped
  trackpad scrolling in Chrome). A mouse drag moves the strip directly and
  then slides to the nearest card, or the next one after a quick flick.
  Vertical scrolling over the cards still scrolls the page, and a drag
  never opens a card or a link.
- **Every card has the same size**, whatever its text: names are cut to
  two lines (one on desktop) and the short bio to four lines with "…"; the
  full text is in the pop-up. More people can be added without changing
  the card.
- The slide takes 700 ms (ease-in-out); with reduced motion it is instant.

## Adaptations to the mockup

| Mockup | Built | Why |
| --- | --- | --- |
| Stock portraits | Authentic photos uploaded in the CMS; initials until then, with a PENDING mark in development and Preview only | AGENTS rule 4, PRD 06 |
| "Founder & Co-Founder" | Adi: Founder & Digital Strategist; Poetrie: Creative Partner (editable) | PRD 06: do not claim roles Poetrie does not hold |
| Hand-written signature | Left out (Adi: the space goes to the description) | No real signature has been supplied |
| Colours | Project tokens (paper, ink, enso red), light and dark themes | Japanese Editorial Light identity |

## Content panel (Studio)

**Orang di balik PAdi** is a list (C06c, Adi 2026-11-28: there can be
more than two people). Each row is one card, in the list order:
"Tambah Orang" adds a person, rows can be dragged to reorder or removed
(at least one, at most twelve). Rows are labelled with the person's name.
Per person: display name, role (English, shared by both languages), short
bio (on the card, per language), **Foto potret**, **Bio lengkap** (pop-up,
per language), **Profil LinkedIn** (must be a linkedin.com address),
**Email** and **Media sosial pribadi** (Instagram, TikTok, Facebook,
YouTube, Behance, Dribbble, X, Threads; https only). The couple photo
field is hidden; its data stays in the database.

On the English site a person without an English short bio keeps the
approved English copy of the same name, otherwise the Indonesian bio, so
nobody disappears from one language. The DeepL button fills every
person's English short and full bio.

### Portrait framing (C06d)

Photos come in every size and framing (a tight head-and-shoulders shot
next to a full-length photo with lots of backdrop). On upload the server
finds the person, the area that differs from a plain background, and stores
it with the media item (`subject`, fractions of the image; the file is not
changed). The website then frames every portrait alike: the person's width
plus a margin fills the card, with a little headroom above the head, from
the head down to the upper body, never past the photo's edges. Photos
without a plain background, and photos that are already tight, are shown as
before (filling the card from the top). Photos uploaded before this change
have no subject yet: upload them again to get the framing.

The logo option in Media ("Pangkas ruang kosong di tepi") now sits in a
closed section "Khusus logo (abaikan untuk foto)" so a photo upload does not
suggest it.

Four migrations, all needed before the new code reads the database
(**Database migration** workflow):

1. `20261128_090116_c06_leadership`: photo, bio, LinkedIn and email
   columns for Adi and Poetrie.
2. `20261128_094409_c06b_leader_socials`: their social account tables.
3. `20261128_121148_c06c_people_list`: the people list. It copies Adi's
   and Poetrie's cards (current content and every saved version, both
   languages, photo, links and social accounts) into the list, then
   removes the fixed columns. Rollback copies the first two people back.
4. `20261128_134021_c06d_media_subject`: the subject box on media items.
New tables get their permissions from the migration role's default
privileges (F02 connection guide), as before.

The kicker and heading defaults changed. A database that already saved the
Studio section keeps its stored texts; change them in the panel if needed.

## Content panel polish (Adi's first article, 2026-11-28)

- Slugs of articles, projects and article categories follow the title (or
  the category name) while typing: lower case, no accents, "&" as "dan" /
  "and", at most 90 (60) characters. A slug written by hand is kept; a
  button "Isi dari judul" offers the suggestion again.
- Date fields (article publication date, permission date) open the calendar
  in a layer above the page, so the narrow sidebar cannot cut it off, with a
  "Hari ini" button.
- After creating an entry the panel returns to its list (Adi): article
  categories and media after the first save; collections with drafts only
  once published ("Simpan Draf" keeps the work open, e.g. to add the
  English version); never inside a side drawer, so "+ new category" from an
  article keeps the article open; saving an existing entry stays open.
- The featured article on the homepage keeps long titles calmer: a smaller
  size with balanced lines.
- Article categories are created once in "Kategori artikel" and then only
  chosen on each article. An article appears on /insights (and replaces
  the DEMO articles) once its Indonesian version is ticked "Sudah ditinjau"
  and published.

## Article pages: bugs found in Adi's test (2026-11-28)

| Report | Cause | Fix |
| --- | --- | --- |
| /insights sometimes showed the DEMO articles instead of the real one | The content cache key was only a name: the wrapper function reads the same for every loader, so a result cached by older code (another shape) outlived a deployment for up to an hour | The cache key includes a fingerprint of the loader's code (`publishedOrDraft`) |
| No category tabs with a single category | The filter was shown only from two categories | Shown from the first category ("Semua" + category) |
| "Baca artikel" could not be clicked | The animated cue sat on top of the card link and swallowed the click (same on project cards) | The cue lets clicks through (`pointer-events: none`) |
| A lone "·" before the date | The date followed a long category and wrapped | The date has its own line |
| Clicking "Artikel" / an article seemed to do nothing | The server prepares the page with no visible feedback | A thin progress bar at the top from the click until the page shows; list pages (/insights, /work) show a skeleton while loading. Detail pages keep a real 404 for unknown addresses (a loading skeleton there would answer 200). |
| Category page falling back to DEMO when an article had no category | "Any article" was counted through categories | Counted directly (publishing already requires a category) |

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
- PostgreSQL migration test (21 migrations, 110 foreign keys, table list):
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
- Size sweep, light and dark, with a 40-character name, a 200-character
  short bio and a 900-character full bio: 320, 360, 375, 390, 414, 600,
  768, 820, 1024, 1036, 1100, 1152, 1180, 1200, 1280, 1366, 1440, 1536,
  1680, 1920 and phone landscape 844×390. Also checked: both cards have
  the same height, and on desktop the text never makes the card taller
  than its photo. Checks: no page overflow, active card fully visible,
  nothing outside the card or cut, name and number do not overlap, arrows
  do not cover the card, the side card is visible, the pop-up fits the
  screen and is centred. All clean.
- People list (local database with data): the migration copied both cards
  with photo, links, Instagram, both languages and 38 saved versions;
  rollback put them back; saving one language keeps the other.
- Content panel: the list shows the names, "Tambah Orang" adds an open row
  with every field, saving shows the new person as the last card.
- Infinite loop and input (production build, 40 checks): center mode with
  two and three people, previous/next going round on both ends, cursor
  drag, trackpad swipe, vertical page scroll kept, click after drag.
- Found and fixed during the sweep: the pop-up sat in the top-left corner
  (the global reset removed the dialog's automatic centring); icons
  wrapped to a second row on 390 px phones.
