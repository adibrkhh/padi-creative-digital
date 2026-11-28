# C05: WhatsApp format and contact/social icons

Status: implemented on `feature/c05-whatsapp-format`, stacked on O03 (#42).
Awaiting Adi's review. No migration.

Adi's requests (2026-11-28):

- "format inputan WhatsApp … otomatis dalam format default 62 811 1003 8358
  seperti web bca.co.id"
- "saat tampil di web utama, formatnya seperti itu"
- "media sosial dan kontaknya diganti icon, misalkan WhatsApp diganti jadi
  logo saja", with a screenshot of the BCA footer

## Bug fixed

A number typed as `081110038368` was shown as typed and linked as
`wa.me/081110038368`. That link does not open WhatsApp, because wa.me needs
the international number without the leading 0.

## Now

**Content panel (Site settings → WhatsApp)**

- Any spelling is accepted: `0811 1003 8368`, `62811…`, `+62 811-…`.
- It is saved in one format: `+62 811 1003 8368`.
- An impossible number is refused with an example.

**Website (footer, /contact, homepage contact section)**

- The number is shown like BCA: `62 811 1003 8368`.
- It links to `https://wa.me/6281110038368`.
- Numbers already saved in the old format are fixed when shown; no re-save
  is needed.
- Grouping: Indonesia 3-4-4, North America 3-3-4, elsewhere groups of four.

**Icons**

- Contact methods: a WhatsApp logo before the number, and an envelope
  before the email.
- Social accounts: the platform logo before the handle taken from the
  profile address, e.g. `@padi.studio`. Without a handle, the platform name
  is shown.
- The method or platform name stays in the link for screen readers.
- Brand paths come from simple-icons 16.36.0 (CC0). They are copied into
  `src/components/site/brand-icon-paths.ts`, so there is no new dependency.
- LinkedIn is not in simple-icons (removed at LinkedIn's request), so it
  gets a generic link icon instead of an imitation of its logo.

**Homepage contact section** now offers WhatsApp as soon as the number is
set. Before, it never did. The WhatsApp PENDING note disappears with it.

Follow-up after Adi's review of the Preview the same day:

- The button reads **"Chat via WhatsApp"** ("Chat on WhatsApp" in
  English), as most business sites show it. The number itself stays in
  the footer and on /contact.
- **Footer contact column:**
  - An email or number never breaks mid-word; before, it showed as
    "…@gmail.c / om".
  - From 1024 px the contact column is as wide as its longest entry.
  - On phones and tablets (two columns) the contact column takes the full
    width.
  - Only an exceptionally long address would be shortened with "…", with
    the full text in the tooltip and the link.
- Checked at 1606, 1440, 1280, 1024, 820, 390 and 360 px with a
  32-character email: every entry on one line, nothing cut, no page
  overflow.

**CRM** uses the same formatter, with the plus: `+62 812 7391 4826`.

## Checks

- `npm run check`: 235. Covered:
  - five spellings of one number, short and foreign numbers;
  - handles per platform.
- Payload integration: 54, including `081110038368` saved as
  `+62 811 1003 8368` and `12345` refused.
- End to end through the panel and the site: 13/13. Covered:
  - typed `081110038368` is saved as `+62 811 1003 8368`;
  - the footer shows the icon and `62 811 1003 8368`, linked to wa.me, and
    the email shows its icon;
  - socials show their icons and handles;
  - the homepage contact section offers WhatsApp, and /contact shows the
    icon and number;
  - no overflow on a phone, no page errors.
- Axe: 0 issues on the homepage and /contact in both languages, light and
  dark, with the icons.
- Studio regression all green. `test:production`: 211.

## Paragraph wrapping

Adi asked whether the footer description should be justified, and chose
the recommendation instead (2026-11-28):

- Paragraphs stay left-aligned. Justified text leaves uneven gaps in narrow
  columns and on phones, and WCAG 1.4.8 advises against it.
- Paragraphs, descriptions, captions and quotes now use
  `text-wrap: pretty`: line lengths are evened out and no single word is
  left alone on the last line. On a phone, the footer text no longer ends
  with "digital." on its own line.
- Headings keep their approved line breaks.
- Browsers without support keep normal wrapping.
