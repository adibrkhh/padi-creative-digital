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
12. Work **MacBook-first** (Adi's decision, 2026-11-24, superseding the earlier iPad-first workflow): use GitHub as source of truth; Adi reviews user-facing work on a MacBook, either by running the pushed branch locally (`npm run dev`) or through a Vercel preview when available. Local commands on the Mac are acceptable but must be explained step by step. Use Codespaces as cloud debugging fallback.
13. Enforce configurable permissions in BOTH Payload and custom operational endpoints. Adi's protected Super Admin recovery access must not be removable through ordinary role edits.
14. Demo seed content is development/staging-only, visibly labeled DEMO, and must never be deployed or copied into Production by default.

## Cross-account AI agent handover

15. GitHub is the durable project source of truth; approved PRDs and Adi's latest explicit instructions govern scope.
16. Every task must have a progress record: scope, status, files, checks/results, unresolved risks, next action and approval state. Maintain task status in `docs/tasks/TASK_MANIFEST.md` and the current handover in `docs/HANDOVER.md`.
17. Before handover, save all important authorized changes through Git commits and push them to the authorized remote branch. Record branch, commit and PR; verify remote availability. If blocked, explicitly record what remains local and why. Never commit secrets or unrelated user changes.
18. Never assume uncommitted changes, local files, installed tools, credentials or chat history are available in another account/environment. A local commit alone is not remotely available until pushed.
19. New agents must read `START_HERE.md`, `AGENTS.md`, `docs/HANDOVER.md` and `docs/tasks/TASK_MANIFEST.md`, then relevant PRDs. Fetch and verify remote state before continuing; handover snapshots can become stale.
20. Never store secrets, tokens, passwords or credentials in handover/progress documents. Reference environment variable names and secure configuration procedures only. Handover does not authorize a new task, merge or deployment.
