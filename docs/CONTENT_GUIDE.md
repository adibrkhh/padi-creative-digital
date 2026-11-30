# Panduan isi konten — PAdi Studio

Untuk Adi dan editor. Semua diisi di **Studio → Konten website** (Preview
saat ini; di Production setelah peluncuran, atau disalin dengan *Content
copy*, lihat [development/CONTENT_COPY.md](development/CONTENT_COPY.md)).
Batas karakter di bawah sama dengan yang dipakai panel.

## Aturan umum

1. **Isi versi Indonesia dulu, lalu English.** Ubah *Bahasa yang diedit*
   (kanan atas) ke English, tekan **Isi dari versi Indonesia** (DeepL), lalu
   baca dan rapikan. Versi English tampil hanya bila sudah diisi (artikel:
   bila dicentang *Sudah ditinjau*).
2. **Simpan Draf** untuk menyimpan tanpa tampil; **Publikasikan perubahan**
   agar tampil di website. Tombol **Pratinjau** membuka halaman dengan draf.
3. **Jangan mengarang** nama klien, angka hasil, testimoni, harga atau
   klaim. Logo klien dan testimoni hanya tampil bila izinnya **Disetujui**.
4. Halaman website diperbarui langsung setelah konten disimpan atau dipublikasikan.

## Gambar dan video

| Untuk | Ukuran yang disarankan | Format |
| --- | --- | --- |
| Hero beranda | Potret 4:5, minimal 1600 × 2000 px | JPG/WebP; video MP4 ≤ 15 detik tanpa suara |
| Gambar utama karya | Lanskap 4:3 atau 16:10, minimal 1600 px lebar | JPG/WebP |
| Galeri karya | Bebas, minimal 1600 px sisi panjang | JPG/WebP/MP4 |
| Sampul artikel | Lanskap 16:9, minimal 1600 px lebar | JPG/WebP |
| Foto tim | Potret, wajah dan bahu terlihat, latar polos | JPG; bingkai otomatis menyesuaikan |
| Logo klien | **PNG transparan atau SVG**, satu warna paling bagus | Centang *Pangkas ruang kosong* (bagian *Khusus logo*) |
| Logo PAdi | PNG transparan atau SVG; versi terang untuk tema gelap | Pengaturan situs |
| Favicon | Persegi, minimal 512 × 512 px | PNG atau SVG |

- Setiap unggahan wajib **Teks alternatif** Indonesia dan English: kalimat
  singkat yang menjelaskan isi gambar (mis. "Kemasan kopi dengan logo baru").
- **Visibilitas = Publik** untuk semua gambar website.
- Sistem membuat versi kecil (WebP) otomatis; tidak perlu mengecilkan sendiri.
- Logo klien dengan latar polos otomatis jadi siluet satu warna dan berwarna
  asli saat disorot; logo dengan latar foto/gradasi tampil apa adanya.

## Urutan pengisian yang disarankan

### 1. Pengaturan situs
- **Logo**, **logo tema gelap** (opsional), **favicon**, ukuran logo.
- **Kontak:** email bisnis, nomor WhatsApp (format apa pun, disimpan sebagai
  +62 …), akun media sosial resmi.

### 2. Studio (Tentang Kami)
- Paragraf perkenalan.
- **Orang di balik PAdi** (1–12 orang, urutan bisa diseret):

| Isian | Batas |
| --- | --- |
| Nama tampilan | 40 |
| Jabatan | 60 |
| Bio singkat (di kartu) | 200, wajib |
| Bio lengkap (pop-up) | 900, opsional |
| Foto potret, LinkedIn, email, media sosial pribadi | opsional |

### 3. Layanan (Our Expertise)
Empat pilar: nama (80), ringkasan (200), daftar layanan (1–12, masing-masing
100), teks tautan ke harga (40).

### 4. Alur kerja (How We Work)
Lima langkah: judul (60), penjelasan (240).

### 5. Klien dan Testimoni
- **Klien:** nama (80, juga dibacakan pembaca layar), logo, kategori jujur
  (Klien Studio / Pengalaman Founder / Kolaborasi Kreatif), situs web dan
  karya terkait (opsional), **izin = Disetujui** + tanggal.
- **Testimoni:** kutipan (400), bahasa asli, nama (80), jabatan & perusahaan
  (120), izin Disetujui. Maksimal 3 tampil.

### 6. Karya (portofolio)

| Isian | Catatan |
| --- | --- |
| Judul (120), Kategori (60), Ringkasan (300) | Kategori mis. "Branding", "Website" |
| Gambar utama | Wajib; tampil di kartu dan pembuka halaman |
| Video pratinjau | Opsional |
| Galeri karya | Maksimal 24, keterangan 160 |
| Tampilan halaman | **Visual Showcase** (visual) atau **Case Study** (Tantangan 1200, Pendekatan 1200, Yang kami kerjakan 1500, Hasil 800 — hanya hasil yang benar dan disetujui klien) |
| **Jenis karya** (preview) | Video / Foto / Desain: kelompok di halaman Portofolio. Kosong = otomatis (Video bila ada video pratinjau, selain itu Desain). Video tampil potret 9:16, jadi video pratinjau sebaiknya vertikal |
| **Tautan video lengkap** (preview) | Opsional, alamat https YouTube/Instagram/TikTok/Vimeo; tombol *Tonton lengkap* membukanya di tab baru |
| Alamat (slug) | Otomatis dari judul |
| Tahun, Layanan, Klien | Layanan dipakai sebagai filter di halaman Karya |
| **Unggulan di beranda** + **Urutan** | Maksimal 6 di Karya Pilihan; urutan kecil tampil lebih dulu |

### 7. Hero beranda
Teks kecil (60), judul besar (120), kalimat penjelas (240), dua tombol
(teks 40 + tautan, mis. `/work`, `/contact`), galeri maksimal 3 gambar/video.
Tip: pakai **Pilih dari yang sudah ada** untuk gambar utama 3 karya unggulan.

### 8. Artikel dan Kategori artikel
- **Kategori:** nama (60); slug otomatis.
- **Artikel:** judul (140), ringkasan (280), sampul, isi, kategori, penulis
  (80), tanggal terbit, *Unggulan di beranda* (urutan bisa diseret).
- Centang **Sudah ditinjau** per bahasa sebelum menerbitkan (wajib untuk
  versi Indonesia; versi English tampil hanya bila dicentang).
- SEO opsional: judul Google (70), deskripsi Google (160).

### 9. Paket harga
Nama (80), ringkasan (240), jenis, pilar, isi paket (maksimal 15 baris,
120), **cara harga**: *Berdasarkan penawaran* atau *Mulai dari (harga
disetujui)* + nominal + periode, ketentuan (600). Tanpa harga yang
disetujui, pilih *Berdasarkan penawaran*.

## Checklist sebelum peluncuran

- [ ] Logo, logo gelap, favicon
- [ ] Email, WhatsApp, media sosial
- [ ] Studio: paragraf + semua anggota tim dengan foto
- [ ] Layanan (4 pilar) dan Alur kerja (5 langkah)
- [ ] Minimal 3 karya, dicentang Unggulan, Urutan 1–3
- [ ] Hero: judul, kalimat, 2 tombol, 1–3 media
- [ ] Logo klien berizin; testimoni berizin (opsional)
- [ ] Minimal 1–3 artikel ditinjau (opsional untuk peluncuran)
- [ ] Paket harga dengan cara harga yang benar
- [ ] Semua versi English diisi dan dibaca ulang
- [ ] Privasi & Ketentuan: review hukum (bukan di panel; hubungi agen)
