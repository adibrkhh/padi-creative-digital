# Task Manifest — AI Agent Execution Queue

**F01 status: Pending Final Review. All other tasks: NOT STARTED.** Do not treat PRD completion as implementation. Each task must be approved individually and verified against linked PRDs.

F01 implementation and local test results have been reviewed by Adi and approved
for final code review through `feature/f01-project-foundation` → `main`.
Commit, push and Pull Request are authorized; merge, deployment and F02 are not.
F01 is not accepted or DONE until Adi approves the Pull Request review.

| ID | Phase | Deliverable | Primary PRD | Depends on |
|---|---|---|---|---|
| F01 | 1 | Repository, dependencies, Next/Payload foundation, docs | 16,18 | — |
| F02 | 1 | PostgreSQL/schema, storage interfaces, environment separation, DEMO-only seed safeguards | 12,15,16 | F01 |
| F03 | 1 | UI tokens, bilingual routing, theme switch, global header | 01,02 | F01 |
| F04 | 1 | Auth, dynamic RBAC foundations, test harness | 14,17 | F01,F02 |
| F05 | 1 | CRM lead persistence, validation and access-protected intake service | 13,15 | F02,F04 |
| H01 | 2 | Hero & CMS media slots | 03 | F02,F03 |
| H02 | 2 | Selected Works grid & preview | 04 | F02,F03 |
| H03 | 2 | Expandable Expertise | 05 | F03 |
| H04 | 2 | Studio + founders portrait | 06 | F03 |
| H05 | 2 | Clients/Experience + optional testimonials | 07 | F02,F03 |
| H06 | 2 | Five-step timeline | 08 | F03 |
| H07 | 2 | Pricing preview | 09 | F02,F03 |
| H08 | 2 | Insights preview | 10 | F02,F03 |
| H09 | 2 | Contact CTA + footer | 11 | F03 |
| P01 | 3 | Work listing and both project templates | 04 | H02 |
| P02 | 3 | Full pricing and working quotation submission | 09,13 | H07,F05 |
| P03 | 3 | Insights listing and bilingual article detail | 10 | H08 |
| P04 | 3 | Contact/legal pages with working lead submission | 11,17 | H09,F05 |
| O01 | 4 | Custom CRM pipeline dashboard, notes, assignment and events | 13,15 | F05,P02 |
| O02 | 4 | Email/dashboard notifications | 13 | O01 |
| O03 | 4 | CMS operational polish, editable permission matrix & protected recovery | 12,14 | F04,O01 |
| Q01 | 5 | Integration tests, accessibility/responsive review | 17,18 | all preceding |
| Q02 | 5 | SEO, privacy/legal review, performance/security | 17 | Q01 |
| Q03 | 5 | Staging + production readiness, domain/email pre-launch | 16,18 | Q02 |

## Execution constraints
- Validate F05 persistence before implementing P02/P04 forms. The frontend may be styled earlier, but forms may not be marked done until real integration tests pass.
- For F02 seeds, create *clearly fictional* DEMO content only in Development/Staging; real founder/client attribution remains PENDING until approved.
- iPad review links are part of acceptance for user-facing tasks; lack of a browser preview is a reported blocker, not a silent pass.
- Follow `ACCEPTANCE_MATRIX.md` for minimum test scenarios, then implement additional task-specific tests as needed.

### Task update template
`ID / Status / Owner / Scope / Files Changed / Checks Run / Screenshots or Preview / Blockers / Adi Approval Date`.

### First approved-action request
Before writing implementation code, ask: “May I start F01? Here are the exact files and tests I plan to create.”

