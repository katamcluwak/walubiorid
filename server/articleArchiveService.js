import pool, { testConnection } from './db.js';
import { readCollection, writeCollection } from './fileDb.js';

export const DEFAULT_ARCHIVE_YEARS = 2;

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

function parseFlexibleArticleDate(rawInput) {
  if (!rawInput) return null;
  const raw = String(rawInput).trim();
  if (!raw) return null;

  const ymd = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (ymd) {
    const d = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]), 12, 0, 0);
    return Number.isNaN(d.getTime()) ? null : d.getTime();
  }

  const idMatch = raw.match(/^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/);
  if (idMatch) {
    const monthIdx = ID_MONTHS_MAP[idMatch[2].toLowerCase()];
    if (monthIdx !== undefined) {
      const d = new Date(Number(idMatch[3]), monthIdx, Number(idMatch[1]), 12, 0, 0);
      return Number.isNaN(d.getTime()) ? null : d.getTime();
    }
  }

  const parsed = Date.parse(raw);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Mengembalikan timestamp milidetik artikel berdasarkan isoDate -> date -> createdAt.
 */
export function resolveArticleDateMs(article) {
  if (!article || typeof article !== 'object') return null;
  const candidates = [article.isoDate, article.date, article.createdAt];
  for (const cand of candidates) {
    const ts = parseFlexibleArticleDate(cand);
    if (ts !== null) return ts;
  }
  return null;
}

/**
 * Menghitung batas tanggal kalender (default 2 tahun sebelum now).
 */
export function getArchiveCutoffDate(years = DEFAULT_ARCHIVE_YEARS, now = new Date()) {
  const safeYears = Math.max(1, Number(years) || DEFAULT_ARCHIVE_YEARS);
  const cutoff = new Date(now instanceof Date ? now.getTime() : Date.now());
  cutoff.setFullYear(cutoff.getFullYear() - safeYears);
  return cutoff;
}

/**
 * Memeriksa apakah artikel terbit memenuhi syarat pengarsipan otomatis (> N tahun & bukan exempt).
 */
export function isArticleEligibleForAutoArchive(article, { years = DEFAULT_ARCHIVE_YEARS, now = new Date() } = {}) {
  if (!article || typeof article !== 'object') return false;
  const effectiveStatus = article.status || 'published';
  if (effectiveStatus !== 'published') return false;
  if (article.skipAutoArchive === true) return false;

  const articleMs = resolveArticleDateMs(article);
  if (articleMs === null) return false;

  const cutoffMs = getArchiveCutoffDate(years, now).getTime();
  return articleMs < cutoffMs;
}

async function syncArticleStatusesToMysql(ids, nextStatus) {
  if (!Array.isArray(ids) || ids.length === 0) return;
  try {
    const isDbOk = await testConnection();
    if (!isDbOk) return;
    const numericIds = ids.map((v) => Number(v)).filter((n) => Number.isSafeInteger(n) && n > 0);
    if (numericIds.length > 0) {
      await pool.query('UPDATE articles SET status = ? WHERE id IN (?)', [nextStatus, numericIds]);
    }
  } catch {
    // fallback FileDB tetap konsisten
  }
}

/**
 * Menjalankan pemeriksaan dan pemindahan artikel berusia > 2 tahun ke status 'archived'.
 */
export async function runArticleAutoArchive({
  years = DEFAULT_ARCHIVE_YEARS,
  now = new Date(),
  actor = 'AutoArchiveScheduler',
  dryRun = false,
  logActivity = null
} = {}) {
  const articles = readCollection('articles', [], true);
  const list = Array.isArray(articles) ? articles : [];
  const cutoff = getArchiveCutoffDate(years, now);
  const cutoffIso = cutoff.toISOString();

  const eligible = [];
  for (const art of list) {
    if (isArticleEligibleForAutoArchive(art, { years, now })) {
      eligible.push(art);
    }
  }

  const eligibleIds = eligible.map((a) => String(a.id));
  if (dryRun || eligible.length === 0) {
    return {
      archivedCount: eligible.length,
      eligibleIds,
      candidates: eligible.map((a) => ({
        id: a.id,
        title: a.title,
        category: a.category,
        date: a.date || a.isoDate,
        isoDate: a.isoDate
      })),
      totalArticles: list.length,
      cutoffIso
    };
  }

  const nowIso = new Date().toISOString();
  const idSet = new Set(eligibleIds);
  const nextList = list.map((art) => {
    if (!idSet.has(String(art.id))) return art;
    return {
      ...art,
      status: 'archived',
      archivedAt: nowIso,
      archivedBy: actor,
      archivedReason: `auto_over_${years}_years`
    };
  });

  writeCollection('articles', nextList);
  await syncArticleStatusesToMysql(eligibleIds, 'archived');

  if (typeof logActivity === 'function') {
    await logActivity(
      1,
      actor,
      'AUTO_ARCHIVE_ARTICLES',
      'ARTICLE',
      'ARCHIVE',
      `Mengarsipkan otomatis ${eligible.length} artikel berusia > ${years} tahun (cutoff < ${cutoffIso.slice(0, 10)})`
    );
  }

  return {
    archivedCount: eligible.length,
    eligibleIds,
    candidates: eligible.map((a) => ({
      id: a.id,
      title: a.title,
      category: a.category,
      date: a.date || a.isoDate,
      isoDate: a.isoDate
    })),
    totalArticles: nextList.length,
    cutoffIso
  };
}

/**
 * Mengarsipkan satu artikel secara manual oleh Admin.
 */
export async function archiveSingleArticle(id, actor = 'Admin', logActivity = null) {
  const articles = readCollection('articles', [], true);
  const list = Array.isArray(articles) ? articles : [];
  const idx = list.findIndex((a) => String(a.id) === String(id));
  if (idx === -1) return null;

  const nowIso = new Date().toISOString();
  const updated = {
    ...list[idx],
    status: 'archived',
    skipAutoArchive: false,
    archivedAt: nowIso,
    archivedBy: actor,
    archivedReason: 'manual'
  };
  list[idx] = updated;
  writeCollection('articles', list);
  await syncArticleStatusesToMysql([updated.id], 'archived');

  if (typeof logActivity === 'function') {
    await logActivity(1, actor, 'ARCHIVE_ARTICLE', 'ARTICLE', String(updated.id), `Mengarsipkan berita manual: ${updated.title}`);
  }
  return updated;
}

/**
 * Memulihkan artikel dari arsip kembali ke status 'published' dengan flag skipAutoArchive agar tidak otomatis diarsipkan ulang.
 */
export async function restoreArchivedArticle(id, actor = 'Admin', logActivity = null) {
  const articles = readCollection('articles', [], true);
  const list = Array.isArray(articles) ? articles : [];
  const idx = list.findIndex((a) => String(a.id) === String(id));
  if (idx === -1) return null;

  const nowIso = new Date().toISOString();
  const updated = {
    ...list[idx],
    status: 'published',
    skipAutoArchive: true,
    restoredAt: nowIso,
    restoredBy: actor
  };
  list[idx] = updated;
  writeCollection('articles', list);
  await syncArticleStatusesToMysql([updated.id], 'published');

  if (typeof logActivity === 'function') {
    await logActivity(1, actor, 'RESTORE_ARTICLE', 'ARTICLE', String(updated.id), `Memulihkan berita dari arsip ke terbit: ${updated.title}`);
  }
  return updated;
}
