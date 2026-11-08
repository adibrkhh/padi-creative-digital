# Conceptual Data Model (not final migrations)

PostgreSQL is the relational source of truth. Payload-controlled entities may use Payload's schema/collection support; CRM tables remain within a separable business domain. Do not implement duplicate overlapping models without adapter design.

| Entity | Core fields / relationships |
|---|---|
| User | id, name, email, auth identity, assigned roles, active, timestamps |
| Role | id, name, protected flag, permission assignments |
| UserPermissionOverride | user, permission, allow/deny, changedBy, changedAt |
| Media | id, object key/url, MIME, width/height, poster, alt per locale, uploader |
| Project | id, slug, localized title/summary, category, mode, featured/order, published, media relations |
| Service | id, pillar key, localized content, sort, pricing anchor |
| ClientExperience | id, category, logo media, consent state, display order, project relation |
| Testimonial | id, client relation, approved quote, permission, published |
| PricingPackage | id, key, service type, price mode, amount nullable, currency, localized inclusions, published |
| Article | id, locale translations, slugs, body, category, editorial status, reviewed flags, featured order |
| Lead | id, source, name, contact, service/package references, budget band, description, consent, status, assignee, timestamps |
| LeadEvent | id, lead id, actor id, event type, from/to status, timestamp, sanitized metadata |
| LeadNote | id, lead id, author id, note, timestamp |
| Notification | id, recipient, type, lead id, delivery status, attempt count, timestamp |
| SiteSetting | ID/EN strings, links, mode options, approved contact configuration |

## Core constraints
- Unique published slug per locale for article/project; carefully define locale route mapping.
- Referential integrity; prevent orphaned media/relationships and preserve audit event history.
- Financial fields typed decimal or integer minor currency units; avoid floating-point prices.
- PII access audit and retention/delete/export workflow subject to Privacy Policy.
- CRM `Lead`, `LeadEvent` and essential auth/permission schema migrations run with Foundation in Phase 1. Maintain explicit ownership boundaries so Payload cannot accidentally expose these collections.

## Acceptance
- Schema documented prior to first migration and reviewed for CMS/CRM ownership boundaries.
- Migration tests, uniqueness checks and permission-aware query tests.

