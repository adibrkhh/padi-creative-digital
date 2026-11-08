# Payload CMS & Custom Operations Dashboard

## Approved architecture
Payload CMS manages editorial content. A custom operations dashboard handles CRM pipeline, quotation workflow, operational pricing views and notifications. Both run within the Next.js full-stack architecture while authorization is independently enforced. Design adapters/domain contracts so a future custom CMS can replace Payload without rewriting CRM.

## Editorial collections
Hero configuration, media library, projects, service pillars, studio profile, clients/experience, permitted testimonials, process steps, pricing packages, articles/categories, global site settings, localized navigation/footer and admins/users (subject to documented roles).

## CMS experience
- Branded editorial interface with draft/publish, preview, searchable media and data validation.
- Hero triple-slot media picker; Selected Works featured toggle and manual order; project Visual Showcase/Case Study template switch.
- Articles with two languages, AI-assisted translation **draft only**, mandatory human review and publish decision.
- Media references point to separately hosted assets; never embed multi-MB Base64 blobs in document content.
- Draft Preview: authorized Adi/Poetrie editors can preview unpublished changes without public exposure, with expiring preview sessions and clear draft indication.
- Seed Data: controlled, idempotent sample content for Development and Staging only. Include 3 Hero media, 6 DEMO projects, four real-approved service pillars, DEMO experience logos, 3 DEMO insights, draft pricing cards without fabricated prices, and 10 fictional CRM leads. No production seed execution.

## Operations dashboard
Lead list/Kanban by status, lead detail, notes, assignment, activity log, quotation source, email notification indication, package management according to roles, settings. Distinguish content authoring UI from CRM privileges, even if sharing authentication.

Dynamic role/permission editor is accessible to Adi as Super Admin. Permissions are checked by Payload collection operations and custom endpoints; a limited admin must not bypass read-only pricing via content API.

## CMS replacement strategy
Use explicit content read/write interfaces, IDs/slugs stable beyond CMS, documented exports of relational content/assets, independent CRM tables/services. Migration to fully custom CMS is a future project requiring schema mapping, testing and content transfer, not a one-click guarantee.

## Acceptance
Editors can publish approved projects/articles from CMS, while only authorized users can read/edit leads. Workflow tests ensure drafts/AI translations never accidentally publish.

