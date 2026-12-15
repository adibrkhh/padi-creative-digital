'use client'

import { FieldDescription, FieldLabel, useField } from '@payloadcms/ui'

// P08 (Adi, 2026-12-11): plain choices for the Karya form instead of
// dropdowns. Services are a short fixed list, so they are shown as
// checkboxes; the Case Study template is a single "add the project story"
// tick. The stored values are unchanged (select hasMany / 'visual' | 'case').

type Option = { value: string; label: string }
type Base = { path?: string; field?: { name?: string } }
const fieldPath = (props: Base, fallback: string) => props.path ?? props.field?.name ?? fallback

export function ServicesChecklist(props: Base & { options: Option[]; label: string; description?: string }) {
  const path = fieldPath(props, 'services')
  const { value, setValue, showError, errorMessage } = useField<string[] | null>({ path })
  const chosen = Array.isArray(value) ? value : []
  const toggle = (option: string) => setValue(chosen.includes(option) ? chosen.filter((item) => item !== option) : [...chosen, option])
  return (
    <fieldset className="field-type padi-choice" aria-describedby={`${path}-help`}>
      <legend className="padi-choice-legend"><FieldLabel label={props.label} required path={path} as="span" /></legend>
      <div className="padi-choice-options">
        {props.options.map((option) => (
          <label key={option.value} className="padi-choice-option">
            <input type="checkbox" checked={chosen.includes(option.value)} onChange={() => toggle(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {showError && errorMessage ? <p className="padi-choice-error" role="alert">{errorMessage}</p> : null}
      {props.description ? <div id={`${path}-help`}><FieldDescription description={props.description} path={path} /></div> : null}
    </fieldset>
  )
}

export function StoryToggle(props: Base & { label: string; description?: string }) {
  const path = fieldPath(props, 'template')
  const { value, setValue } = useField<string | null>({ path })
  const id = `field-${path}-story`
  return (
    <div className="field-type padi-choice">
      <label className="padi-choice-option" htmlFor={id}>
        <input id={id} type="checkbox" checked={value === 'case'} onChange={(event) => setValue(event.target.checked ? 'case' : 'visual')} />
        <span>{props.label}</span>
      </label>
      {props.description ? <FieldDescription description={props.description} path={path} /> : null}
    </div>
  )
}
