import { describe, expect, it } from 'vitest'
import { permissionKeys } from '../../src/domain/access'
import { groupedPermissions, permissionLabels, roleKeyFromName } from '../../src/components/studio/permission-catalog'

describe('studio permission catalog (A02)', () => {
  it('labels and groups every permission exactly once', () => {
    expect([...groupedPermissions].sort()).toEqual([...permissionKeys].sort())
    expect(new Set(groupedPermissions).size).toBe(permissionKeys.length)
    for (const key of permissionKeys) expect(permissionLabels[key]).toBeTruthy()
  })

  it('derives valid role keys from display names', () => {
    const valid = /^[a-z][a-z0-9-]{1,63}$/
    expect(roleKeyFromName('Penulis Konten')).toBe('penulis-konten')
    expect(roleKeyFromName('Désainer & Ilustrator')).toBe('desainer-ilustrator')
    expect(roleKeyFromName('2D Artist')).toBe('peran-2d-artist')
    expect(roleKeyFromName('A')).toBe('peran-a')
    for (const name of ['Penulis Konten', '2D Artist', 'A', 'x'.repeat(200), '!!! Tim ###']) {
      expect(roleKeyFromName(name)).toMatch(valid)
    }
  })
})
