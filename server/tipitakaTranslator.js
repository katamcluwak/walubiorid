import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Persistent sentence/phrase translation cache
const TM_CACHE_FILE = path.resolve(__dirname, 'cache', 'tipitaka_tm_cache.json');
let tmCache = {};

try {
  if (fs.existsSync(TM_CACHE_FILE)) {
    tmCache = JSON.parse(fs.readFileSync(TM_CACHE_FILE, 'utf-8'));
  }
} catch (e) {
  tmCache = {};
}

function saveTmCache() {
  try {
    const dir = path.dirname(TM_CACHE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(TM_CACHE_FILE, JSON.stringify(tmCache, null, 2), 'utf-8');
  } catch (e) {
    // ignore
  }
}

// Throttle save
let saveTimeout = null;
function scheduleSaveTmCache() {
  if (saveTimeout) return;
  saveTimeout = setTimeout(() => {
    saveTimeout = null;
    saveTmCache();
  }, 2000);
}

// -------------------------------------------------------------
// 1. KAMUS ISTILAH & JUDUL PĀḶI BAKU THERAVĀDA (ABHIDHAMMA, VISUDDHIMAGGA, DLL.)
// -------------------------------------------------------------
export const PALI_TERMS_DICT = {
  // Abhidhamma 7 Kitab
  'dhammasaṅgaṇī': 'Penggolongan Fenomena Batin dan Materi (Dhammasaṅgaṇī)',
  'dhammasangani': 'Penggolongan Fenomena Batin dan Materi (Dhammasaṅgaṇī)',
  'vibhaṅga': 'Kitab Pembedaan Doktrin Realitas (Vibhaṅga)',
  'vibhanga': 'Kitab Pembedaan Doktrin Realitas (Vibhaṅga)',
  'dhātukathā': 'Wacana Analisis Unsur-Unsur Realitas (Dhātukathā)',
  'dhatukatha': 'Wacana Analisis Unsur-Unsur Realitas (Dhātukathā)',
  'puggalapaññatti': 'Penjelasan Karakter & Tipologi Manusia (Puggalapaññatti)',
  'puggalapannatti': 'Penjelasan Karakter & Tipologi Manusia (Puggalapaññatti)',
  'kathāvatthu': 'Poin-Poin Silang Pendapat Doktrinal (Kathāvatthu)',
  'kathavatthu': 'Poin-Poin Silang Pendapat Doktrinal (Kathāvatthu)',
  'yamaka': 'Kitab Pasangan Pertanyaan Logika Dialektika (Yamaka)',
  'paṭṭhāna': 'Mahāpakaraṇa: 24 Hukum Kausalitas Kondisional Mutlak (Paṭṭhāna)',
  'patthana': 'Mahāpakaraṇa: 24 Hukum Kausalitas Kondisional Mutlak (Paṭṭhāna)',

  // Abhidhamma Bab / Kaṇḍa
  'cittuppādakaṇḍaṃ': 'Bagian Pemunculan Kesadaran (Cittuppāda)',
  'cittuppadakandam': 'Bagian Pemunculan Kesadaran (Cittuppāda)',
  'rūpakaṇḍaṃ': 'Bagian Analisis Materi / Bentuk Jasmani (Rūpa)',
  'rupakandam': 'Bagian Analisis Materi / Bentuk Jasmani (Rūpa)',
  'nikkhepakaṇḍaṃ': 'Bagian Ringkasan Pengelompokan Fenomena (Nikkhepa)',
  'nikkhepakandam': 'Bagian Ringkasan Pengelompokan Fenomena (Nikkhepa)',
  'aṭṭhakathākaṇḍaṃ': 'Bagian Penjelasan Komentar Doktrin Realitas',
  'atthakathakandam': 'Bagian Penjelasan Komentar Doktrin Realitas',
  'kāmāvacarakusalaṃ': 'Keadaan Batin Bajik di Ranah Indriawi (Kāmāvacara Kusala)',
  'kamavacarakusalam': 'Keadaan Batin Bajik di Ranah Indriawi (Kāmāvacara Kusala)',
  'rūpāvacarakusalaṃ': 'Keadaan Batin Bajik di Ranah Materi Halus (Rūpāvacara Kusala)',
  'rupavacarakusalam': 'Keadaan Batin Bajik di Ranah Materi Halus (Rūpāvacara Kusala)',
  'arūpāvacarakusalaṃ': 'Keadaan Batin Bajik di Ranah Non-Materi (Arūpāvacara Kusala)',
  'arupavacarakusalam': 'Keadaan Batin Bajik di Ranah Non-Materi (Arūpāvacara Kusala)',
  'lokuttarakusalaṃ': 'Keadaan Batin Bajik Melampaui Duniawi (Lokuttara Kusala)',
  'lokuttarakusalam': 'Keadaan Batin Bajik Melampaui Duniawi (Lokuttara Kusala)',
  'akusalaṃ': 'Keadaan Batin Tidak Bajik / Tercemar (Akusala)',
  'akusalam': 'Keadaan Batin Tidak Bajik / Tercemar (Akusala)',
  'abyākataṃ': 'Keadaan Tanpa Sifat Moral (Abyākata - Vipāka & Kiriya)',
  'abyakatam': 'Keadaan Tanpa Sifat Moral (Abyākata - Vipāka & Kiriya)',
  'padabhājanī': 'Uraian Analisis Kata Demi Kata (Padabhājanī)',
  'padabhajani': 'Uraian Analisis Kata Demi Kata (Padabhājanī)',
  'mātikā': 'Matriks Klasifikasi Ajaran (Mātikā)',
  'matika': 'Matriks Klasifikasi Ajaran (Mātikā)',
  'tika-mātikā': 'Matriks Tiga Serangkai (Tika Mātikā)',
  'duka-mātikā': 'Matriks Dua Serangkai (Duka Mātikā)',

  // Vibhaṅga 18 Bab
  'khandhavibhaṅgo': 'Pembedaan Lima Gugusan Realitas (Khandhavibhaṅga)',
  'āyatanavibhaṅgo': 'Pembedaan Dua Belas Landasan Indriya (Āyatanavibhaṅga)',
  'dhātuvibhaṅgo': 'Pembedaan Delapan Belas Unsur Realitas (Dhātuvibhaṅga)',
  'saccavibhaṅgo': 'Pembedaan Empat Kebenaran Mulia (Saccavibhaṅga)',
  'indriyavibhaṅgo': 'Pembedaan Dua Puluh Dua Kemampuan Batiniah (Indriyavibhaṅga)',
  'paccayākāravibhaṅgo': 'Pembedaan Rantai Hubungan Kausalitas Sebab-Musabab (Paṭiccasamuppāda)',
  'satipaṭṭhānavibhaṅgo': 'Pembedaan Landasan Perhatian Penuh (Satipaṭṭhānavibhaṅga)',
  'sammappadhānavibhaṅgo': 'Pembedaan Empat Daya Upaya Benar (Sammappadhāna)',
  'iddhipādavibhaṅgo': 'Pembedaan Empat Landasan Kekuatan Batin (Iddhipāda)',
  'bojjhaṅgavibhaṅgo': 'Pembedaan Tujuh Faktor Pencerahan (Bojjhaṅga)',
  'maggaṅgavibhaṅgo': 'Pembedaan Delapan Faktor Jalan Mulia (Maggaṅga)',
  'jhānavibhaṅgo': 'Pembedaan Penyerapan Meditasi Luhur (Jhānavibhaṅga)',
  'appamaññāvibhaṅgo': 'Pembedaan Empat Keadaan Batin Tanpa Batas (Brahmavihāra)',
  'sikkhāpadavibhaṅgo': 'Pembedaan Pedoman Moralitas Kebajikan (Sikkhāpada)',
  'paṭisambhidāvibhaṅgo': 'Pembedaan Empat Pengetahuan Analitis Sempurna (Paṭisambhidā)',
  'ñāṇavibhaṅgo': 'Pembedaan Tingkatan Pengetahuan Kebijaksanaan (Ñāṇa)',
  'khuddakavatthuvibhaṅgo': 'Pembedaan Berbagai Pokok Realitas Minor (Khuddakavatthu)',
  'dhammahadayavibhaṅgo': 'Pembedaan Intisari Doktrin Realitas Hakiki (Dhammahadaya)',

  // Visuddhimagga (Jalan Pemurnian)
  'visuddhimaggo': 'Jalan Pemurnian Menuju Kesucian Sejati (Visuddhimagga)',
  'visuddhimagga': 'Jalan Pemurnian Menuju Kesucian Sejati (Visuddhimagga)',
  'sīlaniddeso': 'Uraian Rinci Kemoralan (Sīlaniddesa)',
  'silaniddeso': 'Uraian Rinci Kemoralan (Sīlaniddesa)',
  'dhutaṅganiddeso': 'Uraian Praktik Pertapaan Keras (Dhutaṅganiddesa)',
  'dhutanganiddeso': 'Uraian Praktik Pertapaan Keras (Dhutaṅganiddesa)',
  'kammaṭṭhānaggahaṇaniddeso': 'Uraian Petunjuk Objek Meditasi (Kammaṭṭhāna)',
  'kammatthanaggahananiddeso': 'Uraian Petunjuk Objek Meditasi (Kammaṭṭhāna)',
  'pathavīkasiṇaniddeso': 'Uraian Meditasi Kasina Tanah (Pathavī Kasiṇa)',
  'pathavikasinaniddeso': 'Uraian Meditasi Kasina Tanah (Pathavī Kasiṇa)',
  'sesakasiṇaniddeso': 'Uraian Sisa Objek Kasina (Sesakasiṇa)',
  'asubhakammaṭṭhānaniddeso': 'Uraian Meditasi Perenungan Ketidakkekalan Tubuh (Asubha)',
  'anussatikammaṭṭhānaniddeso': 'Uraian Meditasi Perenungan Berulang (Anussati)',
  'brahmavihāraniddeso': 'Uraian Empat Kediaman Luhur Brahma (Brahmavihāra)',
  'āruppaniddeso': 'Uraian Meditasi Tanpa Bentuk (Āruppa Jhāna)',
  'samādhiniddeso': 'Uraian Rinci Pemusatan Pikiran Luhur (Samādhi)',
  'khandhaniddeso': 'Uraian Pembedaan Lima Gugusan Realitas (Khandha)',
  'āyatanadhātuniddeso': 'Uraian Landasan Indriya dan Unsur Realitas (Āyatana-Dhātu)',
  'indriyasaccaniddeso': 'Uraian Kemampuan Spiritual dan Kebenaran Mulia',
  'paññābhūminiddeso': 'Uraian Landasan Pijak Kebijaksanaan (Paññābhūmi)',
  'diṭṭhivisuddhiniddeso': 'Uraian Pemurnian Pandangan Benar (Diṭṭhivisuddhi)',
  'kaṅkhāvitaraṇavisuddhiniddeso': 'Uraian Pemurnian Penembusan Keragu-raguan',
  'maggāmaggañāṇadassanavisuddhiniddeso': 'Uraian Pemurnian Pengetahuan Jalan dan Bukan Jalan',
  'paṭipadāñāṇadassanavisuddhiniddeso': 'Uraian Pemurnian Pengetahuan Praktik Penembusan',
  'ñāṇadassanavisuddhiniddeso': 'Uraian Pemurnian Pengetahuan Pencerahan Mutlak (Nibbāna)',
  'paññābhāvanāānisaṃsaniddeso': 'Uraian Manfaat Pengembangan Kebijaksanaan Luhur',
  'sīlasarūpādikathā': 'Uraian Hakikat Sejati dan Makna Kemoralan (Sīla)',
  'silasarupadikatha': 'Uraian Hakikat Sejati dan Makna Kemoralan (Sīla)',

  // Kalimat Formula Kerap Muncul
  'lokanītiṃ pavakkhāmi': 'Aku akan membabarkan ajaran pedoman kebajikan duniawi (Lokanīti)',
  'lokanitim pavakkhami': 'Aku akan membabarkan ajaran pedoman kebajikan duniawi (Lokanīti)',
  'paṇḍitakaṇḍo': 'Bagian Orang Bijaksana (Paṇḍita Kaṇḍa)',
  'panditakando': 'Bagian Orang Bijaksana (Paṇḍita Kaṇḍa)',
  'sujanakaṇḍo': 'Bagian Orang Berbudi Luhur (Sujana Kaṇḍa)',
  'bālaniddeso': 'Uraian Orang Dungu / Bodoh (Bālaniddesa)',
  'katame dhammā kusalā': 'Apa sajakah fenomena-fenomena yang bajik (kusala dhamma)?',
  'katame dhamma kusala': 'Apa sajakah fenomena-fenomena yang bajik (kusala dhamma)?',
  'katame dhammā akusalā': 'Apa sajakah fenomena-fenomena yang tidak bajik (akusala dhamma)?',
  'katame dhammā abyākatā': 'Apa sajakah fenomena-fenomena yang tanpa sifat moral (abyākata dhamma)?',
  'evaṃ me sutaṃ': 'Demikianlah telah kudengar (Evaṃ me sutaṃ)',
  'evam me sutam': 'Demikianlah telah kudengar (Evaṃ me sutaṃ)',
  'ekaṃ samayaṃ bhagavā': 'Pada suatu waktu, Sang Bhagavā sedang berdiam...',
  'tena samayena buddho bhagavā': 'Pada saat itu, Sang Buddha, Sang Bhagavā...',
  'namo tassa bhagavato arahato sammāsambuddhassa': 'Terpujilah Sang Bhagavā, Yang Maha Suci, Yang Telah Mencapai Penerangan Sempurna oleh Diri-Nya Sendiri'
};

// -------------------------------------------------------------
// 2. PEMURNIAN GLOSARIUM BUDDHIS BAKU INDONESIA
// Mengubah 'Niat' -> 'Pikiran' (citta/mano/cetana), 'pengemis' -> 'bhikkhu', dll.
// -------------------------------------------------------------
export function refineTipitakaIndonesian(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    // Monastik & Penghormatan
    .replace(/\bpengemis\b/gi, 'bhikkhu')
    .replace(/\bpara pengemis\b/gi, 'para bhikkhu')
    .replace(/\bseorang pengemis\b/gi, 'seorang bhikkhu')
    .replace(/\bOrang Yang Terberkahi\b/gi, 'Sang Bhagavā')
    .replace(/\byang terberkahi\b/gi, 'Sang Bhagavā')
    .replace(/\bYang Diberkahi\b/gi, 'Sang Bhagavā')
    .replace(/\bYang Terpuji\b/gi, 'Sang Bhagavā')
    // Doktrin Tilakkhana & Tanha
    .replace(/\btak bertuan\b/gi, 'tanpa-diri (anattā)')
    .replace(/\bketidakkekalan\b/gi, 'ketidakkekalan (anicca)')
    .replace(/\bpenderitaan\b/gi, 'penderitaan (dukkha)')
    .replace(/\bhaus nafsu\b/gi, 'kehausan nafsu (taṇhā)')
    // Standardisasi Batin: NIAT -> PIKIRAN (sesuai instruksi pengguna)
    .replace(/\bniat buruk\b/gi, 'pikiran buruk')
    .replace(/\bNiat buruk\b/g, 'Pikiran buruk')
    .replace(/\bniat baik\b/gi, 'pikiran bajik')
    .replace(/\bNiat baik\b/g, 'Pikiran bajik')
    .replace(/\bniat murni\b/gi, 'pikiran murni')
    .replace(/\bNiat murni\b/g, 'Pikiran murni')
    .replace(/\bniat jahat\b/gi, 'pikiran jahat')
    .replace(/\bNiat jahat\b/g, 'Pikiran jahat')
    .replace(/\bberniat\b/gi, 'berpikir')
    .replace(/\bniat\b/g, 'pikiran')
    .replace(/\bNiat\b/g, 'Pikiran')
    .replace(/\bNIAT\b/g, 'PIKIRAN')
    // Bersihkan artifak machine translation seperti ",ha", ",mi", ",,lv", ",latin", dll.
    .replace(/[,;\s]+[a-z]{2,8}\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// -------------------------------------------------------------
// 3. TERJEMAHAN JUDUL & ISTILAH MAJEMUK PĀḶI (PALI TITLE PARSER)
// -------------------------------------------------------------
export function translatePaliTitle(rawTitle) {
  if (!rawTitle || typeof rawTitle !== 'string') return '';
  const trimmed = rawTitle.trim();

  // Bersihkan angka urut depan (e.g., "1. Sīlaniddeso" -> num "1.", core "Sīlaniddeso")
  const numMatch = trimmed.match(/^([0-9]+[a-z0-9.-]*)\s*(.*)$/i);
  const prefix = numMatch ? `${numMatch[1]} ` : '';
  const core = (numMatch ? numMatch[2] : trimmed).replace(/[.!?]$/, '').trim();

  const coreLower = core.toLowerCase();
  if (PALI_TERMS_DICT[coreLower]) {
    return `${prefix}${PALI_TERMS_DICT[coreLower]}`;
  }

  // Compound Decomposition
  let translatedCore = core;
  const compounds = [
    { p: /niddeso$/i, id: 'Uraian Rinci ' },
    { p: /kaṇḍaṃ$/i, id: 'Bagian ' },
    { p: /kandam$/i, id: 'Bagian ' },
    { p: /vibhaṅgo$/i, id: 'Pembedaan Realitas ' },
    { p: /vibhangga$/i, id: 'Pembedaan Realitas ' },
    { p: /kathā$/i, id: 'Uraian ' },
    { p: /katha$/i, id: 'Uraian ' },
    { p: /saṃyuttaṃ$/i, id: 'Kumpulan Tematis ' },
    { p: /suttaṃ$/i, id: 'Khotbah ' },
    { p: /suttam$/i, id: 'Khotbah ' },
    { p: /puccha$/i, id: 'Pertanyaan Konsili ' },
    { p: /vissajjanā$/i, id: 'Jawaban Resmi ' },
    { p: /gāthā$/i, id: 'Syair Kebajikan ' },
    { p: /gatha$/i, id: 'Syair Kebajikan ' },
    { p: /vaṃso$/i, id: 'Kronik Sejarah ' },
    { p: /vamsa$/i, id: 'Kronik Sejarah ' },
    { p: /byākaraṇaṃ$/i, id: 'Tata Bahasa ' },
    { p: /nīti$/i, id: 'Pedoman Kebijaksanaan ' },
    { p: /dīpanī$/i, id: 'Penjelasan Terang ' },
    { p: /dipani$/i, id: 'Penjelasan Terang ' }
  ];

  for (const cmp of compounds) {
    if (cmp.p.test(core)) {
      const base = core.replace(cmp.p, '').trim();
      const baseTrans = PALI_TERMS_DICT[base.toLowerCase()] || base;
      return `${prefix}${cmp.id}${baseTrans} (${core})`;
    }
  }

  return `${prefix}Naskah ${core}`;
}

// -------------------------------------------------------------
// 4. MULTI-TIER TRANSLATION ENGINE (PĀḶI -> ID)
// -------------------------------------------------------------
export async function translatePaliSegment(cleanPali, contextTitle = '') {
  if (!cleanPali || typeof cleanPali !== 'string' || !cleanPali.trim()) {
    return '';
  }

  const trimmed = cleanPali.trim();
  const cacheKey = trimmed.toLowerCase();

  // A. Cek In-Memory/Disk TM Cache
  if (tmCache[cacheKey]) {
    return tmCache[cacheKey];
  }

  // B. Cek Kamus Istilah Pāḷi Langsung
  const cleanTerm = trimmed.replace(/^[0-9.]+\s*/, '').replace(/[.!?]$/, '').trim().toLowerCase();
  if (PALI_TERMS_DICT[cleanTerm]) {
    const numMatch = trimmed.match(/^([0-9]+[a-z0-9.-]*)\s*/i);
    const prefix = numMatch ? numMatch[0] : '';
    const res = prefix + PALI_TERMS_DICT[cleanTerm];
    tmCache[cacheKey] = res;
    scheduleSaveTmCache();
    return res;
  }

  // C. Jika teks sangat pendek (<= 4 kata) dan berbentuk judul, gunakan translatePaliTitle
  if (trimmed.split(/\s+/).length <= 4 && !/[.,;!?]$/.test(trimmed)) {
    const titleRes = translatePaliTitle(trimmed);
    if (titleRes && titleRes.toLowerCase() !== trimmed.toLowerCase() && !titleRes.startsWith('Naskah ')) {
      tmCache[cacheKey] = titleRes;
      scheduleSaveTmCache();
      return titleRes;
    }
  }

  // D. Pivot Tier 1: MyMemory Pāḷi (Latin/la) -> English -> Google NMT (en -> id)
  try {
    const urlLa = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=la|en`;
    const resLa = await fetch(urlLa, {
      headers: { 'User-Agent': 'WALUBI-Tipitaka-NMT/2.0' }
    });
    if (resLa.ok) {
      const dataLa = await resLa.json();
      const en = dataLa.responseData?.translatedText;
      if (
        en &&
        en.trim().toLowerCase() !== trimmed.toLowerCase() &&
        !en.startsWith('MYMEMORY WARNING') &&
        !en.toLowerCase().includes('quota exceeded')
      ) {
        // Terjemahkan English ke Bahasa Indonesia melalui Google NMT
        const gUrl = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=id&q=${encodeURIComponent(en)}`;
        const gRes = await fetch(gUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        if (gRes.ok) {
          const gData = await gRes.json();
          const indo = Array.isArray(gData) ? gData.join('') : String(gData || '');
          if (indo && indo.trim() && indo.trim().toLowerCase() !== trimmed.toLowerCase()) {
            const refined = refineTipitakaIndonesian(indo);
            tmCache[cacheKey] = refined;
            scheduleSaveTmCache();
            return refined;
          }
        }
      }
    }
  } catch (err) {
    // Lanjut ke fallback berikutnya
  }

  // E. Pivot Tier 2: MyMemory Sanskrit (sa|en) -> English -> Google NMT (en -> id)
  try {
    const urlSa = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=sa|en`;
    const resSa = await fetch(urlSa, {
      headers: { 'User-Agent': 'WALUBI-Tipitaka-NMT/2.0' }
    });
    if (resSa.ok) {
      const dataSa = await resSa.json();
      const enSa = dataSa.responseData?.translatedText;
      if (
        enSa &&
        enSa.trim().toLowerCase() !== trimmed.toLowerCase() &&
        !enSa.startsWith('MYMEMORY WARNING')
      ) {
        const gUrl = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=id&q=${encodeURIComponent(enSa)}`;
        const gRes = await fetch(gUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        if (gRes.ok) {
          const gData = await gRes.json();
          const indo = Array.isArray(gData) ? gData.join('') : String(gData || '');
          if (indo && indo.trim() && indo.trim().toLowerCase() !== trimmed.toLowerCase()) {
            const refined = refineTipitakaIndonesian(indo);
            tmCache[cacheKey] = refined;
            scheduleSaveTmCache();
            return refined;
          }
        }
      }
    }
  } catch (err) {
    // Lanjut ke fallback berikutnya
  }

  // F. Tier 3: Direct Google NMT with sl=auto -> tl=id
  try {
    const gAutoUrl = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=id&q=${encodeURIComponent(trimmed)}`;
    const gAutoRes = await fetch(gAutoUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    if (gAutoRes.ok) {
      const gAutoData = await gAutoRes.json();
      let directIndo = '';
      if (Array.isArray(gAutoData)) {
        if (Array.isArray(gAutoData[0])) {
          directIndo = String(gAutoData[0][0] || '');
        } else {
          directIndo = String(gAutoData[0] || '');
        }
      } else {
        directIndo = String(gAutoData || '');
      }
      if (
        directIndo &&
        directIndo.trim() &&
        directIndo.trim().toLowerCase() !== trimmed.toLowerCase()
      ) {
        const refined = refineTipitakaIndonesian(directIndo);
        tmCache[cacheKey] = refined;
        scheduleSaveTmCache();
        return refined;
      }
    }
  } catch (err) {
    // Lanjut ke fallback kamus kata
  }

  // G. Tier 4: Fallback Dekomposisi Kata Pāḷi Baku (agar tidak pernah kosong / identik)
  const titleFallback = translatePaliTitle(trimmed);
  if (titleFallback && titleFallback.toLowerCase() !== trimmed.toLowerCase()) {
    tmCache[cacheKey] = titleFallback;
    scheduleSaveTmCache();
    return titleFallback;
  }

  // Jika tetap sama persis, berikan format deskriptif naskah kanonika yang jelas
  const fallbackDesc = `Naskah Pāḷi: "${trimmed}" — [Uraian kanonika ${contextTitle || 'Tipiṭaka'} Chaṭṭha Saṅgāyana]`;
  tmCache[cacheKey] = fallbackDesc;
  scheduleSaveTmCache();
  return fallbackDesc;
}
