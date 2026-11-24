# Development Roadmap & Acceptance Gates

## Approved five phases
1. **Foundation:** repo setup, Next.js/Payload/PostgreSQL, cloud tooling, dynamic RBAC base, CRM lead persistence, design system, bilingual and theme components.
2. **Homepage:** Header, Hero, Selected Works, Expertise, Studio, Clients, Process, Pricing Preview, Insights Preview, Contact CTA, Footer.
3. **Dedicated Pages:** Work listing/detail templates, Pricing, Insights articles, Contact, Privacy and Terms. Quotation forms must save to the already-implemented CRM lead service.
4. **Operations:** CMS polish, CRM forms/pipeline, email+dashboard notifications, roles/admin controls.
5. **QA & Pre-Launch:** integration, privacy/security, SEO, performance, responsive checks, staging, deployment readiness; official domain/email configuration after Adi decides.

## Required steps per task
1. Read scope and dependencies; propose changed files and tests.
2. Wait for Adi approval before editing.
3. Implement only the approved scope using reusable components.
4. Run available checks and visibly validate desktop/tablet/mobile.
5. Report files, tests, unresolved issues and visual preview; wait for acceptance.
6. Update task manifest and approved decisions once accepted.

**MacBook acceptance (updated 2026-11-24, replaces iPad acceptance):** For public UI tasks provide short review instructions for Adi's MacBook — the branch to pull and commands to run locally, and a Vercel preview URL when available. Check responsive layouts at desktop, tablet and phone widths; Safari on macOS is the primary manual browser.

## Definition of done
- Feature matches its section PRD and is functional (not mock-only except explicitly agreed).
- Applicable ID/EN, theme, keyboard, mobile and reduced-motion behavior tested.
- New data/API endpoints validated; permissions enforced server-side.
- No production secrets or fabricated public-facing copy/clients/prices.
- Adi confirms completion before next section starts.

See `../tasks/TASK_MANIFEST.md` for phase-by-phase handover tasks.

