import express from 'express';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { fileURLToPath } from 'url';
import { readCollection, writeCollection, getAllSnapshot } from '../fileDb.js';
import { validateUploadFile, requireAdminAuth, requireSuperAdmin, requireStrictSuperAdmin } from '../securityMiddleware.js';
import { storageAdapter } from '../storageAdapter.js';
import { scanOrphanedUploads, cleanupOrphanedUploads } from '../mediaCleanupHelper.js';
import { createFullBackup } from '../../scripts/backup_walubi.js';
import {
  getGoogleDriveConfig,
  saveGoogleDriveConfig,
  getGoogleDriveLogs,
  executeGoogleDriveBackup,
  getGoogleAppsScriptTemplate
} from '../gdriveBackupService.js';
import {
  getMaskedSocialShareConfig,
  saveSocialShareConfig,
  broadcastArticleToSocialMedia,
  testPlatformConnectivity
} from '../socialShareService.js';
import { getCuratorWaConfig, saveCuratorWaConfig } from '../curatorWaHelper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_SERVER_DIR = path.resolve(__dirname, '..');

const YOUTUBE_WALUBI_CHANNEL_ID = 'UCnoVxXD1xoUY2Reca3UBqSw';
const YOUTUBE_FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_WALUBI_CHANNEL_ID}`;

let lastYouTubeSyncMeta = {
  lastSynced: new Date().toISOString(),
  status: 'initialized',
  updatedCount: 0,
  message: 'Layanan auto-sync YouTube @dppwalubi aktif'
};

export function getLastYouTubeSyncMeta() {
  return lastYouTubeSyncMeta;
}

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

export async function syncYouTubeChannelVideos(logActivity) {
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

      if (typeof logActivity === 'function') {
        await logActivity(
          1,
          'YouTube-Sync',
          'SYNC_YOUTUBE',
          'VIDEO',
          newVideos[0].id,
          `Sinkronisasi otomatis berhasil: ${newVideos.length} video baru ditambahkan dari saluran resmi @dppwalubi`
        );
      }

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

export function runDailyBackupSnapshot(backupsDir) {
  try {
    if (!fs.existsSync(backupsDir)) {
      fs.mkdirSync(backupsDir, { recursive: true });
    }
    const today = new Date().toISOString().split('T')[0];
    const backupFile = path.join(backupsDir, `walubi-backup-${today}.json`);

    if (!fs.existsSync(backupFile)) {
      const snapshot = getAllSnapshot({ includePrivate: true });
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

      try {
        const gdriveCfg = getGoogleDriveConfig();
        if (gdriveCfg.enabled) {
          executeGoogleDriveBackup({ type: 'automatic', user: 'Scheduler Harian' })
            .then(res => console.log(`☁️ [Auto-Backup GDrive] Berhasil dicadangkan ke ${res.targetEmail} (${res.sizeMB})`))
            .catch(gErr => console.warn(`☁️ [Auto-Backup GDrive Warn] Gagal sinkronisasi otomatis:`, gErr.message));
        }
      } catch (gdErr) {
        console.warn('[Auto-Backup GDrive Error]', gdErr.message);
      }
    }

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

function sortWaisakBooksList(list) {
  if (!Array.isArray(list)) return [];
  const parseYear = (b) => {
    if (!b) return 0;
    const yStr = String(b.year || '').trim();
    const text = `${yStr} ${b.edition || ''} ${b.title || ''}`;
    const beMatch = text.match(/\b(25\d{2})\b/);
    if (beMatch) {
      const beVal = parseInt(beMatch[1], 10);
      if (beVal >= 2500 && beVal <= 2650) {
        return beVal - 544;
      }
    }
    const m = yStr.match(/\b(19\d{2}|20\d{2})\b/);
    if (m) return parseInt(m[1], 10);
    const fallbackM = `${b.title || ''} ${b.month || ''}`.match(/\b(19\d{2}|20\d{2})\b/);
    if (fallbackM) return parseInt(fallbackM[1], 10);
    return 0;
  };
  return [...list].sort((a, b) => {
    const yA = parseYear(a);
    const yB = parseYear(b);
    if (yA !== yB) return yB - yA;
    const beA = String(a.edition || a.title || '').match(/\b(25\d{2})\b/);
    const beB = String(b.edition || b.title || '').match(/\b(25\d{2})\b/);
    if (beA && beB && beA[1] !== beB[1]) {
      return parseInt(beB[1], 10) - parseInt(beA[1], 10);
    }
    return (a.title || '').localeCompare(b.title || '');
  });
}

/**
 * Membuat router media, upload, majalah, buku acara Waisak, video YouTube, PDF proxy, backup, social-share, & kurator WA.
 */
export function createMediaBackupRoutes(ctx) {
  const router = express.Router();
  const {
    logActivity,
    limiters,
    serverDir = DEFAULT_SERVER_DIR,
    backupsDir = path.join(serverDir, 'backups')
  } = ctx;

  // -------------------------------------------------------------
  // FILE UPLOAD
  // -------------------------------------------------------------
  router.post('/api/upload', limiters.uploadLimiter, requireAdminAuth, express.json({ limit: '50mb' }), async (req, res) => {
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

      const validation = validateUploadFile(buffer, fileName);
      if (!validation.valid) {
        return res.status(400).json({ success: false, message: validation.error });
      }

      const saved = await storageAdapter.saveFile(buffer, fileName, category, validation.mime || mimeType);

      const formattedOriginal = (saved.originalSize || buffer.length) > 1024 * 1024
        ? `${((saved.originalSize || buffer.length) / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round((saved.originalSize || buffer.length) / 1024)} KB`;

      const formattedSize = (saved.compressedSize || buffer.length) > 1024 * 1024
        ? `${((saved.compressedSize || buffer.length) / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round((saved.compressedSize || buffer.length) / 1024)} KB`;

      await logActivity(
        req.user?.id || 1,
        req.user?.username || 'Admin',
        'UPLOAD_FILE',
        'FILE',
        saved.fileName,
        `Upload berkas ${category}: ${fileName} (${formattedSize}, WebP: ${saved.isOptimized ? 'Ya, hemat ' + saved.savingsPercent + '%' : 'Tidak'}, driver: ${saved.driver})`
      );

      return res.json({
        success: true,
        url: saved.url,
        fileName: saved.fileName,
        originalName: fileName,
        fileSize: formattedSize,
        originalSize: formattedOriginal,
        savingsPercent: saved.savingsPercent || 0,
        isOptimized: Boolean(saved.isOptimized),
        driver: saved.driver,
        message: saved.isOptimized
          ? `Berkas berhasil dioptimasi ke WebP (hemat ${saved.savingsPercent}%) dan disimpan.`
          : 'Berkas berhasil diverifikasi dan disimpan.'
      });
    } catch (err) {
      console.error('[Upload API Error]', err);
      return res.status(500).json({ success: false, message: 'Gagal memproses berkas: ' + err.message });
    }
  });

  // -------------------------------------------------------------
  // ADMIN BACKUP, GDRIVE, CURATOR WA & MEDIA CLEANUP
  // -------------------------------------------------------------
  router.get('/api/admin/backups', requireStrictSuperAdmin, (req, res) => {
    try {
      if (!fs.existsSync(backupsDir)) {
        return res.json({ success: true, backups: [] });
      }
      const files = fs.readdirSync(backupsDir)
        .filter(f => f.endsWith('.tar.gz') || f.endsWith('.json'))
        .map(file => {
          const filePath = path.join(backupsDir, file);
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

  router.post('/api/admin/backup/create', requireStrictSuperAdmin, async (req, res) => {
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

  router.get('/api/admin/backup/download/:fileName', requireStrictSuperAdmin, (req, res) => {
    const safeName = path.basename(req.params.fileName || '');
    const backupPath = path.join(backupsDir, safeName);
    if (!fs.existsSync(backupPath)) {
      return res.status(404).json({ success: false, error: 'Berkas cadangan tidak ditemukan' });
    }
    res.download(backupPath, safeName);
  });

  router.get('/api/admin/backup/gdrive-status', requireStrictSuperAdmin, (req, res) => {
    try {
      const config = getGoogleDriveConfig();
      const logs = getGoogleDriveLogs();
      const scriptTemplate = getGoogleAppsScriptTemplate();
      res.json({
        success: true,
        config,
        logs,
        scriptTemplate
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/api/admin/backup/gdrive-config', requireStrictSuperAdmin, async (req, res) => {
    try {
      const updated = saveGoogleDriveConfig(req.body || {});
      await logActivity(
        req.user?.id || 1,
        req.user?.username || 'Admin',
        'UPDATE_GDRIVE_BACKUP_CONFIG',
        'SETTINGS',
        'GDRIVE',
        `Memperbarui konfigurasi backup Google Drive (Target: ${updated.targetEmail}, Status: ${updated.enabled ? 'Aktif' : 'Nonaktif'})`
      );
      res.json({
        success: true,
        message: `Pengaturan pencadangan otomatis ke Google Drive ${updated.targetEmail} berhasil disimpan!`,
        config: updated
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/api/admin/backup/gdrive-sync', requireStrictSuperAdmin, async (req, res) => {
    try {
      const result = await executeGoogleDriveBackup({
        type: 'manual',
        user: req.user?.username || 'Admin'
      });
      await logActivity(
        req.user?.id || 1,
        req.user?.username || 'Admin',
        'GDRIVE_BACKUP_SYNC',
        'BACKUP',
        result.fileName,
        `Sinkronisasi cadangan ke Google Drive ${result.targetEmail} (${result.sizeMB})`
      );
      res.json({
        success: true,
        message: `Cadangan sistem (${result.sizeMB}) berhasil disinkronkan ke Google Drive ${result.targetEmail}!`,
        ...result
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.get('/api/admin/curator-wa-config', requireSuperAdmin, (req, res) => {
    try {
      const config = getCuratorWaConfig();
      res.json({ success: true, config });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/api/admin/curator-wa-config', requireSuperAdmin, async (req, res) => {
    try {
      const updated = saveCuratorWaConfig(req.body || {});
      await logActivity(
        req.user?.id || 1,
        req.user?.username || 'Admin',
        'UPDATE_CURATOR_WA_CONFIG',
        'SETTINGS',
        'NOTIFICATIONS',
        `Memperbarui nomor WhatsApp kurator berita (${updated.recipients.length} kurator)`
      );
      res.json({ success: true, message: 'Pengaturan nomor WhatsApp kurator berhasil disimpan!', config: updated });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/api/admin/curator-wa-notify', requireAdminAuth, async (req, res) => {
    try {
      const { articleId } = req.body;
      await logActivity(
        req.user?.id || 1,
        req.user?.username || 'Admin',
        'NOTIFY_CURATOR_WA',
        'ARTICLE',
        articleId || 'DRAFT',
        'Meneruskan pratayang berita ke WhatsApp kurator'
      );
      res.json({ success: true, message: 'Notifikasi pratayang WhatsApp kurator siap diteruskan.' });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.get('/api/admin/media/scan-orphaned', requireSuperAdmin, (req, res) => {
    try {
      const report = scanOrphanedUploads();
      res.json({ success: true, ...report });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/api/admin/media/cleanup-orphaned', requireSuperAdmin, async (req, res) => {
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
  // AUTO-POST & INTEGRASI MEDIA SOSIAL RESMI WALUBI
  // -------------------------------------------------------------
  router.get('/api/social-share/config', requireAdminAuth, (req, res) => {
    try {
      const config = getMaskedSocialShareConfig();
      res.json({ success: true, data: config });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/api/social-share/config', requireAdminAuth, (req, res) => {
    try {
      const result = saveSocialShareConfig(req.body);
      logActivity(1, req.user?.username || 'Admin', 'UPDATE_CONFIG', 'SETTINGS', 'SOCIAL_SHARE', 'Memperbarui konfigurasi integrasi media sosial');
      res.json({ success: true, message: 'Konfigurasi integrasi media sosial berhasil disimpan', data: result.config });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/api/social-share/test', requireAdminAuth, async (req, res) => {
    try {
      const { platform = 'webhook', customConfig = {} } = req.body;
      const result = await testPlatformConnectivity(platform, customConfig);
      res.json({ success: true, platform, result });
    } catch (err) {
      res.status(400).json({ success: false, platform: req.body?.platform, error: err.message });
    }
  });

  router.post('/api/social-share/broadcast/:articleId', requireAdminAuth, async (req, res) => {
    try {
      const { articleId } = req.params;
      const articles = readCollection('articles', []);
      const article = articles.find(a => String(a.id) === String(articleId));
      if (!article) {
        return res.status(404).json({ success: false, error: 'Artikel tidak ditemukan' });
      }

      const broadcastResult = await broadcastArticleToSocialMedia(article, { triggeredBy: 'manual' });
      logActivity(1, req.user?.username || 'Admin', 'BROADCAST_SOCIAL', 'ARTICLE', String(articleId), `Menyiarkan berita ke media sosial: ${article.title}`);
      res.json({ success: true, message: 'Proses penyiaran ke media sosial selesai', data: broadcastResult });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // -------------------------------------------------------------
  // MAGAZINES
  // -------------------------------------------------------------
  router.get('/api/magazines', (req, res) => {
    const data = readCollection('magazines', []);
    res.json({ success: true, data });
  });

  router.post('/api/magazines', requireAdminAuth, (req, res) => {
    const item = req.body;
    if (!item || !item.title) {
      return res.status(400).json({ success: false, message: 'Judul publikasi majalah wajib diisi.' });
    }
    const list = readCollection('magazines', []);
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

  router.delete('/api/magazines/:id', requireAdminAuth, (req, res) => {
    const { id } = req.params;
    let list = readCollection('magazines', []);
    list = list.filter(m => String(m.id) !== String(id));
    writeCollection('magazines', list);
    logActivity(1, 'Admin', 'DELETE_MAGAZINE', 'MAGAZINE', String(id), `Menghapus majalah ID: ${id}`);
    res.json({ success: true, message: 'Majalah berhasil dihapus' });
  });

  // -------------------------------------------------------------
  // BUKU ACARA WAISAK NASIONAL WALUBI
  // -------------------------------------------------------------
  router.get('/api/waisak-books', (req, res) => {
    const data = readCollection('waisak_books', []);
    const sorted = sortWaisakBooksList(data);
    res.json({ success: true, data: sorted });
  });

  router.post('/api/waisak-books', requireAdminAuth, (req, res) => {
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
    list = sortWaisakBooksList(list);
    writeCollection('waisak_books', list);
    res.json({ success: true, data: newBook });
  });

  router.delete('/api/waisak-books/:id', requireAdminAuth, (req, res) => {
    const { id } = req.params;
    let list = readCollection('waisak_books', []);
    list = list.filter(b => String(b.id) !== String(id));
    writeCollection('waisak_books', list);
    logActivity(1, 'Admin', 'DELETE_WAISAK_BOOK', 'WAISAK_BOOK', String(id), `Menghapus buku acara Waisak ID: ${id}`);
    res.json({ success: true, message: 'Buku acara Waisak berhasil dihapus' });
  });

  // -------------------------------------------------------------
  // PDF PROXY FOR FLIPBOOK
  // -------------------------------------------------------------
  router.get('/api/pdf-proxy', limiters.pdfProxyLimiter, async (req, res) => {
    const { url, id } = req.query;
    let targetUrl = url;
    if (!targetUrl && id) {
      targetUrl = `https://drive.google.com/uc?export=download&id=${id}`;
    }
    if (!targetUrl) {
      return res.status(400).json({ error: 'Parameter url atau id berkas diperlukan' });
    }

    const matchFileD = targetUrl.match(/\/(?:file|document|presentation|spreadsheets)\/d\/([a-zA-Z0-9_-]+)/);
    const matchIdParam = targetUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    const fileId = id || matchFileD?.[1] || matchIdParam?.[1];

    if (fileId && (targetUrl.includes('drive.google.com') || targetUrl.includes('docs.google.com') || !url)) {
      targetUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
    }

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
      const timeout = setTimeout(() => controller.abort(), 120000);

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
      res.status(502).json({ error: `Server upstream PDF tidak dapat dijangkau: ${err.message}` });
    }
  });

  // -------------------------------------------------------------
  // GALERI VIDEO & SINKRONISASI YOUTUBE
  // -------------------------------------------------------------
  router.get('/api/videos', (req, res) => {
    const data = readCollection('videos', []);
    res.json({
      success: true,
      data,
      syncMeta: lastYouTubeSyncMeta
    });
  });

  router.post('/api/videos/sync', requireAdminAuth, async (req, res) => {
    const result = await syncYouTubeChannelVideos(logActivity);
    const currentVideos = readCollection('videos', []);
    res.json({
      ...result,
      data: currentVideos,
      syncMeta: lastYouTubeSyncMeta
    });
  });

  router.post('/api/videos', requireAdminAuth, (req, res) => {
    const item = req.body;
    if (!item || !item.title) {
      return res.status(400).json({ success: false, message: 'Judul video wajib diisi.' });
    }
    const list = readCollection('videos', []);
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

  router.delete('/api/videos/:id', requireAdminAuth, (req, res) => {
    const { id } = req.params;
    let list = readCollection('videos', []);
    list = list.filter(v => String(v.id) !== String(id));
    writeCollection('videos', list);
    logActivity(1, 'Admin', 'DELETE_VIDEO', 'VIDEO', String(id), `Menghapus video ID: ${id}`);
    res.json({ success: true, message: 'Video berhasil dihapus' });
  });

  // -------------------------------------------------------------
  // BACKUP & RESTORE
  // -------------------------------------------------------------
  router.get('/api/backup/export', requireStrictSuperAdmin, async (req, res) => {
    const snapshot = getAllSnapshot({ includePrivate: true });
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

  router.post('/api/backup/restore', requireStrictSuperAdmin, async (req, res) => {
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

  return router;
}
