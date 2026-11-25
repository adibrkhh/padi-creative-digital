# Panduan menghubungkan F02: Neon (PostgreSQL 17) dan Cloudflare R2

Untuk: Adi. Ditulis 2026-11-25 dalam Bahasa Indonesia sesuai permintaan Adi.
Akun Neon dan Cloudflare sudah dibuat Adi sebelum handover. Panduan ini hanya
untuk menghubungkan dan menyiapkan, langkah demi langkah.

> **Aturan utama:** password, token, `PAYLOAD_SECRET` dan connection string
> **tidak pernah dikirim lewat chat** dan tidak pernah ditulis di Git. Simpan di
> password manager, lalu tempel langsung ke GitHub atau Neon (AGENTS rule 10
> dan 20). Agent tidak perlu melihat nilainya.

## Daftar isi

0. Gambaran singkat dan istilah
1. Membuat password dan `PAYLOAD_SECRET` di Terminal
2. Membuat role `padi_runtime` di Neon SQL Editor
3. Menyiapkan dua connection string dari Neon
4. Menyimpan semuanya di GitHub Environment `development`
5. Menjalankan migrasi lewat GitHub Actions
6. Jika ada error
7. Checklist

---

## 0. Gambaran singkat dan istilah

**Apa yang sedang kita lakukan?** Kode F02 sudah ada di `main`, tetapi belum
tersambung ke database sungguhan. Kita akan:

1. menyiapkan database Development di Neon,
2. memberi GitHub "kunci" untuk masuk ke database itu (lewat secret),
3. menekan satu tombol di GitHub yang membuat tabel-tabel awal (migrasi).

Situs publik **tidak berubah** dan CMS tetap nonaktif. Ini hanya menyiapkan
database Development.

**Status per 2026-11-25 (selesai untuk Development):**

| Hal | Status |
|---|---|
| Project lama `padi-creative-digital-dev` | PostgreSQL 18, tidak dipakai (F02 butuh versi 17); boleh dihapus Adi |
| Project **`padi-development`** | PostgreSQL 17, Singapore, paket Free (dibuat agent lewat API) |
| Database | `padi` |
| Role `padi_migrator` | Pemilik database, khusus migrasi |
| Role `padi_runtime` | Dibuat Adi lewat SQL; dicek: boleh tulis `media` (true), tidak boleh tulis `users` (false), tidak boleh buat tabel (false) |
| GitHub Environment `development` | `DATABASE_URL`, `DATABASE_MIGRATION_URL`, `PAYLOAD_SECRET`, variabel `APP_URL` |
| Migrasi `20261108_213308_initial_media` | Diterapkan lewat workflow (run #2); status run #3: Ran = Yes, batch 1; 9 tabel |
| Cloudflare R2 | Aktif; 3 bucket privat (lihat Bagian R2 di bawah) |
| Staging dan Production database | Belum dibuat (nanti, terpisah) |

**Istilah yang dipakai:**

- **Role** = akun pengguna di dalam database. Kita memakai dua role:
  - `padi_migrator`: boleh membuat dan mengubah tabel. Hanya dipakai saat
    migrasi.
  - `padi_runtime`: dipakai aplikasi sehari-hari. Hanya boleh membaca dan
    menulis data, **tidak boleh** mengubah struktur tabel. Ini membatasi
    kerusakan bila aplikasi suatu saat diserang.
- **Connection string** = satu baris alamat lengkap untuk masuk ke database,
  berisi nama role, password, alamat server dan nama database. Contoh bentuknya
  (nilai palsu):

  ```text
  postgresql://padi_migrator:Pw4Contoh@ep-contoh-123.ap-southeast-1.aws.neon.tech/padi?sslmode=require&channel_binding=require
               └── role ───┘ └password┘ └──────────── alamat server ────────────┘ └db┘ └──── pengaturan keamanan ────┘
  ```

- **Pooled vs direct:** Neon memberi dua alamat server untuk database yang sama.
  - **Pooled** (alamat mengandung `-pooler`): untuk aplikasi, karena bisa
    melayani banyak koneksi sekaligus.
  - **Direct** (tanpa `-pooler`): untuk migrasi, karena migrasi butuh koneksi
    langsung.
- **`PAYLOAD_SECRET`** = kunci acak buatan Anda sendiri (bukan dari Neon atau
  Cloudflare). Payload CMS memakainya untuk mengamankan login dan data
  terenkripsi.
- **GitHub Environment** = "brankas" di GitHub tempat menyimpan secret untuk
  satu environment (di sini: `development`). Isinya tersembunyi dan tidak bisa
  dibaca ulang, bahkan oleh Anda, setelah disimpan.

---

## 1. Membuat password dan `PAYLOAD_SECRET` di Terminal

Kita butuh **dua** nilai acak. Keduanya dibuat di MacBook tanpa instalasi apa
pun.

1. Tekan **Cmd + Spasi**, ketik **Terminal**, tekan **Enter**.
2. Ketik perintah ini lalu tekan Enter:

   ```bash
   openssl rand -hex 24
   ```

   Muncul satu baris berisi 48 huruf/angka. Ini **password `padi_runtime`**.
   Salin dan simpan di password manager dengan nama
   **"Neon padi_runtime (development)"**.
3. Ketik perintah ini lalu tekan Enter:

   ```bash
   openssl rand -hex 32
   ```

   Muncul satu baris berisi 64 huruf/angka. Ini **`PAYLOAD_SECRET`**. Simpan
   dengan nama **"PAYLOAD_SECRET (development)"**.

Catatan:

- Setiap kali perintah dijalankan, hasilnya berbeda. Itu normal.
- Hasil `-hex` hanya berisi huruf a–f dan angka, sehingga aman dipakai di dalam
  connection string tanpa perlu diubah.
- **Jangan mengganti `PAYLOAD_SECRET` setelah dipakai**: semua login CMS di
  environment itu akan menjadi tidak berlaku.
- Staging dan Production nanti memakai nilai yang **berbeda** (buat baru).

---

## 2. Membuat role `padi_runtime` di Neon SQL Editor

1. Buka [console.neon.tech](https://console.neon.tech) dan masuk.
2. Di daftar project, klik **padi-development**. Jangan pilih project lama
   `padi-creative-digital-dev`.
3. Di menu kiri, klik **SQL Editor**.
4. Di bagian atas editor ada pilihan **branch**, **database** dan **role**.
   Pastikan:
   - branch: **main**
   - database: **padi** (bukan `neondb` atau `postgres`)
   - role: **padi_migrator**
5. Hapus isi editor, lalu tempel blok di bawah ini. **Ganti hanya
   `PASSWORD_DARI_LANGKAH_1`** dengan password `padi_runtime` dari Langkah 1.
   Tanda kutip tunggal `'...'` di sekeliling password harus tetap ada.

   ```sql
   -- Membuat role aplikasi yang terbatas (bisa login, tanpa hak admin)
   CREATE ROLE padi_runtime LOGIN PASSWORD 'PASSWORD_DARI_LANGKAH_1';

   -- Boleh tersambung ke database padi
   GRANT CONNECT ON DATABASE padi TO padi_runtime;

   -- Boleh melihat isi skema public (tetapi tidak membuat tabel)
   GRANT USAGE ON SCHEMA public TO padi_runtime;

   -- Tabel yang nanti dibuat padi_migrator otomatis bisa dibaca/ditulis
   ALTER DEFAULT PRIVILEGES FOR ROLE padi_migrator IN SCHEMA public
     GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO padi_runtime;

   -- Begitu juga penomoran otomatis (sequence)
   ALTER DEFAULT PRIVILEGES FOR ROLE padi_migrator IN SCHEMA public
     GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO padi_runtime;
   ```

6. Klik **Run**. Hasil yang benar: setiap baris menunjukkan sukses, tanpa tulisan
   merah.
7. (Opsional) Password ikut tersimpan di riwayat query SQL Editor akun Anda.
   Riwayat itu hanya bisa dilihat oleh akun Anda; hapus entrinya bila ingin.

Kenapa tidak lewat menu **Roles** di dashboard? Role yang dibuat dari dashboard
atau API Neon otomatis mendapat hak admin (`neon_superuser`). Role aplikasi harus
terbatas, jadi dibuat lewat SQL.

---

## 3. Menyiapkan dua connection string dari Neon

Kita butuh dua baris: satu untuk migrasi, satu untuk aplikasi.

### 3a. `DATABASE_MIGRATION_URL` (role `padi_migrator`, direct)

1. Kembali ke halaman utama project **padi-development** (klik nama project di
   kiri atas, atau **Dashboard**).
2. Klik tombol **Connect**. Muncul jendela **Connection details**.
3. Atur pilihan di jendela itu:
   - Branch: **main**
   - Database: **padi**
   - Role: **padi_migrator**
   - **Connection pooling: OFF** (matikan sakelarnya)
4. Pastikan format yang ditampilkan adalah **connection string** (biasanya
   pilihan bernama "Connection string" atau `psql`, bukan contoh kode bahasa
   pemrograman). Jika password tertutup bintang, klik **Show password**.
5. Salin barisnya. Periksa:
   - diawali `postgresql://padi_migrator:`
   - alamat server **tidak** mengandung `-pooler`
   - diakhiri `/padi?sslmode=require...`
6. Simpan di password manager dengan nama **"DATABASE_MIGRATION_URL
   (development)"**.

### 3b. `DATABASE_URL` (role `padi_runtime`, pooled)

Jendela Connect Neon belum tentu menampilkan role yang dibuat lewat SQL, jadi
baris ini kita susun dari baris pooled milik `padi_migrator`:

1. Di jendela **Connect** yang sama, nyalakan **Connection pooling: ON**.
2. Salin barisnya. Sekarang alamat server **mengandung `-pooler`**.
3. Tempel di catatan sementara (misalnya Notes), lalu ubah bagian depannya:

   ```text
   Sebelum: postgresql://padi_migrator:<password migrator>@ep-…-pooler.…/padi?sslmode=require&channel_binding=require
   Sesudah: postgresql://padi_runtime:<password dari Langkah 1>@ep-…-pooler.…/padi?sslmode=require&channel_binding=require
   ```

   Yang diganti hanya **nama role** (`padi_migrator` → `padi_runtime`) dan
   **password** (diganti password `padi_runtime` dari Langkah 1). Bagian lain
   (alamat, `/padi`, `?sslmode=…`) **tidak diubah**.
4. Simpan hasilnya di password manager dengan nama **"DATABASE_URL
   (development)"**, lalu hapus catatan sementara tadi.

Ringkasan dua baris yang harus Anda punya:

| Nama | Role | Alamat | Untuk |
|---|---|---|---|
| `DATABASE_MIGRATION_URL` | `padi_migrator` | **tanpa** `-pooler` | migrasi |
| `DATABASE_URL` | `padi_runtime` | **dengan** `-pooler` | aplikasi |

Keduanya harus mengarah ke database **`padi`** dan memuat `sslmode=require`.
Pemeriksaan otomatis F02 menolak jika database berbeda.

---

## 4. Menyimpan semuanya di GitHub Environment `development`

1. Buka repository **adibrkhh/padi-creative-digital** di GitHub.
2. Klik tab **Settings**. Tab ini hanya terlihat oleh pemilik repo.
3. Di menu kiri, klik **Environments** → **New environment**.
4. Name: ketik `development` (huruf kecil semua, persis) → **Configure
   environment**.
5. (Opsional, disarankan) Di **Deployment branches and tags**, pilih **Selected
   branches and tags** → **Add deployment branch or tag rule** → isi `main`.
   Dengan begitu secret ini hanya bisa dipakai oleh workflow dari `main`.
6. Gulir ke **Environment secrets** → **Add environment secret**, lalu tambahkan
   tiga secret satu per satu:

   | Name (persis) | Value |
   |---|---|
   | `DATABASE_URL` | dari Langkah 3b |
   | `DATABASE_MIGRATION_URL` | dari Langkah 3a |
   | `PAYLOAD_SECRET` | dari Langkah 1 (`openssl rand -hex 32`) |

   Untuk setiap secret: isi **Name**, tempel **Value**, klik **Add secret**.
   Pastikan tidak ada spasi atau baris kosong di awal/akhir nilai.
7. Gulir ke **Environment variables** → **Add environment variable**:

   | Name | Value |
   |---|---|
   | `APP_URL` | `http://localhost:3000` |

   Ini bukan rahasia; hanya alamat untuk Development.
8. Hasil akhir halaman environment `development`: **3 secret** dan **1
   variable**.

---

## 5. Menjalankan migrasi lewat GitHub Actions

> **Jalankan satu per satu.** Tunggu tanda ✓ sebelum menekan **Run workflow**
> berikutnya. Workflow ini sengaja tidak pernah berjalan bersamaan untuk satu
> database; GitHub hanya menyimpan satu run yang menunggu, sehingga run kedua
> yang menunggu **dibatalkan** (tanda seru/abu-abu) saat run ketiga ditekan.
> Run yang dibatalkan tidak mengubah apa pun; cukup jalankan ulang.

> Tombol **Run workflow** baru muncul setelah file workflow
> `.github/workflows/db-migrate.yml` masuk ke `main`. Agent akan memberi tahu
> setelah PR-nya di-merge. Langkah 1–4 boleh dikerjakan lebih dulu.

1. Di repository GitHub, klik tab **Actions**.
2. Di menu kiri, klik **Database migration**.
3. Klik **Run workflow** (kanan). Pilih:
   - Branch: **main**
   - target: **development**
   - command: **status**

   Klik tombol hijau **Run workflow**.
4. Tunggu 1–2 menit hingga muncul tanda hijau ✓. Hasil yang diharapkan: koneksi
   berhasil, migrasi `20261108_213308_initial_media` tercatat **belum
   diterapkan**.
5. Ulangi **Run workflow** dengan command: **migrate**. Ini membuat 9 tabel awal
   F02 (`media`, `users`, `users_sessions` dan tabel internal Payload). Tidak
   ada akun login yang dibuat.
6. Ulangi sekali lagi dengan command: **status**. Sekarang migrasi tercatat
   **sudah diterapkan**.
7. Beri tahu agent setelah selesai. Agent membaca log Actions (log tidak memuat
   password) dan menyiapkan satu blok SQL kecil terakhir yang mencabut hak tulis
   `padi_runtime` pada tabel `users` dan `users_sessions`, sama seperti test CI
   F02.

---

## 6. Jika ada error

| Pesan / gejala | Kemungkinan penyebab | Solusi |
|---|---|---|
| SQL: `role "padi_runtime" already exists` | Blok SQL sudah pernah dijalankan | Abaikan baris `CREATE ROLE`; jalankan sisa baris saja |
| SQL: `permission denied` | Role di SQL Editor bukan `padi_migrator` atau database bukan `padi` | Ubah pilihan di atas editor, jalankan ulang |
| Actions: workflow **Database migration** tidak ada | File workflow belum masuk `main` | Tunggu kabar dari agent |
| Actions: tombol Run menunggu "approval" | Environment diberi aturan reviewer | Setujui di halaman run tersebut |
| Actions: `both database URL variables are required` | Nama secret salah ketik atau dibuat di environment lain | Cek nama persis di Langkah 4 dan environment `development` |
| Actions: `password authentication failed` | Password di connection string salah | Buat ulang baris di Langkah 3, simpan ulang secret |
| Actions: `--target must explicitly match APP_ENV` | Salah pilih target | Pilih target **development** |
| Actions: kesalahan lain | — | Kirim ke agent **nama langkah yang gagal dan pesan error-nya saja**, jangan kirim connection string |

---

## 7. Checklist

- [ ] Password `padi_runtime` dan `PAYLOAD_SECRET` dibuat dan disimpan (Langkah 1)
- [ ] Blok SQL berhasil dijalankan di `padi-development` / `padi` /
      `padi_migrator` (Langkah 2)
- [ ] `DATABASE_MIGRATION_URL` (direct, `padi_migrator`) tersimpan (Langkah 3a)
- [ ] `DATABASE_URL` (pooled, `padi_runtime`) tersimpan (Langkah 3b)
- [ ] GitHub Environment `development`: 3 secret + `APP_URL` (Langkah 4)
- [ ] Workflow: status → migrate → status berhasil (Langkah 5)
- [ ] Kabari agent (tanpa mengirim nilai rahasia)

## Setelah Development berhasil

- Project lama `padi-creative-digital-dev` (PostgreSQL 18) bisa dihapus setelah
  Anda pastikan tidak ada data penting di dalamnya.
- Staging dan Production: project Neon terpisah dengan langkah yang sama.
  Production butuh persetujuan terpisah dan pertimbangan paket berbayar untuk
  backup yang lebih panjang.
- Cloudflare R2: dilanjutkan setelah Neon selesai. Token API baca R2 perlu dibuat
  ulang, karena token sebelumnya ditolak sebagai "Invalid access token".

## Bagian R2 — status per 2026-11-25

Dicek agent lewat API Cloudflare dengan token baca 7 hari (Workers R2 Storage:
Read, Account Settings: Read):

| Bucket | Lokasi | Storage class | r2.dev | Custom domain | CORS |
|---|---|---|---|---|---|
| `padi-media-development` | APAC | Standard | nonaktif | tidak ada | tidak ada |
| `padi-media-staging` | APAC | Standard | nonaktif | tidak ada | tidak ada |
| `padi-media-production` | APAC | Standard | nonaktif | tidak ada | tidak ada |

- Adi mengaktifkan R2 (metode pembayaran terpasang; tanpa biaya tetap, hanya di
  atas kuota gratis bulanan).
- Adi membuat 3 Account API token R2 (Object Read & Write, masing-masing hanya
  untuk satu bucket) dan menyimpannya di password manager. Token baca agent
  tidak punya izin melihat daftar token, jadi bagian ini dilaporkan Adi dan belum
  diverifikasi agent.
- Nilai `R2_*` belum dimasukkan ke GitHub/Vercel. Migrasi database tidak
  membutuhkan R2; nilai dimasukkan pada tugas aktivasi CMS (setelah F04),
  bersama uji unggah/unduh nyata di Development.

## Akun pemilik (F04d) — panduan lengkap

### Gambaran singkat

**Akun pemilik** adalah akun login Super Admin milik Adi. Akun ini dilindungi:
tidak bisa dihapus, dinonaktifkan, atau diturunkan perannya oleh siapa pun,
termasuk lewat database. Akun dibuat **satu kali** lewat workflow GitHub
**Account owner**, tanpa mengirim apa pun lewat chat.

Yang terjadi saat workflow berjalan:

1. GitHub membaca email dan password dari *secret* di environment
   `development` (tidak pernah ditampilkan di log).
2. Payload membuat akun dengan password yang di-hash (password asli tidak
   disimpan).
3. Akun ditandai sebagai pemilik dan diberi peran **Super Admin**.
4. Kejadian ini dicatat di audit log (`owner.bootstrapped`).

> Catatan: halaman login belum ada (dibuat di tahap aktivasi CMS). Akun ini
> disiapkan lebih dulu supaya siap dipakai saat aktivasi.

### Syarat sebelum mulai

- PR F04d (`Account owner` workflow) sudah di-merge ke `main`. Agent akan
  memberi tahu.
- Environment `development` di GitHub sudah berisi `DATABASE_MIGRATION_URL`,
  `PAYLOAD_SECRET` dan variabel `APP_URL` (sudah dibuat di Langkah 4 di atas).
- Migrasi database sudah **Yes** semua (sudah selesai).

### Langkah A — Siapkan password login

1. Buka **Terminal** di MacBook (Cmd + Spasi → ketik "Terminal" → Enter).
2. Jalankan:
   ```bash
   openssl rand -base64 24
   ```
3. Muncul satu baris acak (32 karakter, campuran huruf, angka, `+`, `/`).
   Itulah password login Anda.
4. Simpan di password manager dengan nama **"Login PAdi (development)"**,
   bersama email yang akan dipakai login.

Syarat password: 12–128 karakter. Hasil perintah di atas sudah memenuhi.
Boleh juga memakai password buatan password manager Anda.

### Langkah B — Tambahkan 2 secret di GitHub

1. Buka repository **adibrkhh/padi-creative-digital** di GitHub.
2. Klik tab **Settings** → menu kiri **Environments** → klik **development**.
3. Di bagian **Environment secrets**, klik **Add environment secret**:
   - **Name**: `OWNER_EMAIL` → **Value**: email login Anda (contoh bentuk:
     `nama@domain.com`) → **Add secret**.
4. Klik **Add environment secret** lagi:
   - **Name**: `OWNER_PASSWORD` → **Value**: password dari Langkah A →
     **Add secret**.
5. Pastikan sekarang environment `development` berisi secret:
   `DATABASE_URL`, `DATABASE_MIGRATION_URL`, `PAYLOAD_SECRET`,
   `OWNER_EMAIL`, `OWNER_PASSWORD`, dan variable `APP_URL`.

Penting: tulis nama secret persis (huruf besar, garis bawah). Jangan ada spasi
di awal/akhir nilai.

### Langkah C — Jalankan workflow "Account owner" (bootstrap)

1. GitHub → tab **Actions**.
2. Menu kiri → klik **Account owner** (muat ulang halaman bila belum terlihat).
3. Klik **Run workflow** (kanan), isi:
   - Use workflow from: **Branch: main**
   - Environment: **development**
   - action: **bootstrap**
4. Klik tombol hijau **Run workflow**. Tunggu 1–2 menit sampai ✓.
5. (Opsional) Klik run tersebut → **owner** → buka langkah
   **"Owner bootstrap on development"**. Baris terakhir harus berbunyi:
   `Owner account is ready on development.`

Jalankan **sekali saja**. Bila dijalankan lagi, workflow akan gagal dengan
pesan `an owner already exists; use recover` — itu normal dan tidak mengubah
apa pun.

### Langkah D — Bersihkan password dari GitHub (disarankan)

1. GitHub → **Settings → Environments → development**.
2. Di baris `OWNER_PASSWORD`, klik ikon tempat sampah → konfirmasi.
3. `OWNER_EMAIL` boleh tetap ada (dipakai untuk pemulihan).

Password Anda tetap tersimpan aman: di password manager (asli) dan di database
(hanya hash).

### Langkah E — Kabari agent

Cukup tulis "bootstrap selesai". Agent akan memeriksa log workflow dan
memastikan akun pemilik tercatat, tanpa melihat email atau password Anda.

### Jika lupa password atau akun terkunci (recover)

Akun terkunci 15 menit setelah 5 kali salah password. Untuk reset:

1. Buat password baru (Langkah A).
2. Tambahkan lagi secret `OWNER_PASSWORD` dengan password baru (Langkah B,
   poin 4). Pastikan `OWNER_EMAIL` masih sama dengan email akun pemilik.
3. Jalankan **Account owner** dengan action **recover**.
4. Hasil: password diganti, kunci dibuka, semua sesi login lama berakhir, peran
   Super Admin dipulihkan. Baris terakhir log:
   `Owner account recovered on development: password reset, unlocked, all sessions ended.`
5. Hapus lagi `OWNER_PASSWORD` (Langkah D).

### Jika ada error

| Pesan di log | Penyebab | Solusi |
|---|---|---|
| `an owner already exists; use recover` | Bootstrap sudah pernah berhasil | Tidak perlu apa-apa; pakai **recover** bila ingin ganti password |
| `no owner exists yet; use bootstrap` | Recover dijalankan sebelum bootstrap | Jalankan **bootstrap** dulu |
| `OWNER_EMAIL is missing or invalid` | Secret belum dibuat / salah ketik nama / format email salah | Periksa Langkah B |
| `OWNER_PASSWORD must be 12-128 characters` | Secret password kosong atau terlalu pendek | Buat ulang password (Langkah A) dan simpan ulang |
| `OWNER_EMAIL does not match the protected owner` | Email berbeda dengan akun pemilik saat recover | Isi `OWNER_EMAIL` dengan email yang dipakai saat bootstrap |
| `must explicitly match APP_ENV` | Salah pilih environment | Pilih **development** |
| Lainnya | — | Kirim ke agent nama langkah + pesan error saja, **jangan** kirim email/password |

Semua pesan penolakan diakhiri `No credential values were logged.` — nilai
rahasia memang tidak pernah dicetak.

## Aktivasi CMS di Vercel Preview (A01) — panduan lengkap

Tujuan: di link **Preview** Vercel, Anda bisa membuka `/studio/login`, masuk
dengan akun pemilik, lalu mengatur peran dan izin. **Production tidak
disentuh**: tanpa variabel di bawah, `/studio` tetap 404.

Syarat: PR A01 sudah di-merge (atau Anda menguji di preview PR A01), dan akun
pemilik sudah dibuat (bootstrap selesai).

### Langkah 1 — Sesuaikan hak `padi_runtime` di Neon (wajib, sekali)

Login butuh izin menulis sesi. Neon → project **padi-development** → **SQL
Editor** → database **padi**, role **padi_migrator** → jalankan:

```sql
REVOKE DELETE, TRUNCATE ON users FROM padi_runtime;
GRANT SELECT, INSERT, UPDATE ON users TO padi_runtime;
REVOKE TRUNCATE ON users_sessions FROM padi_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON users_sessions TO padi_runtime;
```

Hasil harus sukses tanpa error. Role aplikasi tetap tidak bisa menghapus akun.

### Langkah 2 — Isi Environment Variables di Vercel (khusus Preview)

1. Buka [vercel.com](https://vercel.com) → project **padi-creative-digital**
   → **Settings** → **Environment Variables**.
2. Untuk **setiap** variabel di tabel: klik **Add New** (atau **Add
   Environment Variable**), isi **Key** dan **Value**, lalu pada bagian
   **Environments** **centang hanya "Preview"** (hilangkan centang Production
   dan Development). Aktifkan **Sensitive** untuk nilai rahasia. Klik **Save**.

| Key | Value | Rahasia? |
|---|---|---|
| `CMS_ENABLED` | `1` | tidak |
| `APP_ENV` | `development` | tidak |
| `DATABASE_URL` | connection string **pooled** `padi_runtime` (sama dengan secret GitHub `DATABASE_URL`) | ya |
| `PAYLOAD_SECRET` | sama dengan `PAYLOAD_SECRET` development | ya |
| `R2_ENVIRONMENT` | `development` | tidak |
| `R2_BUCKET` | `padi-media-development` | tidak |
| `R2_ENDPOINT` | `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` | tidak |
| `R2_ACCESS_KEY_ID` | Access Key ID token `padi-r2-development` | ya |
| `R2_SECRET_ACCESS_KEY` | Secret Access Key token `padi-r2-development` | ya |

Jangan isi `APP_URL` — alamat preview dipakai otomatis. Jangan isi apa pun
untuk **Production**.

### Langkah 3 — Lindungi link Preview (disarankan, gratis)

**Settings** → **Deployment Protection** → **Vercel Authentication** →
pastikan aktif untuk **Preview** (Standard Protection). Link preview lalu hanya
bisa dibuka setelah login ke akun Vercel Anda, sehingga orang asing tidak bisa
mencoba halaman login.

### Langkah 4 — Buat ulang preview

Variabel baru hanya berlaku untuk deployment **baru**:
**Deployments** → pilih deployment preview terbaru dari branch PR →
menu **⋯** → **Redeploy**. Tunggu status **Ready**.

### Langkah 5 — Coba login

1. Buka `https://<link-preview>/studio/login` (link preview ada di komentar
   Vercel pada PR).
2. Masuk dengan email dan password akun pemilik.
3. Hasil: halaman **Halo, Adi** dengan peran `super-admin`, lalu tombol
   **Kelola akses** untuk mengatur peran, izin, akun dan melihat audit log.
4. **Keluar** mengakhiri sesi di server.

### Jika ada masalah

| Gejala | Penyebab | Solusi |
|---|---|---|
| `/studio/login` 404 | `CMS_ENABLED` belum ada atau preview belum di-redeploy | Cek Langkah 2 dan 4 |
| Halaman error 500 | Ada variabel yang kosong/salah ketik | Cek nama dan nilai Langkah 2 (kirim ke agent nama variabel saja) |
| "Email atau password salah" terus | Password salah, akun terkunci 15 menit, atau Langkah 1 belum dijalankan | Tunggu 15 menit / jalankan Langkah 1 / `recover` lewat workflow Account owner |
| Diminta login Vercel | Deployment Protection aktif (benar) | Login dengan akun Vercel Anda |
