// CRM list state kept in the address (tab, search, filters, view) so an
// action in the side panel returns to the same list. Shared by the page, the
// side-panel forms and the server actions (which re-validate every value).
export const crmContextKeys = ['tahap', 'cari', 'sumber', 'pj', 'prioritas', 'tampilan'] as const
export type CrmContextKey = (typeof crmContextKeys)[number]
export type CrmContext = Partial<Record<CrmContextKey, string>>

/** Hidden fields that carry the list state through a form post. */
export function CrmContextInputs({ context }: { context: CrmContext }) {
  return (
    <>
      {crmContextKeys.map((key) => (context[key] ? <input key={key} type="hidden" name={key} value={context[key]} /> : null))}
    </>
  )
}
