import type { Field } from 'payload'

/** Back to the list after creating (see the component for the rules). */
export const returnAfterCreate = (onlyWhenPublished = false): Field => ({
  name: 'returnAfterCreate',
  type: 'ui',
  admin: { components: { Field: { path: '@/components/content-panel/return-after-create#ReturnAfterCreate', clientProps: { onlyWhenPublished } } } },
})
