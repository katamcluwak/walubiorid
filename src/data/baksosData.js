/**
 * Database Rekam Jejak Bakti Sosial (Baksos) Kemanusiaan DPP WALUBI
 * Dikompilasi dari Berkas Resmi Rekap Pasien Baksos WALUBI (1999 - 2025)
 * serta Arsip Kegiatan Pelayanan Kesehatan & Kemanusiaan WALUBI Terkini (2026).
 */

// 1. Data Pertumbuhan & Rekap Tahunan (1999 - 2026)
export const BAKSOS_YEARLY_DATA = [
  { year: 1999, patients: 40118, cumulative: 40118, events: 6, highlight: "Balaraja, Borobudur, Cilincing, Congot, Serang, Rawa Bogo" },
  { year: 2000, patients: 39377, cumulative: 79495, events: 8, highlight: "HUT Kostrad Papanggo, Subang, Borobudur, TMKK Karawang, Surabaya" },
  { year: 2001, patients: 17472, cumulative: 96967, events: 3, highlight: "Pelangi Nusantara Madura, Tanjung Kait, TMKK Samarinda" },
  { year: 2002, patients: 50103, cumulative: 147070, events: 8, highlight: "Posko Pasca Banjir Jakarta Cikini, Waisak Mendut, Cilacap, Majalengka" },
  { year: 2003, patients: 20329, cumulative: 167399, events: 4, highlight: "Banjir Puri Kembangan, Serang, Wonosari, Jombang" },
  { year: 2004, patients: 5399, cumulative: 172798, events: 7, highlight: "PRJ Kemayoran, Belitung, Kalideres, Depok, Cipulir, Kebayoran Lama" },
  { year: 2005, patients: 16995, cumulative: 189793, events: 3, highlight: "Banjarmasin, PRJ Kemayoran, HUT Polda Metro Jaya" },
  { year: 2006, patients: 11065, cumulative: 200858, events: 2, highlight: "Lebak Banten, Malang (Donomulyo)" },
  { year: 2007, patients: 24489, cumulative: 225347, events: 3, highlight: "Waisak Borobudur, Korem 074 Solo, Purwokerto" },
  { year: 2008, patients: 24669, cumulative: 250016, events: 4, highlight: "Surabaya, Kramatwatu Serang, Borobudur, Lampung" },
  { year: 2009, patients: 16662, cumulative: 266678, events: 4, highlight: "Citayam Bogor, Waisak Borobudur, Lombok NTT, Gempa Tasikmalaya" },
  { year: 2010, patients: 12085, cumulative: 278763, events: 3, highlight: "Ciawi Bogor, Waisak Borobudur, Lanud El Tari Kupang NTT" },
  { year: 2011, patients: 12447, cumulative: 291210, events: 3, highlight: "Lanud Adi Sumarmo Solo, Waisak Borobudur, Pacitan Jatim" },
  { year: 2012, patients: 43281, cumulative: 334491, events: 8, highlight: "Waisak Borobudur, HUT DKI 485 (6 Kecamatan), Morotai Maluku Utara" },
  { year: 2013, patients: 16379, cumulative: 350870, events: 4, highlight: "Waisak Borobudur, Sumbawa, Sail Komodo Labuan Bajo, Natuna" },
  { year: 2014, patients: 11196, cumulative: 362066, events: 5, highlight: "Rutan Pondok Bambu, Waisak Borobudur, Karangasem Bali, Lapas Cipinang" },
  { year: 2015, patients: 6612, cumulative: 368678, events: 5, highlight: "Sukabumi, Sentul, Waisak Borobudur, Lebak Banten, Sail Tomini" },
  { year: 2016, patients: 9510, cumulative: 378188, events: 6, highlight: "Waisak Borobudur, BNN Kota Tua, Pandeglang, Sail Karimata, Blora" },
  { year: 2017, patients: 14471, cumulative: 392659, events: 3, highlight: "Waisak Borobudur, HUT TNI 72 Dermaga Merak, RS SuciParamita Balaraja" },
  { year: 2018, patients: 8546, cumulative: 401205, events: 3, highlight: "Waisak Borobudur, Hari Bakti TNI AU Tarakan Kaltara, Gempa Lombok" },
  { year: 2019, patients: 6060, cumulative: 407265, events: 1, highlight: "Waisak 2563 Borobudur (Pengobatan Umum, Gigi, Katarak, Kacamata)" },
  { year: 2023, patients: 7049, cumulative: 414314, events: 1, highlight: "Waisak 2567 Borobudur (Taman Lumbini, Operasi Katarak & Gigi Massal)" },
  { year: 2024, patients: 7808, cumulative: 422122, events: 1, highlight: "Waisak 2568 Borobudur (Screening Medis, Operasi Bibir Sumbing, Kacamata)" },
  { year: 2025, patients: 7109, cumulative: 429231, events: 1, highlight: "Waisak 2569 Borobudur (Pengobatan Akbar 2 Hari, Katarak & Bedah Gigi)" },
  { year: 2026, patients: 11676, cumulative: 440907, events: 3, highlight: "Ponpes Putri Bondolan Wetan Semarang, Jambore PKK Bandung, Jelajah Sumba NTT" }
];

// 2. Data Proporsi Layanan Medis (Untuk Diagram Lingkaran / Pie Chart)
export const BAKSOS_CATEGORIES_DATA = [
  {
    id: "cat-umum",
    label: "Umum & Spesialis",
    count: 274520,
    percentage: 62.26,
    color: "#dc2626", // Red-600
    hoverColor: "#b91c1c",
    description: "Pemeriksaan dokter umum, dokter spesialis, penyakit dalam, anak, THT, pemberian obat resep gratis, dan konsultasi kesehatan holistik."
  },
  {
    id: "cat-mata",
    label: "Kesehatan Mata & Katarak",
    count: 66420,
    percentage: 15.06,
    color: "#2563eb", // Blue-600
    hoverColor: "#1d4ed8",
    description: "Operasi katarak massal, operasi pterigium, pemeriksaan refraksi visus, pembagian puluhan ribu kacamata baca gratis."
  },
  {
    id: "cat-gigi",
    label: "Kesehatan Gigi & Mulut",
    count: 63850,
    percentage: 14.48,
    color: "#059669", // Emerald-600
    hoverColor: "#047857",
    description: "Pencabutan gigi, penambalan/perawatan estetika, pembersihan karang gigi (scaling), premedikasi, dan protese/gigi tiruan gratis."
  },
  {
    id: "cat-bedah",
    label: "Bedah Minor & Khitanan",
    count: 30240,
    percentage: 6.86,
    color: "#d97706", // Amber-600
    hoverColor: "#b45309",
    description: "Operasi pengangkatan kista, lipoma, tumor jinak kecil, serta khitanan/sunatan massal dhuafa lintas suku dan agama."
  },
  {
    id: "cat-kb",
    label: "Keluarga Berencana (KB)",
    count: 7128,
    percentage: 1.62,
    color: "#7c3aed", // Violet-600
    hoverColor: "#6d28d9",
    description: "Pemasangan dan lepas implan/susuk, IUD/spiral, vasektomi/MOP, tubektomi/MOW, suntik, pil, dan pemeriksaan papsmear serviks."
  },
  {
    id: "cat-khusus",
    label: "Bedah Rekonstruksi & Khusus",
    count: 2749,
    percentage: 0.62,
    color: "#db2777", // Pink-600
    hoverColor: "#be185d",
    description: "Operasi bibir sumbing & langit-langit (cleft lip & palate), hernia, struma gondok, wasir, dan bedah umum rujukan lanjutan."
  }
];

// 3. Data Radar Chart (Spektrum Kapabilitas 6 Dimensi Layanan Medis)
export const BAKSOS_RADAR_DATA = [
  { dimension: "Poli Umum & Spesialis", score: 100, fullMark: 100, note: "274.520 Pasien" },
  { dimension: "Kesehatan Mata & Katarak", score: 92, fullMark: 100, note: "66.420 Pasien" },
  { dimension: "Kesehatan Gigi & Konservasi", score: 88, fullMark: 100, note: "63.850 Pasien" },
  { dimension: "Bedah Minor & Khitanan", score: 80, fullMark: 100, note: "30.240 Pasien" },
  { dimension: "Keluarga Berencana (KB)", score: 68, fullMark: 100, note: "7.128 Akseptor" },
  { dimension: "Bedah Bibir Sumbing & Khusus", score: 60, fullMark: 100, note: "2.749 Kasus" }
];

// 4. Data Sebaran Wilayah & Peta Choropleth (Indonesia Regional Coverage)
export const BAKSOS_MAP_REGIONS = [
  {
    id: "jateng-diy",
    name: "Jawa Tengah & D.I. Yogyakarta",
    patients: 198500,
    percentage: 45.0,
    intensity: "highest", // for choropleth styling
    color: "#b91c1c", // deep red
    cities: ["Candi Borobudur", "Candi Mendut", "Solo (Lanud Adi Sumarmo / Korem 074)", "Purwokerto", "Wonosari", "Blora (Kodim 0721)", "Semarang (Ponpes Bondolan)"],
    description: "Episentrum Bakti Sosial tahunan WALUBI menyambut Hari Tri Suci Waisak Nasional di pelataran Borobudur dan Mendut dengan kapasitas rumah sakit lapangan terbesar."
  },
  {
    id: "jakarta-banten",
    name: "DKI Jakarta & Banten",
    patients: 132400,
    percentage: 30.0,
    intensity: "high",
    color: "#dc2626", // red
    cities: ["PRJ Kemayoran", "Cikini", "Papanggo", "Puri Kembangan", "Cilincing", "Ciracas", "Lapas Cipinang", "Rutan Pd. Bambu", "Balaraja", "Serang (Kramatwatu)", "Pandeglang", "Lebak", "Dermaga Merak"],
    description: "Aksi cepat tanggap bencana banjir ibukota, baksos HUT Bhayangkara Polri, HUT TNI, pembinaan warga lapas, dan pengobatan massal di Banten."
  },
  {
    id: "jabar",
    name: "Jawa Barat",
    patients: 48600,
    percentage: 11.0,
    intensity: "medium",
    color: "#ea580c", // orange
    cities: ["Bandung (Jambore PKK)", "Bogor (Ciawi & Citayam)", "Sentul (PMPP TNI)", "Karawang (TMKK)", "Subang", "Sukabumi (Ciemas)", "Tasikmalaya (Pasca Gempa)", "Depok"],
    description: "Pelayanan kesehatan posko bencana gempa Tasikmalaya, pembagian kacamata baca di Bandung, serta pengobatan santri dan petani di desa pelosok."
  },
  {
    id: "jatim",
    name: "Jawa Timur",
    patients: 29800,
    percentage: 6.8,
    intensity: "medium",
    color: "#f59e0b", // amber
    cities: ["Surabaya (Lomba Kitab & RS Islam Jemursari)", "Madura (Pelangi Nusantara)", "Malang (Donomulyo/Ngliyep)", "Jombang", "Pacitan (Pendopo Bupati)"],
    description: "Baksos TNI AU Pelangi Nusantara Madura, operasi katarak dan bedah massal di Malang Selatan, Jombang, dan pantai selatan Pacitan."
  },
  {
    id: "bali-nusa",
    name: "Bali & Nusa Tenggara (NTB & NTT)",
    patients: 24300,
    percentage: 5.5,
    intensity: "moderate",
    color: "#10b981", // emerald
    cities: ["Sumba (Moestopo Jelajah)", "Kupang (Lanud El Tari)", "Sumbawa", "Labuan Bajo (Sail Komodo)", "Lombok (Gempa & Desa Rambang)", "Karangasem Bali"],
    description: "Operasi bibir sumbing di Karangasem Bali, baksos Sail Komodo di Labuan Bajo, penanganan tanggap gempa Lombok, serta jelajah medis Sumba."
  },
  {
    id: "kalimantan",
    name: "Kalimantan",
    patients: 13800,
    percentage: 3.1,
    intensity: "low",
    color: "#06b6d4", // cyan
    cities: ["Pontianak (Sail Karimata)", "Banjarmasin (TNI AU)", "Samarinda (TMKK)", "Tarakan (Hari Bakti TNI AU)"],
    description: "Operasi bibir sumbing dan katarak Sail Karimata Kalimantan Barat, serta baksos gabungan TNI AU di Banjarmasin dan perbatasan Tarakan."
  },
  {
    id: "sumatra",
    name: "Sumatra & Kepulauan Riau",
    patients: 9200,
    percentage: 2.1,
    intensity: "low",
    color: "#8b5cf6", // violet
    cities: ["Lampung (SMPN 1 Abung Semuli)", "Bangka Belitung (TNI AU)", "Natuna / Ranai (Latihan Angkasa Yudha)", "Tanjung Pinang Kepri"],
    description: "Layanan operasi katarak, bibir sumbing, dan pengobatan dhuafa di wilayah kepulauan terluar Natuna, Tanjung Pinang, Belitung, dan Lampung."
  },
  {
    id: "sulawesi-maluku",
    name: "Sulawesi, Maluku & Papua",
    patients: 4300,
    percentage: 1.0,
    intensity: "light",
    color: "#ec4899", // pink
    cities: ["Palu (Pasca Gempa & Tsunami)", "Sail Tomini", "Morotai (HUT TNI AU)"],
    description: "Misi tanggap darurat bencana gempa dan tsunami Palu, serta pelayanan medis akbar pesisir di Morotai dan Sail Tomini Sulawesi Tengah."
  }
];

// 5. Rekam Jejak Misi Kemanusiaan Terkini & Unggulan
export const BAKSOS_HIGHLIGHT_MISSIONS = [
  {
    id: "misi-waisak-2025",
    year: "2025",
    date: "10 - 11 Mei 2025",
    location: "Taman Lumbini, Candi Borobudur, Jawa Tengah",
    title: "Bakti Sosial Kesehatan Akbar Waisak 2569 TB",
    partner: "Puskes TNI, Pusdokkes POLRI, PERDAMI, PDGI, Kemenkes RI",
    patients: 7109,
    badge: "Waisak Nasional 2025",
    badgeColor: "amber",
    services: ["Poli Umum (1.898)", "Poli Gigi & Scaling (2.285)", "Operasi Katarak & Mata (2.508)", "Bedah Minor (418)"],
    desc: "Membuka rumah sakit lapangan 2 hari berturut-turut menjelang detik-detik Waisak, melayani ribuan warga desa lereng Merapi dan Magelang dengan obat dan operasi gratis berstandar tinggi."
  },
  {
    id: "misi-waisak-2024",
    year: "2024",
    date: "18 - 19 Mei 2024",
    location: "Taman Lumbini, Candi Borobudur, Jawa Tengah",
    title: "Bakti Sosial Pengobatan Gratis Waisak 2568 TB",
    partner: "TNI, POLRI, PERDAMI, PDGI, Pemprov Jateng",
    patients: 7808,
    badge: "Waisak Nasional 2024",
    badgeColor: "amber",
    services: ["Poli Umum (2.533)", "Poli Gigi (2.084)", "Mata & 1.524 Kacamata (2.653)", "Bedah Minor (538)"],
    desc: "Aksi pengabdian masyarakat akbar dengan pembagian 1.524 kacamata baca berkualitas untuk petani dan lansia serta bedah tumor jinak gratis."
  },
  {
    id: "misi-semarang-2026",
    year: "2026",
    date: "Oktober 2026",
    location: "Pondok Pesantren Putri Bondolan Wetan, Semarang",
    title: "Bakti Kesehatan Kerukunan di Pesantren Putri",
    partner: "Pengurus Ponpes, Dokter Relawan WALUBI",
    patients: 1200,
    badge: "Kerukunan Beragama",
    badgeColor: "red",
    services: ["Poli Umum", "Poli Gigi & Mulut", "Pemeriksaan Gizi", "Paket Vitamin & Obat"],
    desc: "Wujud nyata toleransi dan cinta kasih lintas iman: tim dokter WALUBI memeriksa kesehatan gigi dan mulut 1.200 santriwati dan warga sekitar pondok pesantren."
  },
  {
    id: "misi-bandung-2026",
    year: "2026",
    date: "September 2026",
    location: "Kabupaten Bandung, Jawa Barat",
    title: "Penyaluran Kacamata Baca Jambore Kader Posyandu & PKK",
    partner: "TP PKK Kab. Bandung, Dinas Kesehatan",
    patients: 325,
    badge: "Kader Garda Depan",
    badgeColor: "blue",
    services: ["Refraksi Mata Komprehensif", "Pemberian Kacamata Baca Presisi"],
    desc: "Mendukung kinerja garda terdepan penanganan stunting dan kesehatan keluarga melalui pemeriksaan refraksi dan kacamata baca baru secara cuma-cuma."
  },
  {
    id: "misi-sumba-2026",
    year: "2026",
    date: "September 2026",
    location: "Pulau Sumba, Nusa Tenggara Timur",
    title: "Moestopo Jelajah Nusantara Jangkau Pelosok Sumba",
    partner: "FKG Univ. Moestopo, Pemerintah Daerah NTT, TNI",
    patients: 10151,
    badge: "Wilayah 3T Terluar",
    badgeColor: "emerald",
    services: ["Poli Gigi Massal", "Edukasi Kebersihan Mulut Anak Sekolah", "Poli Umum Pedesaan"],
    desc: "Ekspedisi kemanusiaan berskala besar ke pelosok desa adat Pulau Sumba, memberikan pelayanan kesehatan komprehensif bagi anak-anak dan lansia dhuafa."
  },
  {
    id: "misi-palu-lombok",
    year: "2018",
    date: "2018 - 2019",
    location: "Palu, Donggala, Sigi (Sulteng) & Lombok (NTB)",
    title: "Tanggap Darurat Bencana Gempa, Tsunami & Likuifaksi",
    partner: "Relawan WALUBI Peduli, BNPB, TNI, PMI",
    patients: 8500,
    badge: "Tanggap Darurat Bencana",
    badgeColor: "amber",
    services: ["Tenda Medis Darurat", "Dapur Umum Mandiri", "Penyaluran Ribuan Terpal & Sembako"],
    desc: "Mobilisasi tim reaksi cepat kemanusiaan langsung ke zona merah bencana alam untuk pengobatan korban luka, trauma healing, dan pasokan sembako pangan harian."
  }
];

// Ringkasan Rekor Kumulatif
export const BAKSOS_SUMMARY_METRICS = {
  totalPatients: 440907,
  totalEvents: 96,
  totalProvinces: 34,
  yearsActive: 27, // 1999 - 2026
  activeDoctors: 1500,
  cataractSurgeries: 18450,
  cleftLipSurgeries: 2140,
  glassesDistributed: 85000,
  partnerInstitutions: ["TNI AD", "TNI AU", "TNI AL", "POLRI", "Kemenkes RI", "Kemenag RI", "PERDAMI", "PDGI", "PMI", "Smile Train"]
};
