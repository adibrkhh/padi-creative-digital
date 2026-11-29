# PAdi Creative Digital

Bilingual (Indonesian/English) website for PAdi Creative Digital, a creative
digital studio, with an editorial CMS and an internal CRM ("PAdi Studio").
Japanese Editorial Light identity, light/dark/auto themes, responsive,
keyboard-accessible and reduced-motion aware.

PAdi represents Poetrie and Adi, while the studio brand stands independently
of its founders. Founder: Adi Barokah (Founder & Digital Strategist).
Poetrie: Creative Partner.

## Current state (2026-11-29)

- **Built and merged to `main`:** homepage (H01–H09), `/work`, `/pricing`
  with quotation form, `/insights`, `/contact`, draft `/privacy` and
  `/terms`, studio login and accounts, roles and permissions, audit log,
  content panel (Payload) for the homepage sections, site settings,
  projects, clients, testimonials, packages and articles, CRM (list, board,
  assignment, priority, notes, history, privacy copy/delete), DeepL
  translation assist, technical SEO and Content-Security-Policy, draft
  preview, automated WCAG checks, Production safeguards (all off), lead
  retention (off), one-time content copy to Production (K01).
- **Running on:** Vercel Preview with the Development database (Neon) and
  Development R2 bucket. The CMS is enabled there only.
- **Not live:** Production stays static and noindex on purpose. Launch
  needs Adi's decisions and content (domain, business email, real portfolio,
  prices, legal review) and an approved Production activation. See
  [Known issues & limitations](docs/KNOWN_ISSUES.md) and the
  [deployment guide](docs/DEPLOYMENT.md).

## Quick start (local)

Requirements: Node.js 24.22.3 (or later 24.x) and npm 11.19 or later.

```bash
npm ci
```

```bash
npm run dev
```

Open http://localhost:3000. Without CMS variables the site runs from the
static content adapter: DEMO and PENDING placeholders in development, and
none of them in Production builds. Running the CMS and studio locally needs
PostgreSQL and R2-compatible storage; see the
[installation guide](docs/INSTALLATION.md).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server (Webpack) |
| `npm run build` / `npm start` | Production build and server |
| `npm run check` | Lint, typecheck and unit tests |
| `npm run test:browser` | Playwright tests on the dev server (desktop, tablet, phone) |
| `npm run test:production` | Production build plus smoke tests, CMS variables unset |
| `npm run test:integration:postgres` | Migration lifecycle on a real PostgreSQL |
| `npm run test:integration:payload` | Payload, access and CRM integration tests |
| `npm run db:migrate:status` / `db:migrate` | Payload migrations (guarded, explicit target) |
| `npm run access:owner` | Owner bootstrap/recovery (maintenance only) |
| `npm run crm:retention` | Lead retention (off until `LEAD_RETENTION_DAYS` is set; dry run by default) |
| `npm run content:copy` | One-time content copy into an empty CMS (see docs/development/CONTENT_COPY.md) |
| `npm run seed:demo` | Ten fictional DEMO CRM leads (development/staging only) |

## Documentation

| Topic | Document |
| --- | --- |
| Architecture | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Installation | [docs/INSTALLATION.md](docs/INSTALLATION.md) |
| Environment variables | [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md) |
| Database | [docs/DATABASE.md](docs/DATABASE.md) |
| API and server actions | [docs/API.md](docs/API.md) |
| Features | [docs/FEATURES.md](docs/FEATURES.md) |
| Testing report | [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md) |
| Deployment | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |
| Known issues & limitations | [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md) |
| Content guide (Indonesian, for editors) | [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) |
| Task status and handover | [docs/tasks/TASK_MANIFEST.md](docs/tasks/TASK_MANIFEST.md), [docs/HANDOVER.md](docs/HANDOVER.md) |
| Product requirements | [docs/prd/00_MASTER_PRD.md](docs/prd/00_MASTER_PRD.md) |
| Per-task reports | [docs/development/](docs/development/) |

AI agents: read [START_HERE.md](START_HERE.md) and [AGENTS.md](AGENTS.md)
first.
