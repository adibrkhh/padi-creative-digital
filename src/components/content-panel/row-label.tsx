'use client'

import { useRowLabel } from '@payloadcms/ui'

// Array rows show their own title (e.g. a service name) instead of "Layanan 01".
export function TitleRowLabel() {
  const { data, rowNumber } = useRowLabel<{ title?: string; name?: string; platform?: string }>()
  const platform = data?.platform ? data.platform.charAt(0).toUpperCase() + data.platform.slice(1) : ''
  const title = data?.title?.trim() || data?.name?.trim() || platform
  return <span>{title || `Baris ${String((rowNumber ?? 0) + 1).padStart(2, '0')}`}</span>
}
