import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { defaultLocale, isLocale } from '@/lib/i18n/locales'

export default async function RootPage() {
  const storedLocale = (await cookies()).get('padi-locale')?.value
  redirect(`/${storedLocale && isLocale(storedLocale) ? storedLocale : defaultLocale}`)
}
