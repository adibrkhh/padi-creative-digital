# Authentication & Role-Based Access Control

## V1 actors
| Role | Assigned | Capabilities |
|---|---|---|
| Super Admin | **Adi Barokah** | All editorial, business and system operations; dynamic user/role permissions, pricing changes, settings and audit review |
| Admin | **Poetrie** | Initial default: editorial content and CRM management, lead processing and notes; pricing read-only; no user/role or system settings management (can be adjusted by Adi) |
| Editor | Future collaborator | Assigned editorial content, draft/review according to approval workflow; no CRM or user management by default |
| Viewer | Future collaborator | Authorized read-only dashboard views as explicitly assigned; no CRM PII by default |

## Implementation rules
- Separate authenticated accounts and securely hashed passwords or well-maintained auth provider; no shared credentials.
- Server-side permission matrix on every API, mutation and administrative page; navigation hiding is supplementary only.
- Protect sensitive operations with audit logs, secure session cookies, CSRF strategy as appropriate, login throttling, recovery flows and optional MFA (implementation decision).
- Principle of least privilege; default deny; unauthenticated clients cannot query lead data.
- **Dynamic RBAC:** Super Admin can create roles, assign/remove individual permissions per role and optional per-user overrides, activate/suspend accounts, and view a change audit trail. Backend authorization must use the stored effective permissions rather than hard-coded UI role labels.
- Privileged account safeguards: ordinary permission edits cannot delete/demote the sole protected Super Admin or lock out owner recovery. Sensitive permission changes invalidate/recheck sessions as necessary.
- Permissions include distinct `content.*`, `pricing.read`, `pricing.write`, `crm.read`, `crm.write`, `users.manage`, `roles.manage`, `system.manage`; no default implicit privilege expansion from a broad `Admin` label.

## Acceptance
- Automated negative access tests for **initial permissions**: Poetrie cannot change prices, users, roles or system config; Editor cannot see leads; Viewer cannot mutate. Also verify authorized Super Admin changes can deliberately update these rights without code edits, and no bypass occurs via Payload API.
- Adi can perform all configured business workflows; session expiration/logout properly enforced.

