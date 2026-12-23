import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { fileURLToPath } from 'url';
import pool, { testConnection } from './db.js';
import {
  initFileDb,
  readCollection,
  writeCollection,
  getAllSnapshot
} from './fileDb.js';
import { fetchAndTranslateBuddhistNews, BUDDHIST_RSS_SOURCES, RSS_SOURCES_INFO, inspectRssFeed, translateAndAnalyzeWithGemini, translateTextNMT } from './buddhistNewsFetcher.js';
import { translatePaliSegment, translatePaliTitle, refineTipitakaIndonesian } from './tipitakaTranslator.js';
import { signToken, verifyToken, setAuthCookie, clearAuthCookie, parseCookies } from './jwtHelper.js';
import { hashPassword, verifyPassword } from './passwordHelper.js';
import { createRateLimiter, validateUploadFile, requireAdminAuth, requireDpdOrAdminAuth } from './securityMiddleware.js';
import { storageAdapter } from './storageAdapter.js';
import { verifyDatabaseConnection, initMysqlSchema, migrateJsonToMysql, getDatabaseStatus } from './dbRepository.js';
import { scanOrphanedUploads, cleanupOrphanedUploads } from './mediaCleanupHelper.js';
import { createFullBackup } from '../scripts/backup_walubi.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Trust Proxy: Membaca IP asli klien secara aman dari reverse-proxy Nginx / Cloudflare
app.set('trust proxy', 1);

// Rate Limiters (DDoS & Brute-Force Defense)
const loginLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 10, message: 'Terlalu banyak percobaan masuk. Mohon tunggu 1 menit.' });
const uploadLimiter = createRateLimiter({ windowMs: 5 * 60 * 1000, max: 60, message: 'Batas frekuensi upload tercapai. Mohon tunggu beberapa saat.' });
const aspirasiLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 5, message: 'Batas pengiriman pesan tercapai. Mohon tunggu 15 menit.' });
const pdfProxyLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 300, message: 'Batas pembacaan dokumen tercapai. Silakan coba 1 menit lagi.' });
const globalApiLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 120, message: 'Terlalu banyak permintaan API. Mohon perlambat lalu lintas Anda.' });

// Initialize embedded JSON file database on boot
await initFileDb();

// Inisialisasi Database Relasional MySQL jika tersedia
await verifyDatabaseConnection();
await initMysqlSchema();

// ── Muat API Key dari fileDb jika belum ada di env ─────────────────────────
(function loadSecureConfig() {
  try {
    const secureConfig = readCollection('secure_config', {});
    if (secureConfig.geminiApiKey && !process.env.GEMINI_API_KEY) {
      process.env.GEMINI_API_KEY = secureConfig.geminiApiKey;
      console.log('[Config] ✅ Gemini API Key dimuat dari konfigurasi tersimpan.');
    }
  } catch (e) {
    console.warn('[Config] Gagal memuat secure config:', e.message);
  }
})();

// Middleware: CORS dengan dukungan credentials untuk session cookies
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (process.env.CORS_ORIGIN === '*' || process.env.CORS_ORIGIN === origin) {
      return callback(null, true);
    }
    const allowedPatterns = [
      /^https?:\/\/localhost(:\d+)?$/,
      /^https?:\/\/127\.0\.0\.1(:\d+)?$/,
      /^https?:\/\/.*\.walubi\.or\.id$/,
      /^https:\/\/walubi\.or\.id$/
    ];
    if (allowedPatterns.some(pattern => pattern.test(origin))) {
      return callback(null, true);
    }
    if (process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true
}));

// HTTP Security Headers (Anti-Clickjacking, Anti-MIME sniffing, Safe Referrer)
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// Global JSON parser dengan batas aman 2MB untuk mencegah serangan DoS Memory Exhaustion
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Proteksi Rate Limiting Global pada rute API
app.use('/api', globalApiLimiter);

// Static uploads serving dengan Cache-Control 7 hari untuk efisiensi bandwidth seluler
const uploadsDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir, {
  maxAge: '7d',
  etag: true,
  lastModified: true
}));

// Helper: Logging aktivitas (Dual-engine: MySQL + fileDb)
async function logActivity(userId, username, action, entityType, entityId, details) {
  const newLog = {
    id: Date.now(),
    user_id: userId || null,
    username: username || 'System',
    action,
    entity_type: entityType,
    entity_id: entityId,
    details,
    created_at: new Date().toISOString()
  };

  try {
    const isDbOk = await testConnection();
    if (isDbOk) {
      await pool.query(
        `INSERT INTO activity_logs (user_id, username, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)`,
        [userId || null, username || 'System', action, entityType, entityId, details]
      );
    }
  } catch (e) {
    // MySQL error, silent fallback
  }

  // Always append to fileDb activity_logs
  try {
    const logs = readCollection('activity_logs', []);
    logs.unshift(newLog);
    if (logs.length > 500) logs.pop();
    writeCollection('activity_logs', logs);
  } catch (e) {
    console.error('Failed to write activity log to fileDb:', e.message);
  }
}

// -------------------------------------------------------------
// 1. HEALTH CHECK & INFO
// -------------------------------------------------------------
app.get('/api/health', async (req, res) => {
  const isDbOk = await testConnection();
  res.json({
    status: 'ok',
    message: 'DPP WALUBI REST API Server Aktif',
    database: isDbOk ? 'Connected (MySQL)' : 'Active (Embedded File Database / Fallback)',
    storage: 'Dual-Engine Persistence Active',
    timestamp: new Date().toISOString()
  });
});

// -------------------------------------------------------------
// 2. FULL SNAPSHOT SYNC (Single Round-Trip Sync)
// -------------------------------------------------------------
app.get('/api/sync/all', async (req, res) => {
  try {
    const isDbOk = await testConnection();
    const snapshot = getAllSnapshot();

    // If MySQL is alive, sync latest articles if available
    if (isDbOk) {
      try {
        const [rows] = await pool.query('SELECT * FROM articles ORDER BY id DESC LIMIT 200');
        if (rows && rows.length > 0) {
          snapshot.articles = rows.map(art => ({
            ...art,
            category: art.category_name || art.category,
            author: art.author_name || art.author,
            readTime: art.read_time || art.readTime,
            date: art.published_date || art.date,
            images: typeof art.images === 'string' ? JSON.parse(art.images) : (art.images || [art.image]),
            hashtags: typeof art.hashtags === 'string' ? JSON.parse(art.hashtags) : (art.hashtags || ['#Walubi'])
          }));
        }
      } catch (err) {
        // Fall back to snapshot.articles
      }
    }

    res.json({
      success: true,
      data: snapshot,
      syncedAt: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// -------------------------------------------------------------
// 3. SECURE AUTHENTICATION (RBAC with Scrypt Hash Verification)
// -------------------------------------------------------------
app.post('/api/auth/login', loginLimiter, async (req, res) => {
  const { username, password } = req.body;
  const u = (username || '').trim().toLowerCase();
  const p = (password || '').trim();

  if (!u || !p) {
    return res.status(400).json({
      success: false,
      error: 'Nama pengguna dan kata sandi wajib diisi.'
    });
  }

  // 1. Periksa Kredensial Administrator & Kontributor Pusat (Scrypt Hash)
  const adminCreds = readCollection('admin_credentials', {});
  const adminUsers = ['admin', 'walubi_admin', 'dppwalubi@gmail.com', 'walubi', 'superadmin'];
  const contributorUsers = ['kontributor', 'penulis', 'author', 'wartawan', 'kontributor_walubi'];

  if (adminUsers.includes(u)) {
    const adminRecord = adminCreds['admin'] || {};
    const isMatch = verifyPassword(p, adminRecord.passwordHash || adminRecord.password || 'walubi2026');
    if (isMatch) {
      const user = {
        username: u,
        name: adminRecord.name || 'Administrator DPP WALUBI',
        role: 'Super Administrator',
        email: adminRecord.email || 'dppwalubi@gmail.com',
        avatar: adminRecord.avatar || '/logos/walubi-icon.png',
        canPublishDirectly: true,
        canExportReports: true,
        loginTime: new Date().toISOString()
      };
      const token = signToken({ username: u, role: user.role, name: user.name });
      setAuthCookie(res, token);
      await logActivity(1, u, 'LOGIN', 'USER', '1', 'Login Super Administrator terverifikasi');
      return res.json({ success: true, user, token });
    }
  }

  if (contributorUsers.includes(u)) {
    const contRecord = adminCreds['kontributor'] || {};
    const isMatch = verifyPassword(p, contRecord.passwordHash || contRecord.password || 'walubi2026');
    if (isMatch) {
      const user = {
        username: u,
        name: contRecord.name || 'Kontributor Berita WALUBI',
        role: 'Kontributor Berita',
        email: contRecord.email || 'kontributor@walubi.or.id',
        avatar: contRecord.avatar || '/logos/walubi-icon.png',
        canPublishDirectly: false,
        canExportReports: false,
        loginTime: new Date().toISOString()
      };
      const token = signToken({ username: u, role: user.role, name: user.name });
      setAuthCookie(res, token);
      await logActivity(2, u, 'LOGIN', 'USER', '2', 'Login Kontributor Berita terverifikasi');
      return res.json({ success: true, user, token });
    }
  }

  // 2. Periksa Akun DPD WALUBI (21 Daerah)
  const dpdMap = readCollection('dpd_accounts', {});
  const matchedDpdKey = Object.keys(dpdMap).find(k => {
    const acc = dpdMap[k];
    return (
      (acc.username && acc.username.toLowerCase() === u) ||
      (acc.email && acc.email.toLowerCase() === u) ||
      `dpd_${acc.id}`.toLowerCase() === u ||
      (acc.id && acc.id.toLowerCase() === u) ||
      (acc.province && acc.province.toLowerCase() === u.replace(/^dpd\s*/i, '').trim().toLowerCase())
    );
  });

  if (matchedDpdKey) {
    const acc = dpdMap[matchedDpdKey];
    if (acc.status && acc.status.toLowerCase().includes('nonaktif')) {
      return res.status(403).json({ success: false, error: 'Akun DPD ini dinonaktifkan oleh Administrator.' });
    }
    const isMatch = verifyPassword(p, acc.passwordHash || acc.password || `${acc.username}@2026`);
    if (isMatch) {
      const user = {
        username: acc.username,
        name: `DPD WALUBI ${acc.province}`,
        role: 'Pengurus DPD',
        email: acc.email,
        avatar: '/logos/walubi-icon.png',
        dpdId: acc.id,
        dpdProvince: acc.province,
        location: acc.location,
        leader: acc.leader,
        instagram: acc.instagram,
        officeAddress: acc.address,
        status: acc.status,
        canPublishDirectly: true,
        canExportReports: false,
        loginTime: new Date().toISOString()
      };
      const token = signToken({ username: acc.username, role: user.role, name: user.name, dpdProvince: acc.province });
      setAuthCookie(res, token);
      await logActivity(3, acc.username, 'LOGIN', 'USER', acc.id, `Login Pengurus DPD ${acc.province} berhasil`);
      return res.json({ success: true, user, token });
    }
  }

  // 3. Periksa Akun 14 Majelis Anggota WALUBI
  const majelisMap = readCollection('majelis_accounts', {});
  const matchedMajelisKey = Object.keys(majelisMap).find(k => {
    const m = majelisMap[k];
    const cleanCode = (m.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanUsername = (m.username || '').toLowerCase();
    const cleanEmail = (m.email || '').toLowerCase();
    const cleanName = (m.name || '').toLowerCase();
    return (
      cleanUsername === u ||
      cleanEmail === u ||
      cleanCode === u.replace(/^majelis_?/i, '') ||
      `majelis_${cleanCode}` === u ||
      cleanName === u ||
      (m.instagram && m.instagram.toLowerCase().replace('@', '') === u)
    );
  });

  if (matchedMajelisKey) {
    const m = majelisMap[matchedMajelisKey];
    if (m.status && m.status.toLowerCase().includes('nonaktif')) {
      return res.status(403).json({ success: false, error: 'Akun Majelis ini dinonaktifkan oleh Administrator.' });
    }
    const cleanCode = (m.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const isMatch = verifyPassword(p, m.passwordHash || m.password || `${cleanCode}@2026`);
    if (isMatch) {
      const user = {
        username: m.username,
        name: m.name,
        role: 'Pengurus Majelis',
        email: m.email,
        avatar: m.logo || '/logos/walubi-icon.png',
        majelisId: m.id,
        majelisCode: m.code,
        majelisName: m.name,
        tradition: m.tradition,
        instagram: m.instagram,
        leader: m.leader,
        secretary: m.secretary,
        address: m.address,
        phone: m.phone,
        status: m.status,
        rules: {
          canPublishNews: m.canPublishNews !== false,
          canEditProfile: m.canEditProfile !== false,
          canManageAspirations: m.canManageAspirations !== false,
          canAccessGlobalAdmin: false
        },
        canPublishDirectly: true,
        canExportReports: false,
        loginTime: new Date().toISOString()
      };
      const token = signToken({ username: m.username, role: user.role, name: user.name, majelisCode: m.code });
      setAuthCookie(res, token);
      await logActivity(4, m.username, 'LOGIN', 'USER', m.id, `Login Pengurus Majelis ${m.name} berhasil`);
      return res.json({ success: true, user, token });
    }
  }

  // Pesan error umum aman tanpa membocorkan kredensial
  return res.status(401).json({
    success: false,
    error: 'Nama pengguna atau kata sandi tidak valid. Silakan periksa kembali.'
  });
});

app.post('/api/auth/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Sesi berhasil diakhiri.' });
});

app.get('/api/auth/me', (req, res) => {
  const cookies = parseCookies(req);
  let token = cookies['walubi_auth_token'];
  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.substring(7).trim();
  }
  if (!token) {
    return res.status(401).json({ authenticated: false, error: 'Belum login' });
  }
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ authenticated: false, error: 'Sesi kedaluwarsa' });
  }
  res.json({ authenticated: true, user: decoded });
});

// Database Status & Migration Routes
app.get('/api/admin/db/status', (req, res) => {
  res.json({ success: true, ...getDatabaseStatus(), storage: storageAdapter.getStatus() });
});

app.post('/api/admin/db/migrate', requireAdminAuth, async (req, res) => {
  try {
    const summary = await migrateJsonToMysql();
    await logActivity(req.user?.id || 1, req.user?.username || 'Admin', 'DB_MIGRATE', 'DATABASE', 'MYSQL', `Migrasi data JSON ke MySQL selesai: ${summary.articles} artikel`);
    res.json({ success: true, message: 'Migrasi data dari FileDB ke MySQL berhasil diproses.', summary });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// -------------------------------------------------------------
// 4. ARTICLES (BERITA & WARTA) - DUAL-ENGINE
// -------------------------------------------------------------

// GET: Ambil daftar berita dengan filter pencarian & kategori
app.get('/api/articles', async (req, res) => {
  try {
    const { category, search, status, limit = 150, offset = 0 } = req.query;
    // Batas aman pagination untuk mencegah DoS kueri masif
    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 200);
    const safeOffset = Math.max(Number(offset) || 0, 0);

    const isDbOk = await testConnection();

    let articles = [];

    if (isDbOk) {
      try {
        let sql = 'SELECT * FROM articles WHERE 1=1';
        const params = [];

        if (status) {
          sql += ' AND status = ?';
          params.push(status);
        }

        if (category && category !== 'Semua') {
          sql += ' AND (category_name = ? OR category_name LIKE ?)';
          params.push(category, `%${category}%`);
        }

        if (search) {
          sql += ' AND (title LIKE ? OR excerpt LIKE ? OR author_name LIKE ?)';
          params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        sql += ' ORDER BY iso_date DESC, id DESC LIMIT ? OFFSET ?';
        params.push(safeLimit, safeOffset);

        const [rows] = await pool.query(sql, params);
        articles = rows.map(art => ({
          ...art,
          category: art.category_name,
          author: art.author_name,
          readTime: art.read_time,
          date: art.published_date,
          images: typeof art.images === 'string' ? JSON.parse(art.images) : (art.images || [art.image]),
          hashtags: typeof art.hashtags === 'string' ? JSON.parse(art.hashtags) : (art.hashtags || ['#Walubi'])
        }));
      } catch (err) {
        // Fallback to fileDb
        articles = readCollection('articles', []);
      }
    } else {
      articles = readCollection('articles', []);
    }

    // Apply filtering in memory (for fileDb or combined)
    let filtered = [...articles];
    if (status) {
      filtered = filtered.filter(a => (a.status || 'published') === status);
    }
    if (category && category !== 'Semua') {
      filtered = filtered.filter(a => a.category === category || (a.category && a.category.includes(category)));
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(a =>
        (a.title && a.title.toLowerCase().includes(q)) ||
        (a.excerpt && a.excerpt.toLowerCase().includes(q)) ||
        (a.author && a.author.toLowerCase().includes(q))
      );
    }

    const paginated = filtered.slice(Number(offset), Number(offset) + Number(limit));

    res.json({
      success: true,
      count: paginated.length,
      total: filtered.length,
      data: paginated
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET: Detail 1 artikel berdasarkan ID atau slug
app.get('/api/articles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const articles = readCollection('articles', []);
    const found = articles.find(a => String(a.id) === String(id) || a.slug === id);

    if (!found) {
      return res.status(404).json({ success: false, error: 'Artikel tidak ditemukan' });
    }

    // Increment views
    found.views = (found.views || 0) + 1;
    writeCollection('articles', articles);

    res.json({ success: true, data: found });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Pola kalimat boilerplate yang TIDAK BOLEH dijadikan kutipan intisari berita
const BOILERPLATE_QUOTE_PATTERNS = [
  /warta keagamaan buddha internasional/i,
  /content yang disintesis dalam bahasa indonesia/i,
  /pedoman umum ejaan bahasa indonesia/i,
  /seluruh content.*diterjemahkan/i,
  /diterjemahkan mesin otomatis/i,
  /redaksi warta internasional/i,
  /sumber asli/i,
  /pemberitaan terverifikasi dari portal/i,
  /dalam pemberitaan resmi yang dilansir/i,
  /warta bertajuk/i,
  /portal resmi dpp walubi/i,
  /redaktur berita/i,
  /wp-block/i,
  /vc_row/i
];

function isBoilerplateText(text) {
  if (!text || typeof text !== 'string') return false;
  const t = text.trim();
  if (t.length < 15) return false;
  return BOILERPLATE_QUOTE_PATTERNS.some(p => p.test(t));
}

function isBoilerplateQuote(text) {
  if (!text || typeof text !== 'string') return true;
  const t = text.trim();
  if (t.length < 25) return true;
  return BOILERPLATE_QUOTE_PATTERNS.some(p => p.test(t));
}

// Helper: Smart Quote Extractor (Mengambil Intisari Sejati & Refleksi Dharma dari Berita yang Bersangkutan)
function extractSmartQuote(content = '', fallback = '', existingQuote = '', title = '') {
  const cleanTitle = (title || '').trim().toLowerCase();

  // 1. Jika existingQuote valid, bukan boilerplate, dan bukan sekadar judul, gunakan langsung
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

  if (!raw) return 'Kedamaian sejati bermula dari kejernihan batin pribadi yang kemudian memancar menjadi keharmonisan sosial dan kebajikan bagi seluruh semesta.';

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

  return 'Kedamaian sejati bermula dari kejernihan batin pribadi yang kemudian memancar menjadi keharmonisan sosial dan kebajikan bagi seluruh semesta.';
}

// POST: Tambah Berita Baru (Dilindungi JWT Auth)
app.post('/api/articles', requireAdminAuth, async (req, res) => {
  try {
    const {
      title,
      category = 'Warta Walubi',
      dpd = null,
      majelis = null,
      author = 'Admin WALUBI',
      excerpt = '',
      content = '',
      image,
      images = [],
      hashtags = ['#Walubi'],
      quote = null,
      readTime = '3 min read',
      status = 'published', // 'published', 'pending', 'rejected'
      submittedBy = null
    } = req.body;

    const id = Date.now();
    const slug = (title || 'berita').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const dateFormatted = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const isoDate = new Date().toISOString();

    const primaryImage = image || (images[0] || 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200');

    const newArticle = {
      id,
      slug,
      title,
      category,
      dpd,
      majelis,
      author,
      excerpt,
      content,
      image: primaryImage,
      images: images.length ? images : [primaryImage],
      hashtags,
      quote: extractSmartQuote(content, excerpt, quote, title),
      readTime,
      date: dateFormatted,
      isoDate,
      views: 0,
      status: status || 'published',
      submittedBy: submittedBy || author
    };

    // Save to fileDb
    const articles = readCollection('articles', []);
    articles.unshift(newArticle);
    writeCollection('articles', articles);

    // Save to MySQL if available
    try {
      const isDbOk = await testConnection();
      if (isDbOk) {
        await pool.query(
          `INSERT INTO articles (id, slug, title, category_name, dpd, majelis, author_name, excerpt, content, image, images, hashtags, quote, read_time, published_date, iso_date, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id, slug, title, category, dpd, majelis, author, excerpt, content,
            primaryImage, JSON.stringify(newArticle.images), JSON.stringify(hashtags),
            quote, readTime, dateFormatted, new Date(), newArticle.status
          ]
        );
      }
    } catch (e) {
      // MySQL error, fileDb is already safe
    }

    await logActivity(1, author, 'CREATE_ARTICLE', 'ARTICLE', String(id), `Membuat berita baru: ${title}`);

    res.status(201).json({
      success: true,
      message: 'Berita baru berhasil disimpan',
      data: newArticle
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT: Perbarui Berita (Dilindungi JWT Auth)
app.put('/api/articles/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const articles = readCollection('articles', []);
    const idx = articles.findIndex(a => String(a.id) === String(id));

    if (idx === -1) {
      return res.status(404).json({ success: false, error: 'Artikel tidak ditemukan' });
    }

    articles[idx] = {
      ...articles[idx],
      ...updates,
      id: articles[idx].id // keep id invariant
    };

    writeCollection('articles', articles);

    // Update in MySQL if available
    try {
      const isDbOk = await testConnection();
      if (isDbOk) {
        const fields = [];
        const params = [];
        if (updates.title) { fields.push('title = ?'); params.push(updates.title); }
        if (updates.category) { fields.push('category_name = ?'); params.push(updates.category); }
        if (updates.status) { fields.push('status = ?'); params.push(updates.status); }
        if (fields.length > 0) {
          params.push(id);
          await pool.query(`UPDATE articles SET ${fields.join(', ')} WHERE id = ?`, params);
        }
      }
    } catch (e) {}

    await logActivity(1, updates.author || 'Admin', 'UPDATE_ARTICLE', 'ARTICLE', String(id), `Memperbarui berita ID: ${id}`);

    res.json({
      success: true,
      message: 'Berita berhasil diperbarui',
      data: articles[idx]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE: Hapus Berita (Dilindungi JWT Auth)
app.delete('/api/articles/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    let articles = readCollection('articles', []);
    const filtered = articles.filter(a => String(a.id) !== String(id));
    writeCollection('articles', filtered);

    // Sync juga dengan world_buddhist_news jika artikel ini adalah warta dunia
    const sId = String(id);
    if (sId.startsWith('wbn-')) {
      const rawWbnId = sId.replace(/^wbn-/, '');
      let wbn = readCollection('world_buddhist_news', []);
      wbn = wbn.filter(n => String(n.id) !== rawWbnId && String(n.id) !== sId);
      writeCollection('world_buddhist_news', wbn);
    }

    try {
      const isDbOk = await testConnection();
      if (isDbOk) {
        await pool.query('DELETE FROM articles WHERE id = ?', [id]);
      }
    } catch (e) {}

    await logActivity(1, req.user?.username || 'Admin', 'DELETE_ARTICLE', 'ARTICLE', String(id), `Menghapus berita ID: ${id}`);
    res.json({ success: true, message: 'Berita berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST: Hapus Berita Simultan / Bulk Delete (Dilindungi JWT Auth)
app.post('/api/articles/bulk-delete', requireAdminAuth, async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, error: 'Daftar ID artikel harus disertakan.' });
    }

    const idSet = new Set(ids.map(String));
    let articles = readCollection('articles', []);
    const initialLen = articles.length;
    articles = articles.filter(a => !idSet.has(String(a.id)));
    writeCollection('articles', articles);

    // Sync juga dengan world_buddhist_news jika ada ID berita dunia
    const rawWbnIds = new Set();
    ids.forEach(id => {
      const s = String(id);
      if (s.startsWith('wbn-')) {
        rawWbnIds.add(s.replace(/^wbn-/, ''));
      }
      rawWbnIds.add(s);
    });
    if (rawWbnIds.size > 0) {
      let wbn = readCollection('world_buddhist_news', []);
      wbn = wbn.filter(n => !rawWbnIds.has(String(n.id)));
      writeCollection('world_buddhist_news', wbn);
    }

    try {
      const isDbOk = await testConnection();
      if (isDbOk) {
        const placeholders = ids.map(() => '?').join(',');
        await pool.query(`DELETE FROM articles WHERE id IN (${placeholders})`, ids);
      }
    } catch (e) {}

    await logActivity(1, req.user?.username || 'Admin', 'BULK_DELETE_ARTICLES', 'ARTICLE', 'MULTIPLE', `Menghapus simultan ${ids.length} berita`);
    res.json({ success: true, message: `Berhasil menghapus ${ids.length} berita secara simultan.`, deletedCount: initialLen - articles.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// -------------------------------------------------------------
// 5. DIREKTORI DPD WALUBI - DUAL-ENGINE
// -------------------------------------------------------------
app.get('/api/dpd', async (req, res) => {
  try {
    const dpds = readCollection('dpd', []);
    res.json({ success: true, count: dpds.length, data: dpds });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/dpd', requireAdminAuth, async (req, res) => {
  try {
    const newDpd = req.body;
    const dpds = readCollection('dpd', []);
    const idx = dpds.findIndex(d => d.province === newDpd.province || d.code === newDpd.code);
    if (idx >= 0) {
      dpds[idx] = { ...dpds[idx], ...newDpd };
    } else {
      dpds.push(newDpd);
    }
    writeCollection('dpd', dpds);
    res.json({ success: true, message: 'Data DPD berhasil disimpan' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/dpd/import', requireAdminAuth, async (req, res) => {
  try {
    const { items = [], mode = 'replace' } = req.body;
    if (!items.length) {
      return res.status(400).json({ success: false, error: 'Daftar DPD kosong' });
    }

    let dpds = mode === 'replace' ? [] : readCollection('dpd', []);
    items.forEach(item => {
      const existingIdx = dpds.findIndex(d => d.province === item.province || d.code === item.code);
      if (existingIdx >= 0) {
        dpds[existingIdx] = { ...dpds[existingIdx], ...item };
      } else {
        dpds.push(item);
      }
    });

    writeCollection('dpd', dpds);
    await logActivity(1, 'Admin', 'IMPORT_DPD', 'DPD', String(items.length), `Mengimpor ${items.length} DPD`);
    res.json({ success: true, message: `Berhasil mengimpor ${items.length} data DPD` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE: Hapus Data DPD
app.delete('/api/dpd/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    let dpds = readCollection('dpd', []);
    const before = dpds.length;
    dpds = dpds.filter((d, i) => String(d.id || i) !== String(id) && String(d.province || '') !== String(id));
    writeCollection('dpd', dpds);
    await logActivity(1, 'Admin', 'DELETE_DPD', 'DPD', String(id), `Menghapus data DPD: ${id}`);
    res.json({ success: true, message: 'Data DPD berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// -------------------------------------------------------------
// 6. MAJELIS ANGGOTA (14 MAJELIS) - DUAL-ENGINE
// -------------------------------------------------------------
app.get('/api/majelis', async (req, res) => {
  try {
    const majelis = readCollection('majelis', []);
    res.json({ success: true, count: majelis.length, data: majelis });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/majelis/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const list = readCollection('majelis', []);
    const idx = list.findIndex(m => String(m.id) === String(id) || m.code === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: 'Majelis tidak ditemukan' });
    }
    list[idx] = { ...list[idx], ...updates };
    writeCollection('majelis', list);
    res.json({ success: true, message: 'Data majelis berhasil diperbarui', data: list[idx] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE: Hapus Data Majelis
app.delete('/api/majelis/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    let list = readCollection('majelis', []);
    list = list.filter(m => String(m.id) !== String(id) && String(m.code || '') !== String(id));
    writeCollection('majelis', list);
    await logActivity(1, 'Admin', 'DELETE_MAJELIS', 'MAJELIS', String(id), `Menghapus data Majelis: ${id}`);
    res.json({ success: true, message: 'Data Majelis berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// -------------------------------------------------------------
// 7. SITE MODULES, MENU TITLES & MAINTENANCE MODE (CONTROL ENGINE)
// -------------------------------------------------------------
app.get('/api/site-modules', (req, res) => {
  const modules = readCollection('site_modules', {});
  res.json({ success: true, data: modules });
});

app.put('/api/site-modules', requireAdminAuth, (req, res) => {
  const updates = req.body;
  const current = readCollection('site_modules', {});
  const merged = { ...current, ...updates };
  writeCollection('site_modules', merged);
  logActivity(1, 'Admin', 'UPDATE_SITE_MODULES', 'SETTINGS', 'MODULES', 'Mengubah konfigurasi On/Off modul');
  res.json({ success: true, message: 'Status modul berhasil disimpan', data: merged });
});

app.get('/api/menu-titles', (req, res) => {
  const titles = readCollection('menu_titles', {});
  res.json({ success: true, data: titles });
});

app.put('/api/menu-titles', requireAdminAuth, (req, res) => {
  const updates = req.body;
  const current = readCollection('menu_titles', {});
  const merged = { ...current, ...updates };
  writeCollection('menu_titles', merged);
  logActivity(1, 'Admin', 'UPDATE_MENU_TITLES', 'SETTINGS', 'MENUS', 'Mengubah judul label menu navigasi');
  res.json({ success: true, message: 'Judul menu berhasil disimpan', data: merged });
});

app.get('/api/maintenance', (req, res) => {
  const maintenance = readCollection('site_maintenance', {
    enabled: false,
    title: 'Website Sedang Dalam Pemeliharaan Berkala',
    subtitle: 'Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (DPP WALUBI)',
    message: 'Mohon maaf atas ketidaknyamanan Anda. Portal Resmi DPP WALUBI saat ini sedang melakukan pemeliharaan sistem rutin, peningkatan performa, dan pembaruan data untuk kenyamanan serta pelayanan umat yang lebih baik. Kami akan segera kembali online.',
    estimatedEndTime: 'Segera Kembali',
    contactEmail: 'dppwalubi@walubi.or.id',
    contactPhone: '(021) 659-7777 / 0812-1111-2222',
    allowAdminBypass: true
  });
  res.json({ success: true, data: maintenance });
});

app.put('/api/maintenance', requireAdminAuth, (req, res) => {
  const updates = req.body;
  const current = readCollection('site_maintenance', {});
  const merged = { ...current, ...updates };
  writeCollection('site_maintenance', merged);
  logActivity(1, 'Admin', 'UPDATE_MAINTENANCE_MODE', 'SETTINGS', 'MAINTENANCE', `Mengubah status maintenance: ${merged.enabled ? 'AKTIF' : 'NONAKTIF'}`);
  res.json({ success: true, message: 'Status pemeliharaan website berhasil disimpan', data: merged });
});

// -------------------------------------------------------------
// 7.2 IP-BASED WEATHER ENDPOINT (SUHU & CUACA BERDASARKAN IP DAERAH)
// -------------------------------------------------------------
let weatherCache = { data: null, timestamp: 0 };

app.get('/api/weather', async (req, res) => {
  try {
    const now = Date.now();
    // Cache memory for 15 minutes per server instance
    if (weatherCache.data && (now - weatherCache.timestamp < 15 * 60 * 1000)) {
      return res.json({ success: true, data: weatherCache.data, cached: true });
    }

    const rawIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const clientIp = rawIp.split(',')[0].trim().replace(/^::ffff:/, '');
    const isLocal = !clientIp || clientIp === '::1' || clientIp === '127.0.0.1' || clientIp.startsWith('192.168.') || clientIp.startsWith('10.');

    const geoUrl = isLocal ? 'https://ipwho.is/' : `https://ipwho.is/${clientIp}`;
    const geoRes = await fetch(geoUrl, { signal: AbortSignal.timeout(4000) });
    const geo = await geoRes.json();

    const city = geo.city || 'Jakarta';
    const region = geo.region || 'DKI Jakarta';
    const country = geo.country || 'Indonesia';
    const lat = geo.latitude || -6.2088;
    const lon = geo.longitude || 106.8456;

    const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code`;
    const meteoRes = await fetch(meteoUrl, { signal: AbortSignal.timeout(4000) });
    const meteo = await meteoRes.json();

    const temp = meteo?.current?.temperature_2m != null ? Math.round(meteo.current.temperature_2m) : 28;
    const weatherCode = meteo?.current?.weather_code != null ? meteo.current.weather_code : 2;
    const humidity = meteo?.current?.relative_humidity_2m || 75;

    const weatherResult = {
      city,
      region,
      country,
      latitude: lat,
      longitude: lon,
      temperature: temp,
      weatherCode,
      humidity,
      ip: geo.ip || clientIp,
      updatedAt: new Date().toISOString()
    };

    weatherCache = { data: weatherResult, timestamp: now };
    res.json({ success: true, data: weatherResult });
  } catch (error) {
    console.warn('[Weather API] Error:', error.message);
    res.json({
      success: true,
      data: {
        city: 'Jakarta',
        region: 'DKI Jakarta',
        country: 'Indonesia',
        temperature: 28,
        weatherCode: 2,
        humidity: 75,
        isFallback: true
      }
    });
  }
});

// -------------------------------------------------------------
// 7.3 WORLD BUDDHIST NEWS (AI CURATED DIGEST)
// -------------------------------------------------------------
app.get('/api/world-buddhist-news', (req, res) => {
  const news = readCollection('world_buddhist_news', []);
  res.json({ success: true, data: news });
});

app.put('/api/world-buddhist-news', requireAdminAuth, (req, res) => {
  const updates = req.body;
  if (Array.isArray(updates)) {
    const overrides = readCollection('rss_sources_overrides', {});
    const allDeleted = BUDDHIST_RSS_SOURCES.every(s => overrides[getBuiltinSourceId(s.name)]?.isDeleted);
    const filtered = allDeleted ? [] : updates;
    writeCollection('world_buddhist_news', filtered);
    logActivity(1, 'Admin', 'UPDATE_WORLD_BUDDHIST_NEWS', 'NEWS', 'GLOBAL', 'Memperbarui data berita Buddhis dunia AI');
    res.json({ success: true, message: 'Warta Buddhis dunia berhasil disimpan', data: filtered });
  } else {
    res.status(400).json({ success: false, error: 'Data harus berupa array berita.' });
  }
});

// -------------------------------------------------------------
// 7.4 WARTA DUNIA AI — Sistem Lengkap: Scheduler + Pending Queue + Settings
// -------------------------------------------------------------

// ── State Scheduler ─────────────────────────────────────────────────────────
let isSyncInProgress = false;
let schedulerTimer = null;
let schedulerState = {
  lastSync: null,
  nextSync: null,
  intervalHours: 6,
  autoEnabled: true,
  maxArticles: 30,
  maxPerSync: 12,
  isRunning: false
};

// ── Fungsi Core Sync → hasil masuk PENDING, bukan langsung publish ──────────
async function runNewsSync(triggeredBy = 'Manual') {
  if (isSyncInProgress) {
    console.log('[AutoSync] ⏭ Skip — sinkronisasi sedang berjalan.');
    return { skipped: true };
  }
  isSyncInProgress = true;
  schedulerState.isRunning = true;
  const startTime = Date.now();

  try {
    const settings = readCollection('warta_dunia_settings', {});
    const geminiApiKey = process.env.GEMINI_API_KEY || null;

    // Gabungkan existing published + pending sebagai referensi dedup
    const existingPublished = readCollection('world_buddhist_news', []);
    const existingPending   = readCollection('world_buddhist_news_pending', []);
    const existingAll = [...existingPublished, ...existingPending];

    const maxPerSync = settings.maxPerSync || schedulerState.maxPerSync;
    const newArticles = await fetchAndTranslateBuddhistNews(geminiApiKey, existingAll);

    let addedCount = 0;
    if (newArticles.length > 0) {
      const capped = newArticles.slice(0, maxPerSync).map(a => ({
        ...a,
        status: 'pending',
        fetchedAt: new Date().toISOString(),
        triggeredBy
      }));
      const pending = [...capped, ...existingPending];
      writeCollection('world_buddhist_news_pending', pending);
      addedCount = capped.length;
      logActivity(1, triggeredBy, 'FETCH_WORLD_BUDDHIST_NEWS', 'NEWS', 'GLOBAL',
        `${addedCount} berita baru masuk antrian persetujuan admin`);
    }

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    schedulerState.lastSync = new Date().toISOString();
    return { addedCount, elapsed };

  } catch (err) {
    console.error('[NewsSync] ❌ Error:', err.message);
    return { error: err.message };
  } finally {
    isSyncInProgress = false;
    schedulerState.isRunning = false;
  }
}

// ── Auto-Scheduler ──────────────────────────────────────────────────────────
function startScheduler() {
  if (schedulerTimer) clearInterval(schedulerTimer);
  const settings = readCollection('warta_dunia_settings', {});
  const hours = settings.intervalHours || schedulerState.intervalHours;
  const ms = hours * 60 * 60 * 1000;

  schedulerState.nextSync = new Date(Date.now() + ms).toISOString();
  schedulerTimer = setInterval(async () => {
    console.log(`[AutoSync] 🔄 Menjalankan sinkronisasi otomatis (setiap ${hours} jam)...`);
    const result = await runNewsSync('AutoScheduler');
    const nextH = readCollection('warta_dunia_settings', {}).intervalHours || schedulerState.intervalHours;
    schedulerState.nextSync = new Date(Date.now() + nextH * 3600000).toISOString();
    console.log(`[AutoSync] ✅ Selesai. ${result.addedCount || 0} berita baru ke antrian pending.`);
  }, ms);

  console.log(`[AutoSync] ⏰ Dijadwalkan setiap ${hours} jam. Sync berikutnya: ${schedulerState.nextSync}`);
}

// Jalankan scheduler 30 detik setelah server boot
setTimeout(() => {
  const settings = readCollection('warta_dunia_settings', {});
  if (settings.autoEnabled !== false) {
    startScheduler();
    // Langsung sync saat startup jika belum pernah sync
    const existing = readCollection('world_buddhist_news', []);
    if (existing.length === 0) {
      console.log('[AutoSync] 📰 Pertama kali — menjalankan sync awal...');
      runNewsSync('Startup');
    }
  }
}, 30000);

// ── POST /api/world-buddhist-news/sync — Trigger Manual ────────────────────
app.post('/api/world-buddhist-news/sync', requireAdminAuth, async (req, res) => {
  if (isSyncInProgress) {
    return res.status(429).json({ success: false, error: 'Sinkronisasi sedang berjalan. Harap tunggu.' });
  }
  const result = await runNewsSync(req.body?.triggeredBy || 'Admin Manual');
  if (result.error) return res.status(500).json({ success: false, error: result.error });

  const pending = readCollection('world_buddhist_news_pending', []);
  const published = readCollection('world_buddhist_news', []);
  res.json({
    success: true,
    message: result.addedCount > 0
      ? `${result.addedCount} berita baru masuk antrian persetujuan admin (${result.elapsed}s).`
      : `Tidak ada berita baru. Semua sudah terkini (${result.elapsed}s).`,
    addedCount: result.addedCount || 0,
    pendingCount: pending.length,
    publishedCount: published.length,
    elapsed: `${result.elapsed}s`,
    sources: RSS_SOURCES_INFO
  });
});

// ── GET /api/world-buddhist-news/sources ────────────────────────────────────
app.get('/api/world-buddhist-news/sources', (req, res) => {
  res.json({ success: true, data: RSS_SOURCES_INFO });
});

// ── GET /api/world-buddhist-news/scheduler-status ───────────────────────────
app.get('/api/world-buddhist-news/scheduler-status', (req, res) => {
  const settings = readCollection('warta_dunia_settings', {});
  const pending   = readCollection('world_buddhist_news_pending', []);
  const published = readCollection('world_buddhist_news', []);
  res.json({
    success: true,
    data: {
      lastSync:       schedulerState.lastSync,
      nextSync:       schedulerState.nextSync,
      isRunning:      schedulerState.isRunning,
      isSyncInProgress,
      intervalHours:  settings.intervalHours  || schedulerState.intervalHours,
      autoEnabled:    settings.autoEnabled    !== false,
      maxArticles:    settings.maxArticles    || schedulerState.maxArticles,
      maxPerSync:     settings.maxPerSync     || schedulerState.maxPerSync,
      pendingCount:   pending.length,
      publishedCount: published.length,
      sources:        RSS_SOURCES_INFO,
      geminiKeySet:   !!(process.env.GEMINI_API_KEY),
      geminiKeyMasked: readCollection('secure_config', {}).geminiKeyMasked || null
    }
  });
});

// ── GET/PUT /api/world-buddhist-news/settings ────────────────────────────────
app.get('/api/world-buddhist-news/settings', (req, res) => {
  const s = readCollection('warta_dunia_settings', {
    intervalHours: 6, autoEnabled: true, maxArticles: 30, maxPerSync: 12,
    geminiKeySet: !!(process.env.GEMINI_API_KEY)
  });
  s.geminiKeySet = !!(process.env.GEMINI_API_KEY);
  res.json({ success: true, data: s });
});

app.put('/api/world-buddhist-news/settings', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const current = readCollection('warta_dunia_settings', {
    intervalHours: 6, autoEnabled: true, maxArticles: 30, maxPerSync: 12
  });
  const updated = {
    ...current,
    intervalHours: Number(body.intervalHours) || current.intervalHours,
    autoEnabled:   body.autoEnabled !== undefined ? Boolean(body.autoEnabled) : current.autoEnabled,
    maxArticles:   Number(body.maxArticles)   || current.maxArticles,
    maxPerSync:    Number(body.maxPerSync)    || current.maxPerSync
  };
  writeCollection('warta_dunia_settings', updated);
  // Restart scheduler dengan interval baru
  if (updated.autoEnabled) startScheduler();
  else if (schedulerTimer) { clearInterval(schedulerTimer); schedulerTimer = null; schedulerState.nextSync = null; }

  logActivity(1, 'Admin', 'UPDATE_WARTA_DUNIA_SETTINGS', 'SETTINGS', 'GLOBAL',
    `Pengaturan Warta Dunia AI diperbarui: interval=${updated.intervalHours}j, auto=${updated.autoEnabled}`);
  res.json({ success: true, message: 'Pengaturan berhasil disimpan.', data: updated });
});

// ── GET /api/world-buddhist-news/pending ────────────────────────────────────
app.get('/api/world-buddhist-news/pending', (req, res) => {
  const pending = readCollection('world_buddhist_news_pending', []);
  res.json({ success: true, data: pending, count: pending.length });
});

// ── POST /api/world-buddhist-news/approve/:id ───────────────────────────────
app.post('/api/world-buddhist-news/approve/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  const approvedBy = req.body?.approvedBy || 'Admin';
  let pending   = readCollection('world_buddhist_news_pending', []);
  let published = readCollection('world_buddhist_news', []);
  const settings = readCollection('warta_dunia_settings', { maxArticles: 30 });

  const idx = pending.findIndex(n => String(n.id) === String(id));
  if (idx === -1) return res.status(404).json({ success: false, error: 'Artikel tidak ditemukan di antrian.' });

  const rawItem = pending[idx];
  const article = { ...rawItem, status: 'published', publishedAt: new Date().toISOString(), approvedBy };
  pending.splice(idx, 1);
  published = [article, ...published.filter(n => String(n.id) !== String(id))].slice(0, settings.maxArticles || 50);

  writeCollection('world_buddhist_news_pending', pending);
  writeCollection('world_buddhist_news', published);

  // Sync segera ke koleksi artikel portal utama agar muncul di seluruh daftar artikel terbit
  let portalArticle = null;
  try {
    let mainArticles = readCollection('articles', []);
    const portalArticleId = `wbn-${article.id}`;
    const existIdx = mainArticles.findIndex(a => String(a.id) === portalArticleId || (a.sourceUrl && a.sourceUrl === rawItem.url));
    const shortSrc = rawItem.source ? rawItem.source.split('&')[0]?.trim() : (article.source ? article.source.split('&')[0]?.trim() : 'Media Internasional');
    portalArticle = {
      id: portalArticleId,
      slug: (article.title || 'artikel-buddhis').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80),
      title: article.title,
      category: 'Artikel Buddhis',
      categories: ['Artikel Buddhis', 'Berita Buddhis Dunia', 'Warta Dunia', 'Internasional'],
      isWorldNews: true,
      country: rawItem.country || article.country || '',
      flag: rawItem.flag || article.flag || '🌐',
      source: rawItem.source || article.source || 'Artikel Buddhis Internasional',
      shortSource: shortSrc,
      dpd: null,
      majelis: null,
      author: article.source ? `${article.source} • Artikel Buddhis Internasional` : 'Artikel Buddhis',
      excerpt: isBoilerplateText(article.excerpt) ? '' : (article.excerpt || article.summary || article.content?.slice(0, 160) || ''),
      content: isBoilerplateText(article.content) ? article.content.replace(/<p[^>]*>.*?dalam pemberitaan resmi yang dilansir oleh media buddhis.*?<\/p>/gis, '') : (article.content || article.summary || ''),
      image: article.image || 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&q=80&w=1200',
      images: article.image ? [article.image] : [],
      hashtags: article.tags && article.tags.length ? article.tags : ['#ArtikelBuddhis', '#Buddhism', '#Dharma', '#WALUBI'],
      quote: extractSmartQuote(article.content, article.summary || article.excerpt, article.quote, article.title),
      readTime: '3 min read',
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      isoDate: new Date().toISOString(),
      views: 0,
      status: 'published',
      submittedBy: approvedBy,
      sourceUrl: rawItem.url || rawItem.link || ''
    };
    if (existIdx >= 0) {
      mainArticles[existIdx] = { ...mainArticles[existIdx], ...portalArticle };
    } else {
      mainArticles.unshift(portalArticle);
    }
    writeCollection('articles', mainArticles);
  } catch (syncErr) {
    console.error('[SyncToMainArticles Error]', syncErr);
  }

  logActivity(1, approvedBy, 'APPROVE_WORLD_BUDDHIST_NEWS', 'NEWS', String(id), `Artikel diterbitkan: ${article.title}`);
  res.json({ success: true, message: 'Artikel berhasil diterbitkan.', data: article, portalArticle, pendingCount: pending.length, publishedCount: published.length });
});

// ── POST /api/world-buddhist-news/approve-all ───────────────────────────────
app.post('/api/world-buddhist-news/approve-all', requireAdminAuth, (req, res) => {
  const approvedBy = req.body?.approvedBy || 'Admin';
  const pending  = readCollection('world_buddhist_news_pending', []);
  let published  = readCollection('world_buddhist_news', []);
  const settings = readCollection('warta_dunia_settings', { maxArticles: 30 });

  if (pending.length === 0) return res.json({ success: true, message: 'Tidak ada artikel di antrian.', addedCount: 0 });

  const approved = pending.map(a => ({ ...a, status: 'published', publishedAt: new Date().toISOString(), approvedBy }));
  published = [...approved, ...published].slice(0, settings.maxArticles || 50);

  writeCollection('world_buddhist_news_pending', []);
  writeCollection('world_buddhist_news', published);

  // Sync semua ke daftar artikel utama portal
  const portalArticles = [];
  try {
    let mainArticles = readCollection('articles', []);
    approved.forEach(article => {
      const portalArticleId = `wbn-${article.id}`;
      const existIdx = mainArticles.findIndex(a => String(a.id) === portalArticleId || (a.sourceUrl && a.sourceUrl === article.url));
      const shortSrc = article.source ? article.source.split('&')[0]?.trim() : 'Media Internasional';
      const portalArticle = {
        id: portalArticleId,
        slug: (article.title || 'artikel-buddhis').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80),
        title: article.title,
        category: 'Artikel Buddhis',
        categories: ['Artikel Buddhis', 'Berita Buddhis Dunia', 'Warta Dunia', 'Internasional'],
        isWorldNews: true,
        country: article.country || '',
        flag: article.flag || '🌐',
        source: article.source || 'Artikel Buddhis Internasional',
        shortSource: shortSrc,
        dpd: null,
        majelis: null,
        author: article.source ? `${article.source} • Artikel Buddhis Internasional` : 'Artikel Buddhis',
        excerpt: isBoilerplateText(article.excerpt) ? '' : (article.excerpt || article.summary || article.content?.slice(0, 160) || ''),
        content: isBoilerplateText(article.content) ? article.content.replace(/<p[^>]*>.*?dalam pemberitaan resmi yang dilansir oleh media buddhis.*?<\/p>/gis, '') : (article.content || article.summary || ''),
        image: article.image || 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&q=80&w=1200',
        images: article.image ? [article.image] : [],
        hashtags: article.tags && article.tags.length ? article.tags : ['#ArtikelBuddhis', '#Buddhism', '#Dharma', '#WALUBI'],
        quote: extractSmartQuote(article.content, article.summary || article.excerpt, article.quote, article.title),
        readTime: '3 min read',
        date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        isoDate: new Date().toISOString(),
        views: 0,
        status: 'published',
        submittedBy: approvedBy,
        sourceUrl: article.url || article.link || ''
      };
      portalArticles.push(portalArticle);
      if (existIdx >= 0) {
        mainArticles[existIdx] = { ...mainArticles[existIdx], ...portalArticle };
      } else {
        mainArticles.unshift(portalArticle);
      }
    });
    writeCollection('articles', mainArticles);
  } catch (syncErr) {
    console.error('[SyncAllToMainArticles Error]', syncErr);
  }

  logActivity(1, approvedBy, 'APPROVE_ALL_WORLD_BUDDHIST_NEWS', 'NEWS', 'GLOBAL', `${approved.length} artikel diterbitkan sekaligus`);
  res.json({ success: true, message: `${approved.length} artikel berhasil diterbitkan.`, addedCount: approved.length, publishedCount: published.length, portalArticles });
});

// ── POST /api/world-buddhist-news/reject/:id ────────────────────────────────
app.post('/api/world-buddhist-news/reject/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  let pending = readCollection('world_buddhist_news_pending', []);
  const idx = pending.findIndex(n => String(n.id) === String(id));
  if (idx === -1) return res.status(404).json({ success: false, error: 'Artikel tidak ditemukan.' });
  const rejected = pending.splice(idx, 1)[0];
  writeCollection('world_buddhist_news_pending', pending);
  logActivity(1, req.body?.rejectedBy || 'Admin', 'REJECT_WORLD_BUDDHIST_NEWS', 'NEWS', String(id), `Artikel ditolak: ${rejected.title}`);
  res.json({ success: true, message: 'Artikel berhasil ditolak.', pendingCount: pending.length });
});

// ── DELETE /api/world-buddhist-news/pending/:id ──────────────────────────────
app.delete('/api/world-buddhist-news/pending/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  let pending = readCollection('world_buddhist_news_pending', []);
  pending = pending.filter(n => String(n.id) !== String(id));
  writeCollection('world_buddhist_news_pending', pending);
  res.json({ success: true, pendingCount: pending.length, message: 'Artikel dalam antrian berhasil dihapus.' });
});

// ── DELETE /api/world-buddhist-news/:id — Hapus dari Published ─────────────
app.delete('/api/world-buddhist-news/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  let published = readCollection('world_buddhist_news', []);
  published = published.filter(n => String(n.id) !== String(id));
  writeCollection('world_buddhist_news', published);

  // Juga hapus dari daftar artikel portal utama jika ada
  try {
    let mainArticles = readCollection('articles', []);
    mainArticles = mainArticles.filter(a => String(a.id) !== `wbn-${id}` && String(a.id) !== String(id));
    writeCollection('articles', mainArticles);
  } catch (e) {}

  logActivity(1, 'Admin', 'DELETE_WORLD_BUDDHIST_NEWS', 'NEWS', String(id), 'Berita dihapus dari daftar terbit');
  res.json({ success: true, publishedCount: published.length, message: 'Berita berhasil dihapus dari daftar terbit.' });
});

// -------------------------------------------------------------
// 7b. CAPTCHA + API KEY MANAGEMENT + CUSTOM RSS SOURCES
// -------------------------------------------------------------

// ── Captcha System (in-memory, server-side math captcha) ───────────
const captchaStore = new Map();

app.get('/api/captcha', (req, res) => {
  const id = Math.random().toString(36).slice(2, 10);
  const a  = Math.floor(Math.random() * 20) + 1;
  const b  = Math.floor(Math.random() * 20) + 1;
  const useAdd = Math.random() > 0.5;
  const answer   = useAdd ? a + b : Math.abs(a - b);
  const question = useAdd
    ? `${a} + ${b} = ?`
    : `${Math.max(a, b)} - ${Math.min(a, b)} = ?`;

  captchaStore.set(id, { answer, createdAt: Date.now() });

  // Hapus captcha yang sudah lebih dari 10 menit
  for (const [k, v] of captchaStore.entries()) {
    if (Date.now() - v.createdAt > 600000) captchaStore.delete(k);
  }

  res.json({ success: true, data: { id, question } });
});

// ── POST /api/world-buddhist-news/set-api-key ──────────────────────
app.post('/api/world-buddhist-news/set-api-key', requireAdminAuth, (req, res) => {
  const { apiKey, captchaId, captchaAnswer } = req.body || {};

  // Verifikasi captcha
  const captcha = captchaStore.get(captchaId);
  if (!captcha) {
    return res.status(400).json({ success: false, error: 'Captcha kedaluwarsa atau tidak ditemukan. Muat ulang captcha.' });
  }
  if (parseInt(captchaAnswer, 10) !== captcha.answer) {
    captchaStore.delete(captchaId); // single-use; hapus meski salah
    return res.status(400).json({ success: false, error: 'Jawaban captcha salah. Coba lagi.' });
  }
  captchaStore.delete(captchaId); // single-use; hapus setelah sukses

  // Validasi format API key
  if (!apiKey || !apiKey.trim().startsWith('AIza')) {
    return res.status(400).json({ success: false, error: 'API Key tidak valid. Harus diawali dengan "AIza...".' });
  }

  const key = apiKey.trim();
  const masked = `${key.slice(0, 8)}${'*'.repeat(Math.max(0, key.length - 12))}${key.slice(-4)}`;

  // Simpan ke fileDb (key TIDAK pernah dikembalikan ke frontend dalam plaintext)
  const secureConfig = readCollection('secure_config', {});
  secureConfig.geminiApiKey    = key;
  secureConfig.geminiKeySetAt  = new Date().toISOString();
  secureConfig.geminiKeyMasked = masked;
  writeCollection('secure_config', secureConfig);

  // Update env runtime
  process.env.GEMINI_API_KEY = key;

  logActivity(1, 'Admin', 'SET_GEMINI_API_KEY', 'SETTINGS', 'GLOBAL', 'Gemini API Key diperbarui');
  res.json({ success: true, message: 'API Key berhasil disimpan!', masked });
});

// ── DELETE /api/world-buddhist-news/api-key ────────────────────────
app.delete('/api/world-buddhist-news/api-key', requireAdminAuth, (req, res) => {
  const secureConfig = readCollection('secure_config', {});
  delete secureConfig.geminiApiKey;
  secureConfig.geminiKeySetAt  = null;
  secureConfig.geminiKeyMasked = null;
  writeCollection('secure_config', secureConfig);
  process.env.GEMINI_API_KEY = '';
  logActivity(1, 'Admin', 'DELETE_GEMINI_API_KEY', 'SETTINGS', 'GLOBAL', 'Gemini API Key dihapus');
  res.json({ success: true, message: 'API Key berhasil dihapus.' });
});

// ── Helper Normalisasi & Pencocokan ID Sumber RSS Bawaan ───────────
function getBuiltinSourceId(name) {
  return 'builtin-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function matchesBuiltinSource(source, targetId) {
  if (!targetId || !source) return false;
  const decodedTarget = decodeURIComponent(targetId).trim();
  const cleanTarget = decodedTarget.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const cleanId = getBuiltinSourceId(source.name);
  const legacyId = `builtin-${source.name.toLowerCase().replace(/\s+/g, '-')}`;

  return cleanId === cleanTarget ||
    legacyId.toLowerCase() === decodedTarget.toLowerCase() ||
    cleanTarget === cleanId ||
    source.name.toLowerCase() === decodedTarget.toLowerCase();
}

// ── GET /api/world-buddhist-news/rss-sources — semua sumber ────────
app.get('/api/world-buddhist-news/rss-sources', (req, res) => {
  const overrides = readCollection('rss_sources_overrides', {});
  const custom    = readCollection('custom_rss_sources', []);
  const includeDeleted = req.query.includeDeleted === 'true';

  const builtIn = BUDDHIST_RSS_SOURCES.map(s => {
    const cleanId = getBuiltinSourceId(s.name);
    const legacyId = `builtin-${s.name.toLowerCase().replace(/\s+/g, '-')}`;
    const ov = overrides[cleanId] || overrides[legacyId] || overrides[s.name] || {};
    const hasOverride = Object.keys(ov).length > 0;
    const isDeleted = Boolean(ov.isDeleted);

    return {
      id: cleanId,
      originalName: s.name,
      name: ov.name || s.name,
      shortSource: (ov.name || s.name).slice(0, 25),
      url: ov.url || ov.sourceUrl || s.sourceUrl,
      sourceUrl: ov.sourceUrl || ov.url || s.sourceUrl,
      feedUrl: ov.feedUrl || s.url,
      country: ov.country || s.country,
      flag: ov.flag || s.flag,
      region: ov.region || s.region,
      countryCode: s.countryCode || 'XX',
      isActive: ov.isActive !== undefined ? Boolean(ov.isActive) : true,
      isBuiltIn: true,
      isCustom:  false,
      isDeleted,
      hasOverride,
      updatedAt: ov.updatedAt || null
    };
  }).filter(s => includeDeleted || !s.isDeleted);

  const customMapped = custom.map(s => ({
    ...s,
    url: s.url || s.sourceUrl || s.feedUrl,
    sourceUrl: s.sourceUrl || s.url || s.feedUrl,
    feedUrl: s.feedUrl || s.url,
    isActive: s.isActive !== undefined ? Boolean(s.isActive) : true,
    isBuiltIn: false,
    isCustom:  true,
    isDeleted: false
  }));

  res.json({ success: true, data: [...builtIn, ...customMapped] });
});

// ── POST /api/world-buddhist-news/rss-sources — tambah sumber (cukup tempel tautan RSS)
app.post('/api/world-buddhist-news/rss-sources', requireAdminAuth, async (req, res) => {
  const { feedUrl, url, link, name, country, flag, region } = req.body || {};
  const rawTarget = feedUrl || url || link;

  if (!rawTarget?.trim() && !name?.trim()) {
    return res.status(400).json({ success: false, error: 'Silakan tempelkan tautan URL feed RSS situs Buddhis.' });
  }

  try {
    let sourceMeta = {};
    if (rawTarget?.trim()) {
      try {
        sourceMeta = await inspectRssFeed(rawTarget.trim());
      } catch (inspectErr) {
        console.warn('[RSS Sources] Auto-inspect gagal, menggunakan input manual/fallback:', inspectErr.message);
      }
    }

    const finalFeedUrl = (rawTarget?.trim() || sourceMeta.feedUrl || '').trim();
    if (!finalFeedUrl) {
      return res.status(400).json({ success: false, error: 'Tautan URL feed RSS tidak valid.' });
    }

    const finalName = name?.trim() || sourceMeta.name || 'Situs Buddhis Terpercaya';
    const custom = readCollection('custom_rss_sources', []);

    // Cek duplikasi
    const isDup = custom.some(s => (s.feedUrl || s.url || '').toLowerCase() === finalFeedUrl.toLowerCase()) ||
      RSS_SOURCES_INFO.some(s => (s.feedUrl || s.url || '').toLowerCase() === finalFeedUrl.toLowerCase());

    if (isDup) {
      return res.status(400).json({
        success: false,
        error: `Tautan RSS "${finalFeedUrl}" sudah terdaftar sebelumnya dalam sistem.`
      });
    }

    const newSrc = {
      id:          `custom-${Date.now()}`,
      name:        finalName,
      shortSource: finalName.length > 28 ? finalName.slice(0, 25) + '...' : finalName,
      feedUrl:     finalFeedUrl,
      url:         sourceMeta.url || url?.trim() || finalFeedUrl,
      sourceUrl:   sourceMeta.sourceUrl || url?.trim() || finalFeedUrl,
      description: sourceMeta.description || '',
      country:     country?.trim() || sourceMeta.country || 'Global',
      flag:        flag?.trim()    || sourceMeta.flag    || '🌍',
      region:      region?.trim()  || sourceMeta.region  || 'Global',
      countryCode: sourceMeta.countryCode || 'XX',
      isCustom:    true,
      isBuiltIn:   false,
      addedAt:     new Date().toISOString()
    };

    custom.push(newSrc);
    writeCollection('custom_rss_sources', custom);
    logActivity(1, 'Admin', 'ADD_RSS_SOURCE', 'SETTINGS', newSrc.id, `Sumber RSS ditambahkan: ${newSrc.name}`);

    res.json({
      success: true,
      message: `Sumber RSS "${newSrc.name}" berhasil dideteksi dan ditambahkan!${sourceMeta.itemsCount ? ` (${sourceMeta.itemsCount} warta terdeteksi)` : ''}`,
      data: newSrc
    });
  } catch (err) {
    res.status(500).json({ success: false, error: `Gagal menambahkan sumber RSS: ${err.message}` });
  }
});

// ── POST /api/world-buddhist-news/rss-sources/preview ─────────────
app.post('/api/world-buddhist-news/rss-sources/preview', requireAdminAuth, async (req, res) => {
  const { feedUrl, url, link } = req.body || {};
  const rawTarget = feedUrl || url || link;
  if (!rawTarget?.trim()) {
    return res.status(400).json({ success: false, error: 'Tautan URL RSS wajib diisi.' });
  }

  try {
    const inspected = await inspectRssFeed(rawTarget.trim());
    res.json({ success: true, data: inspected });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── POST /api/world-buddhist-news/retranslate-all ───────────────────
app.post('/api/world-buddhist-news/retranslate-all', requireAdminAuth, async (req, res) => {
  try {
    const geminiApiKey = process.env.GEMINI_API_KEY || null;
    const published = readCollection('world_buddhist_news', []);
    const pending = readCollection('world_buddhist_news_pending', []);

    console.log(`[NewsFetcher] Memperbarui terjemahan EYD untuk ${published.length} artikel terbit dan ${pending.length} pending...`);
    const translatedPublished = await translateAndAnalyzeWithGemini(published, geminiApiKey);
    const translatedPending = await translateAndAnalyzeWithGemini(pending, geminiApiKey);

    writeCollection('world_buddhist_news', translatedPublished);
    writeCollection('world_buddhist_news_pending', translatedPending);

    // Sync juga pembaruan terjemahan ke articles.json
    try {
      let mainArticles = readCollection('articles', []);
      translatedPublished.forEach(article => {
        const portalArticleId = `wbn-${article.id}`;
        const existIdx = mainArticles.findIndex(a => String(a.id) === portalArticleId || String(a.id) === String(article.id));
        if (existIdx >= 0) {
          mainArticles[existIdx].title = article.title;
          mainArticles[existIdx].excerpt = article.summary || article.excerpt;
          mainArticles[existIdx].content = article.content || mainArticles[existIdx].content;
          mainArticles[existIdx].quote = article.quote || mainArticles[existIdx].quote;
        }
      });
      writeCollection('articles', mainArticles);
    } catch (e) {
      console.error('[Retranslate Sync Error]', e);
    }

    logActivity(1, 'Admin', 'RETRANSLATE_ALL', 'NEWS', 'GLOBAL', 'Seluruh berita Buddhis dunia disintesis ke Bahasa Indonesia EYD');
    res.json({
      success: true,
      message: `Berhasil menyintesis seluruh berita (${translatedPublished.length} terbit, ${translatedPending.length} pending) ke Bahasa Indonesia baku EYD!`
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── PUT /api/world-buddhist-news/rss-sources/:id — ubah sumber RSS (bawaan & kustom) ────
app.put('/api/world-buddhist-news/rss-sources/:id', requireAdminAuth, (req, res) => {
  const targetId = req.params.id;
  const { name, feedUrl, url, sourceUrl, country, flag, region, isActive } = req.body || {};

  // 1. Cek apakah ini sumber bawaan
  const matchedBuiltIn = BUDDHIST_RSS_SOURCES.find(s => matchesBuiltinSource(s, targetId));

  if (matchedBuiltIn) {
    const overrides = readCollection('rss_sources_overrides', {});
    const cleanId = getBuiltinSourceId(matchedBuiltIn.name);
    const legacyId = `builtin-${matchedBuiltIn.name.toLowerCase().replace(/\s+/g, '-')}`;
    const prevOv = overrides[cleanId] || overrides[legacyId] || {};

    const updatedOverride = {
      ...prevOv,
      name:        name?.trim()        || prevOv.name        || matchedBuiltIn.name,
      feedUrl:     feedUrl?.trim()     || prevOv.feedUrl     || matchedBuiltIn.url,
      url:         (url || sourceUrl)?.trim() || prevOv.url || matchedBuiltIn.sourceUrl,
      sourceUrl:   (sourceUrl || url)?.trim() || prevOv.sourceUrl || matchedBuiltIn.sourceUrl,
      country:     country?.trim()     || prevOv.country     || matchedBuiltIn.country,
      flag:        flag?.trim()        || prevOv.flag        || matchedBuiltIn.flag,
      region:      region?.trim()      || prevOv.region      || matchedBuiltIn.region,
      isActive:    isActive !== undefined ? Boolean(isActive) : (prevOv.isActive !== undefined ? Boolean(prevOv.isActive) : true),
      updatedAt:   new Date().toISOString()
    };

    overrides[cleanId] = updatedOverride;
    writeCollection('rss_sources_overrides', overrides);

    logActivity(1, 'Admin', 'UPDATE_RSS_SOURCE', 'SETTINGS', cleanId, `Sumber RSS bawaan diperbarui: ${updatedOverride.name}`);
    return res.json({
      success: true,
      message: `Pengaturan sumber RSS bawaan "${updatedOverride.name}" berhasil disimpan.`,
      data: {
        id: cleanId,
        ...updatedOverride,
        originalName: matchedBuiltIn.name,
        isBuiltIn: true,
        isCustom: false,
        hasOverride: true
      }
    });
  }

  // 2. Cek apakah ini sumber kustom
  let custom = readCollection('custom_rss_sources', []);
  const index = custom.findIndex(s => s.id === targetId || s.id === decodeURIComponent(targetId));

  if (index !== -1) {
    const existing = custom[index];
    const newName = name?.trim() || existing.name;
    const updatedCustom = {
      ...existing,
      name:        newName,
      shortSource: newName.length > 28 ? newName.slice(0, 25) + '...' : newName,
      feedUrl:     feedUrl?.trim()     || existing.feedUrl   || existing.url,
      url:         (url || sourceUrl)?.trim() || existing.url || existing.sourceUrl,
      sourceUrl:   (sourceUrl || url)?.trim() || existing.sourceUrl || existing.url,
      country:     country?.trim()     || existing.country   || 'Global',
      flag:        flag?.trim()        || existing.flag      || '🌍',
      region:      region?.trim()      || existing.region    || 'Global',
      isActive:    isActive !== undefined ? Boolean(isActive) : (existing.isActive !== undefined ? Boolean(existing.isActive) : true),
      updatedAt:   new Date().toISOString()
    };

    custom[index] = updatedCustom;
    writeCollection('custom_rss_sources', custom);

    logActivity(1, 'Admin', 'UPDATE_RSS_SOURCE', 'SETTINGS', targetId, `Sumber RSS kustom diperbarui: ${updatedCustom.name}`);
    return res.json({
      success: true,
      message: `Pengaturan sumber RSS kustom "${updatedCustom.name}" berhasil disimpan.`,
      data: {
        ...updatedCustom,
        isBuiltIn: false,
        isCustom: true
      }
    });
  }

  return res.status(404).json({ success: false, error: 'Sumber RSS tidak ditemukan dalam database.' });
});

// ── POST /api/world-buddhist-news/rss-sources/:id/reset — reset ke setelan awal bawaan ────
app.post('/api/world-buddhist-news/rss-sources/:id/reset', requireAdminAuth, (req, res) => {
  const targetId = req.params.id;
  const matchedBuiltIn = BUDDHIST_RSS_SOURCES.find(s => matchesBuiltinSource(s, targetId));

  if (!matchedBuiltIn) {
    return res.status(400).json({ success: false, error: 'Hanya sumber bawaan sistem yang dapat di-reset ke nilai default.' });
  }

  const overrides = readCollection('rss_sources_overrides', {});
  const cleanId = getBuiltinSourceId(matchedBuiltIn.name);
  const legacyId = `builtin-${matchedBuiltIn.name.toLowerCase().replace(/\s+/g, '-')}`;

  delete overrides[cleanId];
  delete overrides[legacyId];
  delete overrides[matchedBuiltIn.name];

  writeCollection('rss_sources_overrides', overrides);
  logActivity(1, 'Admin', 'RESET_RSS_SOURCE', 'SETTINGS', cleanId, `Sumber RSS bawaan dikembalikan ke default: ${matchedBuiltIn.name}`);

  res.json({
    success: true,
    message: `Sumber RSS "${matchedBuiltIn.name}" berhasil dikembalikan ke setelan awal default.`,
    data: {
      id: cleanId,
      originalName: matchedBuiltIn.name,
      name: matchedBuiltIn.name,
      shortSource: (matchedBuiltIn.shortSource || matchedBuiltIn.name).slice(0, 25),
      url: matchedBuiltIn.sourceUrl,
      sourceUrl: matchedBuiltIn.sourceUrl,
      feedUrl: matchedBuiltIn.url,
      country: matchedBuiltIn.country,
      flag: matchedBuiltIn.flag,
      region: matchedBuiltIn.region,
      countryCode: matchedBuiltIn.countryCode || 'XX',
      isActive: true,
      isBuiltIn: true,
      isCustom: false,
      hasOverride: false
    }
  });
});

// ── DELETE /api/world-buddhist-news/rss-sources/:id ───────────────
app.delete('/api/world-buddhist-news/rss-sources/:id', requireAdminAuth, (req, res) => {
  const targetId = req.params.id;
  const decodedId = decodeURIComponent(targetId);

  // 1. Coba hapus dari sumber kustom (custom_rss_sources)
  let custom = readCollection('custom_rss_sources', []);
  const customIdx = custom.findIndex(s => s.id === targetId || s.id === decodedId);
  if (customIdx !== -1) {
    const deleted = custom[customIdx];
    custom.splice(customIdx, 1);
    writeCollection('custom_rss_sources', custom);
    logActivity(1, 'Admin', 'DELETE_RSS_SOURCE', 'SETTINGS', targetId, `Sumber RSS kustom dihapus: ${deleted.name || targetId}`);
    return res.json({ success: true, message: `Sumber RSS kustom "${deleted.name || 'Kustom'}" berhasil dihapus.` });
  }

  // 2. Jika bukan kustom, periksa apakah sumber bawaan sistem
  const matchedBuiltIn = BUDDHIST_RSS_SOURCES.find(s => matchesBuiltinSource(s, targetId));
  if (matchedBuiltIn) {
    const overrides = readCollection('rss_sources_overrides', {});
    const cleanId = getBuiltinSourceId(matchedBuiltIn.name);
    const legacyId = `builtin-${matchedBuiltIn.name.toLowerCase().replace(/\s+/g, '-')}`;
    const prevOv = overrides[cleanId] || overrides[legacyId] || overrides[matchedBuiltIn.name] || {};

    overrides[cleanId] = {
      ...prevOv,
      isDeleted: true,
      isActive: false,
      updatedAt: new Date().toISOString()
    };
    writeCollection('rss_sources_overrides', overrides);
    logActivity(1, 'Admin', 'DELETE_RSS_SOURCE', 'SETTINGS', cleanId, `Sumber RSS bawaan dihapus: ${matchedBuiltIn.name}`);
    return res.json({ success: true, message: `Sumber RSS bawaan "${matchedBuiltIn.name}" berhasil dihapus dari daftar aktif.` });
  }

  return res.status(404).json({ success: false, error: 'Sumber RSS tidak ditemukan.' });
});

// ── POST /api/world-buddhist-news/rss-sources/reset-all ───────────
app.post('/api/world-buddhist-news/rss-sources/reset-all', requireAdminAuth, (req, res) => {
  writeCollection('rss_sources_overrides', {});
  logActivity(1, 'Admin', 'RESET_ALL_RSS_SOURCES', 'SETTINGS', 'ALL', 'Semua sumber RSS bawaan dikembalikan ke setelan awal default');
  res.json({ success: true, message: 'Semua sumber RSS bawaan berhasil dikembalikan ke setelan awal default.' });
});

// ── POST /api/world-buddhist-news/purge-all — hapus seluruh sumber RSS & artikel terkait ────
app.post('/api/world-buddhist-news/purge-all', requireAdminAuth, async (req, res) => {
  try {
    // 1. Kosongkan sumber kustom
    writeCollection('custom_rss_sources', []);

    // 2. Tandai seluruh sumber bawaan sebagai isDeleted: true
    const overrides = {};
    BUDDHIST_RSS_SOURCES.forEach(s => {
      const cleanId = getBuiltinSourceId(s.name);
      overrides[cleanId] = {
        isDeleted: true,
        isActive: false,
        updatedAt: new Date().toISOString()
      };
    });
    writeCollection('rss_sources_overrides', overrides);

    // 3. Kosongkan antrean pending dan berita terbit world_buddhist_news
    writeCollection('world_buddhist_news', []);
    writeCollection('world_buddhist_news_pending', []);

    // 4. Bersihkan artikel RSS / Warta Dunia dari articles.json
    let articles = readCollection('articles', []);
    const initialCount = articles.length;
    articles = articles.filter(a =>
      !String(a.id).startsWith('wbn-') &&
      a.category !== 'Warta Dunia' &&
      !a.isWorldNews &&
      a.sourceType !== 'rss' &&
      !['Buddhistdoor Global', 'Lion\'s Roar', 'Tricycle', 'Dhamma Wheel', 'Buddhism Now', 'Plum Village', 'Buddhist Channel', 'Situs Buddhis Terpercaya', 'dharma-records', 'Open Buddhist University', 'Buddhist RSS'].some(s => (a.source || '').includes(s))
    );
    writeCollection('articles', articles);

    const deletedArticleCount = initialCount - articles.length;

    // 5. Jika MySQL aktif, bersihkan juga dari database SQL
    try {
      const isDbOk = await testConnection();
      if (isDbOk) {
        await pool.query("DELETE FROM articles WHERE id LIKE 'wbn-%' OR source_type = 'rss' OR category_name = 'Warta Dunia' OR is_world_news = 1");
      }
    } catch (e) {}

    await logActivity(1, req.user?.username || 'Admin', 'PURGE_RSS_ALL', 'SETTINGS', 'GLOBAL', `Menghapus seluruh sumber RSS dan ${deletedArticleCount} artikel terkait.`);

    res.json({
      success: true,
      message: `Seluruh sumber RSS berhasil dihapus dan ${deletedArticleCount} artikel terkait berhasil dibersihkan dari sistem.`,
      deletedArticleCount
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 8. AGENDAS, MAGAZINES & VIDEOS
// -------------------------------------------------------------
app.get('/api/agendas', (req, res) => {
  const data = readCollection('agendas', []);
  res.json({ success: true, data });
});

app.post('/api/agendas', requireAdminAuth, (req, res) => {
  const item = req.body;
  const list = readCollection('agendas', []);
  item.id = item.id || Date.now();
  list.unshift(item);
  writeCollection('agendas', list);
  res.json({ success: true, message: 'Agenda berhasil ditambahkan', data: item });
});

// DELETE: Hapus Agenda
app.delete('/api/agendas/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  let list = readCollection('agendas', []);
  list = list.filter(a => String(a.id) !== String(id));
  writeCollection('agendas', list);
  logActivity(1, 'Admin', 'DELETE_AGENDA', 'AGENDA', String(id), `Menghapus agenda ID: ${id}`);
  res.json({ success: true, message: 'Agenda berhasil dihapus' });
});

// -------------------------------------------------------------
// KALENDER LITURGIS BUDDHIS ENDPOINTS
// -------------------------------------------------------------
app.get('/api/liturgy', (req, res) => {
  const data = readCollection('buddhist_liturgy', []);
  res.json({ success: true, data });
});

app.post('/api/liturgy', requireAdminAuth, (req, res) => {
  const item = req.body;
  const list = readCollection('buddhist_liturgy', []);
  item.id = item.id || `liturgy-${Date.now()}`;
  const existingIdx = list.findIndex(e => String(e.id) === String(item.id));
  if (existingIdx >= 0) {
    list[existingIdx] = { ...list[existingIdx], ...item };
  } else {
    list.unshift(item);
  }
  writeCollection('buddhist_liturgy', list);
  res.json({ success: true, message: 'Jadwal liturgis berhasil disimpan', data: item });
});

app.delete('/api/liturgy/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  let list = readCollection('buddhist_liturgy', []);
  list = list.filter(e => String(e.id) !== String(id));
  writeCollection('buddhist_liturgy', list);
  res.json({ success: true, message: 'Jadwal liturgis berhasil dihapus' });
});

// -------------------------------------------------------------
// DIREKTORI RUMAH IBADAH & VIHARA ENDPOINTS
// -------------------------------------------------------------
app.get('/api/viharas', (req, res) => {
  const data = readCollection('vihara_directory', []);
  res.json({ success: true, data });
});

app.post('/api/viharas', requireAdminAuth, (req, res) => {
  const item = req.body;
  const list = readCollection('vihara_directory', []);
  item.id = item.id || `vih-${Date.now()}`;
  const existingIdx = list.findIndex(v => String(v.id) === String(item.id));
  if (existingIdx >= 0) {
    list[existingIdx] = { ...list[existingIdx], ...item };
  } else {
    list.unshift(item);
  }
  writeCollection('vihara_directory', list);
  res.json({ success: true, message: 'Data vihara berhasil disimpan', data: item });
});

app.delete('/api/viharas/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  let list = readCollection('vihara_directory', []);
  list = list.filter(v => String(v.id) !== String(id));
  writeCollection('vihara_directory', list);
  res.json({ success: true, message: 'Data vihara berhasil dihapus' });
});

app.delete('/api/viharas', requireAdminAuth, (req, res) => {
  writeCollection('vihara_directory', []);
  res.json({ success: true, message: 'Seluruh data vihara berhasil dikosongkan' });
});

// -------------------------------------------------------------
// Endpoint Unggah Berkas Fisik (PDF Dokumen Rundown, Foto Pengurus, dll)
// Menulis langsung ke storage /public/uploads/ agar bebas batas 5MB localStorage
// -------------------------------------------------------------
app.post('/api/upload', uploadLimiter, requireAdminAuth, express.json({ limit: '50mb' }), async (req, res) => {
  try {
    const { fileName, fileData, category = 'general' } = req.body;
    if (!fileData) {
      return res.status(400).json({ success: false, message: 'Tidak ada data berkas yang dikirim.' });
    }

    let base64Content = fileData;
    let mimeType = 'application/octet-stream';
    const matches = fileData.match(/^data:([A-Za-z-+/0-9.]+);base64,(.+)$/);
    if (matches && matches.length === 3) {
      mimeType = matches[1].toLowerCase();
      base64Content = matches[2];
    }

    const buffer = Buffer.from(base64Content, 'base64');

    // 1. Validasi Keamanan Magic Bytes
    const validation = validateUploadFile(buffer, fileName);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    // 2. Simpan melalui Universal Storage Adapter (Local Disk / Cloud Object Storage R2/S3)
    const saved = await storageAdapter.saveFile(buffer, fileName, category, validation.mime || mimeType);

    // Cermin ke dist/uploads jika dist ada (untuk production build)
    try {
      const targetSubDir = category === 'pdf' ? 'pdf' : (category === 'leaders' ? 'leaders' : (category === 'audio' ? 'audio' : 'general'));
      const distDir = path.join(__dirname, '../dist/uploads', targetSubDir);
      if (fs.existsSync(path.join(__dirname, '../dist'))) {
        fs.mkdirSync(distDir, { recursive: true });
        fs.writeFileSync(path.join(distDir, saved.fileName), buffer);
      }
    } catch (e) {}

    const formattedSize = buffer.length > 1024 * 1024
      ? `${(buffer.length / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.round(buffer.length / 1024)} KB`;

    await logActivity(
      req.user?.id || 1,
      req.user?.username || 'Admin',
      'UPLOAD_FILE',
      'FILE',
      saved.fileName,
      `Upload berkas ${category}: ${fileName} (${formattedSize}, driver: ${saved.driver})`
    );

    return res.json({
      success: true,
      url: saved.url,
      fileName: fileName || saved.fileName,
      fileSize: formattedSize,
      driver: saved.driver,
      message: 'Berkas berhasil diverifikasi dan disimpan.'
    });
  } catch (err) {
    console.error('[Upload API Error]', err);
    return res.status(500).json({ success: false, message: 'Gagal memproses berkas: ' + err.message });
  }
});

// -------------------------------------------------------------
// 7B. ADMIN UTILITIES: BACKUP & MEDIA CLEANUP
// -------------------------------------------------------------
// Daftar berkas backup yang tersedia
app.get('/api/admin/backups', requireAdminAuth, (req, res) => {
  try {
    const backupDir = path.join(__dirname, 'backups');
    if (!fs.existsSync(backupDir)) {
      return res.json({ success: true, backups: [] });
    }
    const files = fs.readdirSync(backupDir)
      .filter(f => f.endsWith('.tar.gz') || f.endsWith('.json'))
      .map(file => {
        const filePath = path.join(backupDir, file);
        const stat = fs.statSync(filePath);
        return {
          fileName: file,
          sizeBytes: stat.size,
          sizeFormatted: stat.size > 1024 * 1024
            ? (stat.size / (1024 * 1024)).toFixed(2) + ' MB'
            : Math.round(stat.size / 1024) + ' KB',
          createdAt: stat.mtime
        };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ success: true, backups: files });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Pemicu Pembuatan Backup Lengkap Seketika (Database + Uploads)
app.post('/api/admin/backup/create', requireAdminAuth, async (req, res) => {
  try {
    const result = await createFullBackup();
    await logActivity(
      req.user?.id || 1,
      req.user?.username || 'Admin',
      'CREATE_BACKUP',
      'SYSTEM',
      result.fileName,
      `Membuat arsip backup sistem lengkap (${result.sizeMB})`
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Unduh berkas backup tertentu
app.get('/api/admin/backup/download/:fileName', requireAdminAuth, (req, res) => {
  const safeName = path.basename(req.params.fileName || '');
  const backupPath = path.join(__dirname, 'backups', safeName);
  if (!fs.existsSync(backupPath)) {
    return res.status(404).json({ success: false, error: 'Berkas cadangan tidak ditemukan' });
  }
  res.download(backupPath, safeName);
});

// Pindai berkas di public/uploads yang tidak lagi dirujuk di database
app.get('/api/admin/media/scan-orphaned', requireAdminAuth, (req, res) => {
  try {
    const report = scanOrphanedUploads();
    res.json({ success: true, ...report });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Bersihkan berkas yatim yang tidak terpakai
app.post('/api/admin/media/cleanup-orphaned', requireAdminAuth, async (req, res) => {
  try {
    const { targetFiles = [] } = req.body || {};
    const result = cleanupOrphanedUploads(targetFiles);
    await logActivity(
      req.user?.id || 1,
      req.user?.username || 'Admin',
      'CLEANUP_ORPHANED_MEDIA',
      'STORAGE',
      `${result.deletedCount} berkas`,
      `Membersihkan ${result.deletedCount} berkas media yatim, menghemat ${result.freedSize} ruang disk.`
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// OpenGraph Dynamic Preview untuk WhatsApp, Facebook, Telegram, Twitter
// Menghasilkan pratinjau thumbnail & ringkasan berita resmi saat tautan dibagikan
// -------------------------------------------------------------
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

app.get(['/berita/:id', '/warta/:id', '/artikel/:id', '/share/berita/:id'], (req, res) => {
  const articleId = String(req.params.id || '').trim();
  const articles = readCollection('articles', []);
  const article = articles.find(a => String(a.id) === articleId);

  const host = req.get('host') || 'walubi.or.id';
  const protocol = req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  const origin = `${protocol}://${host}`;

  if (!article) {
    return res.redirect('/#/media');
  }

  const title = escapeHtml(article.title || 'Warta DPP WALUBI');
  const excerpt = escapeHtml(article.excerpt || article.summary || 'Portal Resmi DPP WALUBI - Wadah Kebersamaan Umat Buddha Indonesia');
  let image = article.image || (Array.isArray(article.images) && article.images[0]) || '/logos/walubi-icon.png';
  if (!image.startsWith('http')) {
    image = `${origin}${image.startsWith('/') ? '' : '/'}${image}`;
  }
  const canonicalUrl = `${origin}/berita/${encodeURIComponent(article.id)}`;
  const appRedirectUrl = `/#/berita/${encodeURIComponent(article.id)}`;

  const userAgent = (req.headers['user-agent'] || '').toLowerCase();
  const isSocialCrawler = /whatsapp|facebookexternalhit|twitterbot|telegrambot|slackbot|linkedinbot|discordbot|bingbot|googlebot/.test(userAgent);

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - DPP WALUBI</title>
  <meta name="description" content="${excerpt}">
  
  <!-- Open Graph Meta Tags (WhatsApp, Facebook, LinkedIn) -->
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="DPP WALUBI">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${excerpt}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:url" content="${canonicalUrl}">
  
  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${excerpt}">
  <meta name="twitter:image" content="${image}">
  
  <link rel="canonical" href="${canonicalUrl}">
  <!-- Seamless instant client-side redirect for human browsers -->
  <meta http-equiv="refresh" content="0;url=${appRedirectUrl}">
  <script>window.location.replace("${appRedirectUrl}");</script>
</head>
<body style="font-family:sans-serif;background:#f8fafc;padding:2rem;text-align:center;color:#334155;">
  <h2>${title}</h2>
  <p>${excerpt}</p>
  <p>Mengalihkan Anda ke portal resmi DPP WALUBI...</p>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

app.get('/api/magazines', (req, res) => {
  const data = readCollection('magazines', []);
  res.json({ success: true, data });
});

// DELETE: Hapus Majalah
// POST: Tambah atau Perbarui Majalah
app.post('/api/magazines', requireAdminAuth, (req, res) => {
  const item = req.body;
  if (!item || !item.title) {
    return res.status(400).json({ success: false, message: 'Judul publikasi majalah wajib diisi.' });
  }
  let list = readCollection('magazines', []);
  const itemId = item.id || `mag-${Date.now()}`;
  const existingIdx = list.findIndex(m => String(m.id) === String(itemId));
  const newMag = { ...item, id: itemId };

  if (existingIdx !== -1) {
    list[existingIdx] = newMag;
    logActivity(1, req.user?.username || 'Admin', 'UPDATE_MAGAZINE', 'MAGAZINE', String(itemId), `Memperbarui majalah: ${item.title}`);
  } else {
    list.unshift(newMag);
    logActivity(1, req.user?.username || 'Admin', 'CREATE_MAGAZINE', 'MAGAZINE', String(itemId), `Menambah majalah baru: ${item.title}`);
  }
  writeCollection('magazines', list);
  res.json({ success: true, data: newMag });
});

app.delete('/api/magazines/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  let list = readCollection('magazines', []);
  list = list.filter(m => String(m.id) !== String(id));
  writeCollection('magazines', list);
  logActivity(1, 'Admin', 'DELETE_MAGAZINE', 'MAGAZINE', String(id), `Menghapus majalah ID: ${id}`);
  res.json({ success: true, message: 'Majalah berhasil dihapus' });
});

// -------------------------------------------------------------
// BUKU ACARA WAISAK NASIONAL WALUBI ENDPOINTS
// -------------------------------------------------------------
app.get('/api/waisak-books', (req, res) => {
  const data = readCollection('waisak_books', []);
  res.json({ success: true, data });
});

app.post('/api/waisak-books', requireAdminAuth, (req, res) => {
  const book = req.body;
  if (!book || !book.title) {
    return res.status(400).json({ success: false, message: 'Judul buku acara wajib diisi' });
  }
  let list = readCollection('waisak_books', []);
  const bookId = book.id || `waisak-${Date.now()}`;
  const existingIdx = list.findIndex(b => String(b.id) === String(bookId));
  const newBook = { ...book, id: bookId };

  if (existingIdx !== -1) {
    list[existingIdx] = newBook;
    logActivity(1, 'Admin', 'UPDATE_WAISAK_BOOK', 'WAISAK_BOOK', String(bookId), `Memperbarui buku acara Waisak: ${book.title}`);
  } else {
    list.unshift(newBook);
    logActivity(1, 'Admin', 'CREATE_WAISAK_BOOK', 'WAISAK_BOOK', String(bookId), `Menambah buku acara Waisak baru: ${book.title}`);
  }
  writeCollection('waisak_books', list);
  res.json({ success: true, data: newBook });
});

app.delete('/api/waisak-books/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  let list = readCollection('waisak_books', []);
  list = list.filter(b => String(b.id) !== String(id));
  writeCollection('waisak_books', list);
  logActivity(1, 'Admin', 'DELETE_WAISAK_BOOK', 'WAISAK_BOOK', String(id), `Menghapus buku acara Waisak ID: ${id}`);
  res.json({ success: true, message: 'Buku acara Waisak berhasil dihapus' });
});

// Endpoint Proxy PDF untuk Flipbook Majalah Real
// Mengalirkan berkas PDF asli dari Google Drive / Cloud URL agar bisa dirender langsung via PDF.js di Flipbook tanpa kendala CORS
app.get('/api/pdf-proxy', pdfProxyLimiter, async (req, res) => {
  const { url, id } = req.query;
  let targetUrl = url;
  if (!targetUrl && id) {
    targetUrl = `https://drive.google.com/uc?export=download&id=${id}`;
  }
  if (!targetUrl) {
    return res.status(400).json({ error: 'Parameter url atau id berkas diperlukan' });
  }

  // Jika berupa tautan Google Drive, ekstrak file ID
  const matchFileD = targetUrl.match(/\/(?:file|document|presentation|spreadsheets)\/d\/([a-zA-Z0-9_-]+)/);
  const matchIdParam = targetUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  const fileId = id || matchFileD?.[1] || matchIdParam?.[1];

  if (fileId && (targetUrl.includes('drive.google.com') || targetUrl.includes('docs.google.com') || !url)) {
    targetUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
  }

  // Validasi Keamanan Anti-SSRF & Anti-DDoS Open Proxy
  try {
    const parsed = new URL(targetUrl);
    const host = parsed.hostname.toLowerCase();
    const isWhitelisted =
      host === 'drive.google.com' ||
      host === 'docs.google.com' ||
      host === 'drive.usercontent.google.com' ||
      host.endsWith('.googleusercontent.com') ||
      host === '1drv.ms' ||
      host === 'onedrive.live.com' ||
      host.endsWith('.live.com') ||
      host === 'walubi.or.id' ||
      host === 'www.walubi.or.id';

    if (!isWhitelisted) {
      return res.status(403).json({ error: 'Akses proxy ditolak. Sumber berkas di luar repositori resmi WALUBI.' });
    }
  } catch {
    return res.status(400).json({ error: 'URL target tidak valid.' });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120000); // 120 detik untuk dokumen PDF besar

    const upstream = await fetch(targetUrl, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    clearTimeout(timeout);

    if (!upstream.ok) {
      return res.status(upstream.status).send(`Gagal mengambil berkas PDF dari server upstream: ${upstream.statusText}`);
    }

    // Batas aman maksimum ditingkatkan menjadi 500MB untuk buku panduan Waisak & majalah resmi WALUBI
    const len = Number(upstream.headers.get('content-length') || 0);
    if (len > 500 * 1024 * 1024) {
      return res.status(413).json({ error: 'Ukuran berkas PDF melebihi batas aman maksimum 500MB.' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    if (len > 0) {
      res.setHeader('Content-Length', len);
    }
    res.setHeader('Accept-Ranges', 'bytes');

    // Streaming langsung via Node.js Stream tanpa membebani memori RAM server
    if (upstream.body && typeof Readable.fromWeb === 'function') {
      const nodeStream = Readable.fromWeb(upstream.body);
      nodeStream.on('error', (streamErr) => {
        console.error('PDF proxy stream error:', streamErr);
        if (!res.headersSent) res.status(500).end();
      });
      nodeStream.pipe(res);
    } else {
      const arrayBuffer = await upstream.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    }
  } catch (err) {
    if (err.name === 'AbortError') {
      return res.status(504).json({ error: 'Permintaan berkas timeout dari server upstream.' });
    }
    console.error('PDF proxy error:', err);
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// 7.5. TIPITAKA ON-DEMAND SUTTA PROXY & LOCAL DISK CACHING
// Mengambil teks Pāḷi Chaṭṭha Saṅgāyana & terjemahan Indonesia segmen-demi-segmen dari SuttaCentral Bilara API
// Menyimpan hasil terjemahan ke cache lokal di server/cache/tipitaka/ agar cepat (<5ms) pada akses berikutnya
// -------------------------------------------------------------
const TIPITAKA_CACHE_DIR = path.resolve(__dirname, 'cache', 'tipitaka');
if (!fs.existsSync(TIPITAKA_CACHE_DIR)) {
  fs.mkdirSync(TIPITAKA_CACHE_DIR, { recursive: true });
}

// Direktori Penyimpanan Permanen Revisi Manual & Posting Admin
const TIPITAKA_CUSTOM_DIR = path.resolve(__dirname, 'data', 'tipitaka_custom_revisions');
if (!fs.existsSync(TIPITAKA_CUSTOM_DIR)) {
  fs.mkdirSync(TIPITAKA_CUSTOM_DIR, { recursive: true });
}

app.get('/api/tipitaka/sutta/:uid', async (req, res) => {
  const { uid } = req.params;
  const safeUid = String(uid || '').toLowerCase().replace(/[^a-z0-9.-]/g, '');

  if (!safeUid) {
    return res.status(400).json({ error: 'Parameter UID sutta diperlukan' });
  }

  // 0. Cek apakah ada revisi manual atau postingan kustom resmi dari Administrator
  const customFile = path.join(TIPITAKA_CUSTOM_DIR, `${safeUid}.json`);
  if (fs.existsSync(customFile)) {
    try {
      const customData = JSON.parse(fs.readFileSync(customFile, 'utf-8'));
      return res.json(customData);
    } catch (e) {
      console.warn('Gagal membaca custom revision tipitaka:', e.message);
    }
  }

  // 0.5. Cek apakah ada di naskah dasar resmi (Dhammapada 26 Vagga, Paritta, Sutta Utama)
  const coreTextsFile = path.resolve(__dirname, 'data', 'tipitaka_core_texts.json');
  if (fs.existsSync(coreTextsFile)) {
    try {
      const coreMap = JSON.parse(fs.readFileSync(coreTextsFile, 'utf-8'));
      if (coreMap[safeUid]) {
        return res.json(coreMap[safeUid]);
      }
    } catch {}
  }

  const cacheFile = path.join(TIPITAKA_CACHE_DIR, `${safeUid}.json`);

  // 1. Cek ketersediaan di cache lokal disk (pastikan cache tidak memuat teks Pali kosong/untranslated)
  if (fs.existsSync(cacheFile)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
      const segs = cached?.segments || [];
      const untranslatedCount = segs.filter(s => !s.indo || s.indo.trim().toLowerCase() === s.pali.trim().toLowerCase()).length;
      if (segs.length > 0 && (untranslatedCount / segs.length) <= 0.2) {
        return res.json(cached);
      }
      console.log(`[Tipitaka] Cache untuk ${safeUid} terdeteksi belum terjemah (${untranslatedCount}/${segs.length}), memproses re-translasi...`);
    } catch (e) {
      console.warn('Gagal membaca cache lokal tipitaka:', e.message);
    }
  }

  // 1.5. Jika merupakan teks Abhidhammapitaka, Suttapitaka, Vinayapitaka, atau Atthakatha dari tipitaka.app
  const isTipitakaApp =
    safeUid.startsWith('ap-') ||
    safeUid.startsWith('sp-') ||
    safeUid.startsWith('vp-') ||
    safeUid.startsWith('dn-') ||
    safeUid.startsWith('mn-') ||
    safeUid.startsWith('sn-') ||
    safeUid.startsWith('an-') ||
    safeUid.startsWith('kn-') ||
    safeUid.startsWith('dhp-') ||
    safeUid.startsWith('atta-') ||
    safeUid.startsWith('tika-') ||
    safeUid.startsWith('tika2-') ||
    safeUid.startsWith('anya-') ||
    ['dn', 'mn', 'sn', 'an', 'kn', 'dhp', 'vp', 'sp', 'ap'].includes(safeUid);

  if (isTipitakaApp) {
    try {
      const appKey = safeUid.startsWith('sp-') ? safeUid.slice(3) : safeUid;
      
      let paras = [];
      let titlePali = appKey;

      // Coba akses via REST API resmi tipitaka.app terlebih dahulu
      try {
        const [apiTextRes, apiNodeRes] = await Promise.all([
          fetch(`https://tipitaka.app/api/text?key=${encodeURIComponent(appKey)}`, {
            headers: { 'User-Agent': 'WALUBI-Portal/2.0 (DPP WALUBI Indonesia; dppwalubi@gmail.com)' }
          }),
          fetch(`https://tipitaka.app/api/node?key=${encodeURIComponent(appKey)}`, {
            headers: { 'User-Agent': 'WALUBI-Portal/2.0 (DPP WALUBI Indonesia; dppwalubi@gmail.com)' }
          })
        ]);

        if (apiNodeRes.ok) {
          const nodeData = await apiNodeRes.json();
          if (nodeData?.title) titlePali = nodeData.title;
        }

        if (apiTextRes.ok) {
          const textData = await apiTextRes.json();
          if (Array.isArray(textData?.paras) && textData.paras.length > 0) {
            paras = textData.paras;
          }
        }

        // Jika node adalah grup/induk tanpa paragraf langsung, telusuri anak hingga menemukan teks (maksimal kedalaman 4)
        let currentKey = appKey;
        let drillDepth = 0;
        while (paras.length === 0 && drillDepth < 4) {
          drillDepth++;
          const childRes = await fetch(`https://tipitaka.app/api/children?key=${encodeURIComponent(currentKey)}`);
          if (!childRes.ok) break;
          const childData = await childRes.json();
          if (!Array.isArray(childData) || childData.length === 0) break;
          currentKey = childData[0].key;
          if (childData[0].title && (!titlePali || titlePali === appKey)) {
            titlePali = childData[0].title;
          }
          const subTextRes = await fetch(`https://tipitaka.app/api/text?key=${encodeURIComponent(currentKey)}`);
          if (subTextRes.ok) {
            const subText = await subTextRes.json();
            if (Array.isArray(subText?.paras) && subText.paras.length > 0) {
              paras = subText.paras;
              break;
            }
          }
        }
      } catch (apiErr) {
        console.warn(`Tipitaka API fallback ke HTML SSR untuk ${appKey}:`, apiErr.message);
      }

      // Fallback ke SSR HTML jika API JSON tidak mengembalikan paragraf
      if (paras.length === 0) {
        const appUrl = `https://tipitaka.app/latn/${appKey}`;
        const appRes = await fetch(appUrl, {
          headers: {
            'User-Agent': 'WALUBI-Portal/2.0 (DPP WALUBI Indonesia; dppwalubi@gmail.com)'
          }
        });

        if (!appRes.ok) {
          return res.status(appRes.status).json({
            error: `Materi Tipitaka tidak ditemukan di tipitaka.app (HTTP ${appRes.status})`
          });
        }

        const html = await appRes.text();
        const m = html.match(/<script type="application\/json" id="ssr-data">([\s\S]*?)<\/script>/);
        if (!m) {
          return res.status(502).json({ error: 'Format data tipitaka.app tidak dikenali' });
        }

        const parsed = JSON.parse(m[1]);
        const tKey = 'text|' + JSON.stringify({ key: appKey });
        const textObj = parsed[tKey];
        paras = textObj?.paras || [];
        if (!titlePali || titlePali === appKey) {
          titlePali = parsed['node|' + JSON.stringify({ key: appKey })]?.title || appKey;
        }
      }

      let sectionCategory = 'Tipiṭaka Pāḷi';
      if (appKey.startsWith('vp-')) sectionCategory = 'Vinayapiṭaka';
      else if (appKey.startsWith('ap-')) sectionCategory = 'Abhidhammapiṭaka';
      else if (appKey.startsWith('atta-sn')) sectionCategory = 'Saṃyuttanikāya (Aṭṭhakathā)';
      else if (appKey.startsWith('atta-dn')) sectionCategory = 'Dīghanikāya (Aṭṭhakathā)';
      else if (appKey.startsWith('atta-mn')) sectionCategory = 'Majjhimanikāya (Aṭṭhakathā)';
      else if (appKey.startsWith('atta-an')) sectionCategory = 'Aṅguttaranikāya (Aṭṭhakathā)';
      else if (appKey.startsWith('atta-kn')) sectionCategory = 'Khuddakanikāya (Aṭṭhakathā)';
      else if (appKey.startsWith('atta-vp')) sectionCategory = 'Vinayapiṭaka (Aṭṭhakathā)';
      else if (appKey.startsWith('atta-ap')) sectionCategory = 'Abhidhammapiṭaka (Aṭṭhakathā)';
      else if (appKey.startsWith('atta-')) sectionCategory = 'Kitab Komentar (Aṭṭhakathā)';
      else if (appKey.startsWith('tika-') || appKey.startsWith('tika2-')) sectionCategory = 'Kitab Sub-Komentar (Ṭīkā)';
      else if (appKey.startsWith('anya-visuddhimagga') || appKey.startsWith('anya-vism')) sectionCategory = 'Visuddhimagga (Kitab Suci Jalan Pemurnian)';
      else if (appKey.startsWith('anya-')) sectionCategory = 'Teks Pasca-Kanonika & Klasik (Añña)';
      else if (appKey.startsWith('dn-')) sectionCategory = 'Dīgha Nikāya (Suttapiṭaka)';
      else if (appKey.startsWith('mn-')) sectionCategory = 'Majjhima Nikāya (Suttapiṭaka)';
      else if (appKey.startsWith('sn-')) sectionCategory = 'Saṁyutta Nikāya (Suttapiṭaka)';
      else if (appKey.startsWith('an-')) sectionCategory = 'Aṅguttara Nikāya (Suttapiṭaka)';
      else if (appKey.startsWith('kn-')) sectionCategory = 'Khuddaka Nikāya (Suttapiṭaka)';

      const cleanParas = paras
        .map(x => ({
          id: `${safeUid}:${x.i}`,
          pali: (x.t || '').replace(/\|[A-Z0-9.]+\|/g, '').replace(/\{[^}]+\}/g, '').replace(/\*\*/g, '').trim()
        }))
        .filter(x => x.pali && !x.pali.startsWith('Namo tassa') && !x.pali.startsWith('Abhidhammapiṭake') && !x.pali.startsWith('Suttapiṭake') && !x.pali.startsWith('Vinayapiṭake'));

      const limitedEntries = cleanParas.slice(0, 80);
      const batchSize = 10;
      const finalSegments = [];

      for (let i = 0; i < limitedEntries.length; i += batchSize) {
        const batch = limitedEntries.slice(i, i + batchSize);
        const batchResults = await Promise.all(
          batch.map(async (item, idx) => {
            let idTrans = '';
            try {
              idTrans = await translatePaliSegment(item.pali, titlePali || sectionCategory);
            } catch (err) {
              idTrans = translatePaliTitle(item.pali);
            }
            return {
              id: item.id,
              verseNumber: i + idx + 1,
              citation: `${appKey.toUpperCase()} [${item.id}]`,
              pali: item.pali,
              indo: idTrans || 'Terjemahan bahasa Indonesia sedang diproses.'
            };
          })
        );
        finalSegments.push(...batchResults);
      }

      const translatedTitle = translatePaliTitle(titlePali);
      const resultPayload = {
        uid: safeUid,
        titlePali,
        titleId: `${translatedTitle} - ${sectionCategory}`,
        totalSegments: cleanParas.length,
        cachedAt: new Date().toISOString(),
        segments: finalSegments
      };

      try {
        fs.writeFileSync(cacheFile, JSON.stringify(resultPayload, null, 2), 'utf-8');
      } catch (saveErr) {
        console.warn('Gagal menyimpan cache tipitaka:', saveErr.message);
      }

      return res.json(resultPayload);
    } catch (err) {
      console.error('Error fetching Tipitaka from tipitaka.app:', err);
      return res.status(500).json({ error: 'Gagal memproses Tipitaka: ' + err.message });
    }
  }

  // 2. Jika bukan ap-, unduh dari SuttaCentral Bilara API
  try {
    const upstreamUrl = `https://suttacentral.net/api/bilarasuttas/${encodeURIComponent(safeUid)}/sujato`;
    const upstreamRes = await fetch(upstreamUrl, {
      headers: {
        'User-Agent': 'WALUBI-Portal/2.0 (DPP WALUBI Indonesia; dppwalubi@gmail.com)'
      }
    });

    if (!upstreamRes.ok) {
      return res.status(upstreamRes.status).json({
        error: `Sutta tidak ditemukan di repositori SuttaCentral (HTTP ${upstreamRes.status})`
      });
    }

    const data = await upstreamRes.json();
    const rootText = data.root_text || {};
    const transText = data.translation_text || {};

    const segmentsMap = {};

    for (const [key, text] of Object.entries(rootText)) {
      if (key.includes(':0.')) continue; // lewati metadata header
      const segId = key;
      segmentsMap[segId] = {
        id: segId,
        pali: (text || '').trim(),
        en: (transText[key] || '').trim()
      };
    }

    // Ambil judul sutta
    const titlePali = rootText[`${safeUid}:0.2`] || safeUid;
    const titleEn = transText[`${safeUid}:0.2`] || '';

    let titleId = titlePali;
    if (titleEn) {
      try {
        titleId = await translateTextNMT(titleEn);
      } catch {
        titleId = titleEn;
      }
    }

    // Terjemahkan per segmen secara paralel dalam batch (10 segmen per batch)
    const segmentEntries = Object.entries(segmentsMap);
    const finalSegments = [];

    // Ambil maksimal 80 segmen pertama agar respons cepat
    const limitedEntries = segmentEntries.slice(0, 80);
    const batchSize = 10;

    for (let i = 0; i < limitedEntries.length; i += batchSize) {
      const batch = limitedEntries.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(async ([segId, val], idx) => {
          let idTrans = '';
          if (val.en) {
            try {
              const rawId = await translateTextNMT(val.en);
              idTrans = refineTipitakaIndonesian(rawId);
            } catch {
              idTrans = val.en;
            }
          } else if (val.pali) {
            try {
              idTrans = await translatePaliSegment(val.pali, titlePali);
            } catch {
              idTrans = translatePaliTitle(val.pali);
            }
          }
          return {
            id: segId,
            verseNumber: i + idx + 1,
            citation: `${safeUid.toUpperCase()} [${segId}]`,
            pali: val.pali,
            indo: idTrans || 'Terjemahan bahasa Indonesia sedang diproses.'
          };
        })
      );
      finalSegments.push(...batchResults);
    }

    const resultPayload = {
      uid: safeUid,
      titlePali,
      titleId,
      totalSegments: segmentEntries.length,
      cachedAt: new Date().toISOString(),
      segments: finalSegments
    };

    // Simpan ke disk cache untuk kecepatan akses berikutnya
    try {
      fs.writeFileSync(cacheFile, JSON.stringify(resultPayload, null, 2), 'utf-8');
    } catch (saveErr) {
      console.warn('Gagal menyimpan cache tipitaka:', saveErr.message);
    }

    return res.json(resultPayload);
  } catch (err) {
    console.error('Error fetching on-demand Tipitaka sutta:', err);
    return res.status(500).json({ error: 'Gagal memproses sutta: ' + err.message });
  }
});

// Endpoint Publik: Mengambil daftar sub-bab / child nodes dari tipitaka.app dengan cache lokal
const TIPITAKA_TREE_CACHE_DIR = path.resolve(__dirname, 'cache', 'tipitaka_tree');
if (!fs.existsSync(TIPITAKA_TREE_CACHE_DIR)) {
  try { fs.mkdirSync(TIPITAKA_TREE_CACHE_DIR, { recursive: true }); } catch {}
}

app.get('/api/tipitaka/children/:key?', async (req, res) => {
  const reqKey = req.params.key || '';
  const safeKey = reqKey.replace(/[^a-zA-Z0-9_-]/g, '_');
  const cacheFile = path.join(TIPITAKA_TREE_CACHE_DIR, `${safeKey || 'root'}.json`);

  if (fs.existsSync(cacheFile)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
      return res.json(cached);
    } catch {}
  }

  try {
    const apiRes = await fetch(`https://tipitaka.app/api/children?key=${encodeURIComponent(reqKey)}`, {
      headers: { 'User-Agent': 'WALUBI-Portal/2.0 (DPP WALUBI Indonesia; dppwalubi@gmail.com)' }
    });
    if (!apiRes.ok) {
      return res.status(apiRes.status).json({ error: `HTTP ${apiRes.status} dari tipitaka.app` });
    }
    const data = await apiRes.json();
    try {
      fs.writeFileSync(cacheFile, JSON.stringify(data, null, 2), 'utf-8');
    } catch {}
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: 'Gagal mengambil child tipitaka: ' + err.message });
  }
});

// -------------------------------------------------------------
// 7.6. PENGATURAN ADMIN & STATISTIK MODUL TIPITAKA
// -------------------------------------------------------------
const TIPITAKA_SETTINGS_FILE = path.join(__dirname, 'data', 'tipitaka_settings.json');

const DEFAULT_TIPITAKA_SETTINGS = {
  defaultDisplayMode: 'interlinear',
  defaultFontSize: 'base',
  defaultTheme: 'sepia',
  announcementEnabled: true,
  announcementText: 'Selamat membaca Kitab Suci Tipiṭaka Pāḷi (Chaṭṭha Saṅgāyana) dwi-bahasa resmi DPP WALUBI.',
  engine: 'Google Neural Machine Translation (NMT)',
  paliGlossaryEnabled: true,
  autoPrecachePopular: true,
  lastUpdated: new Date().toISOString()
};

function getTipitakaSettings() {
  if (fs.existsSync(TIPITAKA_SETTINGS_FILE)) {
    try {
      return { ...DEFAULT_TIPITAKA_SETTINGS, ...JSON.parse(fs.readFileSync(TIPITAKA_SETTINGS_FILE, 'utf-8')) };
    } catch {}
  }
  return DEFAULT_TIPITAKA_SETTINGS;
}

// Endpoint Publik: Membaca pengaturan tampilan pembaca Tipitaka
app.get('/api/tipitaka/settings', (req, res) => {
  res.json(getTipitakaSettings());
});

// Endpoint Admin: Mendapatkan statistik performa & disk cache Tipitaka
app.get('/api/admin/tipitaka/stats', requireAdminAuth, (req, res) => {
  try {
    let files = [];
    if (fs.existsSync(TIPITAKA_CACHE_DIR)) {
      files = fs.readdirSync(TIPITAKA_CACHE_DIR).filter(f => f.endsWith('.json'));
    }
    let totalCacheSizeBytes = 0;
    files.forEach(f => {
      try {
        const stat = fs.statSync(path.join(TIPITAKA_CACHE_DIR, f));
        totalCacheSizeBytes += stat.size;
      } catch {}
    });

    res.json({
      success: true,
      settings: getTipitakaSettings(),
      totalCachedFiles: files.length,
      totalCacheSizeBytes,
      cachedFiles: files.map(f => f.replace(/\.json$/, '')),
      engineStatus: 'Google Neural Machine Translation (NMT) Active',
      glossaryStatus: 'Pāḷi-Buddhist Standard Glossary Active ("Niat" -> "Pikiran")',
      sourceUrl: 'https://tipitaka.app/latn',
      canonCoverage: {
        vinaya: '5 Kitab Monastik Lengkap (Pārājika, Pācittiya, Mahāvagga, Cullavagga, Parivāra)',
        sutta: '5 Nikāya Lengkap (DN 34 Sutta, MN 152 Sutta, SN 56 Saṁyutta, AN 11 Nipāta, KN 20 Kitab)',
        abhidhamma: '7 Kitab Realitas Tertinggi Paramattha (Dhammasaṅgaṇī, Vibhaṅga, Dhātukathā, Puggalapaññatti, Kathāvatthu, Yamaka, Paṭṭhāna)',
        atthakatha: 'Saṃyuttanikāya (Aṭṭhakathā) - Sāratthappakāsinī Lengkap 5 Vagga & 58 Saṁyutta (Sagāthā, Nidāna, Khandha, Saḷāyatana, Mahāvagga)'
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil statistik Tipitaka: ' + err.message });
  }
});

// Endpoint Admin: Memperbarui preferensi pengaturan Tipitaka
app.put('/api/admin/tipitaka/settings', requireAdminAuth, (req, res) => {
  try {
    const current = getTipitakaSettings();
    const updated = {
      ...current,
      ...req.body,
      lastUpdated: new Date().toISOString()
    };
    fs.writeFileSync(TIPITAKA_SETTINGS_FILE, JSON.stringify(updated, null, 2), 'utf-8');
    logActivity(req.adminUser?.id || 1, req.adminUser?.name || 'Admin', 'UPDATE_TIPITAKA_SETTINGS', 'TIPITAKA', 'settings', 'Memperbarui pengaturan modul Kitab Suci Tipitaka');
    res.json({ success: true, settings: updated, message: 'Pengaturan modul Tipiṭaka berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ error: 'Gagal menyimpan pengaturan Tipitaka: ' + err.message });
  }
});

// Endpoint Admin: Membersihkan cache disk lokal Tipitaka
app.post('/api/admin/tipitaka/clear-cache', requireAdminAuth, (req, res) => {
  try {
    let deletedCount = 0;
    if (fs.existsSync(TIPITAKA_CACHE_DIR)) {
      const files = fs.readdirSync(TIPITAKA_CACHE_DIR).filter(f => f.endsWith('.json'));
      files.forEach(f => {
        try {
          fs.unlinkSync(path.join(TIPITAKA_CACHE_DIR, f));
          deletedCount++;
        } catch {}
      });
    }
    logActivity(req.adminUser?.id || 1, req.adminUser?.name || 'Admin', 'CLEAR_TIPITAKA_CACHE', 'TIPITAKA', 'all', `Membersihkan ${deletedCount} berkas cache Tipitaka`);
    res.json({ success: true, message: `Berhasil membersihkan ${deletedCount} berkas cache Tipiṭaka.` });
  } catch (err) {
    res.status(500).json({ error: 'Gagal membersihkan cache Tipitaka: ' + err.message });
  }
});

// -------------------------------------------------------------
// 7.6. TIPITAKA CONTENT REVISION & PUBLISHING ENGINE (ADMIN)
// Memungkinkan Admin merevisi isi naskah Pāḷi dan terjemahan Indonesia,
// atau memposting naskah dan bab baru ke dalam modul Tipiṭaka
// -------------------------------------------------------------

// 1. Ambil data bab/naskah lengkap untuk di-edit di editor admin
app.get('/api/admin/tipitaka/section/:uid', requireAdminAuth, async (req, res) => {
  const { uid } = req.params;
  const safeUid = String(uid || '').toLowerCase().replace(/[^a-z0-9.-]/g, '');

  if (!safeUid) {
    return res.status(400).json({ error: 'Parameter UID diperlukan' });
  }

  try {
    const customFile = path.join(TIPITAKA_CUSTOM_DIR, `${safeUid}.json`);
    const cacheFile = path.join(TIPITAKA_CACHE_DIR, `${safeUid}.json`);

    // A. Prioritaskan revisi kustom admin jika ada
    if (fs.existsSync(customFile)) {
      const data = JSON.parse(fs.readFileSync(customFile, 'utf-8'));
      return res.json({ success: true, isCustomRevision: true, data });
    }

    // B. Cek cache disk
    if (fs.existsSync(cacheFile)) {
      const data = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
      return res.json({ success: true, isCustomRevision: false, data });
    }

    // C. Jika belum ada di cache, panggil endpoint internal untuk mengambil dan menginisialisasi
    const internalRes = await fetch(`http://localhost:${PORT}/api/tipitaka/sutta/${safeUid}`);
    if (internalRes.ok) {
      const data = await internalRes.json();
      return res.json({ success: true, isCustomRevision: false, data });
    }

    return res.status(404).json({ error: `Naskah dengan UID ${safeUid} tidak ditemukan.` });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memuat naskah Tipiṭaka: ' + err.message });
  }
});

// 2. Simpan dan Publikasikan Revisi Naskah Tipiṭaka (Pāḷi & Terjemahan Indonesia)
app.put('/api/admin/tipitaka/section/:uid', requireAdminAuth, (req, res) => {
  const { uid } = req.params;
  const safeUid = String(uid || '').toLowerCase().replace(/[^a-z0-9.-]/g, '');

  if (!safeUid) {
    return res.status(400).json({ error: 'Parameter UID diperlukan' });
  }

  const { titlePali, titleId, segments, sectionCategory } = req.body;

  if (!Array.isArray(segments)) {
    return res.status(400).json({ error: 'Data segments harus berupa array bait/segmen' });
  }

  try {
    // Sanitasi dan format segmen
    const sanitizedSegments = segments.map((s, idx) => ({
      id: s.id || `${safeUid}:${idx + 1}`,
      verseNumber: Number(s.verseNumber || idx + 1),
      citation: s.citation || `${safeUid.toUpperCase()} [${s.id || idx + 1}]`,
      pali: (s.pali || '').trim(),
      indo: refineTipitakaIndonesian((s.indo || '').trim())
    }));

    const payload = {
      uid: safeUid,
      titlePali: (titlePali || safeUid).trim(),
      titleId: (titleId || `Kitab ${titlePali || safeUid}`).trim(),
      sectionCategory: sectionCategory || 'Tipiṭaka Pāḷi',
      totalSegments: sanitizedSegments.length,
      cachedAt: new Date().toISOString(),
      isCustomRevision: true,
      lastRevisedAt: new Date().toISOString(),
      lastRevisedBy: req.adminUser?.name || 'Administrator DPP WALUBI',
      segments: sanitizedSegments
    };

    // Simpan ke direktori permanen revisi kustom
    const customFile = path.join(TIPITAKA_CUSTOM_DIR, `${safeUid}.json`);
    fs.writeFileSync(customFile, JSON.stringify(payload, null, 2), 'utf-8');

    // Sinkronkan juga ke cache runtime untuk akses instan
    const cacheFile = path.join(TIPITAKA_CACHE_DIR, `${safeUid}.json`);
    fs.writeFileSync(cacheFile, JSON.stringify(payload, null, 2), 'utf-8');

    logActivity(
      req.adminUser?.id || 1,
      req.adminUser?.name || 'Admin',
      'REVISE_TIPITAKA_SECTION',
      'TIPITAKA',
      safeUid,
      `Merevisi naskah & terjemahan bab "${payload.titlePali}" (${safeUid}) sebanyak ${payload.totalSegments} bait`
    );

    res.json({
      success: true,
      message: `Revisi naskah "${payload.titlePali}" berhasil disimpan dan dipublikasikan secara langsung!`,
      data: payload
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal menyimpan revisi Tipiṭaka: ' + err.message });
  }
});

// 3. Buat / Posting Bab / Bagian Naskah Baru ke dalam Modul Tipiṭaka
app.post('/api/admin/tipitaka/section', requireAdminAuth, (req, res) => {
  const { uid, titlePali, titleId, sectionCategory, segments } = req.body;
  const safeUid = String(uid || '').toLowerCase().replace(/[^a-z0-9.-]/g, '');

  if (!safeUid) {
    return res.status(400).json({ error: 'UID naskah unik diperlukan (misal: ap-dhs-custom-1)' });
  }

  const customFile = path.join(TIPITAKA_CUSTOM_DIR, `${safeUid}.json`);
  if (fs.existsSync(customFile)) {
    return res.status(409).json({ error: `Naskah dengan UID "${safeUid}" sudah ada di sistem.` });
  }

  try {
    const rawSegments = Array.isArray(segments) && segments.length > 0 ? segments : [
      { id: `${safeUid}:1`, verseNumber: 1, pali: 'Namo tassa bhagavato arahato sammāsambuddhassa.', indo: 'Terpujilah Sang Bhagavā, Yang Maha Suci, Yang Telah Mencapai Penerangan Sempurna.' }
    ];

    const sanitizedSegments = rawSegments.map((s, idx) => ({
      id: s.id || `${safeUid}:${idx + 1}`,
      verseNumber: idx + 1,
      citation: s.citation || `${safeUid.toUpperCase()} [${s.id || idx + 1}]`,
      pali: (s.pali || '').trim(),
      indo: refineTipitakaIndonesian((s.indo || '').trim())
    }));

    const payload = {
      uid: safeUid,
      titlePali: (titlePali || safeUid).trim(),
      titleId: (titleId || `Kitab ${titlePali || safeUid}`).trim(),
      sectionCategory: sectionCategory || 'Tipiṭaka Pāḷi (Naskah Khusus)',
      totalSegments: sanitizedSegments.length,
      cachedAt: new Date().toISOString(),
      isCustomRevision: true,
      createdAt: new Date().toISOString(),
      createdBy: req.adminUser?.name || 'Administrator DPP WALUBI',
      segments: sanitizedSegments
    };

    fs.writeFileSync(customFile, JSON.stringify(payload, null, 2), 'utf-8');
    const cacheFile = path.join(TIPITAKA_CACHE_DIR, `${safeUid}.json`);
    fs.writeFileSync(cacheFile, JSON.stringify(payload, null, 2), 'utf-8');

    logActivity(
      req.adminUser?.id || 1,
      req.adminUser?.name || 'Admin',
      'POST_TIPITAKA_SECTION',
      'TIPITAKA',
      safeUid,
      `Memposting naskah/bab baru "${payload.titlePali}" (${safeUid}) ke dalam Tipiṭaka`
    );

    res.json({
      success: true,
      message: `Naskah baru "${payload.titlePali}" berhasil diposting ke dalam modul Tipiṭaka!`,
      data: payload
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memposting naskah baru: ' + err.message });
  }
});

// 4. Reset Naskah ke Versi Asli Chaṭṭha Saṅgāyana (Hapus Revisi Kustom)
app.delete('/api/admin/tipitaka/section/:uid', requireAdminAuth, (req, res) => {
  const { uid } = req.params;
  const safeUid = String(uid || '').toLowerCase().replace(/[^a-z0-9.-]/g, '');

  try {
    const customFile = path.join(TIPITAKA_CUSTOM_DIR, `${safeUid}.json`);
    const cacheFile = path.join(TIPITAKA_CACHE_DIR, `${safeUid}.json`);

    let removed = false;
    if (fs.existsSync(customFile)) {
      fs.unlinkSync(customFile);
      removed = true;
    }
    if (fs.existsSync(cacheFile)) {
      fs.unlinkSync(cacheFile);
      removed = true;
    }

    logActivity(
      req.adminUser?.id || 1,
      req.adminUser?.name || 'Admin',
      'RESET_TIPITAKA_SECTION',
      'TIPITAKA',
      safeUid,
      `Mereset naskah "${safeUid}" ke versi kanon standar asli`
    );

    res.json({
      success: true,
      message: removed
        ? `Naskah "${safeUid}" berhasil di-reset ke versi kanon standar tipitaka.app.`
        : `Tidak ditemukan revisi kustom untuk "${safeUid}".`
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mereset naskah: ' + err.message });
  }
});

// 5. Terjemahkan Bait/Segmen Tunggal secara Realtime (On-Demand NMT)
app.post('/api/admin/tipitaka/translate-segment', requireAdminAuth, async (req, res) => {
  const { pali, context } = req.body;
  if (!pali || !String(pali).trim()) {
    return res.status(400).json({ error: 'Teks Pāḷi diperlukan untuk diterjemahkan' });
  }

  try {
    const translation = await translatePaliSegment(String(pali).trim(), context || 'Tipiṭaka');
    res.json({
      success: true,
      pali: String(pali).trim(),
      translation: refineTipitakaIndonesian(translation)
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal menerjemahkan teks: ' + err.message });
  }
});

// -------------------------------------------------------------
// 8. GALERI VIDEO & SINKRONISASI OTOMATIS YOUTUBE @dppwalubi
// -------------------------------------------------------------
const YOUTUBE_WALUBI_CHANNEL_ID = 'UCnoVxXD1xoUY2Reca3UBqSw';
const YOUTUBE_FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_WALUBI_CHANNEL_ID}`;

let lastYouTubeSyncMeta = {
  lastSynced: new Date().toISOString(),
  status: 'initialized',
  updatedCount: 0,
  message: 'Layanan auto-sync YouTube @dppwalubi aktif'
};

function detectVideoCategory(title = '') {
  const lower = title.toLowerCase();
  if (lower.includes('waisak') || lower.includes('borobudur') || lower.includes('mendut') || lower.includes('2570') || lower.includes('2569') || lower.includes('2568')) {
    return 'Waisak Nasional';
  }
  if (lower.includes('bakti sosial') || lower.includes('baksos') || lower.includes('pengobatan') || lower.includes('katarak') || lower.includes('kesehatan') || lower.includes('donor')) {
    return 'Bakti Sosial';
  }
  if (lower.includes('prabowo') || lower.includes('presiden') || lower.includes('menteri') || lower.includes('kebangsaan') || lower.includes('tokoh')) {
    return 'Pesan Tokoh & Kebangsaan';
  }
  if (lower.includes('rakernas') || lower.includes('munas') || lower.includes('dpd') || lower.includes('pengurus') || lower.includes('pelantikan') || lower.includes('pasamuan')) {
    return 'Organisasi & Rakernas';
  }
  if (lower.includes('dharma') || lower.includes('ceramah') || lower.includes('biksu') || lower.includes('bhikkhu') || lower.includes('sutra') || lower.includes('meditasi') || lower.includes('puja')) {
    return 'Dharma & Pembinaan';
  }
  if (lower.includes('live') || lower.includes('siaran langsung')) {
    return 'Siaran Langsung (Live)';
  }
  return 'Dokumentasi';
}

function formatRelativeTime(dateString) {
  if (!dateString) return 'Baru ditambahkan';
  const diffMs = Date.now() - new Date(dateString).getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) return 'Baru saja';
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} hari lalu`;
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 5) return `${diffWeeks} minggu lalu`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths} bulan lalu`;
  const diffYears = Math.floor(diffDays / 365);
  return `${diffYears} tahun lalu`;
}

async function syncYouTubeChannelVideos() {
  try {
    const res = await fetch(YOUTUBE_FEED_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WalubiPortalSync/1.0; +https://walubi.or.id)'
      }
    });

    if (!res.ok) {
      console.warn(`[YouTube Sync] Feed returned HTTP ${res.status}`);
      lastYouTubeSyncMeta = {
        lastSynced: new Date().toISOString(),
        status: 'error',
        error: `HTTP ${res.status}`,
        message: 'Gagal menghubungi server feed YouTube'
      };
      return { success: false, error: `HTTP ${res.status}` };
    }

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
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'");

        const rawDesc = descMatch && descMatch[1] ? descMatch[1].trim() : '';
        const cleanDesc = rawDesc
          ? rawDesc.slice(0, 180).replace(/\s+/g, ' ')
          : `Dokumentasi resmi liputan audio-visual kegiatan DPP WALUBI. ${cleanTitle}`;

        const published = publishedMatch ? publishedMatch[1] : new Date().toISOString();

        fetchedVideos.push({
          id: `yt-${videoIdMatch[1]}`,
          youtubeId: videoIdMatch[1],
          title: cleanTitle,
          subtitle: cleanDesc,
          author: 'DPP WALUBI',
          publishedAt: published,
          timeAgo: formatRelativeTime(published),
          duration: '10:00',
          views: viewsMatch ? parseInt(viewsMatch[1], 10).toLocaleString('id-ID') : '100+',
          likes: likesMatch ? parseInt(likesMatch[1], 10) : 12,
          comments: 3,
          category: detectVideoCategory(cleanTitle),
          type: 'video',
          url: `https://www.youtube.com/watch?v=${videoIdMatch[1]}`,
          isFeatured: false
        });
      }
    }

    if (fetchedVideos.length === 0) {
      lastYouTubeSyncMeta = {
        lastSynced: new Date().toISOString(),
        status: 'ok',
        updatedCount: 0,
        message: 'Tidak ada video dalam feed YouTube'
      };
      return { success: true, updatedCount: 0, message: 'Tidak ada video dalam feed' };
    }

    const currentList = readCollection('videos', []);
    const existingIds = new Set(currentList.map(v => v.youtubeId || v.id));

    const newVideos = fetchedVideos.filter(v => !existingIds.has(v.youtubeId));

    if (newVideos.length > 0) {
      const merged = [...newVideos, ...currentList];
      writeCollection('videos', merged);

      await logActivity(
        1,
        'YouTube-Sync',
        'SYNC_YOUTUBE',
        'VIDEO',
        newVideos[0].id,
        `Sinkronisasi otomatis berhasil: ${newVideos.length} video baru ditambahkan dari saluran resmi @dppwalubi`
      );

      lastYouTubeSyncMeta = {
        lastSynced: new Date().toISOString(),
        status: 'updated',
        updatedCount: newVideos.length,
        totalVideos: merged.length,
        newVideos,
        message: `${newVideos.length} video baru berhasil ditambahkan dari @dppwalubi`
      };

      console.log(`[YouTube Sync] ${newVideos.length} video baru dari @dppwalubi berhasil disimpan! Total: ${merged.length}`);
      return {
        success: true,
        updatedCount: newVideos.length,
        newVideos,
        totalVideos: merged.length,
        lastSynced: lastYouTubeSyncMeta.lastSynced
      };
    }

    lastYouTubeSyncMeta = {
      lastSynced: new Date().toISOString(),
      status: 'up-to-date',
      updatedCount: 0,
      totalVideos: currentList.length,
      message: 'Koleksi video galeri sudah mutakhir dengan saluran @dppwalubi'
    };

    return {
      success: true,
      updatedCount: 0,
      totalVideos: currentList.length,
      message: 'Koleksi video sudah mutakhir sesuai channel @dppwalubi',
      lastSynced: lastYouTubeSyncMeta.lastSynced
    };
  } catch (err) {
    console.error('[YouTube Sync Exception]:', err.message);
    lastYouTubeSyncMeta = {
      lastSynced: new Date().toISOString(),
      status: 'error',
      error: err.message,
      message: 'Gagal menjalankan sinkronisasi YouTube'
    };
    return { success: false, error: err.message };
  }
}

// Endpoint Ambil Koleksi Video & Status Sinkronisasi
app.get('/api/videos', (req, res) => {
  const data = readCollection('videos', []);
  res.json({
    success: true,
    data,
    syncMeta: lastYouTubeSyncMeta
  });
});

// Endpoint Trigger Sinkronisasi Otomatis YouTube On-Demand
app.all('/api/videos/sync', async (req, res) => {
  const result = await syncYouTubeChannelVideos();
  const currentVideos = readCollection('videos', []);
  res.json({
    ...result,
    data: currentVideos,
    syncMeta: lastYouTubeSyncMeta
  });
});

// DELETE: Hapus Video
// POST: Tambah atau Perbarui Video
app.post('/api/videos', requireAdminAuth, (req, res) => {
  const item = req.body;
  if (!item || !item.title) {
    return res.status(400).json({ success: false, message: 'Judul video wajib diisi.' });
  }
  let list = readCollection('videos', []);
  const itemId = item.id || `vid-${Date.now()}`;
  const existingIdx = list.findIndex(v => String(v.id) === String(itemId));
  const newVid = { ...item, id: itemId };

  if (existingIdx !== -1) {
    list[existingIdx] = newVid;
    logActivity(1, req.user?.username || 'Admin', 'UPDATE_VIDEO', 'VIDEO', String(itemId), `Memperbarui video: ${item.title}`);
  } else {
    list.unshift(newVid);
    logActivity(1, req.user?.username || 'Admin', 'CREATE_VIDEO', 'VIDEO', String(itemId), `Menambah video baru: ${item.title}`);
  }
  writeCollection('videos', list);
  res.json({ success: true, data: newVid });
});

app.delete('/api/videos/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  let list = readCollection('videos', []);
  list = list.filter(v => String(v.id) !== String(id));
  writeCollection('videos', list);
  logActivity(1, 'Admin', 'DELETE_VIDEO', 'VIDEO', String(id), `Menghapus video ID: ${id}`);
  res.json({ success: true, message: 'Video berhasil dihapus' });
});

// -------------------------------------------------------------
// 9. FRONTPAGE LIVE CUSTOMIZER
// -------------------------------------------------------------
app.get('/api/frontpage', (req, res) => {
  const data = readCollection('frontpage_settings', {});
  res.json({ success: true, data });
});

app.put('/api/frontpage', requireAdminAuth, (req, res) => {
  const updates = req.body;
  const current = readCollection('frontpage_settings', {});
  const merged = { ...current, ...updates };
  writeCollection('frontpage_settings', merged);
  logActivity(1, 'Admin', 'UPDATE_FRONTPAGE', 'SETTINGS', 'FRONTPAGE', 'Memperbarui tampilan beranda');
  res.json({ success: true, message: 'Pengaturan beranda berhasil disimpan', data: merged });
});

// -------------------------------------------------------------
// 10. ASPIRASI & LAYANAN UMAT
// -------------------------------------------------------------
app.get('/api/aspirasi', (req, res) => {
  const list = readCollection('aspirations', []);
  res.json({ success: true, data: list });
});

app.post('/api/aspirasi', aspirasiLimiter, (req, res) => {
  try {
    const { name, phone, email, target, category, message, hp_website } = req.body;

    // Security check: Drop automated spam bot if honeypot trap is filled
    if (hp_website && hp_website.trim() !== '') {
      return res.status(400).json({ success: false, error: 'Bot spam prevented by server security.' });
    }

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ success: false, error: 'Pesan atau aspirasi wajib diisi.' });
    }
    if (message.length > 2000) {
      return res.status(400).json({ success: false, error: 'Pesan terlalu panjang (maksimal 2.000 karakter).' });
    }

    const newAspiration = {
      id: `asp-${Date.now()}`,
      name: String(name || '').trim().slice(0, 100),
      phone: String(phone || '').trim().slice(0, 30),
      email: String(email || '').trim().slice(0, 100),
      target: String(target || 'DPP WALUBI Pusat').trim().slice(0, 100),
      category: String(category || 'Pelayanan Umat & Keagamaan').trim().slice(0, 100),
      message: String(message).trim().slice(0, 2000),
      status: 'unread',
      createdAt: new Date().toISOString()
    };

    const list = readCollection('aspirations', []);
    list.unshift(newAspiration);
    writeCollection('aspirations', list);

    res.json({ success: true, data: newAspiration });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/aspirasi/:id/status', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const list = readCollection('aspirations', []);
  const item = list.find(a => String(a.id) === String(id));
  if (item) {
    item.status = status;
    writeCollection('aspirations', list);
    return res.json({ success: true, message: 'Status aspirasi diperbarui', data: item });
  }
  res.status(404).json({ success: false, error: 'Aspirasi tidak ditemukan' });
});

// -------------------------------------------------------------
// 11. PASSWORD CHANGE (DPD & MAJELIS - Scrypt Hashed)
// -------------------------------------------------------------
app.post('/api/dpd/change-password', requireAdminAuth, (req, res) => {
  const { dpdId, newPassword } = req.body;
  if (!dpdId || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, error: 'Kata sandi baru minimal 6 karakter.' });
  }
  const accounts = readCollection('dpd_accounts', {});
  const hashedPassword = hashPassword(newPassword);
  accounts[dpdId] = { ...(accounts[dpdId] || {}), passwordHash: hashedPassword, updatedAt: new Date().toISOString() };
  writeCollection('dpd_accounts', accounts);
  res.json({ success: true, message: 'Kata sandi DPD berhasil diperbarui dengan enkripsi scrypt.' });
});

app.post('/api/majelis/change-password', requireAdminAuth, (req, res) => {
  const { majelisId, newPassword } = req.body;
  if (!majelisId || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, error: 'Kata sandi baru minimal 6 karakter.' });
  }
  const accounts = readCollection('majelis_accounts', {});
  const hashedPassword = hashPassword(newPassword);
  accounts[majelisId] = { ...(accounts[majelisId] || {}), passwordHash: hashedPassword, updatedAt: new Date().toISOString() };
  writeCollection('majelis_accounts', accounts);
  res.json({ success: true, message: 'Kata sandi akun Majelis berhasil diperbarui dengan enkripsi scrypt.' });
});

// -------------------------------------------------------------
// 12. BACKUP & RESTORE
// -------------------------------------------------------------
app.get('/api/backup/export', requireAdminAuth, async (req, res) => {
  const snapshot = getAllSnapshot();
  res.json({
    success: true,
    backup: {
      meta: {
        app: 'DPP WALUBI Official Portal',
        source: 'Dual-Engine Server Database (MySQL + FileDb)',
        version: '2.0.0',
        exportedAt: new Date().toISOString()
      },
      data: snapshot
    }
  });
});

app.post('/api/backup/restore', requireAdminAuth, async (req, res) => {
  try {
    const { backup } = req.body;
    if (!backup || (!backup.data && !backup.tables)) {
      return res.status(400).json({ success: false, error: 'Format berkas backup tidak valid.' });
    }
    const d = backup.data || backup.tables;
    if (d.articles) writeCollection('articles', d.articles);
    if (d.dpd) writeCollection('dpd', d.dpd);
    if (d.majelis) writeCollection('majelis', d.majelis);
    if (d.site_modules || d.siteModules) writeCollection('site_modules', d.site_modules || d.siteModules);
    if (d.menu_titles || d.menuTitles) writeCollection('menu_titles', d.menu_titles || d.menuTitles);

    await logActivity(1, 'Admin', 'RESTORE_BACKUP', 'SYSTEM', 'BACKUP', 'Memulihkan data sistem dari berkas cadangan');
    res.json({ success: true, message: 'Pemulihan data ke server berhasil diproses.' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// -------------------------------------------------------------
// 13. OPEN GRAPH & SOCIAL MEDIA SHARING FOR STATIC SECTIONS
// -------------------------------------------------------------

app.get('/buku-acara-waisak', (req, res) => {
  const host = req.get('host') || 'walubi.or.id';
  const protocol = req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  const origin = `${protocol}://${host}`;
  const title = 'Buku Acara & Panduan Tri Suci Waisak Nasional - WALUBI';
  const excerpt = 'Arsip digital dan 3D Flipbook interaktif buku panduan perayaan Tri Suci Waisak Nasional Candi Agung Borobudur.';
  const image = `${origin}/logos/walubi-icon.png`;
  const canonicalUrl = `${origin}/buku-acara-waisak`;
  const appRedirectUrl = `/#/buku-acara-waisak`;

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <meta name="description" content="${excerpt}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="DPP WALUBI">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${excerpt}">
  <meta property="og:image" content="${image}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta name="twitter:card" content="summary_large_image">
  <meta http-equiv="refresh" content="0;url=${appRedirectUrl}">
  <script>window.location.replace("${appRedirectUrl}");</script>
</head>
<body>
  <h2>${title}</h2>
  <p>${excerpt}</p>
</body>
</html>`;
  res.send(html);
});

// -------------------------------------------------------------
// 14. SEO: ROBOTS.TXT & DYNAMIC XML SITEMAP (Google / Bing Indexing)
// -------------------------------------------------------------
app.get('/robots.txt', (req, res) => {
  const host = req.get('host') || 'walubi.or.id';
  const proto = req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  res.type('text/plain');
  res.send(`User-agent: *
Allow: /
Allow: /berita/
Allow: /warta/
Allow: /buku-acara-waisak
Allow: /majalah
Allow: /uploads/
Disallow: /api/
Disallow: /admin
Disallow: /#/admin

Sitemap: ${proto}://${host}/sitemap.xml
`);
});

// Cache In-Memory untuk Sitemap XML (Mencegah Disk I/O DoS)
let cachedSitemapXml = null;
let cachedSitemapTime = 0;

app.get('/sitemap.xml', (req, res) => {
  const now = Date.now();
  if (cachedSitemapXml && (now - cachedSitemapTime < 3600 * 1000)) {
    res.header('Content-Type', 'application/xml; charset=utf-8');
    res.header('Cache-Control', 'public, max-age=3600, s-maxage=3600');
    return res.send(cachedSitemapXml);
  }

  const host = req.get('host') || 'walubi.or.id';
  const proto = req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  const origin = `${proto}://${host}`;

  const articles = readCollection('articles', []);
  const today = new Date().toISOString().split('T')[0];

  const staticUrls = [
    { loc: `${origin}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${origin}/#/media`, priority: '0.9', changefreq: 'daily' },
    { loc: `${origin}/#/waisak`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${origin}/buku-acara-waisak`, priority: '0.85', changefreq: 'weekly' },
    { loc: `${origin}/#/majalah`, priority: '0.85', changefreq: 'weekly' },
    { loc: `${origin}/#/tentang/profil`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${origin}/#/tentang/struktur`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${origin}/#/tentang/ad-art`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${origin}/#/bakti-sosial`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${origin}/#/majelis`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${origin}/#/dpd`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${origin}/#/agenda`, priority: '0.75', changefreq: 'weekly' },
    { loc: `${origin}/#/video`, priority: '0.7', changefreq: 'weekly' }
  ];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;

  for (const s of staticUrls) {
    xml += `  <url>
    <loc>${s.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${s.changefreq}</changefreq>
    <priority>${s.priority}</priority>
  </url>
`;
  }

  // Tambahkan seluruh artikel warta resmi WALUBI (hingga 300 artikel terbaru)
  for (const art of articles.slice(0, 300)) {
    let artDate = today;
    if (art.date) {
      try {
        const parsed = new Date(art.date);
        if (!isNaN(parsed.getTime())) artDate = parsed.toISOString().split('T')[0];
      } catch {}
    }
    xml += `  <url>
    <loc>${origin}/berita/${encodeURIComponent(art.id)}</loc>
    <lastmod>${artDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
`;
  }

  xml += `</urlset>`;

  cachedSitemapXml = xml;
  cachedSitemapTime = now;

  res.header('Content-Type', 'application/xml; charset=utf-8');
  res.header('Cache-Control', 'public, max-age=3600, s-maxage=3600');
  res.send(xml);
});

// -------------------------------------------------------------
// 15. AUTOMATED ROTATING DAILY BACKUP (Data Loss Prevention)
// -------------------------------------------------------------
const backupsDir = path.join(__dirname, 'backups');
if (!fs.existsSync(backupsDir)) {
  fs.mkdirSync(backupsDir, { recursive: true });
}

function runDailyBackupSnapshot() {
  try {
    const today = new Date().toISOString().split('T')[0];
    const backupFile = path.join(backupsDir, `walubi-backup-${today}.json`);

    // Cadangkan hanya jika hari ini belum pernah dicadangkan
    if (!fs.existsSync(backupFile)) {
      const snapshot = getAllSnapshot();
      const backupPayload = {
        metadata: {
          createdAt: new Date().toISOString(),
          version: '1.0.0',
          autoBackup: true,
          system: 'DPP WALUBI Automated Rotating Daily Snapshot'
        },
        data: snapshot
      };
      fs.writeFileSync(backupFile, JSON.stringify(backupPayload, null, 2), 'utf8');
      console.log(`💾 [Auto-Backup] Berhasil mencadangkan snapshot harian: walubi-backup-${today}.json`);
    }

    // Rotasi: Simpan maksimal 30 hari terakhir, hapus yang lebih tua
    const files = fs.readdirSync(backupsDir)
      .filter(f => f.startsWith('walubi-backup-') && f.endsWith('.json'))
      .sort();

    if (files.length > 30) {
      const toDelete = files.slice(0, files.length - 30);
      for (const f of toDelete) {
        fs.unlinkSync(path.join(backupsDir, f));
        console.log(`🧹 [Auto-Backup Rotasi] Menghapus backup lama: ${f}`);
      }
    }
  } catch (err) {
    console.warn('[Auto-Backup Error] Gagal menjalankan backup harian:', err.message);
  }
}

// -------------------------------------------------------------
// 16. STATIC FRONTEND SPA SERVING (Production Standalone Mode)
// -------------------------------------------------------------
const distPath = path.join(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath, { maxAge: '1d' }));

  // SPA Catch-all: Layani index.html untuk semua rute navigasi halaman publik
  app.get('*', (req, res, next) => {
    // Jangan cegat rute API, uploads, robots, sitemap, atau OpenGraph sharing
    if (
      req.path.startsWith('/api/') ||
      req.path.startsWith('/uploads/') ||
      req.path.startsWith('/berita/') ||
      req.path.startsWith('/warta/') ||
      req.path.startsWith('/artikel/') ||
      req.path === '/sitemap.xml' ||
      req.path === '/robots.txt' ||
      req.path === '/buku-acara-waisak'
    ) {
      return next();
    }
    const indexPath = path.join(distPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      next();
    }
  });
}

// -------------------------------------------------------------
// 17. GLOBAL PRODUCTION ERROR HANDLER (Anti-Leak Stack Traces)
// -------------------------------------------------------------
app.use((err, req, res, next) => {
  console.error('[Global Error Catch]', err.stack || err.message);
  if (res.headersSent) {
    return next(err);
  }
  const isProd = process.env.NODE_ENV === 'production';
  res.status(err.status || 500).json({
    success: false,
    error: isProd
      ? 'Terjadi kendala teknis internal pada server. Permintaan Anda tidak dapat diproses.'
      : (err.message || 'Internal Server Error')
  });
});

// Start Server dengan Proteksi Timeout Anti-Slowloris
const server = app.listen(PORT, async () => {
  console.log(`🚀 REST API Server DPP WALUBI berjalan di http://localhost:${PORT}`);
  console.log(`📡 Endpoint Health Check: http://localhost:${PORT}/api/health`);
  console.log(`⚡ Dual-Engine Persistence: Embedded JSON File Database Ready`);
  await testConnection();

  // Jalankan pencadangan harian otomatis saat server boot & setiap 6 jam
  runDailyBackupSnapshot();
  setInterval(runDailyBackupSnapshot, 6 * 3600 * 1000);

  // Sinkronisasi otomatis YouTube @dppwalubi pada saat server boot
  setTimeout(async () => {
    console.log(`🔄 [YouTube Auto-Sync] Memulai pemeriksaan video baru dari @dppwalubi...`);
    await syncYouTubeChannelVideos();
  }, 2500);

  // Interval otomatis berjalan setiap 15 menit
  setInterval(async () => {
    console.log(`⏱️ [YouTube Auto-Sync Cron] Menjalankan pemeriksaan berkala video @dppwalubi...`);
    await syncYouTubeChannelVideos();
  }, 15 * 60 * 1000);
});

// Konfigurasi Batas Waktu Socket HTTP (Memutus Koneksi Menggantung / Serangan Slowloris)
server.requestTimeout = 30000;    // Maksimal 30 detik untuk seluruh transmisi request
server.headersTimeout = 31000;    // Maksimal 31 detik untuk menerima header
server.keepAliveTimeout = 65000;  // 65 detik sinkron dengan keepalive Nginx upstream
