// Halaman pendaratan SEO untuk julexbz.com. Isi jujur dan bisa diperiksa: harga dan fitur diambil dari konstanta yang sama
// dengan halaman paket. Tidak ada klaim peringkat, statistik, atau janji hasil.
import { PRO, rupiah } from './plans.ts';

export type Landing = {
  slug: string;
  title: string; // <title>, maks sekitar 60 karakter
  description: string; // meta description, maks sekitar 155 karakter
  h1: string;
  intro: string;
  sections: { h: string; p?: string; li?: string[] }[];
  faq: { q: string; a: string }[];
};

const price = `${rupiah(PRO.amount)} per tahun`;

const commonFaq = {
  biaya: { q: 'Berapa biayanya?', a: `Paket Situs + Kartu Digital ${price} (harga normal ${rupiah(PRO.listAmount)}), sudah termasuk situs, kartu 3D, ekspor CV PDF, dan dashboard edit. Harga bisa berubah, cek halaman paket untuk angka terbaru.` },
  coding: { q: 'Apakah harus bisa coding?', a: 'Tidak. Kamu mengisi nama, foto, tentang, keahlian, proyek, dan kontak lewat dashboard, lalu memilih template dan warna. Situs terbit otomatis setelah pembayaran berhasil.' },
  google: { q: 'Apakah pasti muncul di Google?', a: 'Tidak ada yang bisa menjamin peringkat. Situsmu disiapkan agar mudah ditemukan: judul memuat nama lengkapmu, ada deskripsi, data terstruktur, dan peta situs. Google tetap butuh beberapa hari sampai minggu untuk mengindeks situs baru.' },
  bayar: { q: 'Bayarnya lewat apa?', a: 'GoPay, QRIS, atau transfer bank (BNI, BRI, Mandiri, Permata, CIMB, BSI).' },
};

export const LANDINGS: Landing[] = [
  {
    slug: 'personal-website',
    title: 'Buat Personal Website Sendiri Tanpa Coding | julexbz',
    description: `Punya personal website di nama.julexbz.com tanpa coding. Ada kartu 3D, CV PDF, dan 29 template. ${price}. Mulai dari daftar akun.`,
    h1: 'Personal website untuk kamu, tanpa perlu coding',
    intro: 'Personal website adalah halaman yang berisi dirimu: siapa kamu, apa keahlianmu, proyek yang pernah kamu buat, dan cara menghubungimu. Satu alamat yang bisa kamu taruh di bio, kartu nama, atau lamaran kerja.',
    sections: [
      { h: 'Kenapa perlu personal website', p: 'Profil di media sosial berubah tampilan dan aturan kapan saja. Personal website adalah tempatmu sendiri: kamu yang menentukan isi, urutan, dan tampilannya. Orang yang mencari namamu punya satu halaman rapi untuk dibuka.' },
      { h: 'Yang kamu dapat di julexbz.com', li: [
        'Situs di alamat namamu, misalnya namamu.julexbz.com, terbit otomatis setelah pembayaran berhasil',
        'Kartu nama 3D depan dan belakang yang bisa dibagikan lewat satu tautan',
        '29 template dan 6 warna, dari klasik sampai gamer dan khusus profesi',
        'Ekspor CV ke PDF dari data terbaru',
        'Dashboard untuk edit kapan saja, tanpa coding',
        'Tombol simpan kontak untuk pengunjung',
      ] },
      { h: 'Cara membuatnya', li: ['Daftar akun', 'Isi profil dan pilih template', 'Bayar lewat GoPay, QRIS, atau transfer bank', 'Situs terbit, bagikan tautannya'] },
      { h: 'Siapa yang cocok', p: 'Mahasiswa, pelamar kerja, freelancer, guru, desainer, developer, fotografer, dan siapa pun yang ingin punya halaman profil sendiri yang mudah ditemukan lewat namanya.' },
    ],
    faq: [
      { q: 'Apa itu personal website?', a: 'Situs berisi profil dirimu sendiri: perkenalan, keahlian, proyek, pengalaman, dan kontak. Berbeda dengan profil media sosial, kamu mengatur sendiri isinya.' },
      commonFaq.coding, commonFaq.biaya, commonFaq.google, commonFaq.bayar,
    ],
  },
  {
    slug: 'website-portofolio',
    title: 'Website Portofolio Online untuk Freelancer dan Pelamar | julexbz',
    description: 'Tampilkan proyek, keahlian, dan pengalamanmu di website portofolio sendiri. Template khusus developer, desainer, fotografer, dan lainnya.',
    h1: 'Website portofolio yang rapi untuk menampilkan karyamu',
    intro: 'Portofolio yang baik menjawab dua pertanyaan: apa yang bisa kamu kerjakan, dan buktinya apa. Di julexbz.com kamu menyusun proyek, keahlian, dan pengalaman di satu halaman yang bisa dibuka dari ponsel mana pun.',
    sections: [
      { h: 'Isi yang bisa kamu tampilkan', li: ['Proyek dengan deskripsi, tahun, tag, dan tautan', 'Keahlian dan profesi', 'Pengalaman kerja dan pendidikan', 'Tautan sosial dan kontak', 'CV yang bisa diunduh sebagai PDF'] },
      { h: 'Template untuk berbagai profesi', p: 'Ada template umum dan template khusus: developer, desainer, fotografer, kesehatan, pengajar, hukum, kuliner, dan musisi. Kamu bisa mengganti template kapan saja tanpa kehilangan isi.' },
      { h: 'Tips menulis portofolio', li: ['Mulai dari proyek yang paling relevan dengan pekerjaan yang kamu cari', 'Tulis masalahnya, perananmu, dan hasilnya', 'Jujur soal status: tandai proyek yang masih rencana', 'Pakai angka hanya kalau kamu punya datanya'] },
    ],
    faq: [
      { q: 'Apakah bisa untuk melamar kerja?', a: 'Bisa dipakai sebagai tautan portofolio dan CV PDF di lamaranmu. Situs tidak menjamin kamu diterima, tapi memudahkan perekrut melihat karyamu.' },
      commonFaq.coding, commonFaq.biaya, commonFaq.google,
    ],
  },
  {
    slug: 'cv-online',
    title: 'CV Online dan Unduh PDF dari Situs Pribadi | julexbz',
    description: 'Simpan CV di situs pribadimu dan unduh sebagai PDF kapan saja dari data terbaru. Dua gaya: ringkas dan modern. Mulai dari daftar akun.',
    h1: 'CV online yang selalu terbaru, bisa diunduh sebagai PDF',
    intro: 'Satu data profil, dua hasil: halaman situs yang bisa dibuka siapa saja dan CV PDF untuk dilampirkan di lamaran. Saat kamu memperbarui profil, CV ikut berubah.',
    sections: [
      { h: 'Dua gaya CV', li: ['Ringkas: satu kolom, cocok untuk lamaran yang dibaca mesin atau dicetak', 'Modern: dua kolom dengan sidebar kontak dan keahlian'] },
      { h: 'Bagian CV', p: 'Ringkasan, pengalaman, pendidikan, proyek, dan keahlian, ditambah kontak dan foto (foto bisa dimatikan).' },
      { h: 'Catatan jujur', p: 'CV dibuat sederhana dan hasil unduhan berupa teks yang bisa dibaca, bukan gambar. Namun tidak ada format yang menjamin lolos seleksi otomatis perusahaan tertentu, dan isi yang jelas dan relevan tetap yang paling menentukan.' },
    ],
    faq: [
      { q: 'Apakah CV-nya bisa diedit?', a: 'Ya, lewat dashboard. Ubah profilmu, lalu unduh ulang PDF-nya.' },
      commonFaq.coding, commonFaq.biaya, commonFaq.bayar,
    ],
  },
  {
    slug: 'kartu-nama-digital',
    title: 'Kartu Nama Digital 3D dengan Tautan Sendiri | julexbz',
    description: 'Kartu nama digital 3D depan dan belakang yang bisa dibagikan lewat satu tautan, lengkap dengan tombol simpan kontak untuk penerima.',
    h1: 'Kartu nama digital 3D yang bisa kamu bagikan lewat tautan',
    intro: 'Kartu nama cetak mudah hilang dan tidak bisa diperbarui. Kartu digital bisa dikirim lewat chat, ditaruh di bio, atau dibuka dari kode QR, dan isinya selalu yang terbaru.',
    sections: [
      { h: 'Fitur kartu', li: ['Tampilan 3D depan dan belakang yang bisa ditarik dan dibalik', 'Nama, profesi, organisasi, dan kota', 'Tombol simpan kontak ke ponsel penerima', 'Satu tautan yang sama dengan situs pribadimu'] },
      { h: 'Kapan dipakai', p: 'Saat bertemu klien, di acara komunitas, di tanda tangan email, atau di bio media sosial. Penerima langsung bisa membuka profil lengkapmu.' },
    ],
    faq: [
      { q: 'Apakah penerima perlu aplikasi khusus?', a: 'Tidak. Kartu dibuka lewat browser di ponsel atau komputer.' },
      commonFaq.coding, commonFaq.biaya, commonFaq.bayar,
    ],
  },
];

export function landingBySlug(slug: string): Landing | undefined {
  return LANDINGS.find((l) => l.slug === slug);
}

// Data terstruktur halaman pendaratan: WebPage + FAQPage, dan Product + Offer untuk halaman utama (harga asli dari konstanta paket).
export function landingJsonLd(l: Landing, root: string): string {
  const base = root.replace(/\/$/, '');
  const url = `${base}/${l.slug}`;
  const graph: Record<string, unknown>[] = [
    { '@type': 'WebPage', '@id': url, url, name: l.title, description: l.description, inLanguage: 'id', isPartOf: { '@type': 'WebSite', name: 'julexbz', url: base + '/' } },
    { '@type': 'FAQPage', mainEntity: l.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ];
  if (l.slug === 'personal-website') {
    graph.push({
      '@type': 'Product',
      name: 'Situs Pribadi + Kartu Digital julexbz',
      description: l.description,
      offers: { '@type': 'Offer', url: base + '/mulai', priceCurrency: 'IDR', price: String(PRO.amount), availability: 'https://schema.org/InStock' },
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}
