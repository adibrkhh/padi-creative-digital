'use client'

import { CheckboxField, useLocale } from '@payloadcms/ui'
import type { ComponentProps } from 'react'

// S01 (Adi, 2026-11-30): publishing the Indonesian version is the review
// (the server ticks it), so the box is asked only for English, where a
// DeepL draft must be read before it reaches /en.
export function ReviewedField(props: ComponentProps<typeof CheckboxField>) {
  const locale = useLocale()
  if (locale?.code !== 'en') return null
  return <CheckboxField {...props} />
}
