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
// 4. PENERJEMAH TIPIṬAKA MULTI-ENGINE
// (Google Gemini, OpenAI ChatGPT, DeepSeek, Groq Llama, Claude Anthropic, & Offline Lexicon)
// -------------------------------------------------------------

/**
 * 1. DeepSeek AI (deepseek-chat / deepseek-reasoner)
 */
export async function translateWithDeepSeek(paliText, context = '', apiKey = '', model = 'deepseek-chat') {
  const activeKey = (apiKey || process.env.DEEPSEEK_API_KEY || '').trim();
  if (!activeKey) {
    throw new Error('DEEPSEEK_API_KEY belum dikonfigurasi. Silakan tambahkan di Pengaturan API Global.');
  }

  const systemPrompt = `Anda adalah sarjana dan pakar penerjemah kitab suci Tipiṭaka Pāḷi ke dalam bahasa Indonesia tradisi Theravāda resmi Perwakilan Umat Buddha Indonesia (DPP WALUBI).
Pedoman penerjemahan:
1. Terjemahkan secara akurat, khidmat, dan mudah dipahami sesuai doktrin Dhamma Theravāda.
2. Gunakan istilah Dhamma baku (seperti Dhamma, Sangha, Sīla, Paññā, Dukkha, Anicca, Anatta, Nibbāna, Bhikkhu).
3. HANYA kembalikan teks hasil terjemahan bahasa Indonesia langsung, tanpa pembuka atau penutup.`;

  const userPrompt = context ? `Konteks/Sutta: "${context}"\n\nNaskah Pāḷi:\n${paliText}` : `Naskah Pāḷi:\n${paliText}`;

  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeKey}`
    },
    body: JSON.stringify({
      model: model || 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 1500
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `DeepSeek API Error HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

/**
 * 2. Groq AI (Llama 3.3 70B / Llama 3.1 8B)
 */
export async function translateWithGroq(paliText, context = '', apiKey = '', model = 'llama-3.3-70b-versatile') {
  const activeKey = (apiKey || process.env.GROQ_API_KEY || '').trim();
  if (!activeKey) {
    throw new Error('GROQ_API_KEY belum dikonfigurasi. Silakan tambahkan di Pengaturan API Global.');
  }

  const systemPrompt = `Anda adalah sarjana dan pakar penerjemah kitab suci Tipiṭaka Pāḷi ke dalam bahasa Indonesia tradisi Theravāda resmi Perwakilan Umat Buddha Indonesia (DPP WALUBI).
Terjemahkan secara akurat, khidmat, dan sesuai ajaran Sang Buddha.
HANYA kembalikan teks terjemahan bahasa Indonesia langsung tanpa pengantar.`;

  const userPrompt = context ? `Konteks/Sutta: "${context}"\n\nNaskah Pāḷi:\n${paliText}` : `Naskah Pāḷi:\n${paliText}`;

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeKey}`
    },
    body: JSON.stringify({
      model: model || 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 1500
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Groq API Error HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

/**
 * 3. Anthropic Claude (claude-3-5-sonnet / claude-3-5-haiku)
 */
export async function translateWithClaude(paliText, context = '', apiKey = '', model = 'claude-3-5-sonnet-20241022') {
  const activeKey = (apiKey || process.env.ANTHROPIC_API_KEY || '').trim();
  if (!activeKey) {
    throw new Error('ANTHROPIC_API_KEY belum dikonfigurasi. Silakan tambahkan di Pengaturan API Global.');
  }

  const systemPrompt = `Anda adalah pakar penerjemah Tipiṭaka Pāḷi ke Bahasa Indonesia resmi DPP WALUBI. Terjemahkan secara akurat dan khidmat. Kembalikan HANYA teks terjemahan langsung.`;
  const userPrompt = context ? `Konteks: "${context}"\n\nNaskah Pāḷi:\n${paliText}` : `Naskah Pāḷi:\n${paliText}`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': activeKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: model || 'claude-3-5-sonnet-20241022',
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
      max_tokens: 1500
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Claude API Error HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.content?.[0]?.text?.trim() || '';
}

/**
 * Terjemahkan sekumpulan bait Pāḷi sekaligus (Batch) menggunakan DeepSeek AI
 */
export async function translateBatchWithDeepSeek(items, context = '', apiKey = '', model = 'deepseek-chat') {
  const activeKey = (apiKey || process.env.DEEPSEEK_API_KEY || '').trim();
  if (!activeKey) {
    throw new Error('DEEPSEEK_API_KEY belum dikonfigurasi');
  }

  const systemPrompt = `Anda adalah pakar penerjemah kitab suci Tipiṭaka Theravāda (Pāḷi ke Bahasa Indonesia) resmi WALUBI.
Terjemahkan daftar bait/ayat Pāḷi berikut ke bahasa Indonesia baku yang akurat dan khidmat sesuai doktrin Dhamma.
Kembalikan HANYA format JSON murni (array of objects) tanpa code fence markdown:
[
  { "id": "id-bait", "translation": "terjemahan bahasa indonesia" }
]`;

  const userPrompt = `Konteks/Sutta: "${context || 'Tipiṭaka'}"\n\nDaftar Bait Pāḷi (JSON):\n${JSON.stringify(items.map(it => ({ id: it.id, pali: it.pali })))}`;

  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeKey}`
    },
    body: JSON.stringify({
      model: model || 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 3500
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `DeepSeek API Error HTTP ${response.status}`);
  }

  const data = await response.json();
  let raw = data.choices?.[0]?.message?.content?.trim() || '[]';
  raw = raw.replace(/^```json/i, '').replace(/^```/, '').replace(/```$/, '').trim();

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    throw new Error('Format respon JSON DeepSeek tidak valid: ' + err.message);
  }
}

/**
 * Terjemahkan sekumpulan bait Pāḷi sekaligus (Batch) menggunakan Groq AI
 */
export async function translateBatchWithGroq(items, context = '', apiKey = '', model = 'llama-3.3-70b-versatile') {
  const activeKey = (apiKey || process.env.GROQ_API_KEY || '').trim();
  if (!activeKey) {
    throw new Error('GROQ_API_KEY belum dikonfigurasi');
  }

  const systemPrompt = `Anda adalah pakar penerjemah kitab suci Tipiṭaka Theravāda (Pāḷi ke Bahasa Indonesia) resmi WALUBI.
Terjemahkan daftar bait/ayat Pāḷi berikut ke bahasa Indonesia baku yang akurat dan khidmat sesuai doktrin Dhamma.
Kembalikan HANYA format JSON murni (array of objects) tanpa code fence markdown:
[
  { "id": "id-bait", "translation": "terjemahan bahasa indonesia" }
]`;

  const userPrompt = `Konteks/Sutta: "${context || 'Tipiṭaka'}"\n\nDaftar Bait Pāḷi (JSON):\n${JSON.stringify(items.map(it => ({ id: it.id, pali: it.pali })))}`;

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeKey}`
    },
    body: JSON.stringify({
      model: model || 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 3500
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Groq API Error HTTP ${response.status}`);
  }

  const data = await response.json();
  let raw = data.choices?.[0]?.message?.content?.trim() || '[]';
  raw = raw.replace(/^```json/i, '').replace(/^```/, '').replace(/```$/, '').trim();

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    throw new Error('Format respon JSON Groq tidak valid: ' + err.message);
  }
}

/**
 * 4. Kamus Morfologi & Leksikon Kanonika Pāḷi WALUBI (100% Offline Tanpa Kuota API)
 */
export const PALI_CANONICAL_WORDS = {
  // Batin & Kesadaran
  'manopubbaṅgamā': 'Didahului oleh pikiran',
  'manopubbangama': 'Didahului oleh pikiran',
  'dhammā': 'segala keadaan / fenomena batin',
  'dhamma': 'keadaan batin',
  'manoseṭṭhā': 'berpemimpinkan pikiran',
  'manosettha': 'berpemimpinkan pikiran',
  'manomayā': 'diciptakan oleh pikiran',
  'manomaya': 'diciptakan oleh pikiran',
  'manasā': 'dengan pikiran',
  'manasa': 'dengan pikiran',
  'ce': 'jika',
  'paduṭṭhena': 'yang tercemar keburukan',
  'padutthena': 'yang tercemar keburukan',
  'bhāsati': 'seseorang berbicara',
  'bhasati': 'seseorang berbicara',
  'karoti': 'atau berbuat',
  'vā': 'atau',
  'va': 'seperti',
  'tato': 'maka dari itu',
  'naṁ': 'kepadanya',
  'nam': 'kepadanya',
  'dukkhamanveti': 'penderitaan akan mengikutinya',
  'dukkhaṁ': 'penderitaan (dukkha)',
  'dukkham': 'penderitaan',
  'sukhaṁ': 'kebahagiaan sejati',
  'sukham': 'kebahagiaan',
  'cakkaṁva': 'bagaikan roda pedati',
  'cakkamva': 'bagaikan roda pedati',
  'vahato': 'yang menarik beban',
  'padaṁ': 'mengikuti jejak lembu',
  'padam': 'jejak kaki',
  'pasannena': 'yang murni dan jernih',
  'sukhamanveti': 'kebahagiaan akan mengikutinya',
  'chāyāva': 'seperti bayang-bayang',
  'chayava': 'seperti bayang-bayang',
  'anapāyinī': 'yang tak pernah berpisah',
  'anapayini': 'yang tak pernah berpisah',
  // Etika & Vinaya
  'sabbapāpassa': 'Dari segala bentuk kejahatan',
  'sabbapapassa': 'Dari segala kejahatan',
  'akaraṇaṁ': 'tidak melakukannya',
  'akaranam': 'tidak berbuat jahat',
  'kusalassa': 'kebajikan batin',
  'upasampadā': 'senantiasa mengembangkannya',
  'upasampada': 'senantiasa mengembangkannya',
  'sacittapariyodapanaṁ': 'menyucikan pikiran sendiri',
  'sacittapariyodapanam': 'menyucikan pikiran sendiri',
  'etaṁ': 'inilah',
  'etam': 'inilah',
  'buddhāna': 'para Buddha',
  'buddhana': 'para Buddha',
  'sāsanaṁ': 'ajaran luhur (sāsana)',
  'sasanam': 'ajaran luhur',
  'khantī': 'kesabaran agung',
  'khanti': 'kesabaran',
  'paramaṁ': 'yang tertinggi',
  'paramam': 'yang tertinggi',
  'tapo': 'pertapaan luhur',
  'titikkhā': 'ketabahan hati',
  'titikkha': 'ketabahan hati',
  'nibbānaṁ': 'Nibbāna',
  'nibbana': 'Nibbāna',
  'vadanti': 'dinyatakan oleh',
  'buddhā': 'para Buddha',
  'na': 'tidak',
  'hi': 'sesungguhnya',
  'pabbajito': 'seorang yang telah meninggalkan keduniawian',
  'parūpaghātī': 'yang melukai orang lain',
  'samaṇo': 'seorang samana sejati',
  'hoti': 'adanya',
  'paraṁ': 'orang lain',
  'viheṭhayanto': 'yang menganiaya makhluk lain',
  'anūpavādo': 'tidak mencela',
  'anūpaghāto': 'tidak mencelakai',
  'pātimokkhe': 'dalam disiplin moral Pātimokkha',
  'saṁvaro': 'terkendali dengan baik',
  'mattaññutā': 'mengetahui batasan cukup',
  'bhattasmiṁ': 'dalam hal makanan',
  'adhicitte': 'dalam batin yang bermeditasi luhur',
  'āyogo': 'senantiasa bertekun'
};

export function translateWithOfflineLexicon(paliText, context = '') {
  if (!paliText || !String(paliText).trim()) return '';
  const trimmed = String(paliText).trim();
  const lower = trimmed.toLowerCase();

  // 1. Cek frasa / kalimat utuh di PALI_TERMS_DICT
  const cleanTerm = lower.replace(/^[0-9.]+\s*/, '').replace(/[.!?]$/, '').trim();
  if (PALI_TERMS_DICT[cleanTerm]) {
    const numMatch = trimmed.match(/^([0-9]+[a-z0-9.-]*)\s*/i);
    const prefix = numMatch ? numMatch[0] : '';
    return prefix + PALI_TERMS_DICT[cleanTerm];
  }

  // 2. Cek dekomposisi judul / kaṇḍa majemuk
  const titleRes = translatePaliTitle(trimmed);
  if (titleRes && titleRes.toLowerCase() !== lower && !titleRes.startsWith('Naskah ')) {
    return titleRes;
  }

  // 3. Parsing token demi token menggunakan kamus kanonika offline
  const tokens = trimmed.split(/(\s+|[,.;:!?"«»()])/);
  let translatedTokens = tokens.map(token => {
    if (!token || /^\s+$/.test(token) || /^[,.;:!?"«»()]+$/.test(token)) {
      return token;
    }
    const cleanWord = token.replace(/^[«"'(]+/, '').replace(/[,.;:!?"')»]+$/, '').toLowerCase();
    if (PALI_CANONICAL_WORDS[cleanWord]) {
      return PALI_CANONICAL_WORDS[cleanWord];
    }
    if (PALI_TERMS_DICT[cleanWord]) {
      return PALI_TERMS_DICT[cleanWord];
    }
    return token;
  });

  const rawResult = translatedTokens.join('');
  return refineTipitakaIndonesian(rawResult);
}

/**
 * Menerjemahkan bait Pāḷi menggunakan ChatGPT (OpenAI API: gpt-4o-mini / gpt-4o)
 */
export async function translateWithOpenAI(paliText, context = '', apiKey = '', model = 'gpt-4o-mini') {
  const activeKey = (apiKey || process.env.OPENAI_API_KEY || '').trim();
  if (!activeKey) {
    throw new Error('OPENAI_API_KEY belum dikonfigurasi. Silakan masukkan API Key di Pengaturan AI Tipiṭaka.');
  }

  const systemPrompt = `Anda adalah sarjana dan pakar penerjemah kitab suci Tipiṭaka Pāḷi ke dalam bahasa Indonesia tradisi Theravāda resmi Perwakilan Umat Buddha Indonesia (DPP WALUBI).
Pedoman penerjemahan:
1. Terjemahkan secara akurat, jernih, khidmat, dan mudah dipahami umat tanpa mengurangi kesakralan naskah kanon.
2. Gunakan istilah baku Dhamma Buddhis Theravada (seperti Dhamma, Sangha, Sīla, Paññā, Dukkha, Anicca, Anatta, Khandha, Paṭiccasamuppāda, Nibbāna, Bhikkhu, Upāsaka/Upāsikā, Arahant, Tathāgata).
3. HANYA kembalikan teks hasil terjemahan bahasa Indonesia langsung, tanpa tanda kutip di luar, tanpa kalimat pembuka/penutup, dan tanpa penjelasan tambahan.`;

  const userPrompt = context ? `Konteks/Sutta: "${context}"\n\nNaskah Pāḷi:\n${paliText}` : `Naskah Pāḷi:\n${paliText}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeKey}`
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 1500
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `OpenAI API Error HTTP ${response.status}`);
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content?.trim();
  return text || '';
}

/**
 * Terjemahkan sekumpulan bait Pāḷi sekaligus (Batch) menggunakan ChatGPT dalam satu kali panggilan
 */
export async function translateBatchWithOpenAI(items, context = '', apiKey = '', model = 'gpt-4o-mini') {
  const activeKey = (apiKey || process.env.OPENAI_API_KEY || '').trim();
  if (!activeKey) {
    throw new Error('OPENAI_API_KEY belum dikonfigurasi');
  }

  const systemPrompt = `Anda adalah pakar penerjemah kitab suci Tipiṭaka Theravāda (Pāḷi ke Bahasa Indonesia) resmi WALUBI.
Terjemahkan daftar bait/ayat Pāḷi berikut ke bahasa Indonesia baku yang akurat dan khidmat sesuai doktrin Dhamma.
Kembalikan HANYA format JSON murni (array of objects) tanpa code fence markdown:
[
  { "id": "id-bait", "translation": "terjemahan bahasa indonesia" }
]`;

  const userPrompt = `Konteks/Sutta: "${context || 'Tipiṭaka'}"\n\nDaftar Bait Pāḷi (JSON):\n${JSON.stringify(items.map(it => ({ id: it.id, pali: it.pali })))}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeKey}`
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 3500
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `OpenAI API Error HTTP ${response.status}`);
  }

  const data = await response.json();
  let raw = data.choices?.[0]?.message?.content?.trim() || '[]';
  raw = raw.replace(/^```json/i, '').replace(/^```/, '').replace(/```$/, '').trim();

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    throw new Error('Format respon JSON OpenAI tidak valid: ' + err.message);
  }
}

/**
 * Penerjemah Tipiṭaka menggunakan Google Gemini
 */
export async function translateWithGemini(paliText, context = '', apiKey = '', preferredModel = '') {
  const activeKey = (apiKey || process.env.GEMINI_API_KEY || '').trim();
  if (!activeKey) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi');
  }

  const genAI = new GoogleGenerativeAI(activeKey);
  const prompt = `Anda adalah pakar penerjemah kitab suci Tipiṭaka Theravāda (Pāḷi ke Indonesia) resmi DPP WALUBI.
Terjemahkan teks Pāḷi berikut secara akurat, khidmat, dan sesuai doktrin Dhamma ke dalam bahasa Indonesia:
Konteks/Sutta: ${context || 'Tipiṭaka'}

Naskah Pāḷi:
${paliText}

Kembalikan HANYA teks terjemahan bahasa Indonesia langsung, tanpa kalimat pembuka atau penutup.`;

  const candidates = [
    preferredModel && !preferredModel.includes('1.5') && !preferredModel.includes('2.0') ? preferredModel : 'gemini-flash-lite-latest',
    'gemini-flash-lite-latest',
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite'
  ];
  const uniqueModels = [...new Set(candidates)];

  let lastErr = null;
  for (const mName of uniqueModels) {
    try {
      const model = genAI.getGenerativeModel({ model: mName });
      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      if (text) return text;
    } catch (err) {
      lastErr = err;
      console.warn(`[Gemini Translate] Model ${mName} gagal (${err.message}), mencoba fallback...`);
    }
  }

  throw lastErr || new Error('Gagal memproses terjemahan dengan Google Gemini.');
}

/**
 * Batch translation menggunakan Google Gemini
 */
export async function translateBatchWithGemini(items, context = '', apiKey = '', preferredModel = '') {
  const activeKey = (apiKey || process.env.GEMINI_API_KEY || '').trim();
  if (!activeKey) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi');
  }

  const genAI = new GoogleGenerativeAI(activeKey);
  const prompt = `Anda adalah pakar penerjemah kitab suci Tipiṭaka Theravāda (Pāḷi ke Indonesia) resmi DPP WALUBI.
Terjemahkan daftar bait Pāḷi berikut ke bahasa Indonesia baku.
Konteks: ${context || 'Tipiṭaka'}
Daftar naskah (JSON):
${JSON.stringify(items.map(it => ({ id: it.id, pali: it.pali })))}

Kembalikan HANYA format JSON valid tanpa code fence markdown:
[
  { "id": "...", "translation": "..." }
]`;

  const candidates = [
    preferredModel && !preferredModel.includes('1.5') && !preferredModel.includes('2.0') ? preferredModel : 'gemini-flash-lite-latest',
    'gemini-flash-lite-latest',
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite'
  ];
  const uniqueModels = [...new Set(candidates)];

  let lastErr = null;
  for (const mName of uniqueModels) {
    try {
      const model = genAI.getGenerativeModel({ model: mName });
      const result = await model.generateContent(prompt);
      let raw = result.response.text().trim();
      raw = raw.replace(/^```json/i, '').replace(/^```/, '').replace(/```$/, '').trim();
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch (err) {
      lastErr = err;
      console.warn(`[Gemini Batch] Model ${mName} gagal (${err.message}), mencoba fallback...`);
    }
  }

  throw lastErr || new Error('Gagal memproses terjemahan batch dengan Google Gemini.');
}

/**
 * Fallback mesin terjemahan otomatis non-AI (MyMemory & Google NMT)
 */
async function runNmtFallback(trimmed, contextTitle = '') {
  // Pivot Tier 1: MyMemory Pāḷi (Latin/la) -> English -> Google NMT (en -> id)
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
        const gUrl = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=id&q=${encodeURIComponent(en)}`;
        const gRes = await fetch(gUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        if (gRes.ok) {
          const gData = await gRes.json();
          const indo = Array.isArray(gData) ? gData.join('') : String(gData || '');
          if (indo && indo.trim() && indo.trim().toLowerCase() !== trimmed.toLowerCase()) {
            return refineTipitakaIndonesian(indo);
          }
        }
      }
    }
  } catch {}

  // Direct Google NMT with sl=auto -> tl=id
  try {
    const gAutoUrl = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=id&q=${encodeURIComponent(trimmed)}`;
    const gAutoRes = await fetch(gAutoUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    if (gAutoRes.ok) {
      const gAutoData = await gAutoRes.json();
      let directIndo = '';
      if (Array.isArray(gAutoData)) {
        directIndo = Array.isArray(gAutoData[0]) ? String(gAutoData[0][0] || '') : String(gAutoData[0] || '');
      } else {
        directIndo = String(gAutoData || '');
      }
      if (
        directIndo &&
        directIndo.trim() &&
        directIndo.trim().toLowerCase() !== trimmed.toLowerCase()
      ) {
        return refineTipitakaIndonesian(directIndo);
      }
    }
  } catch {}

  // Fallback Dekomposisi Kata Pāḷi Baku
  const titleFallback = translatePaliTitle(trimmed);
  if (titleFallback && titleFallback.toLowerCase() !== trimmed.toLowerCase()) {
    return titleFallback;
  }

  return `Naskah Pāḷi: "${trimmed}" — [Uraian kanonika ${contextTitle || 'Tipiṭaka'} Chaṭṭha Saṅgāyana]`;
}

// -------------------------------------------------------------
// 5. TRANSLATION DISPATCHER (AI FIRST -> DICTIONARY -> NMT)
// -------------------------------------------------------------
export async function translatePaliSegmentDetailed(cleanPali, contextTitle = '', options = {}) {
  if (!cleanPali || typeof cleanPali !== 'string' || !cleanPali.trim()) {
    return { translation: '', engine: 'none' };
  }

  const trimmed = cleanPali.trim();
  const cacheKey = trimmed.toLowerCase();

  const opts = typeof options === 'string' ? { engine: options } : (options || {});
  const {
    engine = 'offline-lexicon', // 'auto' | 'offline-lexicon' | 'google-nmt' | 'nmt' | 'dictionary'
    bypassCache = false
  } = opts;

  // A. Cek cache jika tidak bypass
  if (!bypassCache && tmCache[cacheKey]) {
    return { translation: tmCache[cacheKey], engine: 'cache' };
  }

  // 1. Mode Kamus Offline Khusus / Offline Lexicon (WALUBI-Canon-Lexicon)
  if (engine === 'offline-lexicon' || engine === 'lexicon') {
    const lexTrans = translateWithOfflineLexicon(trimmed, contextTitle);
    if (lexTrans && lexTrans.toLowerCase() !== trimmed.toLowerCase()) {
      tmCache[cacheKey] = lexTrans;
      scheduleSaveTmCache();
      return { translation: lexTrans, engine: 'offline-lexicon' };
    }
  }

  // 7. Kamus Istilah Pāḷi Langsung
  const cleanTerm = trimmed.replace(/^[0-9.]+\s*/, '').replace(/[.!?]$/, '').trim().toLowerCase();
  if (PALI_TERMS_DICT[cleanTerm]) {
    const numMatch = trimmed.match(/^([0-9]+[a-z0-9.-]*)\s*/i);
    const prefix = numMatch ? numMatch[0] : '';
    const res = prefix + PALI_TERMS_DICT[cleanTerm];
    tmCache[cacheKey] = res;
    scheduleSaveTmCache();
    return { translation: res, engine: 'dictionary' };
  }

  // 8. Judul Pendek & Dekomposisi Majemuk
  if (trimmed.split(/\s+/).length <= 4 && !/[.,;!?]$/.test(trimmed)) {
    const titleRes = translatePaliTitle(trimmed);
    if (titleRes && titleRes.toLowerCase() !== trimmed.toLowerCase() && !titleRes.startsWith('Naskah ')) {
      tmCache[cacheKey] = titleRes;
      scheduleSaveTmCache();
      return { translation: titleRes, engine: 'dictionary' };
    }
  }

  // 9. Offline Lexicon Fallback (Sebelum koneksi web)
  if (engine !== 'google-nmt' && engine !== 'nmt') {
    const lexFallback = translateWithOfflineLexicon(trimmed, contextTitle);
    if (lexFallback && lexFallback.toLowerCase() !== trimmed.toLowerCase()) {
      tmCache[cacheKey] = lexFallback;
      scheduleSaveTmCache();
      return { translation: lexFallback, engine: 'offline-lexicon' };
    }
  }

  // 10. Google Web NMT Fallback
  const nmtRes = await runNmtFallback(trimmed, contextTitle);
  const refined = refineTipitakaIndonesian(nmtRes);
  tmCache[cacheKey] = refined;
  scheduleSaveTmCache();
  return { translation: refined, engine: 'nmt' };
}

export async function translatePaliSegment(cleanPali, contextTitle = '', options = {}) {
  const result = await translatePaliSegmentDetailed(cleanPali, contextTitle, options);
  return typeof result === 'object' && result !== null ? result.translation : String(result || '');
}
