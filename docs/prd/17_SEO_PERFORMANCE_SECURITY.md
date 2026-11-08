# V1 Mandatory Non-Functional Requirements

## SEO & bilingual
- Unique localized title/description, canonical URLs, hreflang alternatives, XML sitemap, robots rules, Open Graph/social images and appropriate organization/article/project structured data.
- Semantic headings, readable content, accessible site navigation and meaningful image alt text.
- Noindex admin, staging/private content, drafts and preview routes; no misleading structured claims.

## Performance
- Optimize image formats/sizes, responsive `srcset`, lazy-load offscreen assets, prevent layout shift.
- Video uses poster, muted viewport-aware playback and pause outside viewport; avoid downloading all full-size videos at once.
- Prefer efficient server rendering/caching; measure Core Web Vitals on representative mobile conditions and optimize regressions.

## Security
- HTTPS, secure session cookies, robust auth/RBAC, server validation, rate limits/anti-spam, SQL injection/XSS/CSRF protections, safe file upload controls, secret handling and security headers.
- Audit privileged actions, minimal access to PII, encryption in transit and managed service backups. No hidden admin URLs treated as an access control.

## Privacy/legal
- Dedicated Privacy Policy and Terms pages V1, affirmative notice/consent on lead forms, documented purpose, storage, retention and contact for requests. Final legal copy **PENDING review**; do not fabricate legal compliance guarantees.
- Consent for published client logos/testimonials; no third-party analytics tracking before suitable consent assessment.

## Tests and gates
- Automated unit/integration/end-to-end tests for lead submission, auth/RBAC, content publish and locale routes.
- Responsive desktop/tablet/mobile review including Dark/Light/Auto and keyboard/reduced-motion accessibility.
- Manual screenshot and behavioral sign-off by Adi after each section; pre-launch vulnerability and performance review.

