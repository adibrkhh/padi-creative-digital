# Pengecualian keamanan sementara — F01

Status: Adi secara eksplisit menyetujui pengecualian sementara terhadap lima
temuan moderate produksi pada percakapan perbaikan F01. Persetujuan ini hanya
untuk F01; bukan acceptance F01, persetujuan deployment, atau izin F02/F04.
Security audit tetap belum bersih. Temuan low dan tooling lain tidak otomatis
tercakup oleh pengecualian ini.

## Advisory dan paket

[GHSA-67mh-4wv8-2f99](https://github.com/evanw/esbuild/security/advisories/GHSA-67mh-4wv8-2f99)
— moderate, CVSS 5.3. Terdampak: esbuild <=0.24.2; patch mulai 0.25.0.

Lima label moderate berasal dari satu advisory yang dipropagasikan melalui:

| Paket | Versi | Hubungan |
|---|---|---|
| @payloadcms/db-postgres | 3.93.0 | Dependency produksi langsung |
| drizzle-kit | 0.31.7 | Tooling adapter |
| @esbuild-kit/esm-loader | 2.6.5 | Loader TS/ESM |
| @esbuild-kit/core-utils | 3.3.2 | Transform/transpile |
| esbuild (nested core-utils) | 0.18.20 | Sumber advisory |

## Kondisi eksploitasi dan bukti penilaian

Advisory menyangkut HTTP development server esbuild dengan CORS permissive.
Pengguna yang mengakses situs berbahaya dapat membuat situs itu membaca file
yang disajikan server, termasuk source map bila tersedia. Bind localhost saja
tidak cukup: contoh eksploitasi upstream menargetkan 127.0.0.1.

- Script aplikasi menjalankan Next.js/Webpack, bukan HTTP server esbuild.
- Core-utils yang diperiksa memakai `transform`/`transformSync`, bukan HTTP serve.
- API tooling Drizzle yang diperiksa tidak membuka HTTP server esbuild.
- `push: false` tetap dipertahankan; migration/seed tidak dijalankan pada F01.
- Route aktif F01 tidak menginisialisasi Payload/PostgreSQL; admin 404, API 503.

Tidak ditemukan jalur pemanggilan fitur rentan pada aplikasi F01 yang diperiksa.
Ini adalah penilaian berdasarkan source/config dan tes isolasi, bukan jaminan
bahwa paket telah ditambal atau mustahil dieksploitasi setelah perubahan scope.

## Alasan penerimaan sementara dan mitigasi

Paket rentan memang masih terpasang, tetapi kondisi HTTP serve tidak digunakan.
Tidak ada perbaikan dalam rentang `~0.18.20` yang diminta core-utils. Drizzle-kit
terbaru yang diperiksa (0.31.11) masih membawa loader tersebut. Mengganti esbuild
secara global melewati rentang itu atau menurunkan adapter ke 0.1.9 bukan solusi
kompatibel yang disetujui. Tidak menggunakan force, legacy-peer-deps, fork, atau
patch vendor diam-diam.

Jangan memperkenalkan `esbuild --serve`, `context().serve()`, atau tooling yang
membuka server rentan. Noindex/admin gate bukan mitigasi CORS esbuild; mitigasi
F01 adalah tidak menjalankan fitur tersebut.

## Evaluasi ulang wajib

1. Sebelum F02 mengaktifkan tooling database/schema/migration, audit ulang rantai
   dan jalur eksekusinya; tinjau patch upstream serta kebutuhan loader lama.
2. Sebelum F04 mengaktifkan CMS/admin/API, audit ulang dependency dan exposure.
3. Evaluasi segera bila script/tooling baru menjalankan serve atau advisory berubah.
4. Hapus pengecualian setelah patch kompatibel dipasang dan instalasi, dependency
   tree, audit serta tes terkait diverifikasi; jangan menekan/hide temuan audit.

Pengecualian tidak dibawa otomatis ke task berikutnya. Adi meninjau penilaian
baru sebelum exposure berubah. Tidak ada implementasi F02/F04 dalam dokumen ini.

## Resolusi Vite/esbuild yang terpisah

`esbuild@0.28.2` dipin sebagai devDependency untuk memenuhi optional peer Vite 8
(`^0.27.0 || ^0.28.0`). Drizzle mempertahankan esbuild 0.25.x sesuai `^0.25.4`,
dan core-utils tetap memakai nested 0.18.20. Tidak ada override global. Pin baru
ini memperbaiki validitas tree tooling, bukan menghapus lima moderate produksi.
YAML 2.9.1 ditambahkan sebagai devDependency untuk peer Vite `^2.4.2`; konsumen
YAML 1 tetap memperoleh versi 1 yang sesuai rentangnya. Tidak ada override YAML
global atau perubahan major pada Next/React/Payload. Kedua pin tooling telah
diverifikasi terhadap metadata dan tag rilis resmi sebelum instalasi.
