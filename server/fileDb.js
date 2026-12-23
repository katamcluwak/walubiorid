import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getFilePath(collection) {
  return path.join(DATA_DIR, `${collection}.json`);
}

// In-memory cache with mtime invalidation for ultra-fast reads & dynamic freshness
const cache = {};
const writeQueues = new Map();
const writeHooks = new Set();

export function registerWriteHook(hookFn) {
  if (typeof hookFn !== 'function') {
    return () => {};
  }
  writeHooks.add(hookFn);
  return () => {
    writeHooks.delete(hookFn);
  };
}

export async function flushCollectionWrites(collection = null) {
  if (collection) {
    while (writeQueues.has(collection)) {
      await writeQueues.get(collection);
    }
    return;
  }
  while (writeQueues.size > 0) {
    await Promise.all(Array.from(writeQueues.values()));
  }
}

export function readCollection(collection, defaultValue = [], forceFresh = false) {
  const file = getFilePath(collection);
  if (!fs.existsSync(file)) {
    return defaultValue;
  }
  try {
    const stats = fs.statSync(file);
    const cached = cache[collection];
    if (!forceFresh && cached && cached._mtime === stats.mtimeMs) {
      return cached.data;
    }
    const raw = fs.readFileSync(file, 'utf8');
    const parsed = JSON.parse(raw);
    cache[collection] = { _mtime: stats.mtimeMs, data: parsed };
    return parsed;
  } catch (err) {
    console.error(`[FileDb] Error reading collection "${collection}":`, err.message);
    return defaultValue;
  }
}

export function writeCollection(collection, data, { skipHooks = false } = {}) {
  const file = getFilePath(collection);
  // Atomic File Write: Tulis ke berkas temporer terlebih dahulu, lalu ganti nama secara atomik
  // Mencegah berkas menjadi 0-byte atau korup saat server mati atau restart mendadak
  const tempFile = `${file}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
  try {
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tempFile, file);
    try {
      const stats = fs.statSync(file);
      cache[collection] = { _mtime: stats.mtimeMs, data };
    } catch {
      cache[collection] = { _mtime: Date.now(), data };
    }

    const hooksSnapshot = skipHooks ? [] : Array.from(writeHooks);
    if (hooksSnapshot.length > 0) {
      const prev = writeQueues.get(collection) || Promise.resolve();
      const next = prev
        .catch(() => {})
        .then(async () => {
          for (const hook of hooksSnapshot) {
            try {
              await hook(collection, data);
            } catch (hookErr) {
              console.error(`[FileDb] Write hook error for "${collection}":`, hookErr?.message || hookErr);
            }
          }
        });
      const tracked = next.finally(() => {
        if (writeQueues.get(collection) === tracked) {
          writeQueues.delete(collection);
        }
      });
      writeQueues.set(collection, tracked);
    }

    return true;
  } catch (err) {
    try {
      if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
    } catch {}
    console.error(`[FileDb] Error writing collection "${collection}":`, err.message);
    return false;
  }
}

/**
 * Seed all collections if not present
 */
export async function initFileDb() {
  try {
    // 1. Articles
    if (!fs.existsSync(getFilePath('articles'))) {
      const { ARTICLES_DATA } = await import('../src/data/walubiData.js');
      writeCollection('articles', ARTICLES_DATA || []);
      console.log(`[FileDb] Initialized articles collection (${(ARTICLES_DATA || []).length} items)`);
    }

    // 2. DPD
    if (!fs.existsSync(getFilePath('dpd'))) {
      const { DPD_DATA } = await import('../src/data/walubiData.js');
      writeCollection('dpd', DPD_DATA || []);
      console.log(`[FileDb] Initialized DPD collection (${(DPD_DATA || []).length} items)`);
    }

    // 3. Majelis
    if (!fs.existsSync(getFilePath('majelis'))) {
      const { MAJELIS_DATA } = await import('../src/data/walubiData.js');
      writeCollection('majelis', MAJELIS_DATA || []);
      console.log(`[FileDb] Initialized Majelis collection (${(MAJELIS_DATA || []).length} items)`);
    }

    // 4. Agendas
    if (!fs.existsSync(getFilePath('agendas'))) {
      const { AGENDAS_DATA } = await import('../src/data/walubiData.js');
      writeCollection('agendas', AGENDAS_DATA || []);
    }

    // 5. Magazines
    if (!fs.existsSync(getFilePath('magazines'))) {
      const { MAGAZINES_DATA } = await import('../src/data/walubiData.js');
      writeCollection('magazines', MAGAZINES_DATA || []);
    }

    // 6. Videos
    if (!fs.existsSync(getFilePath('videos'))) {
      const { DEFAULT_VIDEOS_LIST } = await import('../src/data/defaultSiteContent.js');
      writeCollection('videos', DEFAULT_VIDEOS_LIST || []);
      console.log(`[FileDb] Initialized Videos collection (${(DEFAULT_VIDEOS_LIST || []).length} items)`);
    }

    // 7. Site Modules
    if (!fs.existsSync(getFilePath('site_modules'))) {
      const { DEFAULT_SITE_MODULES } = await import('../src/context/AdminContext.jsx').catch(() => ({
        DEFAULT_SITE_MODULES: {
          berita: { id: 'berita', name: 'Berita & Warta WALUBI', category: 'Publikasi', enabled: true },
          majalah: { id: 'majalah', name: 'Majalah & Tabloid Digital', category: 'Media Digital', enabled: true },
          dpd: { id: 'dpd', name: 'Direktori DPD WALUBI se-Indonesia', category: 'Organisasi Daerah', enabled: true },
          majelis: { id: 'majelis', name: 'Direktori Majelis Anggota WALUBI', category: 'Kelembagaan', enabled: true },
          aspirasi: { id: 'aspirasi', name: 'Layanan Aspirasi & Pertanyaan Umat', category: 'Layanan Umat', enabled: true },
          organisasi: { id: 'organisasi', name: 'Struktur Organisasi & AD/ART', category: 'Profil Organisasi', enabled: true },
          waisak: { id: 'waisak', name: 'Waisak Nasional Candi Borobudur', category: 'Hari Suci & Tradisi', enabled: true },
          baksos: { id: 'baksos', name: 'Bakti Sosial Kemanusiaan', category: 'Kemanusiaan', enabled: true },
          agenda: { id: 'agenda', name: 'Agenda & Kalender Kegiatan', category: 'Kalender', enabled: true },
          video: { id: 'video', name: 'Galeri Video & Siaran Multimedia', category: 'Multimedia', enabled: true }
        }
      }));
      writeCollection('site_modules', DEFAULT_SITE_MODULES);
    }

    // 8. Menu Titles
    if (!fs.existsSync(getFilePath('menu_titles'))) {
      const defaultMenuTitles = {
        home: 'Beranda',
        about: 'Tentang Kami',
        profil: 'Profil & Sejarah WALUBI',
        adart: 'Anggaran Dasar & ART (AD/ART)',
        struktur: 'Struktur Organisasi & Pimpinan',
        dewan: 'Dewan WALUBI & Vidyaka Sabha',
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
        aspirasi: 'Layanan Aspirasi Umat'
      };
      writeCollection('menu_titles', defaultMenuTitles);
    }

    // 9. Aspirations
    if (!fs.existsSync(getFilePath('aspirations'))) {
      const defaultAspirations = [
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
      writeCollection('aspirations', defaultAspirations);
    }

    // 10. Frontpage Settings
    if (!fs.existsSync(getFilePath('frontpage_settings'))) {
      const defaultFrontpage = {
        heroHeadline: 'Merawat Kebersamaan, Mengabdi untuk Kemanusiaan',
        heroSubline: 'Wadah tunggal pemersatu majelis dan umat Buddha Indonesia dalam pengabdian kepada bangsa dan negara.',
        announcementBanner: 'Peringatan Hari Suci Tri Suci Waisak 2568 BE / 2026 di Candi Borobudur'
      };
      writeCollection('frontpage_settings', defaultFrontpage);
    }

    // 11. Activity Logs
    if (!fs.existsSync(getFilePath('activity_logs'))) {
      writeCollection('activity_logs', [
        {
          id: 1,
          username: 'System',
          action: 'INIT',
          entity_type: 'SYSTEM',
          entity_id: '1',
          details: 'Sistem database terpadu DPP WALUBI berhasil diinisialisasi',
          created_at: new Date().toISOString()
        }
      ]);
    }

    console.log('[FileDb] Embedded JSON database initialized successfully.');
  } catch (err) {
    console.error('[FileDb] Initialization error:', err);
  }
}

// Data synchronization snapshot (eksklusikan data sensitif/privat secara default)
export function getAllSnapshot({ includePrivate = false } = {}) {
  const articles = readCollection('articles', []);
  const snapshot = {
    articles: includePrivate ? articles : articles.filter(a => a.status === 'published' || !a.status),
    dpd: readCollection('dpd', []),
    majelis: readCollection('majelis', []),
    agendas: readCollection('agendas', []),
    magazines: readCollection('magazines', []),
    videos: readCollection('videos', []),
    siteModules: readCollection('site_modules', {}),
    menuTitles: readCollection('menu_titles', {}),
    frontpage: readCollection('frontpage_settings', {})
  };
  if (includePrivate) {
    snapshot.aspirations = readCollection('aspirations', []);
  }
  return snapshot;
}
