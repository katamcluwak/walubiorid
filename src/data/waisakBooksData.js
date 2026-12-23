// waisakBooksData.js - Data Resmi Publikasi Buku Acara Waisak Nasional WALUBI

// Helper untuk mengurai angka tahun (Masehi) dari objek buku
export function parseWaisakBookYear(book) {
  if (!book) return 0;
  
  const yearStr = String(book.year || '').trim();
  const textCombined = `${yearStr} ${book.edition || ''} ${book.title || ''}`;

  // 1. Prioritaskan tahun Buddhis (BE) yang merupakan patokan resmi & pasti penanggalan Waisak (25xx BE)
  // Contoh: 2570 BE -> 2026, 2568 BE -> 2024, 2556 BE -> 2012
  const beMatch = textCombined.match(/\b(25\d{2})\b/);
  if (beMatch) {
    const beVal = parseInt(beMatch[1], 10);
    if (beVal >= 2500 && beVal <= 2650) {
      return beVal - 544;
    }
  }

  // 2. Jika tidak ada BE, periksa field year Masehi 4 digit
  const yearMatch = yearStr.match(/\b(19\d{2}|20\d{2})\b/);
  if (yearMatch) return parseInt(yearMatch[1], 10);

  // 3. Periksa 4 digit tahun pada title atau month
  const fallbackMatch = `${book.title || ''} ${book.month || ''}`.match(/\b(19\d{2}|20\d{2})\b/);
  if (fallbackMatch) return parseInt(fallbackMatch[1], 10);

  // 4. Jika non-angka (misal "Khusus"), berikan nilai 0 (diletakkan di akhir urutan tahun)
  return 0;
}

// Helper untuk mengurutkan buku waisak
export function sortWaisakBooksByYear(books, order = 'year-desc') {
  if (!Array.isArray(books)) return [];
  const list = [...books];

  list.sort((a, b) => {
    const yearA = parseWaisakBookYear(a);
    const yearB = parseWaisakBookYear(b);

    if (order === 'year-desc') {
      // Tahun terbaru pertama (misal 2026 -> 2025 -> 2024 -> 2023 -> 2022 -> 2021 -> 2012 -> Khusus)
      if (yearA !== yearB) return yearB - yearA;

      // Jika tahun sama, bandingkan edisi BE jika ada
      const beA = String(a.edition || a.title || '').match(/\b(25\d{2})\b/);
      const beB = String(b.edition || b.title || '').match(/\b(25\d{2})\b/);
      if (beA && beB && beA[1] !== beB[1]) {
        return parseInt(beB[1], 10) - parseInt(beA[1], 10);
      }

      // Fallback bandingkan judul
      return (a.title || '').localeCompare(b.title || '');
    } else if (order === 'year-asc') {
      // Tahun terlama pertama, Khusus/0 di akhir
      if (yearA === 0 && yearB !== 0) return 1;
      if (yearB === 0 && yearA !== 0) return -1;
      if (yearA !== yearB) return yearA - yearB;
      return (a.title || '').localeCompare(b.title || '');
    } else if (order === 'title-asc') {
      return (a.title || '').localeCompare(b.title || '');
    }
    return 0;
  });

  return list;
}

export const WAISAK_BOOKS_DATA = [
  {
    id: "waisak-2026-2570be",
    title: "Buku Acara & Panduan Tri Suci Waisak Nasional 2570 BE / 2026",
    month: "Mei 2026",
    year: "2026",
    edition: "Waisak 2570 BE • Candi Agung Borobudur",
    cover: "",
    localCover: "",
    buttonText: "Buku Acara 2570 BE (2026)",
    pdfUrl: "https://drive.google.com/file/d/1d-_nba6c-CxzYx50aG2rhIboTv1Fhf5f/view?usp=sharing",
    platform: "Google Drive",
    pages: 111,
    badge: "",
    location: "Candi Mendut & Candi Agung Borobudur, Magelang",
    theme: "Untuk Hidup Bahagia Sebagai Makhluk dan Manusia, Marilah Kita Meningkatkan Kesadaran yang Diajarkan oleh Sang Buddha",
    description: "Buku panduan resmi seluruh rangkaian Tri Suci Waisak Nasional 2570 BE: Karya Bakti Taman Makam Pahlawan, Bakti Sosial Pengobatan Gratis Zona II, Pengambilan Api Abadi Mrapen, Pengambilan Air Berkah Umbul Jumprit, Pawai Prosesi Candi Mendut ke Borobudur, Meditasi Detik-Detik Waisak, Pradaksina, Dharmasanti, serta Pelepasan Lampion Perdamaian Dunia."
  },
  {
    id: "waisak-2025-2569be",
    title: "Buku Acara & Panduan Tri Suci Waisak Nasional 2569 BE / 2025",
    month: "Mei 2025",
    year: "2025",
    edition: "Waisak 2569 BE • Candi Agung Borobudur",
    cover: "",
    localCover: "",
    buttonText: "Buku Acara 2569 BE (2025)",
    pdfUrl: "https://drive.google.com/file/d/1ukWJMEC90taM8n9Y50fKzw7TTna6eUNE/view?usp=sharing",
    platform: "Google Drive",
    pages: 64,
    badge: "",
    location: "Candi Mendut & Candi Agung Borobudur, Magelang",
    theme: "Tingkatkan Kesadaran Kebijaksanaan dan Cinta Kasih demi Kerukunan Bangsa",
    description: "Buku panduan perayaan Tri Suci Waisak Nasional 2569 BE, tata cara pradaksina melingkari stupa Candi Borobudur, panduan tata busana putih umat, jalur lalu lintas dan kantong parkir, serta doa kebangsaan lintas majelis WALUBI."
  },
  {
    id: "waisak-2024-2568be",
    title: "Buku Acara & Panduan Tri Suci Waisak Nasional 2568 BE / 2024",
    month: "Mei 2024",
    year: "2024",
    edition: "Waisak 2568 BE • Candi Agung Borobudur",
    cover: "https://walubi.or.id/wp-content/uploads/2024/05/COVER-BUKU-PANDUAN-WAISAK-2024.jpg",
    localCover: "",
    buttonText: "Buku Acara 2568 BE (2024)",
    pdfUrl: "/uploads/pdf/1794070167119_rundown_baksos_waisak_2024.pdf",
    platform: "Google Drive",
    pages: 60,
    badge: "",
    location: "Candi Mendut, Candi Pawon & Candi Borobudur",
    theme: "Untuk Hidup Bahagia Sebagai Makhluk dan Manusia, Marilah Kita Meningkatkan Kesadaran yang Diajarkan oleh Sang Buddha",
    description: "Dokumentasi dan buku panduan resmi Waisak Nasional 2568 BE di pelataran Candi Borobudur. Berisi susunan lengkap doa majelis Theravada, Mahayana, Tantrayana, Kasogatan, Matresia, dan NSI, serta rundown bakti sosial pengobatan massal 10.000 pasien."
  },
  {
    id: "waisak-2023-2567be",
    title: "Buku Acara & Panduan Tri Suci Waisak Nasional 2567 BE / 2023",
    month: "Juni 2023",
    year: "2023",
    edition: "Waisak 2567 BE • Candi Borobudur",
    cover: "",
    localCover: "",
    buttonText: "Buku Acara 2567 BE (2023)",
    pdfUrl: "https://walubi.or.id/wp-content/uploads/2023/05/BUKU-PANDUAN-WAISAK-2567-BE-TAHUN-2023.pdf",
    platform: "Direct PDF",
    pages: 184,
    badge: "",
    location: "Candi Agung Borobudur",
    theme: "Aktualisasikan Ajaran Buddha Dharma di Dalam Kehidupan Sehari-hari Menuju Kesejahteraan Seluruh Makhluk",
    description: "Buku panduan upacara sakral Waisak 2567 BE pasca-pandemi dengan kembalinya tradisi pelepasan lampion ramah lingkungan di Taman Lumbini Borobudur serta pawai budaya dari Candi Mendut."
  },
  {
    id: "pedoman-tata-ibadah-waisak",
    "title": "Buku Pedoman Tata Cara Upacara & Doa Waisak Nasional",
    month: "Edisi Khusus",
    year: "Khusus",
    edition: "Buku Pegangan Umat & Rohaniwan WALUBI",
    cover: "https://walubi.or.id/wp-content/uploads/2026/08/COVERWARTA-WALUBI-XXIV-AGUSTUS-2026.png",
    localCover: "/images/warta-xxiv.png",
    buttonText: "Pedoman Tata Ibadah",
    pdfUrl: "https://drive.google.com/file/d/1LJOuvf2gbLVtk5YkRsgO9nBv-c_71c6p/view?usp=sharing",
    platform: "Google Drive",
    pages: 80,
    badge: "",
    location: "Borobudur & Nasional",
    theme: "Standardisasi Upacara, Paritta, Mantra, dan Gatha Buddhis Nusantara",
    description: "Buku pedoman resmi Vidyaka Sabha DPP WALUBI yang menghimpun bacaan doa, tata urutan meditasi, pelafalan gatha sutra, dan pedoman penghormatan bagi seluruh umat Buddha saat mengikuti perayaan Waisak Nasional."
  }
];
