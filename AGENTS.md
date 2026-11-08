# Working Agreement — All AI Agents

1. Source of truth: approved PRD files in `docs/prd/`; explicit latest instruction from Adi supersedes documents. Flag conflicts and request clarification.
2. Scope control: only change files required for current task; no opportunistic redesign or unrelated refactors. Preserve existing user changes.
3. One-step guided workflow: propose task → await authorization → implement → test → report → await acceptance.
4. Never fabricate brand/client logos, testimonials, project metrics, package prices, business address, domain, social handles, legal claims or the approved logo. Use `PENDING` placeholders in development only.
5. Stack: Next.js full-stack, TypeScript, Tailwind and scoped CSS, Payload CMS, PostgreSQL, separate object storage; Vercel target. Confirm compatible supported versions from official docs before installation.
6. Public UI must support ID/EN and light/dark/auto, responsive layout, accessible keyboard operation and reduced-motion preference. Japanese Editorial Light identity applies throughout.
7. Security: authorization enforced server-side; protect secrets, CRM PII, admin routes, uploads and API. No real personal data in seed/test fixtures.
8. Keep content/CMS adapters and CRM domain code separate so CMS can be replaced in future. Avoid Base64-embedded large media.
9. Run available lint, typecheck, unit/integration, responsive and relevant end-to-end tests. If a check cannot run, clearly state why; do not claim it passed.
10. Do not deploy to production, purchase domains or services, or send external notifications without explicit approval.
11. Track decisions in PRDs and task status in `docs/tasks/TASK_MANIFEST.md`; never silently treat open decisions as approved.
12. Work **Codex-First, iPad-first**: use GitHub as source of truth; do not require an always-on local Mac. Provide a browser-openable Vercel preview when a user-facing task is ready for review. Use Codespaces as cloud debugging fallback.
13. Enforce configurable permissions in BOTH Payload and custom operational endpoints. Adi's protected Super Admin recovery access must not be removable through ordinary role edits.
14. Demo seed content is development/staging-only, visibly labeled DEMO, and must never be deployed or copied into Production by default.

