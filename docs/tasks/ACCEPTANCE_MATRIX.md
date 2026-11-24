# Minimum Acceptance Matrix

Codex must document concrete test output, manual review instructions for Adi's MacBook (local run and/or preview URL) for UI changes, and any skipped test. These scenarios are mandatory minimums; not substitutes for automated unit/integration tests.

| Scope | Must verify | Pass evidence |
|---|---|---|
| Navigation & languages | `/` defaults ID; ID/EN page equivalence and persisted choice; unsupported locale safe | Route tests and interactive preview |
| Theme | Auto follows device changes; manual light/dark persists; no initial flash | Browser assertions in both themes |
| Hero | Three CMS-picked media visible; desktop balance; mobile swipe and keyboard controls | CMS edit → preview; MacBook review |
| Work | 4–6 featured manually ordered; titles always shown; detail mode per project | CMS reorder & Visual Showcase/Case Study checks |
| Video | Autoplay muted only in view; pause offscreen/tab background; one audible; reduced-motion safe | Browser media event tests/manual review |
| Expertise | Exactly four pillars, twenty agreed services; one accordion open; pricing links | Content assertions + keyboard checks |
| Studio | Adi & Poetrie accurate roles and authentic photo | Human copy/image approval |
| Clients | Category filtering works; no unapproved logos/testimonials; optional area hides empty | Permission-state fixtures |
| Process | Five steps always legible; scroll effects not required to read | Desktop/mobile reduced-motion review |
| Pricing | Published starting-from only if configured; quote-only no price; CMS sync | Admin edit and public checks |
| Leads | Valid form saves one New lead; invalid/spam rejected; no PII leaked | Integration + duplicate/permission tests |
| Roles | Adi edits permissions; initial Poetrie cannot change pricing/settings/users; APIs refuse bypass | Negative API and UI test matrix |
| CMS & Insights | Draft preview private; AI translation cannot publish without human review | Workflow and authorization tests |
| Staging | Restricted, no Production credentials/database/media, DEMO seeds only | Configuration audit and isolation test |
| Security | Rate limit, validation, admin protection, audit logs, no secrets in repo | Test suite + manual checklist |
| Accessibility | Keyboard navigation/focus; alt text; reduced motion; readable contrast | Automated scan + manual checks |
| MacBook review | Every public UI section is reviewable on Adi's MacBook (local run or Vercel preview) | Adi opens it in Safari/Chrome on macOS and signs off |

## Task completion report template
1. Task ID and PRD reference.
2. Changed files and architectural decisions.
3. Tests executed and their results (include failures/skips).
4. Branch, local run steps and/or preview URL to validate on MacBook (if UI work).
5. Remaining blockers, risks and `PENDING` data.
6. Explicit question: **“Adi, apakah section ini disetujui sebelum saya lanjut?”**
