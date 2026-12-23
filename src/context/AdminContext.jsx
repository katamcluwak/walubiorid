import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react';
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
import { enrichDpdListWithOfficialPhotos } from '../data/dpdLeaderPhotos';
import { formatArticleDatePayload } from '../utils/articleDate';
import { formatArticleParagraphs } from '../utils/formatArticleContent';
import { DEFAULT_ARTICLE_IMAGE, DEFAULT_DHARMA_IMAGE, DEFAULT_MAGAZINE_COVER } from '../utils/defaultImages';
import { WAISAK_BOOKS_DATA, sortWaisakBooksByYear, parseWaisakBookYear } from '../data/waisakBooksData';
import {
  DEFAULT_ORGANIZATION_CONTENT,
  DEFAULT_WAISAK_CONTENT,
  DEFAULT_BAKSOS_CONTENT
} from '../data/defaultSiteContent';
import { BAKSOS_YEARLY_DATA } from '../data/baksosData';
import { DPD_ACCOUNTS, DPD_DEFAULT_PASSWORD } from '../data/dpdAccounts';
import { MAJELIS_ACCOUNTS, MAJELIS_DEFAULT_PASSWORD, MAJELIS_ACCESS_RULES } from '../data/majelisAccounts';
import {
  secureFetch,
  emitApiSyncError,
  checkServerHealth,
  changeDpdPasswordApi,
  changeMajelisPasswordApi,
  changeSelfPasswordApi,
  fetchStaffAccountsApi,
  createStaffAccountApi,
  updateStaffAccountApi,
  resetStaffAccountPasswordApi,
  deleteStaffAccountApi,
  fetchRolePermissionsApi,
  saveRolePermissionsApi,
  fetchDpdAccountsApi,
  saveDpdAccountApi,
  deleteDpdAccountApi,
  fetchMajelisAccountsApi,
  saveMajelisAccountApi,
  deleteMajelisAccountApi,
  impersonateAccountApi,
  resetAllAccountsApi,
  submitAspirationApi,
  syncAllApi,
  fetchApiArticles,
  fetchApiArticlesBundle,
  createApiArticle,
  updateApiArticle,
  deleteApiArticle,
  deleteApiArticlesBulk,
  archiveOldArticlesApi,
  archiveArticleApi,
  restoreArticleApi,
  updateSiteModulesApi,
  updateMenuTitlesApi,
  updateAspirationStatusApi,
  fetchMaintenanceApi,
  updateMaintenanceApi,
  fetchWorldBuddhistNewsApi,
  fetchFrontpageSettingsApi,
  updateFrontpageSettingsApi,
  fetchPublicTurnstileConfigApi,
  saveAdminTurnstileConfigApi
} from '../services/api';

function stripPlaintextAccountFields(list) {
  if (!Array.isArray(list)) return [];
  return list.map((acc) => {
    if (!acc || typeof acc !== 'object') return acc;
    const { password, tempPassword, passwordHash, ...safe } = acc;
    return safe;
  });
}
import { WORLD_BUDDHIST_ARTICLES } from '../data/worldBuddhistNewsData';
import { BUDDHIST_HOLY_DAYS } from '../data/buddhistLiturgyData';
import { VIHARA_DIRECTORY_DATA, matchesMajelis } from '../data/viharaDirectoryData';
import { DEFAULT_DPC_DATA } from '../data/dpcData';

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
  },
  tipitaka: {
    id: 'tipitaka',
    name: 'Kitab Suci Tipiṭaka (Pāḷi - Indonesia)',
    category: 'Kitab Suci & Kanonika',
    enabled: true,
    description: 'Kanon Tipitaka lengkap tiga keranjang (Vinaya, Sutta, Abhidhamma) dwibahasa Pali-Indonesia.'
  },
  vihara: {
    id: 'vihara',
    name: 'Direktori Rumah Ibadah & Vihara Majelis',
    category: 'Direktori Ibadah',
    enabled: true,
    description: 'Database terpadu Candi, Vihara, Klenteng, dan Cetiya se-Indonesia di bawah naungan 14 Majelis WALUBI.'
  },
  liturgi: {
    id: 'liturgi',
    name: 'Kalender Liturgis Buddhis (.ICS / Google)',
    category: 'Ibadah & Liturgi',
    enabled: true,
    description: 'Sinkronisasi jadwal Uposatha, purnama, dan peringatan hari suci ke Google Calendar & iCal.'
  },
  bukuWaisak: {
    id: 'bukuWaisak',
    name: 'Buku Panduan & Acara Waisak Borobudur',
    category: 'Publikasi Waisak',
    enabled: true,
    description: 'E-book resmi tata perayaan, prosesi, himne, dan panduan ziarah Waisak Nasional Borobudur.'
  },
  dhammapadaQuote: {
    id: 'dhammapadaQuote',
    name: 'Kutipan Suci Dhammapada Harian',
    category: 'Kutipan Suci',
    enabled: true,
    description: 'Widget renungan mutiara kebajikan 423 bait Dhammapada rotasi dinamis di halaman depan.'
  },
  search: {
    id: 'search',
    name: 'Pencarian Cerdas Global',
    category: 'Mesin Pencari Portal',
    enabled: true,
    description: 'Fitur pencarian pintar seluruh warta, majelis, vihara, naskah suci, dan arsip dokumen portal.'
  },
  topTicker: {
    id: 'topTicker',
    name: 'Kilas Berita Berjalan & Cuaca (Top Ticker)',
    category: 'Top Ticker',
    enabled: true,
    description: 'Pita informasi kilas warta berjalan, jam digital nasional, dan penanggalan lunar Buddhis.'
  },
  wartaDunia: {
    id: 'wartaDunia',
    name: 'Warta Buddhis Dunia & RSS Feed',
    category: 'Warta Internasional',
    enabled: true,
    description: 'Agregator liputan kegiatan komunitas Buddhis internasional dan sindikasi warta global.'
  },
  pwaInstall: {
    id: 'pwaInstall',
    name: 'Aplikasi Web Progresif (PWA & Offline)',
    category: 'PWA & Fitur Offline',
    enabled: true,
    description: 'Banner instalasi aplikasi ke layar utama (homescreen) serta cache data offline service worker.'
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
  majelis: 'Majelis',
  media: 'Media',
  beritaTerbaru: 'Berita Terbaru (Update Terkini)',
  wartaWalubi: 'Warta Walubi (Berita Utama)',
  wartaDpd: 'Warta DPD WALUBI',
  artikelDharma: 'Artikel Dharma & Edukasi',
  majalah: 'Majalah & Tabloid Digital',
  video: 'Video Dokumentasi',
  arsipBerita: 'Seluruh Arsip Berita',
  agenda: 'Agenda',
  baksos: 'Bakti Sosial',
  tipitaka: 'Tipiṭaka',
  waisak: 'WAISAK 2026',
  waisakTabProsesi: 'Rundown Acara',
  waisakTabStreaming: 'Live Streaming',
  waisakTabTema: 'Tema & Makna Waisak',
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

// Master Default Pengaturan Keamanan Anti-Bot Cloudflare Turnstile
export const DEFAULT_CLOUDFLARE_SETTINGS = {
  enabled: true, // On/Off switch
  mode: 'interactive', // 'interactive' (Manual Checkbox) | 'invisible' (Smart Managed)
  protectLogin: true, // Lindungi menu login
  protectAspirasi: true, // Lindungi form aspirasi umat
  siteKey: '', // Custom Cloudflare Turnstile Sitekey
  secretKey: '', // Custom Cloudflare Secret Key
  difficulty: 'normal', // 'normal' | 'strict'
  updatedAt: new Date().toISOString(),
  updatedBy: 'System'
};

// -------------------------------------------------------------
// DEFINISI & KONFIGURASI ROLE MANAGER (RBAC) WALUBI
// -------------------------------------------------------------

export const DEFAULT_ROLE_DEFINITIONS = [
  {
    id: 'superadmin',
    name: 'Super Administrator',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    description: 'Akses penuh dan absolut ke seluruh modul, manajemen peran, konfigurasi database, dan audit eksekutif portal.',
    isRoot: true,
    canManageRoles: true,
    canPublishDirectly: true,
    canManageAllModules: true
  },
  {
    id: 'admin',
    name: 'Administrator',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    description: 'Pengelolaan operasional harian website, moderasi seluruh konten warta, status modul On/Off, dan manajemen data vihara.',
    isRoot: false,
    canManageRoles: false,
    canPublishDirectly: true,
    canManageAllModules: true
  },
  {
    id: 'media',
    name: 'Tim Media WALUBI',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    description: 'Publikasi warta nasional, tabloid/majalah digital, video dokumentasi, agregasi warta dunia, dan buku panduan Waisak.',
    isRoot: false,
    canManageRoles: false,
    canPublishDirectly: true,
    canManageAllModules: false
  },
  {
    id: 'majelis',
    name: 'Pengurus Majelis',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    description: 'Pengelolaan profil majelis, direktori vihara binaan, publikasi warta majelis, dan respon aspirasi keagamaan.',
    isRoot: false,
    canManageRoles: false,
    canPublishDirectly: true,
    canManageAllModules: false
  },
  {
    id: 'dpd',
    name: 'Pengurus DPD',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    description: 'Pengelolaan informasi daerah provinsi, siaran warta DPD, agenda lokal, dan koordinasi kepengurusan daerah.',
    isRoot: false,
    canManageRoles: false,
    canPublishDirectly: true,
    canManageAllModules: false
  },
  {
    id: 'kontributor',
    name: 'Kontributor Berita',
    badgeColor: 'bg-gray-100 text-gray-800 border-gray-200',
    description: 'Pengusulan draf warta kegiatan kebajikan umat Buddha (memerlukan kurasi dan persetujuan redaksi sebelum tayang).',
    isRoot: false,
    canManageRoles: false,
    canPublishDirectly: false,
    canManageAllModules: false
  },
  {
    id: 'kcbi',
    name: 'Pengurus KCBI',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    description: 'Akses khusus DPP KCBI untuk menambah warta resmi KCBI dan mengelola berita mandiri.',
    isRoot: false,
    canManageRoles: false,
    canPublishDirectly: true,
    canManageAllModules: false
  }
];

export const DEFAULT_ROLE_PERMISSIONS = {
  'Super Administrator': {
    berita: true,
    majalah: true,
    dpd: true,
    majelis: true,
    aspirasi: true,
    organisasi: true,
    waisak: true,
    baksos: true,
    agenda: true,
    video: true,
    tipitaka: true,
    vihara: true,
    liturgi: true,
    bukuWaisak: true,
    dhammapadaQuote: true,
    search: true,
    topTicker: true,
    wartaDunia: true,
    pwaInstall: true
  },
  'Administrator': {
    berita: true,
    majalah: true,
    dpd: true,
    majelis: true,
    aspirasi: true,
    organisasi: true,
    waisak: true,
    baksos: true,
    agenda: true,
    video: true,
    tipitaka: true,
    vihara: true,
    liturgi: true,
    bukuWaisak: true,
    dhammapadaQuote: true,
    search: true,
    topTicker: true,
    wartaDunia: true,
    pwaInstall: true
  },
  'Tim Media WALUBI': {
    berita: true,
    majalah: true,
    dpd: false,
    majelis: false,
    aspirasi: false,
    organisasi: false,
    waisak: true,
    baksos: false,
    agenda: true,
    video: true,
    tipitaka: true,
    vihara: false,
    liturgi: true,
    bukuWaisak: true,
    dhammapadaQuote: true,
    search: true,
    topTicker: true,
    wartaDunia: true,
    pwaInstall: false
  },
  'Pengurus Majelis': {
    berita: true,
    majalah: false,
    dpd: false,
    majelis: true,
    aspirasi: true,
    organisasi: false,
    waisak: false,
    baksos: false,
    agenda: true,
    video: false,
    tipitaka: true,
    vihara: true,
    liturgi: true,
    bukuWaisak: false,
    dhammapadaQuote: false,
    search: true,
    topTicker: false,
    wartaDunia: false,
    pwaInstall: false
  },
  'Pengurus DPD': {
    berita: true,
    majalah: false,
    dpd: true,
    majelis: false,
    aspirasi: true,
    organisasi: false,
    waisak: false,
    baksos: false,
    agenda: true,
    video: false,
    tipitaka: false,
    vihara: false,
    liturgi: false,
    bukuWaisak: false,
    dhammapadaQuote: false,
    search: true,
    topTicker: false,
    wartaDunia: false,
    pwaInstall: false
  },
  'Kontributor Berita': {
    berita: true,
    majalah: false,
    dpd: false,
    majelis: false,
    aspirasi: false,
    organisasi: false,
    waisak: false,
    baksos: false,
    agenda: false,
    video: false,
    tipitaka: false,
    vihara: false,
    liturgi: false,
    bukuWaisak: false,
    dhammapadaQuote: true,
    search: true,
    topTicker: false,
    wartaDunia: false,
    pwaInstall: false
  }
};

export const DEFAULT_STAFF_USERS = [
  {
    id: 'usr-1',
    name: 'Administrator DPP WALUBI',
    username: 'admin',
    email: 'dppwalubi@gmail.com',
    role: 'Super Administrator',
    scope: 'Pusat (Nasional)',
    status: 'active',
    avatar: '/logos/walubi-icon.png',
    createdAt: '2024-01-01T08:00:00.000Z',
    lastLogin: '2026-11-13T10:45:00.000Z'
  },
  {
    id: 'usr-kcbi',
    name: 'DPP KCBI (Keluarga Cendekiawan Buddhis Indonesia)',
    username: 'kcbi',
    email: 'sekretariat@kcbi.walubi.or.id',
    role: 'Pengurus KCBI',
    scope: 'Badan Otonom / Cendekiawan',
    status: 'active',
    avatar: '/logos/walubi-icon.png',
    createdAt: '2026-11-30T10:52:00.000Z',
    lastLogin: null
  },
  {
    id: 'usr-2',
    name: 'Sekretariat Eksekutif DPP',
    username: 'sekretariat',
    email: 'sekretariat@walubi.or.id',
    role: 'Administrator',
    scope: 'Sekretariat Jenderal',
    status: 'active',
    avatar: '',
    createdAt: '2024-02-15T09:00:00.000Z',
    lastLogin: '2026-11-12T16:20:00.000Z'
  },
  {
    id: 'usr-3',
    name: 'Redaksi Warta & Majalah WALUBI',
    username: 'media_walubi',
    email: 'media@walubi.or.id',
    role: 'Tim Media WALUBI',
    scope: 'Biro Humas & Publikasi',
    status: 'active',
    avatar: '',
    createdAt: '2024-03-10T11:30:00.000Z',
    lastLogin: '2026-11-13T08:15:00.000Z'
  },
  {
    id: 'usr-4',
    name: 'Koordinator Majelis Agama Buddha',
    username: 'koordinator_majelis',
    email: 'majelis@walubi.or.id',
    role: 'Pengurus Majelis',
    scope: '14 Majelis Anggota',
    status: 'active',
    avatar: '',
    createdAt: '2024-04-05T14:00:00.000Z',
    lastLogin: '2026-11-11T13:40:00.000Z'
  },
  {
    id: 'usr-5',
    name: 'Koordinator Wilayah DPD WALUBI',
    username: 'koordinator_dpd',
    email: 'dpd@walubi.or.id',
    role: 'Pengurus DPD',
    scope: '34 DPD se-Indonesia',
    status: 'active',
    avatar: '',
    createdAt: '2024-05-20T10:00:00.000Z',
    lastLogin: '2026-11-10T09:12:00.000Z'
  },
  {
    id: 'usr-6',
    name: 'Kontributor Berita Kebajikan',
    username: 'kontributor',
    email: 'kontributor@walubi.or.id',
    role: 'Kontributor Berita',
    scope: 'Liputan Daerah',
    status: 'active',
    avatar: '',
    createdAt: '2024-06-01T07:45:00.000Z',
    lastLogin: '2026-11-09T18:05:00.000Z'
  }
];

export const DEFAULT_DPD_BROADCASTS = [
  {
    id: 'bc-1',
    title: 'DPD WALUBI Jateng Salurkan Bantuan Pengobatan & Kacamata Gratis di Semarang',
    excerpt: 'Layanan pemeriksaan kesehatan umum, gigi, laboratorium dan pembagian kacamata gratis bagi 900 santri dan warga sekitar.',
    province: 'Jawa Tengah',
    leader: 'Tanto Soegito Harsono',
    urgency: 'Info Kegiatan',
    image: DEFAULT_ARTICLE_IMAGE,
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
    image: DEFAULT_ARTICLE_IMAGE,
    date: 'Kemarin, 16:30 WIB',
    timestamp: Date.now() - 86400000
  },
  {
    id: 'bc-3',
    title: 'Warta Kilat DPD WALUBI Sumut: Koordinasi 12 Majelis Anggota untuk Baksos Akhir Tahun',
    excerpt: 'Rapat koordinasi pimpinan majelis daerah menetapkan 5 titik sentra bakti sosial kemanusiaan dan donor darah di Kota Medan.',
    province: 'Sumatera Utara',
    leader: 'Meriyawaty Amelia Prasetio',
    urgency: 'Siaran Pers',
    image: DEFAULT_ARTICLE_IMAGE,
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
    image: item.image || DEFAULT_DHARMA_IMAGE,
    images: item.image ? [item.image] : [DEFAULT_DHARMA_IMAGE],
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
    image: "/images/sidebar-banner-pahlawan-2026.webp",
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

  // Role booleans (RBAC)
  const isSuperAdmin = currentUser?.role === 'Super Administrator';
  const isAdmin = currentUser?.role === 'Administrator' || isSuperAdmin;
  const isPengurusMajelis = currentUser?.role === 'Pengurus Majelis';
  const isPengurusDpd = currentUser?.role === 'Pengurus DPD';
  const isKontributor = currentUser?.role === 'Kontributor Berita';
  const isKcbi = currentUser?.username === 'kcbi' || currentUser?.role === 'Pengurus KCBI';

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
    const defaultFeatured = FEATURED_VIDEO;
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

  // DPD state (Diperkaya otomatis dengan foto resmi Ketua DPD se-Indonesia)
  const [dpdList, setDpdList] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_dpd');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 20) {
          const hasPbd = parsed.some(d => (d.province || '').toLowerCase().includes('barat daya'));
          let currentList = parsed;
          if (!hasPbd) {
            const pbd = DPD_DATA.find(d => d.province === 'Papua Barat Daya');
            if (pbd) {
              currentList = [...parsed, pbd];
            }
          }
          return enrichDpdListWithOfficialPhotos(currentList);
        }
      }
    } catch (e) {
      console.error(e);
    }
    return enrichDpdListWithOfficialPhotos(DPD_DATA);
  });

  // DPD User Accounts State (Managed only by Admin & Super Admin)
  const [dpdAccounts, setDpdAccounts] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_dpd_accounts');
      if (saved) {
        let parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 20) {
          // Migrasi otomatis pembaharuan Ketua DPD Sumut
          parsed = parsed.map(acc => {
            if ((acc.province || '').toLowerCase() === 'sumatera utara' && (acc.leader?.includes('Brilian') || !acc.leader)) {
              return { ...acc, leader: 'Meriyawaty Amelia Prasetio', address: 'Jalan Asia No 264 L, Medan, Sumatera Utara' };
            }
            return acc;
          });
          const hasPbd = parsed.some(d => (d.province || '').toLowerCase().includes('barat daya'));
          if (!hasPbd) {
            const pbdAcc = DPD_ACCOUNTS.find(d => d.province === 'Papua Barat Daya');
            if (pbdAcc) {
              const updated = [...parsed, pbdAcc];
              try { localStorage.setItem('walubi_custom_dpd_accounts', JSON.stringify(updated)); } catch (e) {}
              return updated;
            }
          }
          const sanitized = stripPlaintextAccountFields(parsed);
          try { localStorage.setItem('walubi_custom_dpd_accounts', JSON.stringify(sanitized)); } catch (e) {}
          return sanitized;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return stripPlaintextAccountFields(DPD_ACCOUNTS);
  });

  // DPC (Dewan Pengurus Cabang Kota & Kabupaten) State
  const [dpcList, setDpcList] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_dpc');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_DPC_DATA;
  });

  // DPD Instant Broadcasts state (Warta Kilat DPD)
  const [dpdBroadcasts, setDpdBroadcasts] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_dpd_broadcasts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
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
        if (Array.isArray(parsed)) return parsed;
      }
      // Migrate / Initialize with official 14 Majelis (Update 23 Oktober 2026)
      localStorage.setItem('walubi_custom_majelis_v2', JSON.stringify(MAJELIS_DATA));
      localStorage.setItem('walubi_custom_majelis', JSON.stringify(MAJELIS_DATA));
    } catch (e) {
      console.error(e);
    }
    return MAJELIS_DATA;
  });

  // 14 Majelis User Accounts State & Access Rules (bebas plaintext password)
  const [majelisAccounts, setMajelisAccounts] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_majelis_accounts_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 14) {
          return stripPlaintextAccountFields(parsed);
        }
      }
      const cleanSeed = stripPlaintextAccountFields(MAJELIS_ACCOUNTS);
      localStorage.setItem('walubi_custom_majelis_accounts_v2', JSON.stringify(cleanSeed));
      localStorage.setItem('walubi_custom_majelis_accounts', JSON.stringify(cleanSeed));
    } catch (e) {
      console.error(e);
    }
    return stripPlaintextAccountFields(MAJELIS_ACCOUNTS);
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
        if (Array.isArray(parsed)) return parsed;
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
        if (Array.isArray(parsed)) return parsed;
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

  // Buku Acara Waisak Digital state (diurutkan otomatis dari tahun terbaru)
  const [waisakBooksList, setWaisakBooksList] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_custom_waisak_books');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return sortWaisakBooksByYear(parsed, 'year-desc');
        }
      }
    } catch (e) {
      console.error(e);
    }
    return sortWaisakBooksByYear(WAISAK_BOOKS_DATA, 'year-desc');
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
                
                const oldLeaderDescRegex = /Memimpin dan mengkoordinasikan|transformasi digital keumatan|roda operasional harian|Mendampingi Pelaksana Harian|kesekretariatan jenderal|perbendaharaan, anggaran keuangan|tata kelola perbendaharaan|program keumatan/;
                const savedById = new Map();
                const savedByName = new Map();
                let basliLeader = null;
                let mellyanaLeader = null;
                for (const sl of savedLeaders) {
                  const slName = (sl.name || '').toLowerCase();
                  if (!basliLeader && slName.includes('basli')) basliLeader = sl;
                  if (!mellyanaLeader && slName.includes('mellyana')) mellyanaLeader = sl;
                  if (sl.id && !savedById.has(sl.id)) savedById.set(sl.id, sl);
                  const trimmed = slName.trim();
                  if (trimmed && !savedByName.has(trimmed)) savedByName.set(trimmed, sl);
                }

                const mergedIds = new Set();
                const mergedNames = new Set();
                const merged = defaultLeaders.map(dl => {
                  const dlName = (dl.name || '').toLowerCase();
                  // Name matching must come first to prevent stale id collisions (e.g. wabendum-1 vs wabendum-2)
                  let found = null;
                  if (dlName.includes('basli')) found = basliLeader;
                  else if (dlName.includes('mellyana')) found = mellyanaLeader;
                  else found = (dl.id ? savedById.get(dl.id) : null) || savedByName.get(dlName.trim()) || null;

                  const item = found
                    ? {
                        ...dl,
                        ...found,
                        id: dl.id,
                        description: oldLeaderDescRegex.test(found.description || '') ? dl.description : (found.description || dl.description),
                        photo: found.photo !== undefined ? found.photo : (dl.photo || '')
                      }
                    : dl;
                  if (item.id) mergedIds.add(item.id);
                  if (item.name) mergedNames.add(item.name.toLowerCase().trim());
                  return item;
                });
                const extra = savedLeaders.filter(sl => {
                  const slName = (sl.name || '').toLowerCase();
                  if (slName.includes('basli') || slName.includes('mellyana')) return false;
                  if (sl.id && mergedIds.has(sl.id)) return false;
                  const trimmed = slName.trim();
                  if (trimmed && mergedNames.has(trimmed)) return false;
                  return true;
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
            },
            sekretariat: (() => {
              const defSek = DEFAULT_ORGANIZATION_CONTENT.sekretariat || {};
              let rawStaff = Array.isArray(parsed.sekretariat?.staff) && parsed.sekretariat.staff.length > 0
                ? [...parsed.sekretariat.staff]
                : [...(defSek.staff || [])];

              // Pastikan Yoga Sunjaya selalu ada di tim sekretariat
              const hasYoga = rawStaff.some(s => (s?.name || '').toLowerCase().includes('yoga sunjaya'));
              if (!hasYoga) {
                rawStaff.push({ no: rawStaff.length + 1, name: "Yoga Sunjaya", role: "Sekretariat", photo: "" });
              }

              // Pindahkan Mansyur ke nomor 9 (posisi terakhir)
              const mansyurItem = rawStaff.find(s => (s?.name || '').toLowerCase().includes('mansyur'));
              if (mansyurItem) {
                rawStaff = rawStaff.filter(s => !((s?.name || '').toLowerCase().includes('mansyur')));
                rawStaff.push(mansyurItem);
              }

              const cleanedStaff = rawStaff
                .filter(stf => {
                  const n = (stf?.name || '').toLowerCase();
                  return !n.includes('sim hoat');
                })
                .map((stf, idx) => ({
                  ...stf,
                  no: idx + 1,
                  photo: stf.photo || (stf.name?.toLowerCase().includes('rusidi') ? '/images/staff/rusidi.png' : '')
                }));
              return {
                ...defSek,
                ...(parsed.sekretariat || {}),
                staff: cleanedStaff
              };
            })()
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
    return [];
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

  const persistJson = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(e);
    }
  };

  const menuTitlesRef = useRef(null);
  const videosListRef = useRef(null);

  const toggleSiteModule = (moduleId) => {
    const currentMap = normalizeSiteModules(siteModules);
    const cur = currentMap[moduleId] || DEFAULT_SITE_MODULES[moduleId];
    if (!cur) return;
    const updated = {
      ...currentMap,
      [moduleId]: {
        ...cur,
        enabled: !cur.enabled,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser?.name || 'Administrator'
      }
    };
    setSiteModules(updated);
    persistJson('walubi_site_modules', updated);
    updateSiteModulesApi(updated).catch(() => {});
  };

  const updateSiteModule = (moduleId, isEnabled) => {
    const currentMap = normalizeSiteModules(siteModules);
    const cur = currentMap[moduleId] || DEFAULT_SITE_MODULES[moduleId];
    if (!cur) return;
    const updated = {
      ...currentMap,
      [moduleId]: {
        ...cur,
        enabled: Boolean(isEnabled),
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser?.name || 'Administrator'
      }
    };
    setSiteModules(updated);
    persistJson('walubi_site_modules', updated);
    updateSiteModulesApi(updated).catch(() => {});
  };

  const isModuleEnabled = (moduleId) => {
    if (!siteModules) return true;
    const mod = siteModules[moduleId];
    if (!mod) return true;
    return mod.enabled !== false;
  };

  const enableAllModules = () => {
    const currentMap = normalizeSiteModules(siteModules);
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
    setSiteModules(updated);
    persistJson('walubi_site_modules', updated);
    updateSiteModulesApi(updated).catch(() => {});
  };

  const disableAllModules = () => {
    const currentMap = normalizeSiteModules(siteModules);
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
    setSiteModules(updated);
    persistJson('walubi_site_modules', updated);
    updateSiteModulesApi(updated).catch(() => {});
  };

  const resetSiteModules = () => {
    const defaults = normalizeSiteModules(DEFAULT_SITE_MODULES);
    setSiteModules(defaults);
    persistJson('walubi_site_modules', defaults);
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
    const updated = {
      ...maintenanceSettings,
      ...newSettings,
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser?.name || 'Administrator'
    };
    setMaintenanceSettings(updated);
    persistJson('walubi_site_maintenance', updated);
    updateMaintenanceApi(updated).catch(() => {});
  };

  const toggleMaintenanceMode = () => {
    const updated = {
      ...maintenanceSettings,
      enabled: !maintenanceSettings.enabled,
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser?.name || 'Administrator'
    };
    setMaintenanceSettings(updated);
    persistJson('walubi_site_maintenance', updated);
    updateMaintenanceApi(updated).catch(() => {});
  };

  const resetMaintenanceSettings = () => {
    setMaintenanceSettings(DEFAULT_MAINTENANCE_SETTINGS);
    persistJson('walubi_site_maintenance', DEFAULT_MAINTENANCE_SETTINGS);
    updateMaintenanceApi(DEFAULT_MAINTENANCE_SETTINGS).catch(() => {});
  };

  // -------------------------------------------------------------
  // PENGATURAN KEAMANAN ANTI-BOT CLOUDFLARE TURNSTILE
  // -------------------------------------------------------------
  const [cloudflareSettings, setCloudflareSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_cloudflare_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return { ...DEFAULT_CLOUDFLARE_SETTINGS, ...parsed };
        }
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_CLOUDFLARE_SETTINGS;
  });

  const updateCloudflareSettings = (newSettings) => {
    const updated = {
      ...cloudflareSettings,
      ...newSettings,
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser?.name || 'Administrator'
    };
    setCloudflareSettings(updated);
    persistJson('walubi_cloudflare_settings', updated);
    saveAdminTurnstileConfigApi({
      enabled: Boolean(updated.enabled),
      mode: updated.mode || 'interactive',
      difficulty: updated.difficulty || 'normal',
      protectLogin: Boolean(updated.protectLogin),
      protectAspirasi: Boolean(updated.protectAspirasi)
    }).catch(() => {});
  };

  const toggleCloudflareEnabled = () => {
    const updated = {
      ...cloudflareSettings,
      enabled: !cloudflareSettings.enabled,
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser?.name || 'Administrator'
    };
    setCloudflareSettings(updated);
    persistJson('walubi_cloudflare_settings', updated);
    saveAdminTurnstileConfigApi({
      enabled: Boolean(updated.enabled),
      mode: updated.mode || 'interactive',
      difficulty: updated.difficulty || 'normal',
      protectLogin: Boolean(updated.protectLogin),
      protectAspirasi: Boolean(updated.protectAspirasi)
    }).catch(() => {});
  };

  const resetCloudflareSettings = () => {
    setCloudflareSettings(DEFAULT_CLOUDFLARE_SETTINGS);
    persistJson('walubi_cloudflare_settings', DEFAULT_CLOUDFLARE_SETTINGS);
    saveAdminTurnstileConfigApi({
      enabled: Boolean(DEFAULT_CLOUDFLARE_SETTINGS.enabled),
      mode: DEFAULT_CLOUDFLARE_SETTINGS.mode || 'interactive',
      difficulty: DEFAULT_CLOUDFLARE_SETTINGS.difficulty || 'normal',
      protectLogin: Boolean(DEFAULT_CLOUDFLARE_SETTINGS.protectLogin),
      protectAspirasi: Boolean(DEFAULT_CLOUDFLARE_SETTINGS.protectAspirasi)
    }).catch(() => {});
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

  useEffect(() => {
    menuTitlesRef.current = menuTitles;
  }, [menuTitles]);

  const updateMenuTitle = (key, newTitle) => {
    const updated = { ...menuTitles, [key]: newTitle };
    setMenuTitles(updated);
    persistJson('walubi_custom_menu_titles', updated);
    updateMenuTitlesApi(updated).catch(() => {});
  };

  const updateAllMenuTitles = (newTitles) => {
    const updated = { ...menuTitles, ...newTitles };
    setMenuTitles(updated);
    persistJson('walubi_custom_menu_titles', updated);
    updateMenuTitlesApi(updated).catch(() => {});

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

  // -------------------------------------------------------------
  // ROLE MANAGER (RBAC) & MANAJEMEN AKUN STAFF PENGGUNA
  // -------------------------------------------------------------
  const [rolePermissions, setRolePermissions] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_role_permissions');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          const merged = {};
          Object.keys(DEFAULT_ROLE_PERMISSIONS).forEach(roleKey => {
            merged[roleKey] = {
              ...DEFAULT_ROLE_PERMISSIONS[roleKey],
              ...(parsed[roleKey] || {})
            };
          });
          return merged;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_ROLE_PERMISSIONS;
  });

  const updateRolePermission = (roleName, moduleId, isAllowed) => {
    const updated = {
      ...rolePermissions,
      [roleName]: {
        ...(rolePermissions[roleName] || {}),
        [moduleId]: Boolean(isAllowed)
      }
    };
    setRolePermissions(updated);
    persistJson('walubi_role_permissions', updated);
    saveRolePermissionsApi(updated).then((res) => {
      if (!res?.success) emitApiSyncError('Perubahan matriks hak akses belum tersimpan ke server.');
    }).catch(() => {});
  };

  const setAllPermissionsForRole = (roleName, isAllowed) => {
    const newRolePerms = {};
    Object.keys(DEFAULT_SITE_MODULES).forEach(modId => {
      newRolePerms[modId] = roleName === 'Super Administrator' ? true : Boolean(isAllowed);
    });
    const updated = {
      ...rolePermissions,
      [roleName]: newRolePerms
    };
    setRolePermissions(updated);
    persistJson('walubi_role_permissions', updated);
    saveRolePermissionsApi(updated).then((res) => {
      if (!res?.success) emitApiSyncError('Perubahan matriks hak akses belum tersimpan ke server.');
    }).catch(() => {});
  };

  const resetRolePermissions = () => {
    setRolePermissions(DEFAULT_ROLE_PERMISSIONS);
    persistJson('walubi_role_permissions', DEFAULT_ROLE_PERMISSIONS);
    saveRolePermissionsApi(DEFAULT_ROLE_PERMISSIONS).catch(() => {});
  };

  const hasRolePermission = (roleName, moduleId) => {
    if (!roleName) return false;
    if (roleName === 'Super Administrator') return true;
    const perms = rolePermissions[roleName];
    if (!perms) return false;
    return perms[moduleId] === true;
  };

  // Staff Users State (tanpa menyimpan plaintext tempPassword)
  const [staffUsers, setStaffUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_staff_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return stripPlaintextAccountFields(parsed);
        }
      }
    } catch (e) {
      console.error(e);
    }
    return stripPlaintextAccountFields(DEFAULT_STAFF_USERS);
  });

  const refreshManagedAccounts = async () => {
    try {
      const [staffRes, dpdRes, majRes, permRes] = await Promise.all([
        fetchStaffAccountsApi(),
        fetchDpdAccountsApi(),
        fetchMajelisAccountsApi(),
        fetchRolePermissionsApi()
      ]);
      if (staffRes?.success && Array.isArray(staffRes.data)) {
        const cleanStaff = stripPlaintextAccountFields(staffRes.data);
        setStaffUsers(cleanStaff);
        persistJson('walubi_staff_users', cleanStaff);
      }
      if (dpdRes?.success && Array.isArray(dpdRes.data) && dpdRes.data.length > 0) {
        const cleanDpd = stripPlaintextAccountFields(dpdRes.data);
        setDpdAccounts(cleanDpd);
        persistJson('walubi_custom_dpd_accounts', cleanDpd);
      }
      if (majRes?.success && Array.isArray(majRes.data) && majRes.data.length > 0) {
        const cleanMaj = stripPlaintextAccountFields(majRes.data);
        setMajelisAccounts(cleanMaj);
        persistJson('walubi_custom_majelis_accounts_v2', cleanMaj);
        persistJson('walubi_custom_majelis_accounts', cleanMaj);
      }
      if (permRes?.success && permRes.data && typeof permRes.data === 'object') {
        const merged = {};
        Object.keys(DEFAULT_ROLE_PERMISSIONS).forEach(roleKey => {
          merged[roleKey] = {
            ...DEFAULT_ROLE_PERMISSIONS[roleKey],
            ...(permRes.data[roleKey] || {})
          };
        });
        setRolePermissions(merged);
        persistJson('walubi_role_permissions', merged);
      }
    } catch {
      // ignore offline background sync
    }
  };

  const addStaffUser = async (userData) => {
    const res = await createStaffAccountApi(userData);
    if (!res?.success || !res.data) {
      throw new Error(res?.error || 'Gagal mendaftarkan akun staf ke server.');
    }
    const cleanUser = stripPlaintextAccountFields([res.data])[0];
    setStaffUsers(prev => [cleanUser, ...prev.filter(u => u.id !== cleanUser.id)]);
    return { user: cleanUser, temporaryPassword: res.temporaryPassword };
  };

  const updateStaffUser = async (id, fields) => {
    const res = await updateStaffAccountApi(id, fields);
    if (!res?.success) {
      throw new Error(res?.error || 'Gagal memperbarui akun staf di server.');
    }
    const cleanUpdated = res.data ? stripPlaintextAccountFields([res.data])[0] : null;
    setStaffUsers(prev =>
      prev.map(u => u.id === id ? (cleanUpdated || { ...u, ...fields, updatedAt: new Date().toISOString() }) : u)
    );
    return cleanUpdated;
  };

  const deleteStaffUser = async (id) => {
    const target = staffUsers.find(u => u.id === id);
    if (target?.username === 'admin' || target?.role === 'Super Administrator') {
      throw new Error('Akun Super Administrator utama tidak dapat dihapus demi keamanan portal.');
    }
    const res = await deleteStaffAccountApi(id);
    if (!res?.success) {
      throw new Error(res?.error || 'Gagal menghapus akun staf di server.');
    }
    setStaffUsers(prev => prev.filter(u => u.id !== id));
    return true;
  };

  const toggleStaffUserStatus = async (id) => {
    const target = staffUsers.find(u => u.id === id);
    if (!target || target.username === 'admin' || target.isRoot) return target;
    const newStatus = target.status === 'active' ? 'inactive' : 'active';
    return updateStaffUser(id, { status: newStatus });
  };

  const resetStaffUserPassword = async (id, newPassword) => {
    const res = await resetStaffAccountPasswordApi(id, newPassword);
    if (!res?.success) {
      throw new Error(res?.error || 'Gagal me-reset kata sandi staf di server.');
    }
    const cleanUpdated = res.data ? stripPlaintextAccountFields([res.data])[0] : null;
    setStaffUsers(prev =>
      prev.map(u => {
        if (u.id === id) {
          return cleanUpdated || {
            ...u,
            passwordUpdatedAt: new Date().toISOString(),
            tokenVersion: Number(u.tokenVersion || 1) + 1
          };
        }
        return u;
      })
    );
    return { success: true, temporaryPassword: res.temporaryPassword, user: cleanUpdated };
  };

  const resetStaffUsers = () => {
    refreshManagedAccounts();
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

        // Verifikasi integritas sesi cookie HttpOnly ke backend saat mount
        try {
          if (localStorage.getItem('walubi_auth') === 'true') {
            const meRes = await fetch('/api/auth/me', { credentials: 'include' });
            if (meRes.status === 401 && isMounted) {
              setIsAuthenticated(false);
              setCurrentUser(null);
              setIsLiveEditingFrontpage(false);
              localStorage.removeItem('walubi_auth');
              localStorage.removeItem('walubi_user');
            }
          }
        } catch {
          // Abaikan bila pengecekan jaringan sementara gagal
        }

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
            const serverMenuTitles = syncData.menuTitles || syncData.menu_titles;
            if (serverMenuTitles && typeof serverMenuTitles === 'object') {
              const mergedTitles = { ...(menuTitlesRef.current || DEFAULT_MENU_TITLES), ...serverMenuTitles };
              setMenuTitles(mergedTitles);
              persistJson('walubi_custom_menu_titles', mergedTitles);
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

        // Sinkronisasi daftar DPC dari backend agar cache lokal tidak menyimpan data lama yang sudah dihapus
        try {
          const dpcRes = await fetch('/api/dpc', {
            credentials: 'include',
            signal: AbortSignal.timeout(4000)
          });
          if (dpcRes.ok) {
            const dpcJson = await dpcRes.json();
            if (dpcJson?.success && Array.isArray(dpcJson.data) && isMounted) {
              setDpcList(dpcJson.data);
              persistJson('walubi_custom_dpc', dpcJson.data);
            }
          }
        } catch {
          // Abaikan bila sinkronisasi awal DPC gagal
        }
      } else {
        setDbConnection({
          status: 'offline',
          isDbConnected: false,
          checkedAt: new Date().toISOString()
        });
      }

      // Sync public Turnstile/PoW challenge config from backend
      fetchPublicTurnstileConfigApi().then((cfg) => {
        if (cfg && typeof cfg === 'object' && isMounted) {
          setCloudflareSettings(prev => {
            const merged = { ...prev, ...cfg };
            persistJson('walubi_cloudflare_settings', merged);
            return merged;
          });
        }
      }).catch(() => {});

      // Sync published world buddhist news into main articles state
      fetchWorldBuddhistNewsApi().then((published) => {
        if (Array.isArray(published) && published.length > 0) {
          publishWorldNewsArticles(published);
        }
      }).catch(() => {});

      // Sync all fresh articles from API to ensure local storage cache is always up-to-date
      fetchApiArticlesBundle().then((bundle) => {
        if (!bundle || !isMounted) return;
        const { articles: apiArticles, hiddenArticleIds } = bundle;
        const hiddenSet = new Set((hiddenArticleIds || []).map(String));
        setArticles(prev => {
          const apiMap = new Map((apiArticles || []).map(a => [String(a.id), a]));
          const base = Array.isArray(prev) ? prev : [];
          const filteredPrev = hiddenSet.size > 0
            ? base.filter(item => apiMap.has(String(item.id)) || !hiddenSet.has(String(item.id)))
            : base;
          const merged = filteredPrev.map(item => (
            apiMap.has(String(item.id)) ? { ...item, ...apiMap.get(String(item.id)) } : item
          ));
          const existingIds = new Set(merged.map(a => String(a.id)));
          const newFromApi = (apiArticles || []).filter(a => !existingIds.has(String(a.id)));
          return [...newFromApi, ...merged];
        });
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
      localStorage.setItem('walubi_custom_dpd_accounts', JSON.stringify(stripPlaintextAccountFields(dpdAccounts)));
    } catch (e) {
      console.warn("Could not save dpdAccounts to localStorage", e);
    }
  }, [dpdAccounts]);

  useEffect(() => {
    try {
      localStorage.setItem('walubi_custom_dpc', JSON.stringify(dpcList));
    } catch (e) {
      console.warn("Could not save dpcList to localStorage", e);
    }
  }, [dpcList]);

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
      const sanitized = stripPlaintextAccountFields(majelisAccounts);
      localStorage.setItem('walubi_custom_majelis_accounts_v2', JSON.stringify(sanitized));
      localStorage.setItem('walubi_custom_majelis_accounts', JSON.stringify(sanitized));
    } catch (e) {
      console.warn("Could not save majelisAccounts to localStorage", e);
    }
  }, [majelisAccounts]);

  useEffect(() => {
    persistJson('walubi_staff_users', stripPlaintextAccountFields(staffUsers));
  }, [staffUsers]);

  // Sinkronisasi daftar akun & RBAC saat login sebagai Super Administrator / CMS user
  useEffect(() => {
    if (!isAuthenticated || !currentUser) return;
    let isMounted = true;
    const syncRoles = async () => {
      if (currentUser.role === 'Super Administrator') {
        await refreshManagedAccounts();
        return;
      }
      try {
        const permRes = await fetchRolePermissionsApi();
        if (!isMounted) return;
        if (permRes?.success && permRes.data && typeof permRes.data === 'object') {
          const merged = {};
          Object.keys(DEFAULT_ROLE_PERMISSIONS).forEach(roleKey => {
            merged[roleKey] = {
              ...DEFAULT_ROLE_PERMISSIONS[roleKey],
              ...(permRes.data[roleKey] || {})
            };
          });
          setRolePermissions(merged);
          persistJson('walubi_role_permissions', merged);
        }
      } catch {
        // ignore offline fallback
      }
    };
    syncRoles();
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, currentUser?.role]);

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
      .then(res => (res.ok ? res.json() : null))
      .then(res => {
        if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
          const sorted = sortWaisakBooksByYear(res.data, 'year-desc');
          setWaisakBooksList(sorted);
          try {
            localStorage.setItem('walubi_custom_waisak_books', JSON.stringify(sorted));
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
    videosListRef.current = videosList;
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
      const res = await secureFetch('/api/videos/sync', {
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
          const currentList = Array.isArray(videosListRef.current) ? videosListRef.current : [];
          const existingIds = new Set(currentList.map(v => v.youtubeId || v.id));
          const newOnes = fetchedVideos.filter(v => !existingIds.has(v.youtubeId));
          const updatedCount = newOnes.length;
          if (newOnes.length > 0) {
            setVideosList(prev => {
              const prevList = Array.isArray(prev) ? prev : [];
              const prevIds = new Set(prevList.map(v => v.youtubeId || v.id));
              const fresh = fetchedVideos.filter(v => !prevIds.has(v.youtubeId));
              return fresh.length > 0 ? [...fresh, ...prevList] : prevList;
            });
          }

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
  const login = async (username, password, challengePayload = null) => {
    const u = (username || '').trim().toLowerCase();
    const p = (password || '').trim();

    if (!u || !p) {
      return { success: false, error: 'Nama pengguna dan kata sandi wajib diisi.' };
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: u,
          password: p,
          ...(challengePayload ? { challengePayload } : {})
        }),
        credentials: 'include'
      });

      const resData = await res.json();
      if (res.ok && resData.success && resData.user) {
        setIsAuthenticated(true);
        setCurrentUser(resData.user);
        localStorage.setItem('walubi_auth', 'true');
        localStorage.setItem('walubi_user', JSON.stringify(resData.user));
        // Refresh articles immediately after login so CMS receives archived & non-published items
        fetchApiArticlesBundle().then((bundle) => {
          if (!bundle?.articles) return;
          setArticles(prev => {
            const apiMap = new Map(bundle.articles.map(a => [String(a.id), a]));
            const merged = (Array.isArray(prev) ? prev : []).map(item => (
              apiMap.has(String(item.id)) ? { ...item, ...apiMap.get(String(item.id)) } : item
            ));
            const existingIds = new Set(merged.map(a => String(a.id)));
            const newFromApi = bundle.articles.filter(a => !existingIds.has(String(a.id)));
            return [...newFromApi, ...merged];
          });
        }).catch(() => {});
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
    localStorage.removeItem('walubi_admin_active_tab');
    fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
  };

  // Frontpage Settings Live Update
  const updateFrontpageSettings = (newSettings) => {
    const merged = {
      ...frontpageSettings,
      ...newSettings,
      sidebarBanner: {
        ...(frontpageSettings?.sidebarBanner || DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner),
        ...(newSettings?.sidebarBanner || {})
      }
    };
    setFrontpageSettings(merged);
    updateFrontpageSettingsApi(merged)
      .then((res) => {
        if (res === false) {
          emitApiSyncError('Pengaturan tampilan beranda belum tersimpan ke server.');
        }
      })
      .catch(() => emitApiSyncError('Gagal menyinkronkan pengaturan beranda ke server.'));
  };

  // Article CRUD with Automatic Reading Time, Smart Quote & Hashtags
  const addArticle = (newArticle) => {
    const id = Date.now();
    const { date: dateFormatted, isoDate: resolvedIsoDate } = formatArticleDatePayload(
      newArticle.publishDate || newArticle.isoDate || newArticle.date
    );

    const formattedContent = formatArticleParagraphs(newArticle.content, newArticle.excerpt);
    const fullText = `${formattedContent} ${newArticle.excerpt || ''}`;
    const autoReadTime = calculateReadTime(fullText);
    const autoQuote = extractSmartQuote(formattedContent, newArticle.excerpt, newArticle.quote, newArticle.title);
    const tags = parseHashtags(newArticle.hashtags);
    const imagesList = Array.isArray(newArticle.images) && newArticle.images.length > 0
      ? newArticle.images
      : (newArticle.image ? [newArticle.image] : []);

    // Workflow: Artikel dari DPD dan Majelis harus divalidasi oleh Admin terlebih dahulu (status: 'pending')
    const isAdminUser = currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator';
    const isKcbiUser = currentUser?.username === 'kcbi' || currentUser?.role === 'Pengurus KCBI';
    const isContributor = currentUser?.role === 'Pengurus DPD' || currentUser?.role === 'Pengurus Majelis' || Boolean(newArticle.dpd || newArticle.majelis);
    const initialStatus = (isAdminUser || isKcbiUser) ? (newArticle.status || 'published') : 'pending';

    const item = {
      id,
      slug: (newArticle.title || 'berita').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      title: newArticle.title || 'Judul Berita',
      excerpt: (newArticle.excerpt || '').trim() || generateSmartExcerpt(formattedContent, newArticle.title, newArticle.category),
      content: formattedContent,
      date: dateFormatted,
      isoDate: resolvedIsoDate,
      author: isKcbiUser
        ? (newArticle.author || 'DPP KCBI (Keluarga Cendekiawan Buddhis Indonesia)')
        : (newArticle.author || (currentUser?.name || 'Kontributor WALUBI')),
      category: isKcbiUser
        ? (newArticle.category || 'KCBI')
        : (newArticle.category || 'Warta Walubi'),
      categories: [isKcbiUser ? (newArticle.category || 'KCBI') : (newArticle.category || 'Warta Walubi')],
      image: newArticle.image || (imagesList[0] || DEFAULT_ARTICLE_IMAGE),
      images: imagesList,
      hashtags: tags,
      quote: autoQuote,
      dpd: isKcbiUser ? null : (newArticle.dpd || null),
      majelis: isKcbiUser ? null : (newArticle.majelis || null),
      views: 120,
      comments: 0,
      likes: 12,
      readTime: newArticle.readTime || autoReadTime,
      status: initialStatus, // 'published' | 'pending' | 'rejected'
      submittedByRole: isKcbiUser ? 'Pengurus KCBI' : (currentUser?.role || (isContributor ? 'Kontributor' : 'Administrator')),
      submittedAt: new Date().toISOString(),
      submittedByUsername: isKcbiUser ? 'kcbi' : (currentUser?.username || null),
      createdBy: isKcbiUser ? 'kcbi' : (currentUser?.username || null),
      validatedBy: initialStatus === 'published' ? (currentUser?.name || (isKcbiUser ? 'DPP KCBI' : 'Administrator')) : null,
      validatedAt: initialStatus === 'published' ? new Date().toISOString() : null
    };

    setArticles(prev => [item, ...prev]);
    createApiArticle(item)
      .then((savedArticle) => {
        if (savedArticle && savedArticle.id) {
          setArticles(prev => prev.map(art => (art.id === id ? { ...art, ...savedArticle } : art)));
        } else {
          emitApiSyncError('Berita baru tersimpan lokal, namun gagal sinkron ke server.');
        }
      })
      .catch(() => emitApiSyncError('Gagal mengirim berita baru ke server.'));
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

  const archiveOldArticles = async (years = 2) => {
    const res = await archiveOldArticlesApi(years);
    if (res?.success) {
      const archivedSet = new Set((res.eligibleIds || []).map(String));
      if (archivedSet.size > 0) {
        const nowIso = new Date().toISOString();
        setArticles(prev => prev.map(art => (
          archivedSet.has(String(art.id))
            ? { ...art, status: 'archived', archivedAt: nowIso, archivedReason: `auto_over_${years}_years` }
            : art
        )));
      }
      const bundle = await fetchApiArticlesBundle().catch(() => null);
      if (bundle?.articles?.length) {
        setArticles(bundle.articles);
      }
    }
    return res;
  };

  const archiveSingleArticle = async (id) => {
    const res = await archiveArticleApi(id);
    if (res?.success && res.data) {
      setArticles(prev => prev.map(art => (String(art.id) === String(id) ? { ...art, ...res.data } : art)));
    }
    return res;
  };

  const restoreArchivedArticle = async (id) => {
    const res = await restoreArticleApi(id);
    if (res?.success && res.data) {
      setArticles(prev => prev.map(art => (String(art.id) === String(id) ? { ...art, ...res.data } : art)));
    }
    return res;
  };

  const updateArticle = (id, updatedFields) => {
    const hasCustomDate = Boolean(updatedFields.publishDate || updatedFields.isoDate || updatedFields.date);
    const resolvedDateFields = hasCustomDate
      ? formatArticleDatePayload(updatedFields.publishDate || updatedFields.isoDate || updatedFields.date)
      : {};
    const { publishDate: _ignoredPublishDate, ...restUpdatedFields } = updatedFields;
    const formattedUpdatedContent = restUpdatedFields.content !== undefined
      ? formatArticleParagraphs(restUpdatedFields.content, restUpdatedFields.excerpt)
      : undefined;
    const normalizedUpdates = {
      ...restUpdatedFields,
      ...(formattedUpdatedContent !== undefined ? { content: formattedUpdatedContent } : {}),
      ...resolvedDateFields
    };

    setArticles(prev => prev.map(art => {
      if (art.id === id) {
        const fullText = `${normalizedUpdates.content || art.content || ''} ${normalizedUpdates.excerpt || art.excerpt || ''}`;
        const autoReadTime = calculateReadTime(fullText);
        const autoQuote = normalizedUpdates.quote !== undefined
          ? normalizedUpdates.quote
          : (art.quote || extractSmartQuote(normalizedUpdates.content || art.content, normalizedUpdates.excerpt || art.excerpt));

        const tags = normalizedUpdates.hashtags !== undefined
          ? parseHashtags(normalizedUpdates.hashtags)
          : (art.hashtags || parseHashtags());

        const imagesList = normalizedUpdates.images !== undefined
          ? (Array.isArray(normalizedUpdates.images) ? normalizedUpdates.images : [normalizedUpdates.images])
          : (art.images || [art.image]);

        return {
          ...art,
          ...normalizedUpdates,
          category: normalizedUpdates.category || art.category,
          categories: normalizedUpdates.category ? [normalizedUpdates.category] : art.categories,
          readTime: normalizedUpdates.readTime || autoReadTime,
          quote: autoQuote,
          dpd: normalizedUpdates.dpd !== undefined ? normalizedUpdates.dpd : art.dpd,
          majelis: normalizedUpdates.majelis !== undefined ? normalizedUpdates.majelis : art.majelis,
          hashtags: tags,
          images: imagesList
        };
      }
      return art;
    }));

    updateApiArticle(id, normalizedUpdates)
      .then((saved) => {
        if (!saved) {
          emitApiSyncError('Pembaruan berita tersimpan lokal, namun gagal sinkron ke server.');
        }
      })
      .catch(() => emitApiSyncError('Gagal menyimpan pembaruan berita ke server.'));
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
    if (isKcbi) {
      const target = articles.find(a => String(a.id) === sId);
      if (target) {
        const isOwn = (
          target.createdBy === 'kcbi' ||
          target.submittedBy === 'kcbi' ||
          target.submittedByUsername === 'kcbi' ||
          (target.author && target.author.toLowerCase().includes('kcbi')) ||
          (target.category && target.category.toUpperCase() === 'KCBI')
        );
        if (!isOwn) {
          console.warn('Akses ditolak: Akun KCBI tidak diizinkan menghapus berita milik pengguna lain.');
          return;
        }
      }
    }
    const nextArticles = articles.filter(art => String(art.id) !== sId);
    setArticles(nextArticles);
    persistJson('walubi_custom_articles', nextArticles);
    if (featuredArticleId === sId) {
      setFeaturedArticleId(null);
    }
    recordDeletedArticleIds([id]);
    deleteApiArticle(id)
      .then((ok) => {
        if (ok === false) {
          emitApiSyncError('Penghapusan berita gagal disinkronkan ke server.');
        }
      })
      .catch(() => emitApiSyncError('Gagal menghapus berita di server.'));
  };

  const deleteArticlesBulk = (ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return;

    let allowedIds = ids;
    if (isKcbi) {
      allowedIds = ids.filter(id => {
        const target = articles.find(a => String(a.id) === String(id));
        if (!target) return false;
        return (
          target.createdBy === 'kcbi' ||
          target.submittedBy === 'kcbi' ||
          target.submittedByUsername === 'kcbi' ||
          (target.author && target.author.toLowerCase().includes('kcbi')) ||
          (target.category && target.category.toUpperCase() === 'KCBI')
        );
      });
      if (allowedIds.length === 0) return;
    }

    const idSet = new Set();
    allowedIds.forEach(id => {
      const s = String(id);
      idSet.add(s);
      if (s.startsWith('wbn-')) {
        idSet.add(s.replace(/^wbn-/, ''));
      } else {
        idSet.add(`wbn-${s}`);
      }
    });

    const nextArticles = articles.filter(art => !idSet.has(String(art.id)));
    setArticles(nextArticles);
    persistJson('walubi_custom_articles', nextArticles);

    if (featuredArticleId && idSet.has(String(featuredArticleId))) {
      setFeaturedArticleId(null);
    }

    recordDeletedArticleIds(allowedIds);

    deleteApiArticlesBulk(allowedIds).catch(() => {
      allowedIds.forEach(id => deleteApiArticle(id).catch(() => {}));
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
    const updated = agendas.map(ag => ag.id === id ? { ...ag, ...item } : ag);
    const target = updated.find(ag => ag.id === id);
    setAgendas(updated);
    if (target) {
      fetch('/api/agendas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(target)
      }).catch(() => {});
    }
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

  // Direktori Vihara CRUD dengan Pengamanan Ketat Hak Akses Majelis (Data Isolation)
  const addVihara = (item) => {
    const userMajelis = currentUser?.role === 'Pengurus Majelis'
      ? (currentUser?.majelisCode || currentUser?.majelisName || '')
      : null;

    const payload = { ...item };
    if (userMajelis) {
      payload.majelis = userMajelis; // Paksa kunci ke majelis akun pengurus
    }

    const id = payload.id || `vih-${Date.now()}`;
    const newVihara = { ...payload, id };
    setViharas(prev => [newVihara, ...prev]);
    fetch('/api/viharas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newVihara)
    }).catch(() => {});
  };

  const updateVihara = (id, item) => {
    const userMajelis = currentUser?.role === 'Pengurus Majelis'
      ? (currentUser?.majelisCode || currentUser?.majelisName || '')
      : null;

    if (userMajelis) {
      const existing = viharas.find(v => String(v.id) === String(id));
      if (existing && !matchesMajelis(existing.majelis, userMajelis)) {
        console.warn(`[Akses Ditolak] Akun Majelis ${userMajelis} tidak berhak mengedit vihara milik majelis ${existing.majelis}`);
        return false;
      }
    }

    const payload = { ...item };
    if (userMajelis) {
      payload.majelis = userMajelis;
    }

    setViharas(prev => prev.map(v => String(v.id) === String(id) ? { ...v, ...payload } : v));
    fetch('/api/viharas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, id })
    }).catch(() => {});
    return true;
  };

  const deleteVihara = (id) => {
    const userMajelis = currentUser?.role === 'Pengurus Majelis'
      ? (currentUser?.majelisCode || currentUser?.majelisName || '')
      : null;

    if (userMajelis) {
      const existing = viharas.find(v => String(v.id) === String(id));
      if (existing && !matchesMajelis(existing.majelis, userMajelis)) {
        console.warn(`[Akses Ditolak] Akun Majelis ${userMajelis} tidak berhak menghapus vihara milik majelis ${existing.majelis}`);
        return false;
      }
    }

    setViharas(prev => prev.filter(v => String(v.id) !== String(id)));
    fetch(`/api/viharas/${id}`, { method: 'DELETE' }).catch(() => {});
    return true;
  };

  const clearAllViharas = () => {
    const userMajelis = currentUser?.role === 'Pengurus Majelis'
      ? (currentUser?.majelisCode || currentUser?.majelisName || '')
      : null;

    if (userMajelis) {
      const nextList = viharas.filter(v => !matchesMajelis(v.majelis, userMajelis));
      setViharas(nextList);
      persistJson('walubi_custom_viharas', nextList);
      fetch('/api/viharas', { method: 'DELETE' }).catch(() => {});
      return;
    }

    setViharas([]);
    localStorage.setItem('walubi_custom_viharas', JSON.stringify([]));
    fetch('/api/viharas', { method: 'DELETE' }).catch(() => {});
  };

  const resetViharasToDefault = () => {
    const userMajelis = currentUser?.role === 'Pengurus Majelis'
      ? (currentUser?.majelisCode || currentUser?.majelisName || '')
      : null;

    if (userMajelis && userMajelis !== 'ZFZ Kasogatan') {
      console.warn('Hanya Majelis ZFZ Kasogatan atau Administrator yang dapat memuat ulang 65 Data Resmi ZFZ.');
      return;
    }

    if (userMajelis === 'ZFZ Kasogatan') {
      const others = viharas.filter(v => !matchesMajelis(v.majelis, 'ZFZ Kasogatan'));
      const nextList = [...VIHARA_DIRECTORY_DATA, ...others];
      setViharas(nextList);
      persistJson('walubi_custom_viharas', nextList);
      return;
    }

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

  const importViharas = (newItems, shouldAppend = true) => {
    if (!Array.isArray(newItems) || newItems.length === 0) return;

    const userMajelis = currentUser?.role === 'Pengurus Majelis'
      ? (currentUser?.majelisCode || currentUser?.majelisName || '')
      : null;

    const normalized = newItems.map((item, idx) => ({
      id: item.id || `vih-imp-${Date.now()}-${idx}`,
      no: item.no || idx + 1,
      name: item.name || item.nama || 'Vihara',
      mandarinName: item.mandarinName || item.mandarin || '',
      tier: item.tier || item.tingkat || item.type || 'Vihara',
      type: item.type || item.tipe || 'Vihara',
      majelis: userMajelis || item.majelis || 'ZFZ Kasogatan',
      areaType: item.areaType === 'Pedesaan' ? 'Pedesaan' : 'Perkotaan',
      areaLabel: item.areaType === 'Pedesaan' ? 'Vihara Pedesaan' : 'Vihara Perkotaan',
      leader: item.leader || item.pimpinan || item.tangzhu || '',
      address: item.address || item.alamat || '',
      city: item.city || item.kota || '',
      province: item.province || item.provinsi || '',
      phone: item.phone || item.telepon || item.telp || '',
      whatsapp: item.whatsapp || item.wa || '',
      fax: item.fax || '',
      email: item.email || '',
      note: item.note || item.catatan || item.keterangan || '',
      schedule: item.schedule || item.jadwal || 'Kebaktian Rutin: Setiap Minggu & Hari Uposatha (Cap Go / Ce It)',
      coordinates: item.coordinates || {
        lat: Number(item.lat || item.latitude) || null,
        lng: Number(item.lng || item.longitude) || null
      },
      image: item.image || ''
    }));

    setViharas(prev => {
      if (userMajelis) {
        if (shouldAppend) {
          return [...normalized, ...prev];
        }
        const others = prev.filter(v => !matchesMajelis(v.majelis, userMajelis));
        return [...normalized, ...others];
      }
      return shouldAppend ? [...normalized, ...prev] : normalized;
    });

    normalized.forEach(v => {
      fetch('/api/viharas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(v)
      }).catch(() => {});
    });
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
      return [portalArticle, ...filtered];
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
      return [...formatted, ...filtered];
    });
  };

  const removeWorldNewsArticle = (id) => {
    const rawId = String(id).replace(/^wbn-/, '');
    const portalArticleId = `wbn-${rawId}`;
    setArticles(prev => (Array.isArray(prev) ? prev : []).filter(
      a => String(a.id) !== portalArticleId && String(a.id) !== String(id)
    ));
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

  // Penambahan & Penerapan Foto Resmi Semua Ketua DPD se-Indonesia Sekali Klik
  const applyAllOfficialDpdPhotos = (customList) => {
    const baseList = customList || dpdList;
    const enriched = enrichDpdListWithOfficialPhotos(baseList);
    setDpdList(enriched);
    try {
      localStorage.setItem('walubi_custom_dpd', JSON.stringify(enriched));
    } catch (e) {
      console.error(e);
    }
    // Sinkronkan ke backend API / database server
    fetch('/api/dpd/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dpds: enriched, mode: 'replace' })
    }).catch(() => {});
    return enriched;
  };

  // DPD User Accounts Management (Restricted to Admin & Super Admin Only)
  // DPD Accounts CRUD (sinkron ke server tanpa plaintext password di localStorage)
  const updateDpdAccount = async (id, updatedFields) => {
    const cleanFields = stripPlaintextAccountFields([updatedFields])[0];
    setDpdAccounts(prev => prev.map(acc => acc.id === id ? { ...acc, ...cleanFields } : acc));
    const res = await saveDpdAccountApi(cleanFields, id);
    if (!res?.success) {
      emitApiSyncError(res?.error || 'Pembaruan akun DPD gagal disimpan ke server.');
      return null;
    }
    if (res.data) {
      const cleanRec = stripPlaintextAccountFields([res.data])[0];
      setDpdAccounts(prev => prev.map(acc => acc.id === id ? cleanRec : acc));
    }
    return res.data;
  };

  const resetDpdAccountPassword = async (id, newPassword) => {
    const res = await changeDpdPasswordApi(id, '', newPassword || '');
    if (!res?.success) {
      throw new Error(res?.error || 'Gagal me-reset kata sandi akun DPD di server.');
    }
    const now = new Date().toISOString();
    setDpdAccounts(prev => prev.map(acc => acc.id === id ? { ...acc, hasPassword: true, passwordUpdatedAt: now, tokenVersion: Number(acc.tokenVersion || 1) + 1 } : acc));
    return { success: true, temporaryPassword: res.temporaryPassword || newPassword };
  };

  const addDpdAccount = async (newAcc) => {
    const res = await saveDpdAccountApi(newAcc);
    if (!res?.success || !res.data) {
      throw new Error(res?.error || 'Gagal mendaftarkan akun DPD baru ke server.');
    }
    const cleanItem = stripPlaintextAccountFields([res.data])[0];
    setDpdAccounts(prev => [...prev.filter(a => a.id !== cleanItem.id), cleanItem]);
    return { account: cleanItem, temporaryPassword: res.temporaryPassword };
  };

  const deleteDpdAccount = async (id) => {
    const res = await deleteDpdAccountApi(id);
    if (!res?.success) {
      throw new Error(res?.error || 'Gagal menghapus akun DPD di server.');
    }
    setDpdAccounts(prev => prev.filter(acc => acc.id !== id));
    return true;
  };

  // DPC (Dewan Pengurus Cabang Kota & Kabupaten) Methods
  const addDpc = (newDpc) => {
    const cleanCity = (newDpc.city || newDpc.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const id = newDpc.id || `dpc-${cleanCity || Date.now()}`;
    const item = {
      ...newDpc,
      id,
      name: newDpc.name || `DPC WALUBI ${newDpc.city || 'Kota'}`,
      province: newDpc.province || 'DKI Jakarta',
      city: newDpc.city || 'Kota',
      type: newDpc.type || 'Kota',
      leader: newDpc.leader || 'Ketua DPC',
      secretary: newDpc.secretary || '',
      phone: newDpc.phone || '',
      email: newDpc.email || '',
      address: newDpc.address || '',
      period: newDpc.period || '2024–2029',
      skNumber: newDpc.skNumber || '',
      username: newDpc.username || `dpc_${cleanCity || Date.now()}`,
      password: newDpc.password || `dpc_${cleanCity || 'walubi'}@2026`,
      status: newDpc.status || 'Aktif'
    };
    setDpcList(prev => [item, ...prev]);
    secureFetch('/api/dpc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item)
    })
      .then((res) => {
        if (!res.ok) emitApiSyncError('Data DPC gagal disimpan ke server.');
      })
      .catch(() => emitApiSyncError('Gagal terhubung ke server saat menyimpan data DPC.'));
    return item;
  };

  const updateDpc = (id, updatedFields) => {
    setDpcList(prev => prev.map(d => String(d.id) === String(id) ? { ...d, ...updatedFields } : d));
    secureFetch('/api/dpc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...updatedFields, id })
    })
      .then((res) => {
        if (!res.ok) emitApiSyncError('Pembaruan data DPC gagal disimpan ke server.');
      })
      .catch(() => emitApiSyncError('Gagal terhubung ke server saat memperbarui data DPC.'));
  };

  const deleteDpc = (id) => {
    setDpcList(prev => prev.filter(d => String(d.id) !== String(id)));
    secureFetch(`/api/dpc/${id}`, { method: 'DELETE' })
      .then((res) => {
        if (!res.ok) emitApiSyncError('Penghapusan data DPC gagal disinkronkan ke server.');
      })
      .catch(() => emitApiSyncError('Gagal menghapus data DPC di server.'));
  };

  const resetDpcList = () => {
    setDpcList(DEFAULT_DPC_DATA);
    localStorage.removeItem('walubi_custom_dpc');
  };

  // 14 Majelis User Accounts Management (sinkron ke server tanpa plaintext password di localStorage)
  const updateMajelisAccount = async (id, updatedFields) => {
    const cleanFields = stripPlaintextAccountFields([updatedFields])[0];
    setMajelisAccounts(prev => prev.map(acc => acc.id === id ? { ...acc, ...cleanFields } : acc));
    const res = await saveMajelisAccountApi(cleanFields, id);
    if (!res?.success) {
      emitApiSyncError(res?.error || 'Pembaruan akun Majelis gagal disimpan ke server.');
      return null;
    }
    if (res.data) {
      const cleanRec = stripPlaintextAccountFields([res.data])[0];
      setMajelisAccounts(prev => prev.map(acc => acc.id === id ? cleanRec : acc));
    }
    return res.data;
  };

  const resetMajelisAccountPassword = async (id, newPassword) => {
    const res = await changeMajelisPasswordApi(id, '', newPassword || '');
    if (!res?.success) {
      throw new Error(res?.error || 'Gagal me-reset kata sandi Majelis di server.');
    }
    const now = new Date().toISOString();
    setMajelisAccounts(prev => prev.map(acc => acc.id === id ? { ...acc, hasPassword: true, passwordUpdatedAt: now, tokenVersion: Number(acc.tokenVersion || 1) + 1 } : acc));
    return { success: true, temporaryPassword: res.temporaryPassword || newPassword };
  };

  const addMajelisAccount = async (newAcc) => {
    const res = await saveMajelisAccountApi(newAcc);
    if (!res?.success || !res.data) {
      throw new Error(res?.error || 'Gagal mendaftarkan akun Majelis baru ke server.');
    }
    const cleanItem = stripPlaintextAccountFields([res.data])[0];
    setMajelisAccounts(prev => [...prev.filter(a => a.id !== cleanItem.id), cleanItem]);
    return { account: cleanItem, temporaryPassword: res.temporaryPassword };
  };

  const deleteMajelisAccount = async (id) => {
    const res = await deleteMajelisAccountApi(id);
    if (!res?.success) {
      throw new Error(res?.error || 'Gagal menghapus akun Majelis di server.');
    }
    setMajelisAccounts(prev => prev.filter(acc => acc.id !== id));
    return true;
  };

  const changeMajelisSelfPassword = async (majelisId, currentPassword, newPassword) => {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('Kata sandi baru minimal 6 karakter.');
    }
    const res = await changeMajelisPasswordApi(majelisId, currentPassword, newPassword);
    if (!res?.success) {
      throw new Error(res?.error || 'Gagal memperbarui kata sandi Majelis. Periksa sandi lama Anda.');
    }
    return true;
  };

  const changeSelfPassword = async (currentPassword, newPassword) => {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('Kata sandi baru minimal 6 karakter.');
    }
    const res = await changeSelfPasswordApi(currentPassword, newPassword);
    if (!res?.success) {
      throw new Error(res?.error || 'Gagal memperbarui kata sandi akun.');
    }
    return res;
  };

  const impersonateAccount = async (targetType, targetId) => {
    const res = await impersonateAccountApi(targetType, targetId);
    if (!res?.success || !res.user) {
      throw new Error(res?.error || 'Gagal beralih ke sesi akun tujuan.');
    }
    setIsAuthenticated(true);
    setCurrentUser(res.user);
    setIsLiveEditingFrontpage(false);
    localStorage.setItem('walubi_auth', 'true');
    localStorage.setItem('walubi_user', JSON.stringify(res.user));
    localStorage.removeItem('walubi_admin_active_tab');
    return res;
  };

  const resetAllAccounts = async (payload) => {
    const res = await resetAllAccountsApi(payload);
    if (!res?.success) {
      throw new Error(res?.error || 'Gagal menjalankan reset massal akun.');
    }
    await refreshManagedAccounts();
    return res;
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
    secureFetch(`/api/majelis/${id}`, { method: 'DELETE' })
      .then((res) => {
        if (!res.ok) emitApiSyncError('Penghapusan data Majelis gagal disinkronkan ke server.');
      })
      .catch(() => emitApiSyncError('Gagal menghapus data Majelis di server.'));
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
      image: data.image || (data.images?.[0]) || DEFAULT_ARTICLE_IMAGE,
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

  // Self-Service Change Password for DPD User (verifikasi scrypt dilakukan di server)
  const changeDpdSelfPassword = async (dpdId, currentPassword, newPassword) => {
    if (!currentPassword) {
      throw new Error('Kata sandi saat ini wajib diisi.');
    }
    if (!newPassword || newPassword.length < 6) {
      throw new Error('Kata sandi baru minimal 6 karakter.');
    }

    const res = await changeDpdPasswordApi(dpdId, currentPassword, newPassword);
    if (!res?.success) {
      throw new Error(res?.error || 'Gagal memperbarui kata sandi DPD. Periksa kata sandi saat ini.');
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

    // Try sending to REST API (sertakan challengePayload & honeypot bila ada)
    try {
      await submitAspirationApi({
        ...newAspiration,
        ...(data.hp_website ? { hp_website: data.hp_website } : {}),
        ...(data.challengePayload ? { challengePayload: data.challengePayload } : {})
      });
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
      cover: mag.cover || DEFAULT_MAGAZINE_COVER,
      localCover: mag.localCover || '/images/warta-xxv.png',
      buttonText: mag.buttonText || 'Baca Edisi Ini',
      pdfUrl: mag.pdfUrl || 'https://1drv.ms/b/c/4fee0bcc6b0ef184/IQABidjTyc1-Spr550gZ2YYgATPgMre5KsUMRpxcVHvAwXo?e=2HweTe',
      platform: mag.platform || 'OneDrive',
      pages: Number(mag.pages) || 40,
      badge: mag.badge || 'Resmi',
      description: mag.description || 'Edisi digital publikasi warta majelis dan kegiatan kemanusiaan WALUBI se-Indonesia.'
    };
    setMagazinesList(prev => [newMag, ...prev]);
    secureFetch('/api/magazines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newMag)
    })
      .then((res) => {
        if (!res.ok) emitApiSyncError('Data majalah baru gagal disimpan ke server.');
      })
      .catch(() => emitApiSyncError('Gagal terhubung ke server saat menyimpan majalah.'));
    return newMag;
  };

  const updateMagazine = (id, fields) => {
    const updated = magazinesList.map(m => m.id === id ? { ...m, ...fields } : m);
    const target = updated.find(m => m.id === id);
    setMagazinesList(updated);
    if (target) {
      fetch('/api/magazines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(target)
      }).catch(() => {});
    }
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
      badge: ''
    };
    setWaisakBooksList(prev => sortWaisakBooksByYear([newBook, ...prev], 'year-desc'));
    fetch('/api/waisak-books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBook)
    }).catch(() => {});
    return newBook;
  };

  const updateWaisakBook = (id, fields) => {
    const updated = waisakBooksList.map(b => b.id === id ? { ...b, ...fields } : b);
    const target = updated.find(b => b.id === id);
    setWaisakBooksList(sortWaisakBooksByYear(updated, 'year-desc'));
    if (target) {
      fetch('/api/waisak-books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(target)
      }).catch(() => {});
    }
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
      badge: ''
    };
    setWaisakBooksList(prev => sortWaisakBooksByYear([duplicated, ...prev], 'year-desc'));
    fetch('/api/waisak-books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(duplicated)
    }).catch(() => {});
    return duplicated;
  };

  const resetWaisakBooks = () => {
    const sorted = sortWaisakBooksByYear(WAISAK_BOOKS_DATA, 'year-desc');
    setWaisakBooksList(sorted);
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
      },
      sekretariat: (() => {
        const defSek = DEFAULT_ORGANIZATION_CONTENT.sekretariat || {};
        let rawStaff = Array.isArray(importedData.sekretariat?.staff) && importedData.sekretariat.staff.length > 0
          ? [...importedData.sekretariat.staff]
          : [...(defSek.staff || [])];
        const hasYoga = rawStaff.some(s => (s?.name || '').toLowerCase().includes('yoga sunjaya'));
        if (!hasYoga) {
          rawStaff.push({ no: rawStaff.length + 1, name: "Yoga Sunjaya", role: "Sekretariat", photo: "" });
        }
        const mansyurItem = rawStaff.find(s => (s?.name || '').toLowerCase().includes('mansyur'));
        if (mansyurItem) {
          rawStaff = rawStaff.filter(s => !((s?.name || '').toLowerCase().includes('mansyur')));
          rawStaff.push(mansyurItem);
        }
        const cleanedStaff = rawStaff
          .filter(stf => {
            const n = (stf?.name || '').toLowerCase();
            return !n.includes('sim hoat');
          })
          .map((stf, idx) => ({
            ...stf,
            no: idx + 1,
            photo: stf.photo || (stf.name?.toLowerCase().includes('rusidi') ? '/images/staff/rusidi.png' : '')
          }));
        return {
          ...defSek,
          ...(importedData.sekretariat || {}),
          staff: cleanedStaff
        };
      })()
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
    setWaisakContent(prev => ({ ...prev, ...data }));
    if (data.tabTitles) {
      setMenuTitles(mt => ({
        ...mt,
        waisakTabProsesi: data.tabTitles.prosesi || mt?.waisakTabProsesi || 'Rundown Acara',
        waisakTabStreaming: data.tabTitles.streaming || mt?.waisakTabStreaming || 'Live Streaming',
        waisakTabTema: data.tabTitles.tema || mt?.waisakTabTema || 'Tema & Makna Waisak'
      }));
    }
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
    const list = Array.isArray(videosList) ? videosList : [];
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
    setVideosList(updated);
    if (target) {
      fetch('/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(target)
      }).catch(() => {});
    }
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
    setVideosList([]);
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
        const sorted = sortWaisakBooksByYear(payload.waisakBooksList, 'year-desc');
        setWaisakBooksList(sorted);
        localStorage.setItem('walubi_custom_waisak_books', JSON.stringify(sorted));
        restoredSummary.waisakBooks = sorted.length;
      } else {
        const existingIds = new Set(waisakBooksList.map(b => String(b.id)));
        const newItems = payload.waisakBooksList.filter(b => !existingIds.has(String(b.id)));
        const merged = sortWaisakBooksByYear([...waisakBooksList, ...newItems], 'year-desc');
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

    // 4b. Majelis Accounts (tanpa plaintext password)
    if (Array.isArray(payload.majelisAccounts)) {
      const cleanMaj = stripPlaintextAccountFields(payload.majelisAccounts);
      setMajelisAccounts(cleanMaj);
      localStorage.setItem('walubi_custom_majelis_accounts_v2', JSON.stringify(cleanMaj));
      localStorage.setItem('walubi_custom_majelis_accounts', JSON.stringify(cleanMaj));
      restoredSummary.majelisAccounts = cleanMaj.length;
    }

    // 5. DPD Accounts & Broadcasts (tanpa plaintext password)
    if (Array.isArray(payload.dpdAccounts)) {
      const cleanDpd = stripPlaintextAccountFields(payload.dpdAccounts);
      setDpdAccounts(cleanDpd);
      localStorage.setItem('walubi_custom_dpd_accounts', JSON.stringify(cleanDpd));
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

    const updatedSnapshots = [newSnapshot, ...localSnapshots].slice(0, 10);
    setLocalSnapshots(updatedSnapshots);
    persistJson('walubi_local_snapshots', updatedSnapshots);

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
    const updated = localSnapshots.filter(s => s.id !== snapshotId);
    setLocalSnapshots(updated);
    persistJson('walubi_local_snapshots', updated);
  };

  const clearAllLocalSnapshots = () => {
    setLocalSnapshots([]);
    try {
      localStorage.removeItem('walubi_local_snapshots');
    } catch (e) {}
  };

  const contextValue = useMemo(() => ({
        isAuthenticated,
        currentUser,
        isSuperAdmin,
        isAdmin,
        isPengurusMajelis,
        isPengurusDpd,
        isKontributor,
        isKcbi,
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
        archiveOldArticles,
        archiveSingleArticle,
        restoreArchivedArticle,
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
        applyAllOfficialDpdPhotos,
        dpdAccounts,
        updateDpdAccount,
        resetDpdAccountPassword,
        addDpdAccount,
        deleteDpdAccount,
        dpcList,
        addDpc,
        updateDpc,
        deleteDpc,
        resetDpcList,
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
        sortWaisakBooksByYear,
        parseWaisakBookYear,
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
        maintenanceSettings,
        updateMaintenanceSettings,
        toggleMaintenanceMode,
        resetMaintenanceSettings,
        DEFAULT_MAINTENANCE_SETTINGS,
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
        buddhistEvents,
        addBuddhistEvent,
        updateBuddhistEvent,
        deleteBuddhistEvent,
        resetBuddhistEvents,
        viharas,
        addVihara,
        updateVihara,
        deleteVihara,
        clearAllViharas,
        resetViharasToDefault,
        importViharas,
        publishWorldNewsArticle,
        publishWorldNewsArticles,
        removeWorldNewsArticle,
        resetToDefaults,
        DEFAULT_ROLE_DEFINITIONS,
        DEFAULT_ROLE_PERMISSIONS,
        DEFAULT_STAFF_USERS,
        rolePermissions,
        updateRolePermission,
        setAllPermissionsForRole,
        resetRolePermissions,
        hasRolePermission,
        staffUsers,
        addStaffUser,
        updateStaffUser,
        deleteStaffUser,
        toggleStaffUserStatus,
        resetStaffUserPassword,
        resetStaffUsers,
        refreshManagedAccounts,
        changeSelfPassword,
        impersonateAccount,
        resetAllAccounts,
        DEFAULT_CLOUDFLARE_SETTINGS,
        cloudflareSettings,
        updateCloudflareSettings,
        toggleCloudflareEnabled,
        resetCloudflareSettings,
        lastBackupTime,
        localSnapshots,
        exportFullBackup,
        downloadBackupFile,
        restoreFromBackup,
        createLocalSnapshot,
        restoreLocalSnapshot,
        deleteLocalSnapshot,
        clearAllLocalSnapshots
      }), [
        isAuthenticated,
        currentUser,
        isSuperAdmin,
        isAdmin,
        isPengurusMajelis,
        isPengurusDpd,
        isKontributor,
        isKcbi,
        dbConnection,
        isLiveEditingFrontpage,
        frontpageSettings,
        articles,
        featuredArticleId,
        agendas,
        featuredVideo,
        stats,
        dpdList,
        dpdAccounts,
        dpcList,
        dpdBroadcasts,
        aspirations,
        majelisList,
        majelisAccounts,
        magazinesList,
        waisakBooksList,
        organizationContent,
        siteModules,
        maintenanceSettings,
        menuTitles,
        waisakContent,
        baksosContent,
        videosList,
        videoSyncStatus,
        siteInfo,
        buddhistEvents,
        viharas,
        rolePermissions,
        staffUsers,
        cloudflareSettings,
        lastBackupTime,
        localSnapshots
      ]);

  return (
    <AdminContext.Provider value={contextValue}>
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
