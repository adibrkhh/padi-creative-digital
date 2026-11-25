import type { Permission } from './permissions'
import { permissionKeys } from './permissions'

/** Key of the protected owner role; it always holds every permission. */
export const superAdminRoleKey = 'super-admin'

export interface RoleDefinition {
  key: string
  name: string
  /** Protected roles cannot be edited or deleted through ordinary changes. */
  protected: boolean
  permissions: readonly Permission[]
}

/**
 * Initial roles (PRD 14, PRD 19). They are starting points only: Adi as Super
 * Admin can change every non-protected role later without code edits.
 */
export const defaultRoles: readonly RoleDefinition[] = [
  { key: superAdminRoleKey, name: 'Super Admin', protected: true, permissions: permissionKeys },
  {
    key: 'admin',
    name: 'Admin',
    protected: false,
    // Editorial content and CRM; pricing read-only; no user/role/system rights.
    permissions: ['content.read', 'content.write', 'content.publish', 'crm.read', 'crm.write', 'pricing.read'],
  },
  {
    key: 'editor',
    name: 'Editor',
    protected: false,
    // Drafts and review only; publishing follows the approval workflow.
    permissions: ['content.read', 'content.write'],
  },
  {
    key: 'viewer',
    name: 'Viewer',
    protected: false,
    // Read-only, no CRM personal data by default.
    permissions: ['content.read'],
  },
]
