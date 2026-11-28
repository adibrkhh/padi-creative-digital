# O03: Access polish and privacy requests

Status: implemented on `feature/o03-access-privacy`, stacked on Q01 (#41).
Awaiting Adi's review. The branch adds one migration.

Requested by Adi on 2026-11-28 ("lanjut", the agreed build order). Adi made
three decisions the same day:

1. Site settings require `system.manage`.
2. Build copy and delete for one person's data.
3. No bulk CSV export.

References: [PRD 12](../prd/12_CMS_ADMIN.md),
[PRD 14](../prd/14_AUTH_RBAC.md), [PRD 17](../prd/17_SEO_PERFORMANCE_SECURITY.md).

## Check against PRD 12/14

| Requirement | State |
| --- | --- |
| Dynamic RBAC: roles, permissions per role, per-user overrides, activate/suspend, audit trail | In place (F04, A02). Effective permissions are read from the database on every request, so changes apply at once. |
| Protected Super Admin that cannot be removed or demoted; owner recovery | In place: database triggers plus the "Account owner" workflow (`recover`). |
| Hashed passwords, server sessions, login throttling, logout | In place (F04b). Five failures lock the account for 15 minutes. |
| Negative access tests: Admin cannot change prices, users, roles or system config; Editor cannot see leads; Viewer cannot mutate; no bypass via the Payload API | In place (integration tests). This task adds system config (site settings). |
| Permissions distinct per area; `system.manage` | **Gap fixed.** `system.manage` existed but guarded nothing. It now guards site settings. |
| Privacy Policy promises copy and deletion of a person's data | **Gap fixed.** New "Permintaan data pribadi" section in the CRM. |
| CRM independently exportable (BOUNDARIES) | CRM data lives in its own SQL tables. A bulk export is not built (Adi's decision); see the procedure below. |
| Optional MFA | Not built. PRD 14 leaves it optional. |
| Self-service "forgot password" | Not built. It needs email (O02). Today an account manager resets the password, or the owner uses the recovery workflow. |

## What changed

### Site settings need "Pengaturan sistem"

- `site-settings` access:
  - read needs `content.read`;
  - update, including drafts and publishing, needs `system.manage`.
  - Without the permission, the content panel shows the form read-only and
    the API returns 403.
- By default only Super Admin holds `system.manage`. Adi can give it to
  another role or person in Peran & izin, without code changes.

### Privacy requests in the CRM (new permission `crm.delete`)

- **New permission** "Salin & hapus data leads".
  - Super Admin gets it through code and through migration
    `20261128_090000_o03_crm_delete`, which keeps the stored role in step.
  - No other role has it by default.
- **Section "Permintaan data pribadi"** at the bottom of a lead's detail,
  shown only to holders of `crm.delete`:
  - **Salin data (file JSON)** at `/studio/crm/salin/<id>`:
    - contains the enquiry, notes and history;
    - leaves out internal account ids;
    - responses are `no-store`.
  - **Hapus permanen**:
    - the person's name must be typed exactly;
    - notes and history are deleted with the lead.
- **Audit log** records `lead.exported` and `lead.deleted` with the lead
  number, source and received date only, never the name, contact or message.
  - Audit log has a new filter, "Data calon klien".
  - The audit log is append-only, so an account that appears in it cannot
    be deleted in the database. That was already true for every audit event.
- The server checks permissions in the service (`copyLeadData`,
  `deleteLead`), the action and the route. Hiding the section is only a
  convenience.

## CRM export without a button

For a backup or a move to another system, the owner of the Neon project can
export the CRM tables (`crm_leads`, `crm_lead_events`, `crm_lead_notes`).
Either use Neon's SQL editor, or run `pg_dump` with the migration role:

```bash
pg_dump --data-only -t crm_leads -t crm_lead_events -t crm_lead_notes "$DATABASE_MIGRATION_URL" > crm-backup.sql
```

The file contains personal data. Store it encrypted and delete it when no
longer needed.

## Checks

- `npm run check`: 233.
- PostgreSQL integration (17 migrations):
  - apply, no-op, rollback and re-apply all pass;
  - `crm.delete` is on the Super Admin role only.
- Payload integration: 54.
  - Admin and Editor cannot change site settings; a user with
    `system.manage` (override) can.
  - Copy and delete are refused with `crm.write` only. A wrong name deletes
    nothing. Delete cascades.
  - Audit rows hold no personal data.
- End to end on a production build with the CMS: 16/16.
  - Owner: copies and downloads the JSON. A wrong name is refused with a
    message. Delete closes the panel, and the lead is gone. The audit log
    shows both actions without the name.
  - Admin: no privacy section. The copy link returns 403 with no data
    (401 without a session). Site settings are read-only in the panel and
    refused through the API. The owner can still edit.

Also fixed while re-scanning the studio with more data on screen:

- The "Tinggi" priority badge in the dark theme was 2.7:1. It now uses dark
  text, 7.3:1.
- The panel's table column headings were 2.9:1. They now use the same text
  colour override as the other helper text.

Axe now finds 0 issues in the studio. The panel has 0 contrast issues; only
Payload-internal issues remain, as listed in KNOWN_ISSUES.
