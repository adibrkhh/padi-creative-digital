# Features

What the code does today (2026-11-27). Per-task details and decisions are
in [development/](development/); requirements in [prd/](prd/).

## Public website (`/id`, `/en`)

Common to every page: Indonesian and English with a language switch that
keeps you on the same page (or, when that page has no version in the other
language, the section list); light, dark and auto themes; sticky header
with one contact call to action; phone menu sheet; floating contact button
on phones and tablets; skip link, visible focus, keyboard support, reduced
motion; footer with contact methods and social links once approved, each with its icon (WhatsApp shown as 62 811 1003 8368, linked to wa.me); branded
404 in the visitor's language.

| Page | Content | Source |
| --- | --- | --- |
| Home | Hero with media carousel; Selected Works; Our Expertise (four pillars, accordion); Tentang Kami / About Us (C06: an endless center-mode carousel with a card per person from a CMS list, bio in a pop-up, LinkedIn, personal social accounts, email); Clients & Experience (monochrome card grid: logo-only cards, one-colour silhouettes in the theme colour, own colours on hover; roles named in the intro; testimonials); How We Work (five steps); pricing preview; latest articles; contact call to action | CMS (Hero, Projects, Services, Studio, Clients, Testimonials, Process, Packages, Articles), static fallback |
| `/work` | All published projects, service filter | CMS Projects |
| `/work/[slug]` | Visual Showcase or Case Study template, gallery (images, muted videos), services, approved client name, next project, enquiry link | CMS Projects |
| `/pricing` | Retainers, projects, à la carte, custom solutions with the quotation form (`?package=` preselects a package) | CMS Packages; approved lists as "price on request" until prices are approved |
| `/insights` | Newest first, category filter, pages of 9 | CMS Articles (reviewed language versions only) |
| `/insights/[slug]` | Category, title, author, date, cover, structured body (headings, lists, quotes, images, safe links), three related articles; other-language slug redirects | CMS Articles |
| `/contact` | Short form: name, business (optional), WhatsApp with country code, email (optional), services, message, consent; instant field hints; success and error states | CRM intake |
| `/privacy`, `/terms` | Labelled DRAFT pages describing what the site actually does | Static, awaiting legal review |

Content rules: DEMO projects and articles and PENDING notes appear in
development and Preview only, never in Production. Nothing on the site is
invented: logos, testimonials, client names, prices and metrics appear only
after they are entered and approved in the CMS.

SEO: per-page title, description and canonical; hreflang for the language
versions that exist; Open Graph; JSON-LD (Organization, Article,
CreativeWork; never for DEMO); sitemap; noindex until launch.

## PAdi Studio (`/studio`)

| Area | What it does | Permission |
| --- | --- | --- |
| Sign-in | Email and password, show password, lock after 5 failures (15 min), suspended accounts refused | — |
| Beranda | Overview cards for the areas you may use | signed in |
| CRM | List or board (six stages), stage tabs, search, filters (source, person, priority) kept in the address, side panel with details, stage change with undo, notes, person responsible, priority, history | `crm.read` / `crm.write` |
| Privacy requests (O03) | Copy one person's data (JSON) or delete it permanently (name typed to confirm), audited without personal data | `crm.delete` |
| Akun | Create accounts with initial password and roles, suspend/activate, reset password, per-user permission overrides | `users.manage` |
| Peran & izin | Edit roles and their permissions (Super Admin protected) | `roles.manage` |
| Audit log | Access and account changes | `audit.read` |
| Profil saya | Name, password change (ends other sessions) | signed in |
| Panduan | Help centre in Indonesian | signed in |
| Search | Ctrl/⌘ + K or `/`: pages, quick actions, enquiries; G + letter jumps on desktop | signed in (enquiries need `crm.read`) |

Layout: sidebar on desktop, drawer with blurred backdrop on tablets and
phones; every pop-up blurs the background; unsaved-change warnings.

## Content panel (`/studio/konten`, Payload)

Indonesian, branded like the studio. Site settings need `system.manage` to change (O03). Edits: Hero, Services, Process,
Studio (including the list of people behind PAdi), Site settings (logo, dark logo, favicon, email, WhatsApp, social
accounts), Projects, Clients, Testimonials, Pricing packages, Articles,
Article categories, Media.

- Page addresses (slugs) of articles, projects and article categories fill
  in from the title or name as it is typed (a hand-written slug is kept;
  "Isi dari judul" refreshes it). Date fields open a calendar above the
  page with a "Hari ini" button.
- After creating an entry the panel returns to its list: categories and
  media at once, entries with drafts (articles, projects, packages, clients,
  testimonials) once published (a draft stays open). Never from a side
  drawer (e.g. "+ new category" inside an article); editing stays open.
- Portraits uploaded to Media are framed alike on the website (C06d); the
  logo trim option sits in a closed "Khusus logo" section.
- Drafts, versions (collections keep up to 25 per document), publish;
  publishing needs `content.publish` (`pricing.write` for packages).
- Two languages per field; English shows on the site only when it is
  filled (and, for articles, ticked "reviewed").
- "Isi dari versi Indonesia (DeepL)": fills empty English fields in the
  form; nothing is saved automatically.
- Clients and testimonials need documented permission ("Disetujui")
  before they can be published.
- Media: public or private, alt text in both languages, browser-side
  shrinking, server WebP sizes, logo trim and size options.
- Drag and drop sets the order of clients, testimonials, packages,
  articles and categories; projects use an order number (lower first).
- Publishing refreshes the website on the next page load.
- **Pratinjau** (C04): opens the real page with the latest drafts, for
  editors with `content.read`; a "Mode pratinjau" bar marks it, and it ends
  with "Keluar pratinjau" or when the studio session ends.

## Demo data for testing (Q01)

Ten fictional, DEMO-labelled CRM leads can be added to Development or
Staging (`npm run seed:demo` or the **Demo data** workflow) and removed
again. Never on Production.

## Not built yet

| Item | Status |
| --- | --- |
| Email notification for new enquiries (O02) | Deferred by Adi 2026-11-28 to a later version (enquiries are watched in the CRM and on WhatsApp) |
| Lead retention period and schedule | Built and OFF (Q03); needs the period after legal review |
| Staging environment | Buckets exist; database and Vercel environment not set up |
| Production activation of the CMS | Switch built (Q03, `CMS_PRODUCTION_APPROVED`); needs Adi's approval and Production database and tokens |

See [KNOWN_ISSUES.md](KNOWN_ISSUES.md).
