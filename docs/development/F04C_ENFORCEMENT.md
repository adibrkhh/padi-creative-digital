# F04c Enforcement (permissions on every access path)

Status: implemented on `feature/f04c-enforcement`; awaiting Adi's review.
PRDs: 14, 12, 17. Earlier stages: `F04A_ACCESS_CORE.md`, `F04B_AUTH.md`.

## What F04c adds

- `src/server/access/payload-access.ts`: Payload access adapter.
  - `subjectForRequest(req)` resolves the request's user into F04a effective
    permissions once per request (cached in `req.context`).
  - Users signed in over HTTP carry a session id that must still be live;
    trusted server code that passes `user` to the local API has none.
  - `allow(permission)` and `ownRecordOr(permission)` build collection access
    from stored permissions, never from role labels.
- **Users** collection:
  - Anyone signed in reads only their own record; `users.manage` reads all.
  - Create, update, delete and unlock require `users.manage`.
  - The admin workspace access stays closed until activation.
  - A `beforeDelete` guard refuses deleting the protected owner or the last
    active Super Admin (403). Database triggers enforce the owner rule too.
- **Media** collection: read `content.read`, create/update `content.write`,
  delete `content.publish`. Anonymous reads stay denied; public delivery of
  approved media is decided at CMS activation.
- Custom-endpoint guard in `src/server/access/request-subject.ts`:
  - `authorizeRequest(payload, headers, permission)` returns 401 without a
    valid session and 403 without the permission.
  - `deniedResponse` returns a JSON body without details.
  - It is ready for CRM, pricing and settings routes.
- `npm run test:integration:payload` (renamed from `test:integration:auth`)
  runs the F04b auth tests plus `tests/integration/access-enforcement.test.ts`.

## PRD 14 negative access verified (real Payload API, `overrideAccess: false`)

| Account | Verified |
|---|---|
| Poetrie (Admin) | cannot create, update or delete users (403); reads only her own account; endpoint guard refuses `pricing.write`, `users.manage`, `roles.manage`, `system.manage`; allows `crm.read` |
| Editor | cannot delete media (403); `crm.read` refused |
| Viewer | cannot create or update media (403); every write permission refused |
| Anonymous | cannot read Media or Users (403); endpoint guard 401 |
| Owner (Super Admin) | reads all accounts; cannot delete the protected owner (403) |
| Dynamic RBAC | adding `pricing.write` to the Admin role in the database grants it immediately; removing it revokes it |
| Suspension | setting an account inactive removes access on the next request |

## Verification (2026-11-25, Node 24.22.1)

- Lint, typecheck, `npm ls --all`, `git diff --check`: passed.
- Vitest: 152 passed (Users/Media access tests updated for F04c).
- Payload integration on local PostgreSQL 16 (CI runs PostgreSQL 17): 14
  passed (6 auth + 8 enforcement), on a fresh database and again on a re-run.
- Migration integration (local PostgreSQL 16 copy, version check relaxed):
  passed.
- Production build + browser: 143 passed, 7 skipped.

No database migration in F04c, so nothing needs to run on Development.

## Known gaps (F04d / activation)

- Role/permission editor and audit persistence for access changes (F04d).
- Owner bootstrap and recovery workflow (F04d).
- Self-service password change and the login page (activation stage).
- The Payload REST route remains closed (503) and the admin UI disabled until
  activation is approved.
