// Studio help centre content (Panduan). Plain data so it is easy to keep in
// step with the studio; every statement here describes current behaviour.
// Permission names match the labels editors see in "Peran & izin".

export interface GuideSection {
  id: string
  title: string
  /** Which menu this section explains (shown as a breadcrumb). */
  where: string
  /** Permission label needed to see the menu, if any. */
  needs?: string
  summary: string
  steps: { title: string; items: string[] }[]
  tips?: string[]
}

export const guideSections: GuideSection[] = [
  {
    id: 'mulai',
    title: 'Mulai di sini',
    where: 'Semua pengguna',
    summary: 'PAdi Studio adalah tempat tim mengelola isi website dan akses tim. Menu yang tampil di samping kiri menyesuaikan izin akun Anda, jadi tiap orang bisa melihat menu yang berbeda.',
    steps: [
      {
        title: 'Hari pertama',
        items: [
          'Masuk dengan email dan password awal yang dibagikan admin.',
          'Buka menu profil di kanan atas (nama Anda) → Profil saya → isi Nama tampilan, lalu ganti password awal dengan password Anda sendiri.',
          'Lihat Beranda → bagian "Akses Anda" menjelaskan apa saja yang boleh Anda lakukan.',
          'Simpan password di password manager (misalnya Apple Passwords). Jangan kirim password lewat chat.',
        ],
      },
      {
        title: 'Navigasi',
        items: [
          'Menu samping: pindah halaman. Tekan judul kelompok (misalnya KONTEN WEBSITE) untuk membuka atau menutup isinya. Di HP, tekan ikon ☰ di kiri atas.',
          'Kanan atas: ikon kaca pembesar untuk mencari, ikon bulan/matahari untuk tema gelap/terang, dan menu profil (Profil saya, Ganti password, Panduan, Lihat website, Keluar).',
          'Pencarian (ikon kaca pembesar, atau tekan Ctrl+K / ⌘K, atau tombol /): ketik nama menu, aksi (mis. tambah karya, unggah media), atau nama/nomor calon klien. Pilih dengan ↑ ↓ lalu Enter; Esc untuk menutup. Halaman yang terakhir dibuka muncul paling atas.',
          'Lompat halaman tanpa membuka pencarian (khusus komputer/laptop): di luar kotak isian, tekan G lalu satu huruf, mis. G B Beranda, G C CRM, G K Karya, G M Media, G S Pengaturan situs. Hurufnya tertera di sebelah kanan setiap halaman di pencarian.',
          'Butuh bantuan? Panduan ada di menu profil kanan atas, dan setiap halaman punya tautan "Cara pakai halaman ini" di bawah judulnya.',
          '"Ciutkan menu" di kiri bawah menyisakan ikon saja; tekan lagi untuk melebarkan.',
        ],
      },
    ],
    tips: [
      'Tidak menemukan menu tertentu? Berarti akun Anda belum punya izinnya. Minta ke Super Admin.',
      'Sesi masuk berlaku 2 jam. Setelah itu studio meminta Anda masuk lagi.',
    ],
  },
  {
    id: 'konten',
    title: 'Konten website',
    where: 'Menu Konten website',
    needs: 'Lihat konten (mengubah: Tulis & ubah konten; menerbitkan: Terbitkan & hapus konten)',
    summary: 'Panel konten mengatur isi website: Hero beranda, Karya, Layanan, Studio, Klien, Testimoni, Paket harga, Alur kerja, Artikel, Media, dan Pengaturan situs (logo dan kontak). Setiap perubahan bisa disimpan dulu sebagai draf, lalu diterbitkan saat siap — pengunjung hanya melihat versi yang sudah terbit.',
    steps: [
      {
        title: 'Mengunggah gambar atau video (Media)',
        items: [
          'Konten website → Media → Buat Baru.',
          'Pilih file atau seret file ke kotak upload.',
          'Foto besar otomatis diperkecil di browser sebelum diunggah (sisi terpanjang maksimal 2560 px, format WebP, tetap tajam). Foto asli maksimal 25 MB. Video dan file lain maksimal 4 MB per file.',
          'Untuk logo: centang "Pangkas ruang kosong di tepi" sebelum menyimpan, dan gunakan PNG atau SVG berlatar transparan.',
          'Isi Teks alternatif bahasa Indonesia: deskripsi singkat isi gambar untuk pembaca layar dan mesin pencari (contoh: "Kemasan kopi Senja warna cokelat"). English opsional; bila kosong, halaman English memakai teks Indonesia.',
          'Visibilitas: Publik untuk gambar yang tampil di website; Privat untuk file internal tim.',
          'Tekan Simpan.',
        ],
      },
      {
        title: 'Menambah Karya',
        items: [
          'Konten website → Karya → Buat Baru.',
          'Form Karya dibagi menjadi bagian bernomor. Isi bagian 1–3, lalu Publikasikan; bagian lain opsional.',
          '1 · Karya: isi Judul dan pilih Jenis karya (Video, Foto, atau Desain). Jenis karya menentukan kelompok di halaman Portofolio.',
          '2 · File: untuk karya video cukup unggah videonya, tidak perlu gambar; kartu menampilkan video itu sendiri. Untuk foto/desain, unggah Gambar. Tautan video lengkap (YouTube/Instagram/TikTok/Vimeo) opsional; tanpa tautan, tombol Tonton lengkap memutar video yang diunggah dengan suara. File tambahan opsional untuk galeri di halaman karya.',
          '3 · Keterangan: centang minimal satu Layanan (label kartu dan filter Portofolio), lalu Ringkasan, Tahun, dan Klien bila ada. Nama klien hanya tampil jika izin logonya Disetujui dan sudah terbit.',
          '4 · Cerita proyek (opsional): centang "Tambahkan cerita proyek" untuk menambah Tantangan, Pendekatan, Yang kami kerjakan, dan Hasil (isi hanya yang benar dan disetujui klien; bagian kosong tidak tampil).',
          '5 · Beranda: centang "Tampilkan di beranda" bila ingin tampil di Karya Pilihan (maksimal 6).',
          'Pengaturan lanjutan (opsional): Label di kartu, Alamat halaman (otomatis dari judul bila kosong), Urutan (angka kecil tampil lebih dulu), dan Tampilan di Google.',
          'Simpan Draf untuk menyimpan tanpa menampilkan, atau Publikasikan perubahan untuk menampilkan di website. Semua karya terbit tampil di halaman Portofolio; yang dicentang Tampilkan di beranda juga di beranda.',
        ],
      },
      {
        title: 'Mengisi dua bahasa',
        items: [
          'Ubah "Bahasa yang diedit" di kanan atas ke English. Website PAdi dua bahasa, jadi setiap teks punya versi Indonesia dan English.',
          'Isi ulang kolom yang berlabel "— English" (judul, kategori, ringkasan, teks tombol). Kolom tanpa label bahasa (slug, tahun, gambar) berlaku untuk kedua bahasa.',
          'Terjemahan otomatis: setelah versi Indonesia disimpan dan Bahasa yang diedit = English, tekan "Isi dari versi Indonesia (DeepL)". Hanya kolom English yang kosong yang diisi; periksa hasilnya sebelum menyimpan. Untuk Media, tekan "Terjemahkan dari Indonesia" di bawah teks alternatif.',
          'Bila versi English belum diisi, website menampilkan versi Indonesia.',
          'Simpan atau publikasikan seperti biasa.',
        ],
      },
      {
        title: 'Mengubah Hero beranda',
        items: [
          'Konten website → Hero beranda.',
          'Hero adalah bagian paling atas beranda. Ubah Teks kecil di atas judul, Judul besar, Kalimat penjelas, dan dua tombol (teks tombol + tautan, misalnya /work atau /contact).',
          'Galeri gambar/video (maksimal 3) boleh dikosongkan: beranda otomatis memakai Gambar utama 3 karya Unggulan teratas. Isi hanya bila ingin gambar/video lain; untuk video, isi Gambar sampul agar ada gambar sebelum video diputar.',
          'Publikasikan perubahan. Beranda diperbarui dalam beberapa detik.',
        ],
      },
      {
        title: 'Layanan, Studio, dan Alur kerja',
        items: [
          'Konten website → Layanan / Studio / Alur kerja. Isinya sudah terisi dengan teks yang disetujui di PRD; ubah seperlunya.',
          'Layanan: empat pilar tetap (tidak bisa ditambah atau dihapus). Di tiap pilar, ubah nama, ringkasan, dan daftar layanan (tambah, hapus, atau seret untuk mengubah urutan). Daftar layanan diatur terpisah untuk Indonesia dan English.',
          'Studio (Tentang Kami): ubah label, judul, dan paragraf perkenalan. Di "Orang di balik PAdi" setiap baris adalah satu kartu: tekan "Tambah Orang" untuk menambah, seret baris untuk mengubah urutan, atau hapus lewat menu baris. Per orang isi nama, jabatan (bahasa Inggris), bio singkat (tampil di kartu), foto potret asli (bukan foto stok; ukuran dan latar bebas, sebaiknya latar polos agar website otomatis membingkai dari kepala sampai badan atas), bio lengkap (tampil di pop-up "Baca bio"), serta LinkedIn, email, dan media sosial pribadi bila ingin ditampilkan. Kolom yang kosong tidak tampil.',
          'Alur kerja: lima langkah tetap; ubah judul dan penjelasannya.',
          'Simpan Draf atau Publikasikan seperti biasa. Jika versi English belum diubah, website tetap memakai teks English yang disetujui.',
        ],
      },
      {
        title: 'Klien dan Testimoni',
        items: [
          'Konten website → Klien → Buat Baru. Isi nama, unggah logo (PNG/SVG transparan), dan situs web bila ada. Untuk menghubungkan klien dengan karyanya, pilih Klien di form Karya.',
          'Isi Izin menampilkan logo: Status izin, tanggal, dan catatan (siapa yang mengizinkan dan lewat apa). Catatan ini internal dan tidak pernah tampil di website.',
          'Logo baru bisa dipublikasikan setelah Status izin = Disetujui. Jika izin ditarik, ubah ke Ditolak / ditarik: logo langsung hilang dari website.',
          'Konten website → Testimoni: tulis kutipan persis seperti yang disetujui, nama, dan jabatan & perusahaan. Terjemahan kutipan juga perlu disetujui pemberi kutipan. Beranda menampilkan maksimal 3 testimoni.',
          'Urutan tampil diatur dengan seret dan lepas: di daftar Klien atau Testimoni, tahan ikon titik-titik di kiri baris lalu geser ke posisi yang diinginkan. Yang paling atas tampil lebih dulu; beranda menampilkan 3 testimoni teratas.',
        ],
      },
      {
        title: 'Paket harga',
        items: [
          'Konten website → Paket harga (perlu izin Lihat harga; mengubah dan menerbitkan perlu Ubah harga).',
          'Isi nama paket, ringkasan singkat (selalu terlihat), lalu Cara harga: "Berdasarkan penawaran" atau "Mulai dari" dengan angka Rupiah tanpa titik (mis. 2500000 → Rp 2.500.000) dan periode (per bulan atau sekali bayar). Isi "Mulai dari" hanya untuk harga yang sudah disetujui.',
          'Isi rincian: Termasuk, Tidak termasuk, Tambahan opsional, serta Durasi & ketentuan. Pilih Jenis paket dan Pilar layanan di kanan.',
          'Kartu "Pilihan Kerja Sama" di beranda otomatis memakai paket Retainer dan Proyek yang terbit: daftar namanya dan harga "Mulai dari" yang paling rendah. Jika belum ada harga, kartu menampilkan "Harga berdasarkan penawaran".',
          'Urutan diatur dengan seret dan lepas di daftar paket.',
          'Halaman Harga (/pricing) mengelompokkan paket terbit per Jenis paket (Layanan bulanan, Proyek, Layanan satuan, Solusi khusus). Ringkasan selalu terlihat; Termasuk, Tidak termasuk, Tambahan opsional, dan Durasi & ketentuan ada di "Lihat rincian". Tombol "Pilih paket ini" mengisi pilihan paket di formulir penawaran. Selama belum ada paket terbit, halaman menampilkan daftar layanan yang sudah disetujui dengan "Harga berdasarkan penawaran".',
          'Isi Pilar layanan agar tautan "Lihat harga layanan" di bagian Layanan beranda langsung menuju paket yang tepat, dan layanannya tercentang otomatis di formulir.',
        ],
      },
      {
        title: 'Menulis artikel',
        items: [
          'Konten website → Kategori artikel: buat dulu kategorinya (mis. Pemasaran Digital), nama dalam dua bahasa dan alamat (slug).',
          'Konten website → Artikel → Buat Baru. Dengan Bahasa yang diedit = Indonesia, isi Judul, Ringkasan, Gambar sampul (mendatar 16:10), dan Isi artikel. Di editor: pilih teks lalu gunakan toolbar untuk Subjudul (H2/H3), tebal, miring, daftar, kutipan, tautan, atau sisipkan gambar dari Media.',
          'Di kanan: Alamat halaman (slug), Kategori, Penulis, dan "Unggulan di beranda" bila ingin tampil di Artikel Terbaru.',
          'Baca ulang versi Indonesia, lalu Publikasikan perubahan (menerbitkan = sudah ditinjau). Artikel tidak bisa diterbitkan sebelum judul, ringkasan, isi, sampul, dan kategori terisi.',
          'Versi English: ubah Bahasa yang diedit ke English, tekan "Isi dari versi Indonesia (DeepL)" (judul, ringkasan, isi, dan SEO yang masih kosong), lalu baca dan perbaiki hasilnya. Isi Alamat halaman English, lalu centang "Versi English sudah dibaca ulang". Tanpa centang ini, artikel tidak tampil di versi English website.',
          'Tanggal terbit terisi otomatis saat pertama diterbitkan. Beranda menampilkan 4 artikel Unggulan teratas: seret di daftar Artikel untuk mengatur urutan; yang paling atas jadi artikel utama.',
          'Di website: Artikel (/insights) menampilkan semua artikel terbit yang sudah ditinjau, terbaru di atas, dengan filter kategori (hanya kategori yang punya artikel). Halaman baca menampilkan kategori, judul, ringkasan, penulis, tanggal, sampul, isi, dan 3 artikel terkait. Saat pengunjung mengganti bahasa di halaman artikel, website membuka versi bahasa lain dengan alamatnya sendiri.',
        ],
      },
      {
        title: 'Pengaturan situs (logo, kontak, media sosial)',
        items: [
          'Pengaturan → Pengaturan situs. Mengubah dan menerbitkan butuh izin Pengaturan sistem (bawaan: Super Admin); akun lain hanya bisa melihat.',
          'Logo: unggah SVG atau PNG transparan (bukan JPG berlatar putih). Ukurannya menyesuaikan otomatis; pilih Ukuran logo di header Kecil, Sedang, atau Besar (Besar untuk logo persegi). Jika logo kurang terbaca di tema gelap, unggah juga Logo untuk tema gelap (versi terang).',
          'Ikon tab browser: gambar persegi minimal 512 × 512 px.',
          'Kontak: email resmi dan nomor WhatsApp format internasional (mis. +62 812 3456 7890). Media sosial: pilih platform dan isi alamat profil yang diawali https://.',
          'Publikasikan. Perubahan tampil saat halaman website dibuka atau dimuat ulang berikutnya. Logo tampil di header dan footer, kontak dan media sosial di footer. Kolom yang kosong tidak ditampilkan.',
        ],
      },
      {
        title: 'Draf, terbit, dan riwayat',
        items: [
          'Status di bagian atas formulir menunjukkan apakah konten masih draf atau sudah dipublikasikan.',
          'Tab Versi menampilkan riwayat perubahan; Anda bisa melihat dan memulihkan versi lama.',
          'Editor biasanya hanya bisa Simpan Draf; Admin/Super Admin yang menerbitkan.',
        ],
      },
      {
        title: 'Pratinjau langsung saat mengisi Karya',
        items: [
          'Di form Karya, isi Judul lalu tekan Simpan Draf: panel pratinjau terbuka di samping form.',
          'Panel menampilkan kartu di Beranda (bila Unggulan), kartu di Portofolio, dan halaman karya. Tampilan berubah saat Anda mengetik, sebelum disimpan.',
          'Kotak "Perlu dilengkapi" menyebut isian yang masih kurang (mis. Gambar utama, Layanan); "Saran" berisi hal yang sebaiknya dicek.',
          'Pilih Ponsel, Tablet, atau Desktop di atas panel untuk melihat ukuran layar lain. Tombol mata menutup atau membuka panel.',
          'Pratinjau tidak terlihat oleh pengunjung; karya tampil di situs setelah Publikasikan.',
        ],
      },
      {
        title: 'Melihat draf sebelum terbit (Pratinjau)',
        items: [
          'Simpan draf dulu, lalu tekan tombol Pratinjau di bagian atas formulir. Halaman website terbuka di tab baru dengan isi draf terbaru.',
          'Selama pratinjau, bar hitam "Mode pratinjau" tampil di atas halaman. Pengunjung tidak melihat draf ini.',
          'Tekan "Keluar pratinjau" untuk kembali ke versi yang sudah terbit. Pratinjau juga berakhir otomatis saat Anda keluar dari studio.',
          'Draf artikel (Indonesia maupun English yang belum dicentang) tetap bisa dipratinjau, supaya bisa dibaca ulang langsung di halamannya.',
          'Tombol Pratinjau tidak tampil di versi English jika alamat halaman (slug) English belum diisi.',
        ],
      },
    ],
    tips: [
      'Gambar tidak tampil di website? Pastikan Visibilitas media = Publik dan Karya sudah dipublikasikan (bukan draf).',
      'Karya tidak muncul di beranda? Centang "Tampilkan di beranda" di bagian 5 · Beranda; beranda menampilkan maksimal 6 karya sesuai Urutan.',
      'Tombol Publikasikan ditolak? Akun Anda belum punya izin Terbitkan & hapus konten — simpan sebagai draf dan minta admin menerbitkan.',
      'Panel konten memakai menu samping yang sama dengan studio. Ringkasan konten menampilkan jumlah karya terbit dan draf, status Hero, dan jumlah media.',
    ],
  },
  {
    id: 'akun',
    title: 'Akun',
    where: 'Menu Akun',
    needs: 'Kelola akun',
    summary: 'Daftar semua akun tim. Pilih Kelola untuk mengatur satu akun: peran, pengecualian izin, atur ulang password, dan status aktif/nonaktif.',
    steps: [
      {
        title: 'Menambah anggota tim',
        items: [
          'Akun → + Buat akun baru.',
          'Isi Email dan Nama, lalu tekan Buat password acak (atau ketik sendiri; ikuti indikator Lemah/Sedang/Kuat).',
          'Salin password awal ke password manager sebelum menekan Buat akun.',
          'Pilih peran (default Viewer, akses paling terbatas). Peran yang tidak bisa Anda berikan tampil nonaktif.',
          'Bagikan password awal lewat jalur aman; minta anggota menggantinya di Profil saya.',
        ],
      },
      {
        title: 'Mengubah peran atau status',
        items: [
          'Akun → Kelola pada baris akun.',
          'Peran: centang/hapus centang, lalu Simpan peran (aktif setelah ada perubahan).',
          'Status akun: Nonaktifkan akun bila anggota keluar tim — ia langsung keluar dan tidak bisa masuk, datanya tetap tersimpan. Aktifkan kembali kapan saja.',
        ],
      },
      {
        title: 'Lupa password atau akun terkunci',
        items: [
          'Akun → Kelola → Atur ulang password → Buat password acak → Simpan password baru.',
          'Akun tersebut keluar dari semua perangkat dan kuncinya dibuka.',
        ],
      },
    ],
    tips: [
      '"Dilindungi" = akun pemilik; tidak bisa diubah dari studio.',
      '"Akses lebih tinggi" = akun dengan izin yang tidak Anda miliki; hanya bisa dilihat.',
      'Akun Anda sendiri diubah oleh Super Admin lain (mencegah terkunci sendiri). Password Anda diganti di Profil saya.',
      'Pengecualian izin jarang diperlukan; utamakan mengatur peran.',
    ],
  },
  {
    id: 'peran',
    title: 'Peran & izin',
    where: 'Menu Peran & izin',
    needs: 'Kelola peran & izin',
    summary: 'Peran adalah kumpulan izin (mirip "grup akses" di aplikasi akuntansi). Atur isi peran sekali; semua akun dengan peran itu langsung ikut berubah.',
    steps: [
      {
        title: 'Membuat peran',
        items: [
          'Peran & izin → + Buat peran baru.',
          'Isi Nama peran (mis. Penulis) dan centang izin yang dibutuhkan.',
          'Tekan Buat peran. Peran baru bisa dipilih di menu Akun.',
        ],
      },
      {
        title: 'Mengubah izin peran',
        items: [
          'Buka peran (hanya satu yang terbuka sekaligus).',
          'Centang/hapus centang izin → Simpan izin.',
          'Bila Anda pindah ke peran lain sebelum menyimpan, studio menanyakan: Kembali, Simpan perubahan, atau Buang perubahan.',
        ],
      },
    ],
    tips: [
      'Super Admin dilindungi: selalu punya semua izin.',
      '"Hanya lihat" = peran berisi izin yang tidak Anda miliki, atau peran yang Anda pegang sendiri.',
      'Peran yang masih dipakai akun tidak bisa dihapus; lepaskan dulu dari akun terkait.',
    ],
  },
  {
    id: 'crm',
    title: 'CRM · Calon klien',
    where: 'Menu CRM · Calon klien',
    needs: 'Lihat leads (melihat); Kelola leads (mengubah tahap, penanggung jawab, prioritas, dan menulis catatan); Salin & hapus data leads (permintaan data pribadi)',
    summary: 'Semua pesan dari formulir Hubungi Kami dan permintaan penawaran dari halaman Harga (tertulis "Penawaran" beserta paket yang dipilih), dari pesan masuk sampai deal. Isinya data pribadi calon klien: jangan dibagikan di luar tim.',
    steps: [
      {
        title: 'Menemukan calon klien',
        items: [
          'Tab di atas daftar menyaring per tahap: Baru, Sudah dihubungi, Dalam diskusi, Penawaran dikirim, Deal, Tidak lanjut. Angkanya menunjukkan jumlah di tiap tahap.',
          'Kotak Cari menemukan nama, nama usaha, email, atau nomor WhatsApp. Tekan × di kotak (atau Hapus pencarian) untuk kembali menampilkan semua.',
          'Klik nama untuk membuka detailnya di panel samping, tanpa meninggalkan daftar. Tutup dengan tombol ×, tombol Esc, atau klik di luar panel.',
          'Daftar / Papan (kanan atas): Papan menampilkan enam kolom tahap berdampingan, satu kartu per calon klien. Klik kartu untuk membuka detailnya.',
          'Filter Sumber (Hubungi Kami atau Halaman Harga), Penanggung jawab (Saya, Belum ada, atau anggota tim), dan Prioritas, lalu tekan Terapkan. Hapus filter mengembalikan semuanya.',
        ],
      },
      {
        title: 'Menindaklanjuti',
        items: [
          'Di panel detail, tekan Chat WhatsApp untuk langsung membuka percakapan.',
          'Pilih tahap baru, tekan Simpan tahap, lalu pastikan perubahannya di jendela konfirmasi (mis. Baru → Sudah dihubungi). Tidak ada yang berubah sebelum Anda menekan Ya, ubah tahap.',
          'Salah pilih? Setelah disimpan muncul tombol Batalkan untuk kembali ke tahap sebelumnya. Tahap juga bisa dipindah mundur kapan saja.',
          'Tulis Catatan setelah menelepon atau rapat (mis. kebutuhan, budget, jadwal). Catatan tidak bisa diubah, jadi riwayatnya tetap utuh.',
          'Penanggung jawab & prioritas: pilih anggota tim yang menangani calon klien ini dan prioritasnya (Tinggi, Normal, Rendah), lalu Simpan. Hanya akun aktif dengan izin Lihat leads yang bisa dipilih. Prioritas Tinggi ditandai merah di daftar dan papan.',
          'Riwayat mencatat setiap perubahan tahap, penanggung jawab, dan prioritas: siapa dan kapan.',
        ],
      },
      {
        title: 'Permintaan data pribadi (salinan atau penghapusan)',
        items: [
          'Hanya untuk akun dengan izin Salin & hapus data leads (bawaan: Super Admin). Bagian "Permintaan data pribadi" ada di bawah detail calon klien.',
          'Pastikan dulu permintaan datang dari orang yang bersangkutan (mis. dari email atau nomor WhatsApp yang sama dengan datanya).',
          'Salin data (file JSON): mengunduh semua yang kami simpan tentang orang itu, termasuk catatan dan riwayat, untuk dikirim kepadanya.',
          'Hapus permanen: ketik namanya persis seperti tertulis, lalu tekan Hapus permanen. Pesan, catatan, dan riwayatnya ikut terhapus dan tidak bisa dikembalikan.',
          'Keduanya tercatat di Audit log (filter Data calon klien) dengan nomor calon klien dan waktu, tanpa nama atau kontaknya.',
        ],
      },
      {
        title: 'Yang perlu diketahui',
        items: [
          'Belum ada notifikasi email: periksa CRM secara rutin. Jumlah pesan baru juga tampil di Beranda.',
          'Formulir menolak spam dan membatasi 5 kiriman per 10 menit dari satu jaringan.',
          'Jika dua orang mengubah tahap bersamaan, perubahan kedua ditolak dengan pesan agar tidak saling menimpa.',
        ],
      },
    ],
  },
  {
    id: 'audit',
    title: 'Audit log',
    where: 'Menu Audit log',
    needs: 'Lihat audit log',
    summary: 'Catatan permanen siapa mengubah apa dan kapan untuk akun, peran, izin, dan password. Catatan tidak bisa diubah atau dihapus; password tidak pernah dicatat.',
    steps: [
      {
        title: 'Membaca catatan',
        items: [
          'Kolom Waktu (WIB), Kejadian, Untuk (akun/peran yang diubah), Rincian (apa yang berubah), dan Oleh (siapa yang mengubah).',
          'Pilih filter Tampilkan (Akun, Peran & izin, Password) lalu Terapkan untuk mempersempit.',
        ],
      },
    ],
  },
  {
    id: 'profil',
    title: 'Profil saya',
    where: 'Menu profil kanan atas → Profil saya',
    summary: 'Data diri dan password akun Anda sendiri.',
    steps: [
      {
        title: 'Mengganti password',
        items: [
          'Profil saya → Ganti password.',
          'Isi password saat ini, lalu password baru dua kali (minimal 6 karakter, tanpa spasi, tidak sama dengan email).',
          'Perhatikan indikator kekuatan; gunakan campuran huruf besar, angka, dan simbol agar Kuat.',
          'Setelah diganti, perangkat lain otomatis keluar.',
        ],
      },
    ],
  },
]

export const guideFaq: { q: string; a: string }[] = [
  { q: 'Saya lupa password.', a: 'Minta admin dengan izin Kelola akun untuk Atur ulang password Anda. Pemilik studio memakai workflow GitHub "Account owner".' },
  { q: 'Akun saya terkunci.', a: 'Setelah 5 kali salah password, akun terkunci 15 menit. Tunggu, atau minta admin mengatur ulang password (kunci langsung terbuka).' },
  { q: 'Kenapa tombol Simpan berwarna abu-abu?', a: 'Belum ada perubahan. Tombol aktif setelah Anda mengubah isian.' },
  { q: 'Muncul "Perubahan belum disimpan".', a: 'Anda akan meninggalkan perubahan yang belum disimpan. Pilih Simpan perubahan, Buang perubahan, atau Kembali.' },
  { q: 'Perubahan konten belum tampil di website.', a: 'Pastikan sudah Publikasikan perubahan (bukan Simpan Draf) dan media berstatus Publik. Muat ulang halaman website setelah beberapa detik.' },
]

export const guideGlossary: { term: string; meaning: string }[] = [
  { term: 'Peran', meaning: 'Kumpulan izin, misalnya Admin, Editor, Viewer.' },
  { term: 'Izin', meaning: 'Hak melakukan satu hal, misalnya Lihat konten atau Kelola akun.' },
  { term: 'Pengecualian izin', meaning: 'Izin tambahan/larangan khusus untuk satu akun di luar perannya.' },
  { term: 'Draf', meaning: 'Versi tersimpan yang belum tampil di website.' },
  { term: 'Publikasikan', meaning: 'Menampilkan versi terbaru di website.' },
  { term: 'Bahasa yang diedit', meaning: 'Versi bahasa isi yang sedang Anda ubah (Indonesia atau English). Pilihan ini ada di kanan atas panel konten.' },
  { term: 'Slug', meaning: 'Bagian alamat halaman, huruf kecil dengan tanda hubung (mis. identitas-kopi-senja).' },
  { term: 'Teks alternatif', meaning: 'Deskripsi gambar untuk pembaca layar dan mesin pencari.' },
  { term: 'Audit log', meaning: 'Catatan permanen perubahan akses dan password.' },
]
