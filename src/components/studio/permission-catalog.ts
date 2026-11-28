import { permissionKeys, type Permission } from '../../domain/access'

// Indonesian labels for the studio UI (A02). Keys stay the source of truth in
// the access domain; these are display text only.
export const permissionLabels: Record<Permission, string> = {
  'content.read': 'Lihat konten',
  'content.write': 'Tulis & ubah konten',
  'content.publish': 'Terbitkan & hapus konten',
  'pricing.read': 'Lihat harga',
  'pricing.write': 'Ubah harga',
  'crm.read': 'Lihat leads',
  'crm.write': 'Kelola leads',
  'crm.delete': 'Salin & hapus data leads',
  'users.manage': 'Kelola akun',
  'roles.manage': 'Kelola peran & izin',
  'system.manage': 'Pengaturan sistem',
  'audit.read': 'Lihat audit log',
}

export const permissionGroups: { title: string; permissions: Permission[] }[] = [
  { title: 'Konten', permissions: ['content.read', 'content.write', 'content.publish'] },
  { title: 'Harga', permissions: ['pricing.read', 'pricing.write'] },
  { title: 'Leads (CRM)', permissions: ['crm.read', 'crm.write', 'crm.delete'] },
  { title: 'Administrasi', permissions: ['users.manage', 'roles.manage', 'audit.read', 'system.manage'] },
]

export const permissionLabel = (permission: string) =>
  permissionLabels[permission as Permission] ?? permission

// Every catalog key must appear in exactly one group.
export const groupedPermissions = permissionGroups.flatMap((group) => group.permissions)
if (groupedPermissions.length !== permissionKeys.length || permissionKeys.some((key) => !groupedPermissions.includes(key))) {
  throw new Error('Studio permission groups are out of sync with the permission catalog')
}

/** Turns a display name into a role key (lowercase letters, digits, hyphens). */
export function roleKeyFromName(name: string): string {
  const slug = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63)
  return /^[a-z][a-z0-9-]{1,62}$/.test(slug) ? slug : `peran-${slug}`.slice(0, 63).replace(/-+$/, '')
}
