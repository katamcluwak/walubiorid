import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool, { testConnection } from './db.js';
import { initFileDb, readCollection, writeCollection } from './fileDb.js';
import { createRateLimiter } from './securityMiddleware.js';
import { securityHeadersMiddleware, asyncGzipMiddleware } from './httpMiddleware.js';
import {
  verifyDatabaseConnection,
  initMysqlSchema,
  hydrateCollectionsFromMysql
} from './dbRepository.js';
import { createAuthRoutes } from './routes/authRoutes.js';
import { createArticlesRoutes } from './routes/articlesRoutes.js';
import { createOrganizationRoutes } from './routes/organizationRoutes.js';
import { createNewsScheduler, createWartaDuniaRoutes } from './routes/wartaDuniaRoutes.js';
import { createTipitakaRoutes } from './routes/tipitakaRoutes.js';
import {
  createMediaBackupRoutes,
  syncYouTubeChannelVideos,
  runDailyBackupSnapshot
} from './routes/mediaBackupRoutes.js';
import { createSystemRoutes } from './routes/systemRoutes.js';
import { runArticleAutoArchive } from './articleArchiveService.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function getClientIp(req) {
  return req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || '127.0.0.1';
}

/**
 * Mencatat aktivitas pengguna secara dual-engine (MySQL + FileDB) dengan IP & User-Agent.
 */
async function logActivity(userId, username, action, entityType, entityId, details, req = null) {
  const ip = req ? getClientIp(req) : '127.0.0.1';
  const userAgent = req ? (req.headers['user-agent'] || 'Unknown') : 'System';

  const newLog = {
    id: Date.now(),
    user_id: userId || null,
    username: username || 'System',
    action,
    entity_type: entityType,
    entity_id: entityId,
    details,
    ip,
    user_agent: userAgent,
    created_at: new Date().toISOString()
  };

  try {
    const isDbOk = await testConnection();
    if (isDbOk) {
      await pool.query(
        `INSERT INTO activity_logs (user_id, username, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)`,
        [userId || null, username || 'System', action, entityType, entityId, `${details} [IP: ${ip}]`]
      );
    }
  } catch {
    // MySQL error, silent fallback
  }

  try {
    const logs = readCollection('activity_logs', []);
    logs.unshift(newLog);
    if (logs.length > 500) logs.pop();
    writeCollection('activity_logs', logs);
  } catch (e) {
    console.error('Failed to write activity log to fileDb:', e.message);
  }
}

/**
 * Merakit aplikasi Express beserta seluruh middleware dan router domain.
 */
export async function createApp({ enableSchedulers = false, emailSender = null } = {}) {
  const app = express();

  // Trust Proxy: Membaca IP asli klien secara aman dari reverse-proxy Nginx / Cloudflare
  app.set('trust proxy', 1);

  // Rate Limiters (DDoS & Brute-Force Defense)
  const loginLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 10, message: 'Terlalu banyak percobaan masuk. Mohon tunggu 1 menit.' });
  const uploadLimiter = createRateLimiter({ windowMs: 5 * 60 * 1000, max: 60, message: 'Batas frekuensi upload tercapai. Mohon tunggu beberapa saat.' });
  const aspirasiLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 5, message: 'Batas pengiriman pesan tercapai. Mohon tunggu 15 menit.' });
  const pdfProxyLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 300, message: 'Batas pembacaan dokumen tercapai. Silakan coba 1 menit lagi.' });
  const tipitakaAiLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 20, message: 'Batas permintaan terjemahan otomatis tercapai. Mohon tunggu 1 menit.' });
  const resetRequestLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10, message: 'Terlalu banyak permintaan reset kata sandi. Silakan tunggu 15 menit.' });
  const globalApiLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 360, message: 'Terlalu banyak permintaan API. Mohon perlambat lalu lintas Anda.' });

  // Initialize embedded JSON file database & MySQL relational sync on boot
  await initFileDb();
  await verifyDatabaseConnection();
  await initMysqlSchema();
  await hydrateCollectionsFromMysql();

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
      return callback(new Error('Origin tidak diizinkan oleh kebijakan CORS'), false);
    },
    credentials: true
  }));

  // HTTP Security Headers & Async Gzip Compression
  app.use(securityHeadersMiddleware(process.env.NODE_ENV === 'production'));
  app.use(asyncGzipMiddleware());

  // Global JSON parser dengan batas aman 2MB untuk mencegah serangan DoS Memory Exhaustion
  // Kecualikan /api/upload karena rute tersebut memakai parser 50MB khusus untuk unggahan berkas
  const json2mb = express.json({ limit: '2mb' });
  app.use((req, res, next) => (req.path === '/api/upload' ? next() : json2mb(req, res, next)));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Proteksi Rate Limiting Global pada rute API (pdf-proxy memiliki limiternya sendiri & /api/health dikecualikan)
  app.use('/api', (req, res, next) => {
    if (req.path === '/health' || req.path === '/pdf-proxy') {
      return next();
    }
    return globalApiLimiter(req, res, next);
  });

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

  const backupsDir = path.join(__dirname, 'backups');
  if (!fs.existsSync(backupsDir)) {
    fs.mkdirSync(backupsDir, { recursive: true });
  }

  const newsScheduler = createNewsScheduler({ logActivity });

  const ctx = {
    logActivity,
    getClientIp,
    uploadsDir,
    backupsDir,
    serverDir: __dirname,
    rootDir: ROOT_DIR,
    limiters: {
      loginLimiter,
      uploadLimiter,
      aspirasiLimiter,
      pdfProxyLimiter,
      tipitakaAiLimiter,
      resetRequestLimiter
    },
    emailSender,
    ...newsScheduler
  };

  app.use(createAuthRoutes(ctx));
  app.use(createArticlesRoutes(ctx));
  app.use(createOrganizationRoutes(ctx));
  app.use(createWartaDuniaRoutes(ctx));
  app.use(createTipitakaRoutes(ctx));
  app.use(createMediaBackupRoutes(ctx));
  app.use(createSystemRoutes(ctx));

  // Global Production Error Handler (Anti-Leak Stack Traces)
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

  if (enableSchedulers) {
    newsScheduler.scheduleBootSync();
    runDailyBackupSnapshot(backupsDir);
    setInterval(() => runDailyBackupSnapshot(backupsDir), 6 * 3600 * 1000).unref();

    // Pengarsipan otomatis artikel berita berusia > 2 tahun saat startup & berkala setiap 24 jam
    runArticleAutoArchive({ years: 2, actor: 'AutoArchiveScheduler', logActivity }).catch((err) => {
      console.warn('[AutoArchive] Startup archive check warning:', err?.message || err);
    });
    setInterval(() => {
      runArticleAutoArchive({ years: 2, actor: 'AutoArchiveScheduler', logActivity }).catch((err) => {
        console.warn('[AutoArchive] Scheduled archive check warning:', err?.message || err);
      });
    }, 24 * 3600 * 1000).unref();

    setTimeout(async () => {
      console.log('🔄 [YouTube Auto-Sync] Memulai pemeriksaan video baru dari @dppwalubi...');
      await syncYouTubeChannelVideos(logActivity);
    }, 2500).unref();

    setInterval(async () => {
      console.log('⏱️ [YouTube Auto-Sync Cron] Menjalankan pemeriksaan berkala video @dppwalubi...');
      await syncYouTubeChannelVideos(logActivity);
    }, 15 * 60 * 1000).unref();
  }

  return app;
}

/**
 * Menyalakan server HTTP dengan proteksi batas waktu socket anti-Slowloris.
 */
export async function startServer(port = process.env.PORT || 5000) {
  const app = await createApp({ enableSchedulers: true });
  const server = app.listen(port, async () => {
    console.log(`🚀 REST API Server DPP WALUBI berjalan di http://localhost:${port}`);
    console.log(`📡 Endpoint Health Check: http://localhost:${port}/api/health`);
    console.log('⚡ Dual-Engine Persistence: Embedded JSON File Database Ready');
    await testConnection();
  });

  server.requestTimeout = 30000;
  server.headersTimeout = 31000;
  server.keepAliveTimeout = 65000;

  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  startServer();
}
