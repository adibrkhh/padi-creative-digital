import type { Locale } from './locales'

// P04 legal pages: DRAFT structure for review (PRD 17). They describe only
// what this website actually does today; open decisions are marked PENDING.
// Final wording needs legal review before Production; no compliance
// guarantees are claimed (AGENTS rule 4).
export interface LegalSection {
  heading: string
  paragraphs: string[]
}

export interface LegalDocument {
  title: string
  draftNotice: string
  updated: string
  sections: LegalSection[]
}

export const legalCopy: Record<Locale, { privacy: LegalDocument; terms: LegalDocument }> = {
  id: {
    privacy: {
      title: 'Kebijakan Privasi',
      draftNotice: 'DRAF — menunggu tinjauan hukum. Isi dapat berubah sebelum website resmi diluncurkan.',
      updated: 'Draf 26 November 2026',
      sections: [
        { heading: 'Siapa kami', paragraphs: ['PAdi Creative Digital adalah studio kreatif digital. Kebijakan ini menjelaskan data apa yang kami simpan saat Anda menghubungi kami lewat website ini, dan bagaimana kami memakainya.'] },
        { heading: 'Data yang kami kumpulkan', paragraphs: ['Saat Anda mengirim formulir kontak: nama, nama usaha (opsional), nomor WhatsApp, email (opsional), layanan yang Anda minati, isi pesan, bahasa halaman, waktu pengiriman, dan persetujuan Anda.', 'Untuk mencegah spam, kami menyimpan kode acak (hash) dari alamat jaringan Anda selama paling lama satu hari. Kode ini tidak dipakai untuk mengenali Anda.'] },
        { heading: 'Untuk apa data dipakai', paragraphs: ['Hanya untuk membalas permintaan Anda, membahas kebutuhan dan penawaran layanan, serta mencatat riwayat komunikasi dengan Anda. Kami tidak menjual data Anda dan tidak memakainya untuk iklan.'] },
        { heading: 'Siapa yang dapat melihatnya', paragraphs: ['Hanya anggota tim PAdi yang diberi izin "Lihat leads" di sistem kami. Data disimpan di layanan basis data dan hosting pihak ketiga yang kami gunakan untuk menjalankan website.'] },
        { heading: 'Berapa lama disimpan', paragraphs: ['Lama penyimpanan data calon klien: PENDING (menunggu keputusan).'] },
        { heading: 'Cookie dan penyimpanan di browser', paragraphs: ['Website ini menyimpan pilihan tema (terang/gelap/otomatis) di browser Anda. Kami belum memakai alat analitik atau pelacak pihak ketiga.', 'Beberapa halaman karya memiliki video dari YouTube atau Vimeo. Video baru dimuat setelah Anda menekan tombol putar; sejak saat itu YouTube (mode privasi tingkat lanjut) atau Vimeo dapat menyimpan cookie sesuai kebijakan mereka. Tautan media sosial membuka situs aslinya di tab baru.'] },
        { heading: 'Hak Anda', paragraphs: ['Anda dapat meminta salinan, perbaikan, atau penghapusan data Anda. Alamat untuk permintaan ini: PENDING (email resmi menunggu persetujuan).'] },
      ],
    },
    terms: {
      title: 'Syarat & Ketentuan',
      draftNotice: 'DRAF — menunggu tinjauan hukum. Isi dapat berubah sebelum website resmi diluncurkan.',
      updated: 'Draf 26 November 2026',
      sections: [
        { heading: 'Penggunaan website', paragraphs: ['Website ini berisi informasi tentang PAdi Creative Digital dan layanannya. Dengan memakainya, Anda setuju menggunakannya secara wajar dan tidak mengganggu kerjanya.'] },
        { heading: 'Informasi dan harga', paragraphs: ['Informasi dan harga di website ini bersifat umum. Ruang lingkup, harga, dan jadwal pekerjaan berlaku setelah disepakati tertulis dalam penawaran atau perjanjian kerja.'] },
        { heading: 'Hak kekayaan intelektual', paragraphs: ['Teks, desain, dan karya yang ditampilkan adalah milik PAdi Creative Digital atau pemilik masing-masing, dan tidak boleh digunakan tanpa izin.'] },
        { heading: 'Tautan ke pihak lain', paragraphs: ['Tautan ke layanan pihak lain (misalnya WhatsApp) tunduk pada ketentuan layanan tersebut.'] },
        { heading: 'Perubahan', paragraphs: ['Ketentuan ini dapat diperbarui. Versi terbaru selalu tersedia di halaman ini.'] },
        { heading: 'Hukum yang berlaku dan kontak', paragraphs: ['Hukum yang berlaku dan alamat kontak: PENDING (menunggu tinjauan hukum).'] },
      ],
    },
  },
  en: {
    privacy: {
      title: 'Privacy Policy',
      draftNotice: 'DRAFT — awaiting legal review. Content may change before the website officially launches.',
      updated: 'Draft 26 November 2026',
      sections: [
        { heading: 'Who we are', paragraphs: ['PAdi Creative Digital is a creative digital studio. This policy explains what information we keep when you contact us through this website, and how we use it.'] },
        { heading: 'What we collect', paragraphs: ['When you send the contact form: your name, business name (optional), WhatsApp number, email (optional), services of interest, your message, the page language, the time sent and your consent.', 'To prevent spam we keep a random code (hash) of your network address for at most one day. It is not used to identify you.'] },
        { heading: 'How we use it', paragraphs: ['Only to reply to your request, discuss your needs and our offer, and keep a record of our conversation. We do not sell your information or use it for advertising.'] },
        { heading: 'Who can see it', paragraphs: ['Only PAdi team members given the "View leads" permission in our system. The information is stored with the third-party database and hosting services we use to run the website.'] },
        { heading: 'How long we keep it', paragraphs: ['Retention period for enquiries: PENDING (awaiting decision).'] },
        { heading: 'Cookies and browser storage', paragraphs: ['This website stores your theme choice (light/dark/auto) in your browser. We do not use third-party analytics or trackers yet.', 'Some project pages include a video from YouTube or Vimeo. The video loads only after you press play; from then on YouTube (privacy-enhanced mode) or Vimeo may set cookies under their own policies. Social media links open the original site in a new tab.'] },
        { heading: 'Your rights', paragraphs: ['You may ask for a copy, correction or deletion of your information. Address for these requests: PENDING (official email awaiting approval).'] },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      draftNotice: 'DRAFT — awaiting legal review. Content may change before the website officially launches.',
      updated: 'Draft 26 November 2026',
      sections: [
        { heading: 'Using this website', paragraphs: ['This website provides information about PAdi Creative Digital and its services. By using it you agree to use it reasonably and not to disrupt it.'] },
        { heading: 'Information and prices', paragraphs: ['Information and prices on this website are general. Scope, price and schedule apply once agreed in writing in a quotation or agreement.'] },
        { heading: 'Intellectual property', paragraphs: ['Text, design and work shown belong to PAdi Creative Digital or their respective owners and may not be used without permission.'] },
        { heading: 'Links to others', paragraphs: ['Links to other services (for example WhatsApp) are subject to those services’ own terms.'] },
        { heading: 'Changes', paragraphs: ['These terms may be updated. The latest version is always on this page.'] },
        { heading: 'Governing law and contact', paragraphs: ['Governing law and contact address: PENDING (awaiting legal review).'] },
      ],
    },
  },
}
