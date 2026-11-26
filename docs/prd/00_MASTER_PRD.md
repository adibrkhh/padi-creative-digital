# Master PRD — PAdi Creative Digital

Status: **V1 implementation-ready specification baseline**; open business/content/vendor decisions are explicitly marked PENDING. Site is not implemented.

## Vision
Build a distinctive Creative Digital Studio website that earns trust through selected work, thoughtful strategy, creative capabilities and an approachable founder-and-partner story. Support qualified inbound leads and editorial publishing without requiring developer edits.

## Audience
Indonesian SMEs, brands and organizations, plus English-language prospective collaborators and clients.

## Key decisions
- Brand: PAdi Creative Digital (Poetrie + Adi, meaning extends beyond the initials). Studio-first, founder-backed.
- Design: Japanese Editorial Light, existing brushstroke PA + red Enso logo, restrained editorial motion.
- Public languages: Indonesian default and English selectable ID/EN. Themes: Auto default, Light, Dark.
- Headline: EN `Creative ideas. Real impact.` / ID `Ide kreatif. Dampak nyata.`
- Hero: three CMS-managed media positions, balanced logo/headline, dual CTA, mobile swipe.
- Homepage: Hero; Selected Works; Our Expertise; The Studio; Clients & Experience; How We Work; Pricing Preview; Insights Preview; Contact CTA; Footer.
- Work: featured manual order, video preview, `/work`, two detail modes Visual Showcase or Case Study.
- Expertise: four pillars, twenty subservices and expandable list.
- Pricing: hybrid starting-from and quotation, service-based retainers and custom projects; no prices set yet.
- CMS: Payload headless content + custom operational dashboard, independently designed CRM and RBAC.
- Stack/hosting: Next.js full-stack/TypeScript, PostgreSQL, object storage, Vercel, GitHub.
- Environments: Development, Staging, Production with independent secrets and production data protection.
- Routing: `/id/...` and `/en/...`; `/` resolves saved locale or defaults to `/id`.
- Role permissions: Dynamic RBAC configured by Adi in Super Admin, enforced at API/collection level, with protected recovery access.
- Workflow: AI-agent-first on MacBook (changed from iPad-first on 2026-11-24), GitHub as source of truth, local run or Vercel preview for review, Codespaces fallback, section acceptance.
- Safe demo content: development/staging seed records only; Payload draft preview and human editorial approval.
- Delivery: five phases, modular work, automated testing + responsive/manual approval for each task.
- Domain and business email: **deferred to pre-launch**.

## PRD index
| ID | Section | File |
|---|---|---|
| 01 | Brand and UI system | `01_BRAND_DESIGN_SYSTEM.md` |
| 02 | Routes and navigation | `02_SITEMAP_NAVIGATION.md` |
| 03 | Hero | `03_HERO.md` |
| 04 | Selected Works / project pages | `04_SELECTED_WORKS.md` |
| 05 | Services | `05_OUR_EXPERTISE.md` |
| 06 | Studio story | `06_THE_STUDIO.md` |
| 07 | Clients/experience | `07_CLIENTS_EXPERIENCE.md` |
| 08 | Process | `08_HOW_WE_WORK.md` |
| 09 | Pricing | `09_PRICING.md` |
| 10 | Insights | `10_INSIGHTS.md` |
| 11 | Contact/footer | `11_CONTACT_FOOTER.md` |
| 12 | CMS/dashboard | `12_CMS_ADMIN.md` |
| 13 | CRM/leads | `13_CRM_QUOTATION.md` |
| 14 | Auth/roles | `14_AUTH_RBAC.md` |
| 15 | Data model | `15_DATABASE.md` |
| 16 | Architecture/hosting | `16_TECH_ARCHITECTURE.md` |
| 17 | Non-functional/legal | `17_SEO_PERFORMANCE_SECURITY.md` |
| 18 | Roadmap/handover | `18_DEVELOPMENT_ROADMAP.md` |
| 19 | Audit resolutions | `19_FINAL_AUDIT_DECISIONS.md` |

## Cross-cutting acceptance criteria
1. Every applicable public route has reviewed ID/EN content, accessible responsive layouts, SEO metadata and keyboard navigation.
2. Users can choose Light/Dark/Auto; Auto responds to device preference, selected mode persists.
3. CMS changes only affect intended content and are validated; drafts do not publish accidentally.
4. CRM data never appears publicly; role limits are server-enforced.
5. Each task passes documented tests and explicit manual sign-off before next task.

## Pending decisions (do not assume)
- Official domain, email addresses, WhatsApp number, social links, address, legal business details.
- Exact package prices, deliverables, currency presentation for foreign visitors, quotation budget bands.
- Final approved ID/EN studio copy, service copy, portrait and portfolio photos/videos.
- Which logos/testimonials can be legally shown and specific customer case metrics.
- Detailed vendor selection for managed PostgreSQL, object storage and email delivery (AI translation: DeepL API Free, decided 2026-11-26, see 19_FINAL_AUDIT_DECISIONS).
- Privacy Policy/Terms copy and data retention notice reviewed for applicable legal requirements.
- Hosting provider, email sender, production domain and third-party accounts can be finalized before deployment; no invented integration secrets.

