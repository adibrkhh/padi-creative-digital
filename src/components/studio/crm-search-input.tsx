'use client'

import { useRouter } from 'next/navigation'

// CRM search box: the browser's own × (or emptying the box) shows the whole
// list again right away, the same as "Hapus pencarian".
export function CrmSearchInput({ defaultValue, clearHref }: { defaultValue: string; clearHref: string }) {
  const router = useRouter()
  return (
    <input
      name="cari"
      type="search"
      defaultValue={defaultValue}
      placeholder="Nama, usaha, email, atau nomor WhatsApp"
      onInput={(event) => {
        if (defaultValue && event.currentTarget.value === '') router.replace(clearHref, { scroll: false })
      }}
    />
  )
}
