import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool, { testConnection } from '../db.js';
import { readCollection, getAllSnapshot } from '../fileDb.js';
import { requireSuperAdmin, extractAndVerifyUser, isAdminRole } from '../securityMiddleware.js';
import { storageAdapter } from '../storageAdapter.js';
import { migrateJsonToMysql, getDatabaseStatus } from '../dbRepository.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT_DIR = path.resolve(__dirname, '../..');

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function getRequestOrigin(req) {
  const host = req.get('host') || 'walubi.or.id';
  const protocol = req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  return `${protocol}://${host}`;
}

export function renderSpaHtmlWithSeo(req, {
  title,
  description,
  canonicalUrl,
  image,
  ogType = 'website',
  robots = null,
  jsonLd = null,
  noscriptHtml = '',
  distIndexPath = path.join(DEFAULT_ROOT_DIR, 'dist/index.html')
}) {
  const origin = getRequestOrigin(req);
  const safeTitle = escapeHtml(title || 'WALUBI - Perwakilan Umat Buddha Indonesia');
  const safeDesc = escapeHtml(
    description || 'Portal Resmi DPP WALUBI (Perwakilan Umat Buddha Indonesia) — Warta nasional, direktori 20 DPD & 14 Majelis, direktori vihara, majalah digital, Tipiṭaka, dan informasi Waisak.'
  );
  const safeCanonical = escapeHtml(canonicalUrl || `${origin}${req.path || '/'}`);
  let resolvedImage = image || '/logos/walubi-icon.png';
  if (!resolvedImage.startsWith('http')) {
    resolvedImage = `${origin}${resolvedImage.startsWith('/') ? '' : '/'}${resolvedImage}`;
  }
  const safeImage = escapeHtml(resolvedImage);
  const safeType = escapeHtml(ogType);

  if (fs.existsSync(distIndexPath)) {
    let html = fs.readFileSync(distIndexPath, 'utf8');

    const replaceOrInsertHeadTag = (pattern, tagHtml) => {
      if (pattern.test(html)) {
        html = html.replace(pattern, () => tagHtml);
      } else {
        html = html.replace('</head>', () => `  ${tagHtml}\n  </head>`);
      }
    };

    replaceOrInsertHeadTag(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
    replaceOrInsertHeadTag(/<meta\s+name=["']description["'][^>]*>/i, `<meta name="description" content="${safeDesc}" />`);
    replaceOrInsertHeadTag(/<link\s+rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${safeCanonical}" />`);
    replaceOrInsertHeadTag(/<meta\s+property=["']og:type["'][^>]*>/i, `<meta property="og:type" content="${safeType}" />`);
    replaceOrInsertHeadTag(/<meta\s+property=["']og:site_name["'][^>]*>/i, `<meta property="og:site_name" content="DPP WALUBI" />`);
    replaceOrInsertHeadTag(/<meta\s+property=["']og:title["'][^>]*>/i, `<meta property="og:title" content="${safeTitle}" />`);
    replaceOrInsertHeadTag(/<meta\s+property=["']og:description["'][^>]*>/i, `<meta property="og:description" content="${safeDesc}" />`);
    replaceOrInsertHeadTag(/<meta\s+property=["']og:image["'][^>]*>/i, `<meta property="og:image" content="${safeImage}" />`);
    replaceOrInsertHeadTag(/<meta\s+property=["']og:url["'][^>]*>/i, `<meta property="og:url" content="${safeCanonical}" />`);
    replaceOrInsertHeadTag(/<meta\s+name=["']twitter:card["'][^>]*>/i, `<meta name="twitter:card" content="summary_large_image" />`);
    replaceOrInsertHeadTag(/<meta\s+name=["']twitter:title["'][^>]*>/i, `<meta name="twitter:title" content="${safeTitle}" />`);
    replaceOrInsertHeadTag(/<meta\s+name=["']twitter:description["'][^>]*>/i, `<meta name="twitter:description" content="${safeDesc}" />`);
    replaceOrInsertHeadTag(/<meta\s+name=["']twitter:image["'][^>]*>/i, `<meta name="twitter:image" content="${safeImage}" />`);

    if (robots) {
      replaceOrInsertHeadTag(/<meta\s+name=["']robots["'][^>]*>/i, `<meta name="robots" content="${escapeHtml(robots)}" />`);
    }

    if (jsonLd) {
      const ldScript = `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/<\/script/gi, '<\\/script')}</script>`;
      html = html.replace('</head>', () => `  ${ldScript}\n  </head>`);
    }

    if (noscriptHtml) {
      html = html.replace('</body>', () => `  <noscript>${noscriptHtml}</noscript>\n  </body>`);
    }

    return html;
  }

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}">
  ${robots ? `<meta name="robots" content="${escapeHtml(robots)}">` : ''}
  <link rel="canonical" href="${safeCanonical}">
  <meta property="og:type" content="${safeType}">
  <meta property="og:site_name" content="DPP WALUBI">
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="${safeDesc}">
  <meta property="og:image" content="${safeImage}">
  <meta property="og:url" content="${safeCanonical}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${safeTitle}">
  <meta name="twitter:description" content="${safeDesc}">
  <meta name="twitter:image" content="${safeImage}">
  ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/<\/script/gi, '<\\/script')}</script>` : ''}
</head>
<body>
  ${noscriptHtml || `<main><h1>${safeTitle}</h1><p>${safeDesc}</p></main>`}
</body>
</html>`;
}

const ROUTE_SEO_META = {
  '/': {
    title: 'WALUBI - Perwakilan Umat Buddha Indonesia',
    description: 'Portal Resmi DPP WALUBI (Perwakilan Umat Buddha Indonesia) — Warta nasional, direktori 20 DPD & 14 Majelis, direktori vihara, majalah digital, Tipiṭaka, dan informasi Waisak.'
  },
  '/media': {
    title: 'Warta & Berita WALUBI - Arsip Lengkap',
    description: 'Arsip lengkap warta nasional, kegiatan keagamaan, bakti sosial, dan siaran pers resmi DPP WALUBI.'
  },
  '/waisak': {
    title: 'Waisak Nasional 2568 BE / 2026 Borobudur - WALUBI',
    description: 'Informasi resmi perayaan Tri Suci Waisak Nasional di Candi Agung Borobudur oleh DPP WALUBI.'
  },
  '/majalah': {
    title: 'Majalah & Tabloid Digital - WALUBI',
    description: 'Arsip majalah dan tabloid digital resmi DPP WALUBI yang dapat dibaca interaktif.'
  },
  '/tentang/profil': {
    title: 'Tentang WALUBI - Profil & Sejarah Organisasi',
    description: 'Profil resmi, visi, misi, dan sejarah Perwakilan Umat Buddha Indonesia (DPP WALUBI).'
  },
  '/tentang/struktur': {
    title: 'Struktur Kepengurusan DPP WALUBI',
    description: 'Susunan pengurus harian, dewan pengawas, dan struktur organisasi resmi DPP WALUBI.'
  },
  '/tentang/ad-art': {
    title: 'AD/ART Resmi DPP WALUBI',
    description: 'Anggaran Dasar dan Anggaran Rumah Tangga Perwakilan Umat Buddha Indonesia (WALUBI).'
  },
  '/bakti-sosial': {
    title: 'Bakti Sosial Kemanusiaan - WALUBI',
    description: 'Program bakti sosial pengobatan gratis dan aksi kemanusiaan DPP WALUBI untuk masyarakat Indonesia.'
  },
  '/majelis': {
    title: '14 Majelis Anggota - WALUBI',
    description: 'Daftar resmi 14 Majelis dan Lembaga Keagamaan Buddha anggota DPP WALUBI.'
  },
  '/dpd': {
    title: 'Direktori DPD WALUBI se-Indonesia',
    description: 'Direktori lengkap Dewan Pengurus Daerah (DPD) WALUBI di seluruh provinsi Indonesia.'
  },
  '/vihara': {
    title: 'Direktori Vihara & Rumah Ibadah Buddha - WALUBI',
    description: 'Direktori vihara dan cetiya binaan majelis anggota WALUBI di seluruh Indonesia.'
  },
  '/tipitaka': {
    title: 'Kitab Suci Tipiṭaka (Pāḷi - Indonesia) - WALUBI',
    description: 'Pembaca kitab suci Tipiṭaka interlinear bahasa Pāḷi dan terjemahan Indonesia oleh DPP WALUBI.'
  },
  '/liturgi': {
    title: 'Kalender Liturgis & Hari Raya Buddha - WALUBI',
    description: 'Kalender hari raya suci umat Buddha dan jadwal liturgis resmi sepanjang tahun.'
  },
  '/agenda': {
    title: 'Kalender Agenda & Kegiatan - WALUBI',
    description: 'Jadwal resmi agenda keagamaan, musyawarah nasional, rapat kerja, dan kegiatan sosial DPP WALUBI.'
  },
  '/video': {
    title: 'Video Dokumentasi - WALUBI',
    description: 'Galeri video dokumentasi kegiatan resmi, Waisak Nasional, dan bakti sosial DPP WALUBI.'
  },
  '/aspirasi': {
    title: 'Layanan Aspirasi & Kontak Umat - WALUBI',
    description: 'Kanal layanan aspirasi, saran, dan komunikasi resmi masyarakat dengan DPP WALUBI.'
  },
  '/cari': {
    title: 'Pencarian Berita & Data - WALUBI',
    description: 'Cari berita, direktori DPD, 14 Majelis, vihara, dan arsip kegiatan resmi DPP WALUBI.'
  },
  '/admin': {
    title: 'Panel Administrator (CMS) - WALUBI',
    description: 'Panel manajemen konten portal resmi DPP WALUBI.',
    robots: 'noindex, nofollow'
  }
};

/**
 * Membuat router sistem, health check, sinkronisasi, weather, SEO, dan SPA fallback.
 */
export function createSystemRoutes(ctx) {
  const router = express.Router();
  const { logActivity, rootDir = DEFAULT_ROOT_DIR } = ctx;
  const distPath = path.join(rootDir, 'dist');
  const distIndexPath = path.join(distPath, 'index.html');

  // -------------------------------------------------------------
  // 1. HEALTH CHECK & INFO
  // -------------------------------------------------------------
  router.get('/api/health', async (req, res) => {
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
  router.get('/api/sync/all', async (req, res) => {
    try {
      const caller = extractAndVerifyUser(req);
      const isPrivileged = isAdminRole(caller);
      const isDbOk = await testConnection();
      const snapshot = getAllSnapshot({ includePrivate: isPrivileged });

      // If MySQL is alive, sync latest articles if available
      if (isDbOk) {
        try {
          const sql = isPrivileged
            ? 'SELECT * FROM articles ORDER BY id DESC LIMIT 200'
            : "SELECT * FROM articles WHERE status = 'published' OR status IS NULL OR status = '' ORDER BY id DESC LIMIT 200";
          const [rows] = await pool.query(sql);
          if (rows && rows.length > 0) {
            const safeParseJsonArray = (val, fallback) => {
              if (Array.isArray(val)) return val;
              if (typeof val !== 'string' || !val.trim()) return fallback;
              try {
                const parsed = JSON.parse(val);
                return Array.isArray(parsed) ? parsed : fallback;
              } catch {
                return fallback;
              }
            };
            snapshot.articles = rows.map(art => ({
              ...art,
              category: art.category_name || art.category,
              author: art.author_name || art.author,
              readTime: art.read_time || art.readTime,
              date: art.published_date || art.date,
              images: safeParseJsonArray(art.images, art.image ? [art.image] : []),
              hashtags: safeParseJsonArray(art.hashtags, ['#Walubi'])
            }));
          }
        } catch {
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

  // Database Status & Migration Routes
  router.get('/api/admin/db/status', requireSuperAdmin, (req, res) => {
    res.json({ success: true, ...getDatabaseStatus(), storage: storageAdapter.getStatus() });
  });

  router.post('/api/admin/db/migrate', requireSuperAdmin, async (req, res) => {
    try {
      const summary = await migrateJsonToMysql();
      await logActivity(req.user?.id || 1, req.user?.username || 'Admin', 'DB_MIGRATE', 'DATABASE', 'MYSQL', `Migrasi data JSON ke MySQL selesai: ${summary.articles} artikel`);
      res.json({ success: true, message: 'Migrasi data dari FileDB ke MySQL berhasil diproses.', summary });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // -------------------------------------------------------------
  // IP-BASED WEATHER ENDPOINT (SUHU & CUACA BERDASARKAN IP DAERAH)
  // -------------------------------------------------------------
  let weatherCache = { data: null, timestamp: 0 };

  router.get('/api/weather', async (req, res) => {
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
      const geo = geoRes.ok ? await geoRes.json().catch(() => ({})) : {};

      const city = geo.city || 'Jakarta';
      const region = geo.region || 'DKI Jakarta';
      const country = geo.country || 'Indonesia';
      const lat = geo.latitude || -6.2088;
      const lon = geo.longitude || 106.8456;

      const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code`;
      const meteoRes = await fetch(meteoUrl, { signal: AbortSignal.timeout(4000) });
      if (!meteoRes.ok) {
        throw new Error(`Weather upstream HTTP ${meteoRes.status}`);
      }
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

  // ── Captcha System (in-memory, server-side math captcha) ───────────
  const captchaStore = new Map();

  router.get('/api/captcha', (req, res) => {
    const id = Math.random().toString(36).slice(2, 10);
    const a = Math.floor(Math.random() * 20) + 1;
    const b = Math.floor(Math.random() * 20) + 1;
    const useAdd = Math.random() > 0.5;
    const answer = useAdd ? a + b : Math.abs(a - b);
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

  // -------------------------------------------------------------
  // OPEN GRAPH & SOCIAL MEDIA SHARING FOR STATIC SECTIONS
  // -------------------------------------------------------------
  router.get('/buku-acara-waisak', (req, res) => {
    const origin = getRequestOrigin(req);
    const title = 'Buku Acara & Panduan Tri Suci Waisak Nasional - WALUBI';
    const excerpt = 'Arsip digital dan 3D Flipbook interaktif buku panduan perayaan Tri Suci Waisak Nasional Candi Agung Borobudur.';
    const canonicalUrl = `${origin}/buku-acara-waisak`;

    const html = renderSpaHtmlWithSeo(req, {
      title,
      description: excerpt,
      canonicalUrl,
      image: `${origin}/logos/walubi-icon.png`,
      ogType: 'website',
      noscriptHtml: `<main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(excerpt)}</p></main>`,
      distIndexPath
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  });

  // -------------------------------------------------------------
  // SEO: ROBOTS.TXT & DYNAMIC XML SITEMAP (Google / Bing Indexing)
  // -------------------------------------------------------------
  router.get('/robots.txt', (req, res) => {
    const origin = getRequestOrigin(req);
    res.type('text/plain');
    res.send(`User-agent: *
Allow: /
Allow: /berita/
Allow: /warta/
Allow: /artikel/
Allow: /buku-acara-waisak
Allow: /majalah
Allow: /media
Allow: /tipitaka
Allow: /dpd
Allow: /majelis
Allow: /vihara
Allow: /uploads/
Disallow: /api/
Disallow: /admin

Sitemap: ${origin}/sitemap.xml
`);
  });

  // Cache In-Memory per origin untuk Sitemap XML (Mencegah Disk I/O DoS & cross-origin poisoning)
  const sitemapCacheByOrigin = new Map();
  const MAX_SITEMAP_CACHE_ORIGINS = 50;

  router.get(['/sitemap.xml', '/api/sitemap.xml'], (req, res) => {
    const origin = getRequestOrigin(req);
    const now = Date.now();
    const cached = sitemapCacheByOrigin.get(origin);
    if (cached && (now - cached.time < 3600 * 1000)) {
      res.header('Content-Type', 'application/xml; charset=utf-8');
      res.header('Cache-Control', 'public, max-age=3600, s-maxage=3600');
      return res.send(cached.xml);
    }

    const articles = readCollection('articles', []);
    const today = new Date().toISOString().split('T')[0];

    const staticUrls = [
      { loc: `${origin}/`, priority: '1.0', changefreq: 'daily' },
      { loc: `${origin}/media`, priority: '0.9', changefreq: 'daily' },
      { loc: `${origin}/waisak`, priority: '0.9', changefreq: 'weekly' },
      { loc: `${origin}/buku-acara-waisak`, priority: '0.85', changefreq: 'weekly' },
      { loc: `${origin}/majalah`, priority: '0.85', changefreq: 'weekly' },
      { loc: `${origin}/tentang/profil`, priority: '0.8', changefreq: 'monthly' },
      { loc: `${origin}/tentang/struktur`, priority: '0.8', changefreq: 'monthly' },
      { loc: `${origin}/tentang/ad-art`, priority: '0.7', changefreq: 'monthly' },
      { loc: `${origin}/bakti-sosial`, priority: '0.8', changefreq: 'weekly' },
      { loc: `${origin}/majelis`, priority: '0.8', changefreq: 'monthly' },
      { loc: `${origin}/dpd`, priority: '0.8', changefreq: 'monthly' },
      { loc: `${origin}/vihara`, priority: '0.8', changefreq: 'monthly' },
      { loc: `${origin}/tipitaka`, priority: '0.85', changefreq: 'weekly' },
      { loc: `${origin}/liturgi`, priority: '0.75', changefreq: 'monthly' },
      { loc: `${origin}/agenda`, priority: '0.75', changefreq: 'weekly' },
      { loc: `${origin}/video`, priority: '0.7', changefreq: 'weekly' },
      { loc: `${origin}/aspirasi`, priority: '0.6', changefreq: 'monthly' }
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

    // Tambahkan seluruh artikel warta resmi WALUBI yang dipublikasikan (hingga batas standar XML sitemap 50.000)
    const publishedArticles = articles.filter(a => a.status === 'published' || !a.status);
    for (const art of publishedArticles.slice(0, 49000)) {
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

    if (sitemapCacheByOrigin.size >= MAX_SITEMAP_CACHE_ORIGINS) {
      const oldestOrigin = sitemapCacheByOrigin.keys().next().value;
      if (oldestOrigin) sitemapCacheByOrigin.delete(oldestOrigin);
    }
    sitemapCacheByOrigin.set(origin, { xml, time: now });

    res.header('Content-Type', 'application/xml; charset=utf-8');
    res.header('Cache-Control', 'public, max-age=3600, s-maxage=3600');
    res.send(xml);
  });

  // -------------------------------------------------------------
  // STATIC FRONTEND SPA SERVING (Production Standalone Mode)
  // -------------------------------------------------------------
  if (fs.existsSync(distPath)) {
    // Hashed Vite assets can be cached long-term; missing chunks return clean 404 (never HTML)
    router.use('/assets', express.static(path.join(distPath, 'assets'), {
      maxAge: '365d',
      immutable: true
    }));
    router.use('/assets', (req, res) => {
      res.status(404).type('text/plain').send('Asset not found');
    });
    router.use(express.static(distPath, {
      maxAge: '1d',
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html') || filePath.endsWith('sw.js')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
      }
    }));

    // SPA Catch-all: Layani index.html dengan SEO meta & canonical sesuai rute bersih
    router.get('*', (req, res, next) => {
      const hasStaticExtension = /\.(js|mjs|css|map|json|png|jpe?g|webp|svg|gif|ico|woff2?|ttf|pdf|xml|txt)$/i.test(req.path);
      if (
        req.path.startsWith('/api/') ||
        req.path.startsWith('/assets/') ||
        req.path.startsWith('/uploads/') ||
        req.path.startsWith('/berita/') ||
        req.path.startsWith('/warta/') ||
        req.path.startsWith('/artikel/') ||
        req.path.startsWith('/share/berita/') ||
        hasStaticExtension ||
        req.path === '/sitemap.xml' ||
        req.path === '/robots.txt' ||
        req.path === '/buku-acara-waisak'
      ) {
        return next();
      }
      if (fs.existsSync(distIndexPath)) {
        const origin = getRequestOrigin(req);
        const cleanPath = req.path === '/' ? '/' : req.path.replace(/\/+$/, '');
        const meta = ROUTE_SEO_META[cleanPath] || ROUTE_SEO_META['/'];
        const html = renderSpaHtmlWithSeo(req, {
          title: meta.title,
          description: meta.description,
          canonicalUrl: `${origin}${cleanPath}`,
          ogType: 'website',
          robots: meta.robots || null,
          distIndexPath
        });
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.send(html);
      } else {
        next();
      }
    });
  }

  return router;
}
