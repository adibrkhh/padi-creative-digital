// Date fields in the content panel (Adi, 2026-11-28): the calendar opens
// above the whole page (it was cut off by the narrow sidebar) and has a
// "Hari ini" button, so today's date is one click.
export const datePickerPortalId = 'padi-date-portal'

export const datePickerAdmin = {
  pickerAppearance: 'dayOnly',
  displayFormat: 'd MMM yyyy',
  overrides: { todayButton: 'Hari ini', portalId: datePickerPortalId, popperPlacement: 'bottom-end' },
} as const
