// CMS-independent permission catalog (PRD 14). Backend authorization checks
// these keys, never UI role labels. Unknown keys are always denied.
export const permissionKeys = [
  'content.read',
  'content.write',
  'content.publish',
  'pricing.read',
  'pricing.write',
  'crm.read',
  'crm.write',
  // O03: copy or permanently delete one person's CRM data (privacy requests).
  'crm.delete',
  'users.manage',
  'roles.manage',
  'system.manage',
  'audit.read',
] as const

export type Permission = (typeof permissionKeys)[number]

const known: ReadonlySet<string> = new Set(permissionKeys)

export function isPermission(value: string): value is Permission {
  return known.has(value)
}
