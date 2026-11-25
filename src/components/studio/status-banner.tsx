// Result message after a studio action (A02). Values come from a fixed map,
// never from the URL directly.
const messages: Record<string, { tone: 'ok' | 'error'; text: string }> = {
  ok: { tone: 'ok', text: 'Perubahan tersimpan.' },
  created: { tone: 'ok', text: 'Akun dibuat. Bagikan password awal secara aman dan minta pemiliknya menggantinya di Profil.' },
  'password-reset': { tone: 'ok', text: 'Password diatur ulang. Akun tersebut sudah dikeluarkan dari semua perangkat; bagikan password barunya secara aman.' },
  'self-change': { tone: 'error', text: 'Untuk mencegah Anda terkunci sendiri, peran, status, pengecualian izin, dan reset password akun Anda sendiri harus diubah oleh Super Admin lain. Ganti password Anda di Profil saya.' },
  'password-changed': { tone: 'ok', text: 'Password diganti. Sesi lain sudah dikeluarkan.' },
  forbidden: { tone: 'error', text: 'Anda tidak memiliki izin untuk perubahan ini.' },
  'privilege-escalation': { tone: 'error', text: 'Ditolak: Anda tidak bisa memberikan peran atau izin yang tidak Anda miliki, atau mengubah akun dengan akses lebih tinggi dari Anda.' },
  'protected-owner': { tone: 'error', text: 'Ditolak: akun pemilik dilindungi.' },
  'protected-role': { tone: 'error', text: 'Ditolak: peran Super Admin dilindungi.' },
  'last-super-admin': { tone: 'error', text: 'Ditolak: harus selalu ada minimal satu Super Admin aktif.' },
  'role-in-use': { tone: 'error', text: 'Peran masih dipakai oleh akun. Lepaskan dulu dari akun terkait.' },
  'unknown-permission': { tone: 'error', text: 'Izin tidak dikenal.' },
  'unknown-role': { tone: 'error', text: 'Peran tidak dikenal.' },
  'not-found': { tone: 'error', text: 'Data tidak ditemukan.' },
  'invalid-input': { tone: 'error', text: 'Isian belum valid. Periksa kembali formulirnya.' },
  'role-taken': { tone: 'error', text: 'Nama peran ini sudah dipakai. Pilih nama lain.' },
  'email-taken': { tone: 'error', text: 'Email ini sudah dipakai akun lain.' },
  'weak-password': { tone: 'error', text: 'Password minimal 12 karakter dan kedua isian harus sama.' },
  'wrong-password': { tone: 'error', text: 'Password saat ini salah, atau akun sedang terkunci.' },
}

export function StatusBanner({ status }: { status?: string }) {
  if (!status) return null
  const message = messages[status] ?? { tone: 'error' as const, text: 'Perubahan tidak dapat disimpan.' }
  return (
    <p className={`studio-notice ${message.tone === 'ok' ? 'is-ok' : 'is-error'}`} role={message.tone === 'ok' ? 'status' : 'alert'}>
      {message.text}
    </p>
  )
}
