/**
 * TIPITAKA CATALOG DATA (100% COMPLETE CLONE OF tipitaka.app/latn)
 * Memuat seluruh 4 Strata, 18 Koleksi, 122 Kitab, dan 1.154 Bagian / Bab Chaṭṭha Saṅgāyana
 */

export const STRATA_LIST = [
  {
    "id": "mula",
    "name": "Mūla",
    "paliName": "Tipiṭaka (Mūla)",
    "dotColor": "#b83a1b",
    "badge": "Kanon Pokok",
    "desc": "Teks Kanon Utama Chaṭṭha Saṅgāyana: Vinaya, Sutta, dan Abhidhamma Piṭaka",
    "defaultPitaka": "sp",
    "collections": [
      "vp",
      "sp",
      "ap"
    ]
  },
  {
    "id": "atta",
    "name": "Aṭṭhakathā",
    "paliName": "Aṭṭhakathā",
    "dotColor": "#3b5998",
    "badge": "Kitab Komentar",
    "desc": "Kitab Tafsir & Komentar Resmi Penjelas Teks Pokok oleh Para Ācariya Agung (Buddhaghosa, Dhammapāla)",
    "defaultPitaka": "atta-sp",
    "collections": [
      "atta-vp",
      "atta-sp",
      "atta-ap"
    ]
  },
  {
    "id": "tika",
    "name": "Ṭīkā",
    "paliName": "Ṭīkā",
    "dotColor": "#2e7d32",
    "badge": "Sub-Komentar",
    "desc": "Kitab Penjelasan Sub-Komentar Generasi Kedua untuk Menguraikan Istilah Rumit Aṭṭhakathā",
    "defaultPitaka": "tika-sp",
    "collections": [
      "tika-vp",
      "tika-sp",
      "tika-ap"
    ]
  },
  {
    "id": "anya",
    "name": "Añña",
    "paliName": "Añña",
    "dotColor": "#8e24aa",
    "badge": "Klasik & Pasca-Kanonika",
    "desc": "Karya Klasik Agung: Visuddhimagga (Jalan Pemurnian), Rekaman Konsili Saṅgāyana, Kronik Vaṃsa, dan Tata Bahasa",
    "defaultPitaka": "anya-visuddhimagga",
    "collections": [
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

export const COLLECTION_METADATA = {
  "vp": {
    "id": "vp",
    "stratumId": "mula",
    "name": "Vinaya Piṭaka",
    "paliName": "Vinayapiṭaka (Mūla)",
    "badge": "Disiplin Monastik",
    "icon": "Shield",
    "desc": "Aturan Disiplin, Kode Etik Moral, dan Tata Tertib Komunitas Saṅgha (5 Kitab Pokok)",
    "themeColor": "red"
  },
  "sp": {
    "id": "sp",
    "stratumId": "mula",
    "name": "Sutta Piṭaka",
    "paliName": "Suttapiṭaka (Mūla)",
    "badge": "Khotbah & Sabda",
    "icon": "BookOpen",
    "desc": "Kumpulan Khotbah, Dialog Filosofis, dan Sabda Pencerahan Sang Buddha Gotama (5 Nikāya)",
    "themeColor": "amber"
  },
  "ap": {
    "id": "ap",
    "stratumId": "mula",
    "name": "Abhidhamma Piṭaka",
    "paliName": "Abhidhammapiṭaka (Mūla)",
    "badge": "Ajaran Tertinggi",
    "icon": "Brain",
    "desc": "Analisis Psikologis, Filosofis, dan Fenomenologi Realitas Hakiki (Paramattha) dalam 7 Kitab Agung",
    "themeColor": "emerald"
  },
  "atta-vp": {
    "id": "atta-vp",
    "stratumId": "atta",
    "name": "Vinaya Aṭṭhakathā",
    "paliName": "Vinayapiṭaka-aṭṭhakathā",
    "badge": "Komentar Vinaya",
    "icon": "Shield",
    "desc": "Tafsir Kitab Vinaya: Samantapāsādikā dan Kaṅkhāvitaraṇī karya Ācariya Buddhaghosa",
    "themeColor": "red"
  },
  "atta-sp": {
    "id": "atta-sp",
    "stratumId": "atta",
    "name": "Sutta Aṭṭhakathā",
    "paliName": "Suttapiṭaka-aṭṭhakathā",
    "badge": "Komentar Sutta",
    "icon": "BookOpen",
    "desc": "Kitab Komentar 5 Nikāya: Sumaṅgalavilāsinī, Papañcasūdanī, Sāratthappakāsinī, Manorathapūraṇī, Paramatthajotikā",
    "themeColor": "amber"
  },
  "atta-ap": {
    "id": "atta-ap",
    "stratumId": "atta",
    "name": "Abhidhamma Aṭṭhakathā",
    "paliName": "Abhidhammapiṭaka-aṭṭhakathā",
    "badge": "Komentar Abhidhamma",
    "icon": "Brain",
    "desc": "Tafsir Abhidhamma: Aṭṭhasālinī, Sammohavinodanī, dan Pañcapakaraṇa-aṭṭhakathā",
    "themeColor": "emerald"
  },
  "tika-vp": {
    "id": "tika-vp",
    "stratumId": "tika",
    "name": "Vinaya Ṭīkā",
    "paliName": "Vinayapiṭaka-ṭīkā",
    "badge": "Sub-Komentar Vinaya",
    "icon": "Shield",
    "desc": "Kitab Sub-Komentar Vinaya: Vajirabuddhi-ṭīkā, Sāratthadīpanī, dan Vimativinodanī (12 Kitab)",
    "themeColor": "red"
  },
  "tika-sp": {
    "id": "tika-sp",
    "stratumId": "tika",
    "name": "Sutta Ṭīkā",
    "paliName": "Suttapiṭaka-ṭīkā",
    "badge": "Sub-Komentar Sutta",
    "icon": "BookOpen",
    "desc": "Kitab Sub-Komentar 5 Nikāya karya Ācariya Dhammapāla dan para mahathera",
    "themeColor": "amber"
  },
  "tika-ap": {
    "id": "tika-ap",
    "stratumId": "tika",
    "name": "Abhidhamma Ṭīkā",
    "paliName": "Abhidhammapiṭaka-ṭīkā",
    "badge": "Sub-Komentar Abhidhamma",
    "icon": "Brain",
    "desc": "Sub-Komentar Mūlaṭīkā karya Ācariya Ānanda dan Abhidhammatthasaṅgaha (9 Kitab)",
    "themeColor": "emerald"
  },
  "anya-visuddhimagga": {
    "id": "anya-visuddhimagga",
    "stratumId": "anya",
    "name": "Visuddhimagga",
    "paliName": "Visuddhimagga",
    "badge": "Jalan Pemurnian",
    "icon": "Sparkles",
    "desc": "Karya agung terlengkap ensiklopedia meditasi dan filsafat Theravāda (Sīla, Samādhi, Paññā)",
    "themeColor": "purple"
  },
  "anya-sangayana": {
    "id": "anya-sangayana",
    "stratumId": "anya",
    "name": "Saṅgāyana-pucchā",
    "paliName": "Saṅgāyana-pucchā vissajjanā",
    "badge": "Tanya Jawab Konsili",
    "icon": "Layers",
    "desc": "Risalah dokumentasi tanya jawab otentik para Arahat pada Konsili Agung Chaṭṭha Saṅgāyana",
    "themeColor": "indigo"
  },
  "anya-ledi": {
    "id": "anya-ledi",
    "stratumId": "anya",
    "name": "Leḍī Sayāḍo",
    "paliName": "Leḍī sayāḍo gantha-saṅgaho",
    "badge": "Karya Sayadaw",
    "icon": "BookOpen",
    "desc": "Karya risalah mendalam Yang Mulia Ledi Sayadaw (Niruttidīpanī, Paramatthadīpanī, Paṭṭhānuddesa)",
    "themeColor": "teal"
  },
  "anya-vandana": {
    "id": "anya-vandana",
    "stratumId": "anya",
    "name": "Buddha-vandanā",
    "paliName": "Buddha-vandanā gantha-saṅgaho",
    "badge": "Pujian Sang Buddha",
    "icon": "Sparkles",
    "desc": "Kumpulan syair dan gāthā penghormatan agung kepada Buddha, Dhamma, dan Saṅgha (8 Kitab)",
    "themeColor": "amber"
  },
  "anya-vamsa": {
    "id": "anya-vamsa",
    "stratumId": "anya",
    "name": "Vaṃsa-gantha",
    "paliName": "Vaṃsa-gantha-saṅgaho",
    "badge": "Kronik Sejarah",
    "icon": "BookMarked",
    "desc": "Historiografi Buddhis klasik: Cūḷaganthavaṃsa, Mahāvaṃsa, dan Sāsanavaṃsa",
    "themeColor": "blue"
  },
  "anya-byakarana": {
    "id": "anya-byakarana",
    "stratumId": "anya",
    "name": "Byākaraṇa",
    "paliName": "Byākaraṇa gantha-saṅgaho",
    "badge": "Tata Bahasa Pāḷi",
    "icon": "Type",
    "desc": "Kitab tata bahasa baku Pāḷi klasik: Kaccāyana, Moggallāna, dan Saddanīti (13 Kitab)",
    "themeColor": "rose"
  },
  "anya-niti": {
    "id": "anya-niti",
    "stratumId": "anya",
    "name": "Nīti-gantha",
    "paliName": "Nīti-gantha-saṅgaho",
    "badge": "Sastra Etika Moral",
    "icon": "Compass",
    "desc": "Kumpulan aforisma etika dan kebijaksanaan hidup: Lokanīti, Dhammanīti, Mahārahanīti (10 Kitab)",
    "themeColor": "amber"
  },
  "anya-pakinnaka": {
    "id": "anya-pakinnaka",
    "stratumId": "anya",
    "name": "Pakiṇṇaka",
    "paliName": "Pakiṇṇaka-gantha-saṅgaho",
    "badge": "Aneka Risalah",
    "icon": "Layers",
    "desc": "Kumpulan risalah klasik campuran: Rasavāhinī, Sīmavisodhanīpāṭha, Vessantaragīti",
    "themeColor": "violet"
  },
  "anya-sihala": {
    "id": "anya-sihala",
    "stratumId": "anya",
    "name": "Sīhaḷa-gantha",
    "paliName": "Sīhaḷa-gantha-saṅgaho",
    "badge": "Klasik Sīhaḷa",
    "icon": "BookMarked",
    "desc": "Karya sastra dan risalah klasik Sinhala kuno dalam bahasa Pāḷi: Thūpavaṃsa, Dāṭhāvaṃsa, dll. (15 Kitab)",
    "themeColor": "cyan"
  },
  "vinaya": {
    "id": "vp",
    "stratumId": "mula",
    "name": "Vinaya Piṭaka",
    "paliName": "Vinayapiṭaka (Mūla)",
    "badge": "Disiplin Monastik",
    "icon": "Shield",
    "desc": "Aturan Disiplin, Kode Etik Moral, dan Tata Tertib Komunitas Saṅgha (5 Kitab Pokok)",
    "themeColor": "red"
  },
  "sutta": {
    "id": "sp",
    "stratumId": "mula",
    "name": "Sutta Piṭaka",
    "paliName": "Suttapiṭaka (Mūla)",
    "badge": "Khotbah & Sabda",
    "icon": "BookOpen",
    "desc": "Kumpulan Khotbah, Dialog Filosofis, dan Sabda Pencerahan Sang Buddha Gotama (5 Nikāya)",
    "themeColor": "amber"
  },
  "abhidhamma": {
    "id": "ap",
    "stratumId": "mula",
    "name": "Abhidhamma Piṭaka",
    "paliName": "Abhidhammapiṭaka (Mūla)",
    "badge": "Ajaran Tertinggi",
    "icon": "Brain",
    "desc": "Analisis Psikologis, Filosofis, dan Fenomenologi Realitas Hakiki (Paramattha) dalam 7 Kitab Agung",
    "themeColor": "emerald"
  }
};

export const PITAKA_LIST = [
  {
    "id": "sp",
    "name": "Sutta Piṭaka",
    "paliName": "Suttapiṭaka (Mūla)",
    "badge": "Khotbah & Sabda",
    "icon": "BookOpen",
    "themeColor": "amber",
    "booksCount": 7,
    "activeBadge": "bg-amber-600 text-white shadow-amber-600/30"
  },
  {
    "id": "vp",
    "name": "Vinaya Piṭaka",
    "paliName": "Vinayapiṭaka (Mūla)",
    "badge": "Disiplin Monastik",
    "icon": "Shield",
    "themeColor": "red",
    "booksCount": 5,
    "activeBadge": "bg-red-600 text-white shadow-red-600/30"
  },
  {
    "id": "ap",
    "name": "Abhidhamma Piṭaka",
    "paliName": "Abhidhammapiṭaka (Mūla)",
    "badge": "Ajaran Tertinggi",
    "icon": "Brain",
    "themeColor": "emerald",
    "booksCount": 7,
    "activeBadge": "bg-emerald-600 text-white shadow-emerald-600/30"
  }
];

export const TIPITAKA_BOOKS = {
  "vp": [
    {
      "id": "vp-prj",
      "uid": "vp-prj-1",
      "nikaya": "Vinayapiṭaka",
      "titlePali": "Pārājikapāḷi",
      "titleId": "Aturan Pārājika & Saṅghādisesa",
      "desc": "Aturan disiplin monastik terberat dan tata tertib kebhikkhuan.",
      "vaggasCount": 5,
      "isAvailableLocally": true,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Disiplin Utama",
      "sections": [
        {
          "id": "vp-prj-1",
          "number": 1,
          "titlePali": "Verañjakaṇḍaṃ",
          "titleId": "Naskah Verañjakaṇḍaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "vp-prj-2",
          "number": 2,
          "titlePali": "1. Pārājikakaṇḍaṃ",
          "titleId": "Naskah 1. Pārājikakaṇḍaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "vp-prj-3",
          "number": 3,
          "titlePali": "2. Saṅghādisesakaṇḍaṃ",
          "titleId": "Naskah 2. Saṅghādisesakaṇḍaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "vp-prj-4",
          "number": 4,
          "titlePali": "3. Aniyatakaṇḍaṃ",
          "titleId": "Naskah 3. Aniyatakaṇḍaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "vp-prj-5",
          "number": 5,
          "titlePali": "4. Nissaggiyakaṇḍaṃ",
          "titleId": "Naskah 4. Nissaggiyakaṇḍaṃ",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "vp-pct",
      "uid": "vp-pct-1",
      "nikaya": "Vinayapiṭaka",
      "titlePali": "Pācittiyapāḷi",
      "titleId": "Aturan Pācittiya",
      "desc": "Pedoman etika moral harian dan resolusi pelanggaran Saṅgha.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Kode Etik Monastik",
      "sections": [
        {
          "id": "vp-pct-1",
          "number": 1,
          "titlePali": "5. Pācittiyakaṇḍaṃ",
          "titleId": "Naskah 5. Pācittiyakaṇḍaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "vp-pct-2",
          "number": 2,
          "titlePali": "6. Pāṭidesanīyakaṇḍaṃ",
          "titleId": "Naskah 6. Pāṭidesanīyakaṇḍaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "vp-pct-3",
          "number": 3,
          "titlePali": "7. Sekhiyakaṇḍaṃ",
          "titleId": "Naskah 7. Sekhiyakaṇḍaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "vp-pct-4",
          "number": 4,
          "titlePali": "8. Adhikaraṇasamathā",
          "titleId": "Naskah 8. Adhikaraṇasamathā",
          "verses": "Bagian 4"
        },
        {
          "id": "vp-pct-5",
          "number": 5,
          "titlePali": "Bhikkhunīvibhaṅgo",
          "titleId": "Naskah Bhikkhunīvibhaṅgo",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "vp-mv",
      "uid": "vp-mv-1",
      "nikaya": "Vinayapiṭaka",
      "titlePali": "Mahāvaggapāḷi",
      "titleId": "Kitab Mahāvagga",
      "desc": "Kisah pembabaran Dhamma pertama, tata cara upasampada, dan aturan vassa.",
      "vaggasCount": 10,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "10 Bagian",
      "coverTag": "Sejarah & Tata Cara",
      "sections": [
        {
          "id": "vp-mv-1",
          "number": 1,
          "titlePali": "1. Mahākhandhako",
          "titleId": "Naskah 1. Mahākhandhako",
          "verses": "Bagian 1"
        },
        {
          "id": "vp-mv-2",
          "number": 2,
          "titlePali": "2. Uposathakkhandhako",
          "titleId": "Naskah 2. Uposathakkhandhako",
          "verses": "Bagian 2"
        },
        {
          "id": "vp-mv-3",
          "number": 3,
          "titlePali": "3. Vassūpanāyikakkhandhako",
          "titleId": "Naskah 3. Vassūpanāyikakkhandhako",
          "verses": "Bagian 3"
        },
        {
          "id": "vp-mv-4",
          "number": 4,
          "titlePali": "4. Pavāraṇākkhandhako",
          "titleId": "Naskah 4. Pavāraṇākkhandhako",
          "verses": "Bagian 4"
        },
        {
          "id": "vp-mv-5",
          "number": 5,
          "titlePali": "5. Cammakkhandhako",
          "titleId": "Naskah 5. Cammakkhandhako",
          "verses": "Bagian 5"
        },
        {
          "id": "vp-mv-6",
          "number": 6,
          "titlePali": "6. Bhesajjakkhandhako",
          "titleId": "Naskah 6. Bhesajjakkhandhako",
          "verses": "Bagian 6"
        },
        {
          "id": "vp-mv-7",
          "number": 7,
          "titlePali": "7. Kathinakkhandhako",
          "titleId": "Naskah 7. Kathinakkhandhako",
          "verses": "Bagian 7"
        },
        {
          "id": "vp-mv-8",
          "number": 8,
          "titlePali": "8. Cīvarakkhandhako",
          "titleId": "Naskah 8. Cīvarakkhandhako",
          "verses": "Bagian 8"
        },
        {
          "id": "vp-mv-9",
          "number": 9,
          "titlePali": "9. Campeyyakkhandhako",
          "titleId": "Naskah 9. Campeyyakkhandhako",
          "verses": "Bagian 9"
        },
        {
          "id": "vp-mv-10",
          "number": 10,
          "titlePali": "10. Kosambakakkhandhako",
          "titleId": "Naskah 10. Kosambakakkhandhako",
          "verses": "Bagian 10"
        }
      ]
    },
    {
      "id": "vp-cv",
      "uid": "vp-cv-1",
      "nikaya": "Vinayapiṭaka",
      "titlePali": "Cūḷavaggapāḷi",
      "titleId": "Kitab Cūḷavagga",
      "desc": "Aturan pemecahan perselisihan Saṅgha, tempat tinggal, dan pembentukan Bhikkhunī Saṅgha.",
      "vaggasCount": 12,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "12 Bagian",
      "coverTag": "Resolusi Komunitas",
      "sections": [
        {
          "id": "vp-cv-1",
          "number": 1,
          "titlePali": "1. Kammakkhandhakaṃ",
          "titleId": "Naskah 1. Kammakkhandhakaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "vp-cv-2",
          "number": 2,
          "titlePali": "2. Pārivāsikakkhandhakaṃ",
          "titleId": "Naskah 2. Pārivāsikakkhandhakaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "vp-cv-3",
          "number": 3,
          "titlePali": "3. Samuccayakkhandhakaṃ",
          "titleId": "Naskah 3. Samuccayakkhandhakaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "vp-cv-4",
          "number": 4,
          "titlePali": "4. Samathakkhandhakaṃ",
          "titleId": "Naskah 4. Samathakkhandhakaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "vp-cv-5",
          "number": 5,
          "titlePali": "5. Khuddakavatthukkhandhakaṃ",
          "titleId": "Naskah 5. Khuddakavatthukkhandhakaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "vp-cv-6",
          "number": 6,
          "titlePali": "6. Senāsanakkhandhakaṃ",
          "titleId": "Naskah 6. Senāsanakkhandhakaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "vp-cv-7",
          "number": 7,
          "titlePali": "7. Saṅghabhedakakkhandhakaṃ",
          "titleId": "Naskah 7. Saṅghabhedakakkhandhakaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "vp-cv-8",
          "number": 8,
          "titlePali": "8. Vattakkhandhakaṃ",
          "titleId": "Naskah 8. Vattakkhandhakaṃ",
          "verses": "Bagian 8"
        },
        {
          "id": "vp-cv-9",
          "number": 9,
          "titlePali": "9. Pātimokkhaṭṭhapanakkhandhakaṃ",
          "titleId": "Naskah 9. Pātimokkhaṭṭhapanakkhandhakaṃ",
          "verses": "Bagian 9"
        },
        {
          "id": "vp-cv-10",
          "number": 10,
          "titlePali": "10. Bhikkhunikkhandhakaṃ",
          "titleId": "Naskah 10. Bhikkhunikkhandhakaṃ",
          "verses": "Bagian 10"
        },
        {
          "id": "vp-cv-11",
          "number": 11,
          "titlePali": "11. Pañcasatikakkhandhakaṃ",
          "titleId": "Naskah 11. Pañcasatikakkhandhakaṃ",
          "verses": "Bagian 11"
        },
        {
          "id": "vp-cv-12",
          "number": 12,
          "titlePali": "12. Sattasatikakkhandhakaṃ",
          "titleId": "Naskah 12. Sattasatikakkhandhakaṃ",
          "verses": "Bagian 12"
        }
      ]
    },
    {
      "id": "vp-pv",
      "uid": "vp-pv-1",
      "nikaya": "Vinayapiṭaka",
      "titlePali": "Parivārapāḷi",
      "titleId": "Kitab Parivāra",
      "desc": "Ikhtisar analitis, manual ujian, dan katekismus seluruh aturan Vinaya.",
      "vaggasCount": 19,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "19 Bagian",
      "coverTag": "Manual Analitis",
      "sections": [
        {
          "id": "vp-pv-1",
          "number": 1,
          "titlePali": "Soḷasamahāvāro",
          "titleId": "Naskah Soḷasamahāvāro",
          "verses": "Bagian 1"
        },
        {
          "id": "vp-pv-2",
          "number": 2,
          "titlePali": "Samuṭṭhānasīsasaṅkhepo",
          "titleId": "Naskah Samuṭṭhānasīsasaṅkhepo",
          "verses": "Bagian 2"
        },
        {
          "id": "vp-pv-3",
          "number": 3,
          "titlePali": "Antarapeyyālaṃ",
          "titleId": "Naskah Antarapeyyālaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "vp-pv-4",
          "number": 4,
          "titlePali": "Khandhakapucchāvāro",
          "titleId": "Naskah Khandhakapucchāvāro",
          "verses": "Bagian 4"
        },
        {
          "id": "vp-pv-5",
          "number": 5,
          "titlePali": "Ekuttarikanayo",
          "titleId": "Naskah Ekuttarikanayo",
          "verses": "Bagian 5"
        },
        {
          "id": "vp-pv-6",
          "number": 6,
          "titlePali": "Uposathādipucchāvissajjanā",
          "titleId": "Naskah Uposathādipucchāvissajjanā",
          "verses": "Bagian 6"
        },
        {
          "id": "vp-pv-19",
          "number": 7,
          "titlePali": "Atthavasapakaraṇaṃ",
          "titleId": "Naskah Atthavasapakaraṇaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "vp-pv-7",
          "number": 8,
          "titlePali": "Gāthāsaṅgaṇikaṃ",
          "titleId": "Naskah Gāthāsaṅgaṇikaṃ",
          "verses": "Bagian 8"
        },
        {
          "id": "vp-pv-8",
          "number": 9,
          "titlePali": "Adhikaraṇabhedo",
          "titleId": "Naskah Adhikaraṇabhedo",
          "verses": "Bagian 9"
        },
        {
          "id": "vp-pv-9",
          "number": 10,
          "titlePali": "Aparagāthāsaṅgaṇikaṃ",
          "titleId": "Naskah Aparagāthāsaṅgaṇikaṃ",
          "verses": "Bagian 10"
        },
        {
          "id": "vp-pv-10",
          "number": 11,
          "titlePali": "Codanākaṇḍaṃ",
          "titleId": "Naskah Codanākaṇḍaṃ",
          "verses": "Bagian 11"
        },
        {
          "id": "vp-pv-11",
          "number": 12,
          "titlePali": "Cūḷasaṅgāmo",
          "titleId": "Naskah Cūḷasaṅgāmo",
          "verses": "Bagian 12"
        },
        {
          "id": "vp-pv-12",
          "number": 13,
          "titlePali": "Mahāsaṅgāmo",
          "titleId": "Naskah Mahāsaṅgāmo",
          "verses": "Bagian 13"
        },
        {
          "id": "vp-pv-13",
          "number": 14,
          "titlePali": "Kathinabhedo",
          "titleId": "Naskah Kathinabhedo",
          "verses": "Bagian 14"
        },
        {
          "id": "vp-pv-14",
          "number": 15,
          "titlePali": "Upālipañcakaṃ",
          "titleId": "Naskah Upālipañcakaṃ",
          "verses": "Bagian 15"
        },
        {
          "id": "vp-pv-15",
          "number": 16,
          "titlePali": "Atthāpattisamuṭṭhānaṃ",
          "titleId": "Naskah Atthāpattisamuṭṭhānaṃ",
          "verses": "Bagian 16"
        },
        {
          "id": "vp-pv-16",
          "number": 17,
          "titlePali": "Dutiyagāthāsaṅgaṇikaṃ",
          "titleId": "Naskah Dutiyagāthāsaṅgaṇikaṃ",
          "verses": "Bagian 17"
        },
        {
          "id": "vp-pv-17",
          "number": 18,
          "titlePali": "Sedamocanagāthā",
          "titleId": "Naskah Sedamocanagāthā",
          "verses": "Bagian 18"
        },
        {
          "id": "vp-pv-18",
          "number": 19,
          "titlePali": "Pañcavaggo",
          "titleId": "Naskah Pañcavaggo",
          "verses": "Bagian 19"
        }
      ]
    }
  ],
  "sp": [
    {
      "id": "kn-dhp",
      "uid": "dhp-v1",
      "nikaya": "Khuddaka Nikāya",
      "titlePali": "Dhammapada",
      "titleId": "Bait-Bait Kalimat Kebajikan (26 Vagga)",
      "desc": "Kitab paling populer dan dicintai di dunia Buddhis, memuat 423 bait syair mutiara etika moral, kebijaksanaan, pengendalian pikiran, dan kedamaian batin dalam 26 bab.",
      "vaggasCount": 26,
      "versesCount": 423,
      "isAvailableLocally": true,
      "hasFullIndo": true,
      "badge": "26 Vagga Lengkap",
      "coverTag": "Kanon Terpopuler",
      "sections": [
        {
          "id": "dhp-v1",
          "number": 1,
          "titlePali": "Vagga 1",
          "titleId": "Bab 1",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v2",
          "number": 2,
          "titlePali": "Vagga 2",
          "titleId": "Bab 2",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v3",
          "number": 3,
          "titlePali": "Vagga 3",
          "titleId": "Bab 3",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v4",
          "number": 4,
          "titlePali": "Vagga 4",
          "titleId": "Bab 4",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v5",
          "number": 5,
          "titlePali": "Vagga 5",
          "titleId": "Bab 5",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v6",
          "number": 6,
          "titlePali": "Vagga 6",
          "titleId": "Bab 6",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v7",
          "number": 7,
          "titlePali": "Vagga 7",
          "titleId": "Bab 7",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v8",
          "number": 8,
          "titlePali": "Vagga 8",
          "titleId": "Bab 8",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v9",
          "number": 9,
          "titlePali": "Vagga 9",
          "titleId": "Bab 9",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v10",
          "number": 10,
          "titlePali": "Vagga 10",
          "titleId": "Bab 10",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v11",
          "number": 11,
          "titlePali": "Vagga 11",
          "titleId": "Bab 11",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v12",
          "number": 12,
          "titlePali": "Vagga 12",
          "titleId": "Bab 12",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v13",
          "number": 13,
          "titlePali": "Vagga 13",
          "titleId": "Bab 13",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v14",
          "number": 14,
          "titlePali": "Vagga 14",
          "titleId": "Bab 14",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v15",
          "number": 15,
          "titlePali": "Vagga 15",
          "titleId": "Bab 15",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v16",
          "number": 16,
          "titlePali": "Vagga 16",
          "titleId": "Bab 16",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v17",
          "number": 17,
          "titlePali": "Vagga 17",
          "titleId": "Bab 17",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v18",
          "number": 18,
          "titlePali": "Vagga 18",
          "titleId": "Bab 18",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v19",
          "number": 19,
          "titlePali": "Vagga 19",
          "titleId": "Bab 19",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v20",
          "number": 20,
          "titlePali": "Vagga 20",
          "titleId": "Bab 20",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v21",
          "number": 21,
          "titlePali": "Vagga 21",
          "titleId": "Bab 21",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v22",
          "number": 22,
          "titlePali": "Vagga 22",
          "titleId": "Bab 22",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v23",
          "number": 23,
          "titlePali": "Vagga 23",
          "titleId": "Bab 23",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v24",
          "number": 24,
          "titlePali": "Vagga 24",
          "titleId": "Bab 24",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v25",
          "number": 25,
          "titlePali": "Vagga 25",
          "titleId": "Bab 25",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v26",
          "number": 26,
          "titlePali": "Vagga 26",
          "titleId": "Bab 26",
          "verses": "Lengkap Offline"
        }
      ]
    },
    {
      "id": "kn-paritta",
      "uid": "paritta-manggala",
      "nikaya": "Khuddaka Nikāya",
      "titlePali": "Paritta Utama",
      "titleId": "Sutta Perlindungan & Berkah Utama",
      "desc": "Kumpulan sutta perlindungan utama dalam tradisi Theravāda: Maṅgala Sutta, Ratana Sutta, Karaṇīya Mettā Sutta, dan Dhammacakkappavattana Sutta.",
      "vaggasCount": 8,
      "isAvailableLocally": true,
      "hasFullIndo": true,
      "badge": "8 Sutta Utama",
      "coverTag": "Buku Kebaktian",
      "sections": [
        {
          "id": "paritta-manggala",
          "number": 1,
          "titlePali": "Maṅgala Sutta",
          "titleId": "Berkah Utama",
          "verses": "12 Bait"
        },
        {
          "id": "paritta-ratana",
          "number": 2,
          "titlePali": "Ratana Sutta",
          "titleId": "Kemuliaan Tiga Permata",
          "verses": "17 Bait"
        },
        {
          "id": "paritta-metta",
          "number": 3,
          "titlePali": "Karaṇīya Mettā Sutta",
          "titleId": "Pancaran Cinta Kasih",
          "verses": "10 Bait"
        },
        {
          "id": "paritta-khandha",
          "number": 4,
          "titlePali": "Khandha Paritta",
          "titleId": "Perlindungan dari Bahaya",
          "verses": "8 Bait"
        },
        {
          "id": "paritta-mora",
          "number": 5,
          "titlePali": "Mora Paritta",
          "titleId": "Syair Burung Merak Emas",
          "verses": "4 Bait"
        },
        {
          "id": "paritta-dhajagga",
          "number": 6,
          "titlePali": "Dhajagga Paritta",
          "titleId": "Perlindungan Panji Kemenangan",
          "verses": "6 Bait"
        },
        {
          "id": "paritta-bojjhanga",
          "number": 7,
          "titlePali": "Bojjhaṅga Paritta",
          "titleId": "Tujuh Faktor Pencerahan",
          "verses": "7 Bait"
        },
        {
          "id": "sutta-dhammacakka",
          "number": 8,
          "titlePali": "Dhammacakkappavattana Sutta",
          "titleId": "Pemutaran Roda Dhamma",
          "verses": "19 Bagian"
        }
      ]
    },
    {
      "id": "dn",
      "uid": "dn-1",
      "nikaya": "Suttapiṭaka",
      "titlePali": "Dīghanikāya",
      "titleId": "Khotbah Panjang Sang Buddha (34 Sutta)",
      "desc": "Wacana agung tentang etika, meditasi jhana, sanggahan terhadap 62 pandangan salah, dan hari-hari terakhir Sang Buddha (Mahāparinibbāna).",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Khotbah Agung",
      "sections": [
        {
          "id": "dn-1",
          "number": 1,
          "titlePali": "Sīlakkhandhavaggapāḷi",
          "titleId": "Naskah Sīlakkhandhavaggapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "dn-2",
          "number": 2,
          "titlePali": "Mahāvaggapāḷi",
          "titleId": "Naskah Mahāvaggapāḷi",
          "verses": "Bagian 2"
        },
        {
          "id": "dn-3",
          "number": 3,
          "titlePali": "Pāthikavaggapāḷi",
          "titleId": "Naskah Pāthikavaggapāḷi",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "mn",
      "uid": "mn-1",
      "nikaya": "Suttapiṭaka",
      "titlePali": "Majjhimanikāya",
      "titleId": "Khotbah Menengah (152 Sutta)",
      "desc": "Ajaran filosofis mendalam, perumpamaan agung, dan instruksi meditasi Satipaṭṭhāna serta Ānāpānasati.",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Wacana Filosofis",
      "sections": [
        {
          "id": "mn-1",
          "number": 1,
          "titlePali": "Mūlapaṇṇāsapāḷi",
          "titleId": "Naskah Mūlapaṇṇāsapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "mn-2",
          "number": 2,
          "titlePali": "Majjhimapaṇṇāsapāḷi",
          "titleId": "Naskah Majjhimapaṇṇāsapāḷi",
          "verses": "Bagian 2"
        },
        {
          "id": "mn-3",
          "number": 3,
          "titlePali": "Uparipaṇṇāsapāḷi",
          "titleId": "Naskah Uparipaṇṇāsapāḷi",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "sn",
      "uid": "sn-1",
      "nikaya": "Suttapiṭaka",
      "titlePali": "Saṃyuttanikāya",
      "titleId": "Khotbah Tematis Berkait (56 Saṃyutta)",
      "desc": "Analisis mendalam mengenai 5 Gugusan (Khandha), 12 Indriya (Āyatana), Hukum Sebab-Musabab (Paṭiccasamuppāda), dan Jalan Mulia Berunsur Delapan.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Wacana Tematis",
      "sections": [
        {
          "id": "sn-1",
          "number": 1,
          "titlePali": "Sagāthāvaggo",
          "titleId": "Naskah Sagāthāvaggo",
          "verses": "Bagian 1"
        },
        {
          "id": "sn-2",
          "number": 2,
          "titlePali": "Nidānavaggo",
          "titleId": "Naskah Nidānavaggo",
          "verses": "Bagian 2"
        },
        {
          "id": "sn-3",
          "number": 3,
          "titlePali": "Khandhavaggo",
          "titleId": "Naskah Khandhavaggo",
          "verses": "Bagian 3"
        },
        {
          "id": "sn-4",
          "number": 4,
          "titlePali": "Saḷāyatanavaggo",
          "titleId": "Naskah Saḷāyatanavaggo",
          "verses": "Bagian 4"
        },
        {
          "id": "sn-5",
          "number": 5,
          "titlePali": "Mahāvaggo",
          "titleId": "Naskah Mahāvaggo",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "an",
      "uid": "an-1",
      "nikaya": "Suttapiṭaka",
      "titlePali": "Aṅguttaranikāya",
      "titleId": "Khotbah Angka Numerik (11 Nipāta)",
      "desc": "Kumpulan ribuan khotbah yang dikelompokkan secara numerik dari satu hingga sebelas faktor pencerahan dan kebajikan.",
      "vaggasCount": 11,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "11 Bagian",
      "coverTag": "Ajaran Numerik",
      "sections": [
        {
          "id": "an-1",
          "number": 1,
          "titlePali": "Ekakanipātapāḷi",
          "titleId": "Naskah Ekakanipātapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "an-2",
          "number": 2,
          "titlePali": "Dukanipātapāḷi",
          "titleId": "Naskah Dukanipātapāḷi",
          "verses": "Bagian 2"
        },
        {
          "id": "an-3",
          "number": 3,
          "titlePali": "Tikanipātapāḷi",
          "titleId": "Naskah Tikanipātapāḷi",
          "verses": "Bagian 3"
        },
        {
          "id": "an-4",
          "number": 4,
          "titlePali": "Catukkanipātapāḷi",
          "titleId": "Naskah Catukkanipātapāḷi",
          "verses": "Bagian 4"
        },
        {
          "id": "an-5",
          "number": 5,
          "titlePali": "Pañcakanipātapāḷi",
          "titleId": "Naskah Pañcakanipātapāḷi",
          "verses": "Bagian 5"
        },
        {
          "id": "an-6",
          "number": 6,
          "titlePali": "Chakkanipātapāḷi",
          "titleId": "Naskah Chakkanipātapāḷi",
          "verses": "Bagian 6"
        },
        {
          "id": "an-7",
          "number": 7,
          "titlePali": "Sattakanipātapāḷi",
          "titleId": "Naskah Sattakanipātapāḷi",
          "verses": "Bagian 7"
        },
        {
          "id": "an-8",
          "number": 8,
          "titlePali": "Aṭṭhakanipātapāḷi",
          "titleId": "Naskah Aṭṭhakanipātapāḷi",
          "verses": "Bagian 8"
        },
        {
          "id": "an-9",
          "number": 9,
          "titlePali": "Navakanipātapāḷi",
          "titleId": "Naskah Navakanipātapāḷi",
          "verses": "Bagian 9"
        },
        {
          "id": "an-10",
          "number": 10,
          "titlePali": "Dasakanipātapāḷi",
          "titleId": "Naskah Dasakanipātapāḷi",
          "verses": "Bagian 10"
        },
        {
          "id": "an-11",
          "number": 11,
          "titlePali": "Ekādasakanipātapāḷi",
          "titleId": "Naskah Ekādasakanipātapāḷi",
          "verses": "Bagian 11"
        }
      ]
    },
    {
      "id": "kn",
      "uid": "kn-khp",
      "nikaya": "Suttapiṭaka",
      "titlePali": "Khuddakanikāya",
      "titleId": "Koleksi Kitab Kecil & Puisi (20 Kitab)",
      "desc": "Memuat mutiara Dhammapada, syair para Arahat (Thera-Therīgāthā), kisah Jātaka, dan dialog Milindapañha.",
      "vaggasCount": 20,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "20 Bagian",
      "coverTag": "Sastra Kanonika",
      "sections": [
        {
          "id": "kn-khp",
          "number": 1,
          "titlePali": "Khuddakapāṭhapāḷi",
          "titleId": "Naskah Khuddakapāṭhapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "kn-dhp",
          "number": 2,
          "titlePali": "Dhammapadapāḷi",
          "titleId": "Naskah Dhammapadapāḷi",
          "verses": "Bagian 2"
        },
        {
          "id": "kn-ud",
          "number": 3,
          "titlePali": "Udānapāḷi",
          "titleId": "Naskah Udānapāḷi",
          "verses": "Bagian 3"
        },
        {
          "id": "kn-iti",
          "number": 4,
          "titlePali": "Itivuttakapāḷi",
          "titleId": "Naskah Itivuttakapāḷi",
          "verses": "Bagian 4"
        },
        {
          "id": "kn-snp",
          "number": 5,
          "titlePali": "Suttanipātapāḷi",
          "titleId": "Naskah Suttanipātapāḷi",
          "verses": "Bagian 5"
        },
        {
          "id": "kn-vv",
          "number": 6,
          "titlePali": "Vimānavatthupāḷi",
          "titleId": "Naskah Vimānavatthupāḷi",
          "verses": "Bagian 6"
        },
        {
          "id": "kn-pv",
          "number": 7,
          "titlePali": "Petavatthupāḷi",
          "titleId": "Naskah Petavatthupāḷi",
          "verses": "Bagian 7"
        },
        {
          "id": "kn-thag",
          "number": 8,
          "titlePali": "Theragāthāpāḷi",
          "titleId": "Naskah Theragāthāpāḷi",
          "verses": "Bagian 8"
        },
        {
          "id": "kn-thig",
          "number": 9,
          "titlePali": "Therīgāthāpāḷi",
          "titleId": "Naskah Therīgāthāpāḷi",
          "verses": "Bagian 9"
        },
        {
          "id": "kn-ap",
          "number": 10,
          "titlePali": "Therāpadānapāḷi",
          "titleId": "Naskah Therāpadānapāḷi",
          "verses": "Bagian 10"
        },
        {
          "id": "kn-thiap",
          "number": 11,
          "titlePali": "Therīapadānapāḷi",
          "titleId": "Naskah Therīapadānapāḷi",
          "verses": "Bagian 11"
        },
        {
          "id": "kn-bv",
          "number": 12,
          "titlePali": "Buddhavaṃsapāḷi",
          "titleId": "Naskah Buddhavaṃsapāḷi",
          "verses": "Bagian 12"
        },
        {
          "id": "kn-cp",
          "number": 13,
          "titlePali": "Cariyāpiṭakapāḷi",
          "titleId": "Naskah Cariyāpiṭakapāḷi",
          "verses": "Bagian 13"
        },
        {
          "id": "kn-jat",
          "number": 14,
          "titlePali": "Jātakapāḷi",
          "titleId": "Naskah Jātakapāḷi",
          "verses": "Bagian 14"
        },
        {
          "id": "kn-mn",
          "number": 15,
          "titlePali": "Mahāniddesapāḷi",
          "titleId": "Naskah Mahāniddesapāḷi",
          "verses": "Bagian 15"
        },
        {
          "id": "kn-nc",
          "number": 16,
          "titlePali": "Cūḷaniddesapāḷi",
          "titleId": "Naskah Cūḷaniddesapāḷi",
          "verses": "Bagian 16"
        },
        {
          "id": "kn-ps",
          "number": 17,
          "titlePali": "Paṭisambhidāmaggapāḷi",
          "titleId": "Naskah Paṭisambhidāmaggapāḷi",
          "verses": "Bagian 17"
        },
        {
          "id": "kn-mil",
          "number": 18,
          "titlePali": "Milindapañhapāḷi",
          "titleId": "Naskah Milindapañhapāḷi",
          "verses": "Bagian 18"
        },
        {
          "id": "kn-nett",
          "number": 19,
          "titlePali": "Nettippakaraṇapāḷi",
          "titleId": "Naskah Nettippakaraṇapāḷi",
          "verses": "Bagian 19"
        },
        {
          "id": "kn-petk",
          "number": 20,
          "titlePali": "Peṭakopadesapāḷi",
          "titleId": "Naskah Peṭakopadesapāḷi",
          "verses": "Bagian 20"
        }
      ]
    }
  ],
  "ap": [
    {
      "id": "ap-dhs",
      "uid": "ap-dhs-0",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Dhammasaṅgaṇīpāḷi",
      "titleId": "Klasifikasi Fenomena Kesadaran",
      "desc": "Peta komprehensif kesadaran (citta) dan faktor mental (cetasika).",
      "vaggasCount": 5,
      "isAvailableLocally": true,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Peta Fenomena",
      "sections": [
        {
          "id": "ap-dhs-0",
          "number": 1,
          "titlePali": "Mātikā",
          "titleId": "Naskah Mātikā",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-dhs-1",
          "number": 2,
          "titlePali": "1. Cittuppādakaṇḍaṃ",
          "titleId": "Naskah 1. Cittuppādakaṇḍaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "ap-dhs-2",
          "number": 3,
          "titlePali": "2. Rūpakaṇḍaṃ",
          "titleId": "Naskah 2. Rūpakaṇḍaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "ap-dhs-3",
          "number": 4,
          "titlePali": "3. Nikkhepakaṇḍaṃ",
          "titleId": "Naskah 3. Nikkhepakaṇḍaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "ap-dhs-4",
          "number": 5,
          "titlePali": "4. Aṭṭhakathākaṇḍaṃ",
          "titleId": "Naskah 4. Aṭṭhakathākaṇḍaṃ",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "ap-vbh",
      "uid": "ap-vbh-1",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Vibhaṅgapāḷi",
      "titleId": "Buku Pembedaan Realitas",
      "desc": "Analisis 18 pokok ajaran: agregat, indriya, kebenaran mulia, dll.",
      "vaggasCount": 18,
      "isAvailableLocally": true,
      "hasFullIndo": true,
      "badge": "18 Bagian",
      "coverTag": "Analisis Pembeda",
      "sections": [
        {
          "id": "ap-vbh-1",
          "number": 1,
          "titlePali": "1. Khandhavibhaṅgo",
          "titleId": "Naskah 1. Khandhavibhaṅgo",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-vbh-2",
          "number": 2,
          "titlePali": "2. Āyatanavibhaṅgo",
          "titleId": "Naskah 2. Āyatanavibhaṅgo",
          "verses": "Bagian 2"
        },
        {
          "id": "ap-vbh-3",
          "number": 3,
          "titlePali": "3. Dhātuvibhaṅgo",
          "titleId": "Naskah 3. Dhātuvibhaṅgo",
          "verses": "Bagian 3"
        },
        {
          "id": "ap-vbh-4",
          "number": 4,
          "titlePali": "4. Saccavibhaṅgo",
          "titleId": "Naskah 4. Saccavibhaṅgo",
          "verses": "Bagian 4"
        },
        {
          "id": "ap-vbh-5",
          "number": 5,
          "titlePali": "5. Indriyavibhaṅgo",
          "titleId": "Naskah 5. Indriyavibhaṅgo",
          "verses": "Bagian 5"
        },
        {
          "id": "ap-vbh-6",
          "number": 6,
          "titlePali": "6. Paṭiccasamuppādavibhaṅgo",
          "titleId": "Naskah 6. Paṭiccasamuppādavibhaṅgo",
          "verses": "Bagian 6"
        },
        {
          "id": "ap-vbh-7",
          "number": 7,
          "titlePali": "7. Satipaṭṭhānavibhaṅgo",
          "titleId": "Naskah 7. Satipaṭṭhānavibhaṅgo",
          "verses": "Bagian 7"
        },
        {
          "id": "ap-vbh-8",
          "number": 8,
          "titlePali": "8. Sammappadhānavibhaṅgo",
          "titleId": "Naskah 8. Sammappadhānavibhaṅgo",
          "verses": "Bagian 8"
        },
        {
          "id": "ap-vbh-9",
          "number": 9,
          "titlePali": "9. Iddhipādavibhaṅgo",
          "titleId": "Naskah 9. Iddhipādavibhaṅgo",
          "verses": "Bagian 9"
        },
        {
          "id": "ap-vbh-10",
          "number": 10,
          "titlePali": "10. Bojjhaṅgavibhaṅgo",
          "titleId": "Naskah 10. Bojjhaṅgavibhaṅgo",
          "verses": "Bagian 10"
        },
        {
          "id": "ap-vbh-11",
          "number": 11,
          "titlePali": "11. Maggaṅgavibhaṅgo",
          "titleId": "Naskah 11. Maggaṅgavibhaṅgo",
          "verses": "Bagian 11"
        },
        {
          "id": "ap-vbh-12",
          "number": 12,
          "titlePali": "12. Jhānavibhaṅgo",
          "titleId": "Naskah 12. Jhānavibhaṅgo",
          "verses": "Bagian 12"
        },
        {
          "id": "ap-vbh-13",
          "number": 13,
          "titlePali": "13. Appamaññāvibhaṅgo",
          "titleId": "Naskah 13. Appamaññāvibhaṅgo",
          "verses": "Bagian 13"
        },
        {
          "id": "ap-vbh-14",
          "number": 14,
          "titlePali": "14. Sikkhāpadavibhaṅgo",
          "titleId": "Naskah 14. Sikkhāpadavibhaṅgo",
          "verses": "Bagian 14"
        },
        {
          "id": "ap-vbh-15",
          "number": 15,
          "titlePali": "15. Paṭisambhidāvibhaṅgo",
          "titleId": "Naskah 15. Paṭisambhidāvibhaṅgo",
          "verses": "Bagian 15"
        },
        {
          "id": "ap-vbh-16",
          "number": 16,
          "titlePali": "16. Ñāṇavibhaṅgo",
          "titleId": "Naskah 16. Ñāṇavibhaṅgo",
          "verses": "Bagian 16"
        },
        {
          "id": "ap-vbh-17",
          "number": 17,
          "titlePali": "17. Khuddakavatthuvibhaṅgo",
          "titleId": "Naskah 17. Khuddakavatthuvibhaṅgo",
          "verses": "Bagian 17"
        },
        {
          "id": "ap-vbh-18",
          "number": 18,
          "titlePali": "18. Dhammahadayavibhaṅgo",
          "titleId": "Naskah 18. Dhammahadayavibhaṅgo",
          "verses": "Bagian 18"
        }
      ]
    },
    {
      "id": "ap-dhk",
      "uid": "ap-dhk-0",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Dhātukathāpāḷi",
      "titleId": "Wacana Unsur Realitas",
      "desc": "Kategori unsur realitas batin dan materi.",
      "vaggasCount": 15,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "15 Bagian",
      "coverTag": "Unsur Realitas",
      "sections": [
        {
          "id": "ap-dhk-0",
          "number": 1,
          "titlePali": "Uddeso",
          "titleId": "Naskah Uddeso",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-dhk-1",
          "number": 2,
          "titlePali": "1. Paṭhamanayo",
          "titleId": "Naskah 1. Paṭhamanayo",
          "verses": "Bagian 2"
        },
        {
          "id": "ap-dhk-2",
          "number": 3,
          "titlePali": "2. Dutiyanayo",
          "titleId": "Naskah 2. Dutiyanayo",
          "verses": "Bagian 3"
        },
        {
          "id": "ap-dhk-3",
          "number": 4,
          "titlePali": "3. Tatiyanayo",
          "titleId": "Naskah 3. Tatiyanayo",
          "verses": "Bagian 4"
        },
        {
          "id": "ap-dhk-4",
          "number": 5,
          "titlePali": "4. Catutthanayo",
          "titleId": "Naskah 4. Catutthanayo",
          "verses": "Bagian 5"
        },
        {
          "id": "ap-dhk-5",
          "number": 6,
          "titlePali": "5. Pañcamanayo",
          "titleId": "Naskah 5. Pañcamanayo",
          "verses": "Bagian 6"
        },
        {
          "id": "ap-dhk-6",
          "number": 7,
          "titlePali": "6. Chaṭṭhanayo",
          "titleId": "Naskah 6. Chaṭṭhanayo",
          "verses": "Bagian 7"
        },
        {
          "id": "ap-dhk-7",
          "number": 8,
          "titlePali": "7. Sattamanayo",
          "titleId": "Naskah 7. Sattamanayo",
          "verses": "Bagian 8"
        },
        {
          "id": "ap-dhk-8",
          "number": 9,
          "titlePali": "8. Aṭṭhamanayo",
          "titleId": "Naskah 8. Aṭṭhamanayo",
          "verses": "Bagian 9"
        },
        {
          "id": "ap-dhk-9",
          "number": 10,
          "titlePali": "9. Navamanayo",
          "titleId": "Naskah 9. Navamanayo",
          "verses": "Bagian 10"
        },
        {
          "id": "ap-dhk-10",
          "number": 11,
          "titlePali": "10. Dasamanayo",
          "titleId": "Naskah 10. Dasamanayo",
          "verses": "Bagian 11"
        },
        {
          "id": "ap-dhk-11",
          "number": 12,
          "titlePali": "11. Ekādasamanayo",
          "titleId": "Naskah 11. Ekādasamanayo",
          "verses": "Bagian 12"
        },
        {
          "id": "ap-dhk-12",
          "number": 13,
          "titlePali": "12. Dvādasamanayo",
          "titleId": "Naskah 12. Dvādasamanayo",
          "verses": "Bagian 13"
        },
        {
          "id": "ap-dhk-13",
          "number": 14,
          "titlePali": "13. Terasamanayo",
          "titleId": "Naskah 13. Terasamanayo",
          "verses": "Bagian 14"
        },
        {
          "id": "ap-dhk-14",
          "number": 15,
          "titlePali": "14. Cuddasamanayo",
          "titleId": "Naskah 14. Cuddasamanayo",
          "verses": "Bagian 15"
        }
      ]
    },
    {
      "id": "ap-pug",
      "uid": "ap-pug-1",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Puggalapaññattipāḷi",
      "titleId": "Deskripsi Karakter Manusia",
      "desc": "Tipologi kepribadian spiritual manusia berdasarkan kemajuan batin.",
      "vaggasCount": 2,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "2 Bagian",
      "coverTag": "Tipologi Manusia",
      "sections": [
        {
          "id": "ap-pug-1",
          "number": 1,
          "titlePali": "Mātikā",
          "titleId": "Naskah Mātikā",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-pug-2",
          "number": 2,
          "titlePali": "Niddeso",
          "titleId": "Naskah Niddeso",
          "verses": "Bagian 2"
        }
      ]
    },
    {
      "id": "ap-kvu",
      "uid": "ap-kvu-1",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Kathāvatthupāḷi",
      "titleId": "Poin-Poin Silang Pendapat",
      "desc": "Bantahan sistematis terhadap 218 pandangan menyimpang dari Konsili Asoka.",
      "vaggasCount": 31,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "31 Bagian",
      "coverTag": "Debat Doktrinal",
      "sections": [
        {
          "id": "ap-kvu-1",
          "number": 1,
          "titlePali": "1. Puggalakathā",
          "titleId": "Naskah 1. Puggalakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-kvu-2",
          "number": 2,
          "titlePali": "2. Parihānikathā",
          "titleId": "Naskah 2. Parihānikathā",
          "verses": "Bagian 2"
        },
        {
          "id": "ap-kvu-3",
          "number": 3,
          "titlePali": "3. Brahmacariyakathā",
          "titleId": "Naskah 3. Brahmacariyakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "ap-kvu-4",
          "number": 4,
          "titlePali": "4. Jahatikathā",
          "titleId": "Naskah 4. Jahatikathā",
          "verses": "Bagian 4"
        },
        {
          "id": "ap-kvu-5",
          "number": 5,
          "titlePali": "5. Sabbamatthītikathā",
          "titleId": "Naskah 5. Sabbamatthītikathā",
          "verses": "Bagian 5"
        },
        {
          "id": "ap-kvu-6",
          "number": 6,
          "titlePali": "6. Atītakkhandhādikathā",
          "titleId": "Naskah 6. Atītakkhandhādikathā",
          "verses": "Bagian 6"
        },
        {
          "id": "ap-kvu-7",
          "number": 7,
          "titlePali": "7. Ekaccaṃ atthītikathā",
          "titleId": "Naskah 7. Ekaccaṃ atthītikathā",
          "verses": "Bagian 7"
        },
        {
          "id": "ap-kvu-8",
          "number": 8,
          "titlePali": "8. Satipaṭṭhānakathā",
          "titleId": "Naskah 8. Satipaṭṭhānakathā",
          "verses": "Bagian 8"
        },
        {
          "id": "ap-kvu-9",
          "number": 9,
          "titlePali": "9. Hevatthikathā",
          "titleId": "Naskah 9. Hevatthikathā",
          "verses": "Bagian 9"
        },
        {
          "id": "ap-kvu-10",
          "number": 10,
          "titlePali": "2. Dutiyavaggo",
          "titleId": "Naskah 2. Dutiyavaggo",
          "verses": "Bagian 10"
        },
        {
          "id": "ap-kvu-11",
          "number": 11,
          "titlePali": "3. Tatiyavaggo",
          "titleId": "Naskah 3. Tatiyavaggo",
          "verses": "Bagian 11"
        },
        {
          "id": "ap-kvu-12",
          "number": 12,
          "titlePali": "4. Catutthavaggo",
          "titleId": "Naskah 4. Catutthavaggo",
          "verses": "Bagian 12"
        },
        {
          "id": "ap-kvu-13",
          "number": 13,
          "titlePali": "5. Pañcamavaggo",
          "titleId": "Naskah 5. Pañcamavaggo",
          "verses": "Bagian 13"
        },
        {
          "id": "ap-kvu-14",
          "number": 14,
          "titlePali": "6. Chaṭṭhavaggo",
          "titleId": "Naskah 6. Chaṭṭhavaggo",
          "verses": "Bagian 14"
        },
        {
          "id": "ap-kvu-15",
          "number": 15,
          "titlePali": "7. Sattamavaggo",
          "titleId": "Naskah 7. Sattamavaggo",
          "verses": "Bagian 15"
        },
        {
          "id": "ap-kvu-16",
          "number": 16,
          "titlePali": "8. Aṭṭhamavaggo",
          "titleId": "Naskah 8. Aṭṭhamavaggo",
          "verses": "Bagian 16"
        },
        {
          "id": "ap-kvu-17",
          "number": 17,
          "titlePali": "9. Navamavaggo",
          "titleId": "Naskah 9. Navamavaggo",
          "verses": "Bagian 17"
        },
        {
          "id": "ap-kvu-18",
          "number": 18,
          "titlePali": "10. Dasamavaggo",
          "titleId": "Naskah 10. Dasamavaggo",
          "verses": "Bagian 18"
        },
        {
          "id": "ap-kvu-19",
          "number": 19,
          "titlePali": "11. Ekādasamavaggo",
          "titleId": "Naskah 11. Ekādasamavaggo",
          "verses": "Bagian 19"
        },
        {
          "id": "ap-kvu-20",
          "number": 20,
          "titlePali": "12. Dvādasamavaggo",
          "titleId": "Naskah 12. Dvādasamavaggo",
          "verses": "Bagian 20"
        },
        {
          "id": "ap-kvu-21",
          "number": 21,
          "titlePali": "13. Terasamavaggo",
          "titleId": "Naskah 13. Terasamavaggo",
          "verses": "Bagian 21"
        },
        {
          "id": "ap-kvu-22",
          "number": 22,
          "titlePali": "14. Cuddasamavaggo",
          "titleId": "Naskah 14. Cuddasamavaggo",
          "verses": "Bagian 22"
        },
        {
          "id": "ap-kvu-23",
          "number": 23,
          "titlePali": "15. Pannarasamavaggo",
          "titleId": "Naskah 15. Pannarasamavaggo",
          "verses": "Bagian 23"
        },
        {
          "id": "ap-kvu-24",
          "number": 24,
          "titlePali": "16. Soḷasamavaggo",
          "titleId": "Naskah 16. Soḷasamavaggo",
          "verses": "Bagian 24"
        },
        {
          "id": "ap-kvu-25",
          "number": 25,
          "titlePali": "17. Sattarasamavaggo",
          "titleId": "Naskah 17. Sattarasamavaggo",
          "verses": "Bagian 25"
        },
        {
          "id": "ap-kvu-26",
          "number": 26,
          "titlePali": "18. Aṭṭhārasamavaggo",
          "titleId": "Naskah 18. Aṭṭhārasamavaggo",
          "verses": "Bagian 26"
        },
        {
          "id": "ap-kvu-27",
          "number": 27,
          "titlePali": "19. Ekūnavīsatimavaggo",
          "titleId": "Naskah 19. Ekūnavīsatimavaggo",
          "verses": "Bagian 27"
        },
        {
          "id": "ap-kvu-28",
          "number": 28,
          "titlePali": "20. Vīsatimavaggo",
          "titleId": "Naskah 20. Vīsatimavaggo",
          "verses": "Bagian 28"
        },
        {
          "id": "ap-kvu-29",
          "number": 29,
          "titlePali": "21. Ekavīsatimavaggo",
          "titleId": "Naskah 21. Ekavīsatimavaggo",
          "verses": "Bagian 29"
        },
        {
          "id": "ap-kvu-30",
          "number": 30,
          "titlePali": "22. Bāvīsatimavaggo",
          "titleId": "Naskah 22. Bāvīsatimavaggo",
          "verses": "Bagian 30"
        },
        {
          "id": "ap-kvu-31",
          "number": 31,
          "titlePali": "23. Tevīsatimavaggo",
          "titleId": "Naskah 23. Tevīsatimavaggo",
          "verses": "Bagian 31"
        }
      ]
    },
    {
      "id": "ap-yam",
      "uid": "ap-yam-1",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Yamakapāḷi",
      "titleId": "Kitab Pasangan Logika",
      "desc": "Penerapan logika dialektika berpasangan untuk memverifikasi realitas.",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Dialektika Pasangan",
      "sections": [
        {
          "id": "ap-yam-1",
          "number": 1,
          "titlePali": "Yamakapāḷi-1",
          "titleId": "Naskah Yamakapāḷi-1",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-yam-2",
          "number": 2,
          "titlePali": "Yamakapāḷi-2",
          "titleId": "Naskah Yamakapāḷi-2",
          "verses": "Bagian 2"
        },
        {
          "id": "ap-yam-3",
          "number": 3,
          "titlePali": "Yamakapāḷi-3",
          "titleId": "Naskah Yamakapāḷi-3",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "ap-pat",
      "uid": "ap-pat-1",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Paṭṭhānapāḷi",
      "titleId": "Mahāpakaraṇa: 24 Hubungan Kondisional",
      "desc": "Puncak Abhidhamma yang memaparkan 24 hukum relasi kausalitas semesta.",
      "vaggasCount": 5,
      "isAvailableLocally": true,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Kausalitas Mutlak",
      "sections": [
        {
          "id": "ap-pat-1",
          "number": 1,
          "titlePali": "Paṭṭhānapāḷi-1",
          "titleId": "Naskah Paṭṭhānapāḷi-1",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-pat-2",
          "number": 2,
          "titlePali": "Paṭṭhānapāḷi-2",
          "titleId": "Naskah Paṭṭhānapāḷi-2",
          "verses": "Bagian 2"
        },
        {
          "id": "ap-pat-3",
          "number": 3,
          "titlePali": "Paṭṭhānapāḷi-3",
          "titleId": "Naskah Paṭṭhānapāḷi-3",
          "verses": "Bagian 3"
        },
        {
          "id": "ap-pat-4",
          "number": 4,
          "titlePali": "Paṭṭhānapāḷi-4",
          "titleId": "Naskah Paṭṭhānapāḷi-4",
          "verses": "Bagian 4"
        },
        {
          "id": "ap-pat-5",
          "number": 5,
          "titlePali": "Paṭṭhānapāḷi-5",
          "titleId": "Naskah Paṭṭhānapāḷi-5",
          "verses": "Bagian 5"
        }
      ]
    }
  ],
  "atta-vp": [
    {
      "id": "atta-vp-prj",
      "uid": "atta-vp-prj-1",
      "nikaya": "Vinayapiṭaka (Aṭṭhakathā)",
      "titlePali": "Pārājikakaṇḍa-aṭṭhakathā",
      "titleId": "Naskah Pārājikakaṇḍa-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pārājikakaṇḍa-aṭṭhakathā.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-vp-prj-1",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-vp-prj-2",
          "number": 2,
          "titlePali": "Bāhiranidānakathā",
          "titleId": "Naskah Bāhiranidānakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-vp-prj-3",
          "number": 3,
          "titlePali": "Verañjakaṇḍavaṇṇanā",
          "titleId": "Naskah Verañjakaṇḍavaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-vp-prj-4",
          "number": 4,
          "titlePali": "1. Pārājikakaṇḍaṃ",
          "titleId": "Naskah 1. Pārājikakaṇḍaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-vp-prj-5",
          "number": 5,
          "titlePali": "Pārājikakaṇḍa-aṭṭhakathā (dutiyo bhāgo)",
          "titleId": "Naskah Pārājikakaṇḍa-aṭṭhakathā (dutiyo bhāgo)",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "atta-vp-pct",
      "uid": "atta-vp-pct-5",
      "nikaya": "Vinayapiṭaka (Aṭṭhakathā)",
      "titlePali": "Pācittiya-aṭṭhakathā",
      "titleId": "Naskah Pācittiya-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pācittiya-aṭṭhakathā.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-vp-pct-5",
          "number": 1,
          "titlePali": "5. Pācittiyakaṇḍaṃ",
          "titleId": "Naskah 5. Pācittiyakaṇḍaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-vp-pct-6",
          "number": 2,
          "titlePali": "6. Pāṭidesanīyakaṇḍaṃ",
          "titleId": "Naskah 6. Pāṭidesanīyakaṇḍaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-vp-pct-7",
          "number": 3,
          "titlePali": "7. Sekhiyakaṇḍaṃ",
          "titleId": "Naskah 7. Sekhiyakaṇḍaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-vp-pct-8",
          "number": 4,
          "titlePali": "8. Sattādhikaraṇasamathā",
          "titleId": "Naskah 8. Sattādhikaraṇasamathā",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-vp-pct-8a",
          "number": 5,
          "titlePali": "Bhikkhunīvibhaṅgavaṇṇanā",
          "titleId": "Naskah Bhikkhunīvibhaṅgavaṇṇanā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "atta-vp-mv",
      "uid": "atta-vp-mv-1",
      "nikaya": "Vinayapiṭaka (Aṭṭhakathā)",
      "titlePali": "Mahāvagga-aṭṭhakathā",
      "titleId": "Naskah Mahāvagga-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Mahāvagga-aṭṭhakathā.",
      "vaggasCount": 10,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "10 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-vp-mv-1",
          "number": 1,
          "titlePali": "1. Mahākhandhakaṃ",
          "titleId": "Naskah 1. Mahākhandhakaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-vp-mv-2",
          "number": 2,
          "titlePali": "2. Uposathakkhandhakaṃ",
          "titleId": "Naskah 2. Uposathakkhandhakaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-vp-mv-3",
          "number": 3,
          "titlePali": "3. Vassūpanāyikakkhandhakaṃ",
          "titleId": "Naskah 3. Vassūpanāyikakkhandhakaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-vp-mv-4",
          "number": 4,
          "titlePali": "4. Pavāraṇākkhandhakaṃ",
          "titleId": "Naskah 4. Pavāraṇākkhandhakaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-vp-mv-5",
          "number": 5,
          "titlePali": "5. Cammakkhandhakaṃ",
          "titleId": "Naskah 5. Cammakkhandhakaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-vp-mv-6",
          "number": 6,
          "titlePali": "6. Bhesajjakkhandhakaṃ",
          "titleId": "Naskah 6. Bhesajjakkhandhakaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "atta-vp-mv-7",
          "number": 7,
          "titlePali": "7. Kathinakkhandhakaṃ",
          "titleId": "Naskah 7. Kathinakkhandhakaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "atta-vp-mv-8",
          "number": 8,
          "titlePali": "8. Cīvarakkhandhakaṃ",
          "titleId": "Naskah 8. Cīvarakkhandhakaṃ",
          "verses": "Bagian 8"
        },
        {
          "id": "atta-vp-mv-9",
          "number": 9,
          "titlePali": "9. Campeyyakkhandhakaṃ",
          "titleId": "Naskah 9. Campeyyakkhandhakaṃ",
          "verses": "Bagian 9"
        },
        {
          "id": "atta-vp-mv-10",
          "number": 10,
          "titlePali": "10. Kosambakakkhandhakaṃ",
          "titleId": "Naskah 10. Kosambakakkhandhakaṃ",
          "verses": "Bagian 10"
        }
      ]
    },
    {
      "id": "atta-vp-cv",
      "uid": "atta-vp-cv-1",
      "nikaya": "Vinayapiṭaka (Aṭṭhakathā)",
      "titlePali": "Cūḷavagga-aṭṭhakathā",
      "titleId": "Naskah Cūḷavagga-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Cūḷavagga-aṭṭhakathā.",
      "vaggasCount": 12,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "12 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-vp-cv-1",
          "number": 1,
          "titlePali": "1. Kammakkhandhakaṃ",
          "titleId": "Naskah 1. Kammakkhandhakaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-vp-cv-2",
          "number": 2,
          "titlePali": "2. Pārivāsikakkhandhakaṃ",
          "titleId": "Naskah 2. Pārivāsikakkhandhakaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-vp-cv-3",
          "number": 3,
          "titlePali": "3. Samuccayakkhandhakaṃ",
          "titleId": "Naskah 3. Samuccayakkhandhakaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-vp-cv-4",
          "number": 4,
          "titlePali": "4. Samathakkhandhakaṃ",
          "titleId": "Naskah 4. Samathakkhandhakaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-vp-cv-5",
          "number": 5,
          "titlePali": "5. Khuddakavatthukkhandhakaṃ",
          "titleId": "Naskah 5. Khuddakavatthukkhandhakaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-vp-cv-6",
          "number": 6,
          "titlePali": "6. Senāsanakkhandhakaṃ",
          "titleId": "Naskah 6. Senāsanakkhandhakaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "atta-vp-cv-7",
          "number": 7,
          "titlePali": "7. Saṅghabhedakakkhandhakaṃ",
          "titleId": "Naskah 7. Saṅghabhedakakkhandhakaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "atta-vp-cv-8",
          "number": 8,
          "titlePali": "8. Vattakkhandhakaṃ",
          "titleId": "Naskah 8. Vattakkhandhakaṃ",
          "verses": "Bagian 8"
        },
        {
          "id": "atta-vp-cv-9",
          "number": 9,
          "titlePali": "9. Pātimokkhaṭṭhapanakkhandhakaṃ",
          "titleId": "Naskah 9. Pātimokkhaṭṭhapanakkhandhakaṃ",
          "verses": "Bagian 9"
        },
        {
          "id": "atta-vp-cv-10",
          "number": 10,
          "titlePali": "10. Bhikkhunikkhandhakaṃ",
          "titleId": "Naskah 10. Bhikkhunikkhandhakaṃ",
          "verses": "Bagian 10"
        },
        {
          "id": "atta-vp-cv-11",
          "number": 11,
          "titlePali": "11. Pañcasatikakkhandhakaṃ",
          "titleId": "Naskah 11. Pañcasatikakkhandhakaṃ",
          "verses": "Bagian 11"
        },
        {
          "id": "atta-vp-cv-12",
          "number": 12,
          "titlePali": "12. Sattasatikakkhandhakaṃ",
          "titleId": "Naskah 12. Sattasatikakkhandhakaṃ",
          "verses": "Bagian 12"
        }
      ]
    },
    {
      "id": "atta-vp-pv",
      "uid": "atta-vp-pv-1",
      "nikaya": "Vinayapiṭaka (Aṭṭhakathā)",
      "titlePali": "Parivāra-aṭṭhakathā",
      "titleId": "Naskah Parivāra-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Parivāra-aṭṭhakathā.",
      "vaggasCount": 18,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "18 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-vp-pv-1",
          "number": 1,
          "titlePali": "Soḷasamahāvāro",
          "titleId": "Naskah Soḷasamahāvāro",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-vp-pv-2",
          "number": 2,
          "titlePali": "Samuṭṭhānasīsavaṇṇanā",
          "titleId": "Naskah Samuṭṭhānasīsavaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-vp-pv-3",
          "number": 3,
          "titlePali": "Antarapeyyālaṃ",
          "titleId": "Naskah Antarapeyyālaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-vp-pv-4",
          "number": 4,
          "titlePali": "Khandhakapucchāvāro",
          "titleId": "Naskah Khandhakapucchāvāro",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-vp-pv-5",
          "number": 5,
          "titlePali": "Ekuttarikanayo",
          "titleId": "Naskah Ekuttarikanayo",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-vp-pv-6",
          "number": 6,
          "titlePali": "Uposathādipucchāvissajjanā",
          "titleId": "Naskah Uposathādipucchāvissajjanā",
          "verses": "Bagian 6"
        },
        {
          "id": "atta-vp-pv-7",
          "number": 7,
          "titlePali": "Paṭhamagāthāsaṅgaṇikaṃ",
          "titleId": "Naskah Paṭhamagāthāsaṅgaṇikaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "atta-vp-pv-8",
          "number": 8,
          "titlePali": "Adhikaraṇabhedaṃ",
          "titleId": "Naskah Adhikaraṇabhedaṃ",
          "verses": "Bagian 8"
        },
        {
          "id": "atta-vp-pv-9",
          "number": 9,
          "titlePali": "Dutiyagāthāsaṅgaṇikaṃ",
          "titleId": "Naskah Dutiyagāthāsaṅgaṇikaṃ",
          "verses": "Bagian 9"
        },
        {
          "id": "atta-vp-pv-10",
          "number": 10,
          "titlePali": "Codanākaṇḍaṃ",
          "titleId": "Naskah Codanākaṇḍaṃ",
          "verses": "Bagian 10"
        },
        {
          "id": "atta-vp-pv-11",
          "number": 11,
          "titlePali": "Cūḷasaṅgāmo",
          "titleId": "Naskah Cūḷasaṅgāmo",
          "verses": "Bagian 11"
        },
        {
          "id": "atta-vp-pv-12",
          "number": 12,
          "titlePali": "Mahāsaṅgāmo",
          "titleId": "Naskah Mahāsaṅgāmo",
          "verses": "Bagian 12"
        },
        {
          "id": "atta-vp-pv-13",
          "number": 13,
          "titlePali": "Kathinabhedaṃ",
          "titleId": "Naskah Kathinabhedaṃ",
          "verses": "Bagian 13"
        },
        {
          "id": "atta-vp-pv-14",
          "number": 14,
          "titlePali": "Upālipañcakaṃ",
          "titleId": "Naskah Upālipañcakaṃ",
          "verses": "Bagian 14"
        },
        {
          "id": "atta-vp-pv-15",
          "number": 15,
          "titlePali": "Āpattisamuṭṭhānavaṇṇanā",
          "titleId": "Naskah Āpattisamuṭṭhānavaṇṇanā",
          "verses": "Bagian 15"
        },
        {
          "id": "atta-vp-pv-16",
          "number": 16,
          "titlePali": "Aparadutiyagāthāsaṅgaṇikaṃ",
          "titleId": "Naskah Aparadutiyagāthāsaṅgaṇikaṃ",
          "verses": "Bagian 16"
        },
        {
          "id": "atta-vp-pv-17",
          "number": 17,
          "titlePali": "Sedamocanagāthā",
          "titleId": "Naskah Sedamocanagāthā",
          "verses": "Bagian 17"
        },
        {
          "id": "atta-vp-pv-18",
          "number": 18,
          "titlePali": "Pañcavaggo",
          "titleId": "Naskah Pañcavaggo",
          "verses": "Bagian 18"
        }
      ]
    }
  ],
  "atta-sp": [
    {
      "id": "atta-dn",
      "uid": "atta-dn-1",
      "nikaya": "Suttapiṭaka (Aṭṭhakathā)",
      "titlePali": "Dīghanikāya (Aṭṭhakathā)",
      "titleId": "Naskah Dīghanikāya (Aṭṭhakathā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dīghanikāya (Aṭṭhakathā).",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-dn-1",
          "number": 1,
          "titlePali": "Sīlakkhandhavaggaṭṭhakathā",
          "titleId": "Naskah Sīlakkhandhavaggaṭṭhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-dn-2",
          "number": 2,
          "titlePali": "Mahāvaggaṭṭhakathā",
          "titleId": "Naskah Mahāvaggaṭṭhakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-dn-3",
          "number": 3,
          "titlePali": "Pāthikavaggaṭṭhakathā",
          "titleId": "Naskah Pāthikavaggaṭṭhakathā",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "atta-mn",
      "uid": "atta-mn-1",
      "nikaya": "Suttapiṭaka (Aṭṭhakathā)",
      "titlePali": "Majjhimanikāya (Aṭṭhakathā)",
      "titleId": "Naskah Majjhimanikāya (Aṭṭhakathā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Majjhimanikāya (Aṭṭhakathā).",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-mn-1",
          "number": 1,
          "titlePali": "Mūlapaṇṇāsa-aṭṭhakathā",
          "titleId": "Naskah Mūlapaṇṇāsa-aṭṭhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-mn-2",
          "number": 2,
          "titlePali": "Majjhimapaṇṇāsa-aṭṭhakathā",
          "titleId": "Naskah Majjhimapaṇṇāsa-aṭṭhakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-mn-3",
          "number": 3,
          "titlePali": "Uparipaṇṇāsa-aṭṭhakathā",
          "titleId": "Naskah Uparipaṇṇāsa-aṭṭhakathā",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "atta-sn",
      "uid": "atta-sn-1",
      "nikaya": "Suttapiṭaka (Aṭṭhakathā)",
      "titlePali": "Saṃyuttanikāya (Aṭṭhakathā)",
      "titleId": "Naskah Saṃyuttanikāya (Aṭṭhakathā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Saṃyuttanikāya (Aṭṭhakathā).",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-sn-1",
          "number": 1,
          "titlePali": "Sagāthāvagga-aṭṭhakathā",
          "titleId": "Naskah Sagāthāvagga-aṭṭhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-sn-2",
          "number": 2,
          "titlePali": "Nidānavagga-aṭṭhakathā",
          "titleId": "Naskah Nidānavagga-aṭṭhakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-sn-3",
          "number": 3,
          "titlePali": "Khandhavagga-aṭṭhakathā",
          "titleId": "Naskah Khandhavagga-aṭṭhakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-sn-4",
          "number": 4,
          "titlePali": "Saḷāyatanavagga-aṭṭhakathā",
          "titleId": "Naskah Saḷāyatanavagga-aṭṭhakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-sn-5",
          "number": 5,
          "titlePali": "Mahāvagga-aṭṭhakathā",
          "titleId": "Naskah Mahāvagga-aṭṭhakathā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "atta-an",
      "uid": "atta-an-1",
      "nikaya": "Suttapiṭaka (Aṭṭhakathā)",
      "titlePali": "Aṅguttaranikāya (Aṭṭhakathā)",
      "titleId": "Naskah Aṅguttaranikāya (Aṭṭhakathā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Aṅguttaranikāya (Aṭṭhakathā).",
      "vaggasCount": 11,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "11 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-an-1",
          "number": 1,
          "titlePali": "Ekakanipāta-aṭṭhakathā",
          "titleId": "Naskah Ekakanipāta-aṭṭhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-an-2",
          "number": 2,
          "titlePali": "Dukanipāta-aṭṭhakathā",
          "titleId": "Naskah Dukanipāta-aṭṭhakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-an-3",
          "number": 3,
          "titlePali": "Tikanipāta-aṭṭhakathā",
          "titleId": "Naskah Tikanipāta-aṭṭhakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-an-4",
          "number": 4,
          "titlePali": "Catukkanipāta-aṭṭhakathā",
          "titleId": "Naskah Catukkanipāta-aṭṭhakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-an-5",
          "number": 5,
          "titlePali": "Pañcakanipāta-aṭṭhakathā",
          "titleId": "Naskah Pañcakanipāta-aṭṭhakathā",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-an-6",
          "number": 6,
          "titlePali": "Chakkanipāta-aṭṭhakathā",
          "titleId": "Naskah Chakkanipāta-aṭṭhakathā",
          "verses": "Bagian 6"
        },
        {
          "id": "atta-an-7",
          "number": 7,
          "titlePali": "Sattakanipāta-aṭṭhakathā",
          "titleId": "Naskah Sattakanipāta-aṭṭhakathā",
          "verses": "Bagian 7"
        },
        {
          "id": "atta-an-8",
          "number": 8,
          "titlePali": "Aṭṭhakanipāta-aṭṭhakathā",
          "titleId": "Naskah Aṭṭhakanipāta-aṭṭhakathā",
          "verses": "Bagian 8"
        },
        {
          "id": "atta-an-9",
          "number": 9,
          "titlePali": "Navakanipāta-aṭṭhakathā",
          "titleId": "Naskah Navakanipāta-aṭṭhakathā",
          "verses": "Bagian 9"
        },
        {
          "id": "atta-an-10",
          "number": 10,
          "titlePali": "Dasakanipāta-aṭṭhakathā",
          "titleId": "Naskah Dasakanipāta-aṭṭhakathā",
          "verses": "Bagian 10"
        },
        {
          "id": "atta-an-11",
          "number": 11,
          "titlePali": "Ekādasakanipāta-aṭṭhakathā",
          "titleId": "Naskah Ekādasakanipāta-aṭṭhakathā",
          "verses": "Bagian 11"
        }
      ]
    },
    {
      "id": "atta-kn",
      "uid": "atta-kn-khp",
      "nikaya": "Suttapiṭaka (Aṭṭhakathā)",
      "titlePali": "Khuddakanikāya (Aṭṭhakathā)",
      "titleId": "Naskah Khuddakanikāya (Aṭṭhakathā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Khuddakanikāya (Aṭṭhakathā).",
      "vaggasCount": 17,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "17 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-kn-khp",
          "number": 1,
          "titlePali": "Khuddakapāṭha-aṭṭhakathā",
          "titleId": "Naskah Khuddakapāṭha-aṭṭhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-kn-dhp",
          "number": 2,
          "titlePali": "Dhammapada-aṭṭhakathā",
          "titleId": "Naskah Dhammapada-aṭṭhakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-kn-ud",
          "number": 3,
          "titlePali": "Udāna-aṭṭhakathā",
          "titleId": "Naskah Udāna-aṭṭhakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-kn-iti",
          "number": 4,
          "titlePali": "Itivuttaka-aṭṭhakathā",
          "titleId": "Naskah Itivuttaka-aṭṭhakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-kn-snp",
          "number": 5,
          "titlePali": "Suttanipāta-aṭṭhakathā",
          "titleId": "Naskah Suttanipāta-aṭṭhakathā",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-kn-vv",
          "number": 6,
          "titlePali": "Vimānavatthu-aṭṭhakathā",
          "titleId": "Naskah Vimānavatthu-aṭṭhakathā",
          "verses": "Bagian 6"
        },
        {
          "id": "atta-kn-pv",
          "number": 7,
          "titlePali": "Petavatthu-aṭṭhakathā",
          "titleId": "Naskah Petavatthu-aṭṭhakathā",
          "verses": "Bagian 7"
        },
        {
          "id": "atta-kn-thag",
          "number": 8,
          "titlePali": "Theragāthā-aṭṭhakathā",
          "titleId": "Naskah Theragāthā-aṭṭhakathā",
          "verses": "Bagian 8"
        },
        {
          "id": "atta-kn-thig",
          "number": 9,
          "titlePali": "Therīgāthā-aṭṭhakathā",
          "titleId": "Naskah Therīgāthā-aṭṭhakathā",
          "verses": "Bagian 9"
        },
        {
          "id": "atta-kn-ap",
          "number": 10,
          "titlePali": "Apadāna-aṭṭhakathā",
          "titleId": "Naskah Apadāna-aṭṭhakathā",
          "verses": "Bagian 10"
        },
        {
          "id": "atta-kn-bv",
          "number": 11,
          "titlePali": "Buddhavaṃsa-aṭṭhakathā",
          "titleId": "Naskah Buddhavaṃsa-aṭṭhakathā",
          "verses": "Bagian 11"
        },
        {
          "id": "atta-kn-cp",
          "number": 12,
          "titlePali": "Cariyāpiṭaka-aṭṭhakathā",
          "titleId": "Naskah Cariyāpiṭaka-aṭṭhakathā",
          "verses": "Bagian 12"
        },
        {
          "id": "atta-kn-jat",
          "number": 13,
          "titlePali": "Jātaka-aṭṭhakathā",
          "titleId": "Naskah Jātaka-aṭṭhakathā",
          "verses": "Bagian 13"
        },
        {
          "id": "atta-kn-mn",
          "number": 14,
          "titlePali": "Mahāniddesa-aṭṭhakathā",
          "titleId": "Naskah Mahāniddesa-aṭṭhakathā",
          "verses": "Bagian 14"
        },
        {
          "id": "atta-kn-nc",
          "number": 15,
          "titlePali": "Cūḷaniddesa-aṭṭhakathā",
          "titleId": "Naskah Cūḷaniddesa-aṭṭhakathā",
          "verses": "Bagian 15"
        },
        {
          "id": "atta-kn-ps",
          "number": 16,
          "titlePali": "Paṭisambhidāmagga-aṭṭhakathā",
          "titleId": "Naskah Paṭisambhidāmagga-aṭṭhakathā",
          "verses": "Bagian 16"
        },
        {
          "id": "atta-kn-nett",
          "number": 17,
          "titlePali": "Nettippakaraṇa-aṭṭhakathā",
          "titleId": "Naskah Nettippakaraṇa-aṭṭhakathā",
          "verses": "Bagian 17"
        }
      ]
    }
  ],
  "atta-ap": [
    {
      "id": "atta-ap-dhs",
      "uid": "atta-ap-dhs-0",
      "nikaya": "Abhidhammapiṭaka (Aṭṭhakathā)",
      "titlePali": "Dhammasaṅgaṇi-aṭṭhakathā",
      "titleId": "Naskah Dhammasaṅgaṇi-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dhammasaṅgaṇi-aṭṭhakathā.",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-ap-dhs-0",
          "number": 1,
          "titlePali": "Aṭṭhasālinī nāma",
          "titleId": "Naskah Aṭṭhasālinī nāma",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-ap-dhs-0a",
          "number": 2,
          "titlePali": "Sumedhakathā",
          "titleId": "Naskah Sumedhakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-ap-dhs-1",
          "number": 3,
          "titlePali": "1. Cittuppādakaṇḍo",
          "titleId": "Naskah 1. Cittuppādakaṇḍo",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-ap-dhs-2",
          "number": 4,
          "titlePali": "2. Rūpakaṇḍo",
          "titleId": "Naskah 2. Rūpakaṇḍo",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-ap-dhs-3",
          "number": 5,
          "titlePali": "3. Nikkhepakaṇḍo",
          "titleId": "Naskah 3. Nikkhepakaṇḍo",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-ap-dhs-4",
          "number": 6,
          "titlePali": "4. Aṭṭhakathākaṇḍo",
          "titleId": "Naskah 4. Aṭṭhakathākaṇḍo",
          "verses": "Bagian 6"
        }
      ]
    },
    {
      "id": "atta-ap-vbh",
      "uid": "atta-ap-vbh-0",
      "nikaya": "Abhidhammapiṭaka (Aṭṭhakathā)",
      "titlePali": "Sammohavinodanī-aṭṭhakathā",
      "titleId": "Naskah Sammohavinodanī-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Sammohavinodanī-aṭṭhakathā.",
      "vaggasCount": 19,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "19 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-ap-vbh-0",
          "number": 1,
          "titlePali": "Sammohavinodanī nāma",
          "titleId": "Naskah Sammohavinodanī nāma",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-ap-vbh-1",
          "number": 2,
          "titlePali": "1. Khandhavibhaṅgo",
          "titleId": "Naskah 1. Khandhavibhaṅgo",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-ap-vbh-2",
          "number": 3,
          "titlePali": "2. Āyatanavibhaṅgo",
          "titleId": "Naskah 2. Āyatanavibhaṅgo",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-ap-vbh-3",
          "number": 4,
          "titlePali": "3. Dhātuvibhaṅgo",
          "titleId": "Naskah 3. Dhātuvibhaṅgo",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-ap-vbh-4",
          "number": 5,
          "titlePali": "4. Saccavibhaṅgo",
          "titleId": "Naskah 4. Saccavibhaṅgo",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-ap-vbh-5",
          "number": 6,
          "titlePali": "5. Indriyavibhaṅgo",
          "titleId": "Naskah 5. Indriyavibhaṅgo",
          "verses": "Bagian 6"
        },
        {
          "id": "atta-ap-vbh-6",
          "number": 7,
          "titlePali": "6. Paṭiccasamuppādavibhaṅgo",
          "titleId": "Naskah 6. Paṭiccasamuppādavibhaṅgo",
          "verses": "Bagian 7"
        },
        {
          "id": "atta-ap-vbh-7",
          "number": 8,
          "titlePali": "7. Satipaṭṭhānavibhaṅgo",
          "titleId": "Naskah 7. Satipaṭṭhānavibhaṅgo",
          "verses": "Bagian 8"
        },
        {
          "id": "atta-ap-vbh-8",
          "number": 9,
          "titlePali": "8. Sammappadhānavibhaṅgo",
          "titleId": "Naskah 8. Sammappadhānavibhaṅgo",
          "verses": "Bagian 9"
        },
        {
          "id": "atta-ap-vbh-9",
          "number": 10,
          "titlePali": "9. Iddhipādavibhaṅgo",
          "titleId": "Naskah 9. Iddhipādavibhaṅgo",
          "verses": "Bagian 10"
        },
        {
          "id": "atta-ap-vbh-10",
          "number": 11,
          "titlePali": "10. Bojjhaṅgavibhaṅgo",
          "titleId": "Naskah 10. Bojjhaṅgavibhaṅgo",
          "verses": "Bagian 11"
        },
        {
          "id": "atta-ap-vbh-11",
          "number": 12,
          "titlePali": "11. Maggaṅgavibhaṅgo",
          "titleId": "Naskah 11. Maggaṅgavibhaṅgo",
          "verses": "Bagian 12"
        },
        {
          "id": "atta-ap-vbh-12",
          "number": 13,
          "titlePali": "12. Jhānavibhaṅgo",
          "titleId": "Naskah 12. Jhānavibhaṅgo",
          "verses": "Bagian 13"
        },
        {
          "id": "atta-ap-vbh-13",
          "number": 14,
          "titlePali": "13. Appamaññāvibhaṅgo",
          "titleId": "Naskah 13. Appamaññāvibhaṅgo",
          "verses": "Bagian 14"
        },
        {
          "id": "atta-ap-vbh-14",
          "number": 15,
          "titlePali": "14. Sikkhāpadavibhaṅgo",
          "titleId": "Naskah 14. Sikkhāpadavibhaṅgo",
          "verses": "Bagian 15"
        },
        {
          "id": "atta-ap-vbh-15",
          "number": 16,
          "titlePali": "15. Paṭisambhidāvibhaṅgo",
          "titleId": "Naskah 15. Paṭisambhidāvibhaṅgo",
          "verses": "Bagian 16"
        },
        {
          "id": "atta-ap-vbh-16",
          "number": 17,
          "titlePali": "16. Ñāṇavibhaṅgo",
          "titleId": "Naskah 16. Ñāṇavibhaṅgo",
          "verses": "Bagian 17"
        },
        {
          "id": "atta-ap-vbh-17",
          "number": 18,
          "titlePali": "17. Khuddakavatthuvibhaṅgo",
          "titleId": "Naskah 17. Khuddakavatthuvibhaṅgo",
          "verses": "Bagian 18"
        },
        {
          "id": "atta-ap-vbh-18",
          "number": 19,
          "titlePali": "18. Dhammahadayavibhaṅgo",
          "titleId": "Naskah 18. Dhammahadayavibhaṅgo",
          "verses": "Bagian 19"
        }
      ]
    },
    {
      "id": "atta-ap-pp",
      "uid": "atta-ap-pp-1",
      "nikaya": "Abhidhammapiṭaka (Aṭṭhakathā)",
      "titlePali": "Pañcapakaraṇa-aṭṭhakathā",
      "titleId": "Naskah Pañcapakaraṇa-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pañcapakaraṇa-aṭṭhakathā.",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-ap-pp-1",
          "number": 1,
          "titlePali": "Dhātukathā-aṭṭhakathā",
          "titleId": "Naskah Dhātukathā-aṭṭhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-ap-pp-2",
          "number": 2,
          "titlePali": "1. Mātikāvaṇṇanā",
          "titleId": "Naskah 1. Mātikāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-ap-pp-3",
          "number": 3,
          "titlePali": "2. Niddesavaṇṇanā",
          "titleId": "Naskah 2. Niddesavaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-ap-pp-4",
          "number": 4,
          "titlePali": "1. Mātikāvaṇṇanā",
          "titleId": "Naskah 1. Mātikāvaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-ap-pp-5",
          "number": 5,
          "titlePali": "2. Niddesavaṇṇanā",
          "titleId": "Naskah 2. Niddesavaṇṇanā",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-ap-pp-6",
          "number": 6,
          "titlePali": "Abhidhammapiṭake",
          "titleId": "Naskah Abhidhammapiṭake",
          "verses": "Bagian 6"
        }
      ]
    }
  ],
  "tika-vp": [
    {
      "id": "tika-vp-prj",
      "uid": "tika-vp-prj-0",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Sāratthadīpanī-ṭīkā (Pārājika)",
      "titleId": "Naskah Sāratthadīpanī-ṭīkā (Pārājika)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Sāratthadīpanī-ṭīkā (Pārājika).",
      "vaggasCount": 8,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "8 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vp-prj-0",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vp-prj-0a",
          "number": 2,
          "titlePali": "Ganthārambhakathāvaṇṇanā",
          "titleId": "Naskah Ganthārambhakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vp-prj-0b",
          "number": 3,
          "titlePali": "Bāhiranidānakathā",
          "titleId": "Naskah Bāhiranidānakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vp-prj-0c",
          "number": 4,
          "titlePali": "Verañjakaṇḍavaṇṇanā",
          "titleId": "Naskah Verañjakaṇḍavaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vp-prj-1",
          "number": 5,
          "titlePali": "1. Pārājikakaṇḍaṃ",
          "titleId": "Naskah 1. Pārājikakaṇḍaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vp-prj-2",
          "number": 6,
          "titlePali": "2. Saṅghādisesakaṇḍaṃ",
          "titleId": "Naskah 2. Saṅghādisesakaṇḍaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vp-prj-3",
          "number": 7,
          "titlePali": "3. Aniyatakaṇḍaṃ",
          "titleId": "Naskah 3. Aniyatakaṇḍaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vp-prj-4",
          "number": 8,
          "titlePali": "4. Nissaggiyakaṇḍaṃ",
          "titleId": "Naskah 4. Nissaggiyakaṇḍaṃ",
          "verses": "Bagian 8"
        }
      ]
    },
    {
      "id": "tika-vp-pct",
      "uid": "tika-vp-pct-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Sāratthadīpanī-ṭīkā (Pācittiyādi)",
      "titleId": "Naskah Sāratthadīpanī-ṭīkā (Pācittiyādi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Sāratthadīpanī-ṭīkā (Pācittiyādi).",
      "vaggasCount": 30,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "30 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vp-pct-1",
          "number": 1,
          "titlePali": "5. Pācittiyakaṇḍaṃ",
          "titleId": "Naskah 5. Pācittiyakaṇḍaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vp-pct-2",
          "number": 2,
          "titlePali": "6. Pāṭidesanīyakaṇḍaṃ",
          "titleId": "Naskah 6. Pāṭidesanīyakaṇḍaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vp-pct-3",
          "number": 3,
          "titlePali": "7. Sekhiyakaṇḍaṃ",
          "titleId": "Naskah 7. Sekhiyakaṇḍaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vp-pct-4",
          "number": 4,
          "titlePali": "1. Pārājikakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "titleId": "Naskah 1. Pārājikakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vp-pct-5",
          "number": 5,
          "titlePali": "2. Saṅghādisesakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "titleId": "Naskah 2. Saṅghādisesakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vp-pct-6",
          "number": 6,
          "titlePali": "3. Nissaggiyakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "titleId": "Naskah 3. Nissaggiyakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vp-pct-7",
          "number": 7,
          "titlePali": "4. Pācittiyakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "titleId": "Naskah 4. Pācittiyakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vp-pct-8",
          "number": 8,
          "titlePali": "5. Pāṭidesanīyakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "titleId": "Naskah 5. Pāṭidesanīyakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-vp-pct-9",
          "number": 9,
          "titlePali": "1. Mahākhandhakaṃ",
          "titleId": "Naskah 1. Mahākhandhakaṃ",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-vp-pct-10",
          "number": 10,
          "titlePali": "2. Uposathakkhandhakaṃ",
          "titleId": "Naskah 2. Uposathakkhandhakaṃ",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-vp-pct-11",
          "number": 11,
          "titlePali": "3. Vassūpanāyikakkhandhakaṃ",
          "titleId": "Naskah 3. Vassūpanāyikakkhandhakaṃ",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-vp-pct-12",
          "number": 12,
          "titlePali": "4. Pavāraṇakkhandhakaṃ",
          "titleId": "Naskah 4. Pavāraṇakkhandhakaṃ",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-vp-pct-13",
          "number": 13,
          "titlePali": "5. Cammakkhandhakaṃ",
          "titleId": "Naskah 5. Cammakkhandhakaṃ",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-vp-pct-14",
          "number": 14,
          "titlePali": "6. Bhesajjakkhandhakaṃ",
          "titleId": "Naskah 6. Bhesajjakkhandhakaṃ",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-vp-pct-15",
          "number": 15,
          "titlePali": "7. Kathinakkhandhakaṃ",
          "titleId": "Naskah 7. Kathinakkhandhakaṃ",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-vp-pct-16",
          "number": 16,
          "titlePali": "8. Cīvarakkhandhakaṃ",
          "titleId": "Naskah 8. Cīvarakkhandhakaṃ",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-vp-pct-17",
          "number": 17,
          "titlePali": "9. Campeyyakkhandhakaṃ",
          "titleId": "Naskah 9. Campeyyakkhandhakaṃ",
          "verses": "Bagian 17"
        },
        {
          "id": "tika-vp-pct-18",
          "number": 18,
          "titlePali": "10. Kosambakakkhandhakaṃ",
          "titleId": "Naskah 10. Kosambakakkhandhakaṃ",
          "verses": "Bagian 18"
        },
        {
          "id": "tika-vp-pct-19",
          "number": 19,
          "titlePali": "1. Kammakkhandhakaṃ",
          "titleId": "Naskah 1. Kammakkhandhakaṃ",
          "verses": "Bagian 19"
        },
        {
          "id": "tika-vp-pct-20",
          "number": 20,
          "titlePali": "2. Pārivāsikakkhandhakaṃ",
          "titleId": "Naskah 2. Pārivāsikakkhandhakaṃ",
          "verses": "Bagian 20"
        },
        {
          "id": "tika-vp-pct-21",
          "number": 21,
          "titlePali": "3. Samuccayakkhandhakaṃ",
          "titleId": "Naskah 3. Samuccayakkhandhakaṃ",
          "verses": "Bagian 21"
        },
        {
          "id": "tika-vp-pct-22",
          "number": 22,
          "titlePali": "4. Samathakkhandhakaṃ",
          "titleId": "Naskah 4. Samathakkhandhakaṃ",
          "verses": "Bagian 22"
        },
        {
          "id": "tika-vp-pct-23",
          "number": 23,
          "titlePali": "5. Khuddakavatthukkhandhakaṃ",
          "titleId": "Naskah 5. Khuddakavatthukkhandhakaṃ",
          "verses": "Bagian 23"
        },
        {
          "id": "tika-vp-pct-24",
          "number": 24,
          "titlePali": "6. Senāsanakkhandhakaṃ",
          "titleId": "Naskah 6. Senāsanakkhandhakaṃ",
          "verses": "Bagian 24"
        },
        {
          "id": "tika-vp-pct-25",
          "number": 25,
          "titlePali": "7. Saṅghabhedakakkhandhakaṃ",
          "titleId": "Naskah 7. Saṅghabhedakakkhandhakaṃ",
          "verses": "Bagian 25"
        },
        {
          "id": "tika-vp-pct-26",
          "number": 26,
          "titlePali": "8. Vattakkhandhakaṃ",
          "titleId": "Naskah 8. Vattakkhandhakaṃ",
          "verses": "Bagian 26"
        },
        {
          "id": "tika-vp-pct-27",
          "number": 27,
          "titlePali": "9. Pātimokkhaṭṭhapanakkhandhakaṃ",
          "titleId": "Naskah 9. Pātimokkhaṭṭhapanakkhandhakaṃ",
          "verses": "Bagian 27"
        },
        {
          "id": "tika-vp-pct-28",
          "number": 28,
          "titlePali": "10. Bhikkhunikkhandhakaṃ",
          "titleId": "Naskah 10. Bhikkhunikkhandhakaṃ",
          "verses": "Bagian 28"
        },
        {
          "id": "tika-vp-pct-29",
          "number": 29,
          "titlePali": "11. Pañcasatikakkhandhakaṃ",
          "titleId": "Naskah 11. Pañcasatikakkhandhakaṃ",
          "verses": "Bagian 29"
        },
        {
          "id": "tika-vp-pct-30",
          "number": 30,
          "titlePali": "12. Sattasatikakkhandhakaṃ",
          "titleId": "Naskah 12. Sattasatikakkhandhakaṃ",
          "verses": "Bagian 30"
        }
      ]
    },
    {
      "id": "tika-dvematikapali-kankhavitarani-atthakatha",
      "uid": "tika-dvematikapali-kankhavitarani-atthakatha-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Dvemātikāpāḷi - Kaṅkhāvitaraṇī-aṭṭhakathā",
      "titleId": "Naskah Dvemātikāpāḷi - Kaṅkhāvitaraṇī-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dvemātikāpāḷi - Kaṅkhāvitaraṇī-aṭṭhakathā.",
      "vaggasCount": 17,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "17 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-1",
          "number": 1,
          "titlePali": "Bhikkhupātimokkhapāḷi",
          "titleId": "Naskah Bhikkhupātimokkhapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-2",
          "number": 2,
          "titlePali": "Bhikkhunīpātimokkhapāḷi",
          "titleId": "Naskah Bhikkhunīpātimokkhapāḷi",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-3",
          "number": 3,
          "titlePali": "Kaṅkhāvitaraṇī-aṭṭhakathā",
          "titleId": "Naskah Kaṅkhāvitaraṇī-aṭṭhakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-4",
          "number": 4,
          "titlePali": "Nidānavaṇṇanā",
          "titleId": "Naskah Nidānavaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-5",
          "number": 5,
          "titlePali": "Pārājikakaṇḍo",
          "titleId": "Naskah Pārājikakaṇḍo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-6",
          "number": 6,
          "titlePali": "Saṅghādisesakaṇḍo",
          "titleId": "Naskah Saṅghādisesakaṇḍo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-7",
          "number": 7,
          "titlePali": "Aniyatakaṇḍo",
          "titleId": "Naskah Aniyatakaṇḍo",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-8",
          "number": 8,
          "titlePali": "Nissaggiyakaṇḍo",
          "titleId": "Naskah Nissaggiyakaṇḍo",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-9",
          "number": 9,
          "titlePali": "Pācittiyakaṇḍo",
          "titleId": "Naskah Pācittiyakaṇḍo",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-10",
          "number": 10,
          "titlePali": "Pāṭidesanīyakaṇḍo",
          "titleId": "Naskah Pāṭidesanīyakaṇḍo",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-11",
          "number": 11,
          "titlePali": "Sekhiyakaṇḍo",
          "titleId": "Naskah Sekhiyakaṇḍo",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-12",
          "number": 12,
          "titlePali": "Bhikkhunīpātimokkhavaṇṇanā",
          "titleId": "Naskah Bhikkhunīpātimokkhavaṇṇanā",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-13",
          "number": 13,
          "titlePali": "Pārājikakaṇḍo",
          "titleId": "Naskah Pārājikakaṇḍo",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-14",
          "number": 14,
          "titlePali": "Saṅghādisesakaṇḍo",
          "titleId": "Naskah Saṅghādisesakaṇḍo",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-15",
          "number": 15,
          "titlePali": "Nissaggiyakaṇḍo",
          "titleId": "Naskah Nissaggiyakaṇḍo",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-16",
          "number": 16,
          "titlePali": "Pācittiyakaṇḍo",
          "titleId": "Naskah Pācittiyakaṇḍo",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-17",
          "number": 17,
          "titlePali": "Pāṭidesanīyakaṇḍo",
          "titleId": "Naskah Pāṭidesanīyakaṇḍo",
          "verses": "Bagian 17"
        }
      ]
    },
    {
      "id": "tika-vinayasangaha-atthakatha",
      "uid": "tika-vinayasangaha-atthakatha-0",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Vinayasaṅgaha-aṭṭhakathā",
      "titleId": "Naskah Vinayasaṅgaha-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vinayasaṅgaha-aṭṭhakathā.",
      "vaggasCount": 35,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "35 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vinayasangaha-atthakatha-0",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-1",
          "number": 2,
          "titlePali": "1. Divāseyyavinicchayakathā",
          "titleId": "Naskah 1. Divāseyyavinicchayakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-2",
          "number": 3,
          "titlePali": "2. Parikkhāravinicchayakathā",
          "titleId": "Naskah 2. Parikkhāravinicchayakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-3",
          "number": 4,
          "titlePali": "3. Bhesajjādikaraṇavinicchayakathā",
          "titleId": "Naskah 3. Bhesajjādikaraṇavinicchayakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-4",
          "number": 5,
          "titlePali": "4. Viññattivinicchayakathā",
          "titleId": "Naskah 4. Viññattivinicchayakathā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-5",
          "number": 6,
          "titlePali": "5. Kulasaṅgahavinicchayakathā",
          "titleId": "Naskah 5. Kulasaṅgahavinicchayakathā",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-6",
          "number": 7,
          "titlePali": "6. Macchamaṃsavinicchayakathā",
          "titleId": "Naskah 6. Macchamaṃsavinicchayakathā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-7",
          "number": 8,
          "titlePali": "7. Anāmāsavinicchayakathā",
          "titleId": "Naskah 7. Anāmāsavinicchayakathā",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-8",
          "number": 9,
          "titlePali": "8. Adhiṭṭhānavikappanavinicchayakathā",
          "titleId": "Naskah 8. Adhiṭṭhānavikappanavinicchayakathā",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-9",
          "number": 10,
          "titlePali": "9. Cīvaravippavāsavinicchayakathā",
          "titleId": "Naskah 9. Cīvaravippavāsavinicchayakathā",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-10",
          "number": 11,
          "titlePali": "10. Bhaṇḍapaṭisāmanavinicchayakathā",
          "titleId": "Naskah 10. Bhaṇḍapaṭisāmanavinicchayakathā",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-11",
          "number": 12,
          "titlePali": "11. Kayavikkayasamāpattivinicchayakathā",
          "titleId": "Naskah 11. Kayavikkayasamāpattivinicchayakathā",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-12",
          "number": 13,
          "titlePali": "12. Rūpiyādipaṭiggahaṇavinicchayakathā",
          "titleId": "Naskah 12. Rūpiyādipaṭiggahaṇavinicchayakathā",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-13",
          "number": 14,
          "titlePali": "13. Dānalakkhaṇādivinicchayakathā",
          "titleId": "Naskah 13. Dānalakkhaṇādivinicchayakathā",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-14",
          "number": 15,
          "titlePali": "14. Pathavīkhaṇanavinicchayakathā",
          "titleId": "Naskah 14. Pathavīkhaṇanavinicchayakathā",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-15",
          "number": 16,
          "titlePali": "15. Bhūtagāmavinicchayakathā",
          "titleId": "Naskah 15. Bhūtagāmavinicchayakathā",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-16",
          "number": 17,
          "titlePali": "16. Sahaseyyavinicchayakathā",
          "titleId": "Naskah 16. Sahaseyyavinicchayakathā",
          "verses": "Bagian 17"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-17",
          "number": 18,
          "titlePali": "17. Mañcapīṭhādisaṅghikasenāsanesu paṭipajjitabbavinicchayakathā",
          "titleId": "Naskah 17. Mañcapīṭhādisaṅghikasenāsanesu paṭipajjitabbavinicchayakathā",
          "verses": "Bagian 18"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-18",
          "number": 19,
          "titlePali": "18. Kālikavinicchayakathā",
          "titleId": "Naskah 18. Kālikavinicchayakathā",
          "verses": "Bagian 19"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-19",
          "number": 20,
          "titlePali": "19. Kappiyabhūmivinicchayakathā",
          "titleId": "Naskah 19. Kappiyabhūmivinicchayakathā",
          "verses": "Bagian 20"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-20",
          "number": 21,
          "titlePali": "20. Paṭiggahaṇavinicchayakathā",
          "titleId": "Naskah 20. Paṭiggahaṇavinicchayakathā",
          "verses": "Bagian 21"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-21",
          "number": 22,
          "titlePali": "21. Pavāraṇāvinicchayakathā",
          "titleId": "Naskah 21. Pavāraṇāvinicchayakathā",
          "verses": "Bagian 22"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-22",
          "number": 23,
          "titlePali": "22. Pabbajjāvinicchayakathā",
          "titleId": "Naskah 22. Pabbajjāvinicchayakathā",
          "verses": "Bagian 23"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-23",
          "number": 24,
          "titlePali": "23. Nissayavinicchayakathā",
          "titleId": "Naskah 23. Nissayavinicchayakathā",
          "verses": "Bagian 24"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-24",
          "number": 25,
          "titlePali": "24. Sīmāvinicchayakathā",
          "titleId": "Naskah 24. Sīmāvinicchayakathā",
          "verses": "Bagian 25"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-25",
          "number": 26,
          "titlePali": "25. Uposathapavāraṇāvinicchayakathā",
          "titleId": "Naskah 25. Uposathapavāraṇāvinicchayakathā",
          "verses": "Bagian 26"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-26",
          "number": 27,
          "titlePali": "26. Vassūpanāyikavinicchayakathā",
          "titleId": "Naskah 26. Vassūpanāyikavinicchayakathā",
          "verses": "Bagian 27"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-27",
          "number": 28,
          "titlePali": "27. Upajjhāyādivattavinicchayakathā",
          "titleId": "Naskah 27. Upajjhāyādivattavinicchayakathā",
          "verses": "Bagian 28"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-28",
          "number": 29,
          "titlePali": "28. Catupaccayabhājanīyavinicchayakathā",
          "titleId": "Naskah 28. Catupaccayabhājanīyavinicchayakathā",
          "verses": "Bagian 29"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-29",
          "number": 30,
          "titlePali": "29. Kathinatthāravinicchayakathā",
          "titleId": "Naskah 29. Kathinatthāravinicchayakathā",
          "verses": "Bagian 30"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-30",
          "number": 31,
          "titlePali": "30. Garubhaṇḍavinicchayakathā",
          "titleId": "Naskah 30. Garubhaṇḍavinicchayakathā",
          "verses": "Bagian 31"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-31",
          "number": 32,
          "titlePali": "31. Codanādivinicchayakathā",
          "titleId": "Naskah 31. Codanādivinicchayakathā",
          "verses": "Bagian 32"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-32",
          "number": 33,
          "titlePali": "32. Garukāpattivuṭṭhānavinicchayakathā",
          "titleId": "Naskah 32. Garukāpattivuṭṭhānavinicchayakathā",
          "verses": "Bagian 33"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-33",
          "number": 34,
          "titlePali": "33. Kammākammavinicchayakathā",
          "titleId": "Naskah 33. Kammākammavinicchayakathā",
          "verses": "Bagian 34"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-34",
          "number": 35,
          "titlePali": "34. Pakiṇṇakavinicchayakathā",
          "titleId": "Naskah 34. Pakiṇṇakavinicchayakathā",
          "verses": "Bagian 35"
        }
      ]
    },
    {
      "id": "tika-vajirabuddhi-tika",
      "uid": "tika-vajirabuddhi-tika-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Vajirabuddhi-ṭīkā",
      "titleId": "Naskah Vajirabuddhi-ṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vajirabuddhi-ṭīkā.",
      "vaggasCount": 9,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "9 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vajirabuddhi-tika-1",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vajirabuddhi-tika-2",
          "number": 2,
          "titlePali": "Ganthārambhakathāvaṇṇanā",
          "titleId": "Naskah Ganthārambhakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vajirabuddhi-tika-3",
          "number": 3,
          "titlePali": "Bāhiranidānakathāvaṇṇanā",
          "titleId": "Naskah Bāhiranidānakathāvaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vajirabuddhi-tika-4",
          "number": 4,
          "titlePali": "Paṭhamamahāsaṅgītikathāvaṇṇanā",
          "titleId": "Naskah Paṭhamamahāsaṅgītikathāvaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vajirabuddhi-tika-5",
          "number": 5,
          "titlePali": "Dutiyasaṅgītikathāvaṇṇanā",
          "titleId": "Naskah Dutiyasaṅgītikathāvaṇṇanā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vajirabuddhi-tika-6",
          "number": 6,
          "titlePali": "Tatiyasaṅgītikathāvaṇṇanā",
          "titleId": "Naskah Tatiyasaṅgītikathāvaṇṇanā",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vajirabuddhi-tika-7",
          "number": 7,
          "titlePali": "Pārājikavaṇṇanā",
          "titleId": "Naskah Pārājikavaṇṇanā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vajirabuddhi-tika-8",
          "number": 8,
          "titlePali": "Pācittiyavaṇṇanā",
          "titleId": "Naskah Pācittiyavaṇṇanā",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-vajirabuddhi-tika-9",
          "number": 9,
          "titlePali": "Bhikkhunīvibhaṅgavaṇṇanā",
          "titleId": "Naskah Bhikkhunīvibhaṅgavaṇṇanā",
          "verses": "Bagian 9"
        }
      ]
    },
    {
      "id": "tika-vimativinodani-tika",
      "uid": "tika-vimativinodani-tika-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Vimativinodanī-ṭīkā",
      "titleId": "Naskah Vimativinodanī-ṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vimativinodanī-ṭīkā.",
      "vaggasCount": 9,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "9 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vimativinodani-tika-1",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vimativinodani-tika-2",
          "number": 2,
          "titlePali": "Ganthārambhakathāvaṇṇanā",
          "titleId": "Naskah Ganthārambhakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vimativinodani-tika-3",
          "number": 3,
          "titlePali": "Bāhiranidānakathā",
          "titleId": "Naskah Bāhiranidānakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vimativinodani-tika-4",
          "number": 4,
          "titlePali": "Verañjakaṇḍavaṇṇanā",
          "titleId": "Naskah Verañjakaṇḍavaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vimativinodani-tika-5",
          "number": 5,
          "titlePali": "1. Pārājikakaṇḍo",
          "titleId": "Naskah 1. Pārājikakaṇḍo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vimativinodani-tika-6",
          "number": 6,
          "titlePali": "2. Saṅghādisesakaṇḍo",
          "titleId": "Naskah 2. Saṅghādisesakaṇḍo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vimativinodani-tika-7",
          "number": 7,
          "titlePali": "3. Aniyatakaṇḍo",
          "titleId": "Naskah 3. Aniyatakaṇḍo",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vimativinodani-tika-8",
          "number": 8,
          "titlePali": "4. Nissaggiyakaṇḍo",
          "titleId": "Naskah 4. Nissaggiyakaṇḍo",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-vimativinodani-tika-9",
          "number": 9,
          "titlePali": "Vimativinodanī-ṭīkā (dutiyo bhāgo)",
          "titleId": "Naskah Vimativinodanī-ṭīkā (dutiyo bhāgo)",
          "verses": "Bagian 9"
        }
      ]
    },
    {
      "id": "tika-vinayalankara-tika",
      "uid": "tika-vinayalankara-tika-0",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Vinayālaṅkāra-ṭīkā",
      "titleId": "Naskah Vinayālaṅkāra-ṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vinayālaṅkāra-ṭīkā.",
      "vaggasCount": 42,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "42 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vinayalankara-tika-0",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vinayalankara-tika-0a",
          "number": 2,
          "titlePali": "Muttahārādinayagāthā",
          "titleId": "Naskah Muttahārādinayagāthā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vinayalankara-tika-0b",
          "number": 3,
          "titlePali": "Sīhanivattananayagāthā",
          "titleId": "Naskah Sīhanivattananayagāthā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vinayalankara-tika-0c",
          "number": 4,
          "titlePali": "Anotattodakāvattanayagāthā",
          "titleId": "Naskah Anotattodakāvattanayagāthā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vinayalankara-tika-0d",
          "number": 5,
          "titlePali": "Catudīpacakkavattananayagāthā",
          "titleId": "Naskah Catudīpacakkavattananayagāthā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vinayalankara-tika-0e",
          "number": 6,
          "titlePali": "Abyapetacatupādaādiyamakagāthā",
          "titleId": "Naskah Abyapetacatupādaādiyamakagāthā",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vinayalankara-tika-0f",
          "number": 7,
          "titlePali": "Byapetacatupādaādiantayamakagāthā",
          "titleId": "Naskah Byapetacatupādaādiantayamakagāthā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vinayalankara-tika-0g",
          "number": 8,
          "titlePali": "Ganthārambhakathāvaṇṇanā",
          "titleId": "Naskah Ganthārambhakathāvaṇṇanā",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-vinayalankara-tika-1",
          "number": 9,
          "titlePali": "1. Divāseyyavinicchayakathā",
          "titleId": "Naskah 1. Divāseyyavinicchayakathā",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-vinayalankara-tika-2",
          "number": 10,
          "titlePali": "2. Parikkhāravinicchayakathā",
          "titleId": "Naskah 2. Parikkhāravinicchayakathā",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-vinayalankara-tika-3",
          "number": 11,
          "titlePali": "3. Bhesajjādikaraṇavinicchayakathā",
          "titleId": "Naskah 3. Bhesajjādikaraṇavinicchayakathā",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-vinayalankara-tika-4",
          "number": 12,
          "titlePali": "4. Viññattivinicchayakathā",
          "titleId": "Naskah 4. Viññattivinicchayakathā",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-vinayalankara-tika-5",
          "number": 13,
          "titlePali": "5. Kulasaṅgahavinicchayakathā",
          "titleId": "Naskah 5. Kulasaṅgahavinicchayakathā",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-vinayalankara-tika-6",
          "number": 14,
          "titlePali": "6. Macchamaṃsavinicchayakathā",
          "titleId": "Naskah 6. Macchamaṃsavinicchayakathā",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-vinayalankara-tika-7",
          "number": 15,
          "titlePali": "7. Anāmāsavinicchayakathā",
          "titleId": "Naskah 7. Anāmāsavinicchayakathā",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-vinayalankara-tika-8",
          "number": 16,
          "titlePali": "8. Adhiṭṭhānavikappanavinicchayakathā",
          "titleId": "Naskah 8. Adhiṭṭhānavikappanavinicchayakathā",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-vinayalankara-tika-9",
          "number": 17,
          "titlePali": "9. Cīvaravippavāsavinicchayakathā",
          "titleId": "Naskah 9. Cīvaravippavāsavinicchayakathā",
          "verses": "Bagian 17"
        },
        {
          "id": "tika-vinayalankara-tika-10",
          "number": 18,
          "titlePali": "10. Bhaṇḍapaṭisāmanavinicchayakathā",
          "titleId": "Naskah 10. Bhaṇḍapaṭisāmanavinicchayakathā",
          "verses": "Bagian 18"
        },
        {
          "id": "tika-vinayalankara-tika-11",
          "number": 19,
          "titlePali": "11. Kayavikkayasamāpattivinicchayakathā",
          "titleId": "Naskah 11. Kayavikkayasamāpattivinicchayakathā",
          "verses": "Bagian 19"
        },
        {
          "id": "tika-vinayalankara-tika-12",
          "number": 20,
          "titlePali": "12. Rūpiyādipaṭiggahaṇavinicchayakathā",
          "titleId": "Naskah 12. Rūpiyādipaṭiggahaṇavinicchayakathā",
          "verses": "Bagian 20"
        },
        {
          "id": "tika-vinayalankara-tika-13",
          "number": 21,
          "titlePali": "13. Dānalakkhaṇādivinicchayakathā",
          "titleId": "Naskah 13. Dānalakkhaṇādivinicchayakathā",
          "verses": "Bagian 21"
        },
        {
          "id": "tika-vinayalankara-tika-14",
          "number": 22,
          "titlePali": "14. Pathavīkhaṇanavinicchayakathā",
          "titleId": "Naskah 14. Pathavīkhaṇanavinicchayakathā",
          "verses": "Bagian 22"
        },
        {
          "id": "tika-vinayalankara-tika-15",
          "number": 23,
          "titlePali": "15. Bhūtagāmavinicchayakathā",
          "titleId": "Naskah 15. Bhūtagāmavinicchayakathā",
          "verses": "Bagian 23"
        },
        {
          "id": "tika-vinayalankara-tika-16",
          "number": 24,
          "titlePali": "16. Sahaseyyavinicchayakathā",
          "titleId": "Naskah 16. Sahaseyyavinicchayakathā",
          "verses": "Bagian 24"
        },
        {
          "id": "tika-vinayalankara-tika-17",
          "number": 25,
          "titlePali": "17. Mañcapīṭhādisaṅghikasenāsanesupaṭipajjitabbavinicchayakathā",
          "titleId": "Naskah 17. Mañcapīṭhādisaṅghikasenāsanesupaṭipajjitabbavinicchayakathā",
          "verses": "Bagian 25"
        },
        {
          "id": "tika-vinayalankara-tika-18",
          "number": 26,
          "titlePali": "18. Kālikavinicchayakathā",
          "titleId": "Naskah 18. Kālikavinicchayakathā",
          "verses": "Bagian 26"
        },
        {
          "id": "tika-vinayalankara-tika-19",
          "number": 27,
          "titlePali": "19. Kappiyabhūmivinicchayakathā",
          "titleId": "Naskah 19. Kappiyabhūmivinicchayakathā",
          "verses": "Bagian 27"
        },
        {
          "id": "tika-vinayalankara-tika-20",
          "number": 28,
          "titlePali": "20. Paṭiggahaṇavinicchayakathā",
          "titleId": "Naskah 20. Paṭiggahaṇavinicchayakathā",
          "verses": "Bagian 28"
        },
        {
          "id": "tika-vinayalankara-tika-21",
          "number": 29,
          "titlePali": "21. Pavāraṇāvinicchayakathā",
          "titleId": "Naskah 21. Pavāraṇāvinicchayakathā",
          "verses": "Bagian 29"
        },
        {
          "id": "tika-vinayalankara-tika-22",
          "number": 30,
          "titlePali": "22. Pabbajjāvinicchayakathā",
          "titleId": "Naskah 22. Pabbajjāvinicchayakathā",
          "verses": "Bagian 30"
        },
        {
          "id": "tika-vinayalankara-tika-23",
          "number": 31,
          "titlePali": "23. Nissayavinicchayakathā",
          "titleId": "Naskah 23. Nissayavinicchayakathā",
          "verses": "Bagian 31"
        },
        {
          "id": "tika-vinayalankara-tika-24",
          "number": 32,
          "titlePali": "24. Sīmāvinicchayakathā",
          "titleId": "Naskah 24. Sīmāvinicchayakathā",
          "verses": "Bagian 32"
        },
        {
          "id": "tika-vinayalankara-tika-25",
          "number": 33,
          "titlePali": "25. Uposathapavāraṇāvinicchayakathā",
          "titleId": "Naskah 25. Uposathapavāraṇāvinicchayakathā",
          "verses": "Bagian 33"
        },
        {
          "id": "tika-vinayalankara-tika-26",
          "number": 34,
          "titlePali": "26. Vassūpanāyikavinicchayakathā",
          "titleId": "Naskah 26. Vassūpanāyikavinicchayakathā",
          "verses": "Bagian 34"
        },
        {
          "id": "tika-vinayalankara-tika-27",
          "number": 35,
          "titlePali": "27. Upajjhāyādivattavinicchayakathā",
          "titleId": "Naskah 27. Upajjhāyādivattavinicchayakathā",
          "verses": "Bagian 35"
        },
        {
          "id": "tika-vinayalankara-tika-28",
          "number": 36,
          "titlePali": "28. Catupaccayabhājanīyavinicchayakathā",
          "titleId": "Naskah 28. Catupaccayabhājanīyavinicchayakathā",
          "verses": "Bagian 36"
        },
        {
          "id": "tika-vinayalankara-tika-29",
          "number": 37,
          "titlePali": "29. Kathinatthāravinicchayakathā",
          "titleId": "Naskah 29. Kathinatthāravinicchayakathā",
          "verses": "Bagian 37"
        },
        {
          "id": "tika-vinayalankara-tika-30",
          "number": 38,
          "titlePali": "30. Garubhaṇḍavinicchayakathā",
          "titleId": "Naskah 30. Garubhaṇḍavinicchayakathā",
          "verses": "Bagian 38"
        },
        {
          "id": "tika-vinayalankara-tika-31",
          "number": 39,
          "titlePali": "31. Codanādivinicchayakathā",
          "titleId": "Naskah 31. Codanādivinicchayakathā",
          "verses": "Bagian 39"
        },
        {
          "id": "tika-vinayalankara-tika-32",
          "number": 40,
          "titlePali": "32. Garukāpattivuṭṭhānavinicchayakathā",
          "titleId": "Naskah 32. Garukāpattivuṭṭhānavinicchayakathā",
          "verses": "Bagian 40"
        },
        {
          "id": "tika-vinayalankara-tika-33",
          "number": 41,
          "titlePali": "33. Kammākammavinicchayakathā",
          "titleId": "Naskah 33. Kammākammavinicchayakathā",
          "verses": "Bagian 41"
        },
        {
          "id": "tika-vinayalankara-tika-34",
          "number": 42,
          "titlePali": "34. Pakiṇṇakavinicchayakathā",
          "titleId": "Naskah 34. Pakiṇṇakavinicchayakathā",
          "verses": "Bagian 42"
        }
      ]
    },
    {
      "id": "tika-kankhavitaranipurana-tika",
      "uid": "tika-kankhavitaranipurana-tika-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Kaṅkhāvitaraṇīpurāṇa-ṭīkā",
      "titleId": "Naskah Kaṅkhāvitaraṇīpurāṇa-ṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Kaṅkhāvitaraṇīpurāṇa-ṭīkā.",
      "vaggasCount": 16,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "16 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-kankhavitaranipurana-tika-1",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-2",
          "number": 2,
          "titlePali": "Ganthārambhakathāvaṇṇanā",
          "titleId": "Naskah Ganthārambhakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-3",
          "number": 3,
          "titlePali": "Nidānavaṇṇanā",
          "titleId": "Naskah Nidānavaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-4",
          "number": 4,
          "titlePali": "Pārājikakaṇḍaṃ",
          "titleId": "Naskah Pārājikakaṇḍaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-5",
          "number": 5,
          "titlePali": "Saṅghādisesakaṇḍaṃ",
          "titleId": "Naskah Saṅghādisesakaṇḍaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-6",
          "number": 6,
          "titlePali": "Aniyatakaṇḍaṃ",
          "titleId": "Naskah Aniyatakaṇḍaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-7",
          "number": 7,
          "titlePali": "Nissaggiyakaṇḍaṃ",
          "titleId": "Naskah Nissaggiyakaṇḍaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-8",
          "number": 8,
          "titlePali": "Pācittiyakaṇḍaṃ",
          "titleId": "Naskah Pācittiyakaṇḍaṃ",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-9",
          "number": 9,
          "titlePali": "Pāṭidesanīyakaṇḍaṃ",
          "titleId": "Naskah Pāṭidesanīyakaṇḍaṃ",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-10",
          "number": 10,
          "titlePali": "Sekhiyakaṇḍaṃ",
          "titleId": "Naskah Sekhiyakaṇḍaṃ",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-11",
          "number": 11,
          "titlePali": "Bhikkhunīpātimokkhavaṇṇanā",
          "titleId": "Naskah Bhikkhunīpātimokkhavaṇṇanā",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-12",
          "number": 12,
          "titlePali": "Pārājikakaṇḍaṃ",
          "titleId": "Naskah Pārājikakaṇḍaṃ",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-13",
          "number": 13,
          "titlePali": "Saṅghādisesakaṇḍaṃ",
          "titleId": "Naskah Saṅghādisesakaṇḍaṃ",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-14",
          "number": 14,
          "titlePali": "Nissaggiyakaṇḍaṃ",
          "titleId": "Naskah Nissaggiyakaṇḍaṃ",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-15",
          "number": 15,
          "titlePali": "Pācittiyakaṇḍaṃ",
          "titleId": "Naskah Pācittiyakaṇḍaṃ",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-16",
          "number": 16,
          "titlePali": "Kaṅkhāvitaraṇī-abhinavaṭīkā",
          "titleId": "Naskah Kaṅkhāvitaraṇī-abhinavaṭīkā",
          "verses": "Bagian 16"
        }
      ]
    },
    {
      "id": "tika-vinayavinicchaya-uttaravinicchaya",
      "uid": "tika-vinayavinicchaya-uttaravinicchaya-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Vinayavinicchaya-uttaravinicchaya",
      "titleId": "Naskah Vinayavinicchaya-uttaravinicchaya",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vinayavinicchaya-uttaravinicchaya.",
      "vaggasCount": 8,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "8 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-1",
          "number": 1,
          "titlePali": "Vinayavinicchayo",
          "titleId": "Naskah Vinayavinicchayo",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-2",
          "number": 2,
          "titlePali": "Bhikkhuvibhaṅgo",
          "titleId": "Naskah Bhikkhuvibhaṅgo",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-3",
          "number": 3,
          "titlePali": "Bhikkhunīvibhaṅgo",
          "titleId": "Naskah Bhikkhunīvibhaṅgo",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-4",
          "number": 4,
          "titlePali": "Mahāvaggo",
          "titleId": "Naskah Mahāvaggo",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-5",
          "number": 5,
          "titlePali": "Cūḷavaggo",
          "titleId": "Naskah Cūḷavaggo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-6",
          "number": 6,
          "titlePali": "Uttaravinicchayo",
          "titleId": "Naskah Uttaravinicchayo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-7",
          "number": 7,
          "titlePali": "Mahāvibhaṅgasaṅgahakathā",
          "titleId": "Naskah Mahāvibhaṅgasaṅgahakathā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-8",
          "number": 8,
          "titlePali": "Bhikkhunīvibhaṅgo",
          "titleId": "Naskah Bhikkhunīvibhaṅgo",
          "verses": "Bagian 8"
        }
      ]
    },
    {
      "id": "tika-vinayavinicchaya-tika",
      "uid": "tika-vinayavinicchaya-tika-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Vinayavinicchaya-ṭīkā",
      "titleId": "Naskah Vinayavinicchaya-ṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vinayavinicchaya-ṭīkā.",
      "vaggasCount": 9,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "9 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vinayavinicchaya-tika-1",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vinayavinicchaya-tika-2",
          "number": 2,
          "titlePali": "Ganthārambhakathāvaṇṇanā",
          "titleId": "Naskah Ganthārambhakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vinayavinicchaya-tika-3",
          "number": 3,
          "titlePali": "Bhikkhuvibhaṅgo",
          "titleId": "Naskah Bhikkhuvibhaṅgo",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vinayavinicchaya-tika-4",
          "number": 4,
          "titlePali": "Pārājikakathā",
          "titleId": "Naskah Pārājikakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vinayavinicchaya-tika-5",
          "number": 5,
          "titlePali": "Saṅghādisesakathāvaṇṇanā",
          "titleId": "Naskah Saṅghādisesakathāvaṇṇanā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vinayavinicchaya-tika-6",
          "number": 6,
          "titlePali": "Aniyatakathāvaṇṇanā",
          "titleId": "Naskah Aniyatakathāvaṇṇanā",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vinayavinicchaya-tika-7",
          "number": 7,
          "titlePali": "Nissaggiyakathāvaṇṇanā",
          "titleId": "Naskah Nissaggiyakathāvaṇṇanā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vinayavinicchaya-tika-8",
          "number": 8,
          "titlePali": "Pācittiyakathāvaṇṇanā",
          "titleId": "Naskah Pācittiyakathāvaṇṇanā",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-vinayavinicchaya-tika-9",
          "number": 9,
          "titlePali": "Vinayavinicchaya-ṭīkā (dutiyo bhāgo)",
          "titleId": "Naskah Vinayavinicchaya-ṭīkā (dutiyo bhāgo)",
          "verses": "Bagian 9"
        }
      ]
    },
    {
      "id": "tika-pacityadiyojanapali",
      "uid": "tika-pacityadiyojanapali-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Pācityādiyojanāpāḷi",
      "titleId": "Naskah Pācityādiyojanāpāḷi",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pācityādiyojanāpāḷi.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-pacityadiyojanapali-1",
          "number": 1,
          "titlePali": "Pācittiyayojanā",
          "titleId": "Naskah Pācittiyayojanā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-pacityadiyojanapali-2",
          "number": 2,
          "titlePali": "Bhikkhunīvibhaṅgo",
          "titleId": "Naskah Bhikkhunīvibhaṅgo",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-pacityadiyojanapali-3",
          "number": 3,
          "titlePali": "Mahāvaggayojanā",
          "titleId": "Naskah Mahāvaggayojanā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-pacityadiyojanapali-4",
          "number": 4,
          "titlePali": "Cūḷavaggayojanā",
          "titleId": "Naskah Cūḷavaggayojanā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-pacityadiyojanapali-5",
          "number": 5,
          "titlePali": "Parivāravaggayojanā",
          "titleId": "Naskah Parivāravaggayojanā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "tika-khuddasikkha-mulasikkha",
      "uid": "tika-khuddasikkha-mulasikkha-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Khuddasikkhā-mūlasikkhā",
      "titleId": "Naskah Khuddasikkhā-mūlasikkhā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Khuddasikkhā-mūlasikkhā.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-khuddasikkha-mulasikkha-1",
          "number": 1,
          "titlePali": "Khuddasikkhā",
          "titleId": "Naskah Khuddasikkhā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-khuddasikkha-mulasikkha-2",
          "number": 2,
          "titlePali": "Khuddasikkhā-purāṇaṭīkā",
          "titleId": "Naskah Khuddasikkhā-purāṇaṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-khuddasikkha-mulasikkha-3",
          "number": 3,
          "titlePali": "Khuddasikkhā-abhinavaṭīkā",
          "titleId": "Naskah Khuddasikkhā-abhinavaṭīkā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-khuddasikkha-mulasikkha-4",
          "number": 4,
          "titlePali": "Mūlasikkhā",
          "titleId": "Naskah Mūlasikkhā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-khuddasikkha-mulasikkha-5",
          "number": 5,
          "titlePali": "Mūlasikkhā-ṭīkā",
          "titleId": "Naskah Mūlasikkhā-ṭīkā",
          "verses": "Bagian 5"
        }
      ]
    }
  ],
  "tika-sp": [
    {
      "id": "tika-dn",
      "uid": "tika-dn-1",
      "nikaya": "Suttapiṭaka (Ṭīkā)",
      "titlePali": "Dīghanikāya (Ṭīkā)",
      "titleId": "Naskah Dīghanikāya (Ṭīkā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dīghanikāya (Ṭīkā).",
      "vaggasCount": 4,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "4 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-dn-1",
          "number": 1,
          "titlePali": "Sīlakkhandhavaggaṭīkā",
          "titleId": "Naskah Sīlakkhandhavaggaṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-dn-2",
          "number": 2,
          "titlePali": "Mahāvaggaṭīkā",
          "titleId": "Naskah Mahāvaggaṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-dn-3",
          "number": 3,
          "titlePali": "Pāthikavaggaṭīkā",
          "titleId": "Naskah Pāthikavaggaṭīkā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika2-dn-1",
          "number": 4,
          "titlePali": "Sīlakkhandhavagga-abhinavaṭīkā",
          "titleId": "Naskah Sīlakkhandhavagga-abhinavaṭīkā",
          "verses": "Bagian 4"
        }
      ]
    },
    {
      "id": "tika-mn",
      "uid": "tika-mn-1",
      "nikaya": "Suttapiṭaka (Ṭīkā)",
      "titlePali": "Majjhimanikāya (Ṭīkā)",
      "titleId": "Naskah Majjhimanikāya (Ṭīkā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Majjhimanikāya (Ṭīkā).",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-mn-1",
          "number": 1,
          "titlePali": "Mūlapaṇṇāsa-ṭīkā",
          "titleId": "Naskah Mūlapaṇṇāsa-ṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-mn-2",
          "number": 2,
          "titlePali": "Majjhimapaṇṇāsaṭīkā",
          "titleId": "Naskah Majjhimapaṇṇāsaṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-mn-3",
          "number": 3,
          "titlePali": "Uparipaṇṇāsa-ṭīkā",
          "titleId": "Naskah Uparipaṇṇāsa-ṭīkā",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "tika-sn",
      "uid": "tika-sn-1",
      "nikaya": "Suttapiṭaka (Ṭīkā)",
      "titlePali": "Saṃyuttanikāya (Ṭīkā)",
      "titleId": "Naskah Saṃyuttanikāya (Ṭīkā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Saṃyuttanikāya (Ṭīkā).",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-sn-1",
          "number": 1,
          "titlePali": "Sagāthāvaggaṭīkā",
          "titleId": "Naskah Sagāthāvaggaṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-sn-2",
          "number": 2,
          "titlePali": "Nidānavaggaṭīkā",
          "titleId": "Naskah Nidānavaggaṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-sn-3",
          "number": 3,
          "titlePali": "Khandhavaggaṭīkā",
          "titleId": "Naskah Khandhavaggaṭīkā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-sn-4",
          "number": 4,
          "titlePali": "Saḷāyatanavaggaṭīkā",
          "titleId": "Naskah Saḷāyatanavaggaṭīkā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-sn-5",
          "number": 5,
          "titlePali": "Mahāvaggaṭīkā",
          "titleId": "Naskah Mahāvaggaṭīkā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "tika-an",
      "uid": "tika-an-1",
      "nikaya": "Suttapiṭaka (Ṭīkā)",
      "titlePali": "Aṅguttaranikāya (Ṭīkā)",
      "titleId": "Naskah Aṅguttaranikāya (Ṭīkā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Aṅguttaranikāya (Ṭīkā).",
      "vaggasCount": 11,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "11 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-an-1",
          "number": 1,
          "titlePali": "Ekakanipāta-ṭīkā",
          "titleId": "Naskah Ekakanipāta-ṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-an-2",
          "number": 2,
          "titlePali": "Dukanipāta-ṭīkā",
          "titleId": "Naskah Dukanipāta-ṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-an-3",
          "number": 3,
          "titlePali": "Tikanipāta-ṭīkā",
          "titleId": "Naskah Tikanipāta-ṭīkā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-an-4",
          "number": 4,
          "titlePali": "Catukkanipāta-ṭīkā",
          "titleId": "Naskah Catukkanipāta-ṭīkā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-an-5",
          "number": 5,
          "titlePali": "Pañcakanipāta-ṭīkā",
          "titleId": "Naskah Pañcakanipāta-ṭīkā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-an-6",
          "number": 6,
          "titlePali": "Chakkanipāta-ṭīkā",
          "titleId": "Naskah Chakkanipāta-ṭīkā",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-an-7",
          "number": 7,
          "titlePali": "Sattakanipāta-ṭīkā",
          "titleId": "Naskah Sattakanipāta-ṭīkā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-an-8",
          "number": 8,
          "titlePali": "Aṭṭhakanipāta-ṭīkā",
          "titleId": "Naskah Aṭṭhakanipāta-ṭīkā",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-an-9",
          "number": 9,
          "titlePali": "Navakanipāta-ṭīkā",
          "titleId": "Naskah Navakanipāta-ṭīkā",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-an-10",
          "number": 10,
          "titlePali": "Dasakanipāta-ṭīkā",
          "titleId": "Naskah Dasakanipāta-ṭīkā",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-an-11",
          "number": 11,
          "titlePali": "Ekādasakanipāta-ṭīkā",
          "titleId": "Naskah Ekādasakanipāta-ṭīkā",
          "verses": "Bagian 11"
        }
      ]
    },
    {
      "id": "tika-kn",
      "uid": "tika-kn-nett",
      "nikaya": "Suttapiṭaka (Ṭīkā)",
      "titlePali": "Khuddakanikāya (Ṭīkā)",
      "titleId": "Naskah Khuddakanikāya (Ṭīkā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Khuddakanikāya (Ṭīkā).",
      "vaggasCount": 2,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "2 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-kn-nett",
          "number": 1,
          "titlePali": "Nettippakaraṇa-ṭīkā",
          "titleId": "Naskah Nettippakaraṇa-ṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika2-kn-nett",
          "number": 2,
          "titlePali": "Nettivibhāvinī",
          "titleId": "Naskah Nettivibhāvinī",
          "verses": "Bagian 2"
        }
      ]
    }
  ],
  "tika-ap": [
    {
      "id": "tika-ap-dhs",
      "uid": "tika-ap-dhs-0",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Dhammasaṅgaṇī-mūlaṭīkā",
      "titleId": "Naskah Dhammasaṅgaṇī-mūlaṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dhammasaṅgaṇī-mūlaṭīkā.",
      "vaggasCount": 7,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "7 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-ap-dhs-0",
          "number": 1,
          "titlePali": "Vīsatigāthāvaṇṇanā",
          "titleId": "Naskah Vīsatigāthāvaṇṇanā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-ap-dhs-0a",
          "number": 2,
          "titlePali": "Nidānakathāvaṇṇanā",
          "titleId": "Naskah Nidānakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-ap-dhs-0b",
          "number": 3,
          "titlePali": "Sumedhakathāvaṇṇanā",
          "titleId": "Naskah Sumedhakathāvaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-ap-dhs-1",
          "number": 4,
          "titlePali": "1. Cittuppādakaṇḍaṃ",
          "titleId": "Naskah 1. Cittuppādakaṇḍaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-ap-dhs-2",
          "number": 5,
          "titlePali": "2. Rūpakaṇḍaṃ",
          "titleId": "Naskah 2. Rūpakaṇḍaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-ap-dhs-3",
          "number": 6,
          "titlePali": "3. Nikkhepakaṇḍaṃ",
          "titleId": "Naskah 3. Nikkhepakaṇḍaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-ap-dhs-4",
          "number": 7,
          "titlePali": "4. Aṭṭhakathākaṇḍaṃ",
          "titleId": "Naskah 4. Aṭṭhakathākaṇḍaṃ",
          "verses": "Bagian 7"
        }
      ]
    },
    {
      "id": "tika-ap-vbh",
      "uid": "tika-ap-vbh-1",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Vibhaṅga-mūlaṭīkā",
      "titleId": "Naskah Vibhaṅga-mūlaṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vibhaṅga-mūlaṭīkā.",
      "vaggasCount": 19,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "19 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-ap-vbh-1",
          "number": 1,
          "titlePali": "1. Khandhavibhaṅgo",
          "titleId": "Naskah 1. Khandhavibhaṅgo",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-ap-vbh-2",
          "number": 2,
          "titlePali": "2. Āyatanavibhaṅgo",
          "titleId": "Naskah 2. Āyatanavibhaṅgo",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-ap-vbh-3",
          "number": 3,
          "titlePali": "3. Dhātuvibhaṅgo",
          "titleId": "Naskah 3. Dhātuvibhaṅgo",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-ap-vbh-4",
          "number": 4,
          "titlePali": "4. Saccavibhaṅgo",
          "titleId": "Naskah 4. Saccavibhaṅgo",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-ap-vbh-5",
          "number": 5,
          "titlePali": "5. Indriyavibhaṅgo",
          "titleId": "Naskah 5. Indriyavibhaṅgo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-ap-vbh-6",
          "number": 6,
          "titlePali": "6. Paṭiccasamuppādavibhaṅgo",
          "titleId": "Naskah 6. Paṭiccasamuppādavibhaṅgo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-ap-vbh-7",
          "number": 7,
          "titlePali": "7. Satipaṭṭhānavibhaṅgo",
          "titleId": "Naskah 7. Satipaṭṭhānavibhaṅgo",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-ap-vbh-8",
          "number": 8,
          "titlePali": "8. Sammappadhānavibhaṅgo",
          "titleId": "Naskah 8. Sammappadhānavibhaṅgo",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-ap-vbh-9",
          "number": 9,
          "titlePali": "9. Iddhipādavibhaṅgo",
          "titleId": "Naskah 9. Iddhipādavibhaṅgo",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-ap-vbh-10",
          "number": 10,
          "titlePali": "10. Bojjhaṅgavibhaṅgo",
          "titleId": "Naskah 10. Bojjhaṅgavibhaṅgo",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-ap-vbh-11",
          "number": 11,
          "titlePali": "11. Maggaṅgavibhaṅgo",
          "titleId": "Naskah 11. Maggaṅgavibhaṅgo",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-ap-vbh-12",
          "number": 12,
          "titlePali": "12. Jhānavibhaṅgo",
          "titleId": "Naskah 12. Jhānavibhaṅgo",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-ap-vbh-13",
          "number": 13,
          "titlePali": "13. Appamaññāvibhaṅgo",
          "titleId": "Naskah 13. Appamaññāvibhaṅgo",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-ap-vbh-14",
          "number": 14,
          "titlePali": "14. Sikkhāpadavibhaṅgo",
          "titleId": "Naskah 14. Sikkhāpadavibhaṅgo",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-ap-vbh-15",
          "number": 15,
          "titlePali": "15. Paṭisambhidāvibhaṅgo",
          "titleId": "Naskah 15. Paṭisambhidāvibhaṅgo",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-ap-vbh-16",
          "number": 16,
          "titlePali": "16. Ñāṇavibhaṅgo",
          "titleId": "Naskah 16. Ñāṇavibhaṅgo",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-ap-vbh-17",
          "number": 17,
          "titlePali": "17. Khuddakavatthuvibhaṅgo",
          "titleId": "Naskah 17. Khuddakavatthuvibhaṅgo",
          "verses": "Bagian 17"
        },
        {
          "id": "tika-ap-vbh-18",
          "number": 18,
          "titlePali": "18. Dhammahadayavibhaṅgo",
          "titleId": "Naskah 18. Dhammahadayavibhaṅgo",
          "verses": "Bagian 18"
        },
        {
          "id": "tika-ap-vbh-18a",
          "number": 19,
          "titlePali": "Vibhaṅga-anuṭīkā",
          "titleId": "Naskah Vibhaṅga-anuṭīkā",
          "verses": "Bagian 19"
        }
      ]
    },
    {
      "id": "tika-ap-pp",
      "uid": "tika-ap-pp-1",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Pañcapakaraṇa-mūlaṭīkā",
      "titleId": "Naskah Pañcapakaraṇa-mūlaṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pañcapakaraṇa-mūlaṭīkā.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-ap-pp-1",
          "number": 1,
          "titlePali": "Dhātukathāpakaraṇa-mūlaṭīkā",
          "titleId": "Naskah Dhātukathāpakaraṇa-mūlaṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-ap-pp-2",
          "number": 2,
          "titlePali": "Puggalapaññattipakaraṇa-mūlaṭīkā",
          "titleId": "Naskah Puggalapaññattipakaraṇa-mūlaṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-ap-pp-3",
          "number": 3,
          "titlePali": "Kathāvatthupakaraṇa-mūlaṭīkā",
          "titleId": "Naskah Kathāvatthupakaraṇa-mūlaṭīkā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-ap-pp-4",
          "number": 4,
          "titlePali": "Yamakapakaraṇa-mūlaṭīkā",
          "titleId": "Naskah Yamakapakaraṇa-mūlaṭīkā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-ap-pp-5",
          "number": 5,
          "titlePali": "Paṭṭhānapakaraṇa-mūlaṭīkā",
          "titleId": "Naskah Paṭṭhānapakaraṇa-mūlaṭīkā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "tika2-ap-dhs",
      "uid": "tika2-ap-dhs-0",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Dhammasaṅgaṇī-anuṭīkā",
      "titleId": "Naskah Dhammasaṅgaṇī-anuṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dhammasaṅgaṇī-anuṭīkā.",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika2-ap-dhs-0",
          "number": 1,
          "titlePali": "Vīsatigāthāvaṇṇanā",
          "titleId": "Naskah Vīsatigāthāvaṇṇanā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika2-ap-dhs-0a",
          "number": 2,
          "titlePali": "Nidānakathāvaṇṇanā",
          "titleId": "Naskah Nidānakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika2-ap-dhs-1",
          "number": 3,
          "titlePali": "1. Cittuppādakaṇḍaṃ",
          "titleId": "Naskah 1. Cittuppādakaṇḍaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "tika2-ap-dhs-2",
          "number": 4,
          "titlePali": "2. Rūpakaṇḍaṃ",
          "titleId": "Naskah 2. Rūpakaṇḍaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "tika2-ap-dhs-3",
          "number": 5,
          "titlePali": "3. Nikkhepakaṇḍaṃ",
          "titleId": "Naskah 3. Nikkhepakaṇḍaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "tika2-ap-dhs-4",
          "number": 6,
          "titlePali": "4. Aṭṭhakathākaṇḍaṃ",
          "titleId": "Naskah 4. Aṭṭhakathākaṇḍaṃ",
          "verses": "Bagian 6"
        }
      ]
    },
    {
      "id": "tika2-ap-pp",
      "uid": "tika2-ap-pp-1",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Pañcapakaraṇa-anuṭīkā",
      "titleId": "Naskah Pañcapakaraṇa-anuṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pañcapakaraṇa-anuṭīkā.",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika2-ap-pp-1",
          "number": 1,
          "titlePali": "Pañcapakaraṇa-anuṭīkā",
          "titleId": "Naskah Pañcapakaraṇa-anuṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika2-ap-pp-2",
          "number": 2,
          "titlePali": "Dhātukathāpakaraṇa-anuṭīkā",
          "titleId": "Naskah Dhātukathāpakaraṇa-anuṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika2-ap-pp-3",
          "number": 3,
          "titlePali": "Puggalapaññattipakaraṇa-anuṭīkā",
          "titleId": "Naskah Puggalapaññattipakaraṇa-anuṭīkā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika2-ap-pp-4",
          "number": 4,
          "titlePali": "Kathāvatthupakaraṇa-anuṭīkā",
          "titleId": "Naskah Kathāvatthupakaraṇa-anuṭīkā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika2-ap-pp-5",
          "number": 5,
          "titlePali": "Yamakapakaraṇa-anuṭīkā",
          "titleId": "Naskah Yamakapakaraṇa-anuṭīkā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika2-ap-pp-6",
          "number": 6,
          "titlePali": "Paṭṭhānapakaraṇa-anuṭīkā",
          "titleId": "Naskah Paṭṭhānapakaraṇa-anuṭīkā",
          "verses": "Bagian 6"
        }
      ]
    },
    {
      "id": "tika-abhidhammavataro-namarupaparicchedo",
      "uid": "tika-abhidhammavataro-namarupaparicchedo-1",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Abhidhammāvatāro-nāmarūpaparicchedo",
      "titleId": "Naskah Abhidhammāvatāro-nāmarūpaparicchedo",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Abhidhammāvatāro-nāmarūpaparicchedo.",
      "vaggasCount": 43,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "43 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-1",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-2",
          "number": 2,
          "titlePali": "1. Paṭhamo paricchedo",
          "titleId": "Naskah 1. Paṭhamo paricchedo",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-3",
          "number": 3,
          "titlePali": "2. Dutiyo paricchedo",
          "titleId": "Naskah 2. Dutiyo paricchedo",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-4",
          "number": 4,
          "titlePali": "3. Tatiyo paricchedo",
          "titleId": "Naskah 3. Tatiyo paricchedo",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-5",
          "number": 5,
          "titlePali": "4. Catuttho paricchedo",
          "titleId": "Naskah 4. Catuttho paricchedo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-6",
          "number": 6,
          "titlePali": "5. Pañcamo paricchedo",
          "titleId": "Naskah 5. Pañcamo paricchedo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-7",
          "number": 7,
          "titlePali": "6. Chaṭṭho paricchedo",
          "titleId": "Naskah 6. Chaṭṭho paricchedo",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-8",
          "number": 8,
          "titlePali": "7. Sattamo paricchedo",
          "titleId": "Naskah 7. Sattamo paricchedo",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-9",
          "number": 9,
          "titlePali": "8. Aṭṭhamo paricchedo",
          "titleId": "Naskah 8. Aṭṭhamo paricchedo",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-10",
          "number": 10,
          "titlePali": "9. Navamo paricchedo",
          "titleId": "Naskah 9. Navamo paricchedo",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-11",
          "number": 11,
          "titlePali": "10. Dasamo paricchedo",
          "titleId": "Naskah 10. Dasamo paricchedo",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-12",
          "number": 12,
          "titlePali": "11. Ekādasamo paricchedo",
          "titleId": "Naskah 11. Ekādasamo paricchedo",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-13",
          "number": 13,
          "titlePali": "12. Dvādasamo paricchedo",
          "titleId": "Naskah 12. Dvādasamo paricchedo",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-14",
          "number": 14,
          "titlePali": "13. Terasamo paricchedo",
          "titleId": "Naskah 13. Terasamo paricchedo",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-15",
          "number": 15,
          "titlePali": "14. Cuddasamo paricchedo",
          "titleId": "Naskah 14. Cuddasamo paricchedo",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-16",
          "number": 16,
          "titlePali": "15. Pannarasamo paricchedo",
          "titleId": "Naskah 15. Pannarasamo paricchedo",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-17",
          "number": 17,
          "titlePali": "16. Soḷasamo paricchedo",
          "titleId": "Naskah 16. Soḷasamo paricchedo",
          "verses": "Bagian 17"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-18",
          "number": 18,
          "titlePali": "17. Sattarasamo paricchedo",
          "titleId": "Naskah 17. Sattarasamo paricchedo",
          "verses": "Bagian 18"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-19",
          "number": 19,
          "titlePali": "18. Aṭṭhārasamo paricchedo",
          "titleId": "Naskah 18. Aṭṭhārasamo paricchedo",
          "verses": "Bagian 19"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-20",
          "number": 20,
          "titlePali": "19. Ekūnavīsatimo paricchedo",
          "titleId": "Naskah 19. Ekūnavīsatimo paricchedo",
          "verses": "Bagian 20"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-21",
          "number": 21,
          "titlePali": "20. Vīsatimo paricchedo",
          "titleId": "Naskah 20. Vīsatimo paricchedo",
          "verses": "Bagian 21"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-22",
          "number": 22,
          "titlePali": "21. Ekavīsatimo paricchedo",
          "titleId": "Naskah 21. Ekavīsatimo paricchedo",
          "verses": "Bagian 22"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-23",
          "number": 23,
          "titlePali": "22. Bāvīsatimo paricchedo",
          "titleId": "Naskah 22. Bāvīsatimo paricchedo",
          "verses": "Bagian 23"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-24",
          "number": 24,
          "titlePali": "23. Tevīsatimo paricchedo",
          "titleId": "Naskah 23. Tevīsatimo paricchedo",
          "verses": "Bagian 24"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-25",
          "number": 25,
          "titlePali": "24. Catuvīsatimo paricchedo",
          "titleId": "Naskah 24. Catuvīsatimo paricchedo",
          "verses": "Bagian 25"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-26",
          "number": 26,
          "titlePali": "1. Paṭhamo paricchedo",
          "titleId": "Naskah 1. Paṭhamo paricchedo",
          "verses": "Bagian 26"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-27",
          "number": 27,
          "titlePali": "2. Dutiyo paricchedo",
          "titleId": "Naskah 2. Dutiyo paricchedo",
          "verses": "Bagian 27"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-28",
          "number": 28,
          "titlePali": "3. Tatiyo paricchedo",
          "titleId": "Naskah 3. Tatiyo paricchedo",
          "verses": "Bagian 28"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-29",
          "number": 29,
          "titlePali": "4. Catuttho paricchedo",
          "titleId": "Naskah 4. Catuttho paricchedo",
          "verses": "Bagian 29"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-30",
          "number": 30,
          "titlePali": "5. Pañcamo paricchedo",
          "titleId": "Naskah 5. Pañcamo paricchedo",
          "verses": "Bagian 30"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-31",
          "number": 31,
          "titlePali": "6. Chaṭṭho paricchedo",
          "titleId": "Naskah 6. Chaṭṭho paricchedo",
          "verses": "Bagian 31"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-32",
          "number": 32,
          "titlePali": "7. Sattamo paricchedo",
          "titleId": "Naskah 7. Sattamo paricchedo",
          "verses": "Bagian 32"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-33",
          "number": 33,
          "titlePali": "8. Aṭṭhamo paricchedo",
          "titleId": "Naskah 8. Aṭṭhamo paricchedo",
          "verses": "Bagian 33"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-34",
          "number": 34,
          "titlePali": "9. Navamo paricchedo",
          "titleId": "Naskah 9. Navamo paricchedo",
          "verses": "Bagian 34"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-35",
          "number": 35,
          "titlePali": "10. Dasamo paricchedo",
          "titleId": "Naskah 10. Dasamo paricchedo",
          "verses": "Bagian 35"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-36",
          "number": 36,
          "titlePali": "11. Ekādasamo paricchedo",
          "titleId": "Naskah 11. Ekādasamo paricchedo",
          "verses": "Bagian 36"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-37",
          "number": 37,
          "titlePali": "12. Dvādasamo paricchedo",
          "titleId": "Naskah 12. Dvādasamo paricchedo",
          "verses": "Bagian 37"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-38",
          "number": 38,
          "titlePali": "13. Terasamo paricchedo",
          "titleId": "Naskah 13. Terasamo paricchedo",
          "verses": "Bagian 38"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-39",
          "number": 39,
          "titlePali": "1. Paṭhamo paricchedo",
          "titleId": "Naskah 1. Paṭhamo paricchedo",
          "verses": "Bagian 39"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-40",
          "number": 40,
          "titlePali": "2. Dutiyo paricchedo",
          "titleId": "Naskah 2. Dutiyo paricchedo",
          "verses": "Bagian 40"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-41",
          "number": 41,
          "titlePali": "3. Tatiyo paricchedo",
          "titleId": "Naskah 3. Tatiyo paricchedo",
          "verses": "Bagian 41"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-42",
          "number": 42,
          "titlePali": "4. Catuttho paricchedo",
          "titleId": "Naskah 4. Catuttho paricchedo",
          "verses": "Bagian 42"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-43",
          "number": 43,
          "titlePali": "5. Pañcamo paricchedo",
          "titleId": "Naskah 5. Pañcamo paricchedo",
          "verses": "Bagian 43"
        }
      ]
    },
    {
      "id": "tika-abhidhammatthasangaho",
      "uid": "tika-abhidhammatthasangaho-0",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Abhidhammatthasaṅgaho",
      "titleId": "Naskah Abhidhammatthasaṅgaho",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Abhidhammatthasaṅgaho.",
      "vaggasCount": 12,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "12 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-abhidhammatthasangaho-0",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-abhidhammatthasangaho-0a",
          "number": 2,
          "titlePali": "Catuparamatthadhammo",
          "titleId": "Naskah Catuparamatthadhammo",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-abhidhammatthasangaho-1",
          "number": 3,
          "titlePali": "1. Cittaparicchedo",
          "titleId": "Naskah 1. Cittaparicchedo",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-abhidhammatthasangaho-2",
          "number": 4,
          "titlePali": "2. Cetasikaparicchedo",
          "titleId": "Naskah 2. Cetasikaparicchedo",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-abhidhammatthasangaho-3",
          "number": 5,
          "titlePali": "3. Pakiṇṇakaparicchedo",
          "titleId": "Naskah 3. Pakiṇṇakaparicchedo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-abhidhammatthasangaho-4",
          "number": 6,
          "titlePali": "4. Vīthiparicchedo",
          "titleId": "Naskah 4. Vīthiparicchedo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-abhidhammatthasangaho-5",
          "number": 7,
          "titlePali": "5. Vīthimuttaparicchedo",
          "titleId": "Naskah 5. Vīthimuttaparicchedo",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-abhidhammatthasangaho-6",
          "number": 8,
          "titlePali": "6. Rūpaparicchedo",
          "titleId": "Naskah 6. Rūpaparicchedo",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-abhidhammatthasangaho-7",
          "number": 9,
          "titlePali": "7. Samuccayaparicchedo",
          "titleId": "Naskah 7. Samuccayaparicchedo",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-abhidhammatthasangaho-8",
          "number": 10,
          "titlePali": "8. Paccayaparicchedo",
          "titleId": "Naskah 8. Paccayaparicchedo",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-abhidhammatthasangaho-9",
          "number": 11,
          "titlePali": "9. Kammaṭṭhānaparicchedo",
          "titleId": "Naskah 9. Kammaṭṭhānaparicchedo",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-abhidhammatthasangaho-9a",
          "number": 12,
          "titlePali": "Abhidhammatthavibhāvinīṭīkā",
          "titleId": "Naskah Abhidhammatthavibhāvinīṭīkā",
          "verses": "Bagian 12"
        }
      ]
    },
    {
      "id": "tika-abhidhammavatara-puranatika",
      "uid": "tika-abhidhammavatara-puranatika-1",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Abhidhammāvatāra-purāṇaṭīkā",
      "titleId": "Naskah Abhidhammāvatāra-purāṇaṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Abhidhammāvatāra-purāṇaṭīkā.",
      "vaggasCount": 48,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "48 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-abhidhammavatara-puranatika-1",
          "number": 1,
          "titlePali": "1. Paṭhamo paricchedo",
          "titleId": "Naskah 1. Paṭhamo paricchedo",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-2",
          "number": 2,
          "titlePali": "2. Dutiyo paricchedo",
          "titleId": "Naskah 2. Dutiyo paricchedo",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-3",
          "number": 3,
          "titlePali": "3. Tatiyo paricchedo",
          "titleId": "Naskah 3. Tatiyo paricchedo",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-4",
          "number": 4,
          "titlePali": "4. Catuttho paricchedo",
          "titleId": "Naskah 4. Catuttho paricchedo",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-5",
          "number": 5,
          "titlePali": "5. Pañcamo paricchedo",
          "titleId": "Naskah 5. Pañcamo paricchedo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-6",
          "number": 6,
          "titlePali": "6. Chaṭṭho paricchedo",
          "titleId": "Naskah 6. Chaṭṭho paricchedo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-7",
          "number": 7,
          "titlePali": "7. Sattamo paricchedo",
          "titleId": "Naskah 7. Sattamo paricchedo",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-8",
          "number": 8,
          "titlePali": "8. Aṭṭhamo paricchedo",
          "titleId": "Naskah 8. Aṭṭhamo paricchedo",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-9",
          "number": 9,
          "titlePali": "9. Navamo paricchedo",
          "titleId": "Naskah 9. Navamo paricchedo",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-10",
          "number": 10,
          "titlePali": "10. Dasamo paricchedo",
          "titleId": "Naskah 10. Dasamo paricchedo",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-11",
          "number": 11,
          "titlePali": "11. Ekādasamo paricchedo",
          "titleId": "Naskah 11. Ekādasamo paricchedo",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-12",
          "number": 12,
          "titlePali": "12. Dvādasamo paricchedo",
          "titleId": "Naskah 12. Dvādasamo paricchedo",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-13",
          "number": 13,
          "titlePali": "13. Terasamo paricchedo",
          "titleId": "Naskah 13. Terasamo paricchedo",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-14",
          "number": 14,
          "titlePali": "14. Cuddasamo paricchedo",
          "titleId": "Naskah 14. Cuddasamo paricchedo",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-15",
          "number": 15,
          "titlePali": "15. Pannarasamo paricchedo",
          "titleId": "Naskah 15. Pannarasamo paricchedo",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-16",
          "number": 16,
          "titlePali": "16. Soḷasamo paricchedo",
          "titleId": "Naskah 16. Soḷasamo paricchedo",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-17",
          "number": 17,
          "titlePali": "17. Sattarasamo paricchedo",
          "titleId": "Naskah 17. Sattarasamo paricchedo",
          "verses": "Bagian 17"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-18",
          "number": 18,
          "titlePali": "18. Aṭṭhārasamo paricchedo",
          "titleId": "Naskah 18. Aṭṭhārasamo paricchedo",
          "verses": "Bagian 18"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-19",
          "number": 19,
          "titlePali": "19. Ekūnavīsatimo paricchedo",
          "titleId": "Naskah 19. Ekūnavīsatimo paricchedo",
          "verses": "Bagian 19"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-20",
          "number": 20,
          "titlePali": "20. Vīsatimo paricchedo",
          "titleId": "Naskah 20. Vīsatimo paricchedo",
          "verses": "Bagian 20"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-21",
          "number": 21,
          "titlePali": "21. Ekavīsatimo paricchedo",
          "titleId": "Naskah 21. Ekavīsatimo paricchedo",
          "verses": "Bagian 21"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-22",
          "number": 22,
          "titlePali": "22. Dvāvīsatimo paricchedo",
          "titleId": "Naskah 22. Dvāvīsatimo paricchedo",
          "verses": "Bagian 22"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-23",
          "number": 23,
          "titlePali": "23. Tevīsatimo paricchedo",
          "titleId": "Naskah 23. Tevīsatimo paricchedo",
          "verses": "Bagian 23"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-24",
          "number": 24,
          "titlePali": "24. Catuvīsatimo paricchedo",
          "titleId": "Naskah 24. Catuvīsatimo paricchedo",
          "verses": "Bagian 24"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-25",
          "number": 25,
          "titlePali": "1. Paṭhamo paricchedo",
          "titleId": "Naskah 1. Paṭhamo paricchedo",
          "verses": "Bagian 25"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-26",
          "number": 26,
          "titlePali": "2. Dutiyo paricchedo",
          "titleId": "Naskah 2. Dutiyo paricchedo",
          "verses": "Bagian 26"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-27",
          "number": 27,
          "titlePali": "3. Tatiyo paricchedo",
          "titleId": "Naskah 3. Tatiyo paricchedo",
          "verses": "Bagian 27"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-28",
          "number": 28,
          "titlePali": "4. Catuttho paricchedo",
          "titleId": "Naskah 4. Catuttho paricchedo",
          "verses": "Bagian 28"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-29",
          "number": 29,
          "titlePali": "5. Pañcamo paricchedo",
          "titleId": "Naskah 5. Pañcamo paricchedo",
          "verses": "Bagian 29"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-30",
          "number": 30,
          "titlePali": "6. Chaṭṭho paricchedo",
          "titleId": "Naskah 6. Chaṭṭho paricchedo",
          "verses": "Bagian 30"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-31",
          "number": 31,
          "titlePali": "7. Sattamo paricchedo",
          "titleId": "Naskah 7. Sattamo paricchedo",
          "verses": "Bagian 31"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-32",
          "number": 32,
          "titlePali": "8. Aṭṭhamo paricchedo",
          "titleId": "Naskah 8. Aṭṭhamo paricchedo",
          "verses": "Bagian 32"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-33",
          "number": 33,
          "titlePali": "9. Navamo paricchedo",
          "titleId": "Naskah 9. Navamo paricchedo",
          "verses": "Bagian 33"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-34",
          "number": 34,
          "titlePali": "10. Dasamo paricchedo",
          "titleId": "Naskah 10. Dasamo paricchedo",
          "verses": "Bagian 34"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-35",
          "number": 35,
          "titlePali": "11. Ekādasamo paricchedo",
          "titleId": "Naskah 11. Ekādasamo paricchedo",
          "verses": "Bagian 35"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-36",
          "number": 36,
          "titlePali": "12. Dvādasamo paricchedo",
          "titleId": "Naskah 12. Dvādasamo paricchedo",
          "verses": "Bagian 36"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-37",
          "number": 37,
          "titlePali": "13. Terasamo paricchedo",
          "titleId": "Naskah 13. Terasamo paricchedo",
          "verses": "Bagian 37"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-38",
          "number": 38,
          "titlePali": "14. Cuddasamo paricchedo",
          "titleId": "Naskah 14. Cuddasamo paricchedo",
          "verses": "Bagian 38"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-39",
          "number": 39,
          "titlePali": "15. Pannarasamo paricchedo",
          "titleId": "Naskah 15. Pannarasamo paricchedo",
          "verses": "Bagian 39"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-40",
          "number": 40,
          "titlePali": "16. Soḷasamo paricchedo",
          "titleId": "Naskah 16. Soḷasamo paricchedo",
          "verses": "Bagian 40"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-41",
          "number": 41,
          "titlePali": "17. Sattarasamo paricchedo",
          "titleId": "Naskah 17. Sattarasamo paricchedo",
          "verses": "Bagian 41"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-42",
          "number": 42,
          "titlePali": "18. Aṭṭhārasamo paricchedo",
          "titleId": "Naskah 18. Aṭṭhārasamo paricchedo",
          "verses": "Bagian 42"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-43",
          "number": 43,
          "titlePali": "19. Ekūnavīsatimo paricchedo",
          "titleId": "Naskah 19. Ekūnavīsatimo paricchedo",
          "verses": "Bagian 43"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-44",
          "number": 44,
          "titlePali": "20. Vīsatimo paricchedo",
          "titleId": "Naskah 20. Vīsatimo paricchedo",
          "verses": "Bagian 44"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-45",
          "number": 45,
          "titlePali": "21. Ekavīsatimo paricchedo",
          "titleId": "Naskah 21. Ekavīsatimo paricchedo",
          "verses": "Bagian 45"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-46",
          "number": 46,
          "titlePali": "22. Bāvīsatimo paricchedo",
          "titleId": "Naskah 22. Bāvīsatimo paricchedo",
          "verses": "Bagian 46"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-47",
          "number": 47,
          "titlePali": "23. Tevīsatimo paricchedo",
          "titleId": "Naskah 23. Tevīsatimo paricchedo",
          "verses": "Bagian 47"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-48",
          "number": 48,
          "titlePali": "24. Catuvīsatimo paricchedo",
          "titleId": "Naskah 24. Catuvīsatimo paricchedo",
          "verses": "Bagian 48"
        }
      ]
    },
    {
      "id": "tika-abhidhammamatikapali",
      "uid": "tika-abhidhammamatikapali-1",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Abhidhammamātikāpāḷi",
      "titleId": "Naskah Abhidhammamātikāpāḷi",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Abhidhammamātikāpāḷi.",
      "vaggasCount": 8,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "8 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-abhidhammamatikapali-1",
          "number": 1,
          "titlePali": "1. Dhammasaṅgaṇīmātikā",
          "titleId": "Naskah 1. Dhammasaṅgaṇīmātikā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-abhidhammamatikapali-2",
          "number": 2,
          "titlePali": "2. Vibhaṅgamātikā",
          "titleId": "Naskah 2. Vibhaṅgamātikā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-abhidhammamatikapali-3",
          "number": 3,
          "titlePali": "3. Dhātukathāmātikā",
          "titleId": "Naskah 3. Dhātukathāmātikā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-abhidhammamatikapali-4",
          "number": 4,
          "titlePali": "4. Puggalapaññattimātikā",
          "titleId": "Naskah 4. Puggalapaññattimātikā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-abhidhammamatikapali-5",
          "number": 5,
          "titlePali": "5. Kathāvatthumātikā",
          "titleId": "Naskah 5. Kathāvatthumātikā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-abhidhammamatikapali-6",
          "number": 6,
          "titlePali": "6. Yamakamātikā",
          "titleId": "Naskah 6. Yamakamātikā",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-abhidhammamatikapali-7",
          "number": 7,
          "titlePali": "7. Paṭṭhānamātikā",
          "titleId": "Naskah 7. Paṭṭhānamātikā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-abhidhammamatikapali-7a",
          "number": 8,
          "titlePali": "Mohavicchedanī",
          "titleId": "Naskah Mohavicchedanī",
          "verses": "Bagian 8"
        }
      ]
    }
  ],
  "anya-visuddhimagga": [
    {
      "id": "anya-vism",
      "uid": "anya-vism-0",
      "nikaya": "Visuddhimagga",
      "titlePali": "Visuddhimagga",
      "titleId": "Jalan Pemurnian (Sīla, Samādhi, Paññā)",
      "desc": "Karya agung terlengkap ensiklopedia meditasi dan filsafat Theravāda oleh Bhadantācariya Buddhaghosa.",
      "vaggasCount": 24,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "24 Bagian",
      "coverTag": "Magnum Opus",
      "sections": [
        {
          "id": "anya-vism-0",
          "number": 1,
          "titlePali": "Nidānādikathā",
          "titleId": "Naskah Nidānādikathā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-vism-1",
          "number": 2,
          "titlePali": "1. Sīlaniddeso",
          "titleId": "Naskah 1. Sīlaniddeso",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-vism-2",
          "number": 3,
          "titlePali": "2. Dhutaṅganiddeso",
          "titleId": "Naskah 2. Dhutaṅganiddeso",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-vism-3",
          "number": 4,
          "titlePali": "3. Kammaṭṭhānaggahaṇaniddeso",
          "titleId": "Naskah 3. Kammaṭṭhānaggahaṇaniddeso",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-vism-4",
          "number": 5,
          "titlePali": "4. Pathavīkasiṇaniddeso",
          "titleId": "Naskah 4. Pathavīkasiṇaniddeso",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-vism-5",
          "number": 6,
          "titlePali": "5. Sesakasiṇaniddeso",
          "titleId": "Naskah 5. Sesakasiṇaniddeso",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-vism-6",
          "number": 7,
          "titlePali": "6. Asubhakammaṭṭhānaniddeso",
          "titleId": "Naskah 6. Asubhakammaṭṭhānaniddeso",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-vism-7",
          "number": 8,
          "titlePali": "7. Chaanussatiniddeso",
          "titleId": "Naskah 7. Chaanussatiniddeso",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-vism-8",
          "number": 9,
          "titlePali": "8. Anussatikammaṭṭhānaniddeso",
          "titleId": "Naskah 8. Anussatikammaṭṭhānaniddeso",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-vism-9",
          "number": 10,
          "titlePali": "9. Brahmavihāraniddeso",
          "titleId": "Naskah 9. Brahmavihāraniddeso",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-vism-10",
          "number": 11,
          "titlePali": "10. Āruppaniddeso",
          "titleId": "Naskah 10. Āruppaniddeso",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-vism-11",
          "number": 12,
          "titlePali": "11. Samādhiniddeso",
          "titleId": "Naskah 11. Samādhiniddeso",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-vism-12",
          "number": 13,
          "titlePali": "12. Iddhividhaniddeso",
          "titleId": "Naskah 12. Iddhividhaniddeso",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-vism-13",
          "number": 14,
          "titlePali": "13. Abhiññāniddeso",
          "titleId": "Naskah 13. Abhiññāniddeso",
          "verses": "Bagian 14"
        },
        {
          "id": "anya-vism-14",
          "number": 15,
          "titlePali": "14. Khandhaniddeso",
          "titleId": "Naskah 14. Khandhaniddeso",
          "verses": "Bagian 15"
        },
        {
          "id": "anya-vism-15",
          "number": 16,
          "titlePali": "15. Āyatanadhātuniddeso",
          "titleId": "Naskah 15. Āyatanadhātuniddeso",
          "verses": "Bagian 16"
        },
        {
          "id": "anya-vism-16",
          "number": 17,
          "titlePali": "16. Indriyasaccaniddeso",
          "titleId": "Naskah 16. Indriyasaccaniddeso",
          "verses": "Bagian 17"
        },
        {
          "id": "anya-vism-17",
          "number": 18,
          "titlePali": "17. Paññābhūminiddeso",
          "titleId": "Naskah 17. Paññābhūminiddeso",
          "verses": "Bagian 18"
        },
        {
          "id": "anya-vism-18",
          "number": 19,
          "titlePali": "18. Diṭṭhivisuddhiniddeso",
          "titleId": "Naskah 18. Diṭṭhivisuddhiniddeso",
          "verses": "Bagian 19"
        },
        {
          "id": "anya-vism-19",
          "number": 20,
          "titlePali": "19. Kaṅkhāvitaraṇavisuddhiniddeso",
          "titleId": "Naskah 19. Kaṅkhāvitaraṇavisuddhiniddeso",
          "verses": "Bagian 20"
        },
        {
          "id": "anya-vism-20",
          "number": 21,
          "titlePali": "20. Maggāmaggañāṇadassanavisuddhiniddeso",
          "titleId": "Naskah 20. Maggāmaggañāṇadassanavisuddhiniddeso",
          "verses": "Bagian 21"
        },
        {
          "id": "anya-vism-21",
          "number": 22,
          "titlePali": "21. Paṭipadāñāṇadassanavisuddhiniddeso",
          "titleId": "Naskah 21. Paṭipadāñāṇadassanavisuddhiniddeso",
          "verses": "Bagian 22"
        },
        {
          "id": "anya-vism-22",
          "number": 23,
          "titlePali": "22. Ñāṇadassanavisuddhiniddeso",
          "titleId": "Naskah 22. Ñāṇadassanavisuddhiniddeso",
          "verses": "Bagian 23"
        },
        {
          "id": "anya-vism-23",
          "number": 24,
          "titlePali": "23. Paññābhāvanānisaṃsaniddeso",
          "titleId": "Naskah 23. Paññābhāvanānisaṃsaniddeso",
          "verses": "Bagian 24"
        }
      ]
    },
    {
      "id": "anya-vismt",
      "uid": "anya-vismt-0",
      "nikaya": "Visuddhimagga",
      "titlePali": "Visuddhimagga-mahāṭīkā",
      "titleId": "Komentar Penjelas Visuddhimagga-mahāṭīkā",
      "desc": "Penjelasan analitis istilah mendalam Visuddhimagga oleh Ācariya Dhammapāla.",
      "vaggasCount": 25,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "25 Bagian",
      "coverTag": "Tafsir Filosofis",
      "sections": [
        {
          "id": "anya-vismt-0",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-vismt-0a",
          "number": 2,
          "titlePali": "Nidānādikathāvaṇṇanā",
          "titleId": "Naskah Nidānādikathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-vismt-1",
          "number": 3,
          "titlePali": "1. Sīlaniddesavaṇṇanā",
          "titleId": "Naskah 1. Sīlaniddesavaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-vismt-2",
          "number": 4,
          "titlePali": "2. Dhutaṅganiddesavaṇṇanā",
          "titleId": "Naskah 2. Dhutaṅganiddesavaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-vismt-3",
          "number": 5,
          "titlePali": "3. Kammaṭṭhānaggahaṇaniddesavaṇṇanā",
          "titleId": "Naskah 3. Kammaṭṭhānaggahaṇaniddesavaṇṇanā",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-vismt-4",
          "number": 6,
          "titlePali": "4. Pathavīkasiṇaniddesavaṇṇanā",
          "titleId": "Naskah 4. Pathavīkasiṇaniddesavaṇṇanā",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-vismt-5",
          "number": 7,
          "titlePali": "5. Sesakasiṇaniddesavaṇṇanā",
          "titleId": "Naskah 5. Sesakasiṇaniddesavaṇṇanā",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-vismt-6",
          "number": 8,
          "titlePali": "6. Asubhakammaṭṭhānaniddesavaṇṇanā",
          "titleId": "Naskah 6. Asubhakammaṭṭhānaniddesavaṇṇanā",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-vismt-7",
          "number": 9,
          "titlePali": "7. Chaanussatiniddesavaṇṇanā",
          "titleId": "Naskah 7. Chaanussatiniddesavaṇṇanā",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-vismt-8",
          "number": 10,
          "titlePali": "8. Anussatikammaṭṭhānaniddesavaṇṇanā",
          "titleId": "Naskah 8. Anussatikammaṭṭhānaniddesavaṇṇanā",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-vismt-9",
          "number": 11,
          "titlePali": "9. Brahmavihāraniddesavaṇṇanā",
          "titleId": "Naskah 9. Brahmavihāraniddesavaṇṇanā",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-vismt-10",
          "number": 12,
          "titlePali": "10. Āruppaniddesavaṇṇanā",
          "titleId": "Naskah 10. Āruppaniddesavaṇṇanā",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-vismt-11",
          "number": 13,
          "titlePali": "11. Samādhiniddesavaṇṇanā",
          "titleId": "Naskah 11. Samādhiniddesavaṇṇanā",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-vismt-12",
          "number": 14,
          "titlePali": "12. Iddhividhaniddesavaṇṇanā",
          "titleId": "Naskah 12. Iddhividhaniddesavaṇṇanā",
          "verses": "Bagian 14"
        },
        {
          "id": "anya-vismt-13",
          "number": 15,
          "titlePali": "13. Abhiññāniddesavaṇṇanā",
          "titleId": "Naskah 13. Abhiññāniddesavaṇṇanā",
          "verses": "Bagian 15"
        },
        {
          "id": "anya-vismt-14",
          "number": 16,
          "titlePali": "14. Khandhaniddesavaṇṇanā",
          "titleId": "Naskah 14. Khandhaniddesavaṇṇanā",
          "verses": "Bagian 16"
        },
        {
          "id": "anya-vismt-15",
          "number": 17,
          "titlePali": "15. Āyatanadhātuniddesavaṇṇanā",
          "titleId": "Naskah 15. Āyatanadhātuniddesavaṇṇanā",
          "verses": "Bagian 17"
        },
        {
          "id": "anya-vismt-16",
          "number": 18,
          "titlePali": "16. Indriyasaccaniddesavaṇṇanā",
          "titleId": "Naskah 16. Indriyasaccaniddesavaṇṇanā",
          "verses": "Bagian 18"
        },
        {
          "id": "anya-vismt-17",
          "number": 19,
          "titlePali": "17. Paññābhūminiddesavaṇṇanā",
          "titleId": "Naskah 17. Paññābhūminiddesavaṇṇanā",
          "verses": "Bagian 19"
        },
        {
          "id": "anya-vismt-18",
          "number": 20,
          "titlePali": "18. Diṭṭhivisuddhiniddesavaṇṇanā",
          "titleId": "Naskah 18. Diṭṭhivisuddhiniddesavaṇṇanā",
          "verses": "Bagian 20"
        },
        {
          "id": "anya-vismt-19",
          "number": 21,
          "titlePali": "19. Kaṅkhāvitaraṇavisuddhiniddesavaṇṇanā",
          "titleId": "Naskah 19. Kaṅkhāvitaraṇavisuddhiniddesavaṇṇanā",
          "verses": "Bagian 21"
        },
        {
          "id": "anya-vismt-20",
          "number": 22,
          "titlePali": "20. Maggāmaggañāṇadassanavisuddhiniddesavaṇṇanā",
          "titleId": "Naskah 20. Maggāmaggañāṇadassanavisuddhiniddesavaṇṇanā",
          "verses": "Bagian 22"
        },
        {
          "id": "anya-vismt-21",
          "number": 23,
          "titlePali": "21. Paṭipadāñāṇadassanavisuddhiniddesavaṇṇanā",
          "titleId": "Naskah 21. Paṭipadāñāṇadassanavisuddhiniddesavaṇṇanā",
          "verses": "Bagian 23"
        },
        {
          "id": "anya-vismt-22",
          "number": 24,
          "titlePali": "22. Ñāṇadassanavisuddhiniddesavaṇṇanā",
          "titleId": "Naskah 22. Ñāṇadassanavisuddhiniddesavaṇṇanā",
          "verses": "Bagian 24"
        },
        {
          "id": "anya-vismt-23",
          "number": 25,
          "titlePali": "23. Paññābhāvanānisaṃsaniddesavaṇṇanā",
          "titleId": "Naskah 23. Paññābhāvanānisaṃsaniddesavaṇṇanā",
          "verses": "Bagian 25"
        }
      ]
    },
    {
      "id": "anya-vismn",
      "uid": "anya-vismn-1",
      "nikaya": "Visuddhimagga",
      "titlePali": "Visuddhimagga nidānakathā",
      "titleId": "Kisah Pembuka Visuddhimagga Nidānakathā",
      "desc": "Sejarah dan latar belakang penyusunan kitab Jalan Pemurnian.",
      "vaggasCount": 37,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "37 Bagian",
      "coverTag": "Latar Sejarah",
      "sections": [
        {
          "id": "anya-vismn-1",
          "number": 1,
          "titlePali": "Mahāvaṃsa-buddhaghosakathā",
          "titleId": "Naskah Mahāvaṃsa-buddhaghosakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-vismn-2",
          "number": 2,
          "titlePali": "Jātidesavicāraṇā",
          "titleId": "Naskah Jātidesavicāraṇā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-vismn-3",
          "number": 3,
          "titlePali": "Brāhmaṇakulavicāraṇā",
          "titleId": "Naskah Brāhmaṇakulavicāraṇā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-vismn-4",
          "number": 4,
          "titlePali": "Patañjalivādavicāraṇā",
          "titleId": "Naskah Patañjalivādavicāraṇā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-vismn-5",
          "number": 5,
          "titlePali": "Kabbasatthavicāraṇā",
          "titleId": "Naskah Kabbasatthavicāraṇā",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-vismn-6",
          "number": 6,
          "titlePali": "Bāhusaccaguṇamakkhanaṃ",
          "titleId": "Naskah Bāhusaccaguṇamakkhanaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-vismn-7",
          "number": 7,
          "titlePali": "Mahāyānikanayavicāraṇā",
          "titleId": "Naskah Mahāyānikanayavicāraṇā",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-vismn-8",
          "number": 8,
          "titlePali": "Sāsanappavattikkamo",
          "titleId": "Naskah Sāsanappavattikkamo",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-vismn-9",
          "number": 9,
          "titlePali": "Abhayagirinikāyuppatti",
          "titleId": "Naskah Abhayagirinikāyuppatti",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-vismn-10",
          "number": 10,
          "titlePali": "Dhammarucinikāyuppatti",
          "titleId": "Naskah Dhammarucinikāyuppatti",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-vismn-11",
          "number": 11,
          "titlePali": "Piṭakattayassa potthakāropanaṃ",
          "titleId": "Naskah Piṭakattayassa potthakāropanaṃ",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-vismn-12",
          "number": 12,
          "titlePali": "Adhammavāduppatti",
          "titleId": "Naskah Adhammavāduppatti",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-vismn-13",
          "number": 13,
          "titlePali": "Vetullavādassa paṭhamaniggaho",
          "titleId": "Naskah Vetullavādassa paṭhamaniggaho",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-vismn-14",
          "number": 14,
          "titlePali": "Sāgaliyanikāyuppatti",
          "titleId": "Naskah Sāgaliyanikāyuppatti",
          "verses": "Bagian 14"
        },
        {
          "id": "anya-vismn-15",
          "number": 15,
          "titlePali": "Vetullavādassa dutiyaniggaho",
          "titleId": "Naskah Vetullavādassa dutiyaniggaho",
          "verses": "Bagian 15"
        },
        {
          "id": "anya-vismn-16",
          "number": 16,
          "titlePali": "Vetullavādo",
          "titleId": "Naskah Vetullavādo",
          "verses": "Bagian 16"
        },
        {
          "id": "anya-vismn-17",
          "number": 17,
          "titlePali": "Mahāvihāranāsanaṃ",
          "titleId": "Naskah Mahāvihāranāsanaṃ",
          "verses": "Bagian 17"
        },
        {
          "id": "anya-vismn-18",
          "number": 18,
          "titlePali": "Jetavanavāsinikāyuppatti",
          "titleId": "Naskah Jetavanavāsinikāyuppatti",
          "verses": "Bagian 18"
        },
        {
          "id": "anya-vismn-19",
          "number": 19,
          "titlePali": "Phāhiyamaddhānakkamakathā",
          "titleId": "Naskah Phāhiyamaddhānakkamakathā",
          "verses": "Bagian 19"
        },
        {
          "id": "anya-vismn-20",
          "number": 20,
          "titlePali": "Marammaraṭṭhikabhāvakathā",
          "titleId": "Naskah Marammaraṭṭhikabhāvakathā",
          "verses": "Bagian 20"
        },
        {
          "id": "anya-vismn-21",
          "number": 21,
          "titlePali": "Dakkhiṇaindiyaraṭṭhikabhāvayutti",
          "titleId": "Naskah Dakkhiṇaindiyaraṭṭhikabhāvayutti",
          "verses": "Bagian 21"
        },
        {
          "id": "anya-vismn-22",
          "number": 22,
          "titlePali": "Ācariyabuddhaghosattherassa aṭṭhuppatti",
          "titleId": "Naskah Ācariyabuddhaghosattherassa aṭṭhuppatti",
          "verses": "Bagian 22"
        },
        {
          "id": "anya-vismn-23",
          "number": 23,
          "titlePali": "Āyācanakāraṇaṃ",
          "titleId": "Naskah Āyācanakāraṇaṃ",
          "verses": "Bagian 23"
        },
        {
          "id": "anya-vismn-24",
          "number": 24,
          "titlePali": "Visuddhimaggassa karaṇaṃ",
          "titleId": "Naskah Visuddhimaggassa karaṇaṃ",
          "verses": "Bagian 24"
        },
        {
          "id": "anya-vismn-25",
          "number": 25,
          "titlePali": "Tannissayo",
          "titleId": "Naskah Tannissayo",
          "verses": "Bagian 25"
        },
        {
          "id": "anya-vismn-26",
          "number": 26,
          "titlePali": "Takkaraṇappakāro",
          "titleId": "Naskah Takkaraṇappakāro",
          "verses": "Bagian 26"
        },
        {
          "id": "anya-vismn-27",
          "number": 27,
          "titlePali": "Vimuttimaggapakaraṇaṃ",
          "titleId": "Naskah Vimuttimaggapakaraṇaṃ",
          "verses": "Bagian 27"
        },
        {
          "id": "anya-vismn-28",
          "number": 28,
          "titlePali": "Nissayaṭṭhakathāvibhāvanā",
          "titleId": "Naskah Nissayaṭṭhakathāvibhāvanā",
          "verses": "Bagian 28"
        },
        {
          "id": "anya-vismn-29",
          "number": 29,
          "titlePali": "Porāṇavacanadassanaṃ",
          "titleId": "Naskah Porāṇavacanadassanaṃ",
          "verses": "Bagian 29"
        },
        {
          "id": "anya-vismn-30",
          "number": 30,
          "titlePali": "Vinayaṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Vinayaṭṭhakathākaraṇaṃ",
          "verses": "Bagian 30"
        },
        {
          "id": "anya-vismn-31",
          "number": 31,
          "titlePali": "Āgamaṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Āgamaṭṭhakathākaraṇaṃ",
          "verses": "Bagian 31"
        },
        {
          "id": "anya-vismn-32",
          "number": 32,
          "titlePali": "Abhidhammaṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Abhidhammaṭṭhakathākaraṇaṃ",
          "verses": "Bagian 32"
        },
        {
          "id": "anya-vismn-33",
          "number": 33,
          "titlePali": "Kaṅkhāvitaraṇīaṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Kaṅkhāvitaraṇīaṭṭhakathākaraṇaṃ",
          "verses": "Bagian 33"
        },
        {
          "id": "anya-vismn-34",
          "number": 34,
          "titlePali": "Dhammapadaṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Dhammapadaṭṭhakathākaraṇaṃ",
          "verses": "Bagian 34"
        },
        {
          "id": "anya-vismn-35",
          "number": 35,
          "titlePali": "Paramatthajotikāṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Paramatthajotikāṭṭhakathākaraṇaṃ",
          "verses": "Bagian 35"
        },
        {
          "id": "anya-vismn-36",
          "number": 36,
          "titlePali": "Jātakaṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Jātakaṭṭhakathākaraṇaṃ",
          "verses": "Bagian 36"
        },
        {
          "id": "anya-vismn-37",
          "number": 37,
          "titlePali": "Sakalalokapatthārakāraṇaṃ",
          "titleId": "Naskah Sakalalokapatthārakāraṇaṃ",
          "verses": "Bagian 37"
        }
      ]
    }
  ],
  "anya-sangayana": [
    {
      "id": "anya-puvi-dn",
      "uid": "anya-puvi-dn-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Dīghanikāya (pu-vi)",
      "titleId": "Naskah Dīghanikāya (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dīghanikāya (pu-vi).",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-dn-1",
          "number": 1,
          "titlePali": "Sīlakkhandhavaggasutta",
          "titleId": "Naskah Sīlakkhandhavaggasutta",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-puvi-dn-2",
          "number": 2,
          "titlePali": "Brahmajālasutta",
          "titleId": "Naskah Brahmajālasutta",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-puvi-dn-3",
          "number": 3,
          "titlePali": "Sāmaññaphalasutta",
          "titleId": "Naskah Sāmaññaphalasutta",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "anya-puvi-mn",
      "uid": "anya-puvi-mn-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Majjhimanikāya (pu-vi)",
      "titleId": "Naskah Majjhimanikāya (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Majjhimanikāya (pu-vi).",
      "vaggasCount": 2,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "2 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-mn-1",
          "number": 1,
          "titlePali": "Mūlapaṇṇāsapāḷi",
          "titleId": "Naskah Mūlapaṇṇāsapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-puvi-mn-2",
          "number": 2,
          "titlePali": "Majjhimapaṇṇāsapāḷi",
          "titleId": "Naskah Majjhimapaṇṇāsapāḷi",
          "verses": "Bagian 2"
        }
      ]
    },
    {
      "id": "anya-puvi-sn",
      "uid": "anya-puvi-sn-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Saṃyuttanikāya (pu-vi)",
      "titleId": "Naskah Saṃyuttanikāya (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Saṃyuttanikāya (pu-vi).",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-sn-1",
          "number": 1,
          "titlePali": "Sagāthāvaggapāḷi",
          "titleId": "Naskah Sagāthāvaggapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-puvi-sn-2",
          "number": 2,
          "titlePali": "Nidānavaggapāḷi",
          "titleId": "Naskah Nidānavaggapāḷi",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-puvi-sn-3",
          "number": 3,
          "titlePali": "Khandhavaggasaṃyuttapāḷi",
          "titleId": "Naskah Khandhavaggasaṃyuttapāḷi",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-puvi-sn-4",
          "number": 4,
          "titlePali": "Saḷāyatanavaggasaṃyuttapāḷi",
          "titleId": "Naskah Saḷāyatanavaggasaṃyuttapāḷi",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-puvi-sn-5",
          "number": 5,
          "titlePali": "Mahāvaggasaṃyuttapāḷi",
          "titleId": "Naskah Mahāvaggasaṃyuttapāḷi",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "anya-puvi-an",
      "uid": "anya-puvi-an-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Aṅguttaranikāya (pu-vi)",
      "titleId": "Naskah Aṅguttaranikāya (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Aṅguttaranikāya (pu-vi).",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-an-1",
          "number": 1,
          "titlePali": "Aṅguttaranikāye",
          "titleId": "Naskah Aṅguttaranikāye",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-puvi-vp",
      "uid": "anya-puvi-vp-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Vinayapiṭaka (pu-vi)",
      "titleId": "Naskah Vinayapiṭaka (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vinayapiṭaka (pu-vi).",
      "vaggasCount": 11,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "11 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-vp-1",
          "number": 1,
          "titlePali": "Saṃgāyanassa pucchā vissajjanā",
          "titleId": "Naskah Saṃgāyanassa pucchā vissajjanā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-puvi-vp-2",
          "number": 2,
          "titlePali": "Okāsa dānakathā",
          "titleId": "Naskah Okāsa dānakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-puvi-vp-3",
          "number": 3,
          "titlePali": "Paṭhama pārājika sikkhāpucchā",
          "titleId": "Naskah Paṭhama pārājika sikkhāpucchā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-puvi-vp-4",
          "number": 4,
          "titlePali": "Okāsa dānakathā",
          "titleId": "Naskah Okāsa dānakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-puvi-vp-5",
          "number": 5,
          "titlePali": "Dutiya pārājika sikkhāpucchā",
          "titleId": "Naskah Dutiya pārājika sikkhāpucchā",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-puvi-vp-6",
          "number": 6,
          "titlePali": "Tatiya pārājika sikkhāpucchā",
          "titleId": "Naskah Tatiya pārājika sikkhāpucchā",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-puvi-vp-7",
          "number": 7,
          "titlePali": "Catuttha pārājika sikkhāpucchā",
          "titleId": "Naskah Catuttha pārājika sikkhāpucchā",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-puvi-vp-8",
          "number": 8,
          "titlePali": "Saṅghādisesa sikkhāpucchā",
          "titleId": "Naskah Saṅghādisesa sikkhāpucchā",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-puvi-vp-9",
          "number": 9,
          "titlePali": "Nissaggipācittiya",
          "titleId": "Naskah Nissaggipācittiya",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-puvi-vp-10",
          "number": 10,
          "titlePali": "Mahāvaggapāḷi",
          "titleId": "Naskah Mahāvaggapāḷi",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-puvi-vp-11",
          "number": 11,
          "titlePali": "Cūḷavaggapāḷi",
          "titleId": "Naskah Cūḷavaggapāḷi",
          "verses": "Bagian 11"
        }
      ]
    },
    {
      "id": "anya-puvi-ap",
      "uid": "anya-puvi-ap-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Abhidhammapiṭaka (pu-vi)",
      "titleId": "Naskah Abhidhammapiṭaka (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Abhidhammapiṭaka (pu-vi).",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-ap-1",
          "number": 1,
          "titlePali": "Abhidhammapiṭaka",
          "titleId": "Naskah Abhidhammapiṭaka",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-puvi-atta",
      "uid": "anya-puvi-atta-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Aṭṭhakathā (pu-vi)",
      "titleId": "Naskah Aṭṭhakathā (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Aṭṭhakathā (pu-vi).",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-atta-1",
          "number": 1,
          "titlePali": "Aṭṭhakathā",
          "titleId": "Naskah Aṭṭhakathā",
          "verses": "Bagian 1"
        }
      ]
    }
  ],
  "anya-ledi": [
    {
      "id": "anya-niruttidipani",
      "uid": "anya-niruttidipani-0",
      "nikaya": "Leḍī sayāḍo gantha-saṅgaho",
      "titlePali": "Niruttidīpanī",
      "titleId": "Naskah Niruttidīpanī",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Niruttidīpanī.",
      "vaggasCount": 8,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "8 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-niruttidipani-0",
          "number": 1,
          "titlePali": "Ganthārambha",
          "titleId": "Naskah Ganthārambha",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-niruttidipani-1",
          "number": 2,
          "titlePali": "1. Sandhikaṇḍa",
          "titleId": "Naskah 1. Sandhikaṇḍa",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-niruttidipani-2",
          "number": 3,
          "titlePali": "2. Nāmakaṇḍa",
          "titleId": "Naskah 2. Nāmakaṇḍa",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-niruttidipani-3",
          "number": 4,
          "titlePali": "3. Kārakakaṇḍa",
          "titleId": "Naskah 3. Kārakakaṇḍa",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-niruttidipani-4",
          "number": 5,
          "titlePali": "4. Samāsakaṇḍa",
          "titleId": "Naskah 4. Samāsakaṇḍa",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-niruttidipani-5",
          "number": 6,
          "titlePali": "5. Taddhita",
          "titleId": "Naskah 5. Taddhita",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-niruttidipani-6",
          "number": 7,
          "titlePali": "6. Ākhyātakaṇḍa",
          "titleId": "Naskah 6. Ākhyātakaṇḍa",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-niruttidipani-7",
          "number": 8,
          "titlePali": "7. Kitakaṇḍa",
          "titleId": "Naskah 7. Kitakaṇḍa",
          "verses": "Bagian 8"
        }
      ]
    },
    {
      "id": "anya-paramatthadipani-sangahamahatikapatha",
      "uid": "anya-paramatthadipani-sangahamahatikapatha-1",
      "nikaya": "Leḍī sayāḍo gantha-saṅgaho",
      "titlePali": "Paramatthadīpanī saṅgahamahāṭīkāpāṭha",
      "titleId": "Naskah Paramatthadīpanī saṅgahamahāṭīkāpāṭha",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Paramatthadīpanī saṅgahamahāṭīkāpāṭha.",
      "vaggasCount": 13,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "13 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-1",
          "number": 1,
          "titlePali": "Saṅgaha mahāṭīkā pāṭha",
          "titleId": "Naskah Saṅgaha mahāṭīkā pāṭha",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-2",
          "number": 2,
          "titlePali": "Pathamagāthā-paramatthadīpanī",
          "titleId": "Naskah Pathamagāthā-paramatthadīpanī",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-3",
          "number": 3,
          "titlePali": "Dutīyagāthā-paramatthadīpanī",
          "titleId": "Naskah Dutīyagāthā-paramatthadīpanī",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-4",
          "number": 4,
          "titlePali": "Cittasaṅgaha-paramatthadīpanī",
          "titleId": "Naskah Cittasaṅgaha-paramatthadīpanī",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-5",
          "number": 5,
          "titlePali": "Cetasikasaṅgaha paramatthadīpanī",
          "titleId": "Naskah Cetasikasaṅgaha paramatthadīpanī",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-6",
          "number": 6,
          "titlePali": "Pakiṇṇaka saṅgaha paramatthadīpanī",
          "titleId": "Naskah Pakiṇṇaka saṅgaha paramatthadīpanī",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-7",
          "number": 7,
          "titlePali": "Vīthi saṅgaha paramatthadīpanī",
          "titleId": "Naskah Vīthi saṅgaha paramatthadīpanī",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-8",
          "number": 8,
          "titlePali": "Vīthimutta saṅgaha paramatthadīpanī",
          "titleId": "Naskah Vīthimutta saṅgaha paramatthadīpanī",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-9",
          "number": 9,
          "titlePali": "Rūpa saṅgaha paramatthadīpanī",
          "titleId": "Naskah Rūpa saṅgaha paramatthadīpanī",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-10",
          "number": 10,
          "titlePali": "Samuccaya saṅgaha paramatthadīpanī",
          "titleId": "Naskah Samuccaya saṅgaha paramatthadīpanī",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-11",
          "number": 11,
          "titlePali": "Paccaya saṅgaha paramatthadīpanī",
          "titleId": "Naskah Paccaya saṅgaha paramatthadīpanī",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-12",
          "number": 12,
          "titlePali": "Kammaṭṭhāna saṅgaha paramatthadīpanī",
          "titleId": "Naskah Kammaṭṭhāna saṅgaha paramatthadīpanī",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-paramatthadipani-sangahamahatikapatha-13",
          "number": 13,
          "titlePali": "Nigama paramatthadīpanī",
          "titleId": "Naskah Nigama paramatthadīpanī",
          "verses": "Bagian 13"
        }
      ]
    },
    {
      "id": "anya-anudipanipatha",
      "uid": "anya-anudipanipatha-1",
      "nikaya": "Leḍī sayāḍo gantha-saṅgaho",
      "titlePali": "Anudīpanīpāṭha",
      "titleId": "Naskah Anudīpanīpāṭha",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Anudīpanīpāṭha.",
      "vaggasCount": 9,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "9 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-anudipanipatha-1",
          "number": 1,
          "titlePali": "1. Cittasaṅgahaanudīpanā",
          "titleId": "Naskah 1. Cittasaṅgahaanudīpanā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-anudipanipatha-2",
          "number": 2,
          "titlePali": "2. Cetasikasaṅgahaanudīpanā",
          "titleId": "Naskah 2. Cetasikasaṅgahaanudīpanā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-anudipanipatha-3",
          "number": 3,
          "titlePali": "3. Pakiṇṇakasaṅgahaanudīpanā",
          "titleId": "Naskah 3. Pakiṇṇakasaṅgahaanudīpanā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-anudipanipatha-4",
          "number": 4,
          "titlePali": "4. Vīthisaṅgahaanudīpanā",
          "titleId": "Naskah 4. Vīthisaṅgahaanudīpanā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-anudipanipatha-5",
          "number": 5,
          "titlePali": "5. Vīthimuttasaṅgahaanudīpanā",
          "titleId": "Naskah 5. Vīthimuttasaṅgahaanudīpanā",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-anudipanipatha-6",
          "number": 6,
          "titlePali": "6. Rūpasaṅgahaanudīpanā",
          "titleId": "Naskah 6. Rūpasaṅgahaanudīpanā",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-anudipanipatha-7",
          "number": 7,
          "titlePali": "7. Samuccayasaṅgahaanudīpanā",
          "titleId": "Naskah 7. Samuccayasaṅgahaanudīpanā",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-anudipanipatha-8",
          "number": 8,
          "titlePali": "8. Paccayasaṅgahaanudīpanā",
          "titleId": "Naskah 8. Paccayasaṅgahaanudīpanā",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-anudipanipatha-9",
          "number": 9,
          "titlePali": "9. Kammaṭṭhānasaṅgahaanudīpanā",
          "titleId": "Naskah 9. Kammaṭṭhānasaṅgahaanudīpanā",
          "verses": "Bagian 9"
        }
      ]
    },
    {
      "id": "anya-patthanuddesa-dipanipatha",
      "uid": "anya-patthanuddesa-dipanipatha-1",
      "nikaya": "Leḍī sayāḍo gantha-saṅgaho",
      "titlePali": "Paṭṭhānuddesa dīpanīpāṭha",
      "titleId": "Naskah Paṭṭhānuddesa dīpanīpāṭha",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Paṭṭhānuddesa dīpanīpāṭha.",
      "vaggasCount": 22,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "22 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-patthanuddesa-dipanipatha-1",
          "number": 1,
          "titlePali": "1. Hetupaccayo",
          "titleId": "Naskah 1. Hetupaccayo",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-2",
          "number": 2,
          "titlePali": "2. Ārammaṇapaccayo",
          "titleId": "Naskah 2. Ārammaṇapaccayo",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-3",
          "number": 3,
          "titlePali": "3. Adhipatipaccayo",
          "titleId": "Naskah 3. Adhipatipaccayo",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-4",
          "number": 4,
          "titlePali": "4. Anantarapaccayo",
          "titleId": "Naskah 4. Anantarapaccayo",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-5",
          "number": 5,
          "titlePali": "5. Samanantarapaccayo",
          "titleId": "Naskah 5. Samanantarapaccayo",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-6",
          "number": 6,
          "titlePali": "6. Sahajātapaccayo",
          "titleId": "Naskah 6. Sahajātapaccayo",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-7",
          "number": 7,
          "titlePali": "7. Aññamaññapaccayo",
          "titleId": "Naskah 7. Aññamaññapaccayo",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-8",
          "number": 8,
          "titlePali": "8. Nissayapaccayo",
          "titleId": "Naskah 8. Nissayapaccayo",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-9",
          "number": 9,
          "titlePali": "9. Upanissayapaccayo",
          "titleId": "Naskah 9. Upanissayapaccayo",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-10",
          "number": 10,
          "titlePali": "10. Purejātapaccayo",
          "titleId": "Naskah 10. Purejātapaccayo",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-11",
          "number": 11,
          "titlePali": "11. Pacchājātapaccayo",
          "titleId": "Naskah 11. Pacchājātapaccayo",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-12",
          "number": 12,
          "titlePali": "12. Āsevanapaccayo",
          "titleId": "Naskah 12. Āsevanapaccayo",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-13",
          "number": 13,
          "titlePali": "13. Kammapaccayo",
          "titleId": "Naskah 13. Kammapaccayo",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-14",
          "number": 14,
          "titlePali": "14. Vipākapaccayo",
          "titleId": "Naskah 14. Vipākapaccayo",
          "verses": "Bagian 14"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-15",
          "number": 15,
          "titlePali": "15. Āhārapaccayo",
          "titleId": "Naskah 15. Āhārapaccayo",
          "verses": "Bagian 15"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-16",
          "number": 16,
          "titlePali": "16. Indriyapaccayo",
          "titleId": "Naskah 16. Indriyapaccayo",
          "verses": "Bagian 16"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-17",
          "number": 17,
          "titlePali": "17. Jhānapaccayo",
          "titleId": "Naskah 17. Jhānapaccayo",
          "verses": "Bagian 17"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-18",
          "number": 18,
          "titlePali": "18. Maggapaccayo",
          "titleId": "Naskah 18. Maggapaccayo",
          "verses": "Bagian 18"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-19",
          "number": 19,
          "titlePali": "19. Sampayuttapaccayo",
          "titleId": "Naskah 19. Sampayuttapaccayo",
          "verses": "Bagian 19"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-20",
          "number": 20,
          "titlePali": "20. Vippayuttapaccayo",
          "titleId": "Naskah 20. Vippayuttapaccayo",
          "verses": "Bagian 20"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-21",
          "number": 21,
          "titlePali": "21. Atthipaccayo",
          "titleId": "Naskah 21. Atthipaccayo",
          "verses": "Bagian 21"
        },
        {
          "id": "anya-patthanuddesa-dipanipatha-22",
          "number": 22,
          "titlePali": "22. Natthipaccayo",
          "titleId": "Naskah 22. Natthipaccayo",
          "verses": "Bagian 22"
        }
      ]
    }
  ],
  "anya-vandana": [
    {
      "id": "anya-namakkaratika",
      "uid": "anya-namakkaratika-1",
      "nikaya": "Buddha-vandanā gantha-saṅgaho",
      "titlePali": "Namakkāraṭīkā",
      "titleId": "Naskah Namakkāraṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Namakkāraṭīkā.",
      "vaggasCount": 2,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "2 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-namakkaratika-1",
          "number": 1,
          "titlePali": "Namakkārapāḷi",
          "titleId": "Naskah Namakkārapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-namakkaratika-2",
          "number": 2,
          "titlePali": "Namakkāraṭīkā",
          "titleId": "Naskah Namakkāraṭīkā",
          "verses": "Bagian 2"
        }
      ]
    },
    {
      "id": "anya-mahapanamapatha",
      "uid": "anya-mahapanamapatha-1",
      "nikaya": "Buddha-vandanā gantha-saṅgaho",
      "titlePali": "Mahāpaṇāmapāṭha",
      "titleId": "Naskah Mahāpaṇāmapāṭha",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Mahāpaṇāmapāṭha.",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-mahapanamapatha-1",
          "number": 1,
          "titlePali": "Mahāpaṇāmapāṭha",
          "titleId": "Naskah Mahāpaṇāmapāṭha",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-mahapanamapatha-2",
          "number": 2,
          "titlePali": "Tigumbacetiya thomanā",
          "titleId": "Naskah Tigumbacetiya thomanā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-mahapanamapatha-3",
          "number": 3,
          "titlePali": "Vāsamālinīkya",
          "titleId": "Naskah Vāsamālinīkya",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "anya-lakkhanato-buddhathomanagatha",
      "uid": "anya-lakkhanato-buddhathomanagatha-1",
      "nikaya": "Buddha-vandanā gantha-saṅgaho",
      "titlePali": "Lakkhaṇāto buddhathomanāgāthā",
      "titleId": "Naskah Lakkhaṇāto buddhathomanāgāthā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Lakkhaṇāto buddhathomanāgāthā.",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-lakkhanato-buddhathomanagatha-1",
          "number": 1,
          "titlePali": "Buddhathomanāgāthā",
          "titleId": "Naskah Buddhathomanāgāthā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-lakkhanato-buddhathomanagatha-2",
          "number": 2,
          "titlePali": "Buddhavandanā",
          "titleId": "Naskah Buddhavandanā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-lakkhanato-buddhathomanagatha-3",
          "number": 3,
          "titlePali": "Uṇṇālomikanātha vandanā",
          "titleId": "Naskah Uṇṇālomikanātha vandanā",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "anya-sutavandana",
      "uid": "anya-sutavandana-1",
      "nikaya": "Buddha-vandanā gantha-saṅgaho",
      "titlePali": "Sutavandanā",
      "titleId": "Naskah Sutavandanā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Sutavandanā.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-sutavandana-1",
          "number": 1,
          "titlePali": "Suttavandanā",
          "titleId": "Naskah Suttavandanā",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-kamalanjali",
      "uid": "anya-kamalanjali-1",
      "nikaya": "Buddha-vandanā gantha-saṅgaho",
      "titlePali": "Kamalāñjali",
      "titleId": "Naskah Kamalāñjali",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Kamalāñjali.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-kamalanjali-1",
          "number": 1,
          "titlePali": "Kamalāñjali",
          "titleId": "Naskah Kamalāñjali",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-jinalankara",
      "uid": "anya-jinalankara-1",
      "nikaya": "Buddha-vandanā gantha-saṅgaho",
      "titlePali": "Jinālaṅkāra",
      "titleId": "Naskah Jinālaṅkāra",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Jinālaṅkāra.",
      "vaggasCount": 30,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "30 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-jinalankara-1",
          "number": 1,
          "titlePali": "Paṇāmadīpanīgāthā",
          "titleId": "Naskah Paṇāmadīpanīgāthā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-jinalankara-2",
          "number": 2,
          "titlePali": "Yogāvacarasampattidīpanīgāthā",
          "titleId": "Naskah Yogāvacarasampattidīpanīgāthā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-jinalankara-3",
          "number": 3,
          "titlePali": "Vatthuvisodhanīgāthā",
          "titleId": "Naskah Vatthuvisodhanīgāthā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-jinalankara-4",
          "number": 4,
          "titlePali": "Anaññasādhāraṇadīpanīgāthā",
          "titleId": "Naskah Anaññasādhāraṇadīpanīgāthā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-jinalankara-5",
          "number": 5,
          "titlePali": "Abhinīhāradīpanīgāthā",
          "titleId": "Naskah Abhinīhāradīpanīgāthā",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-jinalankara-6",
          "number": 6,
          "titlePali": "Bodhisambhāradīpanīgāthā",
          "titleId": "Naskah Bodhisambhāradīpanīgāthā",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-jinalankara-7",
          "number": 7,
          "titlePali": "Gabbhokkantidīpanīgāthā",
          "titleId": "Naskah Gabbhokkantidīpanīgāthā",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-jinalankara-8",
          "number": 8,
          "titlePali": "Vijāyanamaṅgaladīpanīgāthā",
          "titleId": "Naskah Vijāyanamaṅgaladīpanīgāthā",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-jinalankara-9",
          "number": 9,
          "titlePali": "Agāriyasampattidīpanīgāthā",
          "titleId": "Naskah Agāriyasampattidīpanīgāthā",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-jinalankara-10",
          "number": 10,
          "titlePali": "Nekkhammajjhāsayadīpanīyamakagāthā",
          "titleId": "Naskah Nekkhammajjhāsayadīpanīyamakagāthā",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-jinalankara-11",
          "number": 11,
          "titlePali": "Pāduddhāravimhayadīpanīgāthā",
          "titleId": "Naskah Pāduddhāravimhayadīpanīgāthā",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-jinalankara-12",
          "number": 12,
          "titlePali": "Apunarāvattigamanadīpanīyamakagāthā",
          "titleId": "Naskah Apunarāvattigamanadīpanīyamakagāthā",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-jinalankara-13",
          "number": 13,
          "titlePali": "Dvipādabyāsayamakagāthā",
          "titleId": "Naskah Dvipādabyāsayamakagāthā",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-jinalankara-14",
          "number": 14,
          "titlePali": "Tipādabyāsayamakagāthā",
          "titleId": "Naskah Tipādabyāsayamakagāthā",
          "verses": "Bagian 14"
        },
        {
          "id": "anya-jinalankara-15",
          "number": 15,
          "titlePali": "Pādabyāsamahāyamakagāthā",
          "titleId": "Naskah Pādabyāsamahāyamakagāthā",
          "verses": "Bagian 15"
        },
        {
          "id": "anya-jinalankara-16",
          "number": 16,
          "titlePali": "Abyāpetādyantayamakagāthā",
          "titleId": "Naskah Abyāpetādyantayamakagāthā",
          "verses": "Bagian 16"
        },
        {
          "id": "anya-jinalankara-17",
          "number": 17,
          "titlePali": "Paṭilomayamakagāthā",
          "titleId": "Naskah Paṭilomayamakagāthā",
          "verses": "Bagian 17"
        },
        {
          "id": "anya-jinalankara-18",
          "number": 18,
          "titlePali": "Ekaṭhānikādiyamakagāthā",
          "titleId": "Naskah Ekaṭhānikādiyamakagāthā",
          "verses": "Bagian 18"
        },
        {
          "id": "anya-jinalankara-19",
          "number": 19,
          "titlePali": "Akkharuttarikayamakagāthā",
          "titleId": "Naskah Akkharuttarikayamakagāthā",
          "verses": "Bagian 19"
        },
        {
          "id": "anya-jinalankara-20",
          "number": 20,
          "titlePali": "Paheḷigāthā",
          "titleId": "Naskah Paheḷigāthā",
          "verses": "Bagian 20"
        },
        {
          "id": "anya-jinalankara-21",
          "number": 21,
          "titlePali": "Byāpetādiyamakagāthā",
          "titleId": "Naskah Byāpetādiyamakagāthā",
          "verses": "Bagian 21"
        },
        {
          "id": "anya-jinalankara-22",
          "number": 22,
          "titlePali": "Mahāpadhānadīpanīgāthā",
          "titleId": "Naskah Mahāpadhānadīpanīgāthā",
          "verses": "Bagian 22"
        },
        {
          "id": "anya-jinalankara-23",
          "number": 23,
          "titlePali": "Māraparājayadīpanīgāthā",
          "titleId": "Naskah Māraparājayadīpanīgāthā",
          "verses": "Bagian 23"
        },
        {
          "id": "anya-jinalankara-24",
          "number": 24,
          "titlePali": "Abhisambodhidīpanīgāthā",
          "titleId": "Naskah Abhisambodhidīpanīgāthā",
          "verses": "Bagian 24"
        },
        {
          "id": "anya-jinalankara-25",
          "number": 25,
          "titlePali": "Dhammacakkapavattanadīpanīgāthā",
          "titleId": "Naskah Dhammacakkapavattanadīpanīgāthā",
          "verses": "Bagian 25"
        },
        {
          "id": "anya-jinalankara-26",
          "number": 26,
          "titlePali": "Pāṭihāriyadīpanīgāthā",
          "titleId": "Naskah Pāṭihāriyadīpanīgāthā",
          "verses": "Bagian 26"
        },
        {
          "id": "anya-jinalankara-27",
          "number": 27,
          "titlePali": "Navaguṇadīpanīgāthā",
          "titleId": "Naskah Navaguṇadīpanīgāthā",
          "verses": "Bagian 27"
        },
        {
          "id": "anya-jinalankara-28",
          "number": 28,
          "titlePali": "Guṇadīpanīgāthā",
          "titleId": "Naskah Guṇadīpanīgāthā",
          "verses": "Bagian 28"
        },
        {
          "id": "anya-jinalankara-29",
          "number": 29,
          "titlePali": "Pūjānidhānadīpanīgāthā",
          "titleId": "Naskah Pūjānidhānadīpanīgāthā",
          "verses": "Bagian 29"
        },
        {
          "id": "anya-jinalankara-30",
          "number": 30,
          "titlePali": "Patthanādīpanīgāthā",
          "titleId": "Naskah Patthanādīpanīgāthā",
          "verses": "Bagian 30"
        }
      ]
    },
    {
      "id": "anya-pajjamadhu",
      "uid": "anya-pajjamadhu-1",
      "nikaya": "Buddha-vandanā gantha-saṅgaho",
      "titlePali": "Pajjamadhu",
      "titleId": "Naskah Pajjamadhu",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pajjamadhu.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-pajjamadhu-1",
          "number": 1,
          "titlePali": "Pajjamadhu",
          "titleId": "Naskah Pajjamadhu",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-buddhagunagathavali",
      "uid": "anya-buddhagunagathavali-1",
      "nikaya": "Buddha-vandanā gantha-saṅgaho",
      "titlePali": "Buddhaguṇagāthāvalī",
      "titleId": "Naskah Buddhaguṇagāthāvalī",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Buddhaguṇagāthāvalī.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-buddhagunagathavali-1",
          "number": 1,
          "titlePali": "Buddhaguṇagāthāvalī",
          "titleId": "Naskah Buddhaguṇagāthāvalī",
          "verses": "Bagian 1"
        }
      ]
    }
  ],
  "anya-vamsa": [
    {
      "id": "anya-culaganthavamsa",
      "uid": "anya-culaganthavamsa-1",
      "nikaya": "Vaṃsa-gantha-saṅgaho",
      "titlePali": "Cūḷaganthavaṃsa",
      "titleId": "Naskah Cūḷaganthavaṃsa",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Cūḷaganthavaṃsa.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-culaganthavamsa-1",
          "number": 1,
          "titlePali": "1. Piṭakattayaparicchedo",
          "titleId": "Naskah 1. Piṭakattayaparicchedo",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-culaganthavamsa-2",
          "number": 2,
          "titlePali": "2. Ganthakārakācariya-paricchedo",
          "titleId": "Naskah 2. Ganthakārakācariya-paricchedo",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-culaganthavamsa-3",
          "number": 3,
          "titlePali": "3. Ācariyānaṃ sañjātaṭṭhānaparicchedo",
          "titleId": "Naskah 3. Ācariyānaṃ sañjātaṭṭhānaparicchedo",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-culaganthavamsa-4",
          "number": 4,
          "titlePali": "4. Āyāyakācariya-paricchedo",
          "titleId": "Naskah 4. Āyāyakācariya-paricchedo",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-culaganthavamsa-5",
          "number": 5,
          "titlePali": "5. Pakiṇṇaka-paricchedo",
          "titleId": "Naskah 5. Pakiṇṇaka-paricchedo",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "anya-mahavamsa",
      "uid": "anya-mahavamsa-1",
      "nikaya": "Vaṃsa-gantha-saṅgaho",
      "titlePali": "Mahāvaṃsa",
      "titleId": "Naskah Mahāvaṃsa",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Mahāvaṃsa.",
      "vaggasCount": 63,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "63 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-mahavamsa-1",
          "number": 1,
          "titlePali": "Pathamapariccheda",
          "titleId": "Naskah Pathamapariccheda",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-mahavamsa-2",
          "number": 2,
          "titlePali": "Dutiyapariccheda",
          "titleId": "Naskah Dutiyapariccheda",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-mahavamsa-3",
          "number": 3,
          "titlePali": "Tatiya pariccheda",
          "titleId": "Naskah Tatiya pariccheda",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-mahavamsa-4",
          "number": 4,
          "titlePali": "Catuttha pariccheda",
          "titleId": "Naskah Catuttha pariccheda",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-mahavamsa-5",
          "number": 5,
          "titlePali": "Pañcama pariccheda",
          "titleId": "Naskah Pañcama pariccheda",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-mahavamsa-6",
          "number": 6,
          "titlePali": "Chaṭṭhapariccheda",
          "titleId": "Naskah Chaṭṭhapariccheda",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-mahavamsa-7",
          "number": 7,
          "titlePali": "Sattama pariccheda",
          "titleId": "Naskah Sattama pariccheda",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-mahavamsa-8",
          "number": 8,
          "titlePali": "Aṭṭhama pariccheda",
          "titleId": "Naskah Aṭṭhama pariccheda",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-mahavamsa-9",
          "number": 9,
          "titlePali": "Navama pariccheda",
          "titleId": "Naskah Navama pariccheda",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-mahavamsa-10",
          "number": 10,
          "titlePali": "Dasama pariccheda",
          "titleId": "Naskah Dasama pariccheda",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-mahavamsa-11",
          "number": 11,
          "titlePali": "Ekādasama pariccheda",
          "titleId": "Naskah Ekādasama pariccheda",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-mahavamsa-12",
          "number": 12,
          "titlePali": "Dvādasama pariccheda",
          "titleId": "Naskah Dvādasama pariccheda",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-mahavamsa-13",
          "number": 13,
          "titlePali": "Terasama pariccheda",
          "titleId": "Naskah Terasama pariccheda",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-mahavamsa-14",
          "number": 14,
          "titlePali": "Cuddasama pariccheda",
          "titleId": "Naskah Cuddasama pariccheda",
          "verses": "Bagian 14"
        },
        {
          "id": "anya-mahavamsa-15",
          "number": 15,
          "titlePali": "Pañcadasama pariccheda",
          "titleId": "Naskah Pañcadasama pariccheda",
          "verses": "Bagian 15"
        },
        {
          "id": "anya-mahavamsa-16",
          "number": 16,
          "titlePali": "Soḷasama pariccheda",
          "titleId": "Naskah Soḷasama pariccheda",
          "verses": "Bagian 16"
        },
        {
          "id": "anya-mahavamsa-17",
          "number": 17,
          "titlePali": "Sattarasama pariccheda",
          "titleId": "Naskah Sattarasama pariccheda",
          "verses": "Bagian 17"
        },
        {
          "id": "anya-mahavamsa-18",
          "number": 18,
          "titlePali": "Aṭṭhārasama pariccheda",
          "titleId": "Naskah Aṭṭhārasama pariccheda",
          "verses": "Bagian 18"
        },
        {
          "id": "anya-mahavamsa-19",
          "number": 19,
          "titlePali": "Ekūnavīsatima pariccheda",
          "titleId": "Naskah Ekūnavīsatima pariccheda",
          "verses": "Bagian 19"
        },
        {
          "id": "anya-mahavamsa-20",
          "number": 20,
          "titlePali": "Vīsatima pariccheda",
          "titleId": "Naskah Vīsatima pariccheda",
          "verses": "Bagian 20"
        },
        {
          "id": "anya-mahavamsa-21",
          "number": 21,
          "titlePali": "Ekavīsatima pariccheda",
          "titleId": "Naskah Ekavīsatima pariccheda",
          "verses": "Bagian 21"
        },
        {
          "id": "anya-mahavamsa-22",
          "number": 22,
          "titlePali": "Bāvīsatima pariccheda",
          "titleId": "Naskah Bāvīsatima pariccheda",
          "verses": "Bagian 22"
        },
        {
          "id": "anya-mahavamsa-23",
          "number": 23,
          "titlePali": "Tevīsatima pariccheda",
          "titleId": "Naskah Tevīsatima pariccheda",
          "verses": "Bagian 23"
        },
        {
          "id": "anya-mahavamsa-24",
          "number": 24,
          "titlePali": "Catuvīsatima pariccheda",
          "titleId": "Naskah Catuvīsatima pariccheda",
          "verses": "Bagian 24"
        },
        {
          "id": "anya-mahavamsa-25",
          "number": 25,
          "titlePali": "Pañcavīsatima pariccheda",
          "titleId": "Naskah Pañcavīsatima pariccheda",
          "verses": "Bagian 25"
        },
        {
          "id": "anya-mahavamsa-26",
          "number": 26,
          "titlePali": "Chabbīsatima pariccheda",
          "titleId": "Naskah Chabbīsatima pariccheda",
          "verses": "Bagian 26"
        },
        {
          "id": "anya-mahavamsa-27",
          "number": 27,
          "titlePali": "Sattavīsatima pariccheda",
          "titleId": "Naskah Sattavīsatima pariccheda",
          "verses": "Bagian 27"
        },
        {
          "id": "anya-mahavamsa-28",
          "number": 28,
          "titlePali": "Aṭṭhavīsatima pariccheda",
          "titleId": "Naskah Aṭṭhavīsatima pariccheda",
          "verses": "Bagian 28"
        },
        {
          "id": "anya-mahavamsa-29",
          "number": 29,
          "titlePali": "Ekūnatiṃsatima pariccheda",
          "titleId": "Naskah Ekūnatiṃsatima pariccheda",
          "verses": "Bagian 29"
        },
        {
          "id": "anya-mahavamsa-30",
          "number": 30,
          "titlePali": "Tiṃsatima pariccheda",
          "titleId": "Naskah Tiṃsatima pariccheda",
          "verses": "Bagian 30"
        },
        {
          "id": "anya-mahavamsa-31",
          "number": 31,
          "titlePali": "Ekatiṃsatima pariccheda",
          "titleId": "Naskah Ekatiṃsatima pariccheda",
          "verses": "Bagian 31"
        },
        {
          "id": "anya-mahavamsa-32",
          "number": 32,
          "titlePali": "Dvattiṃsatima pariccheda",
          "titleId": "Naskah Dvattiṃsatima pariccheda",
          "verses": "Bagian 32"
        },
        {
          "id": "anya-mahavamsa-33",
          "number": 33,
          "titlePali": "Tettiṃsatima pariccheda",
          "titleId": "Naskah Tettiṃsatima pariccheda",
          "verses": "Bagian 33"
        },
        {
          "id": "anya-mahavamsa-34",
          "number": 34,
          "titlePali": "Catuttiṃsatima pariccheda",
          "titleId": "Naskah Catuttiṃsatima pariccheda",
          "verses": "Bagian 34"
        },
        {
          "id": "anya-mahavamsa-35",
          "number": 35,
          "titlePali": "Pañcatiṃsatimapariccheda",
          "titleId": "Naskah Pañcatiṃsatimapariccheda",
          "verses": "Bagian 35"
        },
        {
          "id": "anya-mahavamsa-36",
          "number": 36,
          "titlePali": "Chattiṃsatima pariccheda",
          "titleId": "Naskah Chattiṃsatima pariccheda",
          "verses": "Bagian 36"
        },
        {
          "id": "anya-mahavamsa-37",
          "number": 37,
          "titlePali": "Sattatiṃsatima pariccheda",
          "titleId": "Naskah Sattatiṃsatima pariccheda",
          "verses": "Bagian 37"
        },
        {
          "id": "anya-mahavamsa-38",
          "number": 38,
          "titlePali": "Aṭṭhatiṃsatima pariccheda",
          "titleId": "Naskah Aṭṭhatiṃsatima pariccheda",
          "verses": "Bagian 38"
        },
        {
          "id": "anya-mahavamsa-39",
          "number": 39,
          "titlePali": "Ekūnacattālīsatima pariccheda",
          "titleId": "Naskah Ekūnacattālīsatima pariccheda",
          "verses": "Bagian 39"
        },
        {
          "id": "anya-mahavamsa-40",
          "number": 40,
          "titlePali": "Cattālīsatima pariccheda",
          "titleId": "Naskah Cattālīsatima pariccheda",
          "verses": "Bagian 40"
        },
        {
          "id": "anya-mahavamsa-41",
          "number": 41,
          "titlePali": "Ekacattālīsatima pariccheda",
          "titleId": "Naskah Ekacattālīsatima pariccheda",
          "verses": "Bagian 41"
        },
        {
          "id": "anya-mahavamsa-42",
          "number": 42,
          "titlePali": "Dvicattālīsatima pariccheda",
          "titleId": "Naskah Dvicattālīsatima pariccheda",
          "verses": "Bagian 42"
        },
        {
          "id": "anya-mahavamsa-43",
          "number": 43,
          "titlePali": "Tecattālīsatima pariccheda",
          "titleId": "Naskah Tecattālīsatima pariccheda",
          "verses": "Bagian 43"
        },
        {
          "id": "anya-mahavamsa-44",
          "number": 44,
          "titlePali": "Catucattālīsatima pariccheda",
          "titleId": "Naskah Catucattālīsatima pariccheda",
          "verses": "Bagian 44"
        },
        {
          "id": "anya-mahavamsa-45",
          "number": 45,
          "titlePali": "Pañcacattālīsatima pariccheda",
          "titleId": "Naskah Pañcacattālīsatima pariccheda",
          "verses": "Bagian 45"
        },
        {
          "id": "anya-mahavamsa-46",
          "number": 46,
          "titlePali": "Chacattālīsatima pariccheda",
          "titleId": "Naskah Chacattālīsatima pariccheda",
          "verses": "Bagian 46"
        },
        {
          "id": "anya-mahavamsa-47",
          "number": 47,
          "titlePali": "Sattacattālīsatima pariccheda",
          "titleId": "Naskah Sattacattālīsatima pariccheda",
          "verses": "Bagian 47"
        },
        {
          "id": "anya-mahavamsa-48",
          "number": 48,
          "titlePali": "Aṭṭhacattālīsatima pariccheda",
          "titleId": "Naskah Aṭṭhacattālīsatima pariccheda",
          "verses": "Bagian 48"
        },
        {
          "id": "anya-mahavamsa-49",
          "number": 49,
          "titlePali": "Ekūnapaññāsatima pariccheda",
          "titleId": "Naskah Ekūnapaññāsatima pariccheda",
          "verses": "Bagian 49"
        },
        {
          "id": "anya-mahavamsa-50",
          "number": 50,
          "titlePali": "Paññāsatima pariccheda",
          "titleId": "Naskah Paññāsatima pariccheda",
          "verses": "Bagian 50"
        },
        {
          "id": "anya-mahavamsa-51",
          "number": 51,
          "titlePali": "Ekapaññāsatima pariccheda",
          "titleId": "Naskah Ekapaññāsatima pariccheda",
          "verses": "Bagian 51"
        },
        {
          "id": "anya-mahavamsa-52",
          "number": 52,
          "titlePali": "Dvipaññāsatima pariccheda",
          "titleId": "Naskah Dvipaññāsatima pariccheda",
          "verses": "Bagian 52"
        },
        {
          "id": "anya-mahavamsa-53",
          "number": 53,
          "titlePali": "Tivaññāsatima paccheda",
          "titleId": "Naskah Tivaññāsatima paccheda",
          "verses": "Bagian 53"
        },
        {
          "id": "anya-mahavamsa-54",
          "number": 54,
          "titlePali": "Catupaññāsatima pariccheda",
          "titleId": "Naskah Catupaññāsatima pariccheda",
          "verses": "Bagian 54"
        },
        {
          "id": "anya-mahavamsa-55",
          "number": 55,
          "titlePali": "Pañcapaññāsatima pariccheda",
          "titleId": "Naskah Pañcapaññāsatima pariccheda",
          "verses": "Bagian 55"
        },
        {
          "id": "anya-mahavamsa-56",
          "number": 56,
          "titlePali": "Chapaññāsatima pariccheda",
          "titleId": "Naskah Chapaññāsatima pariccheda",
          "verses": "Bagian 56"
        },
        {
          "id": "anya-mahavamsa-57",
          "number": 57,
          "titlePali": "Sattapaññāsatima pariccheda",
          "titleId": "Naskah Sattapaññāsatima pariccheda",
          "verses": "Bagian 57"
        },
        {
          "id": "anya-mahavamsa-58",
          "number": 58,
          "titlePali": "Aṭṭhapaññāsatima pariccheda",
          "titleId": "Naskah Aṭṭhapaññāsatima pariccheda",
          "verses": "Bagian 58"
        },
        {
          "id": "anya-mahavamsa-59",
          "number": 59,
          "titlePali": "Ekūnasaṭṭhima pariccheda",
          "titleId": "Naskah Ekūnasaṭṭhima pariccheda",
          "verses": "Bagian 59"
        },
        {
          "id": "anya-mahavamsa-60",
          "number": 60,
          "titlePali": "Saṭṭhima pariccheda",
          "titleId": "Naskah Saṭṭhima pariccheda",
          "verses": "Bagian 60"
        },
        {
          "id": "anya-mahavamsa-61",
          "number": 61,
          "titlePali": "Ekasaṭṭhima pariccheda",
          "titleId": "Naskah Ekasaṭṭhima pariccheda",
          "verses": "Bagian 61"
        },
        {
          "id": "anya-mahavamsa-62",
          "number": 62,
          "titlePali": "Dvisaṭṭhimapariccheda",
          "titleId": "Naskah Dvisaṭṭhimapariccheda",
          "verses": "Bagian 62"
        },
        {
          "id": "anya-mahavamsa-63",
          "number": 63,
          "titlePali": "Tisaṭṭhima pariccheda",
          "titleId": "Naskah Tisaṭṭhima pariccheda",
          "verses": "Bagian 63"
        }
      ]
    },
    {
      "id": "anya-sasanavamsa",
      "uid": "anya-sasanavamsa-0",
      "nikaya": "Vaṃsa-gantha-saṅgaho",
      "titlePali": "Sāsanavaṃsa",
      "titleId": "Naskah Sāsanavaṃsa",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Sāsanavaṃsa.",
      "vaggasCount": 11,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "11 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-sasanavamsa-0",
          "number": 1,
          "titlePali": "Tatrāyaṃmātikā –",
          "titleId": "Naskah Tatrāyaṃmātikā –",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-sasanavamsa-1",
          "number": 2,
          "titlePali": "1. Navaṭṭhānāgatasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 1. Navaṭṭhānāgatasāsanavaṃsakathāmaggo",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-sasanavamsa-2",
          "number": 3,
          "titlePali": "2. Sīhaḷadīpikasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 2. Sīhaḷadīpikasāsanavaṃsakathāmaggo",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-sasanavamsa-3",
          "number": 4,
          "titlePali": "3. Suvaṇṇabhūmisāsanavaṃsakathāmaggo",
          "titleId": "Naskah 3. Suvaṇṇabhūmisāsanavaṃsakathāmaggo",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-sasanavamsa-4",
          "number": 5,
          "titlePali": "4. Yonakaraṭṭhasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 4. Yonakaraṭṭhasāsanavaṃsakathāmaggo",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-sasanavamsa-5",
          "number": 6,
          "titlePali": "5. Navavāsīraṭṭhasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 5. Navavāsīraṭṭhasāsanavaṃsakathāmaggo",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-sasanavamsa-6",
          "number": 7,
          "titlePali": "6. Aparantaraṭṭhasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 6. Aparantaraṭṭhasāsanavaṃsakathāmaggo",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-sasanavamsa-7",
          "number": 8,
          "titlePali": "7. Kasmiragandhāraraṭṭhasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 7. Kasmiragandhāraraṭṭhasāsanavaṃsakathāmaggo",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-sasanavamsa-8",
          "number": 9,
          "titlePali": "8. Mahiṃsakaraṭṭhassāsanavaṃsakathāmaggo",
          "titleId": "Naskah 8. Mahiṃsakaraṭṭhassāsanavaṃsakathāmaggo",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-sasanavamsa-9",
          "number": 10,
          "titlePali": "9. Mahāraṭṭhasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 9. Mahāraṭṭhasāsanavaṃsakathāmaggo",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-sasanavamsa-10",
          "number": 11,
          "titlePali": "10. Cinaraṭṭhasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 10. Cinaraṭṭhasāsanavaṃsakathāmaggo",
          "verses": "Bagian 11"
        }
      ]
    }
  ],
  "anya-byakarana": [
    {
      "id": "anya-kaccayanabyakaranam",
      "uid": "anya-kaccayanabyakaranam-1",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Kaccāyanabyākaraṇaṃ",
      "titleId": "Naskah Kaccāyanabyākaraṇaṃ",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Kaccāyanabyākaraṇaṃ.",
      "vaggasCount": 17,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "17 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-kaccayanabyakaranam-1",
          "number": 1,
          "titlePali": "1. Sandhi",
          "titleId": "Naskah 1. Sandhi",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-kaccayanabyakaranam-2",
          "number": 2,
          "titlePali": "2. Nāma",
          "titleId": "Naskah 2. Nāma",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-kaccayanabyakaranam-3",
          "number": 3,
          "titlePali": "3. Kāraka",
          "titleId": "Naskah 3. Kāraka",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-kaccayanabyakaranam-4",
          "number": 4,
          "titlePali": "4. Samāsa",
          "titleId": "Naskah 4. Samāsa",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-kaccayanabyakaranam-5",
          "number": 5,
          "titlePali": "5. Taddhita",
          "titleId": "Naskah 5. Taddhita",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-kaccayanabyakaranam-6",
          "number": 6,
          "titlePali": "6. Ākhyāti",
          "titleId": "Naskah 6. Ākhyāti",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-kaccayanabyakaranam-7",
          "number": 7,
          "titlePali": "7. Kibbidhāna",
          "titleId": "Naskah 7. Kibbidhāna",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-kaccayanabyakaranam-8",
          "number": 8,
          "titlePali": "8. Uṇādikappa",
          "titleId": "Naskah 8. Uṇādikappa",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-kaccayanabyakaranam-9",
          "number": 9,
          "titlePali": "Mahākaccāyanasaddāpāṭha",
          "titleId": "Naskah Mahākaccāyanasaddāpāṭha",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-kaccayanabyakaranam-10",
          "number": 10,
          "titlePali": "1. Sandhikappa",
          "titleId": "Naskah 1. Sandhikappa",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-kaccayanabyakaranam-11",
          "number": 11,
          "titlePali": "2. Nāmakappa",
          "titleId": "Naskah 2. Nāmakappa",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-kaccayanabyakaranam-12",
          "number": 12,
          "titlePali": "3. Kārakakappa",
          "titleId": "Naskah 3. Kārakakappa",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-kaccayanabyakaranam-13",
          "number": 13,
          "titlePali": "4. Samāsakappa",
          "titleId": "Naskah 4. Samāsakappa",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-kaccayanabyakaranam-14",
          "number": 14,
          "titlePali": "5. Taddhitakappa",
          "titleId": "Naskah 5. Taddhitakappa",
          "verses": "Bagian 14"
        },
        {
          "id": "anya-kaccayanabyakaranam-15",
          "number": 15,
          "titlePali": "6. Ākhyātakappa",
          "titleId": "Naskah 6. Ākhyātakappa",
          "verses": "Bagian 15"
        },
        {
          "id": "anya-kaccayanabyakaranam-16",
          "number": 16,
          "titlePali": "7. Kibbidhānakappa",
          "titleId": "Naskah 7. Kibbidhānakappa",
          "verses": "Bagian 16"
        },
        {
          "id": "anya-kaccayanabyakaranam-17",
          "number": 17,
          "titlePali": "8. Uṇādikappa",
          "titleId": "Naskah 8. Uṇādikappa",
          "verses": "Bagian 17"
        }
      ]
    },
    {
      "id": "anya-moggallanabyakaranam",
      "uid": "anya-moggallanabyakaranam-1",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Moggallānabyākaraṇaṃ",
      "titleId": "Naskah Moggallānabyākaraṇaṃ",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Moggallānabyākaraṇaṃ.",
      "vaggasCount": 8,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "8 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-moggallanabyakaranam-1",
          "number": 1,
          "titlePali": "(1) Paṭhamo kaṇḍo (saññādi)",
          "titleId": "Naskah (1) Paṭhamo kaṇḍo (saññādi)",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-moggallanabyakaranam-2",
          "number": 2,
          "titlePali": "(2) Dutiyo kaṇḍo (syādi)",
          "titleId": "Naskah (2) Dutiyo kaṇḍo (syādi)",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-moggallanabyakaranam-3",
          "number": 3,
          "titlePali": "(3) Tatiyo kaṇḍo (samāso)",
          "titleId": "Naskah (3) Tatiyo kaṇḍo (samāso)",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-moggallanabyakaranam-4",
          "number": 4,
          "titlePali": "(4) Catuttho kaṇḍo (ṇādi)",
          "titleId": "Naskah (4) Catuttho kaṇḍo (ṇādi)",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-moggallanabyakaranam-5",
          "number": 5,
          "titlePali": "(5) Pañcamo kaṇḍo (khādi)",
          "titleId": "Naskah (5) Pañcamo kaṇḍo (khādi)",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-moggallanabyakaranam-6",
          "number": 6,
          "titlePali": "(6) Chaṭṭho kaṇḍo (tyādi)",
          "titleId": "Naskah (6) Chaṭṭho kaṇḍo (tyādi)",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-moggallanabyakaranam-7",
          "number": 7,
          "titlePali": "(7) Sattamo kaṇḍo (ṇvādi)",
          "titleId": "Naskah (7) Sattamo kaṇḍo (ṇvādi)",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-moggallanabyakaranam-7a",
          "number": 8,
          "titlePali": "Moggallānabyākaraṇaṃ",
          "titleId": "Naskah Moggallānabyākaraṇaṃ",
          "verses": "Bagian 8"
        }
      ]
    },
    {
      "id": "anya-saddaniti-padamala",
      "uid": "anya-saddaniti-padamala-0",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Saddanītippakaraṇaṃ (padamālā)",
      "titleId": "Naskah Saddanītippakaraṇaṃ (padamālā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Saddanītippakaraṇaṃ (padamālā).",
      "vaggasCount": 15,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "15 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-saddaniti-padamala-0",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-saddaniti-padamala-1",
          "number": 2,
          "titlePali": "1. Savikaraṇākhyātavibhāga",
          "titleId": "Naskah 1. Savikaraṇākhyātavibhāga",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-saddaniti-padamala-2",
          "number": 3,
          "titlePali": "2. Bhavatikriyāpadamālāvibhāga",
          "titleId": "Naskah 2. Bhavatikriyāpadamālāvibhāga",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-saddaniti-padamala-3",
          "number": 4,
          "titlePali": "3. Pakiṇṇakavinicchaya",
          "titleId": "Naskah 3. Pakiṇṇakavinicchaya",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-saddaniti-padamala-4",
          "number": 5,
          "titlePali": "4. Bhūdhātumayanāmikarūpavibhāga",
          "titleId": "Naskah 4. Bhūdhātumayanāmikarūpavibhāga",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-saddaniti-padamala-5",
          "number": 6,
          "titlePali": "5. Okārantapulliṅganāmikapadamālā",
          "titleId": "Naskah 5. Okārantapulliṅganāmikapadamālā",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-saddaniti-padamala-6",
          "number": 7,
          "titlePali": "6. Ākārantapulliṅganāmikapadamālā",
          "titleId": "Naskah 6. Ākārantapulliṅganāmikapadamālā",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-saddaniti-padamala-7",
          "number": 8,
          "titlePali": "7. Niggahītantapulliṅganāmikapadamālā",
          "titleId": "Naskah 7. Niggahītantapulliṅganāmikapadamālā",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-saddaniti-padamala-8",
          "number": 9,
          "titlePali": "8. Itthiliṅganāmikapadamālā",
          "titleId": "Naskah 8. Itthiliṅganāmikapadamālā",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-saddaniti-padamala-9",
          "number": 10,
          "titlePali": "9. Napuṃsakaliṅganāmikapadamālā",
          "titleId": "Naskah 9. Napuṃsakaliṅganāmikapadamālā",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-saddaniti-padamala-10",
          "number": 11,
          "titlePali": "10. Liṅgattayamissakanāmikapadamālā",
          "titleId": "Naskah 10. Liṅgattayamissakanāmikapadamālā",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-saddaniti-padamala-11",
          "number": 12,
          "titlePali": "11. Vāccābhidheyyaliṅgādiparidīpananāmikapadamālā",
          "titleId": "Naskah 11. Vāccābhidheyyaliṅgādiparidīpananāmikapadamālā",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-saddaniti-padamala-12",
          "number": 13,
          "titlePali": "12. Sabbanāmataṃsadisanāmanāmikapadamālā",
          "titleId": "Naskah 12. Sabbanāmataṃsadisanāmanāmikapadamālā",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-saddaniti-padamala-13",
          "number": 14,
          "titlePali": "13. Savinicchayasaṅkhyānāmanāmikapadamālā",
          "titleId": "Naskah 13. Savinicchayasaṅkhyānāmanāmikapadamālā",
          "verses": "Bagian 14"
        },
        {
          "id": "anya-saddaniti-padamala-14",
          "number": 15,
          "titlePali": "14. Atthattikavibhāga",
          "titleId": "Naskah 14. Atthattikavibhāga",
          "verses": "Bagian 15"
        }
      ]
    },
    {
      "id": "anya-saddaniti-dhatumala",
      "uid": "anya-saddaniti-dhatumala-0",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Saddanītippakaraṇaṃ (dhātumālā)",
      "titleId": "Naskah Saddanītippakaraṇaṃ (dhātumālā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Saddanītippakaraṇaṃ (dhātumālā).",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-saddaniti-dhatumala-0",
          "number": 1,
          "titlePali": "Dhātumālā",
          "titleId": "Naskah Dhātumālā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-saddaniti-dhatumala-15",
          "number": 2,
          "titlePali": "15. Saravaggapañcakantika suddhassaradhātu",
          "titleId": "Naskah 15. Saravaggapañcakantika suddhassaradhātu",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-saddaniti-dhatumala-16",
          "number": 3,
          "titlePali": "16. Bhūvādigaṇikapariccheda",
          "titleId": "Naskah 16. Bhūvādigaṇikapariccheda",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-saddaniti-dhatumala-17",
          "number": 4,
          "titlePali": "17. Rudhādichakka",
          "titleId": "Naskah 17. Rudhādichakka",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-saddaniti-dhatumala-18",
          "number": 5,
          "titlePali": "18. Curādigaṇaparidīpana",
          "titleId": "Naskah 18. Curādigaṇaparidīpana",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-saddaniti-dhatumala-19",
          "number": 6,
          "titlePali": "19. Sabbagaṇavinicchaya",
          "titleId": "Naskah 19. Sabbagaṇavinicchaya",
          "verses": "Bagian 6"
        }
      ]
    },
    {
      "id": "anya-padarupasiddhi",
      "uid": "anya-padarupasiddhi-0",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Padarūpasiddhi",
      "titleId": "Naskah Padarūpasiddhi",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Padarūpasiddhi.",
      "vaggasCount": 8,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "8 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-padarupasiddhi-0",
          "number": 1,
          "titlePali": "Ganthārambha",
          "titleId": "Naskah Ganthārambha",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-padarupasiddhi-1",
          "number": 2,
          "titlePali": "1. Sandhikaṇḍa",
          "titleId": "Naskah 1. Sandhikaṇḍa",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-padarupasiddhi-2",
          "number": 3,
          "titlePali": "2. Nāmakaṇḍa",
          "titleId": "Naskah 2. Nāmakaṇḍa",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-padarupasiddhi-3",
          "number": 4,
          "titlePali": "3. Kārakakaṇḍa",
          "titleId": "Naskah 3. Kārakakaṇḍa",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-padarupasiddhi-4",
          "number": 5,
          "titlePali": "4. Samāsakaṇḍa",
          "titleId": "Naskah 4. Samāsakaṇḍa",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-padarupasiddhi-5",
          "number": 6,
          "titlePali": "5. Taddhitakaṇḍa",
          "titleId": "Naskah 5. Taddhitakaṇḍa",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-padarupasiddhi-6",
          "number": 7,
          "titlePali": "6. Ākhyātakaṇḍa",
          "titleId": "Naskah 6. Ākhyātakaṇḍa",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-padarupasiddhi-7",
          "number": 8,
          "titlePali": "7. Kibbidhānakaṇḍa",
          "titleId": "Naskah 7. Kibbidhānakaṇḍa",
          "verses": "Bagian 8"
        }
      ]
    },
    {
      "id": "anya-moggallanapancika",
      "uid": "anya-moggallanapancika-0",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Moggallānapañcikā",
      "titleId": "Naskah Moggallānapañcikā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Moggallānapañcikā.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-moggallanapancika-0",
          "number": 1,
          "titlePali": "Sāratthavilāsinīnāma",
          "titleId": "Naskah Sāratthavilāsinīnāma",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-moggallanapancika-0a",
          "number": 2,
          "titlePali": "Pañcikāṭīkā",
          "titleId": "Naskah Pañcikāṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-moggallanapancika-1",
          "number": 3,
          "titlePali": "1. Paṭhamakaṇḍavaṇṇanā",
          "titleId": "Naskah 1. Paṭhamakaṇḍavaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-moggallanapancika-2",
          "number": 4,
          "titlePali": "2. Dutiyakaṇḍa vaṇṇanā",
          "titleId": "Naskah 2. Dutiyakaṇḍa vaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-moggallanapancika-3",
          "number": 5,
          "titlePali": "3. Tatiyakaṇḍavaṇṇanā",
          "titleId": "Naskah 3. Tatiyakaṇḍavaṇṇanā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "anya-payogasiddhipatha",
      "uid": "anya-payogasiddhipatha-1",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Payogasiddhipāṭha",
      "titleId": "Naskah Payogasiddhipāṭha",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Payogasiddhipāṭha.",
      "vaggasCount": 7,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "7 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-payogasiddhipatha-1",
          "number": 1,
          "titlePali": "1. Saññādikaṇḍa",
          "titleId": "Naskah 1. Saññādikaṇḍa",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-payogasiddhipatha-2",
          "number": 2,
          "titlePali": "2. Nāmakaṇḍa",
          "titleId": "Naskah 2. Nāmakaṇḍa",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-payogasiddhipatha-3",
          "number": 3,
          "titlePali": "3. Kārakakaṇḍa",
          "titleId": "Naskah 3. Kārakakaṇḍa",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-payogasiddhipatha-4",
          "number": 4,
          "titlePali": "4. Samāsakaṇḍa",
          "titleId": "Naskah 4. Samāsakaṇḍa",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-payogasiddhipatha-5",
          "number": 5,
          "titlePali": "5. Ṇādikaṇḍa",
          "titleId": "Naskah 5. Ṇādikaṇḍa",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-payogasiddhipatha-6",
          "number": 6,
          "titlePali": "6. Tyādikaṇḍa",
          "titleId": "Naskah 6. Tyādikaṇḍa",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-payogasiddhipatha-7",
          "number": 7,
          "titlePali": "7. Khādikaṇḍa",
          "titleId": "Naskah 7. Khādikaṇḍa",
          "verses": "Bagian 7"
        }
      ]
    },
    {
      "id": "anya-vuttodayapatha",
      "uid": "anya-vuttodayapatha-1",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Vuttodayapāṭha",
      "titleId": "Naskah Vuttodayapāṭha",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vuttodayapāṭha.",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-vuttodayapatha-1",
          "number": 1,
          "titlePali": "1. Saññāparibhāsāniddesa-paṭhamapariccheda",
          "titleId": "Naskah 1. Saññāparibhāsāniddesa-paṭhamapariccheda",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-vuttodayapatha-2",
          "number": 2,
          "titlePali": "2. Mattāvuttiniddesa-dutiyapariccheda",
          "titleId": "Naskah 2. Mattāvuttiniddesa-dutiyapariccheda",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-vuttodayapatha-3",
          "number": 3,
          "titlePali": "3. Samavuttiniddesa-tatiyapariccheda",
          "titleId": "Naskah 3. Samavuttiniddesa-tatiyapariccheda",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-vuttodayapatha-4",
          "number": 4,
          "titlePali": "4. Aḍḍhasamavuttiniddesa-catutthapariccheda",
          "titleId": "Naskah 4. Aḍḍhasamavuttiniddesa-catutthapariccheda",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-vuttodayapatha-5",
          "number": 5,
          "titlePali": "5. Visamavuttiniddesa-pañcamapariccheda",
          "titleId": "Naskah 5. Visamavuttiniddesa-pañcamapariccheda",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-vuttodayapatha-6",
          "number": 6,
          "titlePali": "6. Chappaccayavibhāga-chaṭṭhapariccheda",
          "titleId": "Naskah 6. Chappaccayavibhāga-chaṭṭhapariccheda",
          "verses": "Bagian 6"
        }
      ]
    },
    {
      "id": "anya-abhidhanappadipikapatha",
      "uid": "anya-abhidhanappadipikapatha-1",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Abhidhānappadīpikāpāṭha",
      "titleId": "Naskah Abhidhānappadīpikāpāṭha",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Abhidhānappadīpikāpāṭha.",
      "vaggasCount": 10,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "10 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-abhidhanappadipikapatha-1",
          "number": 1,
          "titlePali": "Buddhappaṇāmo",
          "titleId": "Naskah Buddhappaṇāmo",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-abhidhanappadipikapatha-2",
          "number": 2,
          "titlePali": "Dhammappaṇāmo",
          "titleId": "Naskah Dhammappaṇāmo",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-abhidhanappadipikapatha-3",
          "number": 3,
          "titlePali": "Saṅghappaṇāmo",
          "titleId": "Naskah Saṅghappaṇāmo",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-abhidhanappadipikapatha-4",
          "number": 4,
          "titlePali": "Paṭiññā",
          "titleId": "Naskah Paṭiññā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-abhidhanappadipikapatha-5",
          "number": 5,
          "titlePali": "Paribhāsā",
          "titleId": "Naskah Paribhāsā",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-abhidhanappadipikapatha-6",
          "number": 6,
          "titlePali": "1. Saggakaṇḍa",
          "titleId": "Naskah 1. Saggakaṇḍa",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-abhidhanappadipikapatha-7",
          "number": 7,
          "titlePali": "2. Bhūkaṇḍa",
          "titleId": "Naskah 2. Bhūkaṇḍa",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-abhidhanappadipikapatha-8",
          "number": 8,
          "titlePali": "2. Bhūkaṇḍa",
          "titleId": "Naskah 2. Bhūkaṇḍa",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-abhidhanappadipikapatha-9",
          "number": 9,
          "titlePali": "3. Sāmaññakaṇḍa",
          "titleId": "Naskah 3. Sāmaññakaṇḍa",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-abhidhanappadipikapatha-10",
          "number": 10,
          "titlePali": "3. Sāmaññakaṇḍa",
          "titleId": "Naskah 3. Sāmaññakaṇḍa",
          "verses": "Bagian 10"
        }
      ]
    },
    {
      "id": "anya-abhidhanappadipikatika",
      "uid": "anya-abhidhanappadipikatika-0",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Abhidhānappadīpikāṭīkā",
      "titleId": "Naskah Abhidhānappadīpikāṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Abhidhānappadīpikāṭīkā.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-abhidhanappadipikatika-0",
          "number": 1,
          "titlePali": "Ganthārambha",
          "titleId": "Naskah Ganthārambha",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-abhidhanappadipikatika-0a",
          "number": 2,
          "titlePali": "Paṇāmādivaṇṇanā",
          "titleId": "Naskah Paṇāmādivaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-abhidhanappadipikatika-1",
          "number": 3,
          "titlePali": "1. Saggakaṇḍavaṇṇanā",
          "titleId": "Naskah 1. Saggakaṇḍavaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-abhidhanappadipikatika-2",
          "number": 4,
          "titlePali": "2. Bhūkaṇḍa",
          "titleId": "Naskah 2. Bhūkaṇḍa",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-abhidhanappadipikatika-3",
          "number": 5,
          "titlePali": "3. Sāmaññakaṇḍa",
          "titleId": "Naskah 3. Sāmaññakaṇḍa",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "anya-subodhalankarapatha",
      "uid": "anya-subodhalankarapatha-1",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Subodhālaṅkārapāṭha",
      "titleId": "Naskah Subodhālaṅkārapāṭha",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Subodhālaṅkārapāṭha.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-subodhalankarapatha-1",
          "number": 1,
          "titlePali": "1. Dosāvabodha-paṭhamapariccheda",
          "titleId": "Naskah 1. Dosāvabodha-paṭhamapariccheda",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-subodhalankarapatha-2",
          "number": 2,
          "titlePali": "2. Dosaparihārāvabodha-dutiyapariccheda",
          "titleId": "Naskah 2. Dosaparihārāvabodha-dutiyapariccheda",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-subodhalankarapatha-3",
          "number": 3,
          "titlePali": "3. Guṇāvabodha-tatiyapariccheda",
          "titleId": "Naskah 3. Guṇāvabodha-tatiyapariccheda",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-subodhalankarapatha-4",
          "number": 4,
          "titlePali": "4. Atthālaṅkārāvabodha-catutthapariccheda",
          "titleId": "Naskah 4. Atthālaṅkārāvabodha-catutthapariccheda",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-subodhalankarapatha-5",
          "number": 5,
          "titlePali": "5. Bhāvāvabodha-pañcamapariccheda",
          "titleId": "Naskah 5. Bhāvāvabodha-pañcamapariccheda",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "anya-subodhalankaratika",
      "uid": "anya-subodhalankaratika-0",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Subodhālaṅkāraṭīkā",
      "titleId": "Naskah Subodhālaṅkāraṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Subodhālaṅkāraṭīkā.",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-subodhalankaratika-0",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-subodhalankaratika-1",
          "number": 2,
          "titlePali": "1. Dosāvabodha paṭhamapariccheda",
          "titleId": "Naskah 1. Dosāvabodha paṭhamapariccheda",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-subodhalankaratika-2",
          "number": 3,
          "titlePali": "2. Dosaparihārāvabodhaparicchedavaṇṇanā",
          "titleId": "Naskah 2. Dosaparihārāvabodhaparicchedavaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-subodhalankaratika-3",
          "number": 4,
          "titlePali": "3. Guṇāvabodhapariccheda",
          "titleId": "Naskah 3. Guṇāvabodhapariccheda",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-subodhalankaratika-4",
          "number": 5,
          "titlePali": "4. Atthālaṅkārāvabodhapariccheda",
          "titleId": "Naskah 4. Atthālaṅkārāvabodhapariccheda",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-subodhalankaratika-5",
          "number": 6,
          "titlePali": "5. Bhāvāvabodhapariccheda",
          "titleId": "Naskah 5. Bhāvāvabodhapariccheda",
          "verses": "Bagian 6"
        }
      ]
    },
    {
      "id": "anya-balavatara-ganthipadatthavinicchayasara",
      "uid": "anya-balavatara-ganthipadatthavinicchayasara-0",
      "nikaya": "Byākaraṇa gantha-saṅgaho",
      "titlePali": "Bālāvatāra gaṇṭhipadatthavinicchayasāra",
      "titleId": "Naskah Bālāvatāra gaṇṭhipadatthavinicchayasāra",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Bālāvatāra gaṇṭhipadatthavinicchayasāra.",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-balavatara-ganthipadatthavinicchayasara-0",
          "number": 1,
          "titlePali": "Paṇāma",
          "titleId": "Naskah Paṇāma",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-balavatara-ganthipadatthavinicchayasara-0a",
          "number": 2,
          "titlePali": "Paṇāma",
          "titleId": "Naskah Paṇāma",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-balavatara-ganthipadatthavinicchayasara-1",
          "number": 3,
          "titlePali": "1. Sandhi kaṇḍa",
          "titleId": "Naskah 1. Sandhi kaṇḍa",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-balavatara-ganthipadatthavinicchayasara-2",
          "number": 4,
          "titlePali": "2. Nāmakaṇḍa",
          "titleId": "Naskah 2. Nāmakaṇḍa",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-balavatara-ganthipadatthavinicchayasara-3",
          "number": 5,
          "titlePali": "3. Samāsakaṇḍa",
          "titleId": "Naskah 3. Samāsakaṇḍa",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-balavatara-ganthipadatthavinicchayasara-4",
          "number": 6,
          "titlePali": "4. Taddhitakaṇḍa",
          "titleId": "Naskah 4. Taddhitakaṇḍa",
          "verses": "Bagian 6"
        }
      ]
    }
  ],
  "anya-niti": [
    {
      "id": "anya-lokaniti",
      "uid": "anya-lokaniti-1",
      "nikaya": "Nīti-gantha-saṅgaho",
      "titlePali": "Lokanīti",
      "titleId": "Naskah Lokanīti",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Lokanīti.",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-lokaniti-1",
          "number": 1,
          "titlePali": "1. Paṇḍitakaṇḍo",
          "titleId": "Naskah 1. Paṇḍitakaṇḍo",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-lokaniti-2",
          "number": 2,
          "titlePali": "4. Bāladujjanakaṇḍo",
          "titleId": "Naskah 4. Bāladujjanakaṇḍo",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-lokaniti-3",
          "number": 3,
          "titlePali": "4. Mittakaṇḍo",
          "titleId": "Naskah 4. Mittakaṇḍo",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-lokaniti-4",
          "number": 4,
          "titlePali": "5. Itthikaṇḍo",
          "titleId": "Naskah 5. Itthikaṇḍo",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-lokaniti-5",
          "number": 5,
          "titlePali": "6. Rājakaṇḍo",
          "titleId": "Naskah 6. Rājakaṇḍo",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-lokaniti-6",
          "number": 6,
          "titlePali": "7. Pakiṇṇakakaṇḍo",
          "titleId": "Naskah 7. Pakiṇṇakakaṇḍo",
          "verses": "Bagian 6"
        }
      ]
    },
    {
      "id": "anya-suttantaniti",
      "uid": "anya-suttantaniti-1",
      "nikaya": "Nīti-gantha-saṅgaho",
      "titlePali": "Suttantanīti",
      "titleId": "Naskah Suttantanīti",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Suttantanīti.",
      "vaggasCount": 2,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "2 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-suttantaniti-1",
          "number": 1,
          "titlePali": "Suttantanīti",
          "titleId": "Naskah Suttantanīti",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-suttantaniti-2",
          "number": 2,
          "titlePali": "Vasalasutta",
          "titleId": "Naskah Vasalasutta",
          "verses": "Bagian 2"
        }
      ]
    },
    {
      "id": "anya-surassatiniti",
      "uid": "anya-surassatiniti-1",
      "nikaya": "Nīti-gantha-saṅgaho",
      "titlePali": "Sūrassatinīti",
      "titleId": "Naskah Sūrassatinīti",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Sūrassatinīti.",
      "vaggasCount": 4,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "4 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-surassatiniti-1",
          "number": 1,
          "titlePali": "Paṭhamo bhāgo",
          "titleId": "Naskah Paṭhamo bhāgo",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-surassatiniti-2",
          "number": 2,
          "titlePali": "Paṇāmagāthā",
          "titleId": "Naskah Paṇāmagāthā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-surassatiniti-3",
          "number": 3,
          "titlePali": "Sūrassatīnīti",
          "titleId": "Naskah Sūrassatīnīti",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-surassatiniti-4",
          "number": 4,
          "titlePali": "Cāṇakyanītilā gāthā",
          "titleId": "Naskah Cāṇakyanītilā gāthā",
          "verses": "Bagian 4"
        }
      ]
    },
    {
      "id": "anya-maharahaniti",
      "uid": "anya-maharahaniti-1",
      "nikaya": "Nīti-gantha-saṅgaho",
      "titlePali": "Mahārahanīti",
      "titleId": "Naskah Mahārahanīti",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Mahārahanīti.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-maharahaniti-1",
          "number": 1,
          "titlePali": "Paṇḍitakathā",
          "titleId": "Naskah Paṇḍitakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-maharahaniti-2",
          "number": 2,
          "titlePali": "Sambhedakathā",
          "titleId": "Naskah Sambhedakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-maharahaniti-3",
          "number": 3,
          "titlePali": "Mittakathā",
          "titleId": "Naskah Mittakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-maharahaniti-4",
          "number": 4,
          "titlePali": "Nāyakakathā",
          "titleId": "Naskah Nāyakakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-maharahaniti-5",
          "number": 5,
          "titlePali": "Itthikathā",
          "titleId": "Naskah Itthikathā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "anya-dhammaniti",
      "uid": "anya-dhammaniti-1",
      "nikaya": "Nīti-gantha-saṅgaho",
      "titlePali": "Dhammanīti",
      "titleId": "Naskah Dhammanīti",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dhammanīti.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-dhammaniti-1",
          "number": 1,
          "titlePali": "Dhammanīti",
          "titleId": "Naskah Dhammanīti",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-kavidappananiti",
      "uid": "anya-kavidappananiti-1",
      "nikaya": "Nīti-gantha-saṅgaho",
      "titlePali": "Kavidappaṇanīti",
      "titleId": "Naskah Kavidappaṇanīti",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Kavidappaṇanīti.",
      "vaggasCount": 14,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "14 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-kavidappananiti-1",
          "number": 1,
          "titlePali": "Mātikā",
          "titleId": "Naskah Mātikā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-kavidappananiti-2",
          "number": 2,
          "titlePali": "Ratanattayapaṇāma",
          "titleId": "Naskah Ratanattayapaṇāma",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-kavidappananiti-3",
          "number": 3,
          "titlePali": "Paṇḍitakaṇḍa",
          "titleId": "Naskah Paṇḍitakaṇḍa",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-kavidappananiti-4",
          "number": 4,
          "titlePali": "Sujanakaṇḍa",
          "titleId": "Naskah Sujanakaṇḍa",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-kavidappananiti-5",
          "number": 5,
          "titlePali": "Bāladujjanakaṇḍa",
          "titleId": "Naskah Bāladujjanakaṇḍa",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-kavidappananiti-6",
          "number": 6,
          "titlePali": "Rājakaṇḍa",
          "titleId": "Naskah Rājakaṇḍa",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-kavidappananiti-7",
          "number": 7,
          "titlePali": "Nāyaka kaṇḍa",
          "titleId": "Naskah Nāyaka kaṇḍa",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-kavidappananiti-8",
          "number": 8,
          "titlePali": "Puttakaṇḍa",
          "titleId": "Naskah Puttakaṇḍa",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-kavidappananiti-9",
          "number": 9,
          "titlePali": "Vejjācariya kaṇḍa",
          "titleId": "Naskah Vejjācariya kaṇḍa",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-kavidappananiti-10",
          "number": 10,
          "titlePali": "Dāsaka kaṇḍa",
          "titleId": "Naskah Dāsaka kaṇḍa",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-kavidappananiti-11",
          "number": 11,
          "titlePali": "Itthikaṇḍa",
          "titleId": "Naskah Itthikaṇḍa",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-kavidappananiti-12",
          "number": 12,
          "titlePali": "Pakiṇṇakakaṇḍa",
          "titleId": "Naskah Pakiṇṇakakaṇḍa",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-kavidappananiti-13",
          "number": 13,
          "titlePali": "Kavidappaṇanīti",
          "titleId": "Naskah Kavidappaṇanīti",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-kavidappananiti-14",
          "number": 14,
          "titlePali": "Paṇāma paṭiññā",
          "titleId": "Naskah Paṇāma paṭiññā",
          "verses": "Bagian 14"
        }
      ]
    },
    {
      "id": "anya-nitimanjari",
      "uid": "anya-nitimanjari-1",
      "nikaya": "Nīti-gantha-saṅgaho",
      "titlePali": "Nītimañjarī",
      "titleId": "Naskah Nītimañjarī",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Nītimañjarī.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-nitimanjari-1",
          "number": 1,
          "titlePali": "Nītimañjarī",
          "titleId": "Naskah Nītimañjarī",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-naradakkhadipani",
      "uid": "anya-naradakkhadipani-1",
      "nikaya": "Nīti-gantha-saṅgaho",
      "titlePali": "Naradakkhadīpanī",
      "titleId": "Naskah Naradakkhadīpanī",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Naradakkhadīpanī.",
      "vaggasCount": 14,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "14 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-naradakkhadipani-1",
          "number": 1,
          "titlePali": "Naradakkhadīpanī",
          "titleId": "Naskah Naradakkhadīpanī",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-naradakkhadipani-2",
          "number": 2,
          "titlePali": "Paṇāma",
          "titleId": "Naskah Paṇāma",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-naradakkhadipani-3",
          "number": 3,
          "titlePali": "Naradakkhadīpakassa,",
          "titleId": "Naskah Naradakkhadīpakassa,",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-naradakkhadipani-4",
          "number": 4,
          "titlePali": "Matthanā",
          "titleId": "Naskah Matthanā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-naradakkhadipani-5",
          "number": 5,
          "titlePali": "Āsīsa",
          "titleId": "Naskah Āsīsa",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-naradakkhadipani-6",
          "number": 6,
          "titlePali": "Abhiyācaka",
          "titleId": "Naskah Abhiyācaka",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-naradakkhadipani-7",
          "number": 7,
          "titlePali": "Paññā-niddesa",
          "titleId": "Naskah Paññā-niddesa",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-naradakkhadipani-8",
          "number": 8,
          "titlePali": "Cāritta-niddesa",
          "titleId": "Naskah Cāritta-niddesa",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-naradakkhadipani-9",
          "number": 9,
          "titlePali": "Gharāvāsa-niddesa",
          "titleId": "Naskah Gharāvāsa-niddesa",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-naradakkhadipani-10",
          "number": 10,
          "titlePali": "Sādhujana-niddesa",
          "titleId": "Naskah Sādhujana-niddesa",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-naradakkhadipani-11",
          "number": 11,
          "titlePali": "Kāyakhamanīya-niddesa",
          "titleId": "Naskah Kāyakhamanīya-niddesa",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-naradakkhadipani-12",
          "number": 12,
          "titlePali": "Pakiṇṇaka-niddesa",
          "titleId": "Naskah Pakiṇṇaka-niddesa",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-naradakkhadipani-13",
          "number": 13,
          "titlePali": "Sīla-niddesa",
          "titleId": "Naskah Sīla-niddesa",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-naradakkhadipani-14",
          "number": 14,
          "titlePali": "Naradakkha thomanā āsīsa",
          "titleId": "Naskah Naradakkha thomanā āsīsa",
          "verses": "Bagian 14"
        }
      ]
    },
    {
      "id": "anya-caturarakkhadipani",
      "uid": "anya-caturarakkhadipani-0",
      "nikaya": "Nīti-gantha-saṅgaho",
      "titlePali": "Caturārakkhadīpanī",
      "titleId": "Naskah Caturārakkhadīpanī",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Caturārakkhadīpanī.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-caturarakkhadipani-0",
          "number": 1,
          "titlePali": "Kāyapaccavekkhaṇā",
          "titleId": "Naskah Kāyapaccavekkhaṇā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-caturarakkhadipani-0a",
          "number": 2,
          "titlePali": "Paṇāmapaṭiñā",
          "titleId": "Naskah Paṇāmapaṭiñā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-caturarakkhadipani-1",
          "number": 3,
          "titlePali": "1. Buddhānussati niddesa",
          "titleId": "Naskah 1. Buddhānussati niddesa",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-caturarakkhadipani-2",
          "number": 4,
          "titlePali": "2. Maraṇassatiniddesa",
          "titleId": "Naskah 2. Maraṇassatiniddesa",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-caturarakkhadipani-3",
          "number": 5,
          "titlePali": "3. Asubhabhāvanā niddesa",
          "titleId": "Naskah 3. Asubhabhāvanā niddesa",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "anya-canakyaniti",
      "uid": "anya-canakyaniti-1",
      "nikaya": "Nīti-gantha-saṅgaho",
      "titlePali": "Cāṇakyanīti",
      "titleId": "Naskah Cāṇakyanīti",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Cāṇakyanīti.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-canakyaniti-1",
          "number": 1,
          "titlePali": "Cāṇakyanītipāḷi",
          "titleId": "Naskah Cāṇakyanītipāḷi",
          "verses": "Bagian 1"
        }
      ]
    }
  ],
  "anya-pakinnaka": [
    {
      "id": "anya-rasavahini",
      "uid": "anya-rasavahini-1",
      "nikaya": "Pakiṇṇaka-gantha-saṅgaho",
      "titlePali": "Rasavāhinī",
      "titleId": "Naskah Rasavāhinī",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Rasavāhinī.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-rasavahini-1",
          "number": 1,
          "titlePali": "Paṇāmādikathā",
          "titleId": "Naskah Paṇāmādikathā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-rasavahini-2",
          "number": 2,
          "titlePali": "Dhammasoṇḍakavaggo",
          "titleId": "Naskah Dhammasoṇḍakavaggo",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-rasavahini-3",
          "number": 3,
          "titlePali": "Nandiyarājavaggo",
          "titleId": "Naskah Nandiyarājavaggo",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-rasavahini-4",
          "number": 4,
          "titlePali": "Yakkhavañcitavaggo",
          "titleId": "Naskah Yakkhavañcitavaggo",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-rasavahini-5",
          "number": 5,
          "titlePali": "Mahāsenavaggo",
          "titleId": "Naskah Mahāsenavaggo",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "anya-simavisodhanipatha",
      "uid": "anya-simavisodhanipatha-1",
      "nikaya": "Pakiṇṇaka-gantha-saṅgaho",
      "titlePali": "Sīmavisodhanīpāṭha",
      "titleId": "Naskah Sīmavisodhanīpāṭha",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Sīmavisodhanīpāṭha.",
      "vaggasCount": 4,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "4 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-simavisodhanipatha-1",
          "number": 1,
          "titlePali": "1. Upasampadākaṇḍo",
          "titleId": "Naskah 1. Upasampadākaṇḍo",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-simavisodhanipatha-2",
          "number": 2,
          "titlePali": "2. Kappavināsakaṇḍo",
          "titleId": "Naskah 2. Kappavināsakaṇḍo",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-simavisodhanipatha-3",
          "number": 3,
          "titlePali": "3. Nibbānakaṇḍo",
          "titleId": "Naskah 3. Nibbānakaṇḍo",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-simavisodhanipatha-4",
          "number": 4,
          "titlePali": "4. Samasīsikaṇḍo",
          "titleId": "Naskah 4. Samasīsikaṇḍo",
          "verses": "Bagian 4"
        }
      ]
    },
    {
      "id": "anya-vessantaragiti",
      "uid": "anya-vessantaragiti-1",
      "nikaya": "Pakiṇṇaka-gantha-saṅgaho",
      "titlePali": "Vessantaragīti",
      "titleId": "Naskah Vessantaragīti",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vessantaragīti.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-vessantaragiti-1",
          "number": 1,
          "titlePali": "Vessantarāgīti",
          "titleId": "Naskah Vessantarāgīti",
          "verses": "Bagian 1"
        }
      ]
    }
  ],
  "anya-sihala": [
    {
      "id": "anya-moggallana-vuttivivaranapancika",
      "uid": "anya-moggallana-vuttivivaranapancika-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Moggallāna vuttivivaraṇapañcikā",
      "titleId": "Naskah Moggallāna vuttivivaraṇapañcikā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Moggallāna vuttivivaraṇapañcikā.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-moggallana-vuttivivaranapancika-1",
          "number": 1,
          "titlePali": "Moggallāna |O0.0001| vuttivivaraṇapañcikā.",
          "titleId": "Naskah Moggallāna |O0.0001| vuttivivaraṇapañcikā.",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-thupavamsa",
      "uid": "anya-thupavamsa-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Thūpavaṃsa",
      "titleId": "Naskah Thūpavaṃsa",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Thūpavaṃsa.",
      "vaggasCount": 14,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "14 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-thupavamsa-1",
          "number": 1,
          "titlePali": "Thupavaṃso |O0.0001|",
          "titleId": "Naskah Thupavaṃso |O0.0001|",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-thupavamsa-2",
          "number": 2,
          "titlePali": "Abhinīhāra kathā",
          "titleId": "Naskah Abhinīhāra kathā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-thupavamsa-3",
          "number": 3,
          "titlePali": "Cūḷāmaṇidussa thupadvayakathā",
          "titleId": "Naskah Cūḷāmaṇidussa thupadvayakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-thupavamsa-4",
          "number": 4,
          "titlePali": "Dasathūpakathā",
          "titleId": "Naskah Dasathūpakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-thupavamsa-5",
          "number": 5,
          "titlePali": "Dhātunidhāna kathā",
          "titleId": "Naskah Dhātunidhāna kathā",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-thupavamsa-6",
          "number": 6,
          "titlePali": "Caturāsīti sahassa thūpakathā",
          "titleId": "Naskah Caturāsīti sahassa thūpakathā",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-thupavamsa-7",
          "number": 7,
          "titlePali": "Bodhi āgamanakathā",
          "titleId": "Naskah Bodhi āgamanakathā",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-thupavamsa-8",
          "number": 8,
          "titlePali": "Yojanathūpa kathā",
          "titleId": "Naskah Yojanathūpa kathā",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-thupavamsa-9",
          "number": 9,
          "titlePali": "Tadatthadīpanatthaṃ ayamanupubbakathā",
          "titleId": "Naskah Tadatthadīpanatthaṃ ayamanupubbakathā",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-thupavamsa-10",
          "number": 10,
          "titlePali": "Mahiyaṅgana thūpakathā",
          "titleId": "Naskah Mahiyaṅgana thūpakathā",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-thupavamsa-11",
          "number": 11,
          "titlePali": "Marīcavaṭṭi vihārakathā",
          "titleId": "Naskah Marīcavaṭṭi vihārakathā",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-thupavamsa-12",
          "number": 12,
          "titlePali": "Thūpasādhana lābhakathā",
          "titleId": "Naskah Thūpasādhana lābhakathā",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-thupavamsa-13",
          "number": 13,
          "titlePali": "Thūpāramha kathā",
          "titleId": "Naskah Thūpāramha kathā",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-thupavamsa-14",
          "number": 14,
          "titlePali": "Dhātugabba rūpavaṇṇanākathā",
          "titleId": "Naskah Dhātugabba rūpavaṇṇanākathā",
          "verses": "Bagian 14"
        }
      ]
    },
    {
      "id": "anya-dathavamsa",
      "uid": "anya-dathavamsa-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Dāṭhāvaṃsa",
      "titleId": "Naskah Dāṭhāvaṃsa",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dāṭhāvaṃsa.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-dathavamsa-1",
          "number": 1,
          "titlePali": "Dāṭhāvaṃso |O0.0001|",
          "titleId": "Naskah Dāṭhāvaṃso |O0.0001|",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-dhatupathavilasiniya",
      "uid": "anya-dhatupathavilasiniya-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Dhātupāṭhavilāsiniyā",
      "titleId": "Naskah Dhātupāṭhavilāsiniyā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dhātupāṭhavilāsiniyā.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-dhatupathavilasiniya-1",
          "number": 1,
          "titlePali": "Dhātupāṭha |O0.0001| vilāsiniyā",
          "titleId": "Naskah Dhātupāṭha |O0.0001| vilāsiniyā",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-dhatuvamsa",
      "uid": "anya-dhatuvamsa-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Dhātuvaṃsa",
      "titleId": "Naskah Dhātuvaṃsa",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dhātuvaṃsa.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-dhatuvamsa-1",
          "number": 1,
          "titlePali": "1. Tathāgatassāgamanakathā",
          "titleId": "Naskah 1. Tathāgatassāgamanakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-dhatuvamsa-2",
          "number": 2,
          "titlePali": "2. |O0.0011| Parinibbānakathā",
          "titleId": "Naskah 2. |O0.0011| Parinibbānakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-dhatuvamsa-3",
          "number": 3,
          "titlePali": "3. |O0.0024| Dhātuparamparākathā",
          "titleId": "Naskah 3. |O0.0024| Dhātuparamparākathā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-dhatuvamsa-4",
          "number": 4,
          "titlePali": "4. |O0.0033| Pakiṇṇakakathā",
          "titleId": "Naskah 4. |O0.0033| Pakiṇṇakakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-dhatuvamsa-5",
          "number": 5,
          "titlePali": "5. |O0.0045| Dhātunidhānādhikāro",
          "titleId": "Naskah 5. |O0.0045| Dhātunidhānādhikāro",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "anya-hatthavanagallaviharavamsa",
      "uid": "anya-hatthavanagallaviharavamsa-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Hatthavanagallavihāravaṃsa",
      "titleId": "Naskah Hatthavanagallavihāravaṃsa",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Hatthavanagallavihāravaṃsa.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-hatthavanagallaviharavamsa-1",
          "number": 1,
          "titlePali": "Hatthavanagallavihāra |O0.0001| vaṃso",
          "titleId": "Naskah Hatthavanagallavihāra |O0.0001| vaṃso",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-jinacaritaya",
      "uid": "anya-jinacaritaya-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Jinacaritaya",
      "titleId": "Naskah Jinacaritaya",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Jinacaritaya.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-jinacaritaya-1",
          "number": 1,
          "titlePali": "Jinacaritaya |O0.0001|",
          "titleId": "Naskah Jinacaritaya |O0.0001|",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-jinavamsadipam",
      "uid": "anya-jinavamsadipam-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Jinavaṃsadīpaṃ",
      "titleId": "Naskah Jinavaṃsadīpaṃ",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Jinavaṃsadīpaṃ.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-jinavamsadipam-1",
          "number": 1,
          "titlePali": "Jinavaṃsadīpaṃ |O0.0001|",
          "titleId": "Naskah Jinavaṃsadīpaṃ |O0.0001|",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-telakatahagatha",
      "uid": "anya-telakatahagatha-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Telakaṭāhagāthā",
      "titleId": "Naskah Telakaṭāhagāthā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Telakaṭāhagāthā.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-telakatahagatha-1",
          "number": 1,
          "titlePali": "Telakaṭāhagāthā |O0.0001|",
          "titleId": "Naskah Telakaṭāhagāthā |O0.0001|",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-milidatika",
      "uid": "anya-milidatika-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Milidaṭīkā",
      "titleId": "Naskah Milidaṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Milidaṭīkā.",
      "vaggasCount": 2,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "2 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-milidatika-1",
          "number": 1,
          "titlePali": "Milidaṭīkā",
          "titleId": "Naskah Milidaṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-milidatika-2",
          "number": 2,
          "titlePali": "Pakiṇṇakathavivaraṇaṃ",
          "titleId": "Naskah Pakiṇṇakathavivaraṇaṃ",
          "verses": "Bagian 2"
        }
      ]
    },
    {
      "id": "anya-padamanjari",
      "uid": "anya-padamanjari-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Padamañjarī",
      "titleId": "Naskah Padamañjarī",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Padamañjarī.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-padamanjari-1",
          "number": 1,
          "titlePali": "Padamañjarī |O0.0001|",
          "titleId": "Naskah Padamañjarī |O0.0001|",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-padasadhanam",
      "uid": "anya-padasadhanam-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Padasādhanaṃ",
      "titleId": "Naskah Padasādhanaṃ",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Padasādhanaṃ.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-padasadhanam-1",
          "number": 1,
          "titlePali": "Padasādhanaṃ |O0.0001|",
          "titleId": "Naskah Padasādhanaṃ |O0.0001|",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-saddabindupakaranam",
      "uid": "anya-saddabindupakaranam-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Saddabindupakaraṇaṃ",
      "titleId": "Naskah Saddabindupakaraṇaṃ",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Saddabindupakaraṇaṃ.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-saddabindupakaranam-1",
          "number": 1,
          "titlePali": "Saddabindu |O0.0001| pakaraṇaṃ",
          "titleId": "Naskah Saddabindu |O0.0001| pakaraṇaṃ",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-kaccayanadhatumanjusa",
      "uid": "anya-kaccayanadhatumanjusa-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Kaccāyanadhātumañjusā",
      "titleId": "Naskah Kaccāyanadhātumañjusā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Kaccāyanadhātumañjusā.",
      "vaggasCount": 8,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "8 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-kaccayanadhatumanjusa-1",
          "number": 1,
          "titlePali": "Kaccāyana |O0.0001| dhātu mañjūsā",
          "titleId": "Naskah Kaccāyana |O0.0001| dhātu mañjūsā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-kaccayanadhatumanjusa-2",
          "number": 2,
          "titlePali": "Tudādayo avuddhikā",
          "titleId": "Naskah Tudādayo avuddhikā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-kaccayanadhatumanjusa-3",
          "number": 3,
          "titlePali": "Juhotyā’dayo |O0.0023| sadvibhāvaluttavikaraṇā.",
          "titleId": "Naskah Juhotyā’dayo |O0.0023| sadvibhāvaluttavikaraṇā.",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-kaccayanadhatumanjusa-4",
          "number": 4,
          "titlePali": "Rudhādayo",
          "titleId": "Naskah Rudhādayo",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-kaccayanadhatumanjusa-5",
          "number": 5,
          "titlePali": "Divādayo |O0.0024|",
          "titleId": "Naskah Divādayo |O0.0024|",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-kaccayanadhatumanjusa-6",
          "number": 6,
          "titlePali": "Svādayo |O0.0027|",
          "titleId": "Naskah Svādayo |O0.0027|",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-kaccayanadhatumanjusa-7",
          "number": 7,
          "titlePali": "Kiyādayo",
          "titleId": "Naskah Kiyādayo",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-kaccayanadhatumanjusa-8",
          "number": 8,
          "titlePali": "Tanādayo |O0.0028|",
          "titleId": "Naskah Tanādayo |O0.0028|",
          "verses": "Bagian 8"
        }
      ]
    },
    {
      "id": "anya-samantakutavannana",
      "uid": "anya-samantakutavannana-1",
      "nikaya": "Sīhaḷa-gantha-saṅgaho",
      "titlePali": "Samantakūṭavaṇṇanā",
      "titleId": "Naskah Samantakūṭavaṇṇanā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Samantakūṭavaṇṇanā.",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-samantakutavannana-1",
          "number": 1,
          "titlePali": "Samantakūṭavaṇṇanā |O0.0001|",
          "titleId": "Naskah Samantakūṭavaṇṇanā |O0.0001|",
          "verses": "Bagian 1"
        }
      ]
    }
  ],
  "vinaya": [
    {
      "id": "vp-prj",
      "uid": "vp-prj-1",
      "nikaya": "Vinayapiṭaka",
      "titlePali": "Pārājikapāḷi",
      "titleId": "Aturan Pārājika & Saṅghādisesa",
      "desc": "Aturan disiplin monastik terberat dan tata tertib kebhikkhuan.",
      "vaggasCount": 5,
      "isAvailableLocally": true,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Disiplin Utama",
      "sections": [
        {
          "id": "vp-prj-1",
          "number": 1,
          "titlePali": "Verañjakaṇḍaṃ",
          "titleId": "Naskah Verañjakaṇḍaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "vp-prj-2",
          "number": 2,
          "titlePali": "1. Pārājikakaṇḍaṃ",
          "titleId": "Naskah 1. Pārājikakaṇḍaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "vp-prj-3",
          "number": 3,
          "titlePali": "2. Saṅghādisesakaṇḍaṃ",
          "titleId": "Naskah 2. Saṅghādisesakaṇḍaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "vp-prj-4",
          "number": 4,
          "titlePali": "3. Aniyatakaṇḍaṃ",
          "titleId": "Naskah 3. Aniyatakaṇḍaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "vp-prj-5",
          "number": 5,
          "titlePali": "4. Nissaggiyakaṇḍaṃ",
          "titleId": "Naskah 4. Nissaggiyakaṇḍaṃ",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "vp-pct",
      "uid": "vp-pct-1",
      "nikaya": "Vinayapiṭaka",
      "titlePali": "Pācittiyapāḷi",
      "titleId": "Aturan Pācittiya",
      "desc": "Pedoman etika moral harian dan resolusi pelanggaran Saṅgha.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Kode Etik Monastik",
      "sections": [
        {
          "id": "vp-pct-1",
          "number": 1,
          "titlePali": "5. Pācittiyakaṇḍaṃ",
          "titleId": "Naskah 5. Pācittiyakaṇḍaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "vp-pct-2",
          "number": 2,
          "titlePali": "6. Pāṭidesanīyakaṇḍaṃ",
          "titleId": "Naskah 6. Pāṭidesanīyakaṇḍaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "vp-pct-3",
          "number": 3,
          "titlePali": "7. Sekhiyakaṇḍaṃ",
          "titleId": "Naskah 7. Sekhiyakaṇḍaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "vp-pct-4",
          "number": 4,
          "titlePali": "8. Adhikaraṇasamathā",
          "titleId": "Naskah 8. Adhikaraṇasamathā",
          "verses": "Bagian 4"
        },
        {
          "id": "vp-pct-5",
          "number": 5,
          "titlePali": "Bhikkhunīvibhaṅgo",
          "titleId": "Naskah Bhikkhunīvibhaṅgo",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "vp-mv",
      "uid": "vp-mv-1",
      "nikaya": "Vinayapiṭaka",
      "titlePali": "Mahāvaggapāḷi",
      "titleId": "Kitab Mahāvagga",
      "desc": "Kisah pembabaran Dhamma pertama, tata cara upasampada, dan aturan vassa.",
      "vaggasCount": 10,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "10 Bagian",
      "coverTag": "Sejarah & Tata Cara",
      "sections": [
        {
          "id": "vp-mv-1",
          "number": 1,
          "titlePali": "1. Mahākhandhako",
          "titleId": "Naskah 1. Mahākhandhako",
          "verses": "Bagian 1"
        },
        {
          "id": "vp-mv-2",
          "number": 2,
          "titlePali": "2. Uposathakkhandhako",
          "titleId": "Naskah 2. Uposathakkhandhako",
          "verses": "Bagian 2"
        },
        {
          "id": "vp-mv-3",
          "number": 3,
          "titlePali": "3. Vassūpanāyikakkhandhako",
          "titleId": "Naskah 3. Vassūpanāyikakkhandhako",
          "verses": "Bagian 3"
        },
        {
          "id": "vp-mv-4",
          "number": 4,
          "titlePali": "4. Pavāraṇākkhandhako",
          "titleId": "Naskah 4. Pavāraṇākkhandhako",
          "verses": "Bagian 4"
        },
        {
          "id": "vp-mv-5",
          "number": 5,
          "titlePali": "5. Cammakkhandhako",
          "titleId": "Naskah 5. Cammakkhandhako",
          "verses": "Bagian 5"
        },
        {
          "id": "vp-mv-6",
          "number": 6,
          "titlePali": "6. Bhesajjakkhandhako",
          "titleId": "Naskah 6. Bhesajjakkhandhako",
          "verses": "Bagian 6"
        },
        {
          "id": "vp-mv-7",
          "number": 7,
          "titlePali": "7. Kathinakkhandhako",
          "titleId": "Naskah 7. Kathinakkhandhako",
          "verses": "Bagian 7"
        },
        {
          "id": "vp-mv-8",
          "number": 8,
          "titlePali": "8. Cīvarakkhandhako",
          "titleId": "Naskah 8. Cīvarakkhandhako",
          "verses": "Bagian 8"
        },
        {
          "id": "vp-mv-9",
          "number": 9,
          "titlePali": "9. Campeyyakkhandhako",
          "titleId": "Naskah 9. Campeyyakkhandhako",
          "verses": "Bagian 9"
        },
        {
          "id": "vp-mv-10",
          "number": 10,
          "titlePali": "10. Kosambakakkhandhako",
          "titleId": "Naskah 10. Kosambakakkhandhako",
          "verses": "Bagian 10"
        }
      ]
    },
    {
      "id": "vp-cv",
      "uid": "vp-cv-1",
      "nikaya": "Vinayapiṭaka",
      "titlePali": "Cūḷavaggapāḷi",
      "titleId": "Kitab Cūḷavagga",
      "desc": "Aturan pemecahan perselisihan Saṅgha, tempat tinggal, dan pembentukan Bhikkhunī Saṅgha.",
      "vaggasCount": 12,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "12 Bagian",
      "coverTag": "Resolusi Komunitas",
      "sections": [
        {
          "id": "vp-cv-1",
          "number": 1,
          "titlePali": "1. Kammakkhandhakaṃ",
          "titleId": "Naskah 1. Kammakkhandhakaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "vp-cv-2",
          "number": 2,
          "titlePali": "2. Pārivāsikakkhandhakaṃ",
          "titleId": "Naskah 2. Pārivāsikakkhandhakaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "vp-cv-3",
          "number": 3,
          "titlePali": "3. Samuccayakkhandhakaṃ",
          "titleId": "Naskah 3. Samuccayakkhandhakaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "vp-cv-4",
          "number": 4,
          "titlePali": "4. Samathakkhandhakaṃ",
          "titleId": "Naskah 4. Samathakkhandhakaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "vp-cv-5",
          "number": 5,
          "titlePali": "5. Khuddakavatthukkhandhakaṃ",
          "titleId": "Naskah 5. Khuddakavatthukkhandhakaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "vp-cv-6",
          "number": 6,
          "titlePali": "6. Senāsanakkhandhakaṃ",
          "titleId": "Naskah 6. Senāsanakkhandhakaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "vp-cv-7",
          "number": 7,
          "titlePali": "7. Saṅghabhedakakkhandhakaṃ",
          "titleId": "Naskah 7. Saṅghabhedakakkhandhakaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "vp-cv-8",
          "number": 8,
          "titlePali": "8. Vattakkhandhakaṃ",
          "titleId": "Naskah 8. Vattakkhandhakaṃ",
          "verses": "Bagian 8"
        },
        {
          "id": "vp-cv-9",
          "number": 9,
          "titlePali": "9. Pātimokkhaṭṭhapanakkhandhakaṃ",
          "titleId": "Naskah 9. Pātimokkhaṭṭhapanakkhandhakaṃ",
          "verses": "Bagian 9"
        },
        {
          "id": "vp-cv-10",
          "number": 10,
          "titlePali": "10. Bhikkhunikkhandhakaṃ",
          "titleId": "Naskah 10. Bhikkhunikkhandhakaṃ",
          "verses": "Bagian 10"
        },
        {
          "id": "vp-cv-11",
          "number": 11,
          "titlePali": "11. Pañcasatikakkhandhakaṃ",
          "titleId": "Naskah 11. Pañcasatikakkhandhakaṃ",
          "verses": "Bagian 11"
        },
        {
          "id": "vp-cv-12",
          "number": 12,
          "titlePali": "12. Sattasatikakkhandhakaṃ",
          "titleId": "Naskah 12. Sattasatikakkhandhakaṃ",
          "verses": "Bagian 12"
        }
      ]
    },
    {
      "id": "vp-pv",
      "uid": "vp-pv-1",
      "nikaya": "Vinayapiṭaka",
      "titlePali": "Parivārapāḷi",
      "titleId": "Kitab Parivāra",
      "desc": "Ikhtisar analitis, manual ujian, dan katekismus seluruh aturan Vinaya.",
      "vaggasCount": 19,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "19 Bagian",
      "coverTag": "Manual Analitis",
      "sections": [
        {
          "id": "vp-pv-1",
          "number": 1,
          "titlePali": "Soḷasamahāvāro",
          "titleId": "Naskah Soḷasamahāvāro",
          "verses": "Bagian 1"
        },
        {
          "id": "vp-pv-2",
          "number": 2,
          "titlePali": "Samuṭṭhānasīsasaṅkhepo",
          "titleId": "Naskah Samuṭṭhānasīsasaṅkhepo",
          "verses": "Bagian 2"
        },
        {
          "id": "vp-pv-3",
          "number": 3,
          "titlePali": "Antarapeyyālaṃ",
          "titleId": "Naskah Antarapeyyālaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "vp-pv-4",
          "number": 4,
          "titlePali": "Khandhakapucchāvāro",
          "titleId": "Naskah Khandhakapucchāvāro",
          "verses": "Bagian 4"
        },
        {
          "id": "vp-pv-5",
          "number": 5,
          "titlePali": "Ekuttarikanayo",
          "titleId": "Naskah Ekuttarikanayo",
          "verses": "Bagian 5"
        },
        {
          "id": "vp-pv-6",
          "number": 6,
          "titlePali": "Uposathādipucchāvissajjanā",
          "titleId": "Naskah Uposathādipucchāvissajjanā",
          "verses": "Bagian 6"
        },
        {
          "id": "vp-pv-19",
          "number": 7,
          "titlePali": "Atthavasapakaraṇaṃ",
          "titleId": "Naskah Atthavasapakaraṇaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "vp-pv-7",
          "number": 8,
          "titlePali": "Gāthāsaṅgaṇikaṃ",
          "titleId": "Naskah Gāthāsaṅgaṇikaṃ",
          "verses": "Bagian 8"
        },
        {
          "id": "vp-pv-8",
          "number": 9,
          "titlePali": "Adhikaraṇabhedo",
          "titleId": "Naskah Adhikaraṇabhedo",
          "verses": "Bagian 9"
        },
        {
          "id": "vp-pv-9",
          "number": 10,
          "titlePali": "Aparagāthāsaṅgaṇikaṃ",
          "titleId": "Naskah Aparagāthāsaṅgaṇikaṃ",
          "verses": "Bagian 10"
        },
        {
          "id": "vp-pv-10",
          "number": 11,
          "titlePali": "Codanākaṇḍaṃ",
          "titleId": "Naskah Codanākaṇḍaṃ",
          "verses": "Bagian 11"
        },
        {
          "id": "vp-pv-11",
          "number": 12,
          "titlePali": "Cūḷasaṅgāmo",
          "titleId": "Naskah Cūḷasaṅgāmo",
          "verses": "Bagian 12"
        },
        {
          "id": "vp-pv-12",
          "number": 13,
          "titlePali": "Mahāsaṅgāmo",
          "titleId": "Naskah Mahāsaṅgāmo",
          "verses": "Bagian 13"
        },
        {
          "id": "vp-pv-13",
          "number": 14,
          "titlePali": "Kathinabhedo",
          "titleId": "Naskah Kathinabhedo",
          "verses": "Bagian 14"
        },
        {
          "id": "vp-pv-14",
          "number": 15,
          "titlePali": "Upālipañcakaṃ",
          "titleId": "Naskah Upālipañcakaṃ",
          "verses": "Bagian 15"
        },
        {
          "id": "vp-pv-15",
          "number": 16,
          "titlePali": "Atthāpattisamuṭṭhānaṃ",
          "titleId": "Naskah Atthāpattisamuṭṭhānaṃ",
          "verses": "Bagian 16"
        },
        {
          "id": "vp-pv-16",
          "number": 17,
          "titlePali": "Dutiyagāthāsaṅgaṇikaṃ",
          "titleId": "Naskah Dutiyagāthāsaṅgaṇikaṃ",
          "verses": "Bagian 17"
        },
        {
          "id": "vp-pv-17",
          "number": 18,
          "titlePali": "Sedamocanagāthā",
          "titleId": "Naskah Sedamocanagāthā",
          "verses": "Bagian 18"
        },
        {
          "id": "vp-pv-18",
          "number": 19,
          "titlePali": "Pañcavaggo",
          "titleId": "Naskah Pañcavaggo",
          "verses": "Bagian 19"
        }
      ]
    }
  ],
  "sutta": [
    {
      "id": "kn-dhp",
      "uid": "dhp-v1",
      "nikaya": "Khuddaka Nikāya",
      "titlePali": "Dhammapada",
      "titleId": "Bait-Bait Kalimat Kebajikan (26 Vagga)",
      "desc": "Kitab paling populer dan dicintai di dunia Buddhis, memuat 423 bait syair mutiara etika moral, kebijaksanaan, pengendalian pikiran, dan kedamaian batin dalam 26 bab.",
      "vaggasCount": 26,
      "versesCount": 423,
      "isAvailableLocally": true,
      "hasFullIndo": true,
      "badge": "26 Vagga Lengkap",
      "coverTag": "Kanon Terpopuler",
      "sections": [
        {
          "id": "dhp-v1",
          "number": 1,
          "titlePali": "Vagga 1",
          "titleId": "Bab 1",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v2",
          "number": 2,
          "titlePali": "Vagga 2",
          "titleId": "Bab 2",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v3",
          "number": 3,
          "titlePali": "Vagga 3",
          "titleId": "Bab 3",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v4",
          "number": 4,
          "titlePali": "Vagga 4",
          "titleId": "Bab 4",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v5",
          "number": 5,
          "titlePali": "Vagga 5",
          "titleId": "Bab 5",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v6",
          "number": 6,
          "titlePali": "Vagga 6",
          "titleId": "Bab 6",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v7",
          "number": 7,
          "titlePali": "Vagga 7",
          "titleId": "Bab 7",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v8",
          "number": 8,
          "titlePali": "Vagga 8",
          "titleId": "Bab 8",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v9",
          "number": 9,
          "titlePali": "Vagga 9",
          "titleId": "Bab 9",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v10",
          "number": 10,
          "titlePali": "Vagga 10",
          "titleId": "Bab 10",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v11",
          "number": 11,
          "titlePali": "Vagga 11",
          "titleId": "Bab 11",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v12",
          "number": 12,
          "titlePali": "Vagga 12",
          "titleId": "Bab 12",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v13",
          "number": 13,
          "titlePali": "Vagga 13",
          "titleId": "Bab 13",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v14",
          "number": 14,
          "titlePali": "Vagga 14",
          "titleId": "Bab 14",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v15",
          "number": 15,
          "titlePali": "Vagga 15",
          "titleId": "Bab 15",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v16",
          "number": 16,
          "titlePali": "Vagga 16",
          "titleId": "Bab 16",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v17",
          "number": 17,
          "titlePali": "Vagga 17",
          "titleId": "Bab 17",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v18",
          "number": 18,
          "titlePali": "Vagga 18",
          "titleId": "Bab 18",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v19",
          "number": 19,
          "titlePali": "Vagga 19",
          "titleId": "Bab 19",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v20",
          "number": 20,
          "titlePali": "Vagga 20",
          "titleId": "Bab 20",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v21",
          "number": 21,
          "titlePali": "Vagga 21",
          "titleId": "Bab 21",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v22",
          "number": 22,
          "titlePali": "Vagga 22",
          "titleId": "Bab 22",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v23",
          "number": 23,
          "titlePali": "Vagga 23",
          "titleId": "Bab 23",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v24",
          "number": 24,
          "titlePali": "Vagga 24",
          "titleId": "Bab 24",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v25",
          "number": 25,
          "titlePali": "Vagga 25",
          "titleId": "Bab 25",
          "verses": "Lengkap Offline"
        },
        {
          "id": "dhp-v26",
          "number": 26,
          "titlePali": "Vagga 26",
          "titleId": "Bab 26",
          "verses": "Lengkap Offline"
        }
      ]
    },
    {
      "id": "kn-paritta",
      "uid": "paritta-manggala",
      "nikaya": "Khuddaka Nikāya",
      "titlePali": "Paritta Utama",
      "titleId": "Sutta Perlindungan & Berkah Utama",
      "desc": "Kumpulan sutta perlindungan utama dalam tradisi Theravāda: Maṅgala Sutta, Ratana Sutta, Karaṇīya Mettā Sutta, dan Dhammacakkappavattana Sutta.",
      "vaggasCount": 8,
      "isAvailableLocally": true,
      "hasFullIndo": true,
      "badge": "8 Sutta Utama",
      "coverTag": "Buku Kebaktian",
      "sections": [
        {
          "id": "paritta-manggala",
          "number": 1,
          "titlePali": "Maṅgala Sutta",
          "titleId": "Berkah Utama",
          "verses": "12 Bait"
        },
        {
          "id": "paritta-ratana",
          "number": 2,
          "titlePali": "Ratana Sutta",
          "titleId": "Kemuliaan Tiga Permata",
          "verses": "17 Bait"
        },
        {
          "id": "paritta-metta",
          "number": 3,
          "titlePali": "Karaṇīya Mettā Sutta",
          "titleId": "Pancaran Cinta Kasih",
          "verses": "10 Bait"
        },
        {
          "id": "paritta-khandha",
          "number": 4,
          "titlePali": "Khandha Paritta",
          "titleId": "Perlindungan dari Bahaya",
          "verses": "8 Bait"
        },
        {
          "id": "paritta-mora",
          "number": 5,
          "titlePali": "Mora Paritta",
          "titleId": "Syair Burung Merak Emas",
          "verses": "4 Bait"
        },
        {
          "id": "paritta-dhajagga",
          "number": 6,
          "titlePali": "Dhajagga Paritta",
          "titleId": "Perlindungan Panji Kemenangan",
          "verses": "6 Bait"
        },
        {
          "id": "paritta-bojjhanga",
          "number": 7,
          "titlePali": "Bojjhaṅga Paritta",
          "titleId": "Tujuh Faktor Pencerahan",
          "verses": "7 Bait"
        },
        {
          "id": "sutta-dhammacakka",
          "number": 8,
          "titlePali": "Dhammacakkappavattana Sutta",
          "titleId": "Pemutaran Roda Dhamma",
          "verses": "19 Bagian"
        }
      ]
    },
    {
      "id": "dn",
      "uid": "dn-1",
      "nikaya": "Suttapiṭaka",
      "titlePali": "Dīghanikāya",
      "titleId": "Khotbah Panjang Sang Buddha (34 Sutta)",
      "desc": "Wacana agung tentang etika, meditasi jhana, sanggahan terhadap 62 pandangan salah, dan hari-hari terakhir Sang Buddha (Mahāparinibbāna).",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Khotbah Agung",
      "sections": [
        {
          "id": "dn-1",
          "number": 1,
          "titlePali": "Sīlakkhandhavaggapāḷi",
          "titleId": "Naskah Sīlakkhandhavaggapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "dn-2",
          "number": 2,
          "titlePali": "Mahāvaggapāḷi",
          "titleId": "Naskah Mahāvaggapāḷi",
          "verses": "Bagian 2"
        },
        {
          "id": "dn-3",
          "number": 3,
          "titlePali": "Pāthikavaggapāḷi",
          "titleId": "Naskah Pāthikavaggapāḷi",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "mn",
      "uid": "mn-1",
      "nikaya": "Suttapiṭaka",
      "titlePali": "Majjhimanikāya",
      "titleId": "Khotbah Menengah (152 Sutta)",
      "desc": "Ajaran filosofis mendalam, perumpamaan agung, dan instruksi meditasi Satipaṭṭhāna serta Ānāpānasati.",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Wacana Filosofis",
      "sections": [
        {
          "id": "mn-1",
          "number": 1,
          "titlePali": "Mūlapaṇṇāsapāḷi",
          "titleId": "Naskah Mūlapaṇṇāsapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "mn-2",
          "number": 2,
          "titlePali": "Majjhimapaṇṇāsapāḷi",
          "titleId": "Naskah Majjhimapaṇṇāsapāḷi",
          "verses": "Bagian 2"
        },
        {
          "id": "mn-3",
          "number": 3,
          "titlePali": "Uparipaṇṇāsapāḷi",
          "titleId": "Naskah Uparipaṇṇāsapāḷi",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "sn",
      "uid": "sn-1",
      "nikaya": "Suttapiṭaka",
      "titlePali": "Saṃyuttanikāya",
      "titleId": "Khotbah Tematis Berkait (56 Saṃyutta)",
      "desc": "Analisis mendalam mengenai 5 Gugusan (Khandha), 12 Indriya (Āyatana), Hukum Sebab-Musabab (Paṭiccasamuppāda), dan Jalan Mulia Berunsur Delapan.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Wacana Tematis",
      "sections": [
        {
          "id": "sn-1",
          "number": 1,
          "titlePali": "Sagāthāvaggo",
          "titleId": "Naskah Sagāthāvaggo",
          "verses": "Bagian 1"
        },
        {
          "id": "sn-2",
          "number": 2,
          "titlePali": "Nidānavaggo",
          "titleId": "Naskah Nidānavaggo",
          "verses": "Bagian 2"
        },
        {
          "id": "sn-3",
          "number": 3,
          "titlePali": "Khandhavaggo",
          "titleId": "Naskah Khandhavaggo",
          "verses": "Bagian 3"
        },
        {
          "id": "sn-4",
          "number": 4,
          "titlePali": "Saḷāyatanavaggo",
          "titleId": "Naskah Saḷāyatanavaggo",
          "verses": "Bagian 4"
        },
        {
          "id": "sn-5",
          "number": 5,
          "titlePali": "Mahāvaggo",
          "titleId": "Naskah Mahāvaggo",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "an",
      "uid": "an-1",
      "nikaya": "Suttapiṭaka",
      "titlePali": "Aṅguttaranikāya",
      "titleId": "Khotbah Angka Numerik (11 Nipāta)",
      "desc": "Kumpulan ribuan khotbah yang dikelompokkan secara numerik dari satu hingga sebelas faktor pencerahan dan kebajikan.",
      "vaggasCount": 11,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "11 Bagian",
      "coverTag": "Ajaran Numerik",
      "sections": [
        {
          "id": "an-1",
          "number": 1,
          "titlePali": "Ekakanipātapāḷi",
          "titleId": "Naskah Ekakanipātapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "an-2",
          "number": 2,
          "titlePali": "Dukanipātapāḷi",
          "titleId": "Naskah Dukanipātapāḷi",
          "verses": "Bagian 2"
        },
        {
          "id": "an-3",
          "number": 3,
          "titlePali": "Tikanipātapāḷi",
          "titleId": "Naskah Tikanipātapāḷi",
          "verses": "Bagian 3"
        },
        {
          "id": "an-4",
          "number": 4,
          "titlePali": "Catukkanipātapāḷi",
          "titleId": "Naskah Catukkanipātapāḷi",
          "verses": "Bagian 4"
        },
        {
          "id": "an-5",
          "number": 5,
          "titlePali": "Pañcakanipātapāḷi",
          "titleId": "Naskah Pañcakanipātapāḷi",
          "verses": "Bagian 5"
        },
        {
          "id": "an-6",
          "number": 6,
          "titlePali": "Chakkanipātapāḷi",
          "titleId": "Naskah Chakkanipātapāḷi",
          "verses": "Bagian 6"
        },
        {
          "id": "an-7",
          "number": 7,
          "titlePali": "Sattakanipātapāḷi",
          "titleId": "Naskah Sattakanipātapāḷi",
          "verses": "Bagian 7"
        },
        {
          "id": "an-8",
          "number": 8,
          "titlePali": "Aṭṭhakanipātapāḷi",
          "titleId": "Naskah Aṭṭhakanipātapāḷi",
          "verses": "Bagian 8"
        },
        {
          "id": "an-9",
          "number": 9,
          "titlePali": "Navakanipātapāḷi",
          "titleId": "Naskah Navakanipātapāḷi",
          "verses": "Bagian 9"
        },
        {
          "id": "an-10",
          "number": 10,
          "titlePali": "Dasakanipātapāḷi",
          "titleId": "Naskah Dasakanipātapāḷi",
          "verses": "Bagian 10"
        },
        {
          "id": "an-11",
          "number": 11,
          "titlePali": "Ekādasakanipātapāḷi",
          "titleId": "Naskah Ekādasakanipātapāḷi",
          "verses": "Bagian 11"
        }
      ]
    },
    {
      "id": "kn",
      "uid": "kn-khp",
      "nikaya": "Suttapiṭaka",
      "titlePali": "Khuddakanikāya",
      "titleId": "Koleksi Kitab Kecil & Puisi (20 Kitab)",
      "desc": "Memuat mutiara Dhammapada, syair para Arahat (Thera-Therīgāthā), kisah Jātaka, dan dialog Milindapañha.",
      "vaggasCount": 20,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "20 Bagian",
      "coverTag": "Sastra Kanonika",
      "sections": [
        {
          "id": "kn-khp",
          "number": 1,
          "titlePali": "Khuddakapāṭhapāḷi",
          "titleId": "Naskah Khuddakapāṭhapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "kn-dhp",
          "number": 2,
          "titlePali": "Dhammapadapāḷi",
          "titleId": "Naskah Dhammapadapāḷi",
          "verses": "Bagian 2"
        },
        {
          "id": "kn-ud",
          "number": 3,
          "titlePali": "Udānapāḷi",
          "titleId": "Naskah Udānapāḷi",
          "verses": "Bagian 3"
        },
        {
          "id": "kn-iti",
          "number": 4,
          "titlePali": "Itivuttakapāḷi",
          "titleId": "Naskah Itivuttakapāḷi",
          "verses": "Bagian 4"
        },
        {
          "id": "kn-snp",
          "number": 5,
          "titlePali": "Suttanipātapāḷi",
          "titleId": "Naskah Suttanipātapāḷi",
          "verses": "Bagian 5"
        },
        {
          "id": "kn-vv",
          "number": 6,
          "titlePali": "Vimānavatthupāḷi",
          "titleId": "Naskah Vimānavatthupāḷi",
          "verses": "Bagian 6"
        },
        {
          "id": "kn-pv",
          "number": 7,
          "titlePali": "Petavatthupāḷi",
          "titleId": "Naskah Petavatthupāḷi",
          "verses": "Bagian 7"
        },
        {
          "id": "kn-thag",
          "number": 8,
          "titlePali": "Theragāthāpāḷi",
          "titleId": "Naskah Theragāthāpāḷi",
          "verses": "Bagian 8"
        },
        {
          "id": "kn-thig",
          "number": 9,
          "titlePali": "Therīgāthāpāḷi",
          "titleId": "Naskah Therīgāthāpāḷi",
          "verses": "Bagian 9"
        },
        {
          "id": "kn-ap",
          "number": 10,
          "titlePali": "Therāpadānapāḷi",
          "titleId": "Naskah Therāpadānapāḷi",
          "verses": "Bagian 10"
        },
        {
          "id": "kn-thiap",
          "number": 11,
          "titlePali": "Therīapadānapāḷi",
          "titleId": "Naskah Therīapadānapāḷi",
          "verses": "Bagian 11"
        },
        {
          "id": "kn-bv",
          "number": 12,
          "titlePali": "Buddhavaṃsapāḷi",
          "titleId": "Naskah Buddhavaṃsapāḷi",
          "verses": "Bagian 12"
        },
        {
          "id": "kn-cp",
          "number": 13,
          "titlePali": "Cariyāpiṭakapāḷi",
          "titleId": "Naskah Cariyāpiṭakapāḷi",
          "verses": "Bagian 13"
        },
        {
          "id": "kn-jat",
          "number": 14,
          "titlePali": "Jātakapāḷi",
          "titleId": "Naskah Jātakapāḷi",
          "verses": "Bagian 14"
        },
        {
          "id": "kn-mn",
          "number": 15,
          "titlePali": "Mahāniddesapāḷi",
          "titleId": "Naskah Mahāniddesapāḷi",
          "verses": "Bagian 15"
        },
        {
          "id": "kn-nc",
          "number": 16,
          "titlePali": "Cūḷaniddesapāḷi",
          "titleId": "Naskah Cūḷaniddesapāḷi",
          "verses": "Bagian 16"
        },
        {
          "id": "kn-ps",
          "number": 17,
          "titlePali": "Paṭisambhidāmaggapāḷi",
          "titleId": "Naskah Paṭisambhidāmaggapāḷi",
          "verses": "Bagian 17"
        },
        {
          "id": "kn-mil",
          "number": 18,
          "titlePali": "Milindapañhapāḷi",
          "titleId": "Naskah Milindapañhapāḷi",
          "verses": "Bagian 18"
        },
        {
          "id": "kn-nett",
          "number": 19,
          "titlePali": "Nettippakaraṇapāḷi",
          "titleId": "Naskah Nettippakaraṇapāḷi",
          "verses": "Bagian 19"
        },
        {
          "id": "kn-petk",
          "number": 20,
          "titlePali": "Peṭakopadesapāḷi",
          "titleId": "Naskah Peṭakopadesapāḷi",
          "verses": "Bagian 20"
        }
      ]
    }
  ],
  "abhidhamma": [
    {
      "id": "ap-dhs",
      "uid": "ap-dhs-0",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Dhammasaṅgaṇīpāḷi",
      "titleId": "Klasifikasi Fenomena Kesadaran",
      "desc": "Peta komprehensif kesadaran (citta) dan faktor mental (cetasika).",
      "vaggasCount": 5,
      "isAvailableLocally": true,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Peta Fenomena",
      "sections": [
        {
          "id": "ap-dhs-0",
          "number": 1,
          "titlePali": "Mātikā",
          "titleId": "Naskah Mātikā",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-dhs-1",
          "number": 2,
          "titlePali": "1. Cittuppādakaṇḍaṃ",
          "titleId": "Naskah 1. Cittuppādakaṇḍaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "ap-dhs-2",
          "number": 3,
          "titlePali": "2. Rūpakaṇḍaṃ",
          "titleId": "Naskah 2. Rūpakaṇḍaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "ap-dhs-3",
          "number": 4,
          "titlePali": "3. Nikkhepakaṇḍaṃ",
          "titleId": "Naskah 3. Nikkhepakaṇḍaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "ap-dhs-4",
          "number": 5,
          "titlePali": "4. Aṭṭhakathākaṇḍaṃ",
          "titleId": "Naskah 4. Aṭṭhakathākaṇḍaṃ",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "ap-vbh",
      "uid": "ap-vbh-1",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Vibhaṅgapāḷi",
      "titleId": "Buku Pembedaan Realitas",
      "desc": "Analisis 18 pokok ajaran: agregat, indriya, kebenaran mulia, dll.",
      "vaggasCount": 18,
      "isAvailableLocally": true,
      "hasFullIndo": true,
      "badge": "18 Bagian",
      "coverTag": "Analisis Pembeda",
      "sections": [
        {
          "id": "ap-vbh-1",
          "number": 1,
          "titlePali": "1. Khandhavibhaṅgo",
          "titleId": "Naskah 1. Khandhavibhaṅgo",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-vbh-2",
          "number": 2,
          "titlePali": "2. Āyatanavibhaṅgo",
          "titleId": "Naskah 2. Āyatanavibhaṅgo",
          "verses": "Bagian 2"
        },
        {
          "id": "ap-vbh-3",
          "number": 3,
          "titlePali": "3. Dhātuvibhaṅgo",
          "titleId": "Naskah 3. Dhātuvibhaṅgo",
          "verses": "Bagian 3"
        },
        {
          "id": "ap-vbh-4",
          "number": 4,
          "titlePali": "4. Saccavibhaṅgo",
          "titleId": "Naskah 4. Saccavibhaṅgo",
          "verses": "Bagian 4"
        },
        {
          "id": "ap-vbh-5",
          "number": 5,
          "titlePali": "5. Indriyavibhaṅgo",
          "titleId": "Naskah 5. Indriyavibhaṅgo",
          "verses": "Bagian 5"
        },
        {
          "id": "ap-vbh-6",
          "number": 6,
          "titlePali": "6. Paṭiccasamuppādavibhaṅgo",
          "titleId": "Naskah 6. Paṭiccasamuppādavibhaṅgo",
          "verses": "Bagian 6"
        },
        {
          "id": "ap-vbh-7",
          "number": 7,
          "titlePali": "7. Satipaṭṭhānavibhaṅgo",
          "titleId": "Naskah 7. Satipaṭṭhānavibhaṅgo",
          "verses": "Bagian 7"
        },
        {
          "id": "ap-vbh-8",
          "number": 8,
          "titlePali": "8. Sammappadhānavibhaṅgo",
          "titleId": "Naskah 8. Sammappadhānavibhaṅgo",
          "verses": "Bagian 8"
        },
        {
          "id": "ap-vbh-9",
          "number": 9,
          "titlePali": "9. Iddhipādavibhaṅgo",
          "titleId": "Naskah 9. Iddhipādavibhaṅgo",
          "verses": "Bagian 9"
        },
        {
          "id": "ap-vbh-10",
          "number": 10,
          "titlePali": "10. Bojjhaṅgavibhaṅgo",
          "titleId": "Naskah 10. Bojjhaṅgavibhaṅgo",
          "verses": "Bagian 10"
        },
        {
          "id": "ap-vbh-11",
          "number": 11,
          "titlePali": "11. Maggaṅgavibhaṅgo",
          "titleId": "Naskah 11. Maggaṅgavibhaṅgo",
          "verses": "Bagian 11"
        },
        {
          "id": "ap-vbh-12",
          "number": 12,
          "titlePali": "12. Jhānavibhaṅgo",
          "titleId": "Naskah 12. Jhānavibhaṅgo",
          "verses": "Bagian 12"
        },
        {
          "id": "ap-vbh-13",
          "number": 13,
          "titlePali": "13. Appamaññāvibhaṅgo",
          "titleId": "Naskah 13. Appamaññāvibhaṅgo",
          "verses": "Bagian 13"
        },
        {
          "id": "ap-vbh-14",
          "number": 14,
          "titlePali": "14. Sikkhāpadavibhaṅgo",
          "titleId": "Naskah 14. Sikkhāpadavibhaṅgo",
          "verses": "Bagian 14"
        },
        {
          "id": "ap-vbh-15",
          "number": 15,
          "titlePali": "15. Paṭisambhidāvibhaṅgo",
          "titleId": "Naskah 15. Paṭisambhidāvibhaṅgo",
          "verses": "Bagian 15"
        },
        {
          "id": "ap-vbh-16",
          "number": 16,
          "titlePali": "16. Ñāṇavibhaṅgo",
          "titleId": "Naskah 16. Ñāṇavibhaṅgo",
          "verses": "Bagian 16"
        },
        {
          "id": "ap-vbh-17",
          "number": 17,
          "titlePali": "17. Khuddakavatthuvibhaṅgo",
          "titleId": "Naskah 17. Khuddakavatthuvibhaṅgo",
          "verses": "Bagian 17"
        },
        {
          "id": "ap-vbh-18",
          "number": 18,
          "titlePali": "18. Dhammahadayavibhaṅgo",
          "titleId": "Naskah 18. Dhammahadayavibhaṅgo",
          "verses": "Bagian 18"
        }
      ]
    },
    {
      "id": "ap-dhk",
      "uid": "ap-dhk-0",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Dhātukathāpāḷi",
      "titleId": "Wacana Unsur Realitas",
      "desc": "Kategori unsur realitas batin dan materi.",
      "vaggasCount": 15,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "15 Bagian",
      "coverTag": "Unsur Realitas",
      "sections": [
        {
          "id": "ap-dhk-0",
          "number": 1,
          "titlePali": "Uddeso",
          "titleId": "Naskah Uddeso",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-dhk-1",
          "number": 2,
          "titlePali": "1. Paṭhamanayo",
          "titleId": "Naskah 1. Paṭhamanayo",
          "verses": "Bagian 2"
        },
        {
          "id": "ap-dhk-2",
          "number": 3,
          "titlePali": "2. Dutiyanayo",
          "titleId": "Naskah 2. Dutiyanayo",
          "verses": "Bagian 3"
        },
        {
          "id": "ap-dhk-3",
          "number": 4,
          "titlePali": "3. Tatiyanayo",
          "titleId": "Naskah 3. Tatiyanayo",
          "verses": "Bagian 4"
        },
        {
          "id": "ap-dhk-4",
          "number": 5,
          "titlePali": "4. Catutthanayo",
          "titleId": "Naskah 4. Catutthanayo",
          "verses": "Bagian 5"
        },
        {
          "id": "ap-dhk-5",
          "number": 6,
          "titlePali": "5. Pañcamanayo",
          "titleId": "Naskah 5. Pañcamanayo",
          "verses": "Bagian 6"
        },
        {
          "id": "ap-dhk-6",
          "number": 7,
          "titlePali": "6. Chaṭṭhanayo",
          "titleId": "Naskah 6. Chaṭṭhanayo",
          "verses": "Bagian 7"
        },
        {
          "id": "ap-dhk-7",
          "number": 8,
          "titlePali": "7. Sattamanayo",
          "titleId": "Naskah 7. Sattamanayo",
          "verses": "Bagian 8"
        },
        {
          "id": "ap-dhk-8",
          "number": 9,
          "titlePali": "8. Aṭṭhamanayo",
          "titleId": "Naskah 8. Aṭṭhamanayo",
          "verses": "Bagian 9"
        },
        {
          "id": "ap-dhk-9",
          "number": 10,
          "titlePali": "9. Navamanayo",
          "titleId": "Naskah 9. Navamanayo",
          "verses": "Bagian 10"
        },
        {
          "id": "ap-dhk-10",
          "number": 11,
          "titlePali": "10. Dasamanayo",
          "titleId": "Naskah 10. Dasamanayo",
          "verses": "Bagian 11"
        },
        {
          "id": "ap-dhk-11",
          "number": 12,
          "titlePali": "11. Ekādasamanayo",
          "titleId": "Naskah 11. Ekādasamanayo",
          "verses": "Bagian 12"
        },
        {
          "id": "ap-dhk-12",
          "number": 13,
          "titlePali": "12. Dvādasamanayo",
          "titleId": "Naskah 12. Dvādasamanayo",
          "verses": "Bagian 13"
        },
        {
          "id": "ap-dhk-13",
          "number": 14,
          "titlePali": "13. Terasamanayo",
          "titleId": "Naskah 13. Terasamanayo",
          "verses": "Bagian 14"
        },
        {
          "id": "ap-dhk-14",
          "number": 15,
          "titlePali": "14. Cuddasamanayo",
          "titleId": "Naskah 14. Cuddasamanayo",
          "verses": "Bagian 15"
        }
      ]
    },
    {
      "id": "ap-pug",
      "uid": "ap-pug-1",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Puggalapaññattipāḷi",
      "titleId": "Deskripsi Karakter Manusia",
      "desc": "Tipologi kepribadian spiritual manusia berdasarkan kemajuan batin.",
      "vaggasCount": 2,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "2 Bagian",
      "coverTag": "Tipologi Manusia",
      "sections": [
        {
          "id": "ap-pug-1",
          "number": 1,
          "titlePali": "Mātikā",
          "titleId": "Naskah Mātikā",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-pug-2",
          "number": 2,
          "titlePali": "Niddeso",
          "titleId": "Naskah Niddeso",
          "verses": "Bagian 2"
        }
      ]
    },
    {
      "id": "ap-kvu",
      "uid": "ap-kvu-1",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Kathāvatthupāḷi",
      "titleId": "Poin-Poin Silang Pendapat",
      "desc": "Bantahan sistematis terhadap 218 pandangan menyimpang dari Konsili Asoka.",
      "vaggasCount": 31,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "31 Bagian",
      "coverTag": "Debat Doktrinal",
      "sections": [
        {
          "id": "ap-kvu-1",
          "number": 1,
          "titlePali": "1. Puggalakathā",
          "titleId": "Naskah 1. Puggalakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-kvu-2",
          "number": 2,
          "titlePali": "2. Parihānikathā",
          "titleId": "Naskah 2. Parihānikathā",
          "verses": "Bagian 2"
        },
        {
          "id": "ap-kvu-3",
          "number": 3,
          "titlePali": "3. Brahmacariyakathā",
          "titleId": "Naskah 3. Brahmacariyakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "ap-kvu-4",
          "number": 4,
          "titlePali": "4. Jahatikathā",
          "titleId": "Naskah 4. Jahatikathā",
          "verses": "Bagian 4"
        },
        {
          "id": "ap-kvu-5",
          "number": 5,
          "titlePali": "5. Sabbamatthītikathā",
          "titleId": "Naskah 5. Sabbamatthītikathā",
          "verses": "Bagian 5"
        },
        {
          "id": "ap-kvu-6",
          "number": 6,
          "titlePali": "6. Atītakkhandhādikathā",
          "titleId": "Naskah 6. Atītakkhandhādikathā",
          "verses": "Bagian 6"
        },
        {
          "id": "ap-kvu-7",
          "number": 7,
          "titlePali": "7. Ekaccaṃ atthītikathā",
          "titleId": "Naskah 7. Ekaccaṃ atthītikathā",
          "verses": "Bagian 7"
        },
        {
          "id": "ap-kvu-8",
          "number": 8,
          "titlePali": "8. Satipaṭṭhānakathā",
          "titleId": "Naskah 8. Satipaṭṭhānakathā",
          "verses": "Bagian 8"
        },
        {
          "id": "ap-kvu-9",
          "number": 9,
          "titlePali": "9. Hevatthikathā",
          "titleId": "Naskah 9. Hevatthikathā",
          "verses": "Bagian 9"
        },
        {
          "id": "ap-kvu-10",
          "number": 10,
          "titlePali": "2. Dutiyavaggo",
          "titleId": "Naskah 2. Dutiyavaggo",
          "verses": "Bagian 10"
        },
        {
          "id": "ap-kvu-11",
          "number": 11,
          "titlePali": "3. Tatiyavaggo",
          "titleId": "Naskah 3. Tatiyavaggo",
          "verses": "Bagian 11"
        },
        {
          "id": "ap-kvu-12",
          "number": 12,
          "titlePali": "4. Catutthavaggo",
          "titleId": "Naskah 4. Catutthavaggo",
          "verses": "Bagian 12"
        },
        {
          "id": "ap-kvu-13",
          "number": 13,
          "titlePali": "5. Pañcamavaggo",
          "titleId": "Naskah 5. Pañcamavaggo",
          "verses": "Bagian 13"
        },
        {
          "id": "ap-kvu-14",
          "number": 14,
          "titlePali": "6. Chaṭṭhavaggo",
          "titleId": "Naskah 6. Chaṭṭhavaggo",
          "verses": "Bagian 14"
        },
        {
          "id": "ap-kvu-15",
          "number": 15,
          "titlePali": "7. Sattamavaggo",
          "titleId": "Naskah 7. Sattamavaggo",
          "verses": "Bagian 15"
        },
        {
          "id": "ap-kvu-16",
          "number": 16,
          "titlePali": "8. Aṭṭhamavaggo",
          "titleId": "Naskah 8. Aṭṭhamavaggo",
          "verses": "Bagian 16"
        },
        {
          "id": "ap-kvu-17",
          "number": 17,
          "titlePali": "9. Navamavaggo",
          "titleId": "Naskah 9. Navamavaggo",
          "verses": "Bagian 17"
        },
        {
          "id": "ap-kvu-18",
          "number": 18,
          "titlePali": "10. Dasamavaggo",
          "titleId": "Naskah 10. Dasamavaggo",
          "verses": "Bagian 18"
        },
        {
          "id": "ap-kvu-19",
          "number": 19,
          "titlePali": "11. Ekādasamavaggo",
          "titleId": "Naskah 11. Ekādasamavaggo",
          "verses": "Bagian 19"
        },
        {
          "id": "ap-kvu-20",
          "number": 20,
          "titlePali": "12. Dvādasamavaggo",
          "titleId": "Naskah 12. Dvādasamavaggo",
          "verses": "Bagian 20"
        },
        {
          "id": "ap-kvu-21",
          "number": 21,
          "titlePali": "13. Terasamavaggo",
          "titleId": "Naskah 13. Terasamavaggo",
          "verses": "Bagian 21"
        },
        {
          "id": "ap-kvu-22",
          "number": 22,
          "titlePali": "14. Cuddasamavaggo",
          "titleId": "Naskah 14. Cuddasamavaggo",
          "verses": "Bagian 22"
        },
        {
          "id": "ap-kvu-23",
          "number": 23,
          "titlePali": "15. Pannarasamavaggo",
          "titleId": "Naskah 15. Pannarasamavaggo",
          "verses": "Bagian 23"
        },
        {
          "id": "ap-kvu-24",
          "number": 24,
          "titlePali": "16. Soḷasamavaggo",
          "titleId": "Naskah 16. Soḷasamavaggo",
          "verses": "Bagian 24"
        },
        {
          "id": "ap-kvu-25",
          "number": 25,
          "titlePali": "17. Sattarasamavaggo",
          "titleId": "Naskah 17. Sattarasamavaggo",
          "verses": "Bagian 25"
        },
        {
          "id": "ap-kvu-26",
          "number": 26,
          "titlePali": "18. Aṭṭhārasamavaggo",
          "titleId": "Naskah 18. Aṭṭhārasamavaggo",
          "verses": "Bagian 26"
        },
        {
          "id": "ap-kvu-27",
          "number": 27,
          "titlePali": "19. Ekūnavīsatimavaggo",
          "titleId": "Naskah 19. Ekūnavīsatimavaggo",
          "verses": "Bagian 27"
        },
        {
          "id": "ap-kvu-28",
          "number": 28,
          "titlePali": "20. Vīsatimavaggo",
          "titleId": "Naskah 20. Vīsatimavaggo",
          "verses": "Bagian 28"
        },
        {
          "id": "ap-kvu-29",
          "number": 29,
          "titlePali": "21. Ekavīsatimavaggo",
          "titleId": "Naskah 21. Ekavīsatimavaggo",
          "verses": "Bagian 29"
        },
        {
          "id": "ap-kvu-30",
          "number": 30,
          "titlePali": "22. Bāvīsatimavaggo",
          "titleId": "Naskah 22. Bāvīsatimavaggo",
          "verses": "Bagian 30"
        },
        {
          "id": "ap-kvu-31",
          "number": 31,
          "titlePali": "23. Tevīsatimavaggo",
          "titleId": "Naskah 23. Tevīsatimavaggo",
          "verses": "Bagian 31"
        }
      ]
    },
    {
      "id": "ap-yam",
      "uid": "ap-yam-1",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Yamakapāḷi",
      "titleId": "Kitab Pasangan Logika",
      "desc": "Penerapan logika dialektika berpasangan untuk memverifikasi realitas.",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Dialektika Pasangan",
      "sections": [
        {
          "id": "ap-yam-1",
          "number": 1,
          "titlePali": "Yamakapāḷi-1",
          "titleId": "Naskah Yamakapāḷi-1",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-yam-2",
          "number": 2,
          "titlePali": "Yamakapāḷi-2",
          "titleId": "Naskah Yamakapāḷi-2",
          "verses": "Bagian 2"
        },
        {
          "id": "ap-yam-3",
          "number": 3,
          "titlePali": "Yamakapāḷi-3",
          "titleId": "Naskah Yamakapāḷi-3",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "ap-pat",
      "uid": "ap-pat-1",
      "nikaya": "Abhidhammapiṭaka",
      "titlePali": "Paṭṭhānapāḷi",
      "titleId": "Mahāpakaraṇa: 24 Hubungan Kondisional",
      "desc": "Puncak Abhidhamma yang memaparkan 24 hukum relasi kausalitas semesta.",
      "vaggasCount": 5,
      "isAvailableLocally": true,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Kausalitas Mutlak",
      "sections": [
        {
          "id": "ap-pat-1",
          "number": 1,
          "titlePali": "Paṭṭhānapāḷi-1",
          "titleId": "Naskah Paṭṭhānapāḷi-1",
          "verses": "Bagian 1"
        },
        {
          "id": "ap-pat-2",
          "number": 2,
          "titlePali": "Paṭṭhānapāḷi-2",
          "titleId": "Naskah Paṭṭhānapāḷi-2",
          "verses": "Bagian 2"
        },
        {
          "id": "ap-pat-3",
          "number": 3,
          "titlePali": "Paṭṭhānapāḷi-3",
          "titleId": "Naskah Paṭṭhānapāḷi-3",
          "verses": "Bagian 3"
        },
        {
          "id": "ap-pat-4",
          "number": 4,
          "titlePali": "Paṭṭhānapāḷi-4",
          "titleId": "Naskah Paṭṭhānapāḷi-4",
          "verses": "Bagian 4"
        },
        {
          "id": "ap-pat-5",
          "number": 5,
          "titlePali": "Paṭṭhānapāḷi-5",
          "titleId": "Naskah Paṭṭhānapāḷi-5",
          "verses": "Bagian 5"
        }
      ]
    }
  ],
  "atthakatha": [
    {
      "id": "atta-vp-prj",
      "uid": "atta-vp-prj-1",
      "nikaya": "Vinayapiṭaka (Aṭṭhakathā)",
      "titlePali": "Pārājikakaṇḍa-aṭṭhakathā",
      "titleId": "Naskah Pārājikakaṇḍa-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pārājikakaṇḍa-aṭṭhakathā.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-vp-prj-1",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-vp-prj-2",
          "number": 2,
          "titlePali": "Bāhiranidānakathā",
          "titleId": "Naskah Bāhiranidānakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-vp-prj-3",
          "number": 3,
          "titlePali": "Verañjakaṇḍavaṇṇanā",
          "titleId": "Naskah Verañjakaṇḍavaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-vp-prj-4",
          "number": 4,
          "titlePali": "1. Pārājikakaṇḍaṃ",
          "titleId": "Naskah 1. Pārājikakaṇḍaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-vp-prj-5",
          "number": 5,
          "titlePali": "Pārājikakaṇḍa-aṭṭhakathā (dutiyo bhāgo)",
          "titleId": "Naskah Pārājikakaṇḍa-aṭṭhakathā (dutiyo bhāgo)",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "atta-vp-pct",
      "uid": "atta-vp-pct-5",
      "nikaya": "Vinayapiṭaka (Aṭṭhakathā)",
      "titlePali": "Pācittiya-aṭṭhakathā",
      "titleId": "Naskah Pācittiya-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pācittiya-aṭṭhakathā.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-vp-pct-5",
          "number": 1,
          "titlePali": "5. Pācittiyakaṇḍaṃ",
          "titleId": "Naskah 5. Pācittiyakaṇḍaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-vp-pct-6",
          "number": 2,
          "titlePali": "6. Pāṭidesanīyakaṇḍaṃ",
          "titleId": "Naskah 6. Pāṭidesanīyakaṇḍaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-vp-pct-7",
          "number": 3,
          "titlePali": "7. Sekhiyakaṇḍaṃ",
          "titleId": "Naskah 7. Sekhiyakaṇḍaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-vp-pct-8",
          "number": 4,
          "titlePali": "8. Sattādhikaraṇasamathā",
          "titleId": "Naskah 8. Sattādhikaraṇasamathā",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-vp-pct-8a",
          "number": 5,
          "titlePali": "Bhikkhunīvibhaṅgavaṇṇanā",
          "titleId": "Naskah Bhikkhunīvibhaṅgavaṇṇanā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "atta-vp-mv",
      "uid": "atta-vp-mv-1",
      "nikaya": "Vinayapiṭaka (Aṭṭhakathā)",
      "titlePali": "Mahāvagga-aṭṭhakathā",
      "titleId": "Naskah Mahāvagga-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Mahāvagga-aṭṭhakathā.",
      "vaggasCount": 10,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "10 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-vp-mv-1",
          "number": 1,
          "titlePali": "1. Mahākhandhakaṃ",
          "titleId": "Naskah 1. Mahākhandhakaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-vp-mv-2",
          "number": 2,
          "titlePali": "2. Uposathakkhandhakaṃ",
          "titleId": "Naskah 2. Uposathakkhandhakaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-vp-mv-3",
          "number": 3,
          "titlePali": "3. Vassūpanāyikakkhandhakaṃ",
          "titleId": "Naskah 3. Vassūpanāyikakkhandhakaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-vp-mv-4",
          "number": 4,
          "titlePali": "4. Pavāraṇākkhandhakaṃ",
          "titleId": "Naskah 4. Pavāraṇākkhandhakaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-vp-mv-5",
          "number": 5,
          "titlePali": "5. Cammakkhandhakaṃ",
          "titleId": "Naskah 5. Cammakkhandhakaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-vp-mv-6",
          "number": 6,
          "titlePali": "6. Bhesajjakkhandhakaṃ",
          "titleId": "Naskah 6. Bhesajjakkhandhakaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "atta-vp-mv-7",
          "number": 7,
          "titlePali": "7. Kathinakkhandhakaṃ",
          "titleId": "Naskah 7. Kathinakkhandhakaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "atta-vp-mv-8",
          "number": 8,
          "titlePali": "8. Cīvarakkhandhakaṃ",
          "titleId": "Naskah 8. Cīvarakkhandhakaṃ",
          "verses": "Bagian 8"
        },
        {
          "id": "atta-vp-mv-9",
          "number": 9,
          "titlePali": "9. Campeyyakkhandhakaṃ",
          "titleId": "Naskah 9. Campeyyakkhandhakaṃ",
          "verses": "Bagian 9"
        },
        {
          "id": "atta-vp-mv-10",
          "number": 10,
          "titlePali": "10. Kosambakakkhandhakaṃ",
          "titleId": "Naskah 10. Kosambakakkhandhakaṃ",
          "verses": "Bagian 10"
        }
      ]
    },
    {
      "id": "atta-vp-cv",
      "uid": "atta-vp-cv-1",
      "nikaya": "Vinayapiṭaka (Aṭṭhakathā)",
      "titlePali": "Cūḷavagga-aṭṭhakathā",
      "titleId": "Naskah Cūḷavagga-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Cūḷavagga-aṭṭhakathā.",
      "vaggasCount": 12,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "12 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-vp-cv-1",
          "number": 1,
          "titlePali": "1. Kammakkhandhakaṃ",
          "titleId": "Naskah 1. Kammakkhandhakaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-vp-cv-2",
          "number": 2,
          "titlePali": "2. Pārivāsikakkhandhakaṃ",
          "titleId": "Naskah 2. Pārivāsikakkhandhakaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-vp-cv-3",
          "number": 3,
          "titlePali": "3. Samuccayakkhandhakaṃ",
          "titleId": "Naskah 3. Samuccayakkhandhakaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-vp-cv-4",
          "number": 4,
          "titlePali": "4. Samathakkhandhakaṃ",
          "titleId": "Naskah 4. Samathakkhandhakaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-vp-cv-5",
          "number": 5,
          "titlePali": "5. Khuddakavatthukkhandhakaṃ",
          "titleId": "Naskah 5. Khuddakavatthukkhandhakaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-vp-cv-6",
          "number": 6,
          "titlePali": "6. Senāsanakkhandhakaṃ",
          "titleId": "Naskah 6. Senāsanakkhandhakaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "atta-vp-cv-7",
          "number": 7,
          "titlePali": "7. Saṅghabhedakakkhandhakaṃ",
          "titleId": "Naskah 7. Saṅghabhedakakkhandhakaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "atta-vp-cv-8",
          "number": 8,
          "titlePali": "8. Vattakkhandhakaṃ",
          "titleId": "Naskah 8. Vattakkhandhakaṃ",
          "verses": "Bagian 8"
        },
        {
          "id": "atta-vp-cv-9",
          "number": 9,
          "titlePali": "9. Pātimokkhaṭṭhapanakkhandhakaṃ",
          "titleId": "Naskah 9. Pātimokkhaṭṭhapanakkhandhakaṃ",
          "verses": "Bagian 9"
        },
        {
          "id": "atta-vp-cv-10",
          "number": 10,
          "titlePali": "10. Bhikkhunikkhandhakaṃ",
          "titleId": "Naskah 10. Bhikkhunikkhandhakaṃ",
          "verses": "Bagian 10"
        },
        {
          "id": "atta-vp-cv-11",
          "number": 11,
          "titlePali": "11. Pañcasatikakkhandhakaṃ",
          "titleId": "Naskah 11. Pañcasatikakkhandhakaṃ",
          "verses": "Bagian 11"
        },
        {
          "id": "atta-vp-cv-12",
          "number": 12,
          "titlePali": "12. Sattasatikakkhandhakaṃ",
          "titleId": "Naskah 12. Sattasatikakkhandhakaṃ",
          "verses": "Bagian 12"
        }
      ]
    },
    {
      "id": "atta-vp-pv",
      "uid": "atta-vp-pv-1",
      "nikaya": "Vinayapiṭaka (Aṭṭhakathā)",
      "titlePali": "Parivāra-aṭṭhakathā",
      "titleId": "Naskah Parivāra-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Parivāra-aṭṭhakathā.",
      "vaggasCount": 18,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "18 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-vp-pv-1",
          "number": 1,
          "titlePali": "Soḷasamahāvāro",
          "titleId": "Naskah Soḷasamahāvāro",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-vp-pv-2",
          "number": 2,
          "titlePali": "Samuṭṭhānasīsavaṇṇanā",
          "titleId": "Naskah Samuṭṭhānasīsavaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-vp-pv-3",
          "number": 3,
          "titlePali": "Antarapeyyālaṃ",
          "titleId": "Naskah Antarapeyyālaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-vp-pv-4",
          "number": 4,
          "titlePali": "Khandhakapucchāvāro",
          "titleId": "Naskah Khandhakapucchāvāro",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-vp-pv-5",
          "number": 5,
          "titlePali": "Ekuttarikanayo",
          "titleId": "Naskah Ekuttarikanayo",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-vp-pv-6",
          "number": 6,
          "titlePali": "Uposathādipucchāvissajjanā",
          "titleId": "Naskah Uposathādipucchāvissajjanā",
          "verses": "Bagian 6"
        },
        {
          "id": "atta-vp-pv-7",
          "number": 7,
          "titlePali": "Paṭhamagāthāsaṅgaṇikaṃ",
          "titleId": "Naskah Paṭhamagāthāsaṅgaṇikaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "atta-vp-pv-8",
          "number": 8,
          "titlePali": "Adhikaraṇabhedaṃ",
          "titleId": "Naskah Adhikaraṇabhedaṃ",
          "verses": "Bagian 8"
        },
        {
          "id": "atta-vp-pv-9",
          "number": 9,
          "titlePali": "Dutiyagāthāsaṅgaṇikaṃ",
          "titleId": "Naskah Dutiyagāthāsaṅgaṇikaṃ",
          "verses": "Bagian 9"
        },
        {
          "id": "atta-vp-pv-10",
          "number": 10,
          "titlePali": "Codanākaṇḍaṃ",
          "titleId": "Naskah Codanākaṇḍaṃ",
          "verses": "Bagian 10"
        },
        {
          "id": "atta-vp-pv-11",
          "number": 11,
          "titlePali": "Cūḷasaṅgāmo",
          "titleId": "Naskah Cūḷasaṅgāmo",
          "verses": "Bagian 11"
        },
        {
          "id": "atta-vp-pv-12",
          "number": 12,
          "titlePali": "Mahāsaṅgāmo",
          "titleId": "Naskah Mahāsaṅgāmo",
          "verses": "Bagian 12"
        },
        {
          "id": "atta-vp-pv-13",
          "number": 13,
          "titlePali": "Kathinabhedaṃ",
          "titleId": "Naskah Kathinabhedaṃ",
          "verses": "Bagian 13"
        },
        {
          "id": "atta-vp-pv-14",
          "number": 14,
          "titlePali": "Upālipañcakaṃ",
          "titleId": "Naskah Upālipañcakaṃ",
          "verses": "Bagian 14"
        },
        {
          "id": "atta-vp-pv-15",
          "number": 15,
          "titlePali": "Āpattisamuṭṭhānavaṇṇanā",
          "titleId": "Naskah Āpattisamuṭṭhānavaṇṇanā",
          "verses": "Bagian 15"
        },
        {
          "id": "atta-vp-pv-16",
          "number": 16,
          "titlePali": "Aparadutiyagāthāsaṅgaṇikaṃ",
          "titleId": "Naskah Aparadutiyagāthāsaṅgaṇikaṃ",
          "verses": "Bagian 16"
        },
        {
          "id": "atta-vp-pv-17",
          "number": 17,
          "titlePali": "Sedamocanagāthā",
          "titleId": "Naskah Sedamocanagāthā",
          "verses": "Bagian 17"
        },
        {
          "id": "atta-vp-pv-18",
          "number": 18,
          "titlePali": "Pañcavaggo",
          "titleId": "Naskah Pañcavaggo",
          "verses": "Bagian 18"
        }
      ]
    },
    {
      "id": "atta-dn",
      "uid": "atta-dn-1",
      "nikaya": "Suttapiṭaka (Aṭṭhakathā)",
      "titlePali": "Dīghanikāya (Aṭṭhakathā)",
      "titleId": "Naskah Dīghanikāya (Aṭṭhakathā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dīghanikāya (Aṭṭhakathā).",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-dn-1",
          "number": 1,
          "titlePali": "Sīlakkhandhavaggaṭṭhakathā",
          "titleId": "Naskah Sīlakkhandhavaggaṭṭhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-dn-2",
          "number": 2,
          "titlePali": "Mahāvaggaṭṭhakathā",
          "titleId": "Naskah Mahāvaggaṭṭhakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-dn-3",
          "number": 3,
          "titlePali": "Pāthikavaggaṭṭhakathā",
          "titleId": "Naskah Pāthikavaggaṭṭhakathā",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "atta-mn",
      "uid": "atta-mn-1",
      "nikaya": "Suttapiṭaka (Aṭṭhakathā)",
      "titlePali": "Majjhimanikāya (Aṭṭhakathā)",
      "titleId": "Naskah Majjhimanikāya (Aṭṭhakathā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Majjhimanikāya (Aṭṭhakathā).",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-mn-1",
          "number": 1,
          "titlePali": "Mūlapaṇṇāsa-aṭṭhakathā",
          "titleId": "Naskah Mūlapaṇṇāsa-aṭṭhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-mn-2",
          "number": 2,
          "titlePali": "Majjhimapaṇṇāsa-aṭṭhakathā",
          "titleId": "Naskah Majjhimapaṇṇāsa-aṭṭhakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-mn-3",
          "number": 3,
          "titlePali": "Uparipaṇṇāsa-aṭṭhakathā",
          "titleId": "Naskah Uparipaṇṇāsa-aṭṭhakathā",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "atta-sn",
      "uid": "atta-sn-1",
      "nikaya": "Suttapiṭaka (Aṭṭhakathā)",
      "titlePali": "Saṃyuttanikāya (Aṭṭhakathā)",
      "titleId": "Naskah Saṃyuttanikāya (Aṭṭhakathā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Saṃyuttanikāya (Aṭṭhakathā).",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-sn-1",
          "number": 1,
          "titlePali": "Sagāthāvagga-aṭṭhakathā",
          "titleId": "Naskah Sagāthāvagga-aṭṭhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-sn-2",
          "number": 2,
          "titlePali": "Nidānavagga-aṭṭhakathā",
          "titleId": "Naskah Nidānavagga-aṭṭhakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-sn-3",
          "number": 3,
          "titlePali": "Khandhavagga-aṭṭhakathā",
          "titleId": "Naskah Khandhavagga-aṭṭhakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-sn-4",
          "number": 4,
          "titlePali": "Saḷāyatanavagga-aṭṭhakathā",
          "titleId": "Naskah Saḷāyatanavagga-aṭṭhakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-sn-5",
          "number": 5,
          "titlePali": "Mahāvagga-aṭṭhakathā",
          "titleId": "Naskah Mahāvagga-aṭṭhakathā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "atta-an",
      "uid": "atta-an-1",
      "nikaya": "Suttapiṭaka (Aṭṭhakathā)",
      "titlePali": "Aṅguttaranikāya (Aṭṭhakathā)",
      "titleId": "Naskah Aṅguttaranikāya (Aṭṭhakathā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Aṅguttaranikāya (Aṭṭhakathā).",
      "vaggasCount": 11,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "11 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-an-1",
          "number": 1,
          "titlePali": "Ekakanipāta-aṭṭhakathā",
          "titleId": "Naskah Ekakanipāta-aṭṭhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-an-2",
          "number": 2,
          "titlePali": "Dukanipāta-aṭṭhakathā",
          "titleId": "Naskah Dukanipāta-aṭṭhakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-an-3",
          "number": 3,
          "titlePali": "Tikanipāta-aṭṭhakathā",
          "titleId": "Naskah Tikanipāta-aṭṭhakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-an-4",
          "number": 4,
          "titlePali": "Catukkanipāta-aṭṭhakathā",
          "titleId": "Naskah Catukkanipāta-aṭṭhakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-an-5",
          "number": 5,
          "titlePali": "Pañcakanipāta-aṭṭhakathā",
          "titleId": "Naskah Pañcakanipāta-aṭṭhakathā",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-an-6",
          "number": 6,
          "titlePali": "Chakkanipāta-aṭṭhakathā",
          "titleId": "Naskah Chakkanipāta-aṭṭhakathā",
          "verses": "Bagian 6"
        },
        {
          "id": "atta-an-7",
          "number": 7,
          "titlePali": "Sattakanipāta-aṭṭhakathā",
          "titleId": "Naskah Sattakanipāta-aṭṭhakathā",
          "verses": "Bagian 7"
        },
        {
          "id": "atta-an-8",
          "number": 8,
          "titlePali": "Aṭṭhakanipāta-aṭṭhakathā",
          "titleId": "Naskah Aṭṭhakanipāta-aṭṭhakathā",
          "verses": "Bagian 8"
        },
        {
          "id": "atta-an-9",
          "number": 9,
          "titlePali": "Navakanipāta-aṭṭhakathā",
          "titleId": "Naskah Navakanipāta-aṭṭhakathā",
          "verses": "Bagian 9"
        },
        {
          "id": "atta-an-10",
          "number": 10,
          "titlePali": "Dasakanipāta-aṭṭhakathā",
          "titleId": "Naskah Dasakanipāta-aṭṭhakathā",
          "verses": "Bagian 10"
        },
        {
          "id": "atta-an-11",
          "number": 11,
          "titlePali": "Ekādasakanipāta-aṭṭhakathā",
          "titleId": "Naskah Ekādasakanipāta-aṭṭhakathā",
          "verses": "Bagian 11"
        }
      ]
    },
    {
      "id": "atta-kn",
      "uid": "atta-kn-khp",
      "nikaya": "Suttapiṭaka (Aṭṭhakathā)",
      "titlePali": "Khuddakanikāya (Aṭṭhakathā)",
      "titleId": "Naskah Khuddakanikāya (Aṭṭhakathā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Khuddakanikāya (Aṭṭhakathā).",
      "vaggasCount": 17,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "17 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-kn-khp",
          "number": 1,
          "titlePali": "Khuddakapāṭha-aṭṭhakathā",
          "titleId": "Naskah Khuddakapāṭha-aṭṭhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-kn-dhp",
          "number": 2,
          "titlePali": "Dhammapada-aṭṭhakathā",
          "titleId": "Naskah Dhammapada-aṭṭhakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-kn-ud",
          "number": 3,
          "titlePali": "Udāna-aṭṭhakathā",
          "titleId": "Naskah Udāna-aṭṭhakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-kn-iti",
          "number": 4,
          "titlePali": "Itivuttaka-aṭṭhakathā",
          "titleId": "Naskah Itivuttaka-aṭṭhakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-kn-snp",
          "number": 5,
          "titlePali": "Suttanipāta-aṭṭhakathā",
          "titleId": "Naskah Suttanipāta-aṭṭhakathā",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-kn-vv",
          "number": 6,
          "titlePali": "Vimānavatthu-aṭṭhakathā",
          "titleId": "Naskah Vimānavatthu-aṭṭhakathā",
          "verses": "Bagian 6"
        },
        {
          "id": "atta-kn-pv",
          "number": 7,
          "titlePali": "Petavatthu-aṭṭhakathā",
          "titleId": "Naskah Petavatthu-aṭṭhakathā",
          "verses": "Bagian 7"
        },
        {
          "id": "atta-kn-thag",
          "number": 8,
          "titlePali": "Theragāthā-aṭṭhakathā",
          "titleId": "Naskah Theragāthā-aṭṭhakathā",
          "verses": "Bagian 8"
        },
        {
          "id": "atta-kn-thig",
          "number": 9,
          "titlePali": "Therīgāthā-aṭṭhakathā",
          "titleId": "Naskah Therīgāthā-aṭṭhakathā",
          "verses": "Bagian 9"
        },
        {
          "id": "atta-kn-ap",
          "number": 10,
          "titlePali": "Apadāna-aṭṭhakathā",
          "titleId": "Naskah Apadāna-aṭṭhakathā",
          "verses": "Bagian 10"
        },
        {
          "id": "atta-kn-bv",
          "number": 11,
          "titlePali": "Buddhavaṃsa-aṭṭhakathā",
          "titleId": "Naskah Buddhavaṃsa-aṭṭhakathā",
          "verses": "Bagian 11"
        },
        {
          "id": "atta-kn-cp",
          "number": 12,
          "titlePali": "Cariyāpiṭaka-aṭṭhakathā",
          "titleId": "Naskah Cariyāpiṭaka-aṭṭhakathā",
          "verses": "Bagian 12"
        },
        {
          "id": "atta-kn-jat",
          "number": 13,
          "titlePali": "Jātaka-aṭṭhakathā",
          "titleId": "Naskah Jātaka-aṭṭhakathā",
          "verses": "Bagian 13"
        },
        {
          "id": "atta-kn-mn",
          "number": 14,
          "titlePali": "Mahāniddesa-aṭṭhakathā",
          "titleId": "Naskah Mahāniddesa-aṭṭhakathā",
          "verses": "Bagian 14"
        },
        {
          "id": "atta-kn-nc",
          "number": 15,
          "titlePali": "Cūḷaniddesa-aṭṭhakathā",
          "titleId": "Naskah Cūḷaniddesa-aṭṭhakathā",
          "verses": "Bagian 15"
        },
        {
          "id": "atta-kn-ps",
          "number": 16,
          "titlePali": "Paṭisambhidāmagga-aṭṭhakathā",
          "titleId": "Naskah Paṭisambhidāmagga-aṭṭhakathā",
          "verses": "Bagian 16"
        },
        {
          "id": "atta-kn-nett",
          "number": 17,
          "titlePali": "Nettippakaraṇa-aṭṭhakathā",
          "titleId": "Naskah Nettippakaraṇa-aṭṭhakathā",
          "verses": "Bagian 17"
        }
      ]
    },
    {
      "id": "atta-ap-dhs",
      "uid": "atta-ap-dhs-0",
      "nikaya": "Abhidhammapiṭaka (Aṭṭhakathā)",
      "titlePali": "Dhammasaṅgaṇi-aṭṭhakathā",
      "titleId": "Naskah Dhammasaṅgaṇi-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dhammasaṅgaṇi-aṭṭhakathā.",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-ap-dhs-0",
          "number": 1,
          "titlePali": "Aṭṭhasālinī nāma",
          "titleId": "Naskah Aṭṭhasālinī nāma",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-ap-dhs-0a",
          "number": 2,
          "titlePali": "Sumedhakathā",
          "titleId": "Naskah Sumedhakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-ap-dhs-1",
          "number": 3,
          "titlePali": "1. Cittuppādakaṇḍo",
          "titleId": "Naskah 1. Cittuppādakaṇḍo",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-ap-dhs-2",
          "number": 4,
          "titlePali": "2. Rūpakaṇḍo",
          "titleId": "Naskah 2. Rūpakaṇḍo",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-ap-dhs-3",
          "number": 5,
          "titlePali": "3. Nikkhepakaṇḍo",
          "titleId": "Naskah 3. Nikkhepakaṇḍo",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-ap-dhs-4",
          "number": 6,
          "titlePali": "4. Aṭṭhakathākaṇḍo",
          "titleId": "Naskah 4. Aṭṭhakathākaṇḍo",
          "verses": "Bagian 6"
        }
      ]
    },
    {
      "id": "atta-ap-vbh",
      "uid": "atta-ap-vbh-0",
      "nikaya": "Abhidhammapiṭaka (Aṭṭhakathā)",
      "titlePali": "Sammohavinodanī-aṭṭhakathā",
      "titleId": "Naskah Sammohavinodanī-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Sammohavinodanī-aṭṭhakathā.",
      "vaggasCount": 19,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "19 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-ap-vbh-0",
          "number": 1,
          "titlePali": "Sammohavinodanī nāma",
          "titleId": "Naskah Sammohavinodanī nāma",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-ap-vbh-1",
          "number": 2,
          "titlePali": "1. Khandhavibhaṅgo",
          "titleId": "Naskah 1. Khandhavibhaṅgo",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-ap-vbh-2",
          "number": 3,
          "titlePali": "2. Āyatanavibhaṅgo",
          "titleId": "Naskah 2. Āyatanavibhaṅgo",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-ap-vbh-3",
          "number": 4,
          "titlePali": "3. Dhātuvibhaṅgo",
          "titleId": "Naskah 3. Dhātuvibhaṅgo",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-ap-vbh-4",
          "number": 5,
          "titlePali": "4. Saccavibhaṅgo",
          "titleId": "Naskah 4. Saccavibhaṅgo",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-ap-vbh-5",
          "number": 6,
          "titlePali": "5. Indriyavibhaṅgo",
          "titleId": "Naskah 5. Indriyavibhaṅgo",
          "verses": "Bagian 6"
        },
        {
          "id": "atta-ap-vbh-6",
          "number": 7,
          "titlePali": "6. Paṭiccasamuppādavibhaṅgo",
          "titleId": "Naskah 6. Paṭiccasamuppādavibhaṅgo",
          "verses": "Bagian 7"
        },
        {
          "id": "atta-ap-vbh-7",
          "number": 8,
          "titlePali": "7. Satipaṭṭhānavibhaṅgo",
          "titleId": "Naskah 7. Satipaṭṭhānavibhaṅgo",
          "verses": "Bagian 8"
        },
        {
          "id": "atta-ap-vbh-8",
          "number": 9,
          "titlePali": "8. Sammappadhānavibhaṅgo",
          "titleId": "Naskah 8. Sammappadhānavibhaṅgo",
          "verses": "Bagian 9"
        },
        {
          "id": "atta-ap-vbh-9",
          "number": 10,
          "titlePali": "9. Iddhipādavibhaṅgo",
          "titleId": "Naskah 9. Iddhipādavibhaṅgo",
          "verses": "Bagian 10"
        },
        {
          "id": "atta-ap-vbh-10",
          "number": 11,
          "titlePali": "10. Bojjhaṅgavibhaṅgo",
          "titleId": "Naskah 10. Bojjhaṅgavibhaṅgo",
          "verses": "Bagian 11"
        },
        {
          "id": "atta-ap-vbh-11",
          "number": 12,
          "titlePali": "11. Maggaṅgavibhaṅgo",
          "titleId": "Naskah 11. Maggaṅgavibhaṅgo",
          "verses": "Bagian 12"
        },
        {
          "id": "atta-ap-vbh-12",
          "number": 13,
          "titlePali": "12. Jhānavibhaṅgo",
          "titleId": "Naskah 12. Jhānavibhaṅgo",
          "verses": "Bagian 13"
        },
        {
          "id": "atta-ap-vbh-13",
          "number": 14,
          "titlePali": "13. Appamaññāvibhaṅgo",
          "titleId": "Naskah 13. Appamaññāvibhaṅgo",
          "verses": "Bagian 14"
        },
        {
          "id": "atta-ap-vbh-14",
          "number": 15,
          "titlePali": "14. Sikkhāpadavibhaṅgo",
          "titleId": "Naskah 14. Sikkhāpadavibhaṅgo",
          "verses": "Bagian 15"
        },
        {
          "id": "atta-ap-vbh-15",
          "number": 16,
          "titlePali": "15. Paṭisambhidāvibhaṅgo",
          "titleId": "Naskah 15. Paṭisambhidāvibhaṅgo",
          "verses": "Bagian 16"
        },
        {
          "id": "atta-ap-vbh-16",
          "number": 17,
          "titlePali": "16. Ñāṇavibhaṅgo",
          "titleId": "Naskah 16. Ñāṇavibhaṅgo",
          "verses": "Bagian 17"
        },
        {
          "id": "atta-ap-vbh-17",
          "number": 18,
          "titlePali": "17. Khuddakavatthuvibhaṅgo",
          "titleId": "Naskah 17. Khuddakavatthuvibhaṅgo",
          "verses": "Bagian 18"
        },
        {
          "id": "atta-ap-vbh-18",
          "number": 19,
          "titlePali": "18. Dhammahadayavibhaṅgo",
          "titleId": "Naskah 18. Dhammahadayavibhaṅgo",
          "verses": "Bagian 19"
        }
      ]
    },
    {
      "id": "atta-ap-pp",
      "uid": "atta-ap-pp-1",
      "nikaya": "Abhidhammapiṭaka (Aṭṭhakathā)",
      "titlePali": "Pañcapakaraṇa-aṭṭhakathā",
      "titleId": "Naskah Pañcapakaraṇa-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pañcapakaraṇa-aṭṭhakathā.",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "atta-ap-pp-1",
          "number": 1,
          "titlePali": "Dhātukathā-aṭṭhakathā",
          "titleId": "Naskah Dhātukathā-aṭṭhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "atta-ap-pp-2",
          "number": 2,
          "titlePali": "1. Mātikāvaṇṇanā",
          "titleId": "Naskah 1. Mātikāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "atta-ap-pp-3",
          "number": 3,
          "titlePali": "2. Niddesavaṇṇanā",
          "titleId": "Naskah 2. Niddesavaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "atta-ap-pp-4",
          "number": 4,
          "titlePali": "1. Mātikāvaṇṇanā",
          "titleId": "Naskah 1. Mātikāvaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "atta-ap-pp-5",
          "number": 5,
          "titlePali": "2. Niddesavaṇṇanā",
          "titleId": "Naskah 2. Niddesavaṇṇanā",
          "verses": "Bagian 5"
        },
        {
          "id": "atta-ap-pp-6",
          "number": 6,
          "titlePali": "Abhidhammapiṭake",
          "titleId": "Naskah Abhidhammapiṭake",
          "verses": "Bagian 6"
        }
      ]
    }
  ],
  "tika-anya": [
    {
      "id": "tika-vp-prj",
      "uid": "tika-vp-prj-0",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Sāratthadīpanī-ṭīkā (Pārājika)",
      "titleId": "Naskah Sāratthadīpanī-ṭīkā (Pārājika)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Sāratthadīpanī-ṭīkā (Pārājika).",
      "vaggasCount": 8,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "8 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vp-prj-0",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vp-prj-0a",
          "number": 2,
          "titlePali": "Ganthārambhakathāvaṇṇanā",
          "titleId": "Naskah Ganthārambhakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vp-prj-0b",
          "number": 3,
          "titlePali": "Bāhiranidānakathā",
          "titleId": "Naskah Bāhiranidānakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vp-prj-0c",
          "number": 4,
          "titlePali": "Verañjakaṇḍavaṇṇanā",
          "titleId": "Naskah Verañjakaṇḍavaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vp-prj-1",
          "number": 5,
          "titlePali": "1. Pārājikakaṇḍaṃ",
          "titleId": "Naskah 1. Pārājikakaṇḍaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vp-prj-2",
          "number": 6,
          "titlePali": "2. Saṅghādisesakaṇḍaṃ",
          "titleId": "Naskah 2. Saṅghādisesakaṇḍaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vp-prj-3",
          "number": 7,
          "titlePali": "3. Aniyatakaṇḍaṃ",
          "titleId": "Naskah 3. Aniyatakaṇḍaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vp-prj-4",
          "number": 8,
          "titlePali": "4. Nissaggiyakaṇḍaṃ",
          "titleId": "Naskah 4. Nissaggiyakaṇḍaṃ",
          "verses": "Bagian 8"
        }
      ]
    },
    {
      "id": "tika-vp-pct",
      "uid": "tika-vp-pct-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Sāratthadīpanī-ṭīkā (Pācittiyādi)",
      "titleId": "Naskah Sāratthadīpanī-ṭīkā (Pācittiyādi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Sāratthadīpanī-ṭīkā (Pācittiyādi).",
      "vaggasCount": 30,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "30 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vp-pct-1",
          "number": 1,
          "titlePali": "5. Pācittiyakaṇḍaṃ",
          "titleId": "Naskah 5. Pācittiyakaṇḍaṃ",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vp-pct-2",
          "number": 2,
          "titlePali": "6. Pāṭidesanīyakaṇḍaṃ",
          "titleId": "Naskah 6. Pāṭidesanīyakaṇḍaṃ",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vp-pct-3",
          "number": 3,
          "titlePali": "7. Sekhiyakaṇḍaṃ",
          "titleId": "Naskah 7. Sekhiyakaṇḍaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vp-pct-4",
          "number": 4,
          "titlePali": "1. Pārājikakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "titleId": "Naskah 1. Pārājikakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vp-pct-5",
          "number": 5,
          "titlePali": "2. Saṅghādisesakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "titleId": "Naskah 2. Saṅghādisesakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vp-pct-6",
          "number": 6,
          "titlePali": "3. Nissaggiyakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "titleId": "Naskah 3. Nissaggiyakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vp-pct-7",
          "number": 7,
          "titlePali": "4. Pācittiyakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "titleId": "Naskah 4. Pācittiyakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vp-pct-8",
          "number": 8,
          "titlePali": "5. Pāṭidesanīyakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "titleId": "Naskah 5. Pāṭidesanīyakaṇḍaṃ (bhikkhunīvibhaṅgavaṇṇanā)",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-vp-pct-9",
          "number": 9,
          "titlePali": "1. Mahākhandhakaṃ",
          "titleId": "Naskah 1. Mahākhandhakaṃ",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-vp-pct-10",
          "number": 10,
          "titlePali": "2. Uposathakkhandhakaṃ",
          "titleId": "Naskah 2. Uposathakkhandhakaṃ",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-vp-pct-11",
          "number": 11,
          "titlePali": "3. Vassūpanāyikakkhandhakaṃ",
          "titleId": "Naskah 3. Vassūpanāyikakkhandhakaṃ",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-vp-pct-12",
          "number": 12,
          "titlePali": "4. Pavāraṇakkhandhakaṃ",
          "titleId": "Naskah 4. Pavāraṇakkhandhakaṃ",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-vp-pct-13",
          "number": 13,
          "titlePali": "5. Cammakkhandhakaṃ",
          "titleId": "Naskah 5. Cammakkhandhakaṃ",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-vp-pct-14",
          "number": 14,
          "titlePali": "6. Bhesajjakkhandhakaṃ",
          "titleId": "Naskah 6. Bhesajjakkhandhakaṃ",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-vp-pct-15",
          "number": 15,
          "titlePali": "7. Kathinakkhandhakaṃ",
          "titleId": "Naskah 7. Kathinakkhandhakaṃ",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-vp-pct-16",
          "number": 16,
          "titlePali": "8. Cīvarakkhandhakaṃ",
          "titleId": "Naskah 8. Cīvarakkhandhakaṃ",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-vp-pct-17",
          "number": 17,
          "titlePali": "9. Campeyyakkhandhakaṃ",
          "titleId": "Naskah 9. Campeyyakkhandhakaṃ",
          "verses": "Bagian 17"
        },
        {
          "id": "tika-vp-pct-18",
          "number": 18,
          "titlePali": "10. Kosambakakkhandhakaṃ",
          "titleId": "Naskah 10. Kosambakakkhandhakaṃ",
          "verses": "Bagian 18"
        },
        {
          "id": "tika-vp-pct-19",
          "number": 19,
          "titlePali": "1. Kammakkhandhakaṃ",
          "titleId": "Naskah 1. Kammakkhandhakaṃ",
          "verses": "Bagian 19"
        },
        {
          "id": "tika-vp-pct-20",
          "number": 20,
          "titlePali": "2. Pārivāsikakkhandhakaṃ",
          "titleId": "Naskah 2. Pārivāsikakkhandhakaṃ",
          "verses": "Bagian 20"
        },
        {
          "id": "tika-vp-pct-21",
          "number": 21,
          "titlePali": "3. Samuccayakkhandhakaṃ",
          "titleId": "Naskah 3. Samuccayakkhandhakaṃ",
          "verses": "Bagian 21"
        },
        {
          "id": "tika-vp-pct-22",
          "number": 22,
          "titlePali": "4. Samathakkhandhakaṃ",
          "titleId": "Naskah 4. Samathakkhandhakaṃ",
          "verses": "Bagian 22"
        },
        {
          "id": "tika-vp-pct-23",
          "number": 23,
          "titlePali": "5. Khuddakavatthukkhandhakaṃ",
          "titleId": "Naskah 5. Khuddakavatthukkhandhakaṃ",
          "verses": "Bagian 23"
        },
        {
          "id": "tika-vp-pct-24",
          "number": 24,
          "titlePali": "6. Senāsanakkhandhakaṃ",
          "titleId": "Naskah 6. Senāsanakkhandhakaṃ",
          "verses": "Bagian 24"
        },
        {
          "id": "tika-vp-pct-25",
          "number": 25,
          "titlePali": "7. Saṅghabhedakakkhandhakaṃ",
          "titleId": "Naskah 7. Saṅghabhedakakkhandhakaṃ",
          "verses": "Bagian 25"
        },
        {
          "id": "tika-vp-pct-26",
          "number": 26,
          "titlePali": "8. Vattakkhandhakaṃ",
          "titleId": "Naskah 8. Vattakkhandhakaṃ",
          "verses": "Bagian 26"
        },
        {
          "id": "tika-vp-pct-27",
          "number": 27,
          "titlePali": "9. Pātimokkhaṭṭhapanakkhandhakaṃ",
          "titleId": "Naskah 9. Pātimokkhaṭṭhapanakkhandhakaṃ",
          "verses": "Bagian 27"
        },
        {
          "id": "tika-vp-pct-28",
          "number": 28,
          "titlePali": "10. Bhikkhunikkhandhakaṃ",
          "titleId": "Naskah 10. Bhikkhunikkhandhakaṃ",
          "verses": "Bagian 28"
        },
        {
          "id": "tika-vp-pct-29",
          "number": 29,
          "titlePali": "11. Pañcasatikakkhandhakaṃ",
          "titleId": "Naskah 11. Pañcasatikakkhandhakaṃ",
          "verses": "Bagian 29"
        },
        {
          "id": "tika-vp-pct-30",
          "number": 30,
          "titlePali": "12. Sattasatikakkhandhakaṃ",
          "titleId": "Naskah 12. Sattasatikakkhandhakaṃ",
          "verses": "Bagian 30"
        }
      ]
    },
    {
      "id": "tika-dvematikapali-kankhavitarani-atthakatha",
      "uid": "tika-dvematikapali-kankhavitarani-atthakatha-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Dvemātikāpāḷi - Kaṅkhāvitaraṇī-aṭṭhakathā",
      "titleId": "Naskah Dvemātikāpāḷi - Kaṅkhāvitaraṇī-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dvemātikāpāḷi - Kaṅkhāvitaraṇī-aṭṭhakathā.",
      "vaggasCount": 17,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "17 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-1",
          "number": 1,
          "titlePali": "Bhikkhupātimokkhapāḷi",
          "titleId": "Naskah Bhikkhupātimokkhapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-2",
          "number": 2,
          "titlePali": "Bhikkhunīpātimokkhapāḷi",
          "titleId": "Naskah Bhikkhunīpātimokkhapāḷi",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-3",
          "number": 3,
          "titlePali": "Kaṅkhāvitaraṇī-aṭṭhakathā",
          "titleId": "Naskah Kaṅkhāvitaraṇī-aṭṭhakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-4",
          "number": 4,
          "titlePali": "Nidānavaṇṇanā",
          "titleId": "Naskah Nidānavaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-5",
          "number": 5,
          "titlePali": "Pārājikakaṇḍo",
          "titleId": "Naskah Pārājikakaṇḍo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-6",
          "number": 6,
          "titlePali": "Saṅghādisesakaṇḍo",
          "titleId": "Naskah Saṅghādisesakaṇḍo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-7",
          "number": 7,
          "titlePali": "Aniyatakaṇḍo",
          "titleId": "Naskah Aniyatakaṇḍo",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-8",
          "number": 8,
          "titlePali": "Nissaggiyakaṇḍo",
          "titleId": "Naskah Nissaggiyakaṇḍo",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-9",
          "number": 9,
          "titlePali": "Pācittiyakaṇḍo",
          "titleId": "Naskah Pācittiyakaṇḍo",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-10",
          "number": 10,
          "titlePali": "Pāṭidesanīyakaṇḍo",
          "titleId": "Naskah Pāṭidesanīyakaṇḍo",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-11",
          "number": 11,
          "titlePali": "Sekhiyakaṇḍo",
          "titleId": "Naskah Sekhiyakaṇḍo",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-12",
          "number": 12,
          "titlePali": "Bhikkhunīpātimokkhavaṇṇanā",
          "titleId": "Naskah Bhikkhunīpātimokkhavaṇṇanā",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-13",
          "number": 13,
          "titlePali": "Pārājikakaṇḍo",
          "titleId": "Naskah Pārājikakaṇḍo",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-14",
          "number": 14,
          "titlePali": "Saṅghādisesakaṇḍo",
          "titleId": "Naskah Saṅghādisesakaṇḍo",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-15",
          "number": 15,
          "titlePali": "Nissaggiyakaṇḍo",
          "titleId": "Naskah Nissaggiyakaṇḍo",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-16",
          "number": 16,
          "titlePali": "Pācittiyakaṇḍo",
          "titleId": "Naskah Pācittiyakaṇḍo",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-dvematikapali-kankhavitarani-atthakatha-17",
          "number": 17,
          "titlePali": "Pāṭidesanīyakaṇḍo",
          "titleId": "Naskah Pāṭidesanīyakaṇḍo",
          "verses": "Bagian 17"
        }
      ]
    },
    {
      "id": "tika-vinayasangaha-atthakatha",
      "uid": "tika-vinayasangaha-atthakatha-0",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Vinayasaṅgaha-aṭṭhakathā",
      "titleId": "Naskah Vinayasaṅgaha-aṭṭhakathā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vinayasaṅgaha-aṭṭhakathā.",
      "vaggasCount": 35,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "35 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vinayasangaha-atthakatha-0",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-1",
          "number": 2,
          "titlePali": "1. Divāseyyavinicchayakathā",
          "titleId": "Naskah 1. Divāseyyavinicchayakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-2",
          "number": 3,
          "titlePali": "2. Parikkhāravinicchayakathā",
          "titleId": "Naskah 2. Parikkhāravinicchayakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-3",
          "number": 4,
          "titlePali": "3. Bhesajjādikaraṇavinicchayakathā",
          "titleId": "Naskah 3. Bhesajjādikaraṇavinicchayakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-4",
          "number": 5,
          "titlePali": "4. Viññattivinicchayakathā",
          "titleId": "Naskah 4. Viññattivinicchayakathā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-5",
          "number": 6,
          "titlePali": "5. Kulasaṅgahavinicchayakathā",
          "titleId": "Naskah 5. Kulasaṅgahavinicchayakathā",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-6",
          "number": 7,
          "titlePali": "6. Macchamaṃsavinicchayakathā",
          "titleId": "Naskah 6. Macchamaṃsavinicchayakathā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-7",
          "number": 8,
          "titlePali": "7. Anāmāsavinicchayakathā",
          "titleId": "Naskah 7. Anāmāsavinicchayakathā",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-8",
          "number": 9,
          "titlePali": "8. Adhiṭṭhānavikappanavinicchayakathā",
          "titleId": "Naskah 8. Adhiṭṭhānavikappanavinicchayakathā",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-9",
          "number": 10,
          "titlePali": "9. Cīvaravippavāsavinicchayakathā",
          "titleId": "Naskah 9. Cīvaravippavāsavinicchayakathā",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-10",
          "number": 11,
          "titlePali": "10. Bhaṇḍapaṭisāmanavinicchayakathā",
          "titleId": "Naskah 10. Bhaṇḍapaṭisāmanavinicchayakathā",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-11",
          "number": 12,
          "titlePali": "11. Kayavikkayasamāpattivinicchayakathā",
          "titleId": "Naskah 11. Kayavikkayasamāpattivinicchayakathā",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-12",
          "number": 13,
          "titlePali": "12. Rūpiyādipaṭiggahaṇavinicchayakathā",
          "titleId": "Naskah 12. Rūpiyādipaṭiggahaṇavinicchayakathā",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-13",
          "number": 14,
          "titlePali": "13. Dānalakkhaṇādivinicchayakathā",
          "titleId": "Naskah 13. Dānalakkhaṇādivinicchayakathā",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-14",
          "number": 15,
          "titlePali": "14. Pathavīkhaṇanavinicchayakathā",
          "titleId": "Naskah 14. Pathavīkhaṇanavinicchayakathā",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-15",
          "number": 16,
          "titlePali": "15. Bhūtagāmavinicchayakathā",
          "titleId": "Naskah 15. Bhūtagāmavinicchayakathā",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-16",
          "number": 17,
          "titlePali": "16. Sahaseyyavinicchayakathā",
          "titleId": "Naskah 16. Sahaseyyavinicchayakathā",
          "verses": "Bagian 17"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-17",
          "number": 18,
          "titlePali": "17. Mañcapīṭhādisaṅghikasenāsanesu paṭipajjitabbavinicchayakathā",
          "titleId": "Naskah 17. Mañcapīṭhādisaṅghikasenāsanesu paṭipajjitabbavinicchayakathā",
          "verses": "Bagian 18"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-18",
          "number": 19,
          "titlePali": "18. Kālikavinicchayakathā",
          "titleId": "Naskah 18. Kālikavinicchayakathā",
          "verses": "Bagian 19"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-19",
          "number": 20,
          "titlePali": "19. Kappiyabhūmivinicchayakathā",
          "titleId": "Naskah 19. Kappiyabhūmivinicchayakathā",
          "verses": "Bagian 20"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-20",
          "number": 21,
          "titlePali": "20. Paṭiggahaṇavinicchayakathā",
          "titleId": "Naskah 20. Paṭiggahaṇavinicchayakathā",
          "verses": "Bagian 21"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-21",
          "number": 22,
          "titlePali": "21. Pavāraṇāvinicchayakathā",
          "titleId": "Naskah 21. Pavāraṇāvinicchayakathā",
          "verses": "Bagian 22"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-22",
          "number": 23,
          "titlePali": "22. Pabbajjāvinicchayakathā",
          "titleId": "Naskah 22. Pabbajjāvinicchayakathā",
          "verses": "Bagian 23"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-23",
          "number": 24,
          "titlePali": "23. Nissayavinicchayakathā",
          "titleId": "Naskah 23. Nissayavinicchayakathā",
          "verses": "Bagian 24"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-24",
          "number": 25,
          "titlePali": "24. Sīmāvinicchayakathā",
          "titleId": "Naskah 24. Sīmāvinicchayakathā",
          "verses": "Bagian 25"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-25",
          "number": 26,
          "titlePali": "25. Uposathapavāraṇāvinicchayakathā",
          "titleId": "Naskah 25. Uposathapavāraṇāvinicchayakathā",
          "verses": "Bagian 26"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-26",
          "number": 27,
          "titlePali": "26. Vassūpanāyikavinicchayakathā",
          "titleId": "Naskah 26. Vassūpanāyikavinicchayakathā",
          "verses": "Bagian 27"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-27",
          "number": 28,
          "titlePali": "27. Upajjhāyādivattavinicchayakathā",
          "titleId": "Naskah 27. Upajjhāyādivattavinicchayakathā",
          "verses": "Bagian 28"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-28",
          "number": 29,
          "titlePali": "28. Catupaccayabhājanīyavinicchayakathā",
          "titleId": "Naskah 28. Catupaccayabhājanīyavinicchayakathā",
          "verses": "Bagian 29"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-29",
          "number": 30,
          "titlePali": "29. Kathinatthāravinicchayakathā",
          "titleId": "Naskah 29. Kathinatthāravinicchayakathā",
          "verses": "Bagian 30"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-30",
          "number": 31,
          "titlePali": "30. Garubhaṇḍavinicchayakathā",
          "titleId": "Naskah 30. Garubhaṇḍavinicchayakathā",
          "verses": "Bagian 31"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-31",
          "number": 32,
          "titlePali": "31. Codanādivinicchayakathā",
          "titleId": "Naskah 31. Codanādivinicchayakathā",
          "verses": "Bagian 32"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-32",
          "number": 33,
          "titlePali": "32. Garukāpattivuṭṭhānavinicchayakathā",
          "titleId": "Naskah 32. Garukāpattivuṭṭhānavinicchayakathā",
          "verses": "Bagian 33"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-33",
          "number": 34,
          "titlePali": "33. Kammākammavinicchayakathā",
          "titleId": "Naskah 33. Kammākammavinicchayakathā",
          "verses": "Bagian 34"
        },
        {
          "id": "tika-vinayasangaha-atthakatha-34",
          "number": 35,
          "titlePali": "34. Pakiṇṇakavinicchayakathā",
          "titleId": "Naskah 34. Pakiṇṇakavinicchayakathā",
          "verses": "Bagian 35"
        }
      ]
    },
    {
      "id": "tika-vajirabuddhi-tika",
      "uid": "tika-vajirabuddhi-tika-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Vajirabuddhi-ṭīkā",
      "titleId": "Naskah Vajirabuddhi-ṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vajirabuddhi-ṭīkā.",
      "vaggasCount": 9,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "9 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vajirabuddhi-tika-1",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vajirabuddhi-tika-2",
          "number": 2,
          "titlePali": "Ganthārambhakathāvaṇṇanā",
          "titleId": "Naskah Ganthārambhakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vajirabuddhi-tika-3",
          "number": 3,
          "titlePali": "Bāhiranidānakathāvaṇṇanā",
          "titleId": "Naskah Bāhiranidānakathāvaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vajirabuddhi-tika-4",
          "number": 4,
          "titlePali": "Paṭhamamahāsaṅgītikathāvaṇṇanā",
          "titleId": "Naskah Paṭhamamahāsaṅgītikathāvaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vajirabuddhi-tika-5",
          "number": 5,
          "titlePali": "Dutiyasaṅgītikathāvaṇṇanā",
          "titleId": "Naskah Dutiyasaṅgītikathāvaṇṇanā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vajirabuddhi-tika-6",
          "number": 6,
          "titlePali": "Tatiyasaṅgītikathāvaṇṇanā",
          "titleId": "Naskah Tatiyasaṅgītikathāvaṇṇanā",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vajirabuddhi-tika-7",
          "number": 7,
          "titlePali": "Pārājikavaṇṇanā",
          "titleId": "Naskah Pārājikavaṇṇanā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vajirabuddhi-tika-8",
          "number": 8,
          "titlePali": "Pācittiyavaṇṇanā",
          "titleId": "Naskah Pācittiyavaṇṇanā",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-vajirabuddhi-tika-9",
          "number": 9,
          "titlePali": "Bhikkhunīvibhaṅgavaṇṇanā",
          "titleId": "Naskah Bhikkhunīvibhaṅgavaṇṇanā",
          "verses": "Bagian 9"
        }
      ]
    },
    {
      "id": "tika-vimativinodani-tika",
      "uid": "tika-vimativinodani-tika-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Vimativinodanī-ṭīkā",
      "titleId": "Naskah Vimativinodanī-ṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vimativinodanī-ṭīkā.",
      "vaggasCount": 9,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "9 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vimativinodani-tika-1",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vimativinodani-tika-2",
          "number": 2,
          "titlePali": "Ganthārambhakathāvaṇṇanā",
          "titleId": "Naskah Ganthārambhakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vimativinodani-tika-3",
          "number": 3,
          "titlePali": "Bāhiranidānakathā",
          "titleId": "Naskah Bāhiranidānakathā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vimativinodani-tika-4",
          "number": 4,
          "titlePali": "Verañjakaṇḍavaṇṇanā",
          "titleId": "Naskah Verañjakaṇḍavaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vimativinodani-tika-5",
          "number": 5,
          "titlePali": "1. Pārājikakaṇḍo",
          "titleId": "Naskah 1. Pārājikakaṇḍo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vimativinodani-tika-6",
          "number": 6,
          "titlePali": "2. Saṅghādisesakaṇḍo",
          "titleId": "Naskah 2. Saṅghādisesakaṇḍo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vimativinodani-tika-7",
          "number": 7,
          "titlePali": "3. Aniyatakaṇḍo",
          "titleId": "Naskah 3. Aniyatakaṇḍo",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vimativinodani-tika-8",
          "number": 8,
          "titlePali": "4. Nissaggiyakaṇḍo",
          "titleId": "Naskah 4. Nissaggiyakaṇḍo",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-vimativinodani-tika-9",
          "number": 9,
          "titlePali": "Vimativinodanī-ṭīkā (dutiyo bhāgo)",
          "titleId": "Naskah Vimativinodanī-ṭīkā (dutiyo bhāgo)",
          "verses": "Bagian 9"
        }
      ]
    },
    {
      "id": "tika-vinayalankara-tika",
      "uid": "tika-vinayalankara-tika-0",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Vinayālaṅkāra-ṭīkā",
      "titleId": "Naskah Vinayālaṅkāra-ṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vinayālaṅkāra-ṭīkā.",
      "vaggasCount": 42,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "42 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vinayalankara-tika-0",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vinayalankara-tika-0a",
          "number": 2,
          "titlePali": "Muttahārādinayagāthā",
          "titleId": "Naskah Muttahārādinayagāthā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vinayalankara-tika-0b",
          "number": 3,
          "titlePali": "Sīhanivattananayagāthā",
          "titleId": "Naskah Sīhanivattananayagāthā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vinayalankara-tika-0c",
          "number": 4,
          "titlePali": "Anotattodakāvattanayagāthā",
          "titleId": "Naskah Anotattodakāvattanayagāthā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vinayalankara-tika-0d",
          "number": 5,
          "titlePali": "Catudīpacakkavattananayagāthā",
          "titleId": "Naskah Catudīpacakkavattananayagāthā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vinayalankara-tika-0e",
          "number": 6,
          "titlePali": "Abyapetacatupādaādiyamakagāthā",
          "titleId": "Naskah Abyapetacatupādaādiyamakagāthā",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vinayalankara-tika-0f",
          "number": 7,
          "titlePali": "Byapetacatupādaādiantayamakagāthā",
          "titleId": "Naskah Byapetacatupādaādiantayamakagāthā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vinayalankara-tika-0g",
          "number": 8,
          "titlePali": "Ganthārambhakathāvaṇṇanā",
          "titleId": "Naskah Ganthārambhakathāvaṇṇanā",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-vinayalankara-tika-1",
          "number": 9,
          "titlePali": "1. Divāseyyavinicchayakathā",
          "titleId": "Naskah 1. Divāseyyavinicchayakathā",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-vinayalankara-tika-2",
          "number": 10,
          "titlePali": "2. Parikkhāravinicchayakathā",
          "titleId": "Naskah 2. Parikkhāravinicchayakathā",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-vinayalankara-tika-3",
          "number": 11,
          "titlePali": "3. Bhesajjādikaraṇavinicchayakathā",
          "titleId": "Naskah 3. Bhesajjādikaraṇavinicchayakathā",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-vinayalankara-tika-4",
          "number": 12,
          "titlePali": "4. Viññattivinicchayakathā",
          "titleId": "Naskah 4. Viññattivinicchayakathā",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-vinayalankara-tika-5",
          "number": 13,
          "titlePali": "5. Kulasaṅgahavinicchayakathā",
          "titleId": "Naskah 5. Kulasaṅgahavinicchayakathā",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-vinayalankara-tika-6",
          "number": 14,
          "titlePali": "6. Macchamaṃsavinicchayakathā",
          "titleId": "Naskah 6. Macchamaṃsavinicchayakathā",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-vinayalankara-tika-7",
          "number": 15,
          "titlePali": "7. Anāmāsavinicchayakathā",
          "titleId": "Naskah 7. Anāmāsavinicchayakathā",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-vinayalankara-tika-8",
          "number": 16,
          "titlePali": "8. Adhiṭṭhānavikappanavinicchayakathā",
          "titleId": "Naskah 8. Adhiṭṭhānavikappanavinicchayakathā",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-vinayalankara-tika-9",
          "number": 17,
          "titlePali": "9. Cīvaravippavāsavinicchayakathā",
          "titleId": "Naskah 9. Cīvaravippavāsavinicchayakathā",
          "verses": "Bagian 17"
        },
        {
          "id": "tika-vinayalankara-tika-10",
          "number": 18,
          "titlePali": "10. Bhaṇḍapaṭisāmanavinicchayakathā",
          "titleId": "Naskah 10. Bhaṇḍapaṭisāmanavinicchayakathā",
          "verses": "Bagian 18"
        },
        {
          "id": "tika-vinayalankara-tika-11",
          "number": 19,
          "titlePali": "11. Kayavikkayasamāpattivinicchayakathā",
          "titleId": "Naskah 11. Kayavikkayasamāpattivinicchayakathā",
          "verses": "Bagian 19"
        },
        {
          "id": "tika-vinayalankara-tika-12",
          "number": 20,
          "titlePali": "12. Rūpiyādipaṭiggahaṇavinicchayakathā",
          "titleId": "Naskah 12. Rūpiyādipaṭiggahaṇavinicchayakathā",
          "verses": "Bagian 20"
        },
        {
          "id": "tika-vinayalankara-tika-13",
          "number": 21,
          "titlePali": "13. Dānalakkhaṇādivinicchayakathā",
          "titleId": "Naskah 13. Dānalakkhaṇādivinicchayakathā",
          "verses": "Bagian 21"
        },
        {
          "id": "tika-vinayalankara-tika-14",
          "number": 22,
          "titlePali": "14. Pathavīkhaṇanavinicchayakathā",
          "titleId": "Naskah 14. Pathavīkhaṇanavinicchayakathā",
          "verses": "Bagian 22"
        },
        {
          "id": "tika-vinayalankara-tika-15",
          "number": 23,
          "titlePali": "15. Bhūtagāmavinicchayakathā",
          "titleId": "Naskah 15. Bhūtagāmavinicchayakathā",
          "verses": "Bagian 23"
        },
        {
          "id": "tika-vinayalankara-tika-16",
          "number": 24,
          "titlePali": "16. Sahaseyyavinicchayakathā",
          "titleId": "Naskah 16. Sahaseyyavinicchayakathā",
          "verses": "Bagian 24"
        },
        {
          "id": "tika-vinayalankara-tika-17",
          "number": 25,
          "titlePali": "17. Mañcapīṭhādisaṅghikasenāsanesupaṭipajjitabbavinicchayakathā",
          "titleId": "Naskah 17. Mañcapīṭhādisaṅghikasenāsanesupaṭipajjitabbavinicchayakathā",
          "verses": "Bagian 25"
        },
        {
          "id": "tika-vinayalankara-tika-18",
          "number": 26,
          "titlePali": "18. Kālikavinicchayakathā",
          "titleId": "Naskah 18. Kālikavinicchayakathā",
          "verses": "Bagian 26"
        },
        {
          "id": "tika-vinayalankara-tika-19",
          "number": 27,
          "titlePali": "19. Kappiyabhūmivinicchayakathā",
          "titleId": "Naskah 19. Kappiyabhūmivinicchayakathā",
          "verses": "Bagian 27"
        },
        {
          "id": "tika-vinayalankara-tika-20",
          "number": 28,
          "titlePali": "20. Paṭiggahaṇavinicchayakathā",
          "titleId": "Naskah 20. Paṭiggahaṇavinicchayakathā",
          "verses": "Bagian 28"
        },
        {
          "id": "tika-vinayalankara-tika-21",
          "number": 29,
          "titlePali": "21. Pavāraṇāvinicchayakathā",
          "titleId": "Naskah 21. Pavāraṇāvinicchayakathā",
          "verses": "Bagian 29"
        },
        {
          "id": "tika-vinayalankara-tika-22",
          "number": 30,
          "titlePali": "22. Pabbajjāvinicchayakathā",
          "titleId": "Naskah 22. Pabbajjāvinicchayakathā",
          "verses": "Bagian 30"
        },
        {
          "id": "tika-vinayalankara-tika-23",
          "number": 31,
          "titlePali": "23. Nissayavinicchayakathā",
          "titleId": "Naskah 23. Nissayavinicchayakathā",
          "verses": "Bagian 31"
        },
        {
          "id": "tika-vinayalankara-tika-24",
          "number": 32,
          "titlePali": "24. Sīmāvinicchayakathā",
          "titleId": "Naskah 24. Sīmāvinicchayakathā",
          "verses": "Bagian 32"
        },
        {
          "id": "tika-vinayalankara-tika-25",
          "number": 33,
          "titlePali": "25. Uposathapavāraṇāvinicchayakathā",
          "titleId": "Naskah 25. Uposathapavāraṇāvinicchayakathā",
          "verses": "Bagian 33"
        },
        {
          "id": "tika-vinayalankara-tika-26",
          "number": 34,
          "titlePali": "26. Vassūpanāyikavinicchayakathā",
          "titleId": "Naskah 26. Vassūpanāyikavinicchayakathā",
          "verses": "Bagian 34"
        },
        {
          "id": "tika-vinayalankara-tika-27",
          "number": 35,
          "titlePali": "27. Upajjhāyādivattavinicchayakathā",
          "titleId": "Naskah 27. Upajjhāyādivattavinicchayakathā",
          "verses": "Bagian 35"
        },
        {
          "id": "tika-vinayalankara-tika-28",
          "number": 36,
          "titlePali": "28. Catupaccayabhājanīyavinicchayakathā",
          "titleId": "Naskah 28. Catupaccayabhājanīyavinicchayakathā",
          "verses": "Bagian 36"
        },
        {
          "id": "tika-vinayalankara-tika-29",
          "number": 37,
          "titlePali": "29. Kathinatthāravinicchayakathā",
          "titleId": "Naskah 29. Kathinatthāravinicchayakathā",
          "verses": "Bagian 37"
        },
        {
          "id": "tika-vinayalankara-tika-30",
          "number": 38,
          "titlePali": "30. Garubhaṇḍavinicchayakathā",
          "titleId": "Naskah 30. Garubhaṇḍavinicchayakathā",
          "verses": "Bagian 38"
        },
        {
          "id": "tika-vinayalankara-tika-31",
          "number": 39,
          "titlePali": "31. Codanādivinicchayakathā",
          "titleId": "Naskah 31. Codanādivinicchayakathā",
          "verses": "Bagian 39"
        },
        {
          "id": "tika-vinayalankara-tika-32",
          "number": 40,
          "titlePali": "32. Garukāpattivuṭṭhānavinicchayakathā",
          "titleId": "Naskah 32. Garukāpattivuṭṭhānavinicchayakathā",
          "verses": "Bagian 40"
        },
        {
          "id": "tika-vinayalankara-tika-33",
          "number": 41,
          "titlePali": "33. Kammākammavinicchayakathā",
          "titleId": "Naskah 33. Kammākammavinicchayakathā",
          "verses": "Bagian 41"
        },
        {
          "id": "tika-vinayalankara-tika-34",
          "number": 42,
          "titlePali": "34. Pakiṇṇakavinicchayakathā",
          "titleId": "Naskah 34. Pakiṇṇakavinicchayakathā",
          "verses": "Bagian 42"
        }
      ]
    },
    {
      "id": "tika-kankhavitaranipurana-tika",
      "uid": "tika-kankhavitaranipurana-tika-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Kaṅkhāvitaraṇīpurāṇa-ṭīkā",
      "titleId": "Naskah Kaṅkhāvitaraṇīpurāṇa-ṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Kaṅkhāvitaraṇīpurāṇa-ṭīkā.",
      "vaggasCount": 16,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "16 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-kankhavitaranipurana-tika-1",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-2",
          "number": 2,
          "titlePali": "Ganthārambhakathāvaṇṇanā",
          "titleId": "Naskah Ganthārambhakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-3",
          "number": 3,
          "titlePali": "Nidānavaṇṇanā",
          "titleId": "Naskah Nidānavaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-4",
          "number": 4,
          "titlePali": "Pārājikakaṇḍaṃ",
          "titleId": "Naskah Pārājikakaṇḍaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-5",
          "number": 5,
          "titlePali": "Saṅghādisesakaṇḍaṃ",
          "titleId": "Naskah Saṅghādisesakaṇḍaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-6",
          "number": 6,
          "titlePali": "Aniyatakaṇḍaṃ",
          "titleId": "Naskah Aniyatakaṇḍaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-7",
          "number": 7,
          "titlePali": "Nissaggiyakaṇḍaṃ",
          "titleId": "Naskah Nissaggiyakaṇḍaṃ",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-8",
          "number": 8,
          "titlePali": "Pācittiyakaṇḍaṃ",
          "titleId": "Naskah Pācittiyakaṇḍaṃ",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-9",
          "number": 9,
          "titlePali": "Pāṭidesanīyakaṇḍaṃ",
          "titleId": "Naskah Pāṭidesanīyakaṇḍaṃ",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-10",
          "number": 10,
          "titlePali": "Sekhiyakaṇḍaṃ",
          "titleId": "Naskah Sekhiyakaṇḍaṃ",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-11",
          "number": 11,
          "titlePali": "Bhikkhunīpātimokkhavaṇṇanā",
          "titleId": "Naskah Bhikkhunīpātimokkhavaṇṇanā",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-12",
          "number": 12,
          "titlePali": "Pārājikakaṇḍaṃ",
          "titleId": "Naskah Pārājikakaṇḍaṃ",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-13",
          "number": 13,
          "titlePali": "Saṅghādisesakaṇḍaṃ",
          "titleId": "Naskah Saṅghādisesakaṇḍaṃ",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-14",
          "number": 14,
          "titlePali": "Nissaggiyakaṇḍaṃ",
          "titleId": "Naskah Nissaggiyakaṇḍaṃ",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-15",
          "number": 15,
          "titlePali": "Pācittiyakaṇḍaṃ",
          "titleId": "Naskah Pācittiyakaṇḍaṃ",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-kankhavitaranipurana-tika-16",
          "number": 16,
          "titlePali": "Kaṅkhāvitaraṇī-abhinavaṭīkā",
          "titleId": "Naskah Kaṅkhāvitaraṇī-abhinavaṭīkā",
          "verses": "Bagian 16"
        }
      ]
    },
    {
      "id": "tika-vinayavinicchaya-uttaravinicchaya",
      "uid": "tika-vinayavinicchaya-uttaravinicchaya-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Vinayavinicchaya-uttaravinicchaya",
      "titleId": "Naskah Vinayavinicchaya-uttaravinicchaya",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vinayavinicchaya-uttaravinicchaya.",
      "vaggasCount": 8,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "8 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-1",
          "number": 1,
          "titlePali": "Vinayavinicchayo",
          "titleId": "Naskah Vinayavinicchayo",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-2",
          "number": 2,
          "titlePali": "Bhikkhuvibhaṅgo",
          "titleId": "Naskah Bhikkhuvibhaṅgo",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-3",
          "number": 3,
          "titlePali": "Bhikkhunīvibhaṅgo",
          "titleId": "Naskah Bhikkhunīvibhaṅgo",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-4",
          "number": 4,
          "titlePali": "Mahāvaggo",
          "titleId": "Naskah Mahāvaggo",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-5",
          "number": 5,
          "titlePali": "Cūḷavaggo",
          "titleId": "Naskah Cūḷavaggo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-6",
          "number": 6,
          "titlePali": "Uttaravinicchayo",
          "titleId": "Naskah Uttaravinicchayo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-7",
          "number": 7,
          "titlePali": "Mahāvibhaṅgasaṅgahakathā",
          "titleId": "Naskah Mahāvibhaṅgasaṅgahakathā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vinayavinicchaya-uttaravinicchaya-8",
          "number": 8,
          "titlePali": "Bhikkhunīvibhaṅgo",
          "titleId": "Naskah Bhikkhunīvibhaṅgo",
          "verses": "Bagian 8"
        }
      ]
    },
    {
      "id": "tika-vinayavinicchaya-tika",
      "uid": "tika-vinayavinicchaya-tika-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Vinayavinicchaya-ṭīkā",
      "titleId": "Naskah Vinayavinicchaya-ṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vinayavinicchaya-ṭīkā.",
      "vaggasCount": 9,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "9 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-vinayavinicchaya-tika-1",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-vinayavinicchaya-tika-2",
          "number": 2,
          "titlePali": "Ganthārambhakathāvaṇṇanā",
          "titleId": "Naskah Ganthārambhakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-vinayavinicchaya-tika-3",
          "number": 3,
          "titlePali": "Bhikkhuvibhaṅgo",
          "titleId": "Naskah Bhikkhuvibhaṅgo",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-vinayavinicchaya-tika-4",
          "number": 4,
          "titlePali": "Pārājikakathā",
          "titleId": "Naskah Pārājikakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-vinayavinicchaya-tika-5",
          "number": 5,
          "titlePali": "Saṅghādisesakathāvaṇṇanā",
          "titleId": "Naskah Saṅghādisesakathāvaṇṇanā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-vinayavinicchaya-tika-6",
          "number": 6,
          "titlePali": "Aniyatakathāvaṇṇanā",
          "titleId": "Naskah Aniyatakathāvaṇṇanā",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-vinayavinicchaya-tika-7",
          "number": 7,
          "titlePali": "Nissaggiyakathāvaṇṇanā",
          "titleId": "Naskah Nissaggiyakathāvaṇṇanā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-vinayavinicchaya-tika-8",
          "number": 8,
          "titlePali": "Pācittiyakathāvaṇṇanā",
          "titleId": "Naskah Pācittiyakathāvaṇṇanā",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-vinayavinicchaya-tika-9",
          "number": 9,
          "titlePali": "Vinayavinicchaya-ṭīkā (dutiyo bhāgo)",
          "titleId": "Naskah Vinayavinicchaya-ṭīkā (dutiyo bhāgo)",
          "verses": "Bagian 9"
        }
      ]
    },
    {
      "id": "tika-pacityadiyojanapali",
      "uid": "tika-pacityadiyojanapali-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Pācityādiyojanāpāḷi",
      "titleId": "Naskah Pācityādiyojanāpāḷi",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pācityādiyojanāpāḷi.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-pacityadiyojanapali-1",
          "number": 1,
          "titlePali": "Pācittiyayojanā",
          "titleId": "Naskah Pācittiyayojanā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-pacityadiyojanapali-2",
          "number": 2,
          "titlePali": "Bhikkhunīvibhaṅgo",
          "titleId": "Naskah Bhikkhunīvibhaṅgo",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-pacityadiyojanapali-3",
          "number": 3,
          "titlePali": "Mahāvaggayojanā",
          "titleId": "Naskah Mahāvaggayojanā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-pacityadiyojanapali-4",
          "number": 4,
          "titlePali": "Cūḷavaggayojanā",
          "titleId": "Naskah Cūḷavaggayojanā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-pacityadiyojanapali-5",
          "number": 5,
          "titlePali": "Parivāravaggayojanā",
          "titleId": "Naskah Parivāravaggayojanā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "tika-khuddasikkha-mulasikkha",
      "uid": "tika-khuddasikkha-mulasikkha-1",
      "nikaya": "Vinayapiṭaka (Ṭīkā)",
      "titlePali": "Khuddasikkhā-mūlasikkhā",
      "titleId": "Naskah Khuddasikkhā-mūlasikkhā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Khuddasikkhā-mūlasikkhā.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-khuddasikkha-mulasikkha-1",
          "number": 1,
          "titlePali": "Khuddasikkhā",
          "titleId": "Naskah Khuddasikkhā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-khuddasikkha-mulasikkha-2",
          "number": 2,
          "titlePali": "Khuddasikkhā-purāṇaṭīkā",
          "titleId": "Naskah Khuddasikkhā-purāṇaṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-khuddasikkha-mulasikkha-3",
          "number": 3,
          "titlePali": "Khuddasikkhā-abhinavaṭīkā",
          "titleId": "Naskah Khuddasikkhā-abhinavaṭīkā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-khuddasikkha-mulasikkha-4",
          "number": 4,
          "titlePali": "Mūlasikkhā",
          "titleId": "Naskah Mūlasikkhā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-khuddasikkha-mulasikkha-5",
          "number": 5,
          "titlePali": "Mūlasikkhā-ṭīkā",
          "titleId": "Naskah Mūlasikkhā-ṭīkā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "tika-dn",
      "uid": "tika-dn-1",
      "nikaya": "Suttapiṭaka (Ṭīkā)",
      "titlePali": "Dīghanikāya (Ṭīkā)",
      "titleId": "Naskah Dīghanikāya (Ṭīkā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dīghanikāya (Ṭīkā).",
      "vaggasCount": 4,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "4 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-dn-1",
          "number": 1,
          "titlePali": "Sīlakkhandhavaggaṭīkā",
          "titleId": "Naskah Sīlakkhandhavaggaṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-dn-2",
          "number": 2,
          "titlePali": "Mahāvaggaṭīkā",
          "titleId": "Naskah Mahāvaggaṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-dn-3",
          "number": 3,
          "titlePali": "Pāthikavaggaṭīkā",
          "titleId": "Naskah Pāthikavaggaṭīkā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika2-dn-1",
          "number": 4,
          "titlePali": "Sīlakkhandhavagga-abhinavaṭīkā",
          "titleId": "Naskah Sīlakkhandhavagga-abhinavaṭīkā",
          "verses": "Bagian 4"
        }
      ]
    },
    {
      "id": "tika-mn",
      "uid": "tika-mn-1",
      "nikaya": "Suttapiṭaka (Ṭīkā)",
      "titlePali": "Majjhimanikāya (Ṭīkā)",
      "titleId": "Naskah Majjhimanikāya (Ṭīkā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Majjhimanikāya (Ṭīkā).",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-mn-1",
          "number": 1,
          "titlePali": "Mūlapaṇṇāsa-ṭīkā",
          "titleId": "Naskah Mūlapaṇṇāsa-ṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-mn-2",
          "number": 2,
          "titlePali": "Majjhimapaṇṇāsaṭīkā",
          "titleId": "Naskah Majjhimapaṇṇāsaṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-mn-3",
          "number": 3,
          "titlePali": "Uparipaṇṇāsa-ṭīkā",
          "titleId": "Naskah Uparipaṇṇāsa-ṭīkā",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "tika-sn",
      "uid": "tika-sn-1",
      "nikaya": "Suttapiṭaka (Ṭīkā)",
      "titlePali": "Saṃyuttanikāya (Ṭīkā)",
      "titleId": "Naskah Saṃyuttanikāya (Ṭīkā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Saṃyuttanikāya (Ṭīkā).",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-sn-1",
          "number": 1,
          "titlePali": "Sagāthāvaggaṭīkā",
          "titleId": "Naskah Sagāthāvaggaṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-sn-2",
          "number": 2,
          "titlePali": "Nidānavaggaṭīkā",
          "titleId": "Naskah Nidānavaggaṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-sn-3",
          "number": 3,
          "titlePali": "Khandhavaggaṭīkā",
          "titleId": "Naskah Khandhavaggaṭīkā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-sn-4",
          "number": 4,
          "titlePali": "Saḷāyatanavaggaṭīkā",
          "titleId": "Naskah Saḷāyatanavaggaṭīkā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-sn-5",
          "number": 5,
          "titlePali": "Mahāvaggaṭīkā",
          "titleId": "Naskah Mahāvaggaṭīkā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "tika-an",
      "uid": "tika-an-1",
      "nikaya": "Suttapiṭaka (Ṭīkā)",
      "titlePali": "Aṅguttaranikāya (Ṭīkā)",
      "titleId": "Naskah Aṅguttaranikāya (Ṭīkā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Aṅguttaranikāya (Ṭīkā).",
      "vaggasCount": 11,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "11 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-an-1",
          "number": 1,
          "titlePali": "Ekakanipāta-ṭīkā",
          "titleId": "Naskah Ekakanipāta-ṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-an-2",
          "number": 2,
          "titlePali": "Dukanipāta-ṭīkā",
          "titleId": "Naskah Dukanipāta-ṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-an-3",
          "number": 3,
          "titlePali": "Tikanipāta-ṭīkā",
          "titleId": "Naskah Tikanipāta-ṭīkā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-an-4",
          "number": 4,
          "titlePali": "Catukkanipāta-ṭīkā",
          "titleId": "Naskah Catukkanipāta-ṭīkā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-an-5",
          "number": 5,
          "titlePali": "Pañcakanipāta-ṭīkā",
          "titleId": "Naskah Pañcakanipāta-ṭīkā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-an-6",
          "number": 6,
          "titlePali": "Chakkanipāta-ṭīkā",
          "titleId": "Naskah Chakkanipāta-ṭīkā",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-an-7",
          "number": 7,
          "titlePali": "Sattakanipāta-ṭīkā",
          "titleId": "Naskah Sattakanipāta-ṭīkā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-an-8",
          "number": 8,
          "titlePali": "Aṭṭhakanipāta-ṭīkā",
          "titleId": "Naskah Aṭṭhakanipāta-ṭīkā",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-an-9",
          "number": 9,
          "titlePali": "Navakanipāta-ṭīkā",
          "titleId": "Naskah Navakanipāta-ṭīkā",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-an-10",
          "number": 10,
          "titlePali": "Dasakanipāta-ṭīkā",
          "titleId": "Naskah Dasakanipāta-ṭīkā",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-an-11",
          "number": 11,
          "titlePali": "Ekādasakanipāta-ṭīkā",
          "titleId": "Naskah Ekādasakanipāta-ṭīkā",
          "verses": "Bagian 11"
        }
      ]
    },
    {
      "id": "tika-kn",
      "uid": "tika-kn-nett",
      "nikaya": "Suttapiṭaka (Ṭīkā)",
      "titlePali": "Khuddakanikāya (Ṭīkā)",
      "titleId": "Naskah Khuddakanikāya (Ṭīkā)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Khuddakanikāya (Ṭīkā).",
      "vaggasCount": 2,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "2 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-kn-nett",
          "number": 1,
          "titlePali": "Nettippakaraṇa-ṭīkā",
          "titleId": "Naskah Nettippakaraṇa-ṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika2-kn-nett",
          "number": 2,
          "titlePali": "Nettivibhāvinī",
          "titleId": "Naskah Nettivibhāvinī",
          "verses": "Bagian 2"
        }
      ]
    },
    {
      "id": "tika-ap-dhs",
      "uid": "tika-ap-dhs-0",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Dhammasaṅgaṇī-mūlaṭīkā",
      "titleId": "Naskah Dhammasaṅgaṇī-mūlaṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dhammasaṅgaṇī-mūlaṭīkā.",
      "vaggasCount": 7,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "7 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-ap-dhs-0",
          "number": 1,
          "titlePali": "Vīsatigāthāvaṇṇanā",
          "titleId": "Naskah Vīsatigāthāvaṇṇanā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-ap-dhs-0a",
          "number": 2,
          "titlePali": "Nidānakathāvaṇṇanā",
          "titleId": "Naskah Nidānakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-ap-dhs-0b",
          "number": 3,
          "titlePali": "Sumedhakathāvaṇṇanā",
          "titleId": "Naskah Sumedhakathāvaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-ap-dhs-1",
          "number": 4,
          "titlePali": "1. Cittuppādakaṇḍaṃ",
          "titleId": "Naskah 1. Cittuppādakaṇḍaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-ap-dhs-2",
          "number": 5,
          "titlePali": "2. Rūpakaṇḍaṃ",
          "titleId": "Naskah 2. Rūpakaṇḍaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-ap-dhs-3",
          "number": 6,
          "titlePali": "3. Nikkhepakaṇḍaṃ",
          "titleId": "Naskah 3. Nikkhepakaṇḍaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-ap-dhs-4",
          "number": 7,
          "titlePali": "4. Aṭṭhakathākaṇḍaṃ",
          "titleId": "Naskah 4. Aṭṭhakathākaṇḍaṃ",
          "verses": "Bagian 7"
        }
      ]
    },
    {
      "id": "tika-ap-vbh",
      "uid": "tika-ap-vbh-1",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Vibhaṅga-mūlaṭīkā",
      "titleId": "Naskah Vibhaṅga-mūlaṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vibhaṅga-mūlaṭīkā.",
      "vaggasCount": 19,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "19 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-ap-vbh-1",
          "number": 1,
          "titlePali": "1. Khandhavibhaṅgo",
          "titleId": "Naskah 1. Khandhavibhaṅgo",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-ap-vbh-2",
          "number": 2,
          "titlePali": "2. Āyatanavibhaṅgo",
          "titleId": "Naskah 2. Āyatanavibhaṅgo",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-ap-vbh-3",
          "number": 3,
          "titlePali": "3. Dhātuvibhaṅgo",
          "titleId": "Naskah 3. Dhātuvibhaṅgo",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-ap-vbh-4",
          "number": 4,
          "titlePali": "4. Saccavibhaṅgo",
          "titleId": "Naskah 4. Saccavibhaṅgo",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-ap-vbh-5",
          "number": 5,
          "titlePali": "5. Indriyavibhaṅgo",
          "titleId": "Naskah 5. Indriyavibhaṅgo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-ap-vbh-6",
          "number": 6,
          "titlePali": "6. Paṭiccasamuppādavibhaṅgo",
          "titleId": "Naskah 6. Paṭiccasamuppādavibhaṅgo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-ap-vbh-7",
          "number": 7,
          "titlePali": "7. Satipaṭṭhānavibhaṅgo",
          "titleId": "Naskah 7. Satipaṭṭhānavibhaṅgo",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-ap-vbh-8",
          "number": 8,
          "titlePali": "8. Sammappadhānavibhaṅgo",
          "titleId": "Naskah 8. Sammappadhānavibhaṅgo",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-ap-vbh-9",
          "number": 9,
          "titlePali": "9. Iddhipādavibhaṅgo",
          "titleId": "Naskah 9. Iddhipādavibhaṅgo",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-ap-vbh-10",
          "number": 10,
          "titlePali": "10. Bojjhaṅgavibhaṅgo",
          "titleId": "Naskah 10. Bojjhaṅgavibhaṅgo",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-ap-vbh-11",
          "number": 11,
          "titlePali": "11. Maggaṅgavibhaṅgo",
          "titleId": "Naskah 11. Maggaṅgavibhaṅgo",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-ap-vbh-12",
          "number": 12,
          "titlePali": "12. Jhānavibhaṅgo",
          "titleId": "Naskah 12. Jhānavibhaṅgo",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-ap-vbh-13",
          "number": 13,
          "titlePali": "13. Appamaññāvibhaṅgo",
          "titleId": "Naskah 13. Appamaññāvibhaṅgo",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-ap-vbh-14",
          "number": 14,
          "titlePali": "14. Sikkhāpadavibhaṅgo",
          "titleId": "Naskah 14. Sikkhāpadavibhaṅgo",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-ap-vbh-15",
          "number": 15,
          "titlePali": "15. Paṭisambhidāvibhaṅgo",
          "titleId": "Naskah 15. Paṭisambhidāvibhaṅgo",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-ap-vbh-16",
          "number": 16,
          "titlePali": "16. Ñāṇavibhaṅgo",
          "titleId": "Naskah 16. Ñāṇavibhaṅgo",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-ap-vbh-17",
          "number": 17,
          "titlePali": "17. Khuddakavatthuvibhaṅgo",
          "titleId": "Naskah 17. Khuddakavatthuvibhaṅgo",
          "verses": "Bagian 17"
        },
        {
          "id": "tika-ap-vbh-18",
          "number": 18,
          "titlePali": "18. Dhammahadayavibhaṅgo",
          "titleId": "Naskah 18. Dhammahadayavibhaṅgo",
          "verses": "Bagian 18"
        },
        {
          "id": "tika-ap-vbh-18a",
          "number": 19,
          "titlePali": "Vibhaṅga-anuṭīkā",
          "titleId": "Naskah Vibhaṅga-anuṭīkā",
          "verses": "Bagian 19"
        }
      ]
    },
    {
      "id": "tika-ap-pp",
      "uid": "tika-ap-pp-1",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Pañcapakaraṇa-mūlaṭīkā",
      "titleId": "Naskah Pañcapakaraṇa-mūlaṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pañcapakaraṇa-mūlaṭīkā.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-ap-pp-1",
          "number": 1,
          "titlePali": "Dhātukathāpakaraṇa-mūlaṭīkā",
          "titleId": "Naskah Dhātukathāpakaraṇa-mūlaṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-ap-pp-2",
          "number": 2,
          "titlePali": "Puggalapaññattipakaraṇa-mūlaṭīkā",
          "titleId": "Naskah Puggalapaññattipakaraṇa-mūlaṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-ap-pp-3",
          "number": 3,
          "titlePali": "Kathāvatthupakaraṇa-mūlaṭīkā",
          "titleId": "Naskah Kathāvatthupakaraṇa-mūlaṭīkā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-ap-pp-4",
          "number": 4,
          "titlePali": "Yamakapakaraṇa-mūlaṭīkā",
          "titleId": "Naskah Yamakapakaraṇa-mūlaṭīkā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-ap-pp-5",
          "number": 5,
          "titlePali": "Paṭṭhānapakaraṇa-mūlaṭīkā",
          "titleId": "Naskah Paṭṭhānapakaraṇa-mūlaṭīkā",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "tika2-ap-dhs",
      "uid": "tika2-ap-dhs-0",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Dhammasaṅgaṇī-anuṭīkā",
      "titleId": "Naskah Dhammasaṅgaṇī-anuṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dhammasaṅgaṇī-anuṭīkā.",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika2-ap-dhs-0",
          "number": 1,
          "titlePali": "Vīsatigāthāvaṇṇanā",
          "titleId": "Naskah Vīsatigāthāvaṇṇanā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika2-ap-dhs-0a",
          "number": 2,
          "titlePali": "Nidānakathāvaṇṇanā",
          "titleId": "Naskah Nidānakathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika2-ap-dhs-1",
          "number": 3,
          "titlePali": "1. Cittuppādakaṇḍaṃ",
          "titleId": "Naskah 1. Cittuppādakaṇḍaṃ",
          "verses": "Bagian 3"
        },
        {
          "id": "tika2-ap-dhs-2",
          "number": 4,
          "titlePali": "2. Rūpakaṇḍaṃ",
          "titleId": "Naskah 2. Rūpakaṇḍaṃ",
          "verses": "Bagian 4"
        },
        {
          "id": "tika2-ap-dhs-3",
          "number": 5,
          "titlePali": "3. Nikkhepakaṇḍaṃ",
          "titleId": "Naskah 3. Nikkhepakaṇḍaṃ",
          "verses": "Bagian 5"
        },
        {
          "id": "tika2-ap-dhs-4",
          "number": 6,
          "titlePali": "4. Aṭṭhakathākaṇḍaṃ",
          "titleId": "Naskah 4. Aṭṭhakathākaṇḍaṃ",
          "verses": "Bagian 6"
        }
      ]
    },
    {
      "id": "tika2-ap-pp",
      "uid": "tika2-ap-pp-1",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Pañcapakaraṇa-anuṭīkā",
      "titleId": "Naskah Pañcapakaraṇa-anuṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Pañcapakaraṇa-anuṭīkā.",
      "vaggasCount": 6,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "6 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika2-ap-pp-1",
          "number": 1,
          "titlePali": "Pañcapakaraṇa-anuṭīkā",
          "titleId": "Naskah Pañcapakaraṇa-anuṭīkā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika2-ap-pp-2",
          "number": 2,
          "titlePali": "Dhātukathāpakaraṇa-anuṭīkā",
          "titleId": "Naskah Dhātukathāpakaraṇa-anuṭīkā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika2-ap-pp-3",
          "number": 3,
          "titlePali": "Puggalapaññattipakaraṇa-anuṭīkā",
          "titleId": "Naskah Puggalapaññattipakaraṇa-anuṭīkā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika2-ap-pp-4",
          "number": 4,
          "titlePali": "Kathāvatthupakaraṇa-anuṭīkā",
          "titleId": "Naskah Kathāvatthupakaraṇa-anuṭīkā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika2-ap-pp-5",
          "number": 5,
          "titlePali": "Yamakapakaraṇa-anuṭīkā",
          "titleId": "Naskah Yamakapakaraṇa-anuṭīkā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika2-ap-pp-6",
          "number": 6,
          "titlePali": "Paṭṭhānapakaraṇa-anuṭīkā",
          "titleId": "Naskah Paṭṭhānapakaraṇa-anuṭīkā",
          "verses": "Bagian 6"
        }
      ]
    },
    {
      "id": "tika-abhidhammavataro-namarupaparicchedo",
      "uid": "tika-abhidhammavataro-namarupaparicchedo-1",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Abhidhammāvatāro-nāmarūpaparicchedo",
      "titleId": "Naskah Abhidhammāvatāro-nāmarūpaparicchedo",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Abhidhammāvatāro-nāmarūpaparicchedo.",
      "vaggasCount": 43,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "43 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-1",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-2",
          "number": 2,
          "titlePali": "1. Paṭhamo paricchedo",
          "titleId": "Naskah 1. Paṭhamo paricchedo",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-3",
          "number": 3,
          "titlePali": "2. Dutiyo paricchedo",
          "titleId": "Naskah 2. Dutiyo paricchedo",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-4",
          "number": 4,
          "titlePali": "3. Tatiyo paricchedo",
          "titleId": "Naskah 3. Tatiyo paricchedo",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-5",
          "number": 5,
          "titlePali": "4. Catuttho paricchedo",
          "titleId": "Naskah 4. Catuttho paricchedo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-6",
          "number": 6,
          "titlePali": "5. Pañcamo paricchedo",
          "titleId": "Naskah 5. Pañcamo paricchedo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-7",
          "number": 7,
          "titlePali": "6. Chaṭṭho paricchedo",
          "titleId": "Naskah 6. Chaṭṭho paricchedo",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-8",
          "number": 8,
          "titlePali": "7. Sattamo paricchedo",
          "titleId": "Naskah 7. Sattamo paricchedo",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-9",
          "number": 9,
          "titlePali": "8. Aṭṭhamo paricchedo",
          "titleId": "Naskah 8. Aṭṭhamo paricchedo",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-10",
          "number": 10,
          "titlePali": "9. Navamo paricchedo",
          "titleId": "Naskah 9. Navamo paricchedo",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-11",
          "number": 11,
          "titlePali": "10. Dasamo paricchedo",
          "titleId": "Naskah 10. Dasamo paricchedo",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-12",
          "number": 12,
          "titlePali": "11. Ekādasamo paricchedo",
          "titleId": "Naskah 11. Ekādasamo paricchedo",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-13",
          "number": 13,
          "titlePali": "12. Dvādasamo paricchedo",
          "titleId": "Naskah 12. Dvādasamo paricchedo",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-14",
          "number": 14,
          "titlePali": "13. Terasamo paricchedo",
          "titleId": "Naskah 13. Terasamo paricchedo",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-15",
          "number": 15,
          "titlePali": "14. Cuddasamo paricchedo",
          "titleId": "Naskah 14. Cuddasamo paricchedo",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-16",
          "number": 16,
          "titlePali": "15. Pannarasamo paricchedo",
          "titleId": "Naskah 15. Pannarasamo paricchedo",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-17",
          "number": 17,
          "titlePali": "16. Soḷasamo paricchedo",
          "titleId": "Naskah 16. Soḷasamo paricchedo",
          "verses": "Bagian 17"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-18",
          "number": 18,
          "titlePali": "17. Sattarasamo paricchedo",
          "titleId": "Naskah 17. Sattarasamo paricchedo",
          "verses": "Bagian 18"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-19",
          "number": 19,
          "titlePali": "18. Aṭṭhārasamo paricchedo",
          "titleId": "Naskah 18. Aṭṭhārasamo paricchedo",
          "verses": "Bagian 19"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-20",
          "number": 20,
          "titlePali": "19. Ekūnavīsatimo paricchedo",
          "titleId": "Naskah 19. Ekūnavīsatimo paricchedo",
          "verses": "Bagian 20"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-21",
          "number": 21,
          "titlePali": "20. Vīsatimo paricchedo",
          "titleId": "Naskah 20. Vīsatimo paricchedo",
          "verses": "Bagian 21"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-22",
          "number": 22,
          "titlePali": "21. Ekavīsatimo paricchedo",
          "titleId": "Naskah 21. Ekavīsatimo paricchedo",
          "verses": "Bagian 22"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-23",
          "number": 23,
          "titlePali": "22. Bāvīsatimo paricchedo",
          "titleId": "Naskah 22. Bāvīsatimo paricchedo",
          "verses": "Bagian 23"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-24",
          "number": 24,
          "titlePali": "23. Tevīsatimo paricchedo",
          "titleId": "Naskah 23. Tevīsatimo paricchedo",
          "verses": "Bagian 24"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-25",
          "number": 25,
          "titlePali": "24. Catuvīsatimo paricchedo",
          "titleId": "Naskah 24. Catuvīsatimo paricchedo",
          "verses": "Bagian 25"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-26",
          "number": 26,
          "titlePali": "1. Paṭhamo paricchedo",
          "titleId": "Naskah 1. Paṭhamo paricchedo",
          "verses": "Bagian 26"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-27",
          "number": 27,
          "titlePali": "2. Dutiyo paricchedo",
          "titleId": "Naskah 2. Dutiyo paricchedo",
          "verses": "Bagian 27"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-28",
          "number": 28,
          "titlePali": "3. Tatiyo paricchedo",
          "titleId": "Naskah 3. Tatiyo paricchedo",
          "verses": "Bagian 28"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-29",
          "number": 29,
          "titlePali": "4. Catuttho paricchedo",
          "titleId": "Naskah 4. Catuttho paricchedo",
          "verses": "Bagian 29"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-30",
          "number": 30,
          "titlePali": "5. Pañcamo paricchedo",
          "titleId": "Naskah 5. Pañcamo paricchedo",
          "verses": "Bagian 30"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-31",
          "number": 31,
          "titlePali": "6. Chaṭṭho paricchedo",
          "titleId": "Naskah 6. Chaṭṭho paricchedo",
          "verses": "Bagian 31"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-32",
          "number": 32,
          "titlePali": "7. Sattamo paricchedo",
          "titleId": "Naskah 7. Sattamo paricchedo",
          "verses": "Bagian 32"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-33",
          "number": 33,
          "titlePali": "8. Aṭṭhamo paricchedo",
          "titleId": "Naskah 8. Aṭṭhamo paricchedo",
          "verses": "Bagian 33"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-34",
          "number": 34,
          "titlePali": "9. Navamo paricchedo",
          "titleId": "Naskah 9. Navamo paricchedo",
          "verses": "Bagian 34"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-35",
          "number": 35,
          "titlePali": "10. Dasamo paricchedo",
          "titleId": "Naskah 10. Dasamo paricchedo",
          "verses": "Bagian 35"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-36",
          "number": 36,
          "titlePali": "11. Ekādasamo paricchedo",
          "titleId": "Naskah 11. Ekādasamo paricchedo",
          "verses": "Bagian 36"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-37",
          "number": 37,
          "titlePali": "12. Dvādasamo paricchedo",
          "titleId": "Naskah 12. Dvādasamo paricchedo",
          "verses": "Bagian 37"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-38",
          "number": 38,
          "titlePali": "13. Terasamo paricchedo",
          "titleId": "Naskah 13. Terasamo paricchedo",
          "verses": "Bagian 38"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-39",
          "number": 39,
          "titlePali": "1. Paṭhamo paricchedo",
          "titleId": "Naskah 1. Paṭhamo paricchedo",
          "verses": "Bagian 39"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-40",
          "number": 40,
          "titlePali": "2. Dutiyo paricchedo",
          "titleId": "Naskah 2. Dutiyo paricchedo",
          "verses": "Bagian 40"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-41",
          "number": 41,
          "titlePali": "3. Tatiyo paricchedo",
          "titleId": "Naskah 3. Tatiyo paricchedo",
          "verses": "Bagian 41"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-42",
          "number": 42,
          "titlePali": "4. Catuttho paricchedo",
          "titleId": "Naskah 4. Catuttho paricchedo",
          "verses": "Bagian 42"
        },
        {
          "id": "tika-abhidhammavataro-namarupaparicchedo-43",
          "number": 43,
          "titlePali": "5. Pañcamo paricchedo",
          "titleId": "Naskah 5. Pañcamo paricchedo",
          "verses": "Bagian 43"
        }
      ]
    },
    {
      "id": "tika-abhidhammatthasangaho",
      "uid": "tika-abhidhammatthasangaho-0",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Abhidhammatthasaṅgaho",
      "titleId": "Naskah Abhidhammatthasaṅgaho",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Abhidhammatthasaṅgaho.",
      "vaggasCount": 12,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "12 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-abhidhammatthasangaho-0",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-abhidhammatthasangaho-0a",
          "number": 2,
          "titlePali": "Catuparamatthadhammo",
          "titleId": "Naskah Catuparamatthadhammo",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-abhidhammatthasangaho-1",
          "number": 3,
          "titlePali": "1. Cittaparicchedo",
          "titleId": "Naskah 1. Cittaparicchedo",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-abhidhammatthasangaho-2",
          "number": 4,
          "titlePali": "2. Cetasikaparicchedo",
          "titleId": "Naskah 2. Cetasikaparicchedo",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-abhidhammatthasangaho-3",
          "number": 5,
          "titlePali": "3. Pakiṇṇakaparicchedo",
          "titleId": "Naskah 3. Pakiṇṇakaparicchedo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-abhidhammatthasangaho-4",
          "number": 6,
          "titlePali": "4. Vīthiparicchedo",
          "titleId": "Naskah 4. Vīthiparicchedo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-abhidhammatthasangaho-5",
          "number": 7,
          "titlePali": "5. Vīthimuttaparicchedo",
          "titleId": "Naskah 5. Vīthimuttaparicchedo",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-abhidhammatthasangaho-6",
          "number": 8,
          "titlePali": "6. Rūpaparicchedo",
          "titleId": "Naskah 6. Rūpaparicchedo",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-abhidhammatthasangaho-7",
          "number": 9,
          "titlePali": "7. Samuccayaparicchedo",
          "titleId": "Naskah 7. Samuccayaparicchedo",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-abhidhammatthasangaho-8",
          "number": 10,
          "titlePali": "8. Paccayaparicchedo",
          "titleId": "Naskah 8. Paccayaparicchedo",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-abhidhammatthasangaho-9",
          "number": 11,
          "titlePali": "9. Kammaṭṭhānaparicchedo",
          "titleId": "Naskah 9. Kammaṭṭhānaparicchedo",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-abhidhammatthasangaho-9a",
          "number": 12,
          "titlePali": "Abhidhammatthavibhāvinīṭīkā",
          "titleId": "Naskah Abhidhammatthavibhāvinīṭīkā",
          "verses": "Bagian 12"
        }
      ]
    },
    {
      "id": "tika-abhidhammavatara-puranatika",
      "uid": "tika-abhidhammavatara-puranatika-1",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Abhidhammāvatāra-purāṇaṭīkā",
      "titleId": "Naskah Abhidhammāvatāra-purāṇaṭīkā",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Abhidhammāvatāra-purāṇaṭīkā.",
      "vaggasCount": 48,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "48 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-abhidhammavatara-puranatika-1",
          "number": 1,
          "titlePali": "1. Paṭhamo paricchedo",
          "titleId": "Naskah 1. Paṭhamo paricchedo",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-2",
          "number": 2,
          "titlePali": "2. Dutiyo paricchedo",
          "titleId": "Naskah 2. Dutiyo paricchedo",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-3",
          "number": 3,
          "titlePali": "3. Tatiyo paricchedo",
          "titleId": "Naskah 3. Tatiyo paricchedo",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-4",
          "number": 4,
          "titlePali": "4. Catuttho paricchedo",
          "titleId": "Naskah 4. Catuttho paricchedo",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-5",
          "number": 5,
          "titlePali": "5. Pañcamo paricchedo",
          "titleId": "Naskah 5. Pañcamo paricchedo",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-6",
          "number": 6,
          "titlePali": "6. Chaṭṭho paricchedo",
          "titleId": "Naskah 6. Chaṭṭho paricchedo",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-7",
          "number": 7,
          "titlePali": "7. Sattamo paricchedo",
          "titleId": "Naskah 7. Sattamo paricchedo",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-8",
          "number": 8,
          "titlePali": "8. Aṭṭhamo paricchedo",
          "titleId": "Naskah 8. Aṭṭhamo paricchedo",
          "verses": "Bagian 8"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-9",
          "number": 9,
          "titlePali": "9. Navamo paricchedo",
          "titleId": "Naskah 9. Navamo paricchedo",
          "verses": "Bagian 9"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-10",
          "number": 10,
          "titlePali": "10. Dasamo paricchedo",
          "titleId": "Naskah 10. Dasamo paricchedo",
          "verses": "Bagian 10"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-11",
          "number": 11,
          "titlePali": "11. Ekādasamo paricchedo",
          "titleId": "Naskah 11. Ekādasamo paricchedo",
          "verses": "Bagian 11"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-12",
          "number": 12,
          "titlePali": "12. Dvādasamo paricchedo",
          "titleId": "Naskah 12. Dvādasamo paricchedo",
          "verses": "Bagian 12"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-13",
          "number": 13,
          "titlePali": "13. Terasamo paricchedo",
          "titleId": "Naskah 13. Terasamo paricchedo",
          "verses": "Bagian 13"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-14",
          "number": 14,
          "titlePali": "14. Cuddasamo paricchedo",
          "titleId": "Naskah 14. Cuddasamo paricchedo",
          "verses": "Bagian 14"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-15",
          "number": 15,
          "titlePali": "15. Pannarasamo paricchedo",
          "titleId": "Naskah 15. Pannarasamo paricchedo",
          "verses": "Bagian 15"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-16",
          "number": 16,
          "titlePali": "16. Soḷasamo paricchedo",
          "titleId": "Naskah 16. Soḷasamo paricchedo",
          "verses": "Bagian 16"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-17",
          "number": 17,
          "titlePali": "17. Sattarasamo paricchedo",
          "titleId": "Naskah 17. Sattarasamo paricchedo",
          "verses": "Bagian 17"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-18",
          "number": 18,
          "titlePali": "18. Aṭṭhārasamo paricchedo",
          "titleId": "Naskah 18. Aṭṭhārasamo paricchedo",
          "verses": "Bagian 18"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-19",
          "number": 19,
          "titlePali": "19. Ekūnavīsatimo paricchedo",
          "titleId": "Naskah 19. Ekūnavīsatimo paricchedo",
          "verses": "Bagian 19"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-20",
          "number": 20,
          "titlePali": "20. Vīsatimo paricchedo",
          "titleId": "Naskah 20. Vīsatimo paricchedo",
          "verses": "Bagian 20"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-21",
          "number": 21,
          "titlePali": "21. Ekavīsatimo paricchedo",
          "titleId": "Naskah 21. Ekavīsatimo paricchedo",
          "verses": "Bagian 21"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-22",
          "number": 22,
          "titlePali": "22. Dvāvīsatimo paricchedo",
          "titleId": "Naskah 22. Dvāvīsatimo paricchedo",
          "verses": "Bagian 22"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-23",
          "number": 23,
          "titlePali": "23. Tevīsatimo paricchedo",
          "titleId": "Naskah 23. Tevīsatimo paricchedo",
          "verses": "Bagian 23"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-24",
          "number": 24,
          "titlePali": "24. Catuvīsatimo paricchedo",
          "titleId": "Naskah 24. Catuvīsatimo paricchedo",
          "verses": "Bagian 24"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-25",
          "number": 25,
          "titlePali": "1. Paṭhamo paricchedo",
          "titleId": "Naskah 1. Paṭhamo paricchedo",
          "verses": "Bagian 25"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-26",
          "number": 26,
          "titlePali": "2. Dutiyo paricchedo",
          "titleId": "Naskah 2. Dutiyo paricchedo",
          "verses": "Bagian 26"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-27",
          "number": 27,
          "titlePali": "3. Tatiyo paricchedo",
          "titleId": "Naskah 3. Tatiyo paricchedo",
          "verses": "Bagian 27"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-28",
          "number": 28,
          "titlePali": "4. Catuttho paricchedo",
          "titleId": "Naskah 4. Catuttho paricchedo",
          "verses": "Bagian 28"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-29",
          "number": 29,
          "titlePali": "5. Pañcamo paricchedo",
          "titleId": "Naskah 5. Pañcamo paricchedo",
          "verses": "Bagian 29"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-30",
          "number": 30,
          "titlePali": "6. Chaṭṭho paricchedo",
          "titleId": "Naskah 6. Chaṭṭho paricchedo",
          "verses": "Bagian 30"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-31",
          "number": 31,
          "titlePali": "7. Sattamo paricchedo",
          "titleId": "Naskah 7. Sattamo paricchedo",
          "verses": "Bagian 31"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-32",
          "number": 32,
          "titlePali": "8. Aṭṭhamo paricchedo",
          "titleId": "Naskah 8. Aṭṭhamo paricchedo",
          "verses": "Bagian 32"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-33",
          "number": 33,
          "titlePali": "9. Navamo paricchedo",
          "titleId": "Naskah 9. Navamo paricchedo",
          "verses": "Bagian 33"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-34",
          "number": 34,
          "titlePali": "10. Dasamo paricchedo",
          "titleId": "Naskah 10. Dasamo paricchedo",
          "verses": "Bagian 34"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-35",
          "number": 35,
          "titlePali": "11. Ekādasamo paricchedo",
          "titleId": "Naskah 11. Ekādasamo paricchedo",
          "verses": "Bagian 35"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-36",
          "number": 36,
          "titlePali": "12. Dvādasamo paricchedo",
          "titleId": "Naskah 12. Dvādasamo paricchedo",
          "verses": "Bagian 36"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-37",
          "number": 37,
          "titlePali": "13. Terasamo paricchedo",
          "titleId": "Naskah 13. Terasamo paricchedo",
          "verses": "Bagian 37"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-38",
          "number": 38,
          "titlePali": "14. Cuddasamo paricchedo",
          "titleId": "Naskah 14. Cuddasamo paricchedo",
          "verses": "Bagian 38"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-39",
          "number": 39,
          "titlePali": "15. Pannarasamo paricchedo",
          "titleId": "Naskah 15. Pannarasamo paricchedo",
          "verses": "Bagian 39"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-40",
          "number": 40,
          "titlePali": "16. Soḷasamo paricchedo",
          "titleId": "Naskah 16. Soḷasamo paricchedo",
          "verses": "Bagian 40"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-41",
          "number": 41,
          "titlePali": "17. Sattarasamo paricchedo",
          "titleId": "Naskah 17. Sattarasamo paricchedo",
          "verses": "Bagian 41"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-42",
          "number": 42,
          "titlePali": "18. Aṭṭhārasamo paricchedo",
          "titleId": "Naskah 18. Aṭṭhārasamo paricchedo",
          "verses": "Bagian 42"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-43",
          "number": 43,
          "titlePali": "19. Ekūnavīsatimo paricchedo",
          "titleId": "Naskah 19. Ekūnavīsatimo paricchedo",
          "verses": "Bagian 43"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-44",
          "number": 44,
          "titlePali": "20. Vīsatimo paricchedo",
          "titleId": "Naskah 20. Vīsatimo paricchedo",
          "verses": "Bagian 44"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-45",
          "number": 45,
          "titlePali": "21. Ekavīsatimo paricchedo",
          "titleId": "Naskah 21. Ekavīsatimo paricchedo",
          "verses": "Bagian 45"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-46",
          "number": 46,
          "titlePali": "22. Bāvīsatimo paricchedo",
          "titleId": "Naskah 22. Bāvīsatimo paricchedo",
          "verses": "Bagian 46"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-47",
          "number": 47,
          "titlePali": "23. Tevīsatimo paricchedo",
          "titleId": "Naskah 23. Tevīsatimo paricchedo",
          "verses": "Bagian 47"
        },
        {
          "id": "tika-abhidhammavatara-puranatika-48",
          "number": 48,
          "titlePali": "24. Catuvīsatimo paricchedo",
          "titleId": "Naskah 24. Catuvīsatimo paricchedo",
          "verses": "Bagian 48"
        }
      ]
    },
    {
      "id": "tika-abhidhammamatikapali",
      "uid": "tika-abhidhammamatikapali-1",
      "nikaya": "Abhidhammapiṭaka (Ṭīkā)",
      "titlePali": "Abhidhammamātikāpāḷi",
      "titleId": "Naskah Abhidhammamātikāpāḷi",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Abhidhammamātikāpāḷi.",
      "vaggasCount": 8,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "8 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "tika-abhidhammamatikapali-1",
          "number": 1,
          "titlePali": "1. Dhammasaṅgaṇīmātikā",
          "titleId": "Naskah 1. Dhammasaṅgaṇīmātikā",
          "verses": "Bagian 1"
        },
        {
          "id": "tika-abhidhammamatikapali-2",
          "number": 2,
          "titlePali": "2. Vibhaṅgamātikā",
          "titleId": "Naskah 2. Vibhaṅgamātikā",
          "verses": "Bagian 2"
        },
        {
          "id": "tika-abhidhammamatikapali-3",
          "number": 3,
          "titlePali": "3. Dhātukathāmātikā",
          "titleId": "Naskah 3. Dhātukathāmātikā",
          "verses": "Bagian 3"
        },
        {
          "id": "tika-abhidhammamatikapali-4",
          "number": 4,
          "titlePali": "4. Puggalapaññattimātikā",
          "titleId": "Naskah 4. Puggalapaññattimātikā",
          "verses": "Bagian 4"
        },
        {
          "id": "tika-abhidhammamatikapali-5",
          "number": 5,
          "titlePali": "5. Kathāvatthumātikā",
          "titleId": "Naskah 5. Kathāvatthumātikā",
          "verses": "Bagian 5"
        },
        {
          "id": "tika-abhidhammamatikapali-6",
          "number": 6,
          "titlePali": "6. Yamakamātikā",
          "titleId": "Naskah 6. Yamakamātikā",
          "verses": "Bagian 6"
        },
        {
          "id": "tika-abhidhammamatikapali-7",
          "number": 7,
          "titlePali": "7. Paṭṭhānamātikā",
          "titleId": "Naskah 7. Paṭṭhānamātikā",
          "verses": "Bagian 7"
        },
        {
          "id": "tika-abhidhammamatikapali-7a",
          "number": 8,
          "titlePali": "Mohavicchedanī",
          "titleId": "Naskah Mohavicchedanī",
          "verses": "Bagian 8"
        }
      ]
    },
    {
      "id": "anya-vism",
      "uid": "anya-vism-0",
      "nikaya": "Visuddhimagga",
      "titlePali": "Visuddhimagga",
      "titleId": "Jalan Pemurnian (Sīla, Samādhi, Paññā)",
      "desc": "Karya agung terlengkap ensiklopedia meditasi dan filsafat Theravāda oleh Bhadantācariya Buddhaghosa.",
      "vaggasCount": 24,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "24 Bagian",
      "coverTag": "Magnum Opus",
      "sections": [
        {
          "id": "anya-vism-0",
          "number": 1,
          "titlePali": "Nidānādikathā",
          "titleId": "Naskah Nidānādikathā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-vism-1",
          "number": 2,
          "titlePali": "1. Sīlaniddeso",
          "titleId": "Naskah 1. Sīlaniddeso",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-vism-2",
          "number": 3,
          "titlePali": "2. Dhutaṅganiddeso",
          "titleId": "Naskah 2. Dhutaṅganiddeso",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-vism-3",
          "number": 4,
          "titlePali": "3. Kammaṭṭhānaggahaṇaniddeso",
          "titleId": "Naskah 3. Kammaṭṭhānaggahaṇaniddeso",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-vism-4",
          "number": 5,
          "titlePali": "4. Pathavīkasiṇaniddeso",
          "titleId": "Naskah 4. Pathavīkasiṇaniddeso",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-vism-5",
          "number": 6,
          "titlePali": "5. Sesakasiṇaniddeso",
          "titleId": "Naskah 5. Sesakasiṇaniddeso",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-vism-6",
          "number": 7,
          "titlePali": "6. Asubhakammaṭṭhānaniddeso",
          "titleId": "Naskah 6. Asubhakammaṭṭhānaniddeso",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-vism-7",
          "number": 8,
          "titlePali": "7. Chaanussatiniddeso",
          "titleId": "Naskah 7. Chaanussatiniddeso",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-vism-8",
          "number": 9,
          "titlePali": "8. Anussatikammaṭṭhānaniddeso",
          "titleId": "Naskah 8. Anussatikammaṭṭhānaniddeso",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-vism-9",
          "number": 10,
          "titlePali": "9. Brahmavihāraniddeso",
          "titleId": "Naskah 9. Brahmavihāraniddeso",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-vism-10",
          "number": 11,
          "titlePali": "10. Āruppaniddeso",
          "titleId": "Naskah 10. Āruppaniddeso",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-vism-11",
          "number": 12,
          "titlePali": "11. Samādhiniddeso",
          "titleId": "Naskah 11. Samādhiniddeso",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-vism-12",
          "number": 13,
          "titlePali": "12. Iddhividhaniddeso",
          "titleId": "Naskah 12. Iddhividhaniddeso",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-vism-13",
          "number": 14,
          "titlePali": "13. Abhiññāniddeso",
          "titleId": "Naskah 13. Abhiññāniddeso",
          "verses": "Bagian 14"
        },
        {
          "id": "anya-vism-14",
          "number": 15,
          "titlePali": "14. Khandhaniddeso",
          "titleId": "Naskah 14. Khandhaniddeso",
          "verses": "Bagian 15"
        },
        {
          "id": "anya-vism-15",
          "number": 16,
          "titlePali": "15. Āyatanadhātuniddeso",
          "titleId": "Naskah 15. Āyatanadhātuniddeso",
          "verses": "Bagian 16"
        },
        {
          "id": "anya-vism-16",
          "number": 17,
          "titlePali": "16. Indriyasaccaniddeso",
          "titleId": "Naskah 16. Indriyasaccaniddeso",
          "verses": "Bagian 17"
        },
        {
          "id": "anya-vism-17",
          "number": 18,
          "titlePali": "17. Paññābhūminiddeso",
          "titleId": "Naskah 17. Paññābhūminiddeso",
          "verses": "Bagian 18"
        },
        {
          "id": "anya-vism-18",
          "number": 19,
          "titlePali": "18. Diṭṭhivisuddhiniddeso",
          "titleId": "Naskah 18. Diṭṭhivisuddhiniddeso",
          "verses": "Bagian 19"
        },
        {
          "id": "anya-vism-19",
          "number": 20,
          "titlePali": "19. Kaṅkhāvitaraṇavisuddhiniddeso",
          "titleId": "Naskah 19. Kaṅkhāvitaraṇavisuddhiniddeso",
          "verses": "Bagian 20"
        },
        {
          "id": "anya-vism-20",
          "number": 21,
          "titlePali": "20. Maggāmaggañāṇadassanavisuddhiniddeso",
          "titleId": "Naskah 20. Maggāmaggañāṇadassanavisuddhiniddeso",
          "verses": "Bagian 21"
        },
        {
          "id": "anya-vism-21",
          "number": 22,
          "titlePali": "21. Paṭipadāñāṇadassanavisuddhiniddeso",
          "titleId": "Naskah 21. Paṭipadāñāṇadassanavisuddhiniddeso",
          "verses": "Bagian 22"
        },
        {
          "id": "anya-vism-22",
          "number": 23,
          "titlePali": "22. Ñāṇadassanavisuddhiniddeso",
          "titleId": "Naskah 22. Ñāṇadassanavisuddhiniddeso",
          "verses": "Bagian 23"
        },
        {
          "id": "anya-vism-23",
          "number": 24,
          "titlePali": "23. Paññābhāvanānisaṃsaniddeso",
          "titleId": "Naskah 23. Paññābhāvanānisaṃsaniddeso",
          "verses": "Bagian 24"
        }
      ]
    },
    {
      "id": "anya-vismt",
      "uid": "anya-vismt-0",
      "nikaya": "Visuddhimagga",
      "titlePali": "Visuddhimagga-mahāṭīkā",
      "titleId": "Komentar Penjelas Visuddhimagga-mahāṭīkā",
      "desc": "Penjelasan analitis istilah mendalam Visuddhimagga oleh Ācariya Dhammapāla.",
      "vaggasCount": 25,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "25 Bagian",
      "coverTag": "Tafsir Filosofis",
      "sections": [
        {
          "id": "anya-vismt-0",
          "number": 1,
          "titlePali": "Ganthārambhakathā",
          "titleId": "Naskah Ganthārambhakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-vismt-0a",
          "number": 2,
          "titlePali": "Nidānādikathāvaṇṇanā",
          "titleId": "Naskah Nidānādikathāvaṇṇanā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-vismt-1",
          "number": 3,
          "titlePali": "1. Sīlaniddesavaṇṇanā",
          "titleId": "Naskah 1. Sīlaniddesavaṇṇanā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-vismt-2",
          "number": 4,
          "titlePali": "2. Dhutaṅganiddesavaṇṇanā",
          "titleId": "Naskah 2. Dhutaṅganiddesavaṇṇanā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-vismt-3",
          "number": 5,
          "titlePali": "3. Kammaṭṭhānaggahaṇaniddesavaṇṇanā",
          "titleId": "Naskah 3. Kammaṭṭhānaggahaṇaniddesavaṇṇanā",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-vismt-4",
          "number": 6,
          "titlePali": "4. Pathavīkasiṇaniddesavaṇṇanā",
          "titleId": "Naskah 4. Pathavīkasiṇaniddesavaṇṇanā",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-vismt-5",
          "number": 7,
          "titlePali": "5. Sesakasiṇaniddesavaṇṇanā",
          "titleId": "Naskah 5. Sesakasiṇaniddesavaṇṇanā",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-vismt-6",
          "number": 8,
          "titlePali": "6. Asubhakammaṭṭhānaniddesavaṇṇanā",
          "titleId": "Naskah 6. Asubhakammaṭṭhānaniddesavaṇṇanā",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-vismt-7",
          "number": 9,
          "titlePali": "7. Chaanussatiniddesavaṇṇanā",
          "titleId": "Naskah 7. Chaanussatiniddesavaṇṇanā",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-vismt-8",
          "number": 10,
          "titlePali": "8. Anussatikammaṭṭhānaniddesavaṇṇanā",
          "titleId": "Naskah 8. Anussatikammaṭṭhānaniddesavaṇṇanā",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-vismt-9",
          "number": 11,
          "titlePali": "9. Brahmavihāraniddesavaṇṇanā",
          "titleId": "Naskah 9. Brahmavihāraniddesavaṇṇanā",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-vismt-10",
          "number": 12,
          "titlePali": "10. Āruppaniddesavaṇṇanā",
          "titleId": "Naskah 10. Āruppaniddesavaṇṇanā",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-vismt-11",
          "number": 13,
          "titlePali": "11. Samādhiniddesavaṇṇanā",
          "titleId": "Naskah 11. Samādhiniddesavaṇṇanā",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-vismt-12",
          "number": 14,
          "titlePali": "12. Iddhividhaniddesavaṇṇanā",
          "titleId": "Naskah 12. Iddhividhaniddesavaṇṇanā",
          "verses": "Bagian 14"
        },
        {
          "id": "anya-vismt-13",
          "number": 15,
          "titlePali": "13. Abhiññāniddesavaṇṇanā",
          "titleId": "Naskah 13. Abhiññāniddesavaṇṇanā",
          "verses": "Bagian 15"
        },
        {
          "id": "anya-vismt-14",
          "number": 16,
          "titlePali": "14. Khandhaniddesavaṇṇanā",
          "titleId": "Naskah 14. Khandhaniddesavaṇṇanā",
          "verses": "Bagian 16"
        },
        {
          "id": "anya-vismt-15",
          "number": 17,
          "titlePali": "15. Āyatanadhātuniddesavaṇṇanā",
          "titleId": "Naskah 15. Āyatanadhātuniddesavaṇṇanā",
          "verses": "Bagian 17"
        },
        {
          "id": "anya-vismt-16",
          "number": 18,
          "titlePali": "16. Indriyasaccaniddesavaṇṇanā",
          "titleId": "Naskah 16. Indriyasaccaniddesavaṇṇanā",
          "verses": "Bagian 18"
        },
        {
          "id": "anya-vismt-17",
          "number": 19,
          "titlePali": "17. Paññābhūminiddesavaṇṇanā",
          "titleId": "Naskah 17. Paññābhūminiddesavaṇṇanā",
          "verses": "Bagian 19"
        },
        {
          "id": "anya-vismt-18",
          "number": 20,
          "titlePali": "18. Diṭṭhivisuddhiniddesavaṇṇanā",
          "titleId": "Naskah 18. Diṭṭhivisuddhiniddesavaṇṇanā",
          "verses": "Bagian 20"
        },
        {
          "id": "anya-vismt-19",
          "number": 21,
          "titlePali": "19. Kaṅkhāvitaraṇavisuddhiniddesavaṇṇanā",
          "titleId": "Naskah 19. Kaṅkhāvitaraṇavisuddhiniddesavaṇṇanā",
          "verses": "Bagian 21"
        },
        {
          "id": "anya-vismt-20",
          "number": 22,
          "titlePali": "20. Maggāmaggañāṇadassanavisuddhiniddesavaṇṇanā",
          "titleId": "Naskah 20. Maggāmaggañāṇadassanavisuddhiniddesavaṇṇanā",
          "verses": "Bagian 22"
        },
        {
          "id": "anya-vismt-21",
          "number": 23,
          "titlePali": "21. Paṭipadāñāṇadassanavisuddhiniddesavaṇṇanā",
          "titleId": "Naskah 21. Paṭipadāñāṇadassanavisuddhiniddesavaṇṇanā",
          "verses": "Bagian 23"
        },
        {
          "id": "anya-vismt-22",
          "number": 24,
          "titlePali": "22. Ñāṇadassanavisuddhiniddesavaṇṇanā",
          "titleId": "Naskah 22. Ñāṇadassanavisuddhiniddesavaṇṇanā",
          "verses": "Bagian 24"
        },
        {
          "id": "anya-vismt-23",
          "number": 25,
          "titlePali": "23. Paññābhāvanānisaṃsaniddesavaṇṇanā",
          "titleId": "Naskah 23. Paññābhāvanānisaṃsaniddesavaṇṇanā",
          "verses": "Bagian 25"
        }
      ]
    },
    {
      "id": "anya-vismn",
      "uid": "anya-vismn-1",
      "nikaya": "Visuddhimagga",
      "titlePali": "Visuddhimagga nidānakathā",
      "titleId": "Kisah Pembuka Visuddhimagga Nidānakathā",
      "desc": "Sejarah dan latar belakang penyusunan kitab Jalan Pemurnian.",
      "vaggasCount": 37,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "37 Bagian",
      "coverTag": "Latar Sejarah",
      "sections": [
        {
          "id": "anya-vismn-1",
          "number": 1,
          "titlePali": "Mahāvaṃsa-buddhaghosakathā",
          "titleId": "Naskah Mahāvaṃsa-buddhaghosakathā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-vismn-2",
          "number": 2,
          "titlePali": "Jātidesavicāraṇā",
          "titleId": "Naskah Jātidesavicāraṇā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-vismn-3",
          "number": 3,
          "titlePali": "Brāhmaṇakulavicāraṇā",
          "titleId": "Naskah Brāhmaṇakulavicāraṇā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-vismn-4",
          "number": 4,
          "titlePali": "Patañjalivādavicāraṇā",
          "titleId": "Naskah Patañjalivādavicāraṇā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-vismn-5",
          "number": 5,
          "titlePali": "Kabbasatthavicāraṇā",
          "titleId": "Naskah Kabbasatthavicāraṇā",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-vismn-6",
          "number": 6,
          "titlePali": "Bāhusaccaguṇamakkhanaṃ",
          "titleId": "Naskah Bāhusaccaguṇamakkhanaṃ",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-vismn-7",
          "number": 7,
          "titlePali": "Mahāyānikanayavicāraṇā",
          "titleId": "Naskah Mahāyānikanayavicāraṇā",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-vismn-8",
          "number": 8,
          "titlePali": "Sāsanappavattikkamo",
          "titleId": "Naskah Sāsanappavattikkamo",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-vismn-9",
          "number": 9,
          "titlePali": "Abhayagirinikāyuppatti",
          "titleId": "Naskah Abhayagirinikāyuppatti",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-vismn-10",
          "number": 10,
          "titlePali": "Dhammarucinikāyuppatti",
          "titleId": "Naskah Dhammarucinikāyuppatti",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-vismn-11",
          "number": 11,
          "titlePali": "Piṭakattayassa potthakāropanaṃ",
          "titleId": "Naskah Piṭakattayassa potthakāropanaṃ",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-vismn-12",
          "number": 12,
          "titlePali": "Adhammavāduppatti",
          "titleId": "Naskah Adhammavāduppatti",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-vismn-13",
          "number": 13,
          "titlePali": "Vetullavādassa paṭhamaniggaho",
          "titleId": "Naskah Vetullavādassa paṭhamaniggaho",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-vismn-14",
          "number": 14,
          "titlePali": "Sāgaliyanikāyuppatti",
          "titleId": "Naskah Sāgaliyanikāyuppatti",
          "verses": "Bagian 14"
        },
        {
          "id": "anya-vismn-15",
          "number": 15,
          "titlePali": "Vetullavādassa dutiyaniggaho",
          "titleId": "Naskah Vetullavādassa dutiyaniggaho",
          "verses": "Bagian 15"
        },
        {
          "id": "anya-vismn-16",
          "number": 16,
          "titlePali": "Vetullavādo",
          "titleId": "Naskah Vetullavādo",
          "verses": "Bagian 16"
        },
        {
          "id": "anya-vismn-17",
          "number": 17,
          "titlePali": "Mahāvihāranāsanaṃ",
          "titleId": "Naskah Mahāvihāranāsanaṃ",
          "verses": "Bagian 17"
        },
        {
          "id": "anya-vismn-18",
          "number": 18,
          "titlePali": "Jetavanavāsinikāyuppatti",
          "titleId": "Naskah Jetavanavāsinikāyuppatti",
          "verses": "Bagian 18"
        },
        {
          "id": "anya-vismn-19",
          "number": 19,
          "titlePali": "Phāhiyamaddhānakkamakathā",
          "titleId": "Naskah Phāhiyamaddhānakkamakathā",
          "verses": "Bagian 19"
        },
        {
          "id": "anya-vismn-20",
          "number": 20,
          "titlePali": "Marammaraṭṭhikabhāvakathā",
          "titleId": "Naskah Marammaraṭṭhikabhāvakathā",
          "verses": "Bagian 20"
        },
        {
          "id": "anya-vismn-21",
          "number": 21,
          "titlePali": "Dakkhiṇaindiyaraṭṭhikabhāvayutti",
          "titleId": "Naskah Dakkhiṇaindiyaraṭṭhikabhāvayutti",
          "verses": "Bagian 21"
        },
        {
          "id": "anya-vismn-22",
          "number": 22,
          "titlePali": "Ācariyabuddhaghosattherassa aṭṭhuppatti",
          "titleId": "Naskah Ācariyabuddhaghosattherassa aṭṭhuppatti",
          "verses": "Bagian 22"
        },
        {
          "id": "anya-vismn-23",
          "number": 23,
          "titlePali": "Āyācanakāraṇaṃ",
          "titleId": "Naskah Āyācanakāraṇaṃ",
          "verses": "Bagian 23"
        },
        {
          "id": "anya-vismn-24",
          "number": 24,
          "titlePali": "Visuddhimaggassa karaṇaṃ",
          "titleId": "Naskah Visuddhimaggassa karaṇaṃ",
          "verses": "Bagian 24"
        },
        {
          "id": "anya-vismn-25",
          "number": 25,
          "titlePali": "Tannissayo",
          "titleId": "Naskah Tannissayo",
          "verses": "Bagian 25"
        },
        {
          "id": "anya-vismn-26",
          "number": 26,
          "titlePali": "Takkaraṇappakāro",
          "titleId": "Naskah Takkaraṇappakāro",
          "verses": "Bagian 26"
        },
        {
          "id": "anya-vismn-27",
          "number": 27,
          "titlePali": "Vimuttimaggapakaraṇaṃ",
          "titleId": "Naskah Vimuttimaggapakaraṇaṃ",
          "verses": "Bagian 27"
        },
        {
          "id": "anya-vismn-28",
          "number": 28,
          "titlePali": "Nissayaṭṭhakathāvibhāvanā",
          "titleId": "Naskah Nissayaṭṭhakathāvibhāvanā",
          "verses": "Bagian 28"
        },
        {
          "id": "anya-vismn-29",
          "number": 29,
          "titlePali": "Porāṇavacanadassanaṃ",
          "titleId": "Naskah Porāṇavacanadassanaṃ",
          "verses": "Bagian 29"
        },
        {
          "id": "anya-vismn-30",
          "number": 30,
          "titlePali": "Vinayaṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Vinayaṭṭhakathākaraṇaṃ",
          "verses": "Bagian 30"
        },
        {
          "id": "anya-vismn-31",
          "number": 31,
          "titlePali": "Āgamaṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Āgamaṭṭhakathākaraṇaṃ",
          "verses": "Bagian 31"
        },
        {
          "id": "anya-vismn-32",
          "number": 32,
          "titlePali": "Abhidhammaṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Abhidhammaṭṭhakathākaraṇaṃ",
          "verses": "Bagian 32"
        },
        {
          "id": "anya-vismn-33",
          "number": 33,
          "titlePali": "Kaṅkhāvitaraṇīaṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Kaṅkhāvitaraṇīaṭṭhakathākaraṇaṃ",
          "verses": "Bagian 33"
        },
        {
          "id": "anya-vismn-34",
          "number": 34,
          "titlePali": "Dhammapadaṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Dhammapadaṭṭhakathākaraṇaṃ",
          "verses": "Bagian 34"
        },
        {
          "id": "anya-vismn-35",
          "number": 35,
          "titlePali": "Paramatthajotikāṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Paramatthajotikāṭṭhakathākaraṇaṃ",
          "verses": "Bagian 35"
        },
        {
          "id": "anya-vismn-36",
          "number": 36,
          "titlePali": "Jātakaṭṭhakathākaraṇaṃ",
          "titleId": "Naskah Jātakaṭṭhakathākaraṇaṃ",
          "verses": "Bagian 36"
        },
        {
          "id": "anya-vismn-37",
          "number": 37,
          "titlePali": "Sakalalokapatthārakāraṇaṃ",
          "titleId": "Naskah Sakalalokapatthārakāraṇaṃ",
          "verses": "Bagian 37"
        }
      ]
    },
    {
      "id": "anya-puvi-dn",
      "uid": "anya-puvi-dn-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Dīghanikāya (pu-vi)",
      "titleId": "Naskah Dīghanikāya (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Dīghanikāya (pu-vi).",
      "vaggasCount": 3,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "3 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-dn-1",
          "number": 1,
          "titlePali": "Sīlakkhandhavaggasutta",
          "titleId": "Naskah Sīlakkhandhavaggasutta",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-puvi-dn-2",
          "number": 2,
          "titlePali": "Brahmajālasutta",
          "titleId": "Naskah Brahmajālasutta",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-puvi-dn-3",
          "number": 3,
          "titlePali": "Sāmaññaphalasutta",
          "titleId": "Naskah Sāmaññaphalasutta",
          "verses": "Bagian 3"
        }
      ]
    },
    {
      "id": "anya-puvi-mn",
      "uid": "anya-puvi-mn-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Majjhimanikāya (pu-vi)",
      "titleId": "Naskah Majjhimanikāya (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Majjhimanikāya (pu-vi).",
      "vaggasCount": 2,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "2 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-mn-1",
          "number": 1,
          "titlePali": "Mūlapaṇṇāsapāḷi",
          "titleId": "Naskah Mūlapaṇṇāsapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-puvi-mn-2",
          "number": 2,
          "titlePali": "Majjhimapaṇṇāsapāḷi",
          "titleId": "Naskah Majjhimapaṇṇāsapāḷi",
          "verses": "Bagian 2"
        }
      ]
    },
    {
      "id": "anya-puvi-sn",
      "uid": "anya-puvi-sn-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Saṃyuttanikāya (pu-vi)",
      "titleId": "Naskah Saṃyuttanikāya (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Saṃyuttanikāya (pu-vi).",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-sn-1",
          "number": 1,
          "titlePali": "Sagāthāvaggapāḷi",
          "titleId": "Naskah Sagāthāvaggapāḷi",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-puvi-sn-2",
          "number": 2,
          "titlePali": "Nidānavaggapāḷi",
          "titleId": "Naskah Nidānavaggapāḷi",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-puvi-sn-3",
          "number": 3,
          "titlePali": "Khandhavaggasaṃyuttapāḷi",
          "titleId": "Naskah Khandhavaggasaṃyuttapāḷi",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-puvi-sn-4",
          "number": 4,
          "titlePali": "Saḷāyatanavaggasaṃyuttapāḷi",
          "titleId": "Naskah Saḷāyatanavaggasaṃyuttapāḷi",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-puvi-sn-5",
          "number": 5,
          "titlePali": "Mahāvaggasaṃyuttapāḷi",
          "titleId": "Naskah Mahāvaggasaṃyuttapāḷi",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "anya-puvi-an",
      "uid": "anya-puvi-an-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Aṅguttaranikāya (pu-vi)",
      "titleId": "Naskah Aṅguttaranikāya (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Aṅguttaranikāya (pu-vi).",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-an-1",
          "number": 1,
          "titlePali": "Aṅguttaranikāye",
          "titleId": "Naskah Aṅguttaranikāye",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-puvi-vp",
      "uid": "anya-puvi-vp-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Vinayapiṭaka (pu-vi)",
      "titleId": "Naskah Vinayapiṭaka (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Vinayapiṭaka (pu-vi).",
      "vaggasCount": 11,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "11 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-vp-1",
          "number": 1,
          "titlePali": "Saṃgāyanassa pucchā vissajjanā",
          "titleId": "Naskah Saṃgāyanassa pucchā vissajjanā",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-puvi-vp-2",
          "number": 2,
          "titlePali": "Okāsa dānakathā",
          "titleId": "Naskah Okāsa dānakathā",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-puvi-vp-3",
          "number": 3,
          "titlePali": "Paṭhama pārājika sikkhāpucchā",
          "titleId": "Naskah Paṭhama pārājika sikkhāpucchā",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-puvi-vp-4",
          "number": 4,
          "titlePali": "Okāsa dānakathā",
          "titleId": "Naskah Okāsa dānakathā",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-puvi-vp-5",
          "number": 5,
          "titlePali": "Dutiya pārājika sikkhāpucchā",
          "titleId": "Naskah Dutiya pārājika sikkhāpucchā",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-puvi-vp-6",
          "number": 6,
          "titlePali": "Tatiya pārājika sikkhāpucchā",
          "titleId": "Naskah Tatiya pārājika sikkhāpucchā",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-puvi-vp-7",
          "number": 7,
          "titlePali": "Catuttha pārājika sikkhāpucchā",
          "titleId": "Naskah Catuttha pārājika sikkhāpucchā",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-puvi-vp-8",
          "number": 8,
          "titlePali": "Saṅghādisesa sikkhāpucchā",
          "titleId": "Naskah Saṅghādisesa sikkhāpucchā",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-puvi-vp-9",
          "number": 9,
          "titlePali": "Nissaggipācittiya",
          "titleId": "Naskah Nissaggipācittiya",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-puvi-vp-10",
          "number": 10,
          "titlePali": "Mahāvaggapāḷi",
          "titleId": "Naskah Mahāvaggapāḷi",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-puvi-vp-11",
          "number": 11,
          "titlePali": "Cūḷavaggapāḷi",
          "titleId": "Naskah Cūḷavaggapāḷi",
          "verses": "Bagian 11"
        }
      ]
    },
    {
      "id": "anya-puvi-ap",
      "uid": "anya-puvi-ap-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Abhidhammapiṭaka (pu-vi)",
      "titleId": "Naskah Abhidhammapiṭaka (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Abhidhammapiṭaka (pu-vi).",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-ap-1",
          "number": 1,
          "titlePali": "Abhidhammapiṭaka",
          "titleId": "Naskah Abhidhammapiṭaka",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-puvi-atta",
      "uid": "anya-puvi-atta-1",
      "nikaya": "Saṅgāyana-puccha vissajjanā",
      "titlePali": "Aṭṭhakathā (pu-vi)",
      "titleId": "Naskah Aṭṭhakathā (pu-vi)",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Aṭṭhakathā (pu-vi).",
      "vaggasCount": 1,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "1 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-puvi-atta-1",
          "number": 1,
          "titlePali": "Aṭṭhakathā",
          "titleId": "Naskah Aṭṭhakathā",
          "verses": "Bagian 1"
        }
      ]
    },
    {
      "id": "anya-culaganthavamsa",
      "uid": "anya-culaganthavamsa-1",
      "nikaya": "Vaṃsa-gantha-saṅgaho",
      "titlePali": "Cūḷaganthavaṃsa",
      "titleId": "Naskah Cūḷaganthavaṃsa",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Cūḷaganthavaṃsa.",
      "vaggasCount": 5,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "5 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-culaganthavamsa-1",
          "number": 1,
          "titlePali": "1. Piṭakattayaparicchedo",
          "titleId": "Naskah 1. Piṭakattayaparicchedo",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-culaganthavamsa-2",
          "number": 2,
          "titlePali": "2. Ganthakārakācariya-paricchedo",
          "titleId": "Naskah 2. Ganthakārakācariya-paricchedo",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-culaganthavamsa-3",
          "number": 3,
          "titlePali": "3. Ācariyānaṃ sañjātaṭṭhānaparicchedo",
          "titleId": "Naskah 3. Ācariyānaṃ sañjātaṭṭhānaparicchedo",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-culaganthavamsa-4",
          "number": 4,
          "titlePali": "4. Āyāyakācariya-paricchedo",
          "titleId": "Naskah 4. Āyāyakācariya-paricchedo",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-culaganthavamsa-5",
          "number": 5,
          "titlePali": "5. Pakiṇṇaka-paricchedo",
          "titleId": "Naskah 5. Pakiṇṇaka-paricchedo",
          "verses": "Bagian 5"
        }
      ]
    },
    {
      "id": "anya-mahavamsa",
      "uid": "anya-mahavamsa-1",
      "nikaya": "Vaṃsa-gantha-saṅgaho",
      "titlePali": "Mahāvaṃsa",
      "titleId": "Naskah Mahāvaṃsa",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Mahāvaṃsa.",
      "vaggasCount": 63,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "63 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-mahavamsa-1",
          "number": 1,
          "titlePali": "Pathamapariccheda",
          "titleId": "Naskah Pathamapariccheda",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-mahavamsa-2",
          "number": 2,
          "titlePali": "Dutiyapariccheda",
          "titleId": "Naskah Dutiyapariccheda",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-mahavamsa-3",
          "number": 3,
          "titlePali": "Tatiya pariccheda",
          "titleId": "Naskah Tatiya pariccheda",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-mahavamsa-4",
          "number": 4,
          "titlePali": "Catuttha pariccheda",
          "titleId": "Naskah Catuttha pariccheda",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-mahavamsa-5",
          "number": 5,
          "titlePali": "Pañcama pariccheda",
          "titleId": "Naskah Pañcama pariccheda",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-mahavamsa-6",
          "number": 6,
          "titlePali": "Chaṭṭhapariccheda",
          "titleId": "Naskah Chaṭṭhapariccheda",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-mahavamsa-7",
          "number": 7,
          "titlePali": "Sattama pariccheda",
          "titleId": "Naskah Sattama pariccheda",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-mahavamsa-8",
          "number": 8,
          "titlePali": "Aṭṭhama pariccheda",
          "titleId": "Naskah Aṭṭhama pariccheda",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-mahavamsa-9",
          "number": 9,
          "titlePali": "Navama pariccheda",
          "titleId": "Naskah Navama pariccheda",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-mahavamsa-10",
          "number": 10,
          "titlePali": "Dasama pariccheda",
          "titleId": "Naskah Dasama pariccheda",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-mahavamsa-11",
          "number": 11,
          "titlePali": "Ekādasama pariccheda",
          "titleId": "Naskah Ekādasama pariccheda",
          "verses": "Bagian 11"
        },
        {
          "id": "anya-mahavamsa-12",
          "number": 12,
          "titlePali": "Dvādasama pariccheda",
          "titleId": "Naskah Dvādasama pariccheda",
          "verses": "Bagian 12"
        },
        {
          "id": "anya-mahavamsa-13",
          "number": 13,
          "titlePali": "Terasama pariccheda",
          "titleId": "Naskah Terasama pariccheda",
          "verses": "Bagian 13"
        },
        {
          "id": "anya-mahavamsa-14",
          "number": 14,
          "titlePali": "Cuddasama pariccheda",
          "titleId": "Naskah Cuddasama pariccheda",
          "verses": "Bagian 14"
        },
        {
          "id": "anya-mahavamsa-15",
          "number": 15,
          "titlePali": "Pañcadasama pariccheda",
          "titleId": "Naskah Pañcadasama pariccheda",
          "verses": "Bagian 15"
        },
        {
          "id": "anya-mahavamsa-16",
          "number": 16,
          "titlePali": "Soḷasama pariccheda",
          "titleId": "Naskah Soḷasama pariccheda",
          "verses": "Bagian 16"
        },
        {
          "id": "anya-mahavamsa-17",
          "number": 17,
          "titlePali": "Sattarasama pariccheda",
          "titleId": "Naskah Sattarasama pariccheda",
          "verses": "Bagian 17"
        },
        {
          "id": "anya-mahavamsa-18",
          "number": 18,
          "titlePali": "Aṭṭhārasama pariccheda",
          "titleId": "Naskah Aṭṭhārasama pariccheda",
          "verses": "Bagian 18"
        },
        {
          "id": "anya-mahavamsa-19",
          "number": 19,
          "titlePali": "Ekūnavīsatima pariccheda",
          "titleId": "Naskah Ekūnavīsatima pariccheda",
          "verses": "Bagian 19"
        },
        {
          "id": "anya-mahavamsa-20",
          "number": 20,
          "titlePali": "Vīsatima pariccheda",
          "titleId": "Naskah Vīsatima pariccheda",
          "verses": "Bagian 20"
        },
        {
          "id": "anya-mahavamsa-21",
          "number": 21,
          "titlePali": "Ekavīsatima pariccheda",
          "titleId": "Naskah Ekavīsatima pariccheda",
          "verses": "Bagian 21"
        },
        {
          "id": "anya-mahavamsa-22",
          "number": 22,
          "titlePali": "Bāvīsatima pariccheda",
          "titleId": "Naskah Bāvīsatima pariccheda",
          "verses": "Bagian 22"
        },
        {
          "id": "anya-mahavamsa-23",
          "number": 23,
          "titlePali": "Tevīsatima pariccheda",
          "titleId": "Naskah Tevīsatima pariccheda",
          "verses": "Bagian 23"
        },
        {
          "id": "anya-mahavamsa-24",
          "number": 24,
          "titlePali": "Catuvīsatima pariccheda",
          "titleId": "Naskah Catuvīsatima pariccheda",
          "verses": "Bagian 24"
        },
        {
          "id": "anya-mahavamsa-25",
          "number": 25,
          "titlePali": "Pañcavīsatima pariccheda",
          "titleId": "Naskah Pañcavīsatima pariccheda",
          "verses": "Bagian 25"
        },
        {
          "id": "anya-mahavamsa-26",
          "number": 26,
          "titlePali": "Chabbīsatima pariccheda",
          "titleId": "Naskah Chabbīsatima pariccheda",
          "verses": "Bagian 26"
        },
        {
          "id": "anya-mahavamsa-27",
          "number": 27,
          "titlePali": "Sattavīsatima pariccheda",
          "titleId": "Naskah Sattavīsatima pariccheda",
          "verses": "Bagian 27"
        },
        {
          "id": "anya-mahavamsa-28",
          "number": 28,
          "titlePali": "Aṭṭhavīsatima pariccheda",
          "titleId": "Naskah Aṭṭhavīsatima pariccheda",
          "verses": "Bagian 28"
        },
        {
          "id": "anya-mahavamsa-29",
          "number": 29,
          "titlePali": "Ekūnatiṃsatima pariccheda",
          "titleId": "Naskah Ekūnatiṃsatima pariccheda",
          "verses": "Bagian 29"
        },
        {
          "id": "anya-mahavamsa-30",
          "number": 30,
          "titlePali": "Tiṃsatima pariccheda",
          "titleId": "Naskah Tiṃsatima pariccheda",
          "verses": "Bagian 30"
        },
        {
          "id": "anya-mahavamsa-31",
          "number": 31,
          "titlePali": "Ekatiṃsatima pariccheda",
          "titleId": "Naskah Ekatiṃsatima pariccheda",
          "verses": "Bagian 31"
        },
        {
          "id": "anya-mahavamsa-32",
          "number": 32,
          "titlePali": "Dvattiṃsatima pariccheda",
          "titleId": "Naskah Dvattiṃsatima pariccheda",
          "verses": "Bagian 32"
        },
        {
          "id": "anya-mahavamsa-33",
          "number": 33,
          "titlePali": "Tettiṃsatima pariccheda",
          "titleId": "Naskah Tettiṃsatima pariccheda",
          "verses": "Bagian 33"
        },
        {
          "id": "anya-mahavamsa-34",
          "number": 34,
          "titlePali": "Catuttiṃsatima pariccheda",
          "titleId": "Naskah Catuttiṃsatima pariccheda",
          "verses": "Bagian 34"
        },
        {
          "id": "anya-mahavamsa-35",
          "number": 35,
          "titlePali": "Pañcatiṃsatimapariccheda",
          "titleId": "Naskah Pañcatiṃsatimapariccheda",
          "verses": "Bagian 35"
        },
        {
          "id": "anya-mahavamsa-36",
          "number": 36,
          "titlePali": "Chattiṃsatima pariccheda",
          "titleId": "Naskah Chattiṃsatima pariccheda",
          "verses": "Bagian 36"
        },
        {
          "id": "anya-mahavamsa-37",
          "number": 37,
          "titlePali": "Sattatiṃsatima pariccheda",
          "titleId": "Naskah Sattatiṃsatima pariccheda",
          "verses": "Bagian 37"
        },
        {
          "id": "anya-mahavamsa-38",
          "number": 38,
          "titlePali": "Aṭṭhatiṃsatima pariccheda",
          "titleId": "Naskah Aṭṭhatiṃsatima pariccheda",
          "verses": "Bagian 38"
        },
        {
          "id": "anya-mahavamsa-39",
          "number": 39,
          "titlePali": "Ekūnacattālīsatima pariccheda",
          "titleId": "Naskah Ekūnacattālīsatima pariccheda",
          "verses": "Bagian 39"
        },
        {
          "id": "anya-mahavamsa-40",
          "number": 40,
          "titlePali": "Cattālīsatima pariccheda",
          "titleId": "Naskah Cattālīsatima pariccheda",
          "verses": "Bagian 40"
        },
        {
          "id": "anya-mahavamsa-41",
          "number": 41,
          "titlePali": "Ekacattālīsatima pariccheda",
          "titleId": "Naskah Ekacattālīsatima pariccheda",
          "verses": "Bagian 41"
        },
        {
          "id": "anya-mahavamsa-42",
          "number": 42,
          "titlePali": "Dvicattālīsatima pariccheda",
          "titleId": "Naskah Dvicattālīsatima pariccheda",
          "verses": "Bagian 42"
        },
        {
          "id": "anya-mahavamsa-43",
          "number": 43,
          "titlePali": "Tecattālīsatima pariccheda",
          "titleId": "Naskah Tecattālīsatima pariccheda",
          "verses": "Bagian 43"
        },
        {
          "id": "anya-mahavamsa-44",
          "number": 44,
          "titlePali": "Catucattālīsatima pariccheda",
          "titleId": "Naskah Catucattālīsatima pariccheda",
          "verses": "Bagian 44"
        },
        {
          "id": "anya-mahavamsa-45",
          "number": 45,
          "titlePali": "Pañcacattālīsatima pariccheda",
          "titleId": "Naskah Pañcacattālīsatima pariccheda",
          "verses": "Bagian 45"
        },
        {
          "id": "anya-mahavamsa-46",
          "number": 46,
          "titlePali": "Chacattālīsatima pariccheda",
          "titleId": "Naskah Chacattālīsatima pariccheda",
          "verses": "Bagian 46"
        },
        {
          "id": "anya-mahavamsa-47",
          "number": 47,
          "titlePali": "Sattacattālīsatima pariccheda",
          "titleId": "Naskah Sattacattālīsatima pariccheda",
          "verses": "Bagian 47"
        },
        {
          "id": "anya-mahavamsa-48",
          "number": 48,
          "titlePali": "Aṭṭhacattālīsatima pariccheda",
          "titleId": "Naskah Aṭṭhacattālīsatima pariccheda",
          "verses": "Bagian 48"
        },
        {
          "id": "anya-mahavamsa-49",
          "number": 49,
          "titlePali": "Ekūnapaññāsatima pariccheda",
          "titleId": "Naskah Ekūnapaññāsatima pariccheda",
          "verses": "Bagian 49"
        },
        {
          "id": "anya-mahavamsa-50",
          "number": 50,
          "titlePali": "Paññāsatima pariccheda",
          "titleId": "Naskah Paññāsatima pariccheda",
          "verses": "Bagian 50"
        },
        {
          "id": "anya-mahavamsa-51",
          "number": 51,
          "titlePali": "Ekapaññāsatima pariccheda",
          "titleId": "Naskah Ekapaññāsatima pariccheda",
          "verses": "Bagian 51"
        },
        {
          "id": "anya-mahavamsa-52",
          "number": 52,
          "titlePali": "Dvipaññāsatima pariccheda",
          "titleId": "Naskah Dvipaññāsatima pariccheda",
          "verses": "Bagian 52"
        },
        {
          "id": "anya-mahavamsa-53",
          "number": 53,
          "titlePali": "Tivaññāsatima paccheda",
          "titleId": "Naskah Tivaññāsatima paccheda",
          "verses": "Bagian 53"
        },
        {
          "id": "anya-mahavamsa-54",
          "number": 54,
          "titlePali": "Catupaññāsatima pariccheda",
          "titleId": "Naskah Catupaññāsatima pariccheda",
          "verses": "Bagian 54"
        },
        {
          "id": "anya-mahavamsa-55",
          "number": 55,
          "titlePali": "Pañcapaññāsatima pariccheda",
          "titleId": "Naskah Pañcapaññāsatima pariccheda",
          "verses": "Bagian 55"
        },
        {
          "id": "anya-mahavamsa-56",
          "number": 56,
          "titlePali": "Chapaññāsatima pariccheda",
          "titleId": "Naskah Chapaññāsatima pariccheda",
          "verses": "Bagian 56"
        },
        {
          "id": "anya-mahavamsa-57",
          "number": 57,
          "titlePali": "Sattapaññāsatima pariccheda",
          "titleId": "Naskah Sattapaññāsatima pariccheda",
          "verses": "Bagian 57"
        },
        {
          "id": "anya-mahavamsa-58",
          "number": 58,
          "titlePali": "Aṭṭhapaññāsatima pariccheda",
          "titleId": "Naskah Aṭṭhapaññāsatima pariccheda",
          "verses": "Bagian 58"
        },
        {
          "id": "anya-mahavamsa-59",
          "number": 59,
          "titlePali": "Ekūnasaṭṭhima pariccheda",
          "titleId": "Naskah Ekūnasaṭṭhima pariccheda",
          "verses": "Bagian 59"
        },
        {
          "id": "anya-mahavamsa-60",
          "number": 60,
          "titlePali": "Saṭṭhima pariccheda",
          "titleId": "Naskah Saṭṭhima pariccheda",
          "verses": "Bagian 60"
        },
        {
          "id": "anya-mahavamsa-61",
          "number": 61,
          "titlePali": "Ekasaṭṭhima pariccheda",
          "titleId": "Naskah Ekasaṭṭhima pariccheda",
          "verses": "Bagian 61"
        },
        {
          "id": "anya-mahavamsa-62",
          "number": 62,
          "titlePali": "Dvisaṭṭhimapariccheda",
          "titleId": "Naskah Dvisaṭṭhimapariccheda",
          "verses": "Bagian 62"
        },
        {
          "id": "anya-mahavamsa-63",
          "number": 63,
          "titlePali": "Tisaṭṭhima pariccheda",
          "titleId": "Naskah Tisaṭṭhima pariccheda",
          "verses": "Bagian 63"
        }
      ]
    },
    {
      "id": "anya-sasanavamsa",
      "uid": "anya-sasanavamsa-0",
      "nikaya": "Vaṃsa-gantha-saṅgaho",
      "titlePali": "Sāsanavaṃsa",
      "titleId": "Naskah Sāsanavaṃsa",
      "desc": "Teks resmi kanonika Chaṭṭha Saṅgāyana Pāḷi untuk naskah Sāsanavaṃsa.",
      "vaggasCount": 11,
      "isAvailableLocally": false,
      "hasFullIndo": true,
      "badge": "11 Bagian",
      "coverTag": "Teks Kanonika",
      "sections": [
        {
          "id": "anya-sasanavamsa-0",
          "number": 1,
          "titlePali": "Tatrāyaṃmātikā –",
          "titleId": "Naskah Tatrāyaṃmātikā –",
          "verses": "Bagian 1"
        },
        {
          "id": "anya-sasanavamsa-1",
          "number": 2,
          "titlePali": "1. Navaṭṭhānāgatasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 1. Navaṭṭhānāgatasāsanavaṃsakathāmaggo",
          "verses": "Bagian 2"
        },
        {
          "id": "anya-sasanavamsa-2",
          "number": 3,
          "titlePali": "2. Sīhaḷadīpikasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 2. Sīhaḷadīpikasāsanavaṃsakathāmaggo",
          "verses": "Bagian 3"
        },
        {
          "id": "anya-sasanavamsa-3",
          "number": 4,
          "titlePali": "3. Suvaṇṇabhūmisāsanavaṃsakathāmaggo",
          "titleId": "Naskah 3. Suvaṇṇabhūmisāsanavaṃsakathāmaggo",
          "verses": "Bagian 4"
        },
        {
          "id": "anya-sasanavamsa-4",
          "number": 5,
          "titlePali": "4. Yonakaraṭṭhasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 4. Yonakaraṭṭhasāsanavaṃsakathāmaggo",
          "verses": "Bagian 5"
        },
        {
          "id": "anya-sasanavamsa-5",
          "number": 6,
          "titlePali": "5. Navavāsīraṭṭhasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 5. Navavāsīraṭṭhasāsanavaṃsakathāmaggo",
          "verses": "Bagian 6"
        },
        {
          "id": "anya-sasanavamsa-6",
          "number": 7,
          "titlePali": "6. Aparantaraṭṭhasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 6. Aparantaraṭṭhasāsanavaṃsakathāmaggo",
          "verses": "Bagian 7"
        },
        {
          "id": "anya-sasanavamsa-7",
          "number": 8,
          "titlePali": "7. Kasmiragandhāraraṭṭhasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 7. Kasmiragandhāraraṭṭhasāsanavaṃsakathāmaggo",
          "verses": "Bagian 8"
        },
        {
          "id": "anya-sasanavamsa-8",
          "number": 9,
          "titlePali": "8. Mahiṃsakaraṭṭhassāsanavaṃsakathāmaggo",
          "titleId": "Naskah 8. Mahiṃsakaraṭṭhassāsanavaṃsakathāmaggo",
          "verses": "Bagian 9"
        },
        {
          "id": "anya-sasanavamsa-9",
          "number": 10,
          "titlePali": "9. Mahāraṭṭhasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 9. Mahāraṭṭhasāsanavaṃsakathāmaggo",
          "verses": "Bagian 10"
        },
        {
          "id": "anya-sasanavamsa-10",
          "number": 11,
          "titlePali": "10. Cinaraṭṭhasāsanavaṃsakathāmaggo",
          "titleId": "Naskah 10. Cinaraṭṭhasāsanavaṃsakathāmaggo",
          "verses": "Bagian 11"
        }
      ]
    }
  ]
};

export const POPULAR_RECOMMENDED_TEXTS = [
  {
    "pitakaId": "sp",
    "bookId": "kn-dhp",
    "chapterId": "dhp-v1",
    "title": "Dhammapada: Yamakavagga",
    "subtitle": "Bait 1–20 (Bait Berpasangan: Kekuatan Pikiran & Kebajikan)",
    "tag": "Teks Inti",
    "badge": "Offline Tersedia",
    "color": "amber"
  },
  {
    "pitakaId": "ap",
    "bookId": "ap-dhs",
    "chapterId": "ap-dhs-1",
    "title": "Dhammasaṅgaṇī: Mātikā",
    "subtitle": "22 Triad (Tikamātikā) Fondasi Realitas Batin Abhidhamma",
    "tag": "Matriks Induk",
    "badge": "Kanon Utama",
    "color": "emerald"
  },
  {
    "pitakaId": "anya-visuddhimagga",
    "bookId": "anya-vism",
    "chapterId": "anya-vism-1",
    "title": "Visuddhimagga: Sīlaniddesa",
    "subtitle": "Pondasi Moral dan Disiplin Batin Jalan Pemurnian",
    "tag": "Magnum Opus",
    "badge": "Klasik Agung",
    "color": "purple"
  },
  {
    "pitakaId": "sp",
    "bookId": "kn-paritta",
    "chapterId": "paritta-manggala",
    "title": "Maṅgala Sutta",
    "subtitle": "38 Berkah Hidup Tertinggi dalam Tradisi Kebaktian",
    "tag": "Paritta Utama",
    "badge": "Offline Tersedia",
    "color": "amber"
  },
  {
    "pitakaId": "sp",
    "bookId": "kn-paritta",
    "chapterId": "paritta-metta",
    "title": "Karaṇīya Mettā Sutta",
    "subtitle": "Pancaran Cinta Kasih Universal Tak Berhingga",
    "tag": "Kasih Sayang",
    "badge": "Offline Tersedia",
    "color": "red"
  },
  {
    "pitakaId": "sp",
    "bookId": "kn-paritta",
    "chapterId": "sutta-dhammacakka",
    "title": "Dhammacakkappavattana Sutta",
    "subtitle": "Khotbah Pertama: Pemutaran Roda Dhamma & 4 Kesunyataan Mulia",
    "tag": "Khotbah Pertama",
    "badge": "Offline Tersedia",
    "color": "blue"
  }
];
