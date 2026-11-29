# Installation guide

How to run the project on a Mac (Adi's review machine) or any Unix
machine. Values for secrets are never written here; see
[ENVIRONMENT.md](ENVIRONMENT.md) for names and rules.

## 1. Prerequisites

- Node.js **24.22.3** and npm **11.19** (bundled with it) (`.nvmrc`, `package.json`
  `engines`). With nvm:

```bash
nvm install 24.22.3
```

```bash
nvm use 24.22.3
```

- Git, and access to `adibrkhh/padi-creative-digital`.

## 2. Get the code

```bash
git clone https://github.com/adibrkhh/padi-creative-digital.git
```

```bash
cd padi-creative-digital
```

To review a branch (for example a pull request branch):

```bash
git fetch origin feature/z01-finalization
```

```bash
git checkout feature/z01-finalization
```

## 3. Install dependencies

```bash
npm ci
```

`npm ci` installs exactly what `package-lock.json` lists. Do not use
`--force` or `--legacy-peer-deps`.

## 4. Run the public site (no database needed)

```bash
npm run dev
```

Open http://localhost:3000. The root redirects to `/id` (or your saved
language). Without CMS variables the site uses the static content adapter:
labelled DEMO projects and articles and PENDING notes in development only.

## 5. Run the CMS and studio locally (optional)

Most reviews use the Vercel Preview, where the CMS already runs. Locally
you need:

1. **PostgreSQL 16 or 17** (for example Postgres.app or Homebrew) with an
   empty database, a migration role that owns the schema and a runtime role
   with `SELECT, INSERT, UPDATE, DELETE` on the tables. The Neon steps in
   [development/F02_CONNECTION_GUIDE.md](development/F02_CONNECTION_GUIDE.md)
   apply to a local server too.
2. **R2-compatible storage** values (`R2_*`). Uploading and showing media
   needs a real bucket; never reuse the Production bucket.
3. A `.env.local` file (ignored by Git) with the variables listed in
   [ENVIRONMENT.md](ENVIRONMENT.md), including `APP_ENV=development`,
   `APP_URL=http://localhost:3000` and `CMS_ENABLED=1`.

Then:

```bash
npm run db:migrate:status -- --target=development
```

```bash
npm run db:migrate -- --target=development
```

After migrating, give the runtime role its auth privileges as the schema
owner, with `scripts/sql/runtime-auth-privileges.sql`
(`psql -v runtime_role=<runtime role> -f scripts/sql/runtime-auth-privileges.sql`).

Create the first owner account once (values typed for this one command
only, never saved in a file):

```bash
OWNER_EMAIL='you@example.com' OWNER_PASSWORD='choose-a-strong-password' npm run access:owner -- bootstrap development
```

Start the app and sign in at http://localhost:3000/studio/login:

```bash
npm run dev
```

Optional: ten fictional CRM leads to try the CRM (removable):

```bash
npm run seed:demo -- seed --target=development
```

## 6. Production build locally

```bash
npm run build
```

```bash
npm start
```

## 7. Checks before handing in work

```bash
npm run check
```

```bash
npm run test:browser -- --trace off
```

```bash
npm run test:production
```

PostgreSQL integration tests need an admin connection to a disposable
database in `F02_TEST_ADMIN_URL`; see [TESTING_REPORT.md](TESTING_REPORT.md).

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `Konfigurasi CMS belum valid: <names>` | A required variable is missing or malformed; only names are printed. Check `.env.local`. |
| `/studio` shows the 404 page | `CMS_ENABLED` is not `1`, or the app runs as Production. |
| `--target must explicitly match APP_ENV` | Pass the same target as `APP_ENV` to the migration command. |
| Images from the CMS do not show | R2 values are wrong or the bucket is not reachable from your network. |
| Old content after editing the database by hand | Delete `.next/cache` and restart; reads are cached. |
