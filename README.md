# PAdi Creative Digital

Modular specification and F01 development scaffold for a bilingual, Japanese Editorial Light creative digital studio site and internal operations dashboard.

**Current state:** F01 — Pending Final Review. The public website and operational CMS are not implemented. F02–F05 and Homepage sections have not started.

Use Node.js 24.22.1 and npm 11.9.0. Run `npm ci`, then `npm run dev` for the neutral frontend scaffold; `npm run check` runs foundation checks. `npm run build` builds the complete F01 scaffold without CMS credentials. `npm run test:production` builds and smoke-tests it with the four CMS variables unset and a PostgreSQL-driver tripwire enabled. The dormant CMS integration still requires genuine environment values and PostgreSQL when activated in later approved tasks.

Read [Cloud/iPad setup](docs/development/SETUP.md) and [F01 scope, compatibility and verification](docs/development/F01_FOUNDATION.md). Final review uses `feature/f01-project-foundation` → `main`; merge and deployment are not authorized. Vercel Git auto-deployment is disabled for this feature branch in `vercel.json`.

The security audit is not clean. See the [temporary F01 security exception](docs/development/F01_SECURITY_EXCEPTION.md), approved only for the five production moderate findings analyzed; F01 itself remains awaiting acceptance.

Read [START_HERE.md](START_HERE.md), then [PRD index](docs/prd/00_MASTER_PRD.md). Work begins at [task manifest](docs/tasks/TASK_MANIFEST.md).

PAdi represents Poetrie and Adi, while the studio brand stands independently of its founders. Founder: Adi Barokah (Founder & Digital Strategist). Poetrie: Creative Partner.

