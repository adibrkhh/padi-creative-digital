'use client'

import { TextField, useField, useFormFields, useLocale } from '@payloadcms/ui'
import { useEffect, useRef, type ComponentProps } from 'react'
import { slugify } from '@/domain/content/slug'

// Slug with a suggestion from the title (Adi, 2026-11-28): while the slug is
// empty or still the earlier suggestion, it follows the title as it is
// typed; "Isi dari judul" refreshes it on purpose. A slug someone wrote by
// hand is never overwritten.
type Props = ComponentProps<typeof TextField> & { from?: string; max?: number }

export function SlugField(props: Props) {
  const { from = 'title', max = 90, ...field } = props
  const path = field.path ?? 'slug'
  const locale = useLocale()
  const lang = locale?.code === 'en' ? 'en' : 'id'
  const { value, setValue } = useField<string>({ path })
  const source = useFormFields(([fields]) => fields[from]?.value)
  const lastSuggestion = useRef<string | null>(null)

  useEffect(() => {
    if (typeof source !== 'string' || !source.trim()) return
    const suggestion = slugify(source, lang, max)
    if (!value || value === lastSuggestion.current) {
      if (suggestion !== value) setValue(suggestion)
      lastSuggestion.current = suggestion
    }
    // Only the title drives this; the slug itself is read for the check.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, lang, max])

  const suggestion = typeof source === 'string' && source.trim() ? slugify(source, lang, max) : ''
  return (
    <div className="padi-slug-field">
      <TextField {...field} />
      {suggestion && suggestion !== value ? (
        <button
          type="button"
          className="btn btn--style-secondary btn--size-small padi-slug-fill"
          onClick={() => {
            setValue(suggestion)
            lastSuggestion.current = suggestion
          }}
        >
          Isi dari judul: {suggestion}
        </button>
      ) : null}
    </div>
  )
}
