// Country calling codes for the contact form's WhatsApp field (P04).
// Indonesia first (the default), then the region, then common origins of
// enquiries. Names are shown in the visitor's language.
export interface DialCountry {
  iso: string
  dial: string
  flag: string
  name: { id: string; en: string }
}

export const dialCountries: DialCountry[] = [
  { iso: 'ID', dial: '+62', flag: '🇮🇩', name: { id: 'Indonesia', en: 'Indonesia' } },
  { iso: 'MY', dial: '+60', flag: '🇲🇾', name: { id: 'Malaysia', en: 'Malaysia' } },
  { iso: 'SG', dial: '+65', flag: '🇸🇬', name: { id: 'Singapura', en: 'Singapore' } },
  { iso: 'BN', dial: '+673', flag: '🇧🇳', name: { id: 'Brunei', en: 'Brunei' } },
  { iso: 'TL', dial: '+670', flag: '🇹🇱', name: { id: 'Timor Leste', en: 'Timor-Leste' } },
  { iso: 'TH', dial: '+66', flag: '🇹🇭', name: { id: 'Thailand', en: 'Thailand' } },
  { iso: 'PH', dial: '+63', flag: '🇵🇭', name: { id: 'Filipina', en: 'Philippines' } },
  { iso: 'VN', dial: '+84', flag: '🇻🇳', name: { id: 'Vietnam', en: 'Vietnam' } },
  { iso: 'AU', dial: '+61', flag: '🇦🇺', name: { id: 'Australia', en: 'Australia' } },
  { iso: 'NZ', dial: '+64', flag: '🇳🇿', name: { id: 'Selandia Baru', en: 'New Zealand' } },
  { iso: 'JP', dial: '+81', flag: '🇯🇵', name: { id: 'Jepang', en: 'Japan' } },
  { iso: 'KR', dial: '+82', flag: '🇰🇷', name: { id: 'Korea Selatan', en: 'South Korea' } },
  { iso: 'CN', dial: '+86', flag: '🇨🇳', name: { id: 'Tiongkok', en: 'China' } },
  { iso: 'HK', dial: '+852', flag: '🇭🇰', name: { id: 'Hong Kong', en: 'Hong Kong' } },
  { iso: 'TW', dial: '+886', flag: '🇹🇼', name: { id: 'Taiwan', en: 'Taiwan' } },
  { iso: 'IN', dial: '+91', flag: '🇮🇳', name: { id: 'India', en: 'India' } },
  { iso: 'SA', dial: '+966', flag: '🇸🇦', name: { id: 'Arab Saudi', en: 'Saudi Arabia' } },
  { iso: 'AE', dial: '+971', flag: '🇦🇪', name: { id: 'Uni Emirat Arab', en: 'United Arab Emirates' } },
  { iso: 'QA', dial: '+974', flag: '🇶🇦', name: { id: 'Qatar', en: 'Qatar' } },
  { iso: 'NL', dial: '+31', flag: '🇳🇱', name: { id: 'Belanda', en: 'Netherlands' } },
  { iso: 'DE', dial: '+49', flag: '🇩🇪', name: { id: 'Jerman', en: 'Germany' } },
  { iso: 'GB', dial: '+44', flag: '🇬🇧', name: { id: 'Inggris', en: 'United Kingdom' } },
  { iso: 'US', dial: '+1', flag: '🇺🇸', name: { id: 'Amerika Serikat / Kanada', en: 'United States / Canada' } },
]

export const defaultDialCountry = dialCountries[0]

export const findDialCountry = (iso: unknown): DialCountry | undefined =>
  dialCountries.find((country) => country.iso === iso)
