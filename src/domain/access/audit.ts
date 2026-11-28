// Audit trail vocabulary for access changes (PRD 14). Persistence lives in the
// access repository (F04c); events never contain passwords or tokens.
export const auditActions = [
  'role.created',
  'role.permissions-changed',
  'role.deleted',
  'user.created',
  'user.roles-changed',
  'user.password-changed',
  'user.password-reset',
  'user.override-set',
  'user.override-removed',
  'user.activated',
  'user.suspended',
  'owner.bootstrapped',
  'owner.recovered',
  // O03: privacy requests on CRM data; details never hold the person's data.
  'lead.exported',
  'lead.deleted',
  // Q03: scheduled lead retention; details hold counts only.
  'lead.retention-deleted',
] as const

export type AuditAction = (typeof auditActions)[number]

export interface AuditEvent {
  actorUserId: number | null
  action: AuditAction
  targetType: 'role' | 'user' | 'crm_lead'
  targetId: string
  details: Record<string, string | number | boolean | readonly string[]>
}
