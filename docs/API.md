# API and server actions

There is no separate public JSON API for the website. The public pages
read content on the server through the content adapters. Two server-side
surfaces exist: the **Payload REST API** under `/api` (used by the content
panel) and **Next.js server actions** (used by forms and the studio). Both
exist only when `CMS_ENABLED=1` and never on Production until activation is
approved; otherwise `/studio` returns 404.

All authorization happens on the server. Hiding a button in the UI is never
the protection (AGENTS rule 13).

## Payload REST API (`/api/...`)

Standard Payload REST endpoints: `GET/POST /api/<collection>`,
`GET/PATCH/DELETE /api/<collection>/<id>`, `GET/POST /api/globals/<slug>`,
`/api/users/login|logout|me`, `/api/media/file/<filename>`. GraphQL and its
playground are disabled. Responses for refused access are `403` with an
Indonesian message.

| Resource | Visitor (not signed in) | Signed-in permission needed |
| --- | --- | --- |
| `projects`, `articles` | Published documents only | `content.read` for drafts and versions; `content.write` create/update; `content.publish` publish/delete |
| `clients`, `testimonials` | Published and permission-approved entries only; internal notes never | as above |
| `article-categories` | Read | `content.write` / `content.publish` |
| `packages` | Published packages only | `pricing.read` drafts; `pricing.write` create/update/publish/delete |
| `media` | Items marked public only | `content.read` private items; `content.write` upload; `content.publish` delete |
| Globals `hero`, `services`, `process`, `studio` | Refused (the site reads them server-side) | `content.read` / `content.write`; publishing needs `content.publish` |
| Global `site-settings` | Refused | `content.read` to read; `system.manage` to save or publish (O03) |
| `users` | Refused | Own record, or `users.manage`. Create, update and delete through the API are always refused: accounts change only through studio actions. |
| `payload-preferences`, `payload-locked-documents` | Refused | Signed-in editors (Payload internals) |

`/api/media/file/<filename>` checks the same read rule, then redirects (302)
to a signed R2 link that expires after 300 seconds.

Sessions: HTTP-only `payload-token` cookie, 2-hour lifetime, server-side
session rows. Five failed sign-ins lock an account for 15 minutes.

## Server actions

Each action re-checks the session and the permission on the server, and
validates every input (ids are integers, enums are checked, text is
length-limited).

### Public (`src/server/crm/contact-action.ts`)

| Action | Purpose | Protection |
| --- | --- | --- |
| `submitContactForm` | `/contact` form and `/pricing` quotation | Field validation, consent required, honeypot, idempotency key (double submit = one lead), rate limit 5 per 10 minutes per hashed client |

### Studio sign-in and accounts (`src/app/(studio)/studio/actions.ts`)

| Action | Permission |
| --- | --- |
| `loginAction`, `logoutAction` | none / signed in. Same message for wrong email or password; suspended accounts are refused; logout deletes the server session. |
| `changePasswordAction`, `updateNameAction` | signed in (own account; password change ends the other sessions) |
| `createAccountAction`, `resetPasswordAction`, `setUserActiveAction`, `setUserRolesAction`, `setOverrideAction` | `users.manage`, with escalation checks (nobody grants rights they do not hold) and the protected owner rule |
| `createRoleAction`, `deleteRoleAction`, `setRolePermissionsAction` | `roles.manage`; the Super Admin role cannot be changed or deleted |

All account and role changes write `access_audit_events`.

### CRM (`src/app/(studio)/studio/(panel)/crm/actions.ts`)

| Action | Permission |
| --- | --- |
| `changeLeadStatusAction` | `crm.write` (with undo) |
| `addLeadNoteAction` | `crm.write` |
| `assignLeadAction` | `crm.write`; the person must be an active account with `crm.read` |
| `setLeadPriorityAction` | `crm.write` |
| `searchPaletteLeads` (`src/server/studio/palette-search.ts`) | `crm.read`; returns only what the palette shows |
| `deleteLeadAction` | `crm.delete`; the name must be typed exactly; deletes notes and history too; audited without personal data (O03) |
| `GET /studio/crm/salin/<id>` (route) | `crm.delete`; one person's data as a JSON download, `no-store`; audited (O03) |

### Content panel (`src/components/content-panel/translate-action.ts`)

| Action | Permission |
| --- | --- |
| `translateDocumentAction`, `translateTextAction` | `content.write` (`pricing.write` for packages). Fills empty English fields in the form only; nothing is saved or published. Needs `DEEPL_API_KEY`. |

## Draft preview (C04)

| Path | Behaviour |
| --- | --- |
| `GET /studio/pratinjau?path=/id/...` | Signed in with `content.read`: turns on draft mode and redirects to the page. Without a session: redirect to sign-in. Invalid `path` (not a public `/id` or `/en` page): 400. |
| `GET /studio/pratinjau/keluar?path=/id/...` | Turns draft mode off and returns to the page (or `/`). |

Each previewed request re-checks the studio session and `content.read`;
the draft-mode cookie alone shows nothing unpublished.

## Client logo silhouettes (2026-11-28)

| Path | Behaviour |
| --- | --- |
| `GET /logo-mark/<media id>?v=<version>` | One-colour PNG mask of a **published** client's logo (made once per upload from the R2 original, then cached). 404 when the CMS is off, the id is not a published client's logo, or the logo keeps its own look (busy background). With the current `v` the response is cached for a year (`immutable`), otherwise 5 minutes. |

## SEO endpoints

| Path | Content |
| --- | --- |
| `/robots.txt` | `Disallow: /` until launch; afterwards allows the site, blocks `/studio` and `/api`, links the sitemap |
| `/sitemap.xml` | Both languages of every public page with hreflang alternates, plus published projects and reviewed articles (never DEMO) |
