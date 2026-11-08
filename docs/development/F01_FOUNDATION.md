# F01 — Project Foundation

Status: **Pending Final Review**, menunggu acceptance akhir melalui review PR Adi.
Runtime CMS/PostgreSQL tetap belum diaktifkan atau diuji sebagai layanan nyata.
Persetujuan mulai: Adi menyetujui F01 pada percakapan Codex. Acceptance akhir
belum diberikan. F02–F05 dan seluruh section Homepage tidak dikerjakan.

## Sumber kompatibilitas sebelum instalasi

Rujukan resmi yang diperiksa:

- [Payload 3.93.0 installation](https://github.com/payloadcms/payload/blob/v3.93.0/docs/getting-started/installation.mdx)
- [Payload 3.93.0 package peers](https://github.com/payloadcms/payload/blob/v3.93.0/packages/next/package.json)
- [Payload 3.93.0 blank template](https://github.com/payloadcms/payload/blob/v3.93.0/templates/blank/package.json)
- [Payload PostgreSQL adapter](https://github.com/payloadcms/payload/blob/v3.93.0/docs/database/postgres.mdx)
- [Next.js installation](https://github.com/vercel/next.js/blob/v16.4.5/docs/01-app/01-getting-started/01-installation.mdx)
- [Next.js Tailwind/PostCSS template](https://github.com/vercel/next.js/blob/v16.4.5/packages/create-next-app/templates/app-tw/ts/postcss.config.mjs)
- [React 19.3.1](https://github.com/facebook/react/blob/v19.3.1/packages/react/package.json)
- [Vitest 4.1.12 requirements](https://github.com/vitest-dev/vitest/blob/v4.1.12/packages/vitest/package.json)
- [DOMPurify 3.4.17 patch release](https://github.com/cure53/DOMPurify/blob/3.4.17/package.json)
- [esbuild 0.28.2](https://github.com/evanw/esbuild/blob/v0.28.2/npm/esbuild/package.json)
- [YAML 2.9.1](https://github.com/eemeli/yaml/blob/v2.9.1/package.json)
- [Node 24.22.1 module hooks](https://github.com/nodejs/node/blob/v24.22.1/doc/api/module.md)
- Metadata rilis penerbit di npm registry untuk versi, engines, dan peer dependencies.

Dokumentasi branch Payload `main` sudah membahas versi berikutnya/beta. Baseline
proyek menggunakan tag rilis `v3.93.0`, bukan menyalin requirements branch main.
Dokumen instalasi tag menyebut Next 16.2.6+, tetapi peer paket lebih ketat:
`>=16.3.3 <17`; Next 16.4.5 memenuhi keduanya. React/React DOM 19.3.1 berpasangan
dan memenuhi peer Next. Node 24.22.1 memenuhi engines Payload dan Next.

TypeScript 5.7.3 mengikuti baseline template rilis Payload. Vitest diperbarui dari
baseline template 4.0.18 ke 4.1.12 setelah audit menemukan advisory yang telah
diperbaiki pada minor terbaru; Node 24.22.1 memenuhi engines-nya. Tidak mengambil
major terbaru tanpa kebutuhan. ESLint 9.39.4 memenuhi peer
eslint-config-next 16.4.5. Tailwind dan plugin PostCSS sama-sama 4.3.5.
GraphQL 16.11.0 memenuhi peer Payload `^16.8.1`; major 17 tidak dipilih.

Semua dependency langsung dipin exact dan dependency transitif dikunci lockfile.
Tidak memakai `--force`, `--legacy-peer-deps`, atau mengabaikan engines.

## Keputusan teknis dalam F01

- npm satu-satunya package manager; ESM, App Router, TypeScript strict.
- Webpack eksplisit untuk integrasi Payload yang konservatif; Cache Components
  tidak diaktifkan karena dokumentasi Payload belum menjamin kompatibilitas penuh.
- Plugin/config Payload dan layout terpasang; admin/API operasional ditutup.
- Frontend scaffold netral, tanpa aset rekaan, font eksternal, atau desain section.
- Tidak ada implementasi locale/theme F03; tipe locale bukan routing bilingual.
- Tidak ada model database, migration, seed, akun, maupun service CRM.
- Semua route scaffold noindex; tidak ada klaim siap produksi atau compliance.
- Tidak memperbarui PRD atau menandai task selesai sebelum acceptance Adi.
- `agentRules: false` memakai opsi resmi Next.js untuk mencegah penambahan
  otomatis ke dokumen AGENTS.md yang sudah disetujui.
- Override terbatas `monaco-editor > dompurify = 3.4.17` memperbaiki advisory XSS
  pada patch transitif; tidak mengubah major editor/Payload atau desain produk.
- Route nonaktif menggunakan layout minimal; integrasi Payload dipindah ke modul
  dormant yang tetap typechecked. Konfigurasi/validasi CMS tetap ketat.
- Pin dev-only esbuild 0.28.2 dan YAML 2.9.1 memenuhi optional peers Vite tanpa
  mengganti versi kebutuhan Drizzle atau konsumen YAML 1. Tidak ada override global.

## Versi dependency langsung

| Paket | Versi |
|---|---|
| next / eslint-config-next | 16.4.5 |
| react / react-dom | 19.3.1 |
| payload / @payloadcms/next / @payloadcms/db-postgres | 3.93.0 |
| graphql | 16.11.0 |
| server-only | 0.0.1 |
| zod | 4.6.7 |
| tailwindcss / @tailwindcss/postcss | 4.3.5 |
| postcss | 8.5.23 |
| typescript | 5.7.3 |
| eslint | 9.39.4 |
| vitest | 4.1.12 |
| @playwright/test | 1.65.0 |
| @types/node | 24.12.3 |
| @types/react / @types/react-dom | 19.3.0 |
| esbuild (dev tooling Vite) | 0.28.2 |
| yaml (dev tooling Vite) | 2.9.1 |

Node 24.22.1 dan npm 11.9.0 adalah runtime yang digunakan.
Tidak menginstal editor rich-text, auth provider, storage/email/AI SDK atau ORM
CRM terpisah. SDK/ORM internal Payload dapat hadir sebagai dependency transitif.

## Inventaris perubahan

37 file baru dan dua file lama diubah (`README.md`, `docs/tasks/TASK_MANIFEST.md`)
sejak baseline handover; manifest hanya memperbarui status F01.

```text
.env.example
.github/workflows/checks.yml
.gitignore
.npmrc
.nvmrc
docs/development/F01_FOUNDATION.md
docs/development/F01_SECURITY_EXCEPTION.md
docs/development/SETUP.md
eslint.config.mjs
next-env.d.ts
next.config.ts
package-lock.json
package.json
playwright.config.ts
postcss.config.mjs
scripts/check-production.mjs
scripts/f01-no-postgres.mjs
src/app/(frontend)/globals.css
src/app/(frontend)/layout.tsx
src/app/(frontend)/page.tsx
src/app/(payload)/admin/[[...segments]]/page.tsx
src/app/(payload)/admin/importMap.ts
src/app/(payload)/api/[...slug]/route.ts
src/app/(payload)/layout.tsx
src/content/adapters/payload/index.ts
src/content/adapters/payload/admin-layout.tsx
src/content/contracts/content-service.ts
src/lib/env/schema.ts
src/lib/env/server.ts
src/payload.config.ts
tests/browser/foundation.spec.ts
tests/foundation/boundaries.test.ts
tests/foundation/env.test.ts
tests/foundation/postgres-tripwire.test.ts
tsconfig.json
vitest.config.ts
vercel.json
```

README menjelaskan status dan mengarahkan setup. AGENTS.md, START_HERE.md,
semua PRD, BOUNDARIES, acceptance matrix dan ZIP tetap utuh. Manifest mencatat
F01 Pending Final Review; task lain tetap NOT STARTED.
Next.js memperbarui JSX menjadi `react-jsx` dan referensi tipe route di
`next-env.d.ts` sesuai versi terpasang. `work/`, `.next/`, `node_modules/`,
dan hasil pengujian diabaikan Git; bukan deliverable sumber.

## Hasil verifikasi

| Pemeriksaan | Hasil aktual |
|---|---|
| `npm install`, kemudian `npm ci --no-audit --no-fund` pada lockfile final | Berhasil, tanpa force/legacy peer deps |
| Versi dependency langsung vs lockfile | Semua cocok |
| `npm run lint` (`--max-warnings=0`) | Lulus |
| `npm run typecheck` | Lulus, termasuk saat `.next` belum tersedia |
| `npm test` pada Vitest 4.1.12 | 3 file, 11 test lulus |
| `npm run test:browser` pada Chromium Cloud | 9 test lulus, 31.3 detik; PG guard aktif dan empat variable CMS unset |
| `npm ls --all` setelah npm ci | Exit 0, tidak ada invalid dependency/peer; dua metadata optional Sharp masih extraneous |
| Desktop/tablet/mobile | Scaffold tampil, styling Tailwind terproses, tidak overflow |
| Noindex dan API refusal | Header noindex dan 6 method API menghasilkan 503 sesuai guard |
| `npm run build` dalam `npm run test:production` | Lulus, exit 0; empat variable CMS unset dan PG guard aktif |
| Production smoke via `next start` | 9 test lulus, 12.5 detik; desktop/tablet/mobile, PG guard tetap aktif |
| `git diff --check` | Lulus |
| CMS/PostgreSQL/migration/auth/CRM | Belum diuji/diimplementasikan; F02–F05 |
| Safari iPad dan Vercel Preview | Belum diverifikasi; tidak ada deployment |
| GitHub Actions | Hasil remote diperiksa dan dilaporkan pada Pull Request final review |

Chromium Cloud menggunakan `/usr/bin/chromium` melalui variable test runner
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. Tidak menginstal browser ke home.
Viewport tablet bukan emulasi Safari atau bukti acceptance pengguna iPad.

Runtime CMS/PostgreSQL dan Safari iPad tidak dinyatakan lulus dari hasil scaffold.

Riwayat kegagalan awal: layout admin mengimpor config Payload pada level modul,
sehingga page-data collection menjalankan validasi empat variable sebelum
halaman sempat mengembalikan 404. Ini bukan kegagalan koneksi PostgreSQL.
`admin.disable`/`notFound` tidak mencegah import induk. Perbaikannya mengisolasi
runtime CMS dari route F01, bukan mengisi environment atau melemahkan validasi.

`test:production` menghapus `APP_ENV`, `APP_URL`, `DATABASE_URL`, `PAYLOAD_SECRET`
dari child process. Preflight menolak deklarasi variable CMS dalam file env Next
tanpa mengubah file itu. Next build dan next start dijalankan di bawah Node hook
yang menggagalkan pemuatan driver PG, bukan menyediakan respons DB palsu.
Unit tests membuktikan hook menolak import ESM dan CommonJS. Boundary test
menelusuri source graph semua page/layout/route aktif agar tidak menjangkau SDK
Payload, config atau driver. Validasi config asli tetap diuji gagal saat kosong.
Tidak ada database mock/SQLite, migration, seed, atau akun yang dibuat.
Build perbaikan mencetak `Compiled successfully`, menyelesaikan page generation
dan build traces. Scaffold `/` 200 dan noindex; `/admin`, `/admin/login`, serta
`/admin/create-first-user` 404; enam method `/api/users` 503. Guard tidak terpicu
pada build maupun server production. Ini membuktikan isolasi jalur F01 yang
diuji, bukan pengujian persistence atau CMS operasional dengan PostgreSQL nyata.
Lima app-route trace pada `.next/server/app` diperiksa: tidak ada referensi
driver `pg`, `pg-pool`, adapter PostgreSQL Payload, atau source payload.config.
Hanya `.env.example` yang tersedia; tidak ada file environment berisi nilai CMS.

Preview visual managed Cloud: `sites-preview start` gagal karena helper
menambahkan `--host` dan `--strictPort` yang tidak didukung CLI Next.js. Status
helper sudah dihentikan. Aplikasi tidak diubah menjadi Vite untuk mengatasi ini.
Pengujian browser otomatis dilakukan terpisah melalui test server Playwright
lokal yang dihentikan otomatis; ini bukan Preview Vercel atau Safari iPad.

Temuan selama implementasi: cache npm awal di home tidak dapat ditulis; cache
dipindah ke work/. Pengujian pertama menemukan refine URL yang dapat melempar
TypeError; parser diperbaiki agar hanya menghasilkan nama variable yang invalid.
Satu lint warning export anonim PostCSS diperbaiki. Satu percobaan browser
dibatalkan ketika instalasi ulang berjalan; hasilnya tidak dihitung sebagai
pass, lalu suite dijalankan ulang setelah npm ci selesai.

Audit setelah patch DOMPurify/Vitest:

| Cakupan audit | Low | Moderate | High | Critical | Status |
|---|---|---|---|---|---|
| Dependency production (`--omit=dev`) | 6 | 5 | 0 | 0 | Belum bersih: 11 temuan |
| Seluruh dependency | 6 | 13 | 0 | 0 | Belum bersih: 19 temuan |

Sebagian hitungan adalah propagasi dependency dari advisory yang sama. Sumber
yang masih terbuka meliputi Deepmerge pada Payload, esbuild lama pada tooling
Drizzle, dan Minimatch pada tooling TypeScript ESLint. Tidak menjalankan
`npm audit fix --force`: saran audit dapat menurunkan Payload adapter ke 0.1.9
atau mengganti major Next tanpa kompatibilitas yang disetujui. Tidak ada klaim
audit bersih atau siap produksi. Adi menyetujui pengecualian sementara hanya
untuk lima moderate produksi selama F01; syarat, advisory dan evaluasi ulang
sebelum F02/F04 ada di `F01_SECURITY_EXCEPTION.md`.

ESLint 9.39.4 mendapat peringatan EOL dari npm. Peer `eslint-plugin-react` dan
`eslint-plugin-import` yang digunakan konfigurasi Next saat ini masih membatasi
dukungan ke ESLint 9. Tidak memaksakan ESLint 10 melewati peer constraints.
Ini merupakan gap pemeliharaan tooling yang perlu ditinjau saat upstream
mendukung pasangan versi baru; bukan klaim bahwa seluruh tooling masih supported.

`npm ls --depth=0` juga menampilkan dua paket optional Sharp/WASM
(`@img/sharp-wasm32`, `@emnapi/runtime`) sebagai extraneous, meskipun keduanya
tercantum dalam lockfile. Semua versi dependency langsung cocok dengan lockfile;
instalasi ulang berhasil. Status metadata optional tersebut tetap dicatat,
bukan dianggap sebagai kegagalan koneksi database atau dihapus paksa. `npm prune`
tidak menghilangkan metadata optional itu. Setelah npm ci, npm ls --all tetap
exit 0 tanpa invalid atau peer mismatch. Esbuild/YAML Vite kini memenuhi rentang;
Drizzle dan konsumen YAML 1 tetap mendapatkan versi kompatibel masing-masing.

## File yang diubah pada perbaikan F01 ini

15 file (termasuk lima file baru), dibanding implementasi F01 sebelum perbaikan:

```text
.github/workflows/checks.yml
README.md
docs/development/F01_FOUNDATION.md
docs/development/F01_SECURITY_EXCEPTION.md (baru)
docs/development/SETUP.md
package.json
package-lock.json
playwright.config.ts
scripts/check-production.mjs (baru)
scripts/f01-no-postgres.mjs (baru)
src/app/(payload)/layout.tsx
src/content/adapters/payload/admin-layout.tsx (baru)
tests/browser/foundation.spec.ts
tests/foundation/boundaries.test.ts
tests/foundation/postgres-tripwire.test.ts (baru)
```

CI sekarang menjalankan dependency tree validation, production build dan smoke
test selain pemeriksaan sebelumnya. Tidak ada workflow deployment. Keseluruhan
F01 tetap menunggu acceptance; manifest mencatat Pending Final Review dan PRD
tidak diubah. `vercel.json` menonaktifkan Git auto-deployment khusus branch
`feature/f01-project-foundation` sesuai batas final review; branch lain tidak
diubah. Referensi resmi: `GitConfig.deploymentEnabled` pada
[Vercel config types](https://github.com/vercel/vercel/blob/84878e532142f0ac584953695658b324eb9e5b80/packages/config/src/types.ts).

## Tindak lanjut di luar F01

F02: provider/credentials PostgreSQL, ownership schema, storage interfaces,
environment separation, migration dan safeguard seed. F03: desain/routing/tema.
F04: auth, dynamic RBAC, protected recovery dan pemasangan endpoint CMS dengan
enforcement server-side. F05: persistence dan intake lead.

Adi telah mengizinkan branch, commit, push dan PR menuju main untuk final review.
Merge, deployment dan task F02 tetap tidak diizinkan. Preview Vercel tidak dibuat.
