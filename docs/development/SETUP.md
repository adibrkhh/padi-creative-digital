> Historical F01 document (Codex/iPad era). Current instructions: [INSTALLATION.md](../INSTALLATION.md) and [ENVIRONMENT.md](../ENVIRONMENT.md).

# Setup fondasi F01 — Codex Cloud / iPad

Status: scaffold development, bukan website produksi. Tidak ada deployment otomatis
yang diaktifkan oleh F01. Tidak ada database, akun, migration, seed, atau layanan
eksternal yang disiapkan dalam task ini.

## Runtime dan instalasi

- Node.js `24.22.1` (lihat `.nvmrc`), npm `11.9.0`.
- Gunakan npm saja dan pertahankan `package-lock.json`.
- `npm ci` menginstal ulang dari lockfile. Cache berada di `work/npm-cache`,
  diabaikan Git dan tidak memerlukan penulisan ke direktori home pengguna.
- `npm run dev` menjalankan Next.js dengan Webpack. Frontend scaffold ada di `/`;
  ini bukan homepage final. Routing locale dan tema tetap F03.
- `npm run check`: lint, TypeScript, unit/architecture tests.
- `npm run build`: build lengkap scaffold F01, tanpa kredensial CMS.
- `npm start`: hanya setelah build lengkap berhasil.
- `npm run test:production`: build dan smoke test production dengan empat variable
  CMS dihapus dari environment child process dan pengaman driver PG aktif.

Codex menjalankan perintah di Cloud. Adi tidak perlu terminal atau Mac lokal.
Jika runtime Cloud berubah, cocokkan dahulu dengan `.nvmrc` dan `engines`.

## Environment CMS

Frontend scaffold tidak membaca kredensial CMS. Konfigurasi Payload memvalidasi
semua nama berikut saat dimuat, tanpa fallback ke secret/URL/database buatan:

| Nama | Ketentuan |
|---|---|
| `APP_ENV` | `development`, `staging`, atau `production` |
| `APP_URL` | Origin HTTP(S) aplikasi; HTTPS wajib di luar development |
| `DATABASE_URL` | URL PostgreSQL asli; server-side saja |
| `PAYLOAD_SECRET` | Secret asli dengan minimal 32 karakter |

`.env.example` hanya daftar nama, bukan konfigurasi yang siap digunakan.
Secret dikelola melalui pengaturan environment Codex Cloud atau Vercel; untuk
development pribadi boleh menggunakan `.env.local` yang diabaikan Git.
Jangan kirim secret melalui chat, menambah prefix `NEXT_PUBLIC_`, atau menaruh
nilai nyata di repository/log. Pesan validasi hanya menyebut nama variable.

`NODE_ENV=production` bukan penanda deployment Production: preview juga dapat
menggunakan mode build tersebut. Perancangan isolasi nyata, akses provider,
schema, migration, dan storage adalah F02. `APP_ENV` belum menjamin isolasi.

## Batas Payload dan PostgreSQL

Paket, plugin `withPayload`, alias config, layout CMS, dan adapter PostgreSQL
tersedia. Config menggunakan `push: false` dan `disableCreateDatabase: true`:
F01 tidak menjalankan schema push atau membuat database otomatis.

Tidak ada collection bisnis atau collection user buatan proyek. Payload dapat
menambahkan struktur internal/default user ketika config disanitasi; ini bukan
implementasi auth/RBAC dan tidak ada akun atau tabel yang dibuat dalam F01.

CMS admin dinonaktifkan pada config. Halaman admin disiapkan sebagai `notFound`
dan API catch-all secara eksplisit mengembalikan `503 CMS_NOT_AVAILABLE` untuk
GET/POST/PUT/PATCH/DELETE/OPTIONS. Tidak ada GraphQL route. Ini adalah batas
keselamatan sementara F01, bukan pengganti enforcement RBAC pada F04.
Jangan mengganti guard dengan API/RootPage Payload sampai F02/F04 disetujui.

Route aktif tidak mengimpor konfigurasi CMS. Integrasi `RootLayout` dan server
functions Payload dipindah ke `src/content/adapters/payload/admin-layout.tsx`,
modul dormant yang tetap diperiksa TypeScript tetapi tidak dipakai route aktif.
Build dan start scaffold F01 tidak memerlukan empat variable CMS. Ketika modul
CMS diaktifkan pada task berikutnya, validasi environment tetap ketat dan
runtime Payload membutuhkan PostgreSQL asli dan schema yang disetujui F02.
Jangan menggunakan SQLite, mock DB, URL/secret fallback, atau menonaktifkan
validasi agar pemeriksaan integrasi terlihat lulus.

F01 tidak menyediakan migration/seed CLI atau koneksi CRM. Jangan melakukan
migration atau menambahkan credentials hanya untuk melewati build task ini.

## Batas modul

- `src/app/(frontend)`: scaffold UI; tidak boleh mengimpor Payload atau adapter.
- `src/content/contracts`: tipe/kontrak bebas SDK CMS.
- `src/content/adapters/payload`: batas server-only; mapper nyata mengikuti task
  konten yang disetujui, tanpa respons CMS buatan di F01.
- `src/app/(payload)`: layout minimal route nonaktif, admin 404 dan API 503.
- `src/lib/env`: validasi environment dan pembacaan server-only.
- CRM, authorization, storage, notification, dan pricing domain belum dibuat.

ESLint menegakkan larangan import langsung SDK/config/adapter Payload di UI
publik dan kontrak. Test negatif membuktikan aturan itu menolak import terlarang.

## Pengujian browser dan iPad

`npm run test:browser` memeriksa scaffold desktop/tablet/mobile serta penolakan
API CMS. Chromium dipasang melalui `npx playwright install chromium` pada runner
yang mendukungnya; di Cloud gunakan browser yang sudah disediakan bila perlu.
Pada Cloud ini: `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:browser`.
Pengujian ini tidak membuktikan Safari iPad, CMS, persistence, locale, atau tema.

Di managed Cloud, preview visual menggunakan `sites-preview start` dengan path
checkout dan browser bersama. Jangan menganggap URL localhost Cloud dapat
dibuka langsung dari Safari iPad. Hentikan preview setelah pemeriksaan selesai.

Alur review setelah ada izin GitHub/deployment tersendiri:

1. Codex menyelesaikan task dan pengujian di Cloud; Adi meninjau laporan/diff.
2. Setelah izin, perubahan dikirim ke branch/PR GitHub.
3. Integrasi Vercel menghasilkan Preview menggunakan konfigurasi nonproduksi.
4. Adi membuka URL terlindungi di Safari iPad dan memberikan acceptance.

Belum ada Vercel project/link, deployment protection, secret, atau Preview URL
yang dibuat oleh F01. Semua route scaffold diberi noindex; noindex bukan access
control. Jangan menerbitkan scaffold ini sebagai website produksi.

GitHub Actions `checks.yml` menyediakan lint/type/unit/browser checks, `npm ls`,
production build dan smoke test, bukan deployment. Hasil CI baru dapat
diverifikasi setelah push/PR diizinkan. Tidak ada secret CMS pada job F01.

`scripts/f01-no-postgres.mjs` adalah pengaman khusus tes, bukan mock database:
Node resolution hook menggagalkan proses jika driver `pg`/`pg-pool` dimuat, baik
melalui ESM maupun CommonJS. Guard juga menolak empat variable CMS yang masih
terset. `scripts/check-production.mjs` menghapus variable itu di child process,
mengaktifkan guard pada build dan server production, lalu menjalankan browser
tests terhadap `next start` tanpa menggunakan server eksternal atau server lama.
Test source graph melarang konfigurasi Payload/driver DB dijangkau route aktif.

Cloud: `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:production`.
Tidak ada konfigurasi database palsu untuk menjalankan pemeriksaan tersebut.

Security audit tetap belum bersih. Lihat `F01_SECURITY_EXCEPTION.md` untuk
persetujuan sementara lima moderate produksi, kondisi dan batas berlakunya.
