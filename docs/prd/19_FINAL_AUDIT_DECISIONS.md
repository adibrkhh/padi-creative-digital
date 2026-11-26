# V1 Audit Resolution Log

This file records final decisions agreed after the first 24-document handover package. Use as authority when earlier PRDs are ambiguous; the relevant PRDs and task manifest have been reconciled.

| Topic | Final decision | Implementation rule |
|---|---|---|
| Locales | Public `/id` and `/en` paths | Root redirects to saved preference, default `/id`; keep equivalent page; localized metadata/hreflang |
| Access | Dynamic RBAC through Super Admin | Adi manages role/permission assignments, including user overrides; protected owner access; backend and Payload enforced |
| Poetrie | Admin, editable operational permissions | Initial content/CRM privileges, pricing view-only and no user/system changes; Adi may adjust |
| CRM dependency | Foundation first | Persisted secure lead service before Phase 3 quotation and contact forms; full CRM dashboard Phase 4 |
| Staging | Isolated and restricted | Distinct PostgreSQL/media/secrets; protection; DEMO data only; no production PII |
| Content samples | Development Seed Data | 3 demo hero media, 6 demo projects, approved services, demo logos, 4 demo articles, 10 fake leads; no fictional prices; all visibly DEMO |
| Editorial workflow | CMS Draft Preview | Authorized preview before publication, preview never indexed and AI translations require human approval |
| Device | MacBook-first (changed 2026-11-24; was iPad-first) | Adi reviews on a MacBook; local `npm run dev` or Vercel preview; step-by-step commands allowed |
| Service pillars (2026-11-24) | Keep PRD 05 | Four pillars and twenty subservices exactly as PRD 05; handover-brief variant rejected |
| "Featured Gallery" (2026-11-24) | Hero visual gallery | Refers to PRD 03's three CMS media slots; no additional homepage section |
| Homepage build order (2026-11-24) | UI first, CMS later | Typed content contracts + static adapter (approved copy or labeled DEMO/PENDING dev data); Payload adapter swapped in after F02/F04; CMS-dependent sections not DONE until connected |
| Missing copy (2026-11-24) | Agent completes faithfully | Translations/labels must not deviate from PRD meaning; recorded in the section PRD for Adi's review |
| DEMO files in Production (2026-11-24) | Allowed to remain unreferenced | DEMO content is never rendered in Production builds; the placeholder SVGs may stay in `public/` |
| Indonesian copy (2026-11-24) | Agent reviews and corrects ID directly, reading as a prospective client | Most users are Indonesian: ID copy must be easy to understand and use wording common on professional Indonesian websites; read it as a prospective client (common industry terms such as brand, landing page, company profile allowed); English stays exactly as the PRDs; PRD-fixed ID copy (headline, Hero CTAs) unchanged; revisions recorded in the section PRD |
| Homepage Insights layout (2026-11-25) | One main + three supporting | Supersedes "one main and two supporting" in PRD 10: main article cover (4:3) beside its text, three 16:10 cards in one row below; fixed cover ratios for predictable crops; Japanese Editorial Light styling kept (no rounded cards or shadows) |
| Cost principle (2026-11-25) | Minimal cost, free where possible, widely used technology | Prefer free tiers of well-known services (Neon Free, Cloudflare R2 free quota, GitHub Actions, Vercel) and built-in open-source features over obscure or paid third-party services; any paid plan needs Adi's approval. Vercel Hobby's non-commercial terms must be reviewed before launch |
| Authentication (2026-11-25) | Payload built-in local auth | Email + hashed password in the existing `users` table; no third-party auth provider. MFA deferred; when added, standard TOTP authenticator apps (no paid SMS). Owner recovery through a protected manual GitHub Actions workflow until an email service is chosen (F05) |
| AI translation provider (2026-11-26) | DeepL API Free | Panel button fills empty English fields from the saved Indonesian copy (Hero, Karya; Media alt text) as an unsaved form draft; the editor reviews and saves a draft or publishes. Never auto-publishes, never overwrites English already written, never sends links/slugs. Key `DEEPL_API_KEY` in Vercel only; target US English |
| Agent workflow | AI-agent-first | GitHub canonical repo, AI agent (Codex or Claude) implements, Codespaces as fallback, Adi reviews locally or via Vercel Preview |

## Remaining open items — not blockers to foundation coding
- Brand artwork and authentic founders' photo must be supplied for accurate production presentation. No generative replacement.
- Pricing amounts, descriptions and commercial terms; verified portfolio cases; permission to display client brands and testimonials.
- Final domain, email sender, approved WhatsApp and social accounts, object storage/database/email vendor procurement.
- Final legal documents and retention schedule to be reviewed before collecting production leads.

## Handover readiness
**Ready to begin Phase 1 F01** after Adi authorizes implementation in the actual GitHub repository. **Not ready for public launch** until pending business/legal/asset items and QA gates are resolved.

