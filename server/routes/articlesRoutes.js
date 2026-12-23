import express from 'express';
import path from 'path';
import pool, { testConnection } from '../db.js';
import { readCollection, writeCollection } from '../fileDb.js';
import { requireAdminAuth, extractAndVerifyUser, isAdminRole, validateBodyFields } from '../securityMiddleware.js';
import { broadcastArticleToSocialMedia, getSocialShareConfig } from '../socialShareService.js';
import { escapeHtml, getRequestOrigin, renderSpaHtmlWithSeo } from './systemRoutes.js';
import {
  runArticleAutoArchive,
  archiveSingleArticle,
  restoreArchivedArticle
} from '../articleArchiveService.js';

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

const ID_MONTHS_MAP = {
  januari: 0, jan: 0,
  februari: 1, feb: 1, pebruari: 1,
  maret: 2, mar: 2,
  april: 3, apr: 3,
  mei: 4, may: 4,
  juni: 5, jun: 5,
  juli: 6, jul: 6,
  agustus: 7, agu: 7, agt: 7, aug: 7,
  september: 8, sep: 8, sept: 8,
  oktober: 9, okt: 9, oct: 9,
  november: 10, nov: 10, nopember: 10,
  desember: 11, des: 11, dec: 11
};

export function resolveServerArticleDate(input) {
  let targetDate = null;
  if (input) {
    const raw = String(input).trim();
    const ymd = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (ymd) {
      const candidate = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]), 12, 0, 0);
      if (!Number.isNaN(candidate.getTime())) targetDate = candidate;
    } else {
      const idMatch = raw.match(/^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/);
      const monthIdx = idMatch ? ID_MONTHS_MAP[idMatch[2].toLowerCase()] : undefined;
      if (idMatch && monthIdx !== undefined) {
        const candidate = new Date(Number(idMatch[3]), monthIdx, Number(idMatch[1]), 12, 0, 0);
        if (!Number.isNaN(candidate.getTime())) targetDate = candidate;
      } else {
        const candidate = new Date(raw);
        if (!Number.isNaN(candidate.getTime())) targetDate = candidate;
      }
    }
  }
  const finalDate = targetDate || new Date();
  return {
    dateFormatted: finalDate.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }),
    isoDate: finalDate.toISOString(),
    mysqlDate: finalDate
  };
}

export function isArticleOwner(target, user) {
  if (!target || !user) return false;
  if (isAdminRole(user)) return true;

  const uname = String(user.username || '').toLowerCase();
  const isKcbiUser = uname === 'kcbi' || user.role === 'Pengurus KCBI';
  if (isKcbiUser) {
    return Boolean(
      target.createdBy === 'kcbi' ||
      target.submittedBy === 'kcbi' ||
      target.submittedByUsername === 'kcbi' ||
      (target.author && target.author.toLowerCase().includes('kcbi')) ||
      (target.category && target.category.toUpperCase() === 'KCBI')
    );
  }

  const createdBy = String(target.createdBy || '').toLowerCase();
  const submittedByUser = String(target.submittedByUsername || '').toLowerCase();
  if ((uname && (createdBy === uname || submittedByUser === uname))) {
    return true;
  }

  if (user.role === 'Pengurus DPD' && user.dpdProvince && target.dpd) {
    return String(target.dpd).toLowerCase() === String(user.dpdProvince).toLowerCase();
  }

  if (user.role === 'Pengurus Majelis' && target.majelis) {
    const mTarget = String(target.majelis).toLowerCase();
    return (
      (user.majelisCode && mTarget === String(user.majelisCode).toLowerCase()) ||
      (user.majelisName && mTarget === String(user.majelisName).toLowerCase())
    );
  }

  return false;
}

/**
 * Membuat router artikel berita & warta termasuk SSR OpenGraph preview.
 */
export function createArticlesRoutes(ctx) {
  const router = express.Router();
  const { logActivity, rootDir } = ctx;
  const distIndexPath = rootDir ? path.join(rootDir, 'dist/index.html') : undefined;

  // GET: Ambil daftar berita dengan filter pencarian & kategori
  router.get('/api/articles', async (req, res) => {
    try {
      const { category, search, status, limit = 200, offset = 0 } = req.query;
      // Batas aman pagination untuk mencegah DoS kueri masif
      const safeLimit = Math.min(Math.max(Number(limit) || 200, 1), 200);
      const safeOffset = Math.max(Number(offset) || 0, 0);
      const caller = extractAndVerifyUser(req);
      const isCmsCaller = Boolean(caller);

      const isDbOk = await testConnection();

      let articles = [];
      let usedMysql = false;

      if (isDbOk) {
        try {
          let sql = 'SELECT * FROM articles WHERE 1=1';
          const params = [];

          if (!isCmsCaller) {
            sql += " AND (status = 'published' OR status IS NULL)";
          }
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
          usedMysql = true;
        } catch {
          // Fallback to fileDb
          articles = readCollection('articles', []);
        }
      } else {
        articles = readCollection('articles', []);
      }

      const fileDbArticles = readCollection('articles', []);
      const hiddenArticleIds = Array.isArray(fileDbArticles)
        ? fileDbArticles.filter(a => a.status && a.status !== 'published').map(a => String(a.id))
        : [];

      // Apply filtering & pagination in memory only on the FileDB fallback path
      let filtered = [...articles];
      if (!usedMysql) {
        if (!isCmsCaller) {
          filtered = filtered.filter(a => (a.status || 'published') === 'published');
        }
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
      }

      const paginated = usedMysql ? filtered : filtered.slice(safeOffset, safeOffset + safeLimit);

      res.json({
        success: true,
        count: paginated.length,
        total: filtered.length,
        data: paginated,
        ...(isCmsCaller ? {} : { hiddenArticleIds })
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // GET: Pratinjau kandidat pengarsipan artikel (> 2 tahun) khusus Admin
  router.get('/api/admin/articles/archive-preview', requireAdminAuth, async (req, res) => {
    if (!isAdminRole(req.user)) {
      return res.status(403).json({ success: false, error: 'Hanya Administrator Pusat yang dapat mengelola arsip massal.' });
    }
    try {
      const years = Math.min(Math.max(Number(req.query?.years) || 2, 1), 10);
      const preview = await runArticleAutoArchive({ years, dryRun: true });
      return res.json({
        success: true,
        count: preview.archivedCount,
        cutoffIso: preview.cutoffIso,
        candidates: preview.candidates
      });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // POST: Jalankan pengarsipan massal artikel berusia > 2 tahun
  router.post('/api/admin/articles/archive-old', requireAdminAuth, async (req, res) => {
    if (!isAdminRole(req.user)) {
      return res.status(403).json({ success: false, error: 'Hanya Administrator Pusat yang dapat menjalankan pengarsipan massal.' });
    }
    try {
      const years = Math.min(Math.max(Number(req.body?.years) || 2, 1), 10);
      const result = await runArticleAutoArchive({
        years,
        actor: req.user?.username || 'Admin',
        logActivity
      });
      return res.json({
        success: true,
        archivedCount: result.archivedCount,
        cutoffIso: result.cutoffIso,
        eligibleIds: result.eligibleIds,
        message:
          result.archivedCount > 0
            ? `${result.archivedCount} artikel berusia > ${years} tahun berhasil dipindahkan ke Arsip Internal.`
            : `Tidak ada artikel terbit yang berusia > ${years} tahun.`
      });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // POST: Arsipkan satu artikel secara manual
  router.post('/api/admin/articles/:id/archive', requireAdminAuth, async (req, res) => {
    if (!isAdminRole(req.user)) {
      return res.status(403).json({ success: false, error: 'Hanya Administrator Pusat yang dapat mengarsipkan berita.' });
    }
    try {
      const updated = await archiveSingleArticle(req.params.id, req.user?.username || 'Admin', logActivity);
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Artikel tidak ditemukan.' });
      }
      return res.json({
        success: true,
        message: 'Berita berhasil dipindahkan ke Arsip Internal (tersembunyi dari publik).',
        data: updated
      });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // POST: Pulihkan artikel dari Arsip Internal kembali ke Terbit (dengan flag skipAutoArchive)
  router.post('/api/admin/articles/:id/restore', requireAdminAuth, async (req, res) => {
    if (!isAdminRole(req.user)) {
      return res.status(403).json({ success: false, error: 'Hanya Administrator Pusat yang dapat memulihkan berita dari arsip.' });
    }
    try {
      const updated = await restoreArchivedArticle(req.params.id, req.user?.username || 'Admin', logActivity);
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Artikel tidak ditemukan.' });
      }
      return res.json({
        success: true,
        message: 'Berita berhasil dipulihkan kembali ke status Terbit.',
        data: updated
      });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  });

  // GET: Detail 1 artikel berdasarkan ID atau slug
  router.get('/api/articles/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const articles = readCollection('articles', []);
      const found = articles.find(a => String(a.id) === String(id) || a.slug === id);

      if (!found) {
        return res.status(404).json({ success: false, error: 'Artikel tidak ditemukan' });
      }

      const isPublished = (found.status || 'published') === 'published';
      if (!isPublished && !extractAndVerifyUser(req)) {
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

  // POST: Tambah Berita Baru (Dilindungi JWT Auth)
  router.post('/api/articles', requireAdminAuth, async (req, res) => {
    try {
      const validation = validateBodyFields(req.body, {
        title: { type: 'string', required: true, maxLength: 500 },
        category: { type: 'string', maxLength: 120 },
        status: { type: 'string', enumValues: ['published', 'pending', 'rejected'] }
      });
      if (!validation.valid) {
        return res.status(400).json({ success: false, error: validation.error });
      }

      const {
        id: requestedId = null,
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
        submittedBy = null,
        date = null,
        isoDate: requestedIsoDate = null,
        publishDate = null
      } = req.body;

      const articles = readCollection('articles', []);
      const parsedRequestedId = Number(requestedId);
      const canUseRequestedId =
        Number.isSafeInteger(parsedRequestedId) &&
        parsedRequestedId > 0 &&
        !articles.some(a => String(a.id) === String(parsedRequestedId));
      const id = canUseRequestedId ? parsedRequestedId : Date.now();
      const slug = (title || 'berita').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const { dateFormatted, isoDate, mysqlDate } = resolveServerArticleDate(publishDate || requestedIsoDate || date);

      const primaryImage = image || (images[0] || '/images/default-article-cover.png');

      const rawContentStr = typeof content === 'string' ? content.trim() : '';
      const hasBlockHtml = /<\s*(?:p|div|h[1-6]|ul|ol|li|blockquote|figure|section|article|table|hr)\b/i.test(rawContentStr);
      const formattedContent = !rawContentStr
        ? (excerpt ? `<p>${escapeHtml(excerpt)}</p>` : '')
        : hasBlockHtml
        ? rawContentStr.replace(/<p([^>]*)>([\s\S]*?)<\/p>/gi, (fullMatch, attrs, inner) => {
            const parts = inner
              .replace(/(?:<br\s*\/?>\s*){2,}/gi, '\n')
              .replace(/<br\s*\/?>/gi, '\n')
              .split(/\r?\n+/)
              .map(p => p.trim())
              .filter(Boolean);
            if (parts.length <= 1) return fullMatch;
            return parts.map(p => `<p${attrs}>${p}</p>`).join('');
          })
        : rawContentStr
            .replace(/<br\s*\/?>/gi, '\n')
            .split(/\r?\n+/)
            .map(p => p.trim())
            .filter(Boolean)
            .map(p => `<p>${escapeHtml(p)}</p>`)
            .join('');

      const isKcbiUser = req.user?.username === 'kcbi' || req.user?.role === 'Pengurus KCBI';
      const effectiveCategory = isKcbiUser ? (category || 'KCBI') : category;
      const effectiveAuthor = isKcbiUser
        ? (req.body.author && req.body.author !== 'Admin WALUBI' ? req.body.author : 'DPP KCBI (Keluarga Cendekiawan Buddhis Indonesia)')
        : author;
      const effectiveSubmittedBy = isKcbiUser ? 'kcbi' : (submittedBy || author);
      const effectiveCreatedBy = isKcbiUser ? 'kcbi' : (req.user?.username || author);

      const newArticle = {
        id,
        slug,
        title,
        category: effectiveCategory,
        dpd: isKcbiUser ? null : dpd,
        majelis: isKcbiUser ? null : majelis,
        author: effectiveAuthor,
        excerpt,
        content: formattedContent,
        image: primaryImage,
        images: images.length ? images : [primaryImage],
        hashtags,
        quote: extractSmartQuote(formattedContent, excerpt, quote, title),
        readTime,
        date: dateFormatted,
        isoDate,
        views: 0,
        status: status || 'published',
        submittedBy: effectiveSubmittedBy,
        createdBy: effectiveCreatedBy
      };

      // Save to fileDb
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
              id, slug, title, effectiveCategory, isKcbiUser ? null : dpd, isKcbiUser ? null : majelis, effectiveAuthor, excerpt, formattedContent,
              primaryImage, JSON.stringify(newArticle.images), JSON.stringify(hashtags),
              newArticle.quote, readTime, dateFormatted, mysqlDate, newArticle.status
            ]
          );
        }
      } catch {
        // MySQL error, fileDb is already safe
      }

      await logActivity(1, author, 'CREATE_ARTICLE', 'ARTICLE', String(id), `Membuat berita baru: ${title}`);

      // Auto-Broadcast ke Media Sosial Resmi jika artikel langsung terbit (published)
      if (newArticle.status === 'published') {
        try {
          const ssCfg = getSocialShareConfig();
          if (ssCfg.enabled && ssCfg.autoPostOnPublish) {
            broadcastArticleToSocialMedia(newArticle, { triggeredBy: 'auto_publish' }).catch(err => {
              console.warn('[Social Share] Gagal auto-broadcast artikel baru:', err.message);
            });
          }
        } catch {}
      }

      res.status(201).json({
        success: true,
        message: 'Berita baru berhasil disimpan',
        data: newArticle
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // PUT: Perbarui Berita (Dilindungi JWT Auth + Ownership + Field Allowlist)
  const ALLOWED_ARTICLE_UPDATE_FIELDS = [
    'title',
    'slug',
    'category',
    'categories',
    'dpd',
    'majelis',
    'author',
    'excerpt',
    'content',
    'image',
    'images',
    'hashtags',
    'quote',
    'readTime',
    'date',
    'isoDate',
    'publishDate',
    'isWorldNews',
    'shortSource',
    'sourceUrl',
    'featured',
    'isPinned',
    'status'
  ];

  router.put('/api/articles/:id', requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const rawUpdates = {};
      for (const key of ALLOWED_ARTICLE_UPDATE_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(body, key) && body[key] !== undefined) {
          rawUpdates[key] = body[key];
        }
      }

      const articles = readCollection('articles', []);
      const idx = articles.findIndex(a => String(a.id) === String(id));

      if (idx === -1) {
        return res.status(404).json({ success: false, error: 'Artikel tidak ditemukan' });
      }

      if (!isArticleOwner(articles[idx], req.user)) {
        return res.status(403).json({
          success: false,
          error: 'Akses Ditolak: Anda hanya diizinkan mengubah berita yang Anda kelola sendiri.'
        });
      }

      // Non-admin/non-KCBI contributors cannot self-approve pending articles
      const callerRole = req.user?.role;
      const isPrivilegedPublisher =
        callerRole === 'Super Administrator' ||
        callerRole === 'Administrator' ||
        req.user?.username === 'kcbi' ||
        callerRole === 'Pengurus KCBI';
      if (!isPrivilegedPublisher && rawUpdates.status === 'published' && articles[idx].status !== 'published') {
        rawUpdates.status = articles[idx].status || 'pending';
      }

      const updates = { ...rawUpdates };
      let resolvedMysqlDate = null;
      if (updates.publishDate || updates.isoDate || updates.date) {
        const resolved = resolveServerArticleDate(updates.publishDate || updates.isoDate || updates.date);
        updates.date = resolved.dateFormatted;
        updates.isoDate = resolved.isoDate;
        resolvedMysqlDate = resolved.mysqlDate;
      }
      delete updates.publishDate;

      articles[idx] = {
        ...articles[idx],
        ...updates,
        id: articles[idx].id // keep id invariant
      };

      writeCollection('articles', articles);

      // Update in MySQL if available (static parameterized query)
      try {
        const isDbOk = await testConnection();
        if (isDbOk && (updates.title || updates.category || updates.status || updates.date || resolvedMysqlDate)) {
          await pool.query(
            `UPDATE articles
             SET title = COALESCE(?, title),
                 category_name = COALESCE(?, category_name),
                 status = COALESCE(?, status),
                 published_date = COALESCE(?, published_date),
                 iso_date = COALESCE(?, iso_date)
             WHERE id = ?`,
            [
              updates.title || null,
              updates.category || null,
              updates.status || null,
              updates.date || null,
              resolvedMysqlDate || null,
              id
            ]
          );
        }
      } catch {}

      await logActivity(1, updates.author || 'Admin', 'UPDATE_ARTICLE', 'ARTICLE', String(id), `Memperbarui berita ID: ${id}`);

      // Auto-Broadcast jika artikel disetujui / diterbitkan (published)
      if (articles[idx].status === 'published' && updates.status === 'published') {
        try {
          const ssCfg = getSocialShareConfig();
          if (ssCfg.enabled && ssCfg.autoPostOnPublish) {
            broadcastArticleToSocialMedia(articles[idx], { triggeredBy: 'auto_publish' }).catch(err => {
              console.warn('[Social Share] Gagal auto-broadcast saat update artikel:', err.message);
            });
          }
        } catch {}
      }

      res.json({
        success: true,
        message: 'Berita berhasil diperbarui',
        data: articles[idx]
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // DELETE: Hapus Berita (Dilindungi JWT Auth + Ownership)
  router.delete('/api/articles/:id', requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const articles = readCollection('articles', []);

      const targetArticle = articles.find(a => String(a.id) === String(id));
      if (targetArticle && !isArticleOwner(targetArticle, req.user)) {
        return res.status(403).json({
          success: false,
          error: 'Akses Ditolak: Anda tidak diizinkan menghapus berita yang dikelola oleh pengguna lain.'
        });
      }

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
      } catch {}

      await logActivity(1, req.user?.username || 'Admin', 'DELETE_ARTICLE', 'ARTICLE', String(id), `Menghapus berita ID: ${id}`);
      res.json({ success: true, message: 'Berita berhasil dihapus' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // POST: Hapus Berita Simultan / Bulk Delete (Dilindungi JWT Auth)
  router.post('/api/articles/bulk-delete', requireAdminAuth, async (req, res) => {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ success: false, error: 'Daftar ID artikel harus disertakan.' });
      }

      let articles = readCollection('articles', []);

      if (!isAdminRole(req.user)) {
        const unauthorizedIds = ids.filter(id => {
          const target = articles.find(a => String(a.id) === String(id));
          if (!target) return false;
          return !isArticleOwner(target, req.user);
        });

        if (unauthorizedIds.length > 0) {
          return res.status(403).json({
            success: false,
            error: 'Akses Ditolak: Anda hanya dapat menghapus berita milik Anda sendiri.'
          });
        }
      }

      const idSet = new Set(ids.map(String));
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
          await pool.query('DELETE FROM articles WHERE id IN (?)', [ids]);
        }
      } catch {}

      await logActivity(1, req.user?.username || 'Admin', 'BULK_DELETE_ARTICLES', 'ARTICLE', 'MULTIPLE', `Menghapus simultan ${ids.length} berita`);
      res.json({ success: true, message: `Berhasil menghapus ${ids.length} berita secara simultan.`, deletedCount: initialLen - articles.length });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // SSR OpenGraph & JSON-LD Preview untuk WhatsApp, Facebook, Telegram, Twitter, Googlebot
  router.get(['/berita/:id', '/warta/:id', '/artikel/:id', '/share/berita/:id'], (req, res) => {
    const articleId = String(req.params.id || '').trim();
    const articles = readCollection('articles', []);
    const article = articles.find(a => String(a.id) === articleId);
    const origin = getRequestOrigin(req);

    if (!article) {
      return res.redirect(302, '/media');
    }

    const isPublished = (article.status || 'published') === 'published';
    if (!isPublished && !extractAndVerifyUser(req)) {
      return res.redirect(302, '/media');
    }

    const rawTitle = article.title || 'Warta DPP WALUBI';
    const rawExcerpt = article.excerpt || article.summary || 'Portal Resmi DPP WALUBI - Wadah Kebersamaan Umat Buddha Indonesia';
    let image = article.image || (Array.isArray(article.images) && article.images[0]) || '/logos/walubi-icon.png';
    if (!image.startsWith('http')) {
      image = `${origin}${image.startsWith('/') ? '' : '/'}${image}`;
    }
    const canonicalUrl = `${origin}/berita/${encodeURIComponent(article.id)}`;

    const newsArticleJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: rawTitle,
      description: rawExcerpt,
      image: [image],
      datePublished: article.date || new Date().toISOString().split('T')[0],
      author: {
        '@type': 'Organization',
        name: article.author || 'Redaksi DPP WALUBI'
      },
      publisher: {
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name: 'DPP WALUBI (Perwakilan Umat Buddha Indonesia)',
        logo: {
          '@type': 'ImageObject',
          url: `${origin}/logos/walubi-icon.png`
        }
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl
      }
    };

    const html = renderSpaHtmlWithSeo(req, {
      title: `${rawTitle} - DPP WALUBI`,
      description: rawExcerpt,
      canonicalUrl,
      image,
      ogType: 'article',
      jsonLd: newsArticleJsonLd,
      noscriptHtml: `<article style="font-family:sans-serif;max-width:760px;margin:2rem auto;padding:1rem;"><h1>${escapeHtml(rawTitle)}</h1><p>${escapeHtml(rawExcerpt)}</p><p><a href="${escapeHtml(canonicalUrl)}">Baca selengkapnya di Portal Resmi DPP WALUBI</a></p></article>`,
      distIndexPath
    });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  });

  return router;
}
