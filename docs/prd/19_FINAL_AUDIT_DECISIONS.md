# V1 Audit Resolution Log

This file records final decisions agreed after the first 24-document handover package. Use as authority when earlier PRDs are ambiguous; the relevant PRDs and task manifest have been reconciled.

| Topic | Final decision | Implementation rule |
|---|---|---|
| Locales | Public `/id` and `/en` paths | Root redirects to saved preference, default `/id`; keep equivalent page; localized metadata/hreflang |
| Access | Dynamic RBAC through Super Admin | Adi manages role/permission assignments, including user overrides; protected owner access; backend and Payload enforced |
| Poetrie | Admin, editable operational permissions | Initial content/CRM privileges, pricing view-only and no user/system changes; Adi may adjust |
| CRM dependency | Foundation first | Persisted secure lead service before Phase 3 quotation and contact forms; full CRM dashboard Phase 4 |
| Staging | Isolated and restricted | Distinct PostgreSQL/media/secrets; protection; DEMO data only; no production PII |
| Content samples | Development Seed Data | 3 demo hero media, 6 demo projects, approved services, demo logos, 3 demo articles, 10 fake leads; no fictional prices; all visibly DEMO |
| Editorial workflow | CMS Draft Preview | Authorized preview before publication, preview never indexed and AI translations require human approval |
| Device | iPad-first | No mandatory local Mac. Cloud workspace, browser review, instructions usable from iPad |
| Agent workflow | Codex-First | GitHub canonical repo, Codex implements, Codespaces as fallback, Vercel Preview reviewed by Adi |

## Remaining open items — not blockers to foundation coding
- Brand artwork and authentic founders' photo must be supplied for accurate production presentation. No generative replacement.
- Pricing amounts, descriptions and commercial terms; verified portfolio cases; permission to display client brands and testimonials.
- Final domain, email sender, approved WhatsApp and social accounts, object storage/database/email vendor procurement.
- Final legal documents and retention schedule to be reviewed before collecting production leads.

## Handover readiness
**Ready to begin Phase 1 F01** after Adi authorizes implementation in the actual GitHub repository. **Not ready for public launch** until pending business/legal/asset items and QA gates are resolved.

