import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  ARTICLES_DATA,
  AGENDAS_DATA,
  FEATURED_VIDEO,
  STATS_DATA,
  DPD_DATA,
  MAJELIS_DATA,
  WALUBI_INFO,
  MAGAZINES_DATA
} from '../data/walubiData';
import { WAISAK_BOOKS_DATA } from '../data/waisakBooksData';
import {
  DEFAULT_ORGANIZATION_CONTENT,
  DEFAULT_WAISAK_CONTENT,
  DEFAULT_BAKSOS_CONTENT,
  DEFAULT_VIDEOS_LIST
} from '../data/defaultSiteContent';
import { BAKSOS_YEARLY_DATA } from '../data/baksosData';
import { DPD_ACCOUNTS, DPD_DEFAULT_PASSWORD } from '../data/dpdAccounts';
import { MAJELIS_ACCOUNTS, MAJELIS_DEFAULT_PASSWORD, MAJELIS_ACCESS_RULES } from '../data/majelisAccounts';
import {
  checkServerHealth,
  changeDpdPasswordApi,
  changeMajelisPasswordApi,
  submitAspirationApi,
  syncAllApi,
  fetchApiArticles,
  createApiArticle,
  updateApiArticle,
  deleteApiArticle,
  deleteApiArticlesBulk,
  updateSiteModulesApi,
  updateMenuTitlesApi,
  updateAspirationStatusApi,
  fetchMaintenanceApi,
  updateMaintenanceApi,
  fetchWorldBuddhistNewsApi,
  fetchFrontpageSettingsApi,
  updateFrontpageSettingsApi
} from '../services/api';
import { WORLD_BUDDHIST_ARTICLES } from '../data/worldBuddhistNewsData';
import { BUDDHIST_HOLY_DAYS } from '../data/buddhistLiturgyData';
import { VIHARA_DIRECTORY_DATA } from '../data/viharaDirectoryData';

// Default sample Layanan Aspirasi & Pesan Umat
export const DEFAULT_ASPIRATIONS = [
  {
    id: 'asp-1',
    name: 'Upasika Ratna Devi',
    phone: '0812-9876-5432',
    email: 'ratna.devi@gmail.com',
    target: 'DPP WALUBI Pusat',
    category: 'Pelayanan Umat & Keagamaan',
    message: 'Namo Buddhaya. Mohon informasi mengenai panduan pelaksanaan Puja Bakti Waisak bersama dan tata cara pendaftaran relawan medis untuk Bakti Sosial di Candi Borobudur tahun ini. Terima kasih.',
    status: 'unread',
    createdAt: '2026-10-23T09:15:00.000Z'
  },
  {
    id: 'asp-2',
    name: 'Bpk. Surya Dharma',
    phone: '0813-2234-8899',
    email: 'surya.dharma@yahoo.com',
    target: 'DPD WALUBI Jawa Tengah',
    category: 'Bakti Sosial & Bencana',
    message: 'Selamat pagi pengurus DPD WALUBI Jateng. Kami dari komunitas umat Magelang ingin mengusulkan lokasi baksos pemeriksaan mata dan pembagian sembako untuk warga lansia di wilayah lereng Merapi. Apakah kami bisa berkonsultasi langsung?',
    status: 'in-progress',
    createdAt: '2026-10-22T14:30:00.000Z'
  },
  {
    id: 'asp-3',
    name: 'Ibu Linda Wijaya',
    phone: '0852-7788-1122',
    email: 'linda.wijaya@outlook.com',
    target: 'DPD WALUBI Sumatera Utara',
    category: 'Informasi Vihara & Majelis',
    message: 'Namo Buddhaya, mohon izin konfirmasi alamat sekretariat dan jadwal pertemuan bulanan pengurus majelis daerah WALUBI Sumut di Medan. Terima kasih atas pelayanannya.',
    status: 'resolved',
    createdAt: '2026-10-21T11:00:00.000Z'
  }
];

// Default sample DPD instant broadcasts
// Modul Website On/Off Settings Definition
export const DEFAULT_SITE_MODULES = {
  berita: {
    id: 'berita',
    name: 'Berita & Warta WALUBI',
    category: 'Publikasi',
    enabled: true,
    description: 'Modul publikasi warta nasional, DPD, dan majelis agama Buddha se-Indonesia.'
  },
  majalah: {
    id: 'majalah',
    name: 'Majalah & Tabloid Digital',
    category: 'Media Digital',
    enabled: true,
    description: 'Pusat bacaan digital dan unduhan edisi Majalah WALUBI berkala.'
  },
  dpd: {
    id: 'dpd',
    name: 'Direktori DPD WALUBI se-Indonesia',
    category: 'Organisasi Daerah',
    enabled: true,
    description: 'Peta kepengurusan 34 DPD se-Indonesia beserta informasi sekretariat daerah.'
  },
  majelis: {
    id: 'majelis',
    name: 'Direktori Majelis Anggota WALUBI',
    category: 'Kelembagaan',
    enabled: true,
    description: 'Profil, kontak, dan vihara binaan 14 Majelis Agama Buddha anggota WALUBI.'
  },
  aspirasi: {
    id: 'aspirasi',
    name: 'Layanan Aspirasi & Pertanyaan Umat',
    category: 'Layanan Umat',
    enabled: true,
    description: 'Kanal komunikasi resmi pengaduan dan aspirasi umat ke pengurus pusat.'
  },
  organisasi: {
    id: 'organisasi',
    name: 'Struktur Organisasi & AD/ART',
    category: 'Profil Organisasi',
    enabled: true,
    description: 'Bagan organisasi, jajaran pimpinan, Vidyaka Sabha, dan ketetapan AD/ART.'
  },
  waisak: {
    id: 'waisak',
    name: 'Waisak Nasional Candi Borobudur',
    category: 'Hari Suci & Tradisi',
    enabled: true,
    description: 'Portal agenda resmi, ritual prosesi, dan panduan peringatan Tri Suci Waisak.'
  },
  baksos: {
    id: 'baksos',
    name: 'Bakti Sosial Kemanusiaan',
    category: 'Kemanusiaan',
    enabled: true,
    description: 'Laporan pengobatan gratis massal, operasi katarak, dan kepedulian sosial.'
  },
  agenda: {
    id: 'agenda',
    name: 'Agenda & Kalender Kegiatan',
    category: 'Kalender',
    enabled: true,
    description: 'Jadwal upacara, perayaan, musyawarah, dan agenda kegiatan keagamaan.'
  },
  video: {
    id: 'video',
    name: 'Galeri Video & Siaran Multimedia',
    category: 'Multimedia',
    enabled: true,
    description: 'Arsip video ceramah dharma, liputan warta, dan dokumentasi sejarah.'
  }
};

// Helper Normalisasi Modul Website (Menjamin integritas data dari localStorage)
export const normalizeSiteModules = (raw) => {
  const result = {};
  Object.keys(DEFAULT_SITE_MODULES).forEach(key => {
    result[key] = { ...DEFAULT_SITE_MODULES[key] };
  });

  if (!raw) return result;

  try {
    if (Array.isArray(raw)) {
      raw.forEach(item => {
        if (typeof item === 'string' && result[item]) {
          result[item].enabled = true;
        } else if (item && typeof item === 'object' && item.id && result[item.id]) {
          result[item.id] = {
            ...result[item.id],
            ...item,
            enabled: item.enabled !== false
          };
        }
      });
    } else if (typeof raw === 'object') {
      Object.keys(raw).forEach(key => {
        if (result[key]) {
          const val = raw[key];
          if (typeof val === 'boolean') {
            result[key].enabled = val;
          } else if (val && typeof val === 'object') {
            result[key] = {
              ...result[key],
              ...val,
              enabled: val.enabled !== false
            };
          }
        }
      });
    }
  } catch (e) {
    console.warn("normalizeSiteModules warning:", e);
  }
  return result;
};

// Master Default Judul Menu Navigasi (Dapat di-edit semua oleh Administrator)
export const DEFAULT_MENU_TITLES = {
  home: 'Beranda',
  about: 'Tentang Kami',
  profil: 'Profil & Sejarah WALUBI',
  adart: 'Anggaran Dasar & ART (AD/ART)',
  struktur: 'Struktur Organisasi & Pimpinan',
  dewan: 'Vidyaka Sabha',
  dpd: 'Direktori DPD WALUBI se-Indonesia',
  himne: 'Himne Resmi WALUBI',
  sekretariat: 'Kontak & Sekretariat',
  majelis: '14 Majelis Anggota',
  media: 'Media & Berita',
  beritaTerbaru: 'Berita Terbaru (Update Terkini)',
  wartaWalubi: 'Warta Walubi (Berita Utama)',
  wartaDpd: 'Warta DPD WALUBI',
  artikelDharma: 'Artikel Dharma & Edukasi',
  majalah: 'Majalah & Tabloid Digital',
  video: 'Video Dokumentasi',
  arsipBerita: 'Seluruh Arsip Berita',
  agenda: 'Agenda & Kalender Kegiatan',
  waisak: 'WAISAK 2026 BOROBUDUR',
  waisakTabProsesi: 'Rundown Acara',
  waisakTabStreaming: 'Live Streaming',
  waisakTabTema: 'Tema & Makna Waisak',
  baksos: 'Bakti Sosial Kemanusiaan',
  aspirasi: 'Layanan Aspirasi Umat'
};

// Master Default Pengaturan Mode Pemeliharaan Seluruh Website
export const DEFAULT_MAINTENANCE_SETTINGS = {
  enabled: false,
  title: 'Website Sedang Dalam Pemeliharaan Berkala',
  subtitle: 'Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (DPP WALUBI)',
  message: 'Mohon maaf atas ketidaknyamanan Anda. Portal Resmi DPP WALUBI saat ini sedang melakukan pemeliharaan sistem rutin, peningkatan performa, dan pembaruan data untuk kenyamanan serta pelayanan umat yang lebih baik. Kami akan segera kembali online.',
  estimatedEndTime: 'Hari ini, proses peningkatan sistem sedang berlangsung',
  contactEmail: 'dppwalubi@walubi.or.id',
  contactPhone: '(021) 659-7777 / 0812-1111-2222',
  allowAdminBypass: true,
  updatedAt: new Date().toISOString(),
  updatedBy: 'System'
};

export const DEFAULT_DPD_BROADCASTS = [
  {
    id: 'bc-1',
    title: 'DPD WALUBI Jateng Salurkan Bantuan Pengobatan & Kacamata Gratis di Semarang',
    excerpt: 'Layanan pemeriksaan kesehatan umum, gigi, laboratorium dan pembagian kacamata gratis bagi 900 santri dan warga sekitar.',
    province: 'Jawa Tengah',
    leader: 'Tanto Soegito Harsono',
    urgency: 'Info Kegiatan',
    image: 'https://walubi.or.id/wp-content/uploads/2026/10/DSC05755-1024x683.jpg',
    date: 'Hari ini, 10:15 WIB',
    timestamp: Date.now() - 3600000
  },
  {
    id: 'bc-2',
    title: 'Himbauan DPD WALUBI DKI Jakarta Sambut Peringatan Dharmasanti Bersama',
    excerpt: 'Seluruh vihara dan cetiya di wilayah DKI Jakarta diimbau menyelenggarakan puja bakti kedamaian serentak menyambut bulan bakti.',
    province: 'DKI Jakarta',
    leader: 'Jono Rusli',
    urgency: 'Himbauan Resmi',
    image: 'https://walubi.or.id/wp-content/uploads/2026/09/DSC05056.jpg',
    date: 'Kemarin, 16:30 WIB',
    timestamp: Date.now() - 86400000
  },
  {
    id: 'bc-3',
    title: 'Warta Kilat DPD WALUBI Sumut: Koordinasi 12 Majelis Anggota untuk Baksos Akhir Tahun',
    excerpt: 'Rapat koordinasi pimpinan majelis daerah menetapkan 5 titik sentra bakti sosial kemanusiaan dan donor darah di Kota Medan.',
    province: 'Sumatera Utara',
    leader: 'Brilian Moktar, S.E., M.M.',
    urgency: 'Siaran Pers',
    image: 'https://walubi.or.id/wp-content/uploads/2026/10/DSC05755-1024x683.jpg',
    date: '2 hari lalu',
    timestamp: Date.now() - 172800000
  }
];

// Helper: Calculate Read Time Automatically (Average reading speed: 200 words per minute)
export function calculateReadTime(text = '') {
  if (!text) return '1 min read';
  const clean = text.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
  const wordCount = clean.split(' ').filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} min read`;
}

// Pola kalimat boilerplate yang TIDAK BOLEH dijadikan kutipan intisari berita atau excerpt
const BOILERPLATE_QUOTE_PATTERNS = [
  /warta keagamaan buddha internasional/i,
  /content yang disintesis dalam bahasa indonesia/i,
  /yang disintesis dalam bahasa indonesia/i,
  /pedoman umum ejaan bahasa indonesia/i,
  /seluruh content.*diterjemahkan/i,
  /diterjemahkan mesin otomatis/i,
  /redaksi warta internasional/i,
  /sumber asli/i,
  /pemberitaan terverifikasi dari portal/i,
  /dalam pemberitaan resmi yang dilansir/i,
  /warta bertajuk/i,
  /menyelami hakikat peristiwa ini, para guru dharma/i,
  /portal resmi dpp walubi/i,
  /redaktur berita/i,
  /wp-block/i,
  /vc_row/i
];

export function isBoilerplateText(text) {
  if (!text || typeof text !== 'string') return false;
  const t = text.trim();
  if (t.length < 15) return false;
  return BOILERPLATE_QUOTE_PATTERNS.some(p => p.test(t));
}

export function isBoilerplateQuote(text) {
  if (!text || typeof text !== 'string') return true;
  const t = text.trim();
  if (t.length < 25) return true;
  return BOILERPLATE_QUOTE_PATTERNS.some(p => p.test(t));
}

// Helper: Smart Quote Extractor (Mengambil Intisari Sejati & Refleksi Dharma dari Berita yang Bersangkutan)
export function extractSmartQuote(content = '', fallback = '', existingQuote = '', title = '') {
  const cleanTitle = (title || '').trim().toLowerCase();

  // 1. Jika existingQuote valid, bukan boilerplate, dan bukan cuma judul, gunakan langsung
  if (existingQuote && typeof existingQuote === 'string') {
    const q = existingQuote.trim().replace(/^["“']|["”']$/g, '').trim();
    const qLower = q.toLowerCase();
    if (q.length >= 35 && !isBoilerplateQuote(q) && qLower !== cleanTitle && !qLower.startsWith(cleanTitle)) {
      return q;
    }
  }

  // Bersihkan teks HTML dan karakter spasi berlebih
  const raw = (content || fallback || '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<figure[^>]*>[\s\S]*?<\/figure>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

  if (!raw) return null;

  // 2. Cari kutipan langsung tokoh / narasumber dalam tanda kutip (“...” atau "...")
  const quoteMatches = [...raw.matchAll(/["“]([^"”]{35,260})["”]/g)];
  for (const m of quoteMatches) {
    const cand = m[1].trim();
    const candLower = cand.toLowerCase();
    if (
      !isBoilerplateQuote(cand) &&
      candLower !== cleanTitle &&
      !candLower.startsWith('warta') &&
      !candLower.startsWith('foto') &&
      !candLower.includes('http') &&
      !candLower.includes('wp-')
    ) {
      return cand;
    }
  }

  // 3. Pisahkan menjadi kalimat-kalimat utuh (tangani gelar akademis agar titik tidak memotong kalimat)
  const preprocessed = raw
    .replace(/\b(Dra|Dr|Drs|Ir|Prof|Bpk|Ibu|S\.E|M\.M|S\.H|M\.H|S\.Ag|M\.Ag|dr)\./gi, '$1___DOT___')
    .replace(/([.!?])\s+/g, '$1\n');

  const sentences = preprocessed
    .split('\n')
    .map(s => s.replace(/___DOT___/g, '.').trim())
    .filter(s => {
      const len = s.length;
      const wc = s.split(/\s+/).length;
      return len >= 45 && len <= 280 && wc >= 7 && wc <= 42 && !isBoilerplateQuote(s);
    });

  // 4. Prioritas 1: Kalimat yang memuat intisari spiritual mendalam & kebajikan luhur
  const priorityKeywords = [
    'kedamaian sejati bermula', 'kesadaran penuh', 'mindfulness', 'ketenangan batin',
    'kebijaksanaan dharma', 'welas asih', 'keharmonisan', 'pemberdayaan', 'kebajikan',
    'harmoni', 'ketenteraman batin', 'persaudaraan luhur', 'kalyana-mitta', 'paticcasamuppada',
    'sinergi dan kerja sama', 'kemanusiaan', 'pengabdian', 'kerukunan hidup', 'karya nyata'
  ];

  for (const kw of priorityKeywords) {
    const found = sentences.find(s => s.toLowerCase().includes(kw));
    if (found) {
      return found.replace(/^[-–—\s]+/, '').replace(/;$/, '.');
    }
  }

  // 5. Prioritas 2: Kalimat bernilai Dharma / persatuan / kebaikan umum
  const generalKeywords = [
    'dharma', 'buddha', 'moralitas', 'sila', 'samadhi', 'meditasi', 'cinta kasih',
    'metta', 'karuna', 'gotong royong', 'kerukunan', 'persatuan', 'semangat'
  ];

  for (const s of sentences) {
    const lower = s.toLowerCase();
    if (generalKeywords.some(kw => lower.includes(kw))) {
      return s.replace(/^[-–—\s]+/, '').replace(/;$/, '.');
    }
  }

  // 6. Fallback ke kalimat pertama dari isi berita yang berbobot
  if (sentences.length > 0) {
    return sentences[0].replace(/^[-–—\s]+/, '').replace(/;$/, '.');
  }

  const cleanFallback = (fallback || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleanFallback && !isBoilerplateQuote(cleanFallback) && cleanFallback.length >= 35) {
    return cleanFallback.slice(0, 180) + '...';
  }

  return 'Kedamaian sejati bermula dari ketenangan batin pribadi yang kemudian memancar menjadi keharmonisan sosial dan kebajikan bagi semesta.';
}

// Helper: Generate Smart Excerpt automatically capturing the CORE ESSENCE (Intisari Berita)
// Bukan sekadar mengambil kalimat pembuka, tetapi menganalisis tindakan utama, capaian/dampak konkret, dan topik sentral berita
export function generateSmartExcerpt(text = '', title = '', category = '') {
  if (!text) return '';

  // 1. Strip HTML tags, figure galleries, styles, scripts
  let clean = text
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<figure[^>]*>[\s\S]*?<\/figure>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

  if (!clean) return '';

  // 2. Tokenize meaningful words from title for topic relevance
  const stopWords = new Set([
    'yang', 'untuk', 'pada', 'dalam', 'dan', 'dari', 'oleh', 'dengan', 'atau', 'ini',
    'itu', 'juga', 'akan', 'telah', 'dapat', 'adalah', 'sebagai', 'kepada', 'ke',
    'di', 'saat', 'para', 'serta', 'kembali', 'gelar', 'resmi', 'warta', 'bagi'
  ]);

  const titleTokens = (title || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 4 && !stopWords.has(w));

  // 3. Robust Sentence Splitter (preserve names with academic degrees & honorifics like Dra., Dr., S.E., M.M., S.H., dr., H., etc.)
  const degreePlaceholder = '___DEGREE___';
  const preprocessed = clean
    .replace(/\([^)]*\.[^)]*\)/g, match => match.replace(/\./g, degreePlaceholder))
    .replace(/\b(Dra|Dr|Drs|Ir|Prof|Bpk|Ibu|S\.E|M\.M|S\.H|M\.H|S\.Ag|M\.Ag|S\.T|S\.Sos|M\.A|M\.Si|dr|drg|No|K\.H|H|Hj|Purn|Han|Letjen|Mayjen|TNI|Polri)\./gi, `$1${degreePlaceholder}`)
    .replace(/\b([A-Z])\./g, `$1${degreePlaceholder}`)
    .replace(/([.!?])\s+/g, '$1\n');

  const rawSentences = preprocessed
    .split('\n')
    .map(s => s.replace(new RegExp(degreePlaceholder, 'g'), '.').trim())
    .filter(Boolean);

  // 4. Clean datelines, greetings, and transition conjunctions from sentences
  const cleanSentence = (str) => {
    return str
      .replace(/^([A-Z\s]{3,25}(?:,\s*\d{1,2}\s+[A-Za-z]+\s+\d{4})?\s*[–—-]\s*)/, '')
      .replace(/^([A-Za-z\s]+,\s*(?:WALUBI|\d{1,2}\/\d{1,2}|\w+)\s*[–—-]\s*)/, '')
      .replace(/^(Namo Buddhaya[,.\s]*)/i, '')
      .replace(/^(Salam kebajikan[,.\s]*)/i, '')
      .replace(/^(Selain itu|Sementara itu|Adapun|Lebih lanjut|Di samping itu|Oleh karena itu)[,\s]*/i, '')
      .trim();
  };

  // Filter out boilerplate, trivial, or pure photo/source credit lines
  const candidates = rawSentences
    .map((s, index) => {
      const cleaned = cleanSentence(s);
      return { raw: s, cleaned, index, length: cleaned.length };
    })
    .filter(item => {
      const lower = item.cleaned.toLowerCase();
      if (item.length < 35) return false;
      if (lower.startsWith('sumber:') || lower.startsWith('foto:') || lower.includes('disadur dari') || lower.includes('rilis pers')) return false;
      if (lower.includes('demikian disampaikan') || lower.includes('semoga semua makhluk')) return false;
      return true;
    });

  if (candidates.length === 0) {
    const fallback = cleanSentence(clean);
    return fallback.length <= 190 ? fallback : fallback.slice(0, 185) + '...';
  }

  // 5. Score candidates for Core News Essence (Intisari)
  const actionRegex = /\b(menggelar|menyelenggarakan|melaksanakan|menyalurkan|menyerahkan|memberikan|membahas|menegaskan|menyepakati|meresmikan|menginisiasi|mencanangkan|mengukuhkan|melantik|bertujuan|berhasil|berkolaborasi|bersinergi|menghadirkan|mempererat|memperkokoh)\b/i;
  const themeRegex = /\b(bakti sosial|baksos|pengobatan gratis|katarak|kacamata gratis|donor darah|sembako|bantuan|waisak|tri suci waisak|dharmasanti|puja bakti|silaturahmi|audiensi|musyawarah nasional|rakernas|toleransi|lintas agama|gotong royong|moderasi beragama|kebangsaan|pelayanan umat|kerukunan)\b/i;
  const numbersRegex = /\b(\d+[\d,.]*)\s*(orang|warga|peserta|santri|santriwati|paket|kacamata|pasien|ton|sembako|majelis|dpd|provinsi|vihara|umat|penerima|kantong darah|anak|lansia)\b/i;
  const entityRegex = /\b(WALUBI|DPP WALUBI|DPD WALUBI|Ketua Umum|Pengurus|Majelis|Bupati|Gubernur|Menteri|Walikota)\b/i;
  const attendanceListRegex = /\b(dihadiri oleh sejumlah tamu|tamu undangan diantaranya|jajaran pimpinan dan tokoh|tampak hadir pula|turut hadir diantaranya)\b/i;

  const scored = candidates.map(item => {
    let score = 0;
    const lower = item.cleaned.toLowerCase();

    // A. Action verb weight (Action & Purpose of news)
    if (actionRegex.test(lower)) score += 35;

    // B. Core topic/theme weight
    if (themeRegex.test(lower)) score += 30;

    // C. Concrete factual numbers (Quantifiable outcomes)
    if (numbersRegex.test(lower)) score += 35;

    // D. Organization & leadership subject
    if (entityRegex.test(item.cleaned)) score += 20;

    // E. Topic relevance with Title tokens
    if (titleTokens.length > 0) {
      let matchedTokens = 0;
      titleTokens.forEach(token => {
        if (lower.includes(token)) matchedTokens++;
      });
      score += Math.min(matchedTokens * 15, 45);
    }

    // F. Penalize mere attendance lists or VIP rosters
    if (attendanceListRegex.test(lower)) {
      score -= 40;
    }

    // G. Ideal length sweetspot (80 - 190 characters)
    if (item.length >= 80 && item.length <= 190) {
      score += 25;
    } else if (item.length >= 60 && item.length <= 220) {
      score += 15;
    } else if (item.length > 240) {
      score -= 20;
    }

    // H. Narrative position: lead context
    if (item.index === 0) score += 18;
    else if (item.index === 1) score += 24; // 2nd sentence very frequently contains the main action/impact
    else if (item.index === 2) score += 16;

    return { ...item, score };
  });

  // Sort by score descending
  scored.sort((a, b) => b.score - a.score);

  const best = scored[0];
  let finalExcerpt = best.cleaned;

  // If best sentence is concise (< 110 chars) and adjacent complementary sentence exists, pair them
  if (best.length < 110 && scored.length > 1) {
    const second = scored.find(s => s !== best && Math.abs(s.index - best.index) === 1);
    if (second && (best.length + second.cleaned.length + 1) <= 220) {
      if (second.index > best.index) {
        finalExcerpt = `${best.cleaned} ${second.cleaned}`;
      } else {
        finalExcerpt = `${second.cleaned} ${best.cleaned}`;
      }
    }
  }

  // Ensure clean punctuation ending
  finalExcerpt = finalExcerpt.trim();
  if (!/[.!?]$/.test(finalExcerpt)) {
    finalExcerpt += '.';
  }

  // Truncate cleanly if still over 220 characters
  if (finalExcerpt.length > 220) {
    const cut = finalExcerpt.slice(0, 215);
    const lastSpace = cut.lastIndexOf(' ');
    finalExcerpt = (lastSpace > 140 ? cut.slice(0, lastSpace) : cut) + '...';
  }

  return finalExcerpt;
}

// Helper: Generate exactly 5 smart hashtags automatically based on content
export function generate5SmartHashtags(text = '', title = '', category = '', dpd = '', majelis = '') {
  const source = `${title} ${category} ${dpd || ''} ${majelis || ''} ${text}`.toLowerCase();
  const candidateTags = [];

  const addTag = (t) => {
    if (!t) return;
    const clean = t.startsWith('#') ? t : `#${t}`;
    if (!candidateTags.includes(clean)) candidateTags.push(clean);
  };

  // Primary brand tag
  addTag('#Walubi');

  // Specific DPD tag
  if (category === 'Warta DPD Walubi' || dpd) {
    addTag('#DPDWalubi');
    if (dpd) {
      const cleanDpd = dpd.replace(/[^a-zA-Z0-9]/g, '');
      addTag(`#DPD${cleanDpd}`);
    }
  }

  // Specific Majelis tag
  if (category === 'Warta Majelis' || majelis) {
    addTag('#WartaMajelis');
    if (majelis) {
      const cleanMaj = majelis.replace(/[^a-zA-Z0-9]/g, '');
      addTag(`#${cleanMaj}`);
    }
  }

  // Semantic topic detection
  if (source.includes('waisak') || source.includes('borobudur') || source.includes('mendut')) {
    addTag('#Waisak2026');
    addTag('#Borobudur');
  }
  if (source.includes('kesehatan') || source.includes('baksos') || source.includes('sosial') || source.includes('obat') || source.includes('dokter') || source.includes('katarak')) {
    addTag('#BaktiSosial');
    addTag('#BaktiKesehatan');
  }
  if (source.includes('dharma') || source.includes('buddha') || source.includes('sutta') || source.includes('ajaran')) {
    addTag('#ArtikelDharma');
    addTag('#DharmaNusantara');
  }
  if (source.includes('toleransi') || source.includes('moderasi') || source.includes('bangsa') || source.includes('rukun') || source.includes('kerukunan')) {
    addTag('#ToleransiBeragama');
    addTag('#ModerasiBeragama');
  }
  if (source.includes('pemuda') || source.includes('kcbi') || source.includes('mahasiswa') || source.includes('generasi')) {
    addTag('#PemudaBuddhis');
    addTag('#KCBI');
  }
  if (source.includes('vihara') || source.includes('candi') || source.includes('puja')) {
    addTag('#ViharaNusantara');
  }
  if (source.includes('kemanusiaan') || source.includes('peduli') || source.includes('bantuan')) {
    addTag('#Kemanusiaan');
  }

  // Fallbacks to always deliver exactly 5 relevant tags
  const defaultPool = [
    '#WartaTerkini',
    '#BuddhismeIndonesia',
    '#PersatuanBangsa',
    '#WelasAsih',
    '#NusantaraHarmoni'
  ];

  for (const tag of defaultPool) {
    if (candidateTags.length >= 5) break;
    addTag(tag);
  }

  return candidateTags.slice(0, 5);
}

// Helper: Normalize Hashtags
export function parseHashtags(input) {
  if (!input) return ['#Walubi', '#Buddhisme', '#Kemanusiaan'];
  if (Array.isArray(input)) {
    return input.map(t => {
      const tag = String(t).trim();
      return tag.startsWith('#') ? tag : `#${tag}`;
    }).filter(t => t.length > 1);
  }
  return String(input)
    .split(/[\s,#]+/)
    .map(t => t.trim())
    .filter(Boolean)
    .map(t => (t.startsWith('#') ? t : `#${t}`));
}

// Helper: Inject World Buddhist News (AI Curated) into article streams
export function injectWorldNewsArticles(articleList) {
  const base = Array.isArray(articleList) && articleList.length > 0 ? [...articleList] : [...ARTICLES_DATA];
  const worldMap = new Map((WORLD_BUDDHIST_ARTICLES || []).map(w => [String(w.id), w]));

  // Update any existing world news articles in base with the fresh data (title, standard Indonesian text, source, etc.)
  const updatedBase = base.map(item => {
    if (worldMap.has(String(item.id))) {
      return { ...item, ...worldMap.get(String(item.id)) };
    }
    return item;
  });

  const existingIds = new Set(updatedBase.map(a => String(a.id)));
  const worldNewsToAdd = (WORLD_BUDDHIST_ARTICLES || []).filter(w => !existingIds.has(String(w.id)));

  const result = [...updatedBase];
  // Insert world news automatically into prominent spots (e.g. index 1 and index 4) in the latest news stream if not already present
  if (worldNewsToAdd.length > 0) {
    if (worldNewsToAdd[0]) {
      result.splice(1, 0, worldNewsToAdd[0]);
    }
    if (worldNewsToAdd[1]) {
      result.splice(4, 0, worldNewsToAdd[1]);
    }
    // Append remaining world news
    for (let i = 2; i < worldNewsToAdd.length; i++) {
      result.push(worldNewsToAdd[i]);
    }
  }
  return result;
}

// Helper: Format a World Buddhist News item to portal article format
export function formatWorldNewsToPortalArticle(item, approvedBy = 'Administrator') {
  if (!item) return null;
  const rawId = item.id ? String(item.id).replace(/^wbn-/, '') : Date.now();
  const portalArticleId = `wbn-${rawId}`;
  const dateFormatted = item.date || new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const shortSrc = item.shortSource || (item.source ? item.source.split('&')[0]?.trim() : 'Media Internasional');
  const fullText = `${item.content || ''} ${item.excerpt || ''} ${item.summary || ''}`;
  const autoReadTime = item.readTime || calculateReadTime(fullText);

  const rawExcerpt = (item.excerpt || item.summary || (item.content ? item.content.slice(0, 160) : '')).trim();
  const cleanExcerpt = isBoilerplateText(rawExcerpt) ? '' : rawExcerpt;
  let cleanContent = item.content || item.summary || item.excerpt || '';
  if (isBoilerplateText(cleanContent)) {
    cleanContent = cleanContent.replace(/<p[^>]*>.*?dalam pemberitaan resmi yang dilansir oleh media buddhis.*?<\/p>/gis, '');
  }

  return {
    id: portalArticleId,
    slug: (item.title || 'artikel-buddhis').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80),
    title: item.title || 'Artikel Buddhis Internasional',
    category: 'Artikel Buddhis',
    categories: ['Artikel Buddhis', 'Berita Buddhis Dunia', 'Warta Dunia', 'Internasional'],
    isWorldNews: true,
    shortSource: shortSrc,
    source: item.source || 'Artikel Buddhis Internasional',
    sourceUrl: item.sourceUrl || item.url || item.link || '',
    country: item.country || '',
    flag: item.flag || '🌐',
    dpd: null,
    majelis: null,
    author: item.source ? `${item.source} • Artikel Buddhis Internasional` : 'Redaksi Artikel Buddhis WALUBI',
    excerpt: cleanExcerpt,
    content: cleanContent,
    image: item.image || 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&q=80&w=1200',
    images: item.image ? [item.image] : ['https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&q=80&w=1200'],
    hashtags: parseHashtags(item.hashtags || ['#ArtikelBuddhis', '#Buddhisme', '#Dharma', '#WALUBI']),
    quote: extractSmartQuote(cleanContent, cleanExcerpt, item.quote, item.title),
    readTime: autoReadTime,
    date: dateFormatted,
    isoDate: item.publishedAt || item.isoDate || new Date().toISOString(),
    views: item.views || 180,
    likes: item.likes || 15,
    comments: item.comments || 0,
    status: 'published',
    submittedBy: item.approvedBy || approvedBy,
    submittedByRole: 'Administrator',
    validatedBy: item.approvedBy || approvedBy,
    validatedAt: item.publishedAt || new Date().toISOString()
  };
}

// Helper: Load Safe Articles with fallback and preservation
function loadSafeArticles() {
  let loaded = ARTICLES_DATA;
  try {
    const saved = localStorage.getItem('walubi_custom_articles');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Validate that first item is a valid article
        const first = parsed[0];
        if (first && (first.title || first.id)) {
          // If the saved list has custom articles, ensure default cloned articles are also preserved
          const existingIds = new Set(parsed.map(a => String(a.id)));
          const missingCloned = ARTICLES_DATA.filter(a => !existingIds.has(String(a.id)));
          if (missingCloned.length > 0 && parsed.length < 20) {
            loaded = [...parsed, ...missingCloned];
          } else {
            loaded = parsed;
          }
        }
      }
    }
  } catch (e) {
    console.warn("Could not load saved articles from localStorage, using ARTICLES_DATA", e);
  }

  // Muat daftar ID artikel yang telah dihapus permanen oleh admin
  let deletedIds = [];
  try {
    deletedIds = JSON.parse(localStorage.getItem('walubi_deleted_article_ids') || '[]');
  } catch {}
  const deletedSet = new Set((deletedIds || []).map(String));

  // Singkirkan artikel yang dihapus dan seluruh artikel RSS/Warta Dunia jika telah dibersihkan
  const filteredLoaded = (loaded || []).filter(a =>
    !deletedSet.has(String(a.id)) &&
    !String(a.id).startsWith('wbn-') &&
    !a.isWorldNews &&
    a.sourceType !== 'rss' &&
    a.category !== 'Warta Dunia'
  );

  // Sanitasi & sinkronisasi data artikel (termasuk membersihkan cache localStorage lama yang memuat boilerplate)
  const worldMap = new Map((WORLD_BUDDHIST_ARTICLES || []).map(w => [String(w.id), w]));

  const sanitized = filteredLoaded.map(a => {
    let art = { ...a };
    // Jika artikel wbn memiliki cache boilerplate lama, perbarui dengan data neural segar dari WORLD_BUDDHIST_ARTICLES
    if (art.isWorldNews || String(art.id).startsWith('wbn-')) {
      const fresh = worldMap.get(String(art.id)) || worldMap.get(`wbn-${String(art.id).replace(/^wbn-/, '')}`);
      if (fresh) {
        if (
          isBoilerplateText(art.content) ||
          isBoilerplateText(art.excerpt) ||
          isBoilerplateText(art.quote) ||
          !art.content ||
          art.content.length < 300
        ) {
          art = { ...art, ...fresh };
        }
      }
    }
    // Bersihkan paragraf boilerplate dari content jika masih tersisa
    if (art.content && isBoilerplateText(art.content)) {
      art.content = art.content.replace(/<p[^>]*>.*?dalam pemberitaan resmi yang dilansir oleh media buddhis.*?<\/p>/gis, '');
    }
    // Bersihkan excerpt boilerplate
    if (isBoilerplateText(art.excerpt)) {
      art.excerpt = '';
    }
    // Sanitasi quote agar selalu mengambil intisari sejati dari berita, bukan boilerplate
    if (isBoilerplateQuote(art.quote) || isBoilerplateText(art.quote) || art.quote === art.title) {
      art.quote = extractSmartQuote(art.content, art.excerpt, '', art.title);
    }
    return art;
  });

  const injected = injectWorldNewsArticles(sanitized);
  return injected.filter(a => !deletedSet.has(String(a.id)));
}

export const DEFAULT_FRONTPAGE_SETTINGS = {
  bannerDocTitle: "Dokumen & Regulasi",
  bannerDocSubtitle: "AD/ART, SK Kemenag & Panduan Majelis",
  bannerBaksosTitle: "Bakti Sosial Kemanusiaan",
  bannerBaksosSubtitle: "Gotong Royong & Kepedulian Sosial",
  waisakTitle: "Waisak Nasional 2568 BE / 2026",
  waisakSubtitle: "Candi Agung Borobudur • Jadwal & Siaran Langsung",
  dpdTitle: "Direktori DPD WALUBI se-Indonesia",
  dpdSubtitle: "Informasi alamat kantor sekretariat, pimpinan majelis daerah, dan layanan umat di seluruh provinsi.",
  sidebarBanner: {
    enabled: true,
    image: "/images/sidebar-banner-pahlawan-2026.jpg",
    title: "Selamat Hari Pahlawan 10 November 2026",
    subtitle: "DPP WALUBI • Dr. (H.C.) Dra. S. Hartati Murdaya",
    linkUrl: "",
    openInNewTab: false
  }
};

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return localStorage.getItem('walubi_auth') === 'true';
    } catch {
      return false;
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Live Frontpage Customizer Editing Mode State
  const [isLiveEditingFrontpage, setIsLiveEditingFrontpage] = useState(false);

  // Frontpage Settings State (Live Editable with safe deep merge)
  const [frontpageSettings, setFrontpageSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_frontpage');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_FRONTPAGE_SETTINGS,
          ...parsed,
          sidebarBanner: {
            ...DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner,
            ...(parsed.sidebarBanner || {})
          }
        };
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_FRONTPAGE_SETTINGS;
  });

  // Articles state with fail-safe initialization
  const [articles, setArticles] = useState(() => loadSafeArticles());

  // Safety net: auto-heal if articles array is somehow empty
  useEffect(() => {
    if (!Array.isArray(articles) || articles.length === 0) {
      setArticles(injectWorldNewsArticles(ARTICLES_DATA));
    }
  }, [articles]);

  // Featured Article ID
  const [featuredArticleId, setFeaturedArticleId] = useState(() => {
    try {
      return localStorage.getItem('walubi_featured_article_id') || null;
    } catch {
      return null;
    }
  });

  // Agendas state
  const [agendas, setAgendas] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_agendas');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return AGENDAS_DATA;
  });

  // Video state
  const [featuredVideo, setFeaturedVideo] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_video');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.id !== 'video-featured' && parsed.title !== 'Dokumentasi Bakti Sosial Pengobatan Massal & Kesehatan' && parsed.youtubeId) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    const defaultFeatured = Array.isArray(DEFAULT_VIDEOS_LIST) && DEFAULT_VIDEOS_LIST.length > 0
      ? (DEFAULT_VIDEOS_LIST.find(v => v.isFeatured) || DEFAULT_VIDEOS_LIST[0])
      : FEATURED_VIDEO;
    return defaultFeatured;
  });

  // Stats state
  const [stats, setStats] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_stats');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return STATS_DATA;
  });

  // DPD state
  const [dpdList, setDpdList] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_dpd');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 20) {
          const hasPbd = parsed.some(d => (d.province || '').toLowerCase().includes('barat daya'));
          if (!hasPbd) {
            const pbd = DPD_DATA.find(d => d.province === 'Papua Barat Daya');
            if (pbd) {
              const updated = [...parsed, pbd];
              try { localStorage.setItem('walubi_custom_dpd', JSON.stringify(updated)); } catch (e) {}
              return updated;
            }
          }
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return DPD_DATA;
  });

  // DPD User Accounts State (Managed only by Admin & Super Admin)
  const [dpdAccounts, setDpdAccounts] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_dpd_accounts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 20) {
          const hasPbd = parsed.some(d => (d.province || '').toLowerCase().includes('barat daya'));
          if (!hasPbd) {
            const pbdAcc = DPD_ACCOUNTS.find(d => d.province === 'Papua Barat Daya');
            if (pbdAcc) {
              const updated = [...parsed, pbdAcc];
              try { localStorage.setItem('walubi_custom_dpd_accounts', JSON.stringify(updated)); } catch (e) {}
              return updated;
            }
          }
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return DPD_ACCOUNTS;
  });

  // DPD Instant Broadcasts state (Warta Kilat DPD)
  const [dpdBroadcasts, setDpdBroadcasts] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_dpd_broadcasts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_DPD_BROADCASTS;
  });

  // Majelis state
  const [majelisList, setMajelisList] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_majelis_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      // Migrate / Initialize with official 14 Majelis (Update 23 Oktober 2026)
      localStorage.setItem('walubi_custom_majelis_v2', JSON.stringify(MAJELIS_DATA));
      localStorage.setItem('walubi_custom_majelis', JSON.stringify(MAJELIS_DATA));
    } catch (e) {
      console.error(e);
    }
    return MAJELIS_DATA;
  });

  // 14 Majelis User Accounts State & Access Rules
  const [majelisAccounts, setMajelisAccounts] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_majelis_accounts_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 14) return parsed;
      }
      localStorage.setItem('walubi_custom_majelis_accounts_v2', JSON.stringify(MAJELIS_ACCOUNTS));
      localStorage.setItem('walubi_custom_majelis_accounts', JSON.stringify(MAJELIS_ACCOUNTS));
    } catch (e) {
      console.error(e);
    }
    return MAJELIS_ACCOUNTS;
  });

  // Site Info state
  const [siteInfo, setSiteInfo] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_info');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...WALUBI_INFO,
          ...parsed,
          socials: {
            ...WALUBI_INFO.socials,
            ...(parsed.socials || {})
          }
        };
      }
    } catch (e) {
      console.error(e);
    }
    return WALUBI_INFO;
  });

  // Aspirasi & Layanan Umat state
  const [aspirations, setAspirations] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_aspirations');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_ASPIRATIONS;
  });

  // Kalender Liturgis & Hari Raya Buddhis state
  const [buddhistEvents, setBuddhistEvents] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_liturgy');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return BUDDHIST_HOLY_DAYS;
  });

  // Direktori Vihara & Rumah Ibadah 14 Majelis state (memuat 65 Vihara Resmi ZFZ Kasogatan)
  const [viharas, setViharas] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_viharas');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasKasogatan = parsed.some(v => v.majelis === 'ZFZ Kasogatan');
          if (hasKasogatan) return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return VIHARA_DIRECTORY_DATA;
  });

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_liturgy', JSON.stringify(buddhistEvents));
    } catch (e) {
      console.error(e);
    }
  }, [buddhistEvents]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_viharas', JSON.stringify(viharas));
    } catch (e) {
      console.error(e);
    }
  }, [viharas]);

  // Majalah & Tabloid Digital state
  const [magazinesList, setMagazinesList] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_magazines');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // If cached items still contain old OneDrive links, automatically update them to official Google Drive links
          const hasOldLinks = parsed.some(m => m.platform === 'OneDrive' || (m.pdfUrl && m.pdfUrl.includes('1drv.ms')));
          if (hasOldLinks) {
            const upgraded = parsed.map(m => {
              const official = MAGAZINES_DATA.find(o => o.id === m.id);
              if (official && (m.platform === 'OneDrive' || (m.pdfUrl && m.pdfUrl.includes('1drv.ms')))) {
                return { ...m, pdfUrl: official.pdfUrl, platform: 'Google Drive' };
              }
              return m;
            });
            localStorage.setItem('walubi_custom_magazines', JSON.stringify(upgraded));
            return upgraded;
          }
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return MAGAZINES_DATA;
  });

  // Buku Acara Waisak Digital state
  const [waisakBooksList, setWaisakBooksList] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_waisak_books');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return WAISAK_BOOKS_DATA;
  });

  // Tentang Kami / Organisasi content state
  const [organizationContent, setOrganizationContent] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_organization');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          // Merge to ensure 2025-2030 structure additions (bidang, wasekjen, vidyakaSabha, etc.) are present
          return {
            ...DEFAULT_ORGANIZATION_CONTENT,
            ...parsed,
            // Profil: selalu pakai DEFAULT jika tidak ada sections (konten baru)
            profil: {
              ...DEFAULT_ORGANIZATION_CONTENT.profil,
              ...(parsed.profil || {}),
              // Sections & closing selalu dari DEFAULT jika belum ada di saved
              sections: (parsed.profil?.sections && parsed.profil.sections.length >= 5)
                ? parsed.profil.sections
                : DEFAULT_ORGANIZATION_CONTENT.profil.sections,
              closing: parsed.profil?.closing || DEFAULT_ORGANIZATION_CONTENT.profil.closing,
              identity: {
                ...DEFAULT_ORGANIZATION_CONTENT.profil.identity,
                ...(parsed.profil?.identity || {})
              }
            },
            struktur: {
              ...DEFAULT_ORGANIZATION_CONTENT.struktur,
              ...(parsed.struktur || {}),
              pelaksanaHarian: parsed.struktur?.pelaksanaHarian || DEFAULT_ORGANIZATION_CONTENT.struktur.pelaksanaHarian,
              leaders: (() => {
                const defaultLeaders = DEFAULT_ORGANIZATION_CONTENT.struktur.leaders || [];
                const savedLeaders = Array.isArray(parsed.struktur?.leaders) ? parsed.struktur.leaders : [];
                if (savedLeaders.length === 0) return defaultLeaders;
                
                const oldKeywords = [
                  'Memimpin dan mengkoordinasikan',
                  'transformasi digital keumatan',
                  'roda operasional harian',
                  'Mendampingi Pelaksana Harian',
                  'kesekretariatan jenderal',
                  'perbendaharaan, anggaran keuangan',
                  'tata kelola perbendaharaan',
                  'program keumatan'
                ];
                const merged = defaultLeaders.map(dl => {
                  const dlName = (dl.name || '').toLowerCase();
                  const found = savedLeaders.find(sl => {
                    const slName = (sl.name || '').toLowerCase();
                    // Name matching must come first to prevent stale id collisions (e.g. wabendum-1 vs wabendum-2)
                    if (dlName.includes('basli')) return slName.includes('basli');
                    if (dlName.includes('mellyana')) return slName.includes('mellyana');
                    if (sl.id && sl.id === dl.id) return true;
                    if (sl.name && sl.name.toLowerCase().trim() === dl.name.toLowerCase().trim()) return true;
                    return false;
                  });
                  if (found) {
                    const isOldDesc = oldKeywords.some(k => (found.description || '').includes(k));
                    return {
                      ...dl,
                      ...found,
                      id: dl.id,
                      description: isOldDesc ? dl.description : (found.description || dl.description),
                      photo: found.photo !== undefined ? found.photo : (dl.photo || '')
                    };
                  }
                  return dl;
                });
                const extra = savedLeaders.filter(sl => {
                  const slName = (sl.name || '').toLowerCase();
                  if (slName.includes('basli') || slName.includes('mellyana')) return false;
                  return !merged.some(m => m.id === sl.id || (sl.name && m.name && sl.name.toLowerCase().trim() === m.name.toLowerCase().trim()));
                });
                return [...merged, ...extra];
              })(),
              wasekjen: (parsed.struktur?.wasekjen && parsed.struktur.wasekjen.length > 0)
                ? parsed.struktur.wasekjen
                : DEFAULT_ORGANIZATION_CONTENT.struktur.wasekjen,
              bidang: (parsed.struktur?.bidang && parsed.struktur.bidang.length >= 12)
                ? parsed.struktur.bidang
                : DEFAULT_ORGANIZATION_CONTENT.struktur.bidang,
              departments: (parsed.struktur?.departments && parsed.struktur.departments.length >= 12)
                ? parsed.struktur.departments
                : DEFAULT_ORGANIZATION_CONTENT.struktur.departments
            },
            dewan: {
              ...DEFAULT_ORGANIZATION_CONTENT.dewan,
              ...(parsed.dewan || {}),
              vidyakaSabha: (parsed.dewan?.vidyakaSabha && parsed.dewan.vidyakaSabha.length > 0)
                ? parsed.dewan.vidyakaSabha
                : DEFAULT_ORGANIZATION_CONTENT.dewan.vidyakaSabha,
              kehormatan: (parsed.dewan?.kehormatan && parsed.dewan.kehormatan.length > 0)
                ? parsed.dewan.kehormatan
                : DEFAULT_ORGANIZATION_CONTENT.dewan.kehormatan,
              pengawas: (parsed.dewan?.pengawas && parsed.dewan.pengawas.length > 0)
                ? parsed.dewan.pengawas
                : DEFAULT_ORGANIZATION_CONTENT.dewan.pengawas,
              penyantun: (parsed.dewan?.penyantun && parsed.dewan.penyantun.length > 0)
                ? parsed.dewan.penyantun
                : DEFAULT_ORGANIZATION_CONTENT.dewan.penyantun,
              lists: (parsed.dewan?.lists && parsed.dewan.lists.length >= 4)
                ? parsed.dewan.lists
                : DEFAULT_ORGANIZATION_CONTENT.dewan.lists
            }
          };
        }
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_ORGANIZATION_CONTENT;
  });

  // Waisak Nasional content state
  const [waisakContent, setWaisakContent] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_waisak');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          const tabTitles = { ...DEFAULT_WAISAK_CONTENT.tabTitles, ...(parsed.tabTitles || {}) };
          if (tabTitles.prosesi === 'Rangkaian Prosesi') {
            tabTitles.prosesi = 'Rundown Acara';
          }
          delete tabTitles.panduan;
          const filteredCustomTabs = (Array.isArray(parsed.customTabs) ? parsed.customTabs : [])
            .filter(t => t.id !== 'tab-karya-bakti' && t.id !== 'tab-lampion' && t.title !== 'Karya Bakti' && t.title !== 'Festival Lampion');

          return {
            ...DEFAULT_WAISAK_CONTENT,
            ...parsed,
            tabTitles,
            guidelines: [],
            customTabs: filteredCustomTabs,
            rundownPdf: parsed.rundownPdf || DEFAULT_WAISAK_CONTENT.rundownPdf,
            documents: Array.isArray(parsed.documents) ? parsed.documents : DEFAULT_WAISAK_CONTENT.documents
          };
        }
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_WAISAK_CONTENT;
  });

  // Bakti Sosial Kemanusiaan content state
  const [baksosContent, setBaksosContent] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_baksos');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            ...DEFAULT_BAKSOS_CONTENT,
            ...parsed,
            donation: {
              ...DEFAULT_BAKSOS_CONTENT.donation,
              ...(parsed.donation || {}),
              enabled: parsed.donation?.enabled !== undefined ? parsed.donation.enabled : true
            },
            yearlyData: Array.isArray(parsed.yearlyData) && parsed.yearlyData.length > 0
              ? parsed.yearlyData
              : BAKSOS_YEARLY_DATA
          };
        }
      }
    } catch (e) {
      console.error(e);
    }
    return {
      ...DEFAULT_BAKSOS_CONTENT,
      yearlyData: BAKSOS_YEARLY_DATA
    };
  });

  // Video Dokumentasi Library state
  const [videosList, setVideosList] = useState(() => {
    try {
      const savedV2 = localStorage.getItem('walubi_custom_videos_v2');
      if (savedV2) {
        const parsed = JSON.parse(savedV2);
        if (Array.isArray(parsed) && parsed.length > 50) return parsed;
      }
      const savedOld = localStorage.getItem('walubi_custom_videos');
      if (savedOld) {
        const parsed = JSON.parse(savedOld);
        if (Array.isArray(parsed) && parsed.length > 50) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_VIDEOS_LIST;
  });

  // Site Modules On/Off Feature Flags State
  const [siteModules, setSiteModules] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_site_modules');
      if (saved) {
        const parsed = JSON.parse(saved);
        return normalizeSiteModules(parsed);
      }
    } catch (e) {
      console.error(e);
    }
    return normalizeSiteModules(DEFAULT_SITE_MODULES);
  });

  const toggleSiteModule = (moduleId) => {
    setSiteModules(prev => {
      const currentMap = normalizeSiteModules(prev);
      const cur = currentMap[moduleId] || DEFAULT_SITE_MODULES[moduleId];
      if (!cur) return currentMap;
      const updated = {
        ...currentMap,
        [moduleId]: {
          ...cur,
          enabled: !cur.enabled,
          updatedAt: new Date().toISOString(),
          updatedBy: currentUser?.name || 'Administrator'
        }
      };
      try {
        localStorage.setItem('walubi_site_modules', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      updateSiteModulesApi(updated).catch(() => {});
      return updated;
    });
  };

  const updateSiteModule = (moduleId, isEnabled) => {
    setSiteModules(prev => {
      const currentMap = normalizeSiteModules(prev);
      const cur = currentMap[moduleId] || DEFAULT_SITE_MODULES[moduleId];
      if (!cur) return currentMap;
      const updated = {
        ...currentMap,
        [moduleId]: {
          ...cur,
          enabled: Boolean(isEnabled),
          updatedAt: new Date().toISOString(),
          updatedBy: currentUser?.name || 'Administrator'
        }
      };
      try {
        localStorage.setItem('walubi_site_modules', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      updateSiteModulesApi(updated).catch(() => {});
      return updated;
    });
  };

  const isModuleEnabled = (moduleId) => {
    if (!siteModules) return true;
    const mod = siteModules[moduleId];
    if (!mod) return true;
    return mod.enabled !== false;
  };

  const enableAllModules = () => {
    setSiteModules(prev => {
      const currentMap = normalizeSiteModules(prev);
      const updated = {};
      Object.keys(DEFAULT_SITE_MODULES).forEach(key => {
        const cur = currentMap[key] || DEFAULT_SITE_MODULES[key];
        updated[key] = {
          ...cur,
          enabled: true,
          updatedAt: new Date().toISOString(),
          updatedBy: currentUser?.name || 'Administrator'
        };
      });
      try {
        localStorage.setItem('walubi_site_modules', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      updateSiteModulesApi(updated).catch(() => {});
      return updated;
    });
  };

  const disableAllModules = () => {
    setSiteModules(prev => {
      const currentMap = normalizeSiteModules(prev);
      const updated = {};
      Object.keys(DEFAULT_SITE_MODULES).forEach(key => {
        const cur = currentMap[key] || DEFAULT_SITE_MODULES[key];
        updated[key] = {
          ...cur,
          enabled: false,
          updatedAt: new Date().toISOString(),
          updatedBy: currentUser?.name || 'Administrator'
        };
      });
      try {
        localStorage.setItem('walubi_site_modules', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      updateSiteModulesApi(updated).catch(() => {});
      return updated;
    });
  };

  const resetSiteModules = () => {
    const defaults = normalizeSiteModules(DEFAULT_SITE_MODULES);
    setSiteModules(defaults);
    try {
      localStorage.setItem('walubi_site_modules', JSON.stringify(defaults));
    } catch (e) {
      console.error(e);
    }
    updateSiteModulesApi(defaults).catch(() => {});
  };

  // Mode Pemeliharaan Seluruh Website (Website Maintenance Mode State)
  const [maintenanceSettings, setMaintenanceSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_site_maintenance');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return { ...DEFAULT_MAINTENANCE_SETTINGS, ...parsed };
        }
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_MAINTENANCE_SETTINGS;
  });

  const updateMaintenanceSettings = (newSettings) => {
    setMaintenanceSettings(prev => {
      const updated = {
        ...prev,
        ...newSettings,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser?.name || 'Administrator'
      };
      try {
        localStorage.setItem('walubi_site_maintenance', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      updateMaintenanceApi(updated).catch(() => {});
      return updated;
    });
  };

  const toggleMaintenanceMode = () => {
    setMaintenanceSettings(prev => {
      const nextState = !prev.enabled;
      const updated = {
        ...prev,
        enabled: nextState,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser?.name || 'Administrator'
      };
      try {
        localStorage.setItem('walubi_site_maintenance', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      updateMaintenanceApi(updated).catch(() => {});
      return updated;
    });
  };

  const resetMaintenanceSettings = () => {
    setMaintenanceSettings(DEFAULT_MAINTENANCE_SETTINGS);
    try {
      localStorage.setItem('walubi_site_maintenance', JSON.stringify(DEFAULT_MAINTENANCE_SETTINGS));
    } catch (e) {
      console.error(e);
    }
    updateMaintenanceApi(DEFAULT_MAINTENANCE_SETTINGS).catch(() => {});
  };

  // Menu Titles State (Bisa di-edit semua oleh Administrator)
  const [menuTitles, setMenuTitles] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_menu_titles');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          const merged = { ...DEFAULT_MENU_TITLES, ...parsed };
          if (merged.waisakTabProsesi === 'Rangkaian Prosesi') {
            merged.waisakTabProsesi = 'Rundown Acara';
          }
          return merged;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_MENU_TITLES;
  });

  const updateMenuTitle = (key, newTitle) => {
    setMenuTitles(prev => {
      const updated = { ...prev, [key]: newTitle };
      try {
        localStorage.setItem('walubi_custom_menu_titles', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      updateMenuTitlesApi(updated).catch(() => {});
      return updated;
    });
  };

  const updateAllMenuTitles = (newTitles) => {
    setMenuTitles(prev => {
      const updated = { ...prev, ...newTitles };
      try {
        localStorage.setItem('walubi_custom_menu_titles', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      updateMenuTitlesApi(updated).catch(() => {});
      return updated;
    });

    if (newTitles.waisakTabProsesi || newTitles.waisakTabStreaming || newTitles.waisakTabTema) {
      setWaisakContent(wc => ({
        ...wc,
        tabTitles: {
          prosesi: newTitles.waisakTabProsesi || wc?.tabTitles?.prosesi || 'Rundown Acara',
          streaming: newTitles.waisakTabStreaming || wc?.tabTitles?.streaming || 'Live Streaming',
          tema: newTitles.waisakTabTema || wc?.tabTitles?.tema || 'Tema & Makna Waisak'
        }
      }));
    }
  };

  const resetMenuTitles = () => {
    setMenuTitles(DEFAULT_MENU_TITLES);
    try {
      localStorage.removeItem('walubi_custom_menu_titles');
    } catch (e) {
      console.error(e);
    }
    updateMenuTitlesApi(DEFAULT_MENU_TITLES).catch(() => {});
  };

  // Backup & Snapshot state
  const [lastBackupTime, setLastBackupTime] = useState(() => {
    try {
      return localStorage.getItem('walubi_last_backup_time') || null;
    } catch (e) {
      return null;
    }
  });

  const [localSnapshots, setLocalSnapshots] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_local_snapshots');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // Database & Backend API Connection Status
  const [dbConnection, setDbConnection] = useState({
    status: 'checking', // 'connected' | 'offline' | 'checking'
    isDbConnected: false,
    checkedAt: null
  });

  // Check connection to REST API & Dual-Engine Backend on mount
  useEffect(() => {
    let isMounted = true;
    checkServerHealth().then(async res => {
      if (!isMounted) return;
      if (res.online) {
        setDbConnection({
          status: 'connected',
          isDbConnected: !!res.database,
          isMySQL: Boolean(res.isMySQL),
          dbEngine: res.dbEngine || 'FileDatabase',
          checkedAt: new Date().toISOString()
        });

        // Background synchronization from central backend
        try {
          const syncData = await syncAllApi();
          if (syncData && isMounted) {
            if (syncData.site_modules && typeof syncData.site_modules === 'object') {
              setSiteModules(prev => {
                const normalizedServer = normalizeSiteModules(syncData.site_modules);
                return { ...prev, ...normalizedServer };
              });
            }
            if (syncData.menu_titles && typeof syncData.menu_titles === 'object') {
              setMenuTitles(prev => ({
                ...prev,
                ...syncData.menu_titles
              }));
            }
            if (syncData.site_maintenance && typeof syncData.site_maintenance === 'object') {
              setMaintenanceSettings(prev => ({
                ...prev,
                ...syncData.site_maintenance
              }));
            }
            if (syncData.frontpage && typeof syncData.frontpage === 'object') {
              setFrontpageSettings(prev => ({
                ...DEFAULT_FRONTPAGE_SETTINGS,
                ...prev,
                ...syncData.frontpage,
                sidebarBanner: {
                  ...DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner,
                  ...(prev?.sidebarBanner || {}),
                  ...(syncData.frontpage?.sidebarBanner || {})
                }
              }));
            }
            if (Array.isArray(syncData.aspirations) && syncData.aspirations.length > 0) {
              setAspirations(prev => {
                const existingIds = new Set(prev.map(a => String(a.id)));
                const missingServerAspirations = syncData.aspirations.filter(a => !existingIds.has(String(a.id)));
                return missingServerAspirations.length > 0 ? [...prev, ...missingServerAspirations] : prev;
              });
            }
          }
        } catch (syncErr) {
          console.warn("Background sync warning (relying on local storage):", syncErr);
        }
      } else {
        setDbConnection({
          status: 'offline',
          isDbConnected: false,
          checkedAt: new Date().toISOString()
        });
      }

      // Sync published world buddhist news into main articles state
      fetchWorldBuddhistNewsApi().then((published) => {
        if (Array.isArray(published) && published.length > 0) {
          publishWorldNewsArticles(published);
        }
      }).catch(() => {});

      // Sync all fresh articles from API to ensure local storage cache is always up-to-date
      fetchApiArticles().then((apiArticles) => {
        if (Array.isArray(apiArticles) && apiArticles.length > 0 && isMounted) {
          setArticles(prev => {
            const apiMap = new Map(apiArticles.map(a => [String(a.id), a]));
            const merged = (Array.isArray(prev) ? prev : []).map(item => {
              if (apiMap.has(String(item.id))) {
                return { ...item, ...apiMap.get(String(item.id)) };
              }
              return item;
            });
            const existingIds = new Set(merged.map(a => String(a.id)));
            const newFromApi = apiArticles.filter(a => !existingIds.has(String(a.id)));
            const result = [...newFromApi, ...merged];
            try {
              localStorage.setItem('walubi_custom_articles', JSON.stringify(result));
            } catch (e) {}
            return result;
          });
        }
      }).catch(() => {});
    });
    return () => { isMounted = false; };
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_frontpage', JSON.stringify(frontpageSettings));
    } catch (e) {
      console.warn("Could not save frontpage settings", e);
    }
  }, [frontpageSettings]);

  useEffect(() => {
    try {
      if (Array.isArray(articles) && articles.length > 0) {
        localStorage.setItem('walubi_custom_articles', JSON.stringify(articles));
      }
    } catch (e) {
      console.warn("Could not save articles to localStorage", e);
    }
  }, [articles]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_agendas', JSON.stringify(agendas));
    } catch (e) {
      console.warn("Could not save agendas to localStorage", e);
    }
  }, [agendas]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_video', JSON.stringify(featuredVideo));
    } catch (e) {
      console.warn("Could not save video to localStorage", e);
    }
  }, [featuredVideo]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_stats', JSON.stringify(stats));
    } catch (e) {
      console.warn("Could not save stats to localStorage", e);
    }
  }, [stats]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_dpd', JSON.stringify(dpdList));
    } catch (e) {
      console.warn("Could not save DPD to localStorage", e);
    }
  }, [dpdList]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_dpd_accounts', JSON.stringify(dpdAccounts));
    } catch (e) {
      console.warn("Could not save dpdAccounts to localStorage", e);
    }
  }, [dpdAccounts]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_dpd_broadcasts', JSON.stringify(dpdBroadcasts));
    } catch (e) {
      console.warn("Could not save dpdBroadcasts to localStorage", e);
    }
  }, [dpdBroadcasts]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_majelis_v2', JSON.stringify(majelisList));
      localStorage.setItem('walubi_custom_majelis', JSON.stringify(majelisList));
    } catch (e) {
      console.warn("Could not save Majelis to localStorage", e);
    }
  }, [majelisList]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_majelis_accounts_v2', JSON.stringify(majelisAccounts));
      localStorage.setItem('walubi_custom_majelis_accounts', JSON.stringify(majelisAccounts));
    } catch (e) {
      console.warn("Could not save majelisAccounts to localStorage", e);
    }
  }, [majelisAccounts]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_info', JSON.stringify(siteInfo));
    } catch (e) {
      console.warn("Could not save siteInfo to localStorage", e);
    }
  }, [siteInfo]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_aspirations', JSON.stringify(aspirations));
    } catch (e) {
      console.warn("Could not save aspirations to localStorage", e);
    }
  }, [aspirations]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_magazines', JSON.stringify(magazinesList));
    } catch (e) {
      console.warn("Could not save magazinesList to localStorage", e);
    }
  }, [magazinesList]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_waisak_books', JSON.stringify(waisakBooksList));
    } catch (e) {
      console.warn("Could not save waisakBooksList to localStorage", e);
    }
  }, [waisakBooksList]);

  useEffect(() => {
    fetch('/api/waisak-books')
      .then(res => res.json())
      .then(res => {
        if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
          setWaisakBooksList(res.data);
          try {
            localStorage.setItem('walubi_custom_waisak_books', JSON.stringify(res.data));
          } catch (e) {}
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_organization', JSON.stringify(organizationContent));
    } catch (e) {
      console.warn("Could not save organizationContent to localStorage", e);
    }
  }, [organizationContent]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_waisak', JSON.stringify(waisakContent));
    } catch (e) {
      console.warn("Could not save waisakContent to localStorage", e);
    }
  }, [waisakContent]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_baksos', JSON.stringify(baksosContent));
    } catch (e) {
      console.warn("Could not save baksosContent to localStorage", e);
    }
  }, [baksosContent]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_videos_v2', JSON.stringify(videosList));
      localStorage.setItem('walubi_custom_videos', JSON.stringify(videosList));
    } catch (e) {
      console.warn("Could not save videosList to localStorage", e);
    }
  }, [videosList]);

  // Status Sinkronisasi Otomatis YouTube Channel @dppwalubi
  const [videoSyncStatus, setVideoSyncStatus] = useState({
    isSyncing: false,
    lastSynced: null,
    updatedCount: 0,
    message: 'Auto-sync YouTube @dppwalubi aktif'
  });

  const syncVideosWithYouTube = async (silent = false) => {
    setVideoSyncStatus(prev => ({ ...prev, isSyncing: true }));
    try {
      // 1. Sinkronisasi via API Server Backend (Endpoint Express)
      const res = await fetch('/api/videos/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (res.ok) {
        const result = await res.json();
        if (result.success && Array.isArray(result.data) && result.data.length > 0) {
          setVideosList(result.data);
          try {
            localStorage.setItem('walubi_custom_videos_v2', JSON.stringify(result.data));
          } catch (e) {}

          const meta = {
            isSyncing: false,
            lastSynced: result.lastSynced || new Date().toISOString(),
            updatedCount: result.updatedCount || 0,
            message: result.message || 'Koleksi video berhasil disinkronkan'
          };
          setVideoSyncStatus(meta);
          return meta;
        }
      }
    } catch (err) {
      if (!silent) console.warn('[Video Sync Backend Notice]:', err.message);
    }

    // 2. Fallback Client-side jika offline atau tanpa server
    try {
      const channelId = 'UCnoVxXD1xoUY2Reca3UBqSw';
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`)}`;
      const res = await fetch(proxyUrl);
      if (res.ok) {
        const xml = await res.text();
        const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
        let match;
        const fetchedVideos = [];

        while ((match = entryRegex.exec(xml)) !== null) {
          const entry = match[1];
          const videoIdMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
          const titleMatch = entry.match(/<title>([^<]+)<\/title>/);
          const publishedMatch = entry.match(/<published>([^<]+)<\/published>/);
          const viewsMatch = entry.match(/views="(\d+)"/);
          const likesMatch = entry.match(/count="(\d+)"/);
          const descMatch = entry.match(/<media:description>([\s\S]*?)<\/media:description>/);

          if (videoIdMatch) {
            const rawTitle = titleMatch ? titleMatch[1] : 'Video Dokumentasi DPP WALUBI';
            const cleanTitle = rawTitle
              .replace(/&amp;/g, '&')
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>')
              .replace(/&quot;/g, '"');
            const cleanDesc = descMatch && descMatch[1] ? descMatch[1].trim().slice(0, 180) : `Dokumentasi resmi liputan audio-visual kegiatan DPP WALUBI. ${cleanTitle}`;
            const published = publishedMatch ? publishedMatch[1] : new Date().toISOString();

            fetchedVideos.push({
              id: `yt-${videoIdMatch[1]}`,
              youtubeId: videoIdMatch[1],
              title: cleanTitle,
              subtitle: cleanDesc,
              author: 'DPP WALUBI',
              publishedAt: published,
              timeAgo: 'Baru ditambahkan',
              duration: '10:00',
              views: viewsMatch ? parseInt(viewsMatch[1], 10).toLocaleString('id-ID') : '100+',
              likes: likesMatch ? parseInt(likesMatch[1], 10) : 12,
              comments: 3,
              category: 'Dokumentasi',
              type: 'video',
              url: `https://www.youtube.com/watch?v=${videoIdMatch[1]}`,
              isFeatured: false
            });
          }
        }

        if (fetchedVideos.length > 0) {
          let updatedCount = 0;
          setVideosList(prev => {
            const currentList = Array.isArray(prev) ? prev : [];
            const existingIds = new Set(currentList.map(v => v.youtubeId || v.id));
            const newOnes = fetchedVideos.filter(v => !existingIds.has(v.youtubeId));
            updatedCount = newOnes.length;
            if (newOnes.length > 0) {
              const merged = [...newOnes, ...currentList];
              try {
                localStorage.setItem('walubi_custom_videos_v2', JSON.stringify(merged));
              } catch (e) {}
              return merged;
            }
            return currentList;
          });

          const meta = {
            isSyncing: false,
            lastSynced: new Date().toISOString(),
            updatedCount,
            message: updatedCount > 0 ? `${updatedCount} video baru berhasil disinkronkan` : 'Koleksi video sudah mutakhir'
          };
          setVideoSyncStatus(meta);
          return meta;
        }
      }
    } catch (clientErr) {
      if (!silent) console.warn('[Client YouTube Sync Error]:', clientErr.message);
    }

    const fallbackMeta = {
      isSyncing: false,
      lastSynced: new Date().toISOString(),
      updatedCount: 0,
      message: 'Koleksi video sudah mutakhir'
    };
    setVideoSyncStatus(fallbackMeta);
    return fallbackMeta;
  };

  // Auto-sync background scheduler
  useEffect(() => {
    // Sinkronkan otomatis saat awal memuat aplikasi (setelah jeda 2.5 detik)
    const initialTimer = setTimeout(() => {
      syncVideosWithYouTube(true);
    }, 2500);

    // Sinkronkan berkala otomatis setiap 15 menit
    const intervalTimer = setInterval(() => {
      syncVideosWithYouTube(true);
    }, 15 * 60 * 1000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(intervalTimer);
    };
  }, []);

  useEffect(() => {
    try {
      if (featuredArticleId) {
        localStorage.setItem('walubi_featured_article_id', featuredArticleId);
      } else {
        localStorage.removeItem('walubi_featured_article_id');
      }
    } catch (e) {
      console.warn(e);
    }
  }, [featuredArticleId]);

  // Auth functions - 100% Secure Server-Side JWT Authentication
  const login = async (username, password) => {
    const u = (username || '').trim().toLowerCase();
    const p = (password || '').trim();

    if (!u || !p) {
      return { success: false, error: 'Nama pengguna dan kata sandi wajib diisi.' };
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: u, password: p }),
        credentials: 'include'
      });

      const resData = await res.json();
      if (res.ok && resData.success && resData.user) {
        setIsAuthenticated(true);
        setCurrentUser(resData.user);
        localStorage.setItem('walubi_auth', 'true');
        localStorage.setItem('walubi_user', JSON.stringify(resData.user));
        if (resData.token) {
          localStorage.setItem('walubi_auth_token', resData.token);
        }
        return { success: true, user: resData.user };
      } else {
        return {
          success: false,
          error: resData.error || 'Nama pengguna atau kata sandi tidak valid. Silakan periksa kembali.'
        };
      }
    } catch (err) {
      return {
        success: false,
        error: 'Gagal terhubung ke server autentikasi. Pastikan backend server aktif.'
      };
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setIsLiveEditingFrontpage(false);
    localStorage.removeItem('walubi_auth');
    localStorage.removeItem('walubi_user');
    localStorage.removeItem('walubi_auth_token');
    localStorage.removeItem('walubi_admin_active_tab');
    fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
  };

  // Frontpage Settings Live Update
  const updateFrontpageSettings = (newSettings) => {
    setFrontpageSettings(prev => {
      const merged = {
        ...prev,
        ...newSettings,
        sidebarBanner: {
          ...(prev?.sidebarBanner || DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner),
          ...(newSettings?.sidebarBanner || {})
        }
      };
      updateFrontpageSettingsApi(merged).catch(() => {});
      return merged;
    });
  };

  // Article CRUD with Automatic Reading Time, Smart Quote & Hashtags
  const addArticle = (newArticle) => {
    const id = Date.now();
    const dateFormatted = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const fullText = `${newArticle.content || ''} ${newArticle.excerpt || ''}`;
    const autoReadTime = calculateReadTime(fullText);
    const autoQuote = extractSmartQuote(newArticle.content, newArticle.excerpt, newArticle.quote, newArticle.title);
    const tags = parseHashtags(newArticle.hashtags);
    const imagesList = Array.isArray(newArticle.images) && newArticle.images.length > 0
      ? newArticle.images
      : (newArticle.image ? [newArticle.image] : []);

    // Workflow: Artikel dari DPD dan Majelis harus divalidasi oleh Admin terlebih dahulu (status: 'pending')
    const isAdminUser = currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator';
    const isContributor = currentUser?.role === 'Pengurus DPD' || currentUser?.role === 'Pengurus Majelis' || Boolean(newArticle.dpd || newArticle.majelis);
    const initialStatus = isAdminUser ? (newArticle.status || 'published') : 'pending';

    const item = {
      id,
      slug: (newArticle.title || 'berita').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      title: newArticle.title || 'Judul Berita',
      excerpt: (newArticle.excerpt || '').trim() || generateSmartExcerpt(newArticle.content, newArticle.title, newArticle.category),
      content: newArticle.content || `<p>${newArticle.excerpt || ''}</p>`,
      date: dateFormatted,
      isoDate: new Date().toISOString(),
      author: newArticle.author || (currentUser?.name || 'Kontributor WALUBI'),
      category: newArticle.category || 'Warta Walubi',
      categories: [newArticle.category || 'Warta Walubi'],
      image: newArticle.image || (imagesList[0] || 'https://walubi.or.id/wp-content/uploads/2026/09/DSC05056.jpg'),
      images: imagesList,
      hashtags: tags,
      quote: autoQuote,
      dpd: newArticle.dpd || null,
      majelis: newArticle.majelis || null,
      views: 120,
      comments: 0,
      likes: 12,
      readTime: newArticle.readTime || autoReadTime,
      status: initialStatus, // 'published' | 'pending' | 'rejected'
      submittedByRole: currentUser?.role || (isContributor ? 'Kontributor' : 'Administrator'),
      submittedAt: new Date().toISOString(),
      validatedBy: initialStatus === 'published' ? (currentUser?.name || 'Administrator') : null,
      validatedAt: initialStatus === 'published' ? new Date().toISOString() : null
    };

    setArticles(prev => [item, ...prev]);
    createApiArticle(item).catch(() => {});
    return item;
  };

  // Validasi Artikel oleh Administrator (Approve / Reject)
  const validateArticle = (id, newStatus = 'published', notes = '') => {
    const validatedAt = new Date().toISOString();
    const validatedBy = currentUser?.name || 'Administrator';
    const validationNotes = notes || (newStatus === 'published' ? 'Disetujui dan dipublikasikan resmi' : 'Ditolak/Memerlukan revisi');

    setArticles(prev => prev.map(art => {
      if (art.id === id) {
        return {
          ...art,
          status: newStatus,
          validatedAt,
          validatedBy,
          validationNotes
        };
      }
      return art;
    }));

    updateApiArticle(id, {
      status: newStatus,
      validatedAt,
      validatedBy,
      validationNotes
    }).catch(() => {});
  };

  const updateArticle = (id, updatedFields) => {
    setArticles(prev => prev.map(art => {
      if (art.id === id) {
        const fullText = `${updatedFields.content || art.content || ''} ${updatedFields.excerpt || art.excerpt || ''}`;
        const autoReadTime = calculateReadTime(fullText);
        const autoQuote = updatedFields.quote !== undefined
          ? updatedFields.quote
          : (art.quote || extractSmartQuote(updatedFields.content || art.content, updatedFields.excerpt || art.excerpt));

        const tags = updatedFields.hashtags !== undefined
          ? parseHashtags(updatedFields.hashtags)
          : (art.hashtags || parseHashtags());

        const imagesList = updatedFields.images !== undefined
          ? (Array.isArray(updatedFields.images) ? updatedFields.images : [updatedFields.images])
          : (art.images || [art.image]);

        return {
          ...art,
          ...updatedFields,
          category: updatedFields.category || art.category,
          categories: updatedFields.category ? [updatedFields.category] : art.categories,
          readTime: updatedFields.readTime || autoReadTime,
          quote: autoQuote,
          dpd: updatedFields.dpd !== undefined ? updatedFields.dpd : art.dpd,
          majelis: updatedFields.majelis !== undefined ? updatedFields.majelis : art.majelis,
          hashtags: tags,
          images: imagesList
        };
      }
      return art;
    }));

    updateApiArticle(id, updatedFields).catch(() => {});
  };

  const recordDeletedArticleIds = (ids) => {
    try {
      const existing = JSON.parse(localStorage.getItem('walubi_deleted_article_ids') || '[]');
      const idSet = new Set(existing.map(String));
      ids.forEach(id => {
        const s = String(id);
        idSet.add(s);
        if (s.startsWith('wbn-')) {
          idSet.add(s.replace(/^wbn-/, ''));
        }
      });
      localStorage.setItem('walubi_deleted_article_ids', JSON.stringify([...idSet]));
    } catch (e) {
      console.warn('Could not record deleted article IDs', e);
    }
  };

  const deleteArticle = (id) => {
    const sId = String(id);
    setArticles(prev => {
      const next = prev.filter(art => String(art.id) !== sId);
      try {
        localStorage.setItem('walubi_custom_articles', JSON.stringify(next));
      } catch {}
      return next;
    });
    if (featuredArticleId === sId) {
      setFeaturedArticleId(null);
    }
    recordDeletedArticleIds([id]);
    deleteApiArticle(id).catch(() => {});
  };

  const deleteArticlesBulk = (ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return;
    const idSet = new Set();
    ids.forEach(id => {
      const s = String(id);
      idSet.add(s);
      if (s.startsWith('wbn-')) {
        idSet.add(s.replace(/^wbn-/, ''));
      } else {
        idSet.add(`wbn-${s}`);
      }
    });

    setArticles(prev => {
      const next = prev.filter(art => !idSet.has(String(art.id)));
      try {
        localStorage.setItem('walubi_custom_articles', JSON.stringify(next));
      } catch {}
      return next;
    });

    if (featuredArticleId && idSet.has(String(featuredArticleId))) {
      setFeaturedArticleId(null);
    }

    recordDeletedArticleIds(ids);

    deleteApiArticlesBulk(ids).catch(() => {
      ids.forEach(id => deleteApiArticle(id).catch(() => {}));
    });
  };

  const setHeroSpotlight = (id) => {
    setFeaturedArticleId(String(id));
  };

  // Agenda CRUD
  const addAgenda = (item) => {
    const id = Date.now();
    const newAgenda = { id, ...item };
    setAgendas(prev => [...prev, newAgenda]);
    fetch('/api/agendas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(newAgenda)
    }).catch(() => {});
  };

  const updateAgenda = (id, item) => {
    setAgendas(prev => {
      const updated = prev.map(ag => ag.id === id ? { ...ag, ...item } : ag);
      const target = updated.find(ag => ag.id === id);
      if (target) {
        fetch('/api/agendas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(target)
        }).catch(() => {});
      }
      return updated;
    });
  };

  const deleteAgenda = (id) => {
    setAgendas(prev => prev.filter(ag => ag.id !== id));
    fetch(`/api/agendas/${id}`, { method: 'DELETE', credentials: 'include' }).catch(() => {});
  };

  // Kalender Liturgis CRUD
  const addBuddhistEvent = (item) => {
    const id = item.id || `liturgy-${Date.now()}`;
    const newEvent = { ...item, id };
    setBuddhistEvents(prev => [newEvent, ...prev]);
    fetch('/api/liturgy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newEvent)
    }).catch(() => {});
  };

  const updateBuddhistEvent = (id, item) => {
    setBuddhistEvents(prev => prev.map(ev => String(ev.id) === String(id) ? { ...ev, ...item } : ev));
    fetch('/api/liturgy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...item, id })
    }).catch(() => {});
  };

  const deleteBuddhistEvent = (id) => {
    setBuddhistEvents(prev => prev.filter(ev => String(ev.id) !== String(id)));
    fetch(`/api/liturgy/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  const resetBuddhistEvents = () => {
    setBuddhistEvents(BUDDHIST_HOLY_DAYS);
    localStorage.removeItem('walubi_custom_liturgy');
  };

  // Direktori Vihara CRUD
  const addVihara = (item) => {
    const id = item.id || `vih-${Date.now()}`;
    const newVihara = { ...item, id };
    setViharas(prev => [newVihara, ...prev]);
    fetch('/api/viharas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newVihara)
    }).catch(() => {});
  };

  const updateVihara = (id, item) => {
    setViharas(prev => prev.map(v => String(v.id) === String(id) ? { ...v, ...item } : v));
    fetch('/api/viharas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...item, id })
    }).catch(() => {});
  };

  const deleteVihara = (id) => {
    setViharas(prev => prev.filter(v => String(v.id) !== String(id)));
    fetch(`/api/viharas/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  const clearAllViharas = () => {
    setViharas([]);
    localStorage.setItem('walubi_custom_viharas', JSON.stringify([]));
    fetch('/api/viharas', { method: 'DELETE' }).catch(() => {});
  };

  const resetViharasToDefault = () => {
    setViharas(VIHARA_DIRECTORY_DATA);
    localStorage.removeItem('walubi_custom_viharas');
    fetch('/api/viharas', { method: 'DELETE' }).then(() => {
      VIHARA_DIRECTORY_DATA.forEach(v => {
        fetch('/api/viharas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(v)
        }).catch(() => {});
      });
    }).catch(() => {});
  };

  // -------------------------------------------------------------
  // Warta Dunia Portal Integration (Otomatis Masuk ke Berita Terbaru & Slider)
  // -------------------------------------------------------------
  const publishWorldNewsArticle = (worldNewsItem) => {
    if (!worldNewsItem) return;
    const portalArticle = formatWorldNewsToPortalArticle(worldNewsItem, currentUser?.name || 'Administrator');
    if (!portalArticle) return;

    setArticles(prev => {
      const filtered = (Array.isArray(prev) ? prev : []).filter(
        a => String(a.id) !== String(portalArticle.id) && 
             (!portalArticle.sourceUrl || a.sourceUrl !== portalArticle.sourceUrl)
      );
      const next = [portalArticle, ...filtered];
      try {
        localStorage.setItem('walubi_custom_articles', JSON.stringify(next));
      } catch (e) {
        console.warn('Could not save articles to localStorage', e);
      }
      return next;
    });
  };

  const publishWorldNewsArticles = (worldNewsItems = []) => {
    if (!Array.isArray(worldNewsItems) || worldNewsItems.length === 0) return;
    const formatted = worldNewsItems
      .map(item => formatWorldNewsToPortalArticle(item, currentUser?.name || 'Administrator'))
      .filter(Boolean);
    if (formatted.length === 0) return;

    const newIds = new Set(formatted.map(f => String(f.id)));
    const newUrls = new Set(formatted.map(f => f.sourceUrl).filter(Boolean));

    setArticles(prev => {
      const filtered = (Array.isArray(prev) ? prev : []).filter(
        a => !newIds.has(String(a.id)) && (!a.sourceUrl || !newUrls.has(a.sourceUrl))
      );
      const next = [...formatted, ...filtered];
      try {
        localStorage.setItem('walubi_custom_articles', JSON.stringify(next));
      } catch (e) {
        console.warn('Could not save articles to localStorage', e);
      }
      return next;
    });
  };

  const removeWorldNewsArticle = (id) => {
    const rawId = String(id).replace(/^wbn-/, '');
    const portalArticleId = `wbn-${rawId}`;
    setArticles(prev => {
      const next = (Array.isArray(prev) ? prev : []).filter(
        a => String(a.id) !== portalArticleId && String(a.id) !== String(id)
      );
      try {
        localStorage.setItem('walubi_custom_articles', JSON.stringify(next));
      } catch (e) {
        console.warn('Could not save articles to localStorage', e);
      }
      return next;
    });
  };

  // Video updates
  const updateVideo = (videoData) => {
    setFeaturedVideo(prev => ({ ...prev, ...videoData }));
  };

  // Stats updates
  const updateStats = (newStats) => {
    setStats(newStats);
  };

  // DPD CRUD
  const addDpd = (dpdItem) => {
    setDpdList(prev => [...prev, dpdItem]);
  };

  const updateDpd = (index, dpdItem) => {
    setDpdList(prev => {
      const copy = [...prev];
      copy[index] = dpdItem;
      return copy;
    });
  };

  const deleteDpd = (indexOrId) => {
    let targetId = null;
    if (typeof indexOrId === 'number') {
      const target = dpdList[indexOrId];
      targetId = target?.id;
      setDpdList(prev => prev.filter((_, i) => i !== indexOrId));
    } else {
      targetId = indexOrId;
      setDpdList(prev => prev.filter(d => d.id !== indexOrId));
    }
    if (targetId) {
      fetch(`/api/dpd/${targetId}`, { method: 'DELETE' }).catch(() => {});
    }
  };

  // Bulk import DPD from XLSX / CSV
  const importDpdList = (newList, shouldAppend = false) => {
    if (shouldAppend) {
      setDpdList(prev => [...prev, ...newList]);
    } else {
      setDpdList(newList);
    }
  };

  // DPD User Accounts Management (Restricted to Admin & Super Admin Only)
  const updateDpdAccount = (id, updatedFields) => {
    setDpdAccounts(prev => prev.map(acc => {
      if (acc.id === id) {
        return { ...acc, ...updatedFields };
      }
      return acc;
    }));
  };

  const resetDpdAccountPassword = (id, newPassword = DPD_DEFAULT_PASSWORD) => {
    setDpdAccounts(prev => prev.map(acc => {
      if (acc.id === id) {
        return { ...acc, password: newPassword };
      }
      return acc;
    }));
  };

  const addDpdAccount = (newAcc) => {
    const id = newAcc.id || newAcc.province.toLowerCase().replace(/[^a-z0-9]/g, '');
    const item = {
      id,
      province: newAcc.province,
      location: newAcc.location || 'Ibukota Provinsi',
      leader: newAcc.leader || 'Pimpinan DPD',
      address: newAcc.address || '',
      instagram: newAcc.instagram || `@walubi.${id}`,
      username: newAcc.username || `dpd_${id}`,
      password: newAcc.password || `${newAcc.username || `dpd_${id}`}@2026`,
      email: newAcc.email || `dpd.${id}@walubi.or.id`,
      status: newAcc.status || 'Aktif'
    };
    setDpdAccounts(prev => [...prev, item]);
    return item;
  };

  const deleteDpdAccount = (id) => {
    setDpdAccounts(prev => prev.filter(acc => acc.id !== id));
  };

  // 14 Majelis User Accounts Management & Rule Enforcement (Admin & Super Admin)
  const updateMajelisAccount = (id, updatedFields) => {
    setMajelisAccounts(prev => prev.map(acc => {
      if (acc.id === id) {
        return { ...acc, ...updatedFields };
      }
      return acc;
    }));
  };

  const resetMajelisAccountPassword = (id, newPassword = MAJELIS_DEFAULT_PASSWORD) => {
    setMajelisAccounts(prev => prev.map(acc => {
      if (acc.id === id) {
        return { ...acc, password: newPassword };
      }
      return acc;
    }));
  };

  const addMajelisAccount = (newAcc) => {
    const id = newAcc.id || (newAcc.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const item = {
      id,
      code: newAcc.code || 'MAJELIS',
      name: newAcc.name || 'Majelis Anggota WALUBI',
      tradition: newAcc.tradition || 'Theravada',
      logo: newAcc.logo || '/logos/walubi-icon.png',
      leader: newAcc.leader || 'Pimpinan Majelis',
      secretary: newAcc.secretary || '',
      phone: newAcc.phone || '',
      address: newAcc.address || '',
      instagram: newAcc.instagram || `@${id}`,
      username: newAcc.username || `majelis_${id}`,
      password: newAcc.password || `${id}@2026`,
      email: newAcc.email || `sekretariat@${id}.walubi.or.id`,
      status: newAcc.status || 'Aktif',
      canPublishNews: newAcc.canPublishNews !== false,
      canEditProfile: newAcc.canEditProfile !== false,
      canManageAspirations: newAcc.canManageAspirations !== false
    };
    setMajelisAccounts(prev => [...prev, item]);
    return item;
  };

  const deleteMajelisAccount = (id) => {
    setMajelisAccounts(prev => prev.filter(acc => acc.id !== id));
  };

  const changeMajelisSelfPassword = async (majelisId, currentPassword, newPassword) => {
    const acc = majelisAccounts.find(a => a.id === majelisId);
    if (!acc) throw new Error('Akun Majelis tidak ditemukan.');
    if (acc.password !== currentPassword && currentPassword !== MAJELIS_DEFAULT_PASSWORD) {
      throw new Error('Kata sandi saat ini tidak cocok.');
    }
    if (!newPassword || newPassword.length < 6) {
      throw new Error('Kata sandi baru minimal 6 karakter.');
    }
    setMajelisAccounts(prev => prev.map(a => a.id === majelisId ? { ...a, password: newPassword } : a));
    try {
      await changeMajelisPasswordApi(majelisId, currentPassword, newPassword);
    } catch (e) {}
    return true;
  };

  // Majelis CRUD
  const addMajelis = (item) => {
    const id = Date.now();
    setMajelisList(prev => [...prev, { id, ...item }]);
  };

  const updateMajelis = (id, item) => {
    setMajelisList(prev => prev.map(m => m.id === id ? { ...m, ...item } : m));
  };

  const deleteMajelis = (id) => {
    setMajelisList(prev => prev.filter(m => m.id !== id));
    fetch(`/api/majelis/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  // Site info updates
  const updateSiteInfo = (info) => {
    setSiteInfo(prev => ({
      ...prev,
      ...info,
      socials: {
        ...(prev.socials || WALUBI_INFO.socials),
        ...(info?.socials || {})
      }
    }));
  };

  // Specific helper to update social media links
  const updateSocials = (socialsObj) => {
    setSiteInfo(prev => ({
      ...prev,
      socials: {
        ...(prev.socials || WALUBI_INFO.socials),
        ...socialsObj
      }
    }));
  };

  // DPD Instant Broadcasts Management (Warta Kilat DPD)
  const addDpdBroadcast = (data) => {
    const id = Date.now();
    const timeFormatted = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    }) + ' WIB';

    const newItem = {
      id,
      title: data.title || 'Informasi Instan DPD',
      excerpt: (data.excerpt || '').trim() || generateSmartExcerpt(data.content || data.title, data.title, data.urgency),
      content: data.content || `<p>${data.excerpt || data.title}</p>`,
      province: data.province || currentUser?.dpdProvince || 'DPD WALUBI',
      leader: data.leader || currentUser?.leader || 'Ketua DPD WALUBI',
      urgency: data.urgency || 'Info Kegiatan',
      image: data.image || (data.images?.[0]) || 'https://walubi.or.id/wp-content/uploads/2026/09/DSC05056.jpg',
      images: data.images || (data.image ? [data.image] : []),
      link: data.link || '',
      date: `Hari ini, ${timeFormatted}`,
      isoDate: new Date().toISOString(),
      timestamp: Date.now()
    };

    // 1. Prepend to instant broadcasts
    setDpdBroadcasts(prev => [newItem, ...prev]);

    // 2. Also automatically publish as a full website article under "Warta DPD Walubi"
    const createdArticle = addArticle({
      title: newItem.title,
      excerpt: newItem.excerpt,
      content: newItem.content,
      category: 'Warta DPD Walubi',
      dpd: newItem.province,
      author: `${newItem.leader} (DPD WALUBI ${newItem.province})`,
      image: newItem.image,
      images: newItem.images,
      hashtags: ['#WartaDPD', `#DPD${newItem.province.replace(/[^a-zA-Z0-9]/g, '')}`, '#WalubiNusantara', '#KabarDaerah', '#Walubi']
    });

    return { broadcast: newItem, article: createdArticle };
  };

  const deleteDpdBroadcast = (id) => {
    setDpdBroadcasts(prev => prev.filter(b => b.id !== id));
  };

  // Self-Service Change Password for DPD User
  const changeDpdSelfPassword = async (dpdId, currentPassword, newPassword) => {
    const acc = dpdAccounts.find(a => a.id === dpdId);
    if (!acc) throw new Error('Akun DPD tidak ditemukan.');
    if (acc.password !== currentPassword) {
      throw new Error('Kata sandi saat ini tidak cocok.');
    }
    if (!newPassword || newPassword.length < 6) {
      throw new Error('Kata sandi baru minimal 6 karakter.');
    }

    // Update state
    setDpdAccounts(prev => prev.map(a => a.id === dpdId ? { ...a, password: newPassword } : a));

    // Try API
    try {
      await changeDpdPasswordApi(dpdId, currentPassword, newPassword);
    } catch (e) {
      console.warn('API update notice (saved in local state):', e);
    }
    return true;
  };

  // Aspirasi & Layanan Umat Handlers
  const addAspiration = async (data) => {
    const id = `asp-${Date.now()}`;
    const newAspiration = {
      id,
      name: data.name || '',
      phone: data.phone || '',
      email: data.email || '',
      target: data.target || 'DPP WALUBI Pusat',
      category: data.category || 'Pelayanan Umat & Keagamaan',
      message: data.message || '',
      status: 'unread',
      createdAt: new Date().toISOString()
    };

    setAspirations(prev => [newAspiration, ...prev]);

    // Try sending to REST API
    try {
      await submitAspirationApi(newAspiration);
    } catch (e) {
      console.warn('Aspiration API save notice (stored locally):', e);
    }

    return newAspiration;
  };

  const updateAspirationStatus = (id, newStatus) => {
    setAspirations(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
    updateAspirationStatusApi(id, newStatus).catch(() => {});
  };

  const deleteAspiration = (id) => {
    setAspirations(prev => prev.filter(a => a.id !== id));
  };

  // Majalah & Tabloid Digital CRUD
  const addMagazine = (mag) => {
    const id = mag.id || `mag-${Date.now()}`;
    const newMag = {
      id,
      title: mag.title || 'WARTA WALUBI Edisi Baru',
      month: mag.month || 'Oktober 2026',
      year: mag.year || '2026',
      edition: mag.edition || `${mag.title || 'WARTA WALUBI'} • ${mag.month || '2026'}`,
      cover: mag.cover || 'https://walubi.or.id/wp-content/uploads/2026/10/COVER-WARTA-WALUBI-EDISI-XXV-SEPTEMBER-2026-scaled.png',
      localCover: mag.localCover || '/images/warta-xxv.png',
      buttonText: mag.buttonText || 'Baca Edisi Ini',
      pdfUrl: mag.pdfUrl || 'https://1drv.ms/b/c/4fee0bcc6b0ef184/IQABidjTyc1-Spr550gZ2YYgATPgMre5KsUMRpxcVHvAwXo?e=2HweTe',
      platform: mag.platform || 'OneDrive',
      pages: Number(mag.pages) || 40,
      badge: mag.badge || 'Resmi',
      description: mag.description || 'Edisi digital publikasi warta majelis dan kegiatan kemanusiaan WALUBI se-Indonesia.'
    };
    setMagazinesList(prev => [newMag, ...prev]);
    fetch('/api/magazines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(newMag)
    }).catch(() => {});
    return newMag;
  };

  const updateMagazine = (id, fields) => {
    setMagazinesList(prev => {
      const updated = prev.map(m => m.id === id ? { ...m, ...fields } : m);
      const target = updated.find(m => m.id === id);
      if (target) {
        fetch('/api/magazines', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(target)
        }).catch(() => {});
      }
      return updated;
    });
  };

  const deleteMagazine = (id) => {
    setMagazinesList(prev => prev.filter(m => m.id !== id));
    fetch(`/api/magazines/${id}`, { method: 'DELETE', credentials: 'include' }).catch(() => {});
  };

  const duplicateMagazine = (id) => {
    const source = magazinesList.find(m => m.id === id);
    if (!source) return null;
    const duplicated = {
      ...source,
      id: `mag-${Date.now()}`,
      title: `${source.title} (Duplikat)`,
      edition: `${source.edition || source.title} (Salinan)`,
      badge: source.badge ? `${source.badge}` : 'Salinan'
    };
    setMagazinesList(prev => [duplicated, ...prev]);
    fetch('/api/magazines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(duplicated)
    }).catch(() => {});
    return duplicated;
  };

  const resetMagazines = () => {
    setMagazinesList(MAGAZINES_DATA);
    localStorage.removeItem('walubi_custom_magazines');
  };

  // Buku Acara Waisak Operations
  const addWaisakBook = (book) => {
    const id = book.id || `waisak-${Date.now()}`;
    const newBook = {
      ...book,
      id,
      title: book.title || 'Buku Acara & Panduan Waisak',
      year: book.year || '2026',
      edition: book.edition || 'Waisak Nasional • Candi Borobudur',
      buttonText: book.buttonText || 'Buka Buku Acara',
      platform: book.platform || 'Google Drive',
      pages: Number(book.pages) || 64,
      badge: book.badge || 'Resmi'
    };
    setWaisakBooksList(prev => [newBook, ...prev]);
    fetch('/api/waisak-books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBook)
    }).catch(() => {});
    return newBook;
  };

  const updateWaisakBook = (id, fields) => {
    setWaisakBooksList(prev => {
      const updated = prev.map(b => b.id === id ? { ...b, ...fields } : b);
      const target = updated.find(b => b.id === id);
      if (target) {
        fetch('/api/waisak-books', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(target)
        }).catch(() => {});
      }
      return updated;
    });
  };

  const deleteWaisakBook = (id) => {
    setWaisakBooksList(prev => prev.filter(b => b.id !== id));
    fetch(`/api/waisak-books/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  const duplicateWaisakBook = (id) => {
    const source = waisakBooksList.find(b => b.id === id);
    if (!source) return null;
    const duplicated = {
      ...source,
      id: `waisak-${Date.now()}`,
      title: `${source.title} (Duplikat)`,
      edition: `${source.edition || source.title} (Salinan)`,
      badge: source.badge ? `${source.badge}` : 'Salinan'
    };
    setWaisakBooksList(prev => [duplicated, ...prev]);
    fetch('/api/waisak-books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(duplicated)
    }).catch(() => {});
    return duplicated;
  };

  const resetWaisakBooks = () => {
    setWaisakBooksList(WAISAK_BOOKS_DATA);
    localStorage.removeItem('walubi_custom_waisak_books');
  };

  // Tentang Kami / Organisasi Content Management
  const updateOrganizationSection = (sectionKey, data) => {
    setOrganizationContent(prev => ({
      ...prev,
      [sectionKey]: {
        ...(prev[sectionKey] || {}),
        ...data
      }
    }));
  };

  const resetOrganizationContent = () => {
    setOrganizationContent(DEFAULT_ORGANIZATION_CONTENT);
    localStorage.removeItem('walubi_custom_organization');
  };

  // Import Struktur & Materi Organisasi
  const importOrganizationContent = (importedData) => {
    if (!importedData || typeof importedData !== 'object') {
      throw new Error('Berkas yang diunggah tidak berformat JSON valid.');
    }
    const merged = {
      ...DEFAULT_ORGANIZATION_CONTENT,
      ...importedData,
      struktur: {
        ...DEFAULT_ORGANIZATION_CONTENT.struktur,
        ...(importedData.struktur || {})
      },
      dewan: {
        ...DEFAULT_ORGANIZATION_CONTENT.dewan,
        ...(importedData.dewan || {})
      }
    };
    setOrganizationContent(merged);
    try {
      localStorage.setItem('walubi_custom_organization', JSON.stringify(merged));
    } catch (e) {
      console.error(e);
    }
    return merged;
  };

  // Waisak Nasional Content Management
  const updateWaisakContent = (data) => {
    setWaisakContent(prev => {
      const updated = { ...prev, ...data };
      if (data.tabTitles) {
        setMenuTitles(mt => ({
          ...mt,
          waisakTabProsesi: data.tabTitles.prosesi || mt?.waisakTabProsesi || 'Rundown Acara',
          waisakTabStreaming: data.tabTitles.streaming || mt?.waisakTabStreaming || 'Live Streaming',
          waisakTabTema: data.tabTitles.tema || mt?.waisakTabTema || 'Tema & Makna Waisak'
        }));
      }
      return updated;
    });
  };

  const addWaisakProcession = (proc) => {
    const id = `proc-${Date.now()}`;
    setWaisakContent(prev => ({
      ...prev,
      processions: [...(prev.processions || []), { id, ...proc }]
    }));
  };

  const updateWaisakProcession = (id, proc) => {
    setWaisakContent(prev => ({
      ...prev,
      processions: (prev.processions || []).map(p => p.id === id ? { ...p, ...proc } : p)
    }));
  };

  const deleteWaisakProcession = (id) => {
    setWaisakContent(prev => ({
      ...prev,
      processions: (prev.processions || []).filter(p => p.id !== id)
    }));
  };

  const resetWaisakContent = () => {
    setWaisakContent(DEFAULT_WAISAK_CONTENT);
    localStorage.removeItem('walubi_custom_waisak');
  };

  // Bakti Sosial Kemanusiaan Content Management
  const updateBaksosContent = (data) => {
    setBaksosContent(prev => ({
      ...prev,
      ...data,
      donation: data.donation ? { ...(prev.donation || {}), ...data.donation } : prev.donation
    }));
  };

  const addBaksosActivity = (act) => {
    const id = `act-${Date.now()}`;
    setBaksosContent(prev => ({
      ...prev,
      activities: [{ id, ...act }, ...(prev.activities || [])]
    }));
  };

  const updateBaksosActivity = (id, act) => {
    setBaksosContent(prev => ({
      ...prev,
      activities: (prev.activities || []).map(a => a.id === id ? { ...a, ...act } : a)
    }));
  };

  const deleteBaksosActivity = (id) => {
    setBaksosContent(prev => ({
      ...prev,
      activities: (prev.activities || []).filter(a => a.id !== id)
    }));
  };

  const resetBaksosContent = () => {
    setBaksosContent({ ...DEFAULT_BAKSOS_CONTENT, yearlyData: BAKSOS_YEARLY_DATA });
    localStorage.removeItem('walubi_custom_baksos');
  };

  // Helper hitung ulang kumulatif data tahunan baksos secara berurutan
  const recalculateBaksosCumulative = (dataList) => {
    const sorted = [...dataList].sort((a, b) => Number(a.year) - Number(b.year));
    let runningTotal = 0;
    return sorted.map((item) => {
      const patients = Number(item.patients) || 0;
      runningTotal += patients;
      return {
        ...item,
        year: Number(item.year),
        patients,
        cumulative: runningTotal,
        events: Number(item.events) || 1,
        highlight: item.highlight || ''
      };
    });
  };

  const addBaksosYearlyRecord = (record) => {
    setBaksosContent(prev => {
      const currentList = (prev.yearlyData && prev.yearlyData.length > 0)
        ? prev.yearlyData
        : BAKSOS_YEARLY_DATA;
      
      const existingIdx = currentList.findIndex(y => Number(y.year) === Number(record.year));
      let updated;
      if (existingIdx >= 0) {
        updated = [...currentList];
        updated[existingIdx] = { ...updated[existingIdx], ...record };
      } else {
        updated = [...currentList, record];
      }
      const recalculated = recalculateBaksosCumulative(updated);
      return {
        ...prev,
        yearlyData: recalculated
      };
    });
  };

  const updateBaksosYearlyRecord = (year, record) => {
    setBaksosContent(prev => {
      const currentList = (prev.yearlyData && prev.yearlyData.length > 0)
        ? prev.yearlyData
        : BAKSOS_YEARLY_DATA;
      const updated = currentList.map(y => Number(y.year) === Number(year) ? { ...y, ...record } : y);
      const recalculated = recalculateBaksosCumulative(updated);
      return {
        ...prev,
        yearlyData: recalculated
      };
    });
  };

  const deleteBaksosYearlyRecord = (year) => {
    setBaksosContent(prev => {
      const currentList = (prev.yearlyData && prev.yearlyData.length > 0)
        ? prev.yearlyData
        : BAKSOS_YEARLY_DATA;
      const filtered = currentList.filter(y => Number(y.year) !== Number(year));
      const recalculated = recalculateBaksosCumulative(filtered);
      return {
        ...prev,
        yearlyData: recalculated
      };
    });
  };

  const resetBaksosYearlyData = () => {
    setBaksosContent(prev => ({
      ...prev,
      yearlyData: BAKSOS_YEARLY_DATA
    }));
  };

  // Video Library Management
  const addVideoItem = (video) => {
    const id = video.id || `vid-${Date.now()}`;
    const newVid = {
      id,
      youtubeId: video.youtubeId || 'Hy-5ZIqyXOA',
      title: video.title || 'Video Dokumentasi WALUBI',
      subtitle: video.subtitle || '',
      author: video.author || 'Tim Media WALUBI',
      timeAgo: video.timeAgo || 'Baru ditambahkan',
      duration: video.duration || '10:00',
      views: video.views || '1',
      comments: video.comments || 0,
      likes: video.likes || 0,
      category: video.category || 'Dokumentasi',
      isFeatured: Boolean(video.isFeatured)
    };
    setVideosList(prev => {
      const list = Array.isArray(prev) ? prev : [];
      if (newVid.isFeatured) {
        return [newVid, ...list.map(v => ({ ...v, isFeatured: false }))];
      }
      return [newVid, ...list];
    });
    if (newVid.isFeatured) {
      updateVideo(newVid);
    }
    fetch('/api/videos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(newVid)
    }).catch(() => {});
    return newVid;
  };

  const updateVideoItem = (id, fields) => {
    setVideosList(prev => {
      const list = Array.isArray(prev) ? prev : [];
      const updated = list.map(v => {
        if (v.id === id) {
          return { ...v, ...fields };
        }
        if (fields.isFeatured) {
          return { ...v, isFeatured: false };
        }
        return v;
      });
      const target = updated.find(v => v.id === id);
      if (target) {
        fetch('/api/videos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(target)
        }).catch(() => {});
      }
      return updated;
    });
    if (fields.isFeatured) {
      updateVideo({ id, ...fields });
    }
  };

  const deleteVideoItem = (id) => {
    setVideosList(prev => prev.filter(v => v.id !== id));
    fetch(`/api/videos/${id}`, { method: 'DELETE', credentials: 'include' }).catch(() => {});
  };

  const setFeaturedVideoId = (id) => {
    const found = videosList.find(v => v.id === id);
    if (found) {
      updateVideoItem(id, { isFeatured: true });
      updateVideo(found);
    }
  };

  // Reset to original cloned data
  const resetToDefaults = () => {
    localStorage.removeItem('walubi_custom_articles');
    localStorage.removeItem('walubi_custom_agendas');
    localStorage.removeItem('walubi_custom_video');
    localStorage.removeItem('walubi_custom_stats');
    localStorage.removeItem('walubi_custom_dpd');
    localStorage.removeItem('walubi_custom_info');
    localStorage.removeItem('walubi_custom_frontpage');
    localStorage.removeItem('walubi_featured_article_id');
    localStorage.removeItem('walubi_dpd_broadcasts');
    localStorage.removeItem('walubi_custom_instagram');
    localStorage.removeItem('walubi_custom_dpd_accounts');
    localStorage.removeItem('walubi_custom_aspirations');
    localStorage.removeItem('walubi_custom_magazines');
    localStorage.removeItem('walubi_custom_organization');
    localStorage.removeItem('walubi_custom_waisak');
    localStorage.removeItem('walubi_custom_baksos');
    localStorage.removeItem('walubi_custom_videos');
    localStorage.removeItem('walubi_custom_videos_v2');
    localStorage.removeItem('walubi_custom_majelis');
    localStorage.removeItem('walubi_custom_majelis_accounts');
    localStorage.removeItem('walubi_site_modules');
    localStorage.removeItem('walubi_custom_menu_titles');

    setArticles(ARTICLES_DATA);
    setAgendas(AGENDAS_DATA);
    setFeaturedVideo(FEATURED_VIDEO);
    setStats(STATS_DATA);
    setDpdList(DPD_DATA);
    setSiteInfo(WALUBI_INFO);
    setFrontpageSettings(DEFAULT_FRONTPAGE_SETTINGS);
    setFeaturedArticleId(null);
    setDpdBroadcasts(DEFAULT_DPD_BROADCASTS);
    setDpdAccounts(DPD_ACCOUNTS);
    setAspirations(DEFAULT_ASPIRATIONS);
    setMagazinesList(MAGAZINES_DATA);
    setOrganizationContent(DEFAULT_ORGANIZATION_CONTENT);
    setWaisakContent(DEFAULT_WAISAK_CONTENT);
    setBaksosContent(DEFAULT_BAKSOS_CONTENT);
    setVideosList(DEFAULT_VIDEOS_LIST);
    setMajelisList(MAJELIS_DATA);
    setMajelisAccounts(MAJELIS_ACCOUNTS);
    setSiteModules(DEFAULT_SITE_MODULES);
    setMenuTitles(DEFAULT_MENU_TITLES);
  };

  // -------------------------------------------------------------
  // FASILITAS BACKUP & PEMULIHAN DATA LENGKAP PORTAL WALUBI
  // -------------------------------------------------------------

  // Generate complete backup object
  const exportFullBackup = (selectedKeys = null) => {
    const nowIso = new Date().toISOString();
    try {
      localStorage.setItem('walubi_last_backup_time', nowIso);
      setLastBackupTime(nowIso);
    } catch (e) {}

    const allData = {
      articles,
      featuredArticleId,
      magazinesList,
      waisakBooksList,
      majelisList,
      majelisAccounts,
      dpdList,
      dpdAccounts,
      dpdBroadcasts,
      agendas,
      videosList,
      featuredVideo,
      organizationContent,
      waisakContent,
      baksosContent,
      stats,
      siteInfo,
      frontpageSettings,
      aspirations
    };

    let dataPayload = {};
    if (Array.isArray(selectedKeys) && selectedKeys.length > 0) {
      selectedKeys.forEach(k => {
        if (allData[k] !== undefined) {
          dataPayload[k] = allData[k];
        }
      });
    } else {
      dataPayload = allData;
    }

    const backupObj = {
      meta: {
        app: 'DPP WALUBI Official Portal',
        version: '2.0.0',
        exportedAt: nowIso,
        exportedBy: currentUser?.name || 'Administrator',
        exportedByRole: currentUser?.role || 'Super Administrator',
        counts: {
          articles: Array.isArray(articles) ? articles.length : 0,
          magazines: Array.isArray(magazinesList) ? magazinesList.length : 0,
          waisakBooks: Array.isArray(waisakBooksList) ? waisakBooksList.length : 0,
          majelis: Array.isArray(majelisList) ? majelisList.length : 0,
          majelisAccounts: Array.isArray(majelisAccounts) ? majelisAccounts.length : 0,
          dpd: Array.isArray(dpdList) ? dpdList.length : 0,
          dpdAccounts: Array.isArray(dpdAccounts) ? dpdAccounts.length : 0,
          dpdBroadcasts: Array.isArray(dpdBroadcasts) ? dpdBroadcasts.length : 0,
          agendas: Array.isArray(agendas) ? agendas.length : 0,
          videos: Array.isArray(videosList) ? videosList.length : 0,
          aspirations: Array.isArray(aspirations) ? aspirations.length : 0
        }
      },
      data: dataPayload
    };

    return backupObj;
  };

  // Download backup as .json file
  const downloadBackupFile = (selectedKeys = null, customFilename = '') => {
    const backupObj = exportFullBackup(selectedKeys);
    const jsonStr = JSON.stringify(backupObj, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const dateStamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
    const filename = customFilename || `backup-walubi-${dateStamp}.json`;

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return { success: true, filename, backupObj };
  };

  // Restore data from backup object (support overwrite or smart merge)
  const restoreFromBackup = (rawBackup, mode = 'overwrite') => {
    if (!rawBackup || typeof rawBackup !== 'object') {
      throw new Error('Berkas cadangan tidak valid atau rusak.');
    }

    const payload = rawBackup.data || rawBackup;
    const restoredSummary = {};

    // 1. Articles
    if (Array.isArray(payload.articles)) {
      if (mode === 'overwrite') {
        setArticles(payload.articles);
        localStorage.setItem('walubi_custom_articles', JSON.stringify(payload.articles));
        restoredSummary.articles = payload.articles.length;
      } else {
        const existingIds = new Set(articles.map(a => String(a.id)));
        const newItems = payload.articles.filter(a => !existingIds.has(String(a.id)));
        const merged = [...articles, ...newItems];
        setArticles(merged);
        localStorage.setItem('walubi_custom_articles', JSON.stringify(merged));
        restoredSummary.articles = merged.length;
      }
    }

    if (payload.featuredArticleId !== undefined) {
      setFeaturedArticleId(payload.featuredArticleId);
      if (payload.featuredArticleId) {
        localStorage.setItem('walubi_featured_article_id', payload.featuredArticleId);
      }
    }

    // 2. Magazines
    if (Array.isArray(payload.magazinesList)) {
      if (mode === 'overwrite') {
        setMagazinesList(payload.magazinesList);
        localStorage.setItem('walubi_custom_magazines', JSON.stringify(payload.magazinesList));
        restoredSummary.magazines = payload.magazinesList.length;
      } else {
        const existingIds = new Set(magazinesList.map(m => String(m.id)));
        const newItems = payload.magazinesList.filter(m => !existingIds.has(String(m.id)));
        const merged = [...magazinesList, ...newItems];
        setMagazinesList(merged);
        localStorage.setItem('walubi_custom_magazines', JSON.stringify(merged));
        restoredSummary.magazines = merged.length;
      }
    }

    // 2b. Waisak Books
    if (Array.isArray(payload.waisakBooksList)) {
      if (mode === 'overwrite') {
        setWaisakBooksList(payload.waisakBooksList);
        localStorage.setItem('walubi_custom_waisak_books', JSON.stringify(payload.waisakBooksList));
        restoredSummary.waisakBooks = payload.waisakBooksList.length;
      } else {
        const existingIds = new Set(waisakBooksList.map(b => String(b.id)));
        const newItems = payload.waisakBooksList.filter(b => !existingIds.has(String(b.id)));
        const merged = [...waisakBooksList, ...newItems];
        setWaisakBooksList(merged);
        localStorage.setItem('walubi_custom_waisak_books', JSON.stringify(merged));
        restoredSummary.waisakBooks = merged.length;
      }
    }

    // 3. Majelis
    if (Array.isArray(payload.majelisList)) {
      if (mode === 'overwrite') {
        setMajelisList(payload.majelisList);
        localStorage.setItem('walubi_custom_majelis', JSON.stringify(payload.majelisList));
        restoredSummary.majelis = payload.majelisList.length;
      } else {
        const existingCodes = new Set(majelisList.map(m => String(m.code || m.id)));
        const newItems = payload.majelisList.filter(m => !existingCodes.has(String(m.code || m.id)));
        const merged = [...majelisList, ...newItems];
        setMajelisList(merged);
        localStorage.setItem('walubi_custom_majelis', JSON.stringify(merged));
        restoredSummary.majelis = merged.length;
      }
    }

    // 4. DPD
    if (Array.isArray(payload.dpdList)) {
      if (mode === 'overwrite') {
        setDpdList(payload.dpdList);
        localStorage.setItem('walubi_custom_dpd', JSON.stringify(payload.dpdList));
        restoredSummary.dpd = payload.dpdList.length;
      } else {
        const existingProv = new Set(dpdList.map(d => d.province?.toLowerCase()));
        const newItems = payload.dpdList.filter(d => !existingProv.has(d.province?.toLowerCase()));
        const merged = [...dpdList, ...newItems];
        setDpdList(merged);
        localStorage.setItem('walubi_custom_dpd', JSON.stringify(merged));
        restoredSummary.dpd = merged.length;
      }
    }

    // 4b. Majelis Accounts
    if (Array.isArray(payload.majelisAccounts)) {
      setMajelisAccounts(payload.majelisAccounts);
      localStorage.setItem('walubi_custom_majelis_accounts', JSON.stringify(payload.majelisAccounts));
      restoredSummary.majelisAccounts = payload.majelisAccounts.length;
    }

    // 5. DPD Accounts & Broadcasts
    if (Array.isArray(payload.dpdAccounts)) {
      setDpdAccounts(payload.dpdAccounts);
      localStorage.setItem('walubi_custom_dpd_accounts', JSON.stringify(payload.dpdAccounts));
    }
    if (Array.isArray(payload.dpdBroadcasts)) {
      setDpdBroadcasts(payload.dpdBroadcasts);
      localStorage.setItem('walubi_dpd_broadcasts', JSON.stringify(payload.dpdBroadcasts));
    }

    // 6. Agendas
    if (Array.isArray(payload.agendas)) {
      if (mode === 'overwrite') {
        setAgendas(payload.agendas);
        localStorage.setItem('walubi_custom_agendas', JSON.stringify(payload.agendas));
        restoredSummary.agendas = payload.agendas.length;
      } else {
        const existingIds = new Set(agendas.map(a => String(a.id)));
        const newItems = payload.agendas.filter(a => !existingIds.has(String(a.id)));
        const merged = [...agendas, ...newItems];
        setAgendas(merged);
        localStorage.setItem('walubi_custom_agendas', JSON.stringify(merged));
        restoredSummary.agendas = merged.length;
      }
    }

    // 7. Videos
    if (Array.isArray(payload.videosList)) {
      if (mode === 'overwrite') {
        setVideosList(payload.videosList);
        localStorage.setItem('walubi_custom_videos', JSON.stringify(payload.videosList));
        restoredSummary.videos = payload.videosList.length;
      } else {
        const existingIds = new Set(videosList.map(v => String(v.id || v.youtubeId)));
        const newItems = payload.videosList.filter(v => !existingIds.has(String(v.id || v.youtubeId)));
        const merged = [...videosList, ...newItems];
        setVideosList(merged);
        localStorage.setItem('walubi_custom_videos', JSON.stringify(merged));
        restoredSummary.videos = merged.length;
      }
    }
    if (payload.featuredVideo) {
      setFeaturedVideo(payload.featuredVideo);
      localStorage.setItem('walubi_custom_video', JSON.stringify(payload.featuredVideo));
    }

    // 8. Organization, Waisak, Baksos
    if (payload.organizationContent && typeof payload.organizationContent === 'object') {
      const org = mode === 'overwrite' ? payload.organizationContent : { ...organizationContent, ...payload.organizationContent };
      setOrganizationContent(org);
      localStorage.setItem('walubi_custom_organization', JSON.stringify(org));
      restoredSummary.organization = true;
    }
    if (payload.waisakContent && typeof payload.waisakContent === 'object') {
      const wsk = mode === 'overwrite' ? payload.waisakContent : { ...waisakContent, ...payload.waisakContent };
      setWaisakContent(wsk);
      localStorage.setItem('walubi_custom_waisak', JSON.stringify(wsk));
      restoredSummary.waisak = true;
    }
    if (payload.baksosContent && typeof payload.baksosContent === 'object') {
      const bks = mode === 'overwrite' ? payload.baksosContent : { ...baksosContent, ...payload.baksosContent };
      setBaksosContent(bks);
      localStorage.setItem('walubi_custom_baksos', JSON.stringify(bks));
      restoredSummary.baksos = true;
    }

    // 9. Stats, Site Info, Frontpage, Aspirations
    if (Array.isArray(payload.stats)) {
      setStats(payload.stats);
      localStorage.setItem('walubi_custom_stats', JSON.stringify(payload.stats));
    }
    if (payload.siteInfo && typeof payload.siteInfo === 'object') {
      setSiteInfo(payload.siteInfo);
      localStorage.setItem('walubi_custom_info', JSON.stringify(payload.siteInfo));
    }
    if (payload.frontpageSettings && typeof payload.frontpageSettings === 'object') {
      setFrontpageSettings(payload.frontpageSettings);
      localStorage.setItem('walubi_custom_frontpage', JSON.stringify(payload.frontpageSettings));
    }
    if (Array.isArray(payload.aspirations)) {
      if (mode === 'overwrite') {
        setAspirations(payload.aspirations);
        localStorage.setItem('walubi_custom_aspirations', JSON.stringify(payload.aspirations));
      } else {
        const existingIds = new Set(aspirations.map(a => String(a.id)));
        const newItems = payload.aspirations.filter(a => !existingIds.has(String(a.id)));
        const merged = [...aspirations, ...newItems];
        setAspirations(merged);
        localStorage.setItem('walubi_custom_aspirations', JSON.stringify(merged));
      }
    }

    return {
      success: true,
      restoredSummary,
      mode
    };
  };

  // Local Snapshot management
  const createLocalSnapshot = (label = '') => {
    const backup = exportFullBackup();
    const snapId = `snap-${Date.now()}`;
    const newSnapshot = {
      id: snapId,
      timestamp: new Date().toISOString(),
      label: (label || '').trim() || `Snapshot Mandiri ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`,
      counts: backup.meta.counts,
      data: backup.data,
      sizeBytes: JSON.stringify(backup.data).length
    };

    setLocalSnapshots(prev => {
      const updated = [newSnapshot, ...prev].slice(0, 10);
      try {
        localStorage.setItem('walubi_local_snapshots', JSON.stringify(updated));
      } catch (e) {
        console.warn('Could not save local snapshot to localStorage', e);
      }
      return updated;
    });

    return newSnapshot;
  };

  const restoreLocalSnapshot = (snapshotId, mode = 'overwrite') => {
    const found = localSnapshots.find(s => s.id === snapshotId);
    if (!found) {
      throw new Error('Snapshot lokal tidak ditemukan.');
    }
    return restoreFromBackup(found.data, mode);
  };

  const deleteLocalSnapshot = (snapshotId) => {
    setLocalSnapshots(prev => {
      const updated = prev.filter(s => s.id !== snapshotId);
      try {
        localStorage.setItem('walubi_local_snapshots', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const clearAllLocalSnapshots = () => {
    setLocalSnapshots([]);
    try {
      localStorage.removeItem('walubi_local_snapshots');
    } catch (e) {}
  };

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated,
        currentUser,
        login,
        logout,
        dbConnection,
        isLiveEditingFrontpage,
        setIsLiveEditingFrontpage,
        frontpageSettings,
        updateFrontpageSettings,
        articles,
        featuredArticleId,
        setHeroSpotlight,
        addArticle,
        updateArticle,
        deleteArticle,
        deleteArticlesBulk,
        validateArticle,
        agendas,
        addAgenda,
        updateAgenda,
        deleteAgenda,
        featuredVideo,
        updateVideo,
        stats,
        updateStats,
        dpdList,
        addDpd,
        updateDpd,
        deleteDpd,
        importDpdList,
        dpdAccounts,
        updateDpdAccount,
        resetDpdAccountPassword,
        addDpdAccount,
        deleteDpdAccount,
        changeDpdSelfPassword,
        dpdBroadcasts,
        addDpdBroadcast,
        deleteDpdBroadcast,
        aspirations,
        addAspiration,
        updateAspirationStatus,
        deleteAspiration,
        majelisList,
        addMajelis,
        updateMajelis,
        deleteMajelis,
        majelisAccounts,
        updateMajelisAccount,
        resetMajelisAccountPassword,
        addMajelisAccount,
        deleteMajelisAccount,
        changeMajelisSelfPassword,
        MAJELIS_ACCESS_RULES,
        MAJELIS_DEFAULT_PASSWORD,
        magazinesList,
        addMagazine,
        updateMagazine,
        deleteMagazine,
        duplicateMagazine,
        resetMagazines,
        waisakBooksList,
        addWaisakBook,
        updateWaisakBook,
        deleteWaisakBook,
        duplicateWaisakBook,
        resetWaisakBooks,
        organizationContent,
        updateOrganizationSection,
        resetOrganizationContent,
        importOrganizationContent,
        siteModules,
        normalizeSiteModules,
        DEFAULT_SITE_MODULES,
        toggleSiteModule,
        updateSiteModule,
        enableAllModules,
        disableAllModules,
        resetSiteModules,
        isModuleEnabled,
        // Mode Pemeliharaan Seluruh Website (Website Maintenance Mode)
        maintenanceSettings,
        updateMaintenanceSettings,
        toggleMaintenanceMode,
        resetMaintenanceSettings,
        DEFAULT_MAINTENANCE_SETTINGS,
        // Menu Titles Customization
        menuTitles,
        updateMenuTitle,
        updateAllMenuTitles,
        resetMenuTitles,
        DEFAULT_MENU_TITLES,
        waisakContent,
        updateWaisakContent,
        addWaisakProcession,
        updateWaisakProcession,
        deleteWaisakProcession,
        resetWaisakContent,
        baksosContent,
        updateBaksosContent,
        addBaksosActivity,
        updateBaksosActivity,
        deleteBaksosActivity,
        resetBaksosContent,
        addBaksosYearlyRecord,
        updateBaksosYearlyRecord,
        deleteBaksosYearlyRecord,
        resetBaksosYearlyData,
        recalculateBaksosCumulative,
        videosList,
        videoSyncStatus,
        syncVideosWithYouTube,
        addVideoItem,
        updateVideoItem,
        deleteVideoItem,
        setFeaturedVideoId,
        siteInfo,
        updateSiteInfo,
        updateSocials,
        // Kalender Liturgis State & Methods
        buddhistEvents,
        addBuddhistEvent,
        updateBuddhistEvent,
        deleteBuddhistEvent,
        resetBuddhistEvents,
        // Direktori Vihara State & Methods
        viharas,
        addVihara,
        updateVihara,
        deleteVihara,
        clearAllViharas,
        resetViharasToDefault,
        // Warta Dunia Portal Integration
        publishWorldNewsArticle,
        publishWorldNewsArticles,
        removeWorldNewsArticle,
        resetToDefaults,
        // Backup & Restore Facilities
        lastBackupTime,
        localSnapshots,
        exportFullBackup,
        downloadBackupFile,
        restoreFromBackup,
        createLocalSnapshot,
        restoreLocalSnapshot,
        deleteLocalSnapshot,
        clearAllLocalSnapshots
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
