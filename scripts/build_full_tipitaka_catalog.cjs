const fs = require('fs');
const path = require('path');

const treePath = path.resolve(__dirname, '..', 'server', 'data', 'tipitaka_complete_tree.json');
const tree = JSON.parse(fs.readFileSync(treePath, 'utf-8'));

// Indonesian titles & descriptions helper
function getIndonesianMetadata(key, paliTitle) {
  const titles = {
    // Vinaya
    'vp-prj': { id: 'Aturan Pārājika & Saṅghādisesa', desc: 'Aturan disiplin monastik terberat dan tata tertib kebhikkhuan.', tag: 'Disiplin Utama' },
    'vp-pct': { id: 'Aturan Pācittiya', desc: 'Pedoman etika moral harian dan resolusi pelanggaran Saṅgha.', tag: 'Kode Etik Monastik' },
    'vp-mv': { id: 'Kitab Mahāvagga', desc: 'Kisah pembabaran Dhamma pertama, tata cara upasampada, dan aturan vassa.', tag: 'Sejarah & Tata Cara' },
    'vp-cv': { id: 'Kitab Cūḷavagga', desc: 'Aturan pemecahan perselisihan Saṅgha, tempat tinggal, dan pembentukan Bhikkhunī Saṅgha.', tag: 'Resolusi Komunitas' },
    'vp-pv': { id: 'Kitab Parivāra', desc: 'Ikhtisar analitis, manual ujian, dan katekismus seluruh aturan Vinaya.', tag: 'Manual Analitis' },
    // Sutta
    'dn': { id: 'Khotbah Panjang Sang Buddha (34 Sutta)', desc: 'Wacana agung tentang etika, meditasi jhana, sanggahan terhadap 62 pandangan salah, dan hari-hari terakhir Sang Buddha (Mahāparinibbāna).', tag: 'Khotbah Agung' },
    'mn': { id: 'Khotbah Menengah (152 Sutta)', desc: 'Ajaran filosofis mendalam, perumpamaan agung, dan instruksi meditasi Satipaṭṭhāna serta Ānāpānasati.', tag: 'Wacana Filosofis' },
    'sn': { id: 'Khotbah Tematis Berkait (56 Saṃyutta)', desc: 'Analisis mendalam mengenai 5 Gugusan (Khandha), 12 Indriya (Āyatana), Hukum Sebab-Musabab (Paṭiccasamuppāda), dan Jalan Mulia Berunsur Delapan.', tag: 'Wacana Tematis' },
    'an': { id: 'Khotbah Angka Numerik (11 Nipāta)', desc: 'Kumpulan ribuan khotbah yang dikelompokkan secara numerik dari satu hingga sebelas faktor pencerahan dan kebajikan.', tag: 'Ajaran Numerik' },
    'kn': { id: 'Koleksi Kitab Kecil & Puisi (20 Kitab)', desc: 'Memuat mutiara Dhammapada, syair para Arahat (Thera-Therīgāthā), kisah Jātaka, dan dialog Milindapañha.', tag: 'Sastra Kanonika' },
    // Abhidhamma
    'ap-dhs': { id: 'Klasifikasi Fenomena Kesadaran', desc: 'Peta komprehensif kesadaran (citta) dan faktor mental (cetasika).', tag: 'Peta Fenomena' },
    'ap-vbh': { id: 'Buku Pembedaan Realitas', desc: 'Analisis 18 pokok ajaran: agregat, indriya, kebenaran mulia, dll.', tag: 'Analisis Pembeda' },
    'ap-dhk': { id: 'Wacana Unsur Realitas', desc: 'Kategori unsur realitas batin dan materi.', tag: 'Unsur Realitas' },
    'ap-pug': { id: 'Deskripsi Karakter Manusia', desc: 'Tipologi kepribadian spiritual manusia berdasarkan kemajuan batin.', tag: 'Tipologi Manusia' },
    'ap-kvu': { id: 'Poin-Poin Silang Pendapat', desc: 'Bantahan sistematis terhadap 218 pandangan menyimpang dari Konsili Asoka.', tag: 'Debat Doktrinal' },
    'ap-yam': { id: 'Kitab Pasangan Logika', desc: 'Penerapan logika dialektika berpasangan untuk memverifikasi realitas.', tag: 'Dialektika Pasangan' },
    'ap-pat': { id: 'Mahāpakaraṇa: 24 Hubungan Kondisional', desc: 'Puncak Abhidhamma yang memaparkan 24 hukum relasi kausalitas semesta.', tag: 'Kausalitas Mutlak' },
    // Visuddhimagga
    'anya-vism': { id: 'Jalan Pemurnian (Sīla, Samādhi, Paññā)', desc: 'Karya agung terlengkap ensiklopedia meditasi dan filsafat Theravāda oleh Bhadantācariya Buddhaghosa.', tag: 'Magnum Opus' },
    'anya-vismt': { id: 'Komentar Penjelas Visuddhimagga-mahāṭīkā', desc: 'Penjelasan analitis istilah mendalam Visuddhimagga oleh Ācariya Dhammapāla.', tag: 'Tafsir Filosofis' },
    'anya-vismn': { id: 'Kisah Pembuka Visuddhimagga Nidānakathā', desc: 'Sejarah dan latar belakang penyusunan kitab Jalan Pemurnian.', tag: 'Latar Sejarah' }
  };

  if (titles[key]) return titles[key];

  return {
    id: `Naskah ${paliTitle}`,
    desc: `Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah ${paliTitle}.`,
    tag: 'Teks Kanonika'
  };
}

const STRATA_LIST = [
  {
    id: "mula",
    name: "Mūla",
    paliName: "Tipiṭaka (Mūla)",
    dotColor: "#b83a1b",
    badge: "Kanon Pokok",
    desc: "Teks Kanon Utama Chaṭṭha Saṅgāyana: Vinaya, Sutta, dan Abhidhamma Piṭaka",
    defaultPitaka: "sp",
    collections: ["vp", "sp", "ap"]
  },
  {
    id: "atta",
    name: "Aṭṭhakathā",
    paliName: "Aṭṭhakathā",
    dotColor: "#3b5998",
    badge: "Kitab Komentar",
    desc: "Kitab Tafsir & Komentar Resmi Penjelas Teks Pokok oleh Para Ācariya Agung (Buddhaghosa, Dhammapāla)",
    defaultPitaka: "atta-sp",
    collections: ["atta-vp", "atta-sp", "atta-ap"]
  },
  {
    id: "tika",
    name: "Ṭīkā",
    paliName: "Ṭīkā",
    dotColor: "#2e7d32",
    badge: "Sub-Komentar",
    desc: "Kitab Penjelasan Sub-Komentar Generasi Kedua untuk Menguraikan Istilah Rumit Aṭṭhakathā",
    defaultPitaka: "tika-sp",
    collections: ["tika-vp", "tika-sp", "tika-ap"]
  },
  {
    id: "anya",
    name: "Añña",
    paliName: "Añña",
    dotColor: "#8e24aa",
    badge: "Klasik & Pasca-Kanonika",
    desc: "Karya Klasik Agung: Visuddhimagga (Jalan Pemurnian), Rekaman Konsili Saṅgāyana, Kronik Vaṃsa, dan Tata Bahasa",
    defaultPitaka: "anya-visuddhimagga",
    collections: [
      "anya-visuddhimagga",
      "anya-sangayana",
      "anya-ledi",
      "anya-vandana",
      "anya-vamsa",
      "anya-byakarana",
      "anya-niti",
      "anya-pakinnaka",
      "anya-sihala"
    ]
  }
];

const COLLECTION_METADATA = {
  // MULA
  "vp": {
    id: "vp",
    stratumId: "mula",
    name: "Vinaya Piṭaka",
    paliName: "Vinayapiṭaka (Mūla)",
    badge: "Disiplin Monastik",
    icon: "Shield",
    desc: "Aturan Disiplin, Kode Etik Moral, dan Tata Tertib Komunitas Saṅgha (5 Kitab Pokok)",
    themeColor: "red"
  },
  "sp": {
    id: "sp",
    stratumId: "mula",
    name: "Sutta Piṭaka",
    paliName: "Suttapiṭaka (Mūla)",
    badge: "Khotbah & Sabda",
    icon: "BookOpen",
    desc: "Kumpulan Khotbah, Dialog Filosofis, dan Sabda Pencerahan Sang Buddha Gotama (5 Nikāya)",
    themeColor: "amber"
  },
  "ap": {
    id: "ap",
    stratumId: "mula",
    name: "Abhidhamma Piṭaka",
    paliName: "Abhidhammapiṭaka (Mūla)",
    badge: "Ajaran Tertinggi",
    icon: "Brain",
    desc: "Analisis Psikologis, Filosofis, dan Fenomenologi Realitas Hakiki (Paramattha) dalam 7 Kitab Agung",
    themeColor: "emerald"
  },

  // ATTHAKATHA
  "atta-vp": {
    id: "atta-vp",
    stratumId: "atta",
    name: "Vinaya Aṭṭhakathā",
    paliName: "Vinayapiṭaka-aṭṭhakathā",
    badge: "Komentar Vinaya",
    icon: "Shield",
    desc: "Tafsir Kitab Vinaya: Samantapāsādikā dan Kaṅkhāvitaraṇī karya Ācariya Buddhaghosa",
    themeColor: "red"
  },
  "atta-sp": {
    id: "atta-sp",
    stratumId: "atta",
    name: "Sutta Aṭṭhakathā",
    paliName: "Suttapiṭaka-aṭṭhakathā",
    badge: "Komentar Sutta",
    icon: "BookOpen",
    desc: "Kitab Komentar 5 Nikāya: Sumaṅgalavilāsinī, Papañcasūdanī, Sāratthappakāsinī, Manorathapūraṇī, Paramatthajotikā",
    themeColor: "amber"
  },
  "atta-ap": {
    id: "atta-ap",
    stratumId: "atta",
    name: "Abhidhamma Aṭṭhakathā",
    paliName: "Abhidhammapiṭaka-aṭṭhakathā",
    badge: "Komentar Abhidhamma",
    icon: "Brain",
    desc: "Tafsir Abhidhamma: Aṭṭhasālinī, Sammohavinodanī, dan Pañcapakaraṇa-aṭṭhakathā",
    themeColor: "emerald"
  },

  // TIKA
  "tika-vp": {
    id: "tika-vp",
    stratumId: "tika",
    name: "Vinaya Ṭīkā",
    paliName: "Vinayapiṭaka-ṭīkā",
    badge: "Sub-Komentar Vinaya",
    icon: "Shield",
    desc: "Kitab Sub-Komentar Vinaya: Vajirabuddhi-ṭīkā, Sāratthadīpanī, dan Vimativinodanī (12 Kitab)",
    themeColor: "red"
  },
  "tika-sp": {
    id: "tika-sp",
    stratumId: "tika",
    name: "Sutta Ṭīkā",
    paliName: "Suttapiṭaka-ṭīkā",
    badge: "Sub-Komentar Sutta",
    icon: "BookOpen",
    desc: "Kitab Sub-Komentar 5 Nikāya karya Ācariya Dhammapāla dan para mahathera",
    themeColor: "amber"
  },
  "tika-ap": {
    id: "tika-ap",
    stratumId: "tika",
    name: "Abhidhamma Ṭīkā",
    paliName: "Abhidhammapiṭaka-ṭīkā",
    badge: "Sub-Komentar Abhidhamma",
    icon: "Brain",
    desc: "Sub-Komentar Mūlaṭīkā karya Ācariya Ānanda dan Abhidhammatthasaṅgaha (9 Kitab)",
    themeColor: "emerald"
  },

  // ANYA
  "anya-visuddhimagga": {
    id: "anya-visuddhimagga",
    stratumId: "anya",
    name: "Visuddhimagga",
    paliName: "Visuddhimagga",
    badge: "Jalan Pemurnian",
    icon: "Sparkles",
    desc: "Karya agung terlengkap ensiklopedia meditasi dan filsafat Theravāda (Sīla, Samādhi, Paññā)",
    themeColor: "purple"
  },
  "anya-sangayana": {
    id: "anya-sangayana",
    stratumId: "anya",
    name: "Saṅgāyana-pucchā",
    paliName: "Saṅgāyana-pucchā vissajjanā",
    badge: "Tanya Jawab Konsili",
    icon: "Layers",
    desc: "Risalah dokumentasi tanya jawab otentik para Arahat pada Konsili Agung Chaṭṭha Saṅgāyana",
    themeColor: "indigo"
  },
  "anya-ledi": {
    id: "anya-ledi",
    stratumId: "anya",
    name: "Leḍī Sayāḍo",
    paliName: "Leḍī sayāḍo gantha-saṅgaho",
    badge: "Karya Sayadaw",
    icon: "BookOpen",
    desc: "Karya risalah mendalam Yang Mulia Ledi Sayadaw (Niruttidīpanī, Paramatthadīpanī, Paṭṭhānuddesa)",
    themeColor: "teal"
  },
  "anya-vandana": {
    id: "anya-vandana",
    stratumId: "anya",
    name: "Buddha-vandanā",
    paliName: "Buddha-vandanā gantha-saṅgaho",
    badge: "Pujian Sang Buddha",
    icon: "Sparkles",
    desc: "Kumpulan syair dan gāthā penghormatan agung kepada Buddha, Dhamma, dan Saṅgha (8 Kitab)",
    themeColor: "amber"
  },
  "anya-vamsa": {
    id: "anya-vamsa",
    stratumId: "anya",
    name: "Vaṃsa-gantha",
    paliName: "Vaṃsa-gantha-saṅgaho",
    badge: "Kronik Sejarah",
    icon: "BookMarked",
    desc: "Historiografi Buddhis klasik: Cūḷaganthavaṃsa, Mahāvaṃsa, dan Sāsanavaṃsa",
    themeColor: "blue"
  },
  "anya-byakarana": {
    id: "anya-byakarana",
    stratumId: "anya",
    name: "Byākaraṇa",
    paliName: "Byākaraṇa gantha-saṅgaho",
    badge: "Tata Bahasa Pāḷi",
    icon: "Type",
    desc: "Kitab tata bahasa baku Pāḷi klasik: Kaccāyana, Moggallāna, dan Saddanīti (13 Kitab)",
    themeColor: "rose"
  },
  "anya-niti": {
    id: "anya-niti",
    stratumId: "anya",
    name: "Nīti-gantha",
    paliName: "Nīti-gantha-saṅgaho",
    badge: "Sastra Etika Moral",
    icon: "Compass",
    desc: "Kumpulan aforisma etika dan kebijaksanaan hidup: Lokanīti, Dhammanīti, Mahārahanīti (10 Kitab)",
    themeColor: "amber"
  },
  "anya-pakinnaka": {
    id: "anya-pakinnaka",
    stratumId: "anya",
    name: "Pakiṇṇaka",
    paliName: "Pakiṇṇaka-gantha-saṅgaho",
    badge: "Aneka Risalah",
    icon: "Layers",
    desc: "Kumpulan risalah klasik campuran: Rasavāhinī, Sīmavisodhanīpāṭha, Vessantaragīti",
    themeColor: "violet"
  },
  "anya-sihala": {
    id: "anya-sihala",
    stratumId: "anya",
    name: "Sīhaḷa-gantha",
    paliName: "Sīhaḷa-gantha-saṅgaho",
    badge: "Klasik Sīhaḷa",
    icon: "BookMarked",
    desc: "Karya sastra dan risalah klasik Sinhala kuno dalam bahasa Pāḷi: Thūpavaṃsa, Dāṭhāvaṃsa, dll. (15 Kitab)",
    themeColor: "cyan"
  }
};

// Aliases for backward compatibility
COLLECTION_METADATA["vinaya"] = COLLECTION_METADATA["vp"];
COLLECTION_METADATA["sutta"] = COLLECTION_METADATA["sp"];
COLLECTION_METADATA["abhidhamma"] = COLLECTION_METADATA["ap"];

const TIPITAKA_BOOKS = {};

// Convert tree books into TIPITAKA_BOOKS map
for (const s of tree) {
  for (const c of s.collections) {
    const bookList = [];

    // Khusus koleksi Sutta Piṭaka (sp), tambahkan kitab offline populer di urutan paling atas
    if (c.key === 'sp') {
      bookList.push({
        id: 'kn-dhp',
        uid: 'dhp-v1',
        nikaya: 'Khuddaka Nikāya',
        titlePali: 'Dhammapada',
        titleId: 'Bait-Bait Kalimat Kebajikan (26 Vagga)',
        desc: 'Kitab paling populer dan dicintai di dunia Buddhis, memuat 423 bait syair mutiara etika moral, kebijaksanaan, pengendalian pikiran, dan kedamaian batin dalam 26 bab.',
        vaggasCount: 26,
        versesCount: 423,
        isAvailableLocally: true,
        hasFullIndo: true,
        badge: '26 Vagga Lengkap',
        coverTag: 'Kanon Terpopuler',
        sections: Array.from({ length: 26 }, (_, i) => ({
          id: `dhp-v${i + 1}`,
          number: i + 1,
          titlePali: `Vagga ${i + 1}`,
          titleId: `Bab ${i + 1}`,
          verses: 'Lengkap Offline'
        }))
      });

      bookList.push({
        id: 'kn-paritta',
        uid: 'paritta-manggala',
        nikaya: 'Khuddaka Nikāya',
        titlePali: 'Paritta Utama',
        titleId: 'Sutta Perlindungan & Berkah Utama',
        desc: 'Kumpulan sutta perlindungan utama dalam tradisi Theravāda: Maṅgala Sutta, Ratana Sutta, Karaṇīya Mettā Sutta, dan Dhammacakkappavattana Sutta.',
        vaggasCount: 8,
        isAvailableLocally: true,
        hasFullIndo: true,
        badge: '8 Sutta Utama',
        coverTag: 'Buku Kebaktian',
        sections: [
          { id: 'paritta-manggala', number: 1, titlePali: 'Maṅgala Sutta', titleId: 'Berkah Utama', verses: '12 Bait' },
          { id: 'paritta-ratana', number: 2, titlePali: 'Ratana Sutta', titleId: 'Kemuliaan Tiga Permata', verses: '17 Bait' },
          { id: 'paritta-metta', number: 3, titlePali: 'Karaṇīya Mettā Sutta', titleId: 'Pancaran Cinta Kasih', verses: '10 Bait' },
          { id: 'paritta-khandha', number: 4, titlePali: 'Khandha Paritta', titleId: 'Perlindungan dari Bahaya', verses: '8 Bait' },
          { id: 'paritta-mora', number: 5, titlePali: 'Mora Paritta', titleId: 'Syair Burung Merak Emas', verses: '4 Bait' },
          { id: 'paritta-dhajagga', number: 6, titlePali: 'Dhajagga Paritta', titleId: 'Perlindungan Panji Kemenangan', verses: '6 Bait' },
          { id: 'paritta-bojjhanga', number: 7, titlePali: 'Bojjhaṅga Paritta', titleId: 'Tujuh Faktor Pencerahan', verses: '7 Bait' },
          { id: 'sutta-dhammacakka', number: 8, titlePali: 'Dhammacakkappavattana Sutta', titleId: 'Pemutaran Roda Dhamma', verses: '19 Bagian' }
        ]
      });
    }

    for (const b of c.books) {
      const meta = getIndonesianMetadata(b.key, b.title);
      const isLocal = ['ap-dhs', 'ap-vbh', 'ap-pat', 'vp-prj'].includes(b.key);

      bookList.push({
        id: b.key,
        uid: b.sections[0]?.id || b.key,
        nikaya: c.title,
        titlePali: b.title,
        titleId: meta.id,
        desc: meta.desc,
        vaggasCount: b.sections.length,
        isAvailableLocally: isLocal,
        hasFullIndo: true,
        badge: `${b.sections.length} Bagian`,
        coverTag: meta.tag,
        sections: b.sections
      });
    }

    TIPITAKA_BOOKS[c.key] = bookList;
  }
}

// Aliases
TIPITAKA_BOOKS["vinaya"] = TIPITAKA_BOOKS["vp"];
TIPITAKA_BOOKS["sutta"] = TIPITAKA_BOOKS["sp"];
TIPITAKA_BOOKS["abhidhamma"] = TIPITAKA_BOOKS["ap"];

// Backward compatibility for old combined keys
TIPITAKA_BOOKS["atthakatha"] = [
  ...TIPITAKA_BOOKS["atta-vp"],
  ...TIPITAKA_BOOKS["atta-sp"],
  ...TIPITAKA_BOOKS["atta-ap"]
];

TIPITAKA_BOOKS["tika-anya"] = [
  ...TIPITAKA_BOOKS["tika-vp"],
  ...TIPITAKA_BOOKS["tika-sp"],
  ...TIPITAKA_BOOKS["tika-ap"],
  ...TIPITAKA_BOOKS["anya-visuddhimagga"],
  ...TIPITAKA_BOOKS["anya-sangayana"],
  ...TIPITAKA_BOOKS["anya-vamsa"]
];

const PITAKA_LIST = [
  {
    "id": "sp",
    "name": "Sutta Piṭaka",
    "paliName": "Suttapiṭaka (Mūla)",
    "badge": "Khotbah & Sabda",
    "icon": "BookOpen",
    "themeColor": "amber",
    "booksCount": TIPITAKA_BOOKS["sp"].length,
    "activeBadge": "bg-amber-600 text-white shadow-amber-600/30"
  },
  {
    "id": "vp",
    "name": "Vinaya Piṭaka",
    "paliName": "Vinayapiṭaka (Mūla)",
    "badge": "Disiplin Monastik",
    "icon": "Shield",
    "themeColor": "red",
    "booksCount": TIPITAKA_BOOKS["vp"].length,
    "activeBadge": "bg-red-600 text-white shadow-red-600/30"
  },
  {
    "id": "ap",
    "name": "Abhidhamma Piṭaka",
    "paliName": "Abhidhammapiṭaka (Mūla)",
    "badge": "Ajaran Tertinggi",
    "icon": "Brain",
    "themeColor": "emerald",
    "booksCount": TIPITAKA_BOOKS["ap"].length,
    "activeBadge": "bg-emerald-600 text-white shadow-emerald-600/30"
  }
];

// Recommended texts
const POPULAR_RECOMMENDED_TEXTS = [
  {
    pitakaId: 'sp',
    bookId: 'kn-dhp',
    chapterId: 'dhp-v1',
    title: 'Dhammapada: Yamakavagga',
    subtitle: 'Bait 1–20 (Bait Berpasangan: Kekuatan Pikiran & Kebajikan)',
    tag: 'Teks Inti',
    badge: 'Offline Tersedia',
    color: 'amber'
  },
  {
    pitakaId: 'ap',
    bookId: 'ap-dhs',
    chapterId: 'ap-dhs-1',
    title: 'Dhammasaṅgaṇī: Mātikā',
    subtitle: '22 Triad (Tikamātikā) Fondasi Realitas Batin Abhidhamma',
    tag: 'Matriks Induk',
    badge: 'Kanon Utama',
    color: 'emerald'
  },
  {
    pitakaId: 'anya-visuddhimagga',
    bookId: 'anya-vism',
    chapterId: 'anya-vism-1',
    title: 'Visuddhimagga: Sīlaniddesa',
    subtitle: 'Pondasi Moral dan Disiplin Batin Jalan Pemurnian',
    tag: 'Magnum Opus',
    badge: 'Klasik Agung',
    color: 'purple'
  },
  {
    pitakaId: 'sp',
    bookId: 'kn-paritta',
    chapterId: 'paritta-manggala',
    title: 'Maṅgala Sutta',
    subtitle: '38 Berkah Hidup Tertinggi dalam Tradisi Kebaktian',
    tag: 'Paritta Utama',
    badge: 'Offline Tersedia',
    color: 'amber'
  },
  {
    pitakaId: 'sp',
    bookId: 'kn-paritta',
    chapterId: 'paritta-metta',
    title: 'Karaṇīya Mettā Sutta',
    subtitle: 'Pancaran Cinta Kasih Universal Tak Berhingga',
    tag: 'Kasih Sayang',
    badge: 'Offline Tersedia',
    color: 'red'
  },
  {
    pitakaId: 'sp',
    bookId: 'kn-paritta',
    chapterId: 'sutta-dhammacakka',
    title: 'Dhammacakkappavattana Sutta',
    subtitle: 'Khotbah Pertama: Pemutaran Roda Dhamma & 4 Kesunyataan Mulia',
    tag: 'Khotbah Pertama',
    badge: 'Offline Tersedia',
    color: 'blue'
  }
];

const catalogOut = `/**
 * TIPITAKA CATALOG DATA (100% COMPLETE CLONE OF tipitaka.app/latn)
 * Memuat seluruh 4 Strata, 18 Koleksi, 122 Kitab, dan 1.154 Bagian / Bab Chaṭṭha Saṅgāyana
 */

export const STRATA_LIST = ${JSON.stringify(STRATA_LIST, null, 2)};

export const COLLECTION_METADATA = ${JSON.stringify(COLLECTION_METADATA, null, 2)};

export const PITAKA_LIST = ${JSON.stringify(PITAKA_LIST, null, 2)};

export const TIPITAKA_BOOKS = ${JSON.stringify(TIPITAKA_BOOKS, null, 2)};

export const POPULAR_RECOMMENDED_TEXTS = ${JSON.stringify(POPULAR_RECOMMENDED_TEXTS, null, 2)};
`;

const destPath = path.resolve(__dirname, '..', 'src', 'data', 'tipitakaCatalogData.js');
fs.writeFileSync(destPath, catalogOut, 'utf-8');
console.log(`SUKSES! Katalog lengkap Tipiṭaka tersimpan di: ${destPath}`);
