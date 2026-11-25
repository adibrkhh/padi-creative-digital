// Audit trail vocabulary for access changes (PRD 14). Persistence lives in the
// access repository (F04c); events never contain passwords or tokens.
export const auditActions = [
  'role.created',
  'role.permissions-changed',
  'role.deleted',
  'user.roles-changed',
  'user.override-set',
  'user.override-removed',
  'user.activated',
  'user.suspended',
  'owner.bootstrapped',
  'owner.recovered',
] as const

export type AuditAction = (typeof auditActions)[number]

export interface AuditEvent {
  actorUserId: number | null
  action: AuditAction
  targetType: 'role' | 'user'
  targetId: string
  details: Record<string, string | number | boolean | readonly string[]>
}
