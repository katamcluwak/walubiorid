import express from 'express';
import pool, { testConnection } from '../db.js';
import { readCollection, writeCollection } from '../fileDb.js';
import {
  fetchAndTranslateBuddhistNews,
  BUDDHIST_RSS_SOURCES,
  RSS_SOURCES_INFO,
  inspectRssFeed,
  translateAndAnalyzeWithGemini
} from '../buddhistNewsFetcher.js';
import { requireAdminAuth, requireSuperAdmin } from '../securityMiddleware.js';
import { isBoilerplateText, extractSmartQuote } from './articlesRoutes.js';

export function getBuiltinSourceId(name) {
  return 'builtin-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function matchesBuiltinSource(source, targetId) {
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

function buildWbnPortalArticle(article, approvedBy, rawItem = article) {
  const portalArticleId = `wbn-${article.id}`;
  const srcName = rawItem.source || article.source || 'Artikel Buddhis Internasional';
  const shortSrc = srcName ? srcName.split('&')[0]?.trim() : 'Media Internasional';
  const rawContent = article.content || article.summary || '';
  const rawExcerpt = article.excerpt || article.summary || rawContent.slice(0, 160) || '';

  return {
    id: portalArticleId,
    slug: (article.title || 'artikel-buddhis').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80),
    title: article.title,
    category: 'Artikel Buddhis',
    categories: ['Artikel Buddhis', 'Berita Buddhis Dunia', 'Warta Dunia', 'Internasional'],
    isWorldNews: true,
    country: rawItem.country || article.country || '',
    flag: rawItem.flag || article.flag || '🌐',
    source: srcName,
    shortSource: shortSrc,
    dpd: null,
    majelis: null,
    author: article.source ? `${article.source} • Artikel Buddhis Internasional` : 'Artikel Buddhis',
    excerpt: isBoilerplateText(article.excerpt) ? '' : rawExcerpt,
    content: isBoilerplateText(article.content)
      ? article.content.replace(/<p[^>]*>.*?dalam pemberitaan resmi yang dilansir oleh media buddhis.*?<\/p>/gis, '')
      : rawContent,
    image: article.image || '/images/default-dharma-cover.png',
    images: article.image ? [article.image] : [],
    hashtags: article.tags && article.tags.length ? article.tags : ['#ArtikelBuddhis', '#Buddhism', '#Dharma', '#WALUBI'],
    quote: extractSmartQuote(article.content, article.summary || article.excerpt, article.quote, article.title),
    readTime: '3 min read',
    date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
    isoDate: new Date().toISOString(),
    views: 0,
    status: 'published',
    submittedBy: approvedBy,
    sourceUrl: rawItem.url || rawItem.link || article.url || article.link || ''
  };
}

/**
 * Membuat pengelola scheduler Warta Dunia tanpa efek samping saat modul diimpor.
 */
export function createNewsScheduler({ logActivity }) {
  let isSyncInProgress = false;
  let schedulerTimer = null;
  let bootTimer = null;

  const schedulerState = {
    lastSync: null,
    nextSync: null,
    intervalHours: 6,
    autoEnabled: true,
    maxArticles: 30,
    maxPerSync: 12,
    isRunning: false
  };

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
      const existingPublished = readCollection('world_buddhist_news', []);
      const existingPending = readCollection('world_buddhist_news_pending', []);
      const existingAll = [...existingPublished, ...existingPending];

      const maxPerSync = settings.maxPerSync || schedulerState.maxPerSync;
      const newArticles = await fetchAndTranslateBuddhistNews(null, existingAll);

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
        logActivity(
          1,
          triggeredBy,
          'FETCH_WORLD_BUDDHIST_NEWS',
          'NEWS',
          'GLOBAL',
          `${addedCount} berita baru masuk antrian persetujuan admin`
        );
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

  function stopScheduler() {
    if (schedulerTimer) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
    if (bootTimer) {
      clearTimeout(bootTimer);
      bootTimer = null;
    }
    schedulerState.nextSync = null;
  }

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
    if (typeof schedulerTimer.unref === 'function') schedulerTimer.unref();

    console.log(`[AutoSync] ⏰ Dijadwalkan setiap ${hours} jam. Sync berikutnya: ${schedulerState.nextSync}`);
  }

  function scheduleBootSync() {
    bootTimer = setTimeout(() => {
      const settings = readCollection('warta_dunia_settings', {});
      if (settings.autoEnabled !== false) {
        startScheduler();
        const existing = readCollection('world_buddhist_news', []);
        if (existing.length === 0) {
          console.log('[AutoSync] 📰 Pertama kali — menjalankan sync awal...');
          runNewsSync('Startup');
        }
      }
    }, 30000);
    if (typeof bootTimer.unref === 'function') bootTimer.unref();
  }

  return {
    schedulerState,
    getIsSyncInProgress: () => isSyncInProgress,
    runNewsSync,
    startScheduler,
    stopScheduler,
    scheduleBootSync
  };
}

/**
 * Membuat router Warta Dunia & manajemen sumber RSS Buddhis.
 */
export function createWartaDuniaRoutes(ctx) {
  const router = express.Router();
  const {
    logActivity,
    schedulerState,
    getIsSyncInProgress,
    runNewsSync,
    startScheduler,
    stopScheduler
  } = ctx;

  // -------------------------------------------------------------
  // WORLD BUDDHIST NEWS (AI CURATED DIGEST)
  // -------------------------------------------------------------
  router.get('/api/world-buddhist-news', (req, res) => {
    const news = readCollection('world_buddhist_news', []);
    res.json({ success: true, data: news });
  });

  router.put('/api/world-buddhist-news', requireAdminAuth, (req, res) => {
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

  // ── POST /api/world-buddhist-news/sync — Trigger Manual ────────────────────
  router.post('/api/world-buddhist-news/sync', requireAdminAuth, async (req, res) => {
    if (getIsSyncInProgress()) {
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
  router.get('/api/world-buddhist-news/sources', (req, res) => {
    res.json({ success: true, data: RSS_SOURCES_INFO });
  });

  // ── GET /api/world-buddhist-news/scheduler-status ───────────────────────────
  router.get('/api/world-buddhist-news/scheduler-status', (req, res) => {
    const settings = readCollection('warta_dunia_settings', {});
    const pending = readCollection('world_buddhist_news_pending', []);
    const published = readCollection('world_buddhist_news', []);
    res.json({
      success: true,
      data: {
        lastSync: schedulerState.lastSync,
        nextSync: schedulerState.nextSync,
        isRunning: schedulerState.isRunning,
        isSyncInProgress: getIsSyncInProgress(),
        intervalHours: settings.intervalHours || schedulerState.intervalHours,
        autoEnabled: settings.autoEnabled !== false,
        maxArticles: settings.maxArticles || schedulerState.maxArticles,
        maxPerSync: settings.maxPerSync || schedulerState.maxPerSync,
        pendingCount: pending.length,
        publishedCount: published.length,
        sources: RSS_SOURCES_INFO
      }
    });
  });

  // ── GET/PUT /api/world-buddhist-news/settings ────────────────────────────────
  router.get('/api/world-buddhist-news/settings', (req, res) => {
    const s = readCollection('warta_dunia_settings', {
      intervalHours: 6, autoEnabled: true, maxArticles: 30, maxPerSync: 12
    });
    res.json({ success: true, data: s });
  });

  router.put('/api/world-buddhist-news/settings', requireAdminAuth, (req, res) => {
    const body = req.body || {};
    const current = readCollection('warta_dunia_settings', {
      intervalHours: 6, autoEnabled: true, maxArticles: 30, maxPerSync: 12
    });
    const updated = {
      ...current,
      intervalHours: Number(body.intervalHours) || current.intervalHours,
      autoEnabled: body.autoEnabled !== undefined ? Boolean(body.autoEnabled) : current.autoEnabled,
      maxArticles: Number(body.maxArticles) || current.maxArticles,
      maxPerSync: Number(body.maxPerSync) || current.maxPerSync
    };
    writeCollection('warta_dunia_settings', updated);
    if (updated.autoEnabled) startScheduler();
    else stopScheduler();

    logActivity(
      1,
      'Admin',
      'UPDATE_WARTA_DUNIA_SETTINGS',
      'SETTINGS',
      'GLOBAL',
      `Pengaturan Warta Dunia AI diperbarui: interval=${updated.intervalHours}j, auto=${updated.autoEnabled}`
    );
    res.json({ success: true, message: 'Pengaturan berhasil disimpan.', data: updated });
  });

  // ── GET /api/world-buddhist-news/pending ────────────────────────────────────
  router.get('/api/world-buddhist-news/pending', requireAdminAuth, (req, res) => {
    const pending = readCollection('world_buddhist_news_pending', []);
    res.json({ success: true, data: pending, count: pending.length });
  });

  // ── POST /api/world-buddhist-news/approve/:id ───────────────────────────────
  router.post('/api/world-buddhist-news/approve/:id', requireAdminAuth, (req, res) => {
    const { id } = req.params;
    const approvedBy = req.body?.approvedBy || 'Admin';
    const pending = readCollection('world_buddhist_news_pending', []);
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

    let portalArticle = null;
    try {
      const mainArticles = readCollection('articles', []);
      portalArticle = buildWbnPortalArticle(article, approvedBy, rawItem);
      const existIdx = mainArticles.findIndex(a => String(a.id) === portalArticle.id || (a.sourceUrl && a.sourceUrl === rawItem.url));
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
  router.post('/api/world-buddhist-news/approve-all', requireAdminAuth, (req, res) => {
    const approvedBy = req.body?.approvedBy || 'Admin';
    const pending = readCollection('world_buddhist_news_pending', []);
    let published = readCollection('world_buddhist_news', []);
    const settings = readCollection('warta_dunia_settings', { maxArticles: 30 });

    if (pending.length === 0) return res.json({ success: true, message: 'Tidak ada artikel di antrian.', addedCount: 0 });

    const approved = pending.map(a => ({ ...a, status: 'published', publishedAt: new Date().toISOString(), approvedBy }));
    published = [...approved, ...published].slice(0, settings.maxArticles || 50);

    writeCollection('world_buddhist_news_pending', []);
    writeCollection('world_buddhist_news', published);

    const portalArticles = [];
    try {
      const mainArticles = readCollection('articles', []);
      approved.forEach(article => {
        const portalArticle = buildWbnPortalArticle(article, approvedBy, article);
        const existIdx = mainArticles.findIndex(a => String(a.id) === portalArticle.id || (a.sourceUrl && a.sourceUrl === article.url));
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
  router.post('/api/world-buddhist-news/reject/:id', requireAdminAuth, (req, res) => {
    const { id } = req.params;
    const pending = readCollection('world_buddhist_news_pending', []);
    const idx = pending.findIndex(n => String(n.id) === String(id));
    if (idx === -1) return res.status(404).json({ success: false, error: 'Artikel tidak ditemukan.' });
    const rejected = pending.splice(idx, 1)[0];
    writeCollection('world_buddhist_news_pending', pending);
    logActivity(1, req.body?.rejectedBy || 'Admin', 'REJECT_WORLD_BUDDHIST_NEWS', 'NEWS', String(id), `Artikel ditolak: ${rejected.title}`);
    res.json({ success: true, message: 'Artikel berhasil ditolak.', pendingCount: pending.length });
  });

  // ── DELETE /api/world-buddhist-news/pending/:id ──────────────────────────────
  router.delete('/api/world-buddhist-news/pending/:id', requireAdminAuth, (req, res) => {
    const { id } = req.params;
    let pending = readCollection('world_buddhist_news_pending', []);
    pending = pending.filter(n => String(n.id) !== String(id));
    writeCollection('world_buddhist_news_pending', pending);
    res.json({ success: true, pendingCount: pending.length, message: 'Artikel dalam antrian berhasil dihapus.' });
  });

  // ── DELETE /api/world-buddhist-news/:id — Hapus dari Published ─────────────
  router.delete('/api/world-buddhist-news/:id', requireAdminAuth, (req, res) => {
    const { id } = req.params;
    let published = readCollection('world_buddhist_news', []);
    published = published.filter(n => String(n.id) !== String(id));
    writeCollection('world_buddhist_news', published);

    try {
      let mainArticles = readCollection('articles', []);
      mainArticles = mainArticles.filter(a => String(a.id) !== `wbn-${id}` && String(a.id) !== String(id));
      writeCollection('articles', mainArticles);
    } catch {}

    logActivity(1, 'Admin', 'DELETE_WORLD_BUDDHIST_NEWS', 'NEWS', String(id), 'Berita dihapus dari daftar terbit');
    res.json({ success: true, publishedCount: published.length, message: 'Berita berhasil dihapus dari daftar terbit.' });
  });

  // ── GET /api/world-buddhist-news/rss-sources — semua sumber ────────
  router.get('/api/world-buddhist-news/rss-sources', (req, res) => {
    const overrides = readCollection('rss_sources_overrides', {});
    const custom = readCollection('custom_rss_sources', []);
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
        isCustom: false,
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
      isCustom: true,
      isDeleted: false
    }));

    res.json({ success: true, data: [...builtIn, ...customMapped] });
  });

  // ── POST /api/world-buddhist-news/rss-sources ──────────────────────
  router.post('/api/world-buddhist-news/rss-sources', requireSuperAdmin, async (req, res) => {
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

      const isDup = custom.some(s => (s.feedUrl || s.url || '').toLowerCase() === finalFeedUrl.toLowerCase()) ||
        RSS_SOURCES_INFO.some(s => (s.feedUrl || s.url || '').toLowerCase() === finalFeedUrl.toLowerCase());

      if (isDup) {
        return res.status(400).json({
          success: false,
          error: `Tautan RSS "${finalFeedUrl}" sudah terdaftar sebelumnya dalam sistem.`
        });
      }

      const newSrc = {
        id: `custom-${Date.now()}`,
        name: finalName,
        shortSource: finalName.length > 28 ? finalName.slice(0, 25) + '...' : finalName,
        feedUrl: finalFeedUrl,
        url: sourceMeta.url || url?.trim() || finalFeedUrl,
        sourceUrl: sourceMeta.sourceUrl || url?.trim() || finalFeedUrl,
        description: sourceMeta.description || '',
        country: country?.trim() || sourceMeta.country || 'Global',
        flag: flag?.trim() || sourceMeta.flag || '🌍',
        region: region?.trim() || sourceMeta.region || 'Global',
        countryCode: sourceMeta.countryCode || 'XX',
        isCustom: true,
        isBuiltIn: false,
        addedAt: new Date().toISOString()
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
  router.post('/api/world-buddhist-news/rss-sources/preview', requireSuperAdmin, async (req, res) => {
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
  router.post('/api/world-buddhist-news/retranslate-all', requireSuperAdmin, async (req, res) => {
    try {
      const published = readCollection('world_buddhist_news', []);
      const pending = readCollection('world_buddhist_news_pending', []);

      console.log(`[NewsFetcher] Memperbarui terjemahan EYD (NMT) untuk ${published.length} artikel terbit dan ${pending.length} pending...`);
      const translatedPublished = await translateAndAnalyzeWithGemini(published, null);
      const translatedPending = await translateAndAnalyzeWithGemini(pending, null);

      writeCollection('world_buddhist_news', translatedPublished);
      writeCollection('world_buddhist_news_pending', translatedPending);

      try {
        const mainArticles = readCollection('articles', []);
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

  // ── PUT /api/world-buddhist-news/rss-sources/:id ────────────────────
  router.put('/api/world-buddhist-news/rss-sources/:id', requireSuperAdmin, (req, res) => {
    const targetId = req.params.id;
    const { name, feedUrl, url, sourceUrl, country, flag, region, isActive } = req.body || {};

    const matchedBuiltIn = BUDDHIST_RSS_SOURCES.find(s => matchesBuiltinSource(s, targetId));

    if (matchedBuiltIn) {
      const overrides = readCollection('rss_sources_overrides', {});
      const cleanId = getBuiltinSourceId(matchedBuiltIn.name);
      const legacyId = `builtin-${matchedBuiltIn.name.toLowerCase().replace(/\s+/g, '-')}`;
      const prevOv = overrides[cleanId] || overrides[legacyId] || {};

      const updatedOverride = {
        ...prevOv,
        name: name?.trim() || prevOv.name || matchedBuiltIn.name,
        feedUrl: feedUrl?.trim() || prevOv.feedUrl || matchedBuiltIn.url,
        url: (url || sourceUrl)?.trim() || prevOv.url || matchedBuiltIn.sourceUrl,
        sourceUrl: (sourceUrl || url)?.trim() || prevOv.sourceUrl || matchedBuiltIn.sourceUrl,
        country: country?.trim() || prevOv.country || matchedBuiltIn.country,
        flag: flag?.trim() || prevOv.flag || matchedBuiltIn.flag,
        region: region?.trim() || prevOv.region || matchedBuiltIn.region,
        isActive: isActive !== undefined ? Boolean(isActive) : (prevOv.isActive !== undefined ? Boolean(prevOv.isActive) : true),
        updatedAt: new Date().toISOString()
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

    const custom = readCollection('custom_rss_sources', []);
    const index = custom.findIndex(s => s.id === targetId || s.id === decodeURIComponent(targetId));

    if (index !== -1) {
      const existing = custom[index];
      const newName = name?.trim() || existing.name;
      const updatedCustom = {
        ...existing,
        name: newName,
        shortSource: newName.length > 28 ? newName.slice(0, 25) + '...' : newName,
        feedUrl: feedUrl?.trim() || existing.feedUrl || existing.url,
        url: (url || sourceUrl)?.trim() || existing.url || existing.sourceUrl,
        sourceUrl: (sourceUrl || url)?.trim() || existing.sourceUrl || existing.url,
        country: country?.trim() || existing.country || 'Global',
        flag: flag?.trim() || existing.flag || '🌍',
        region: region?.trim() || existing.region || 'Global',
        isActive: isActive !== undefined ? Boolean(isActive) : (existing.isActive !== undefined ? Boolean(existing.isActive) : true),
        updatedAt: new Date().toISOString()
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

  // ── POST /api/world-buddhist-news/rss-sources/:id/reset ───────────
  router.post('/api/world-buddhist-news/rss-sources/:id/reset', requireSuperAdmin, (req, res) => {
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
  router.delete('/api/world-buddhist-news/rss-sources/:id', requireSuperAdmin, (req, res) => {
    const targetId = req.params.id;
    const decodedId = decodeURIComponent(targetId);

    const custom = readCollection('custom_rss_sources', []);
    const customIdx = custom.findIndex(s => s.id === targetId || s.id === decodedId);
    if (customIdx !== -1) {
      const deleted = custom[customIdx];
      custom.splice(customIdx, 1);
      writeCollection('custom_rss_sources', custom);
      logActivity(1, 'Admin', 'DELETE_RSS_SOURCE', 'SETTINGS', targetId, `Sumber RSS kustom dihapus: ${deleted.name || targetId}`);
      return res.json({ success: true, message: `Sumber RSS kustom "${deleted.name || 'Kustom'}" berhasil dihapus.` });
    }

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
  router.post('/api/world-buddhist-news/rss-sources/reset-all', requireSuperAdmin, (req, res) => {
    writeCollection('rss_sources_overrides', {});
    logActivity(1, 'Admin', 'RESET_ALL_RSS_SOURCES', 'SETTINGS', 'ALL', 'Semua sumber RSS bawaan dikembalikan ke setelan awal default');
    res.json({ success: true, message: 'Semua sumber RSS bawaan berhasil dikembalikan ke setelan awal default.' });
  });

  // ── POST /api/world-buddhist-news/purge-all ───────────────────────
  router.post('/api/world-buddhist-news/purge-all', requireSuperAdmin, async (req, res) => {
    try {
      writeCollection('custom_rss_sources', []);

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

      writeCollection('world_buddhist_news', []);
      writeCollection('world_buddhist_news_pending', []);

      let articles = readCollection('articles', []);
      const initialCount = articles.length;
      const excludedSourceRegex = /Buddhistdoor Global|Lion's Roar|Tricycle|Dhamma Wheel|Buddhism Now|Plum Village|Buddhist Channel|Situs Buddhis Terpercaya|dharma-records|Open Buddhist University|Buddhist RSS/;
      articles = articles.filter(a =>
        !String(a.id).startsWith('wbn-') &&
        a.category !== 'Warta Dunia' &&
        !a.isWorldNews &&
        a.sourceType !== 'rss' &&
        !excludedSourceRegex.test(a.source || '')
      );
      writeCollection('articles', articles);

      const deletedArticleCount = initialCount - articles.length;

      try {
        const isDbOk = await testConnection();
        if (isDbOk) {
          await pool.query("DELETE FROM articles WHERE id LIKE 'wbn-%' OR source_type = 'rss' OR category_name = 'Warta Dunia' OR is_world_news = 1");
        }
      } catch {}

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

  return router;
}
