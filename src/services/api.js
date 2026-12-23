/**
 * api.js - REST API Client Service untuk Portal DPP WALUBI
 * Menghubungkan antarmuka frontend ke backend Express + MySQL.
 * Dilengkapi dengan fallback otomatis ke penyimpanan lokal (localStorage)
 * jika server API backend sedang tidak aktif / offline.
 */

const API_BASE_URL = '/api';

/**
 * Memancarkan event global agar UI menampilkan notifikasi bila sinkronisasi ke server gagal.
 */
export function emitApiSyncError(message) {
  if (typeof window === 'undefined' || !message) return;
  try {
    window.dispatchEvent(new CustomEvent('walubi-api-sync-error', { detail: { message } }));
  } catch {
    // ignore event dispatch errors in non-DOM test environments
  }
}

/**
 * Helper fetch dengan penyertaan kredensial otentikasi session cookies (HttpOnly).
 * Tidak menyimpan atau membaca token JWT dari localStorage demi keamanan UI.
 */
export async function secureFetch(url, options = {}) {
  return fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.headers || {})
    }
  });
}

export async function checkServerHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) return { online: false };
    const data = await res.json();
    const isMySQL = typeof data.database === 'string' && data.database.includes('MySQL');
    const isDbActive = Boolean(data.database);
    return {
      online: true,
      database: isDbActive,
      isMySQL,
      dbEngine: data.database || 'FileDatabase',
      data
    };
  } catch {
    return { online: false };
  }
}

// ================= ARTICLES =================
export async function fetchApiArticlesBundle() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/articles`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json?.success) return null;
    return {
      articles: Array.isArray(json.data) ? json.data : [],
      hiddenArticleIds: Array.isArray(json.hiddenArticleIds) ? json.hiddenArticleIds : []
    };
  } catch {
    return null;
  }
}

export async function fetchApiArticles() {
  const bundle = await fetchApiArticlesBundle();
  return bundle ? bundle.articles : null;
}

export async function fetchArchivePreviewApi(years = 2) {
  return requestAccountJson(`${API_BASE_URL}/admin/articles/archive-preview?years=${encodeURIComponent(years)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' }
  });
}

export async function archiveOldArticlesApi(years = 2) {
  return requestAccountJson(`${API_BASE_URL}/admin/articles/archive-old`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ years })
  });
}

export async function archiveArticleApi(id) {
  return requestAccountJson(`${API_BASE_URL}/admin/articles/${encodeURIComponent(id)}/archive`, {
    method: 'POST'
  });
}

export async function restoreArticleApi(id) {
  return requestAccountJson(`${API_BASE_URL}/admin/articles/${encodeURIComponent(id)}/restore`, {
    method: 'POST'
  });
}

export async function createApiArticle(articleData) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(articleData)
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function updateApiArticle(id, articleData) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/articles/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(articleData)
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function deleteApiArticle(id) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/articles/${id}`, {
      method: 'DELETE'
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteApiArticlesBulk(ids) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/articles/bulk-delete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids })
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ================= DPD BROADCASTS & ACCOUNTS =================
export async function fetchApiDpdBroadcasts() {
  try {
    const res = await fetch(`${API_BASE_URL}/dpd/broadcasts`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function changeDpdPasswordApi(dpdId, currentPassword, newPassword) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/dpd/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dpdId, currentPassword, newPassword })
    });
    const json = await res.json();
    return json;
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function changeMajelisPasswordApi(majelisId, currentPassword, newPassword) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/majelis/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ majelisId, currentPassword, newPassword })
    });
    const json = await res.json();
    return json;
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ================= ASPIRASI & LAYANAN UMAT =================
export async function submitAspirationApi(aspirationData) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/aspirasi`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(aspirationData)
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json?.success) {
      return {
        success: false,
        status: res.status,
        error: json?.error || 'Gagal mengirim aspirasi ke server.'
      };
    }
    return { success: true, data: json.data };
  } catch (err) {
    return {
      success: false,
      offline: true,
      error: err?.message || 'Server tidak dapat dihubungi.'
    };
  }
}

export async function fetchAspirationsApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/aspirasi`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

// ================= SYNC ALL =================
export async function syncAllApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/sync/all`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

// ================= SITE MODULES & MENU TITLES =================
export async function fetchSiteModulesApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/site-modules`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function updateSiteModulesApi(modules) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/site-modules`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(modules)
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function fetchMenuTitlesApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/menu-titles`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function updateMenuTitlesApi(titles) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/menu-titles`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(titles)
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function updateAspirationStatusApi(id, status) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/aspirasi/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

// ================= SITE MAINTENANCE MODE =================
export async function fetchMaintenanceApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/maintenance`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function updateMaintenanceApi(maintenanceData) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/maintenance`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(maintenanceData)
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

// ================= IP-BASED WEATHER =================
export async function fetchWeatherApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/weather`, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

// ================= WORLD BUDDHIST NEWS (AI CURATED) =================
export async function fetchWorldBuddhistNewsApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/world-buddhist-news`, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function updateWorldBuddhistNewsApi(newsList) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newsList)
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

// ── Trigger manual sync (hasil → antrian pending, bukan langsung terbit) ──
export async function syncWorldBuddhistNewsApi(triggeredBy = 'Admin Manual') {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ triggeredBy }),
      signal: AbortSignal.timeout(120000)
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: `Koneksi gagal: ${err.message}` };
  }
}

// ── Sumber RSS yang digunakan ─────────────────────────────────────────────
export async function fetchBuddhistNewsSourcesApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/world-buddhist-news/sources`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

// ── Status scheduler ──────────────────────────────────────────────────────
export async function fetchSchedulerStatusApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/world-buddhist-news/scheduler-status`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

// ── Pengaturan scheduler ──────────────────────────────────────────────────
export async function fetchWartaDuniaSettingsApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/world-buddhist-news/settings`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function updateWartaDuniaSettingsApi(settings) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ── Antrian Pending ───────────────────────────────────────────────────────
export async function fetchPendingBuddhistNewsApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/pending`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function approveBuddhistNewsApi(id, approvedBy = 'Admin') {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/approve/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approvedBy })
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function approveAllBuddhistNewsApi(approvedBy = 'Admin') {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/approve-all`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approvedBy })
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function rejectBuddhistNewsApi(id, rejectedBy = 'Admin') {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/reject/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rejectedBy })
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function deletePublishedBuddhistNewsApi(id) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/${id}`, { method: 'DELETE' });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function deletePendingBuddhistNewsApi(id) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/pending/${id}`, { method: 'DELETE' });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ── Captcha ───────────────────────────────────────────────────────────────────
export async function getCaptchaApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/captcha`);
    if (!res.ok) return { success: false, error: `HTTP ${res.status}` };
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ── Custom RSS Sources ────────────────────────────────────────────────────────
export async function fetchAllRssSourcesApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/world-buddhist-news/rss-sources`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.success ? data.data : [];
  } catch (err) {
    return [];
  }
}

export async function addCustomRssSourceApi(sourceData) {
  try {
    const payload = typeof sourceData === 'string' ? { feedUrl: sourceData } : sourceData;
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/rss-sources`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function previewRssSourceApi(feedUrl) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/rss-sources/preview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ feedUrl })
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function updateRssSourceApi(id, sourceData) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/rss-sources/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sourceData)
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function resetRssSourceApi(id) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/rss-sources/${encodeURIComponent(id)}/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function resetAllRssSourcesApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/rss-sources/reset-all`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function deleteCustomRssSourceApi(id) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/rss-sources/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}
export const deleteRssSourceApi = deleteCustomRssSourceApi;

export async function purgeAllRssSourcesAndArticlesApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/purge-all`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// -------------------------------------------------------------
// FRONTPAGE SETTINGS & SIDEBAR BANNER API
// -------------------------------------------------------------
export async function fetchFrontpageSettingsApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/frontpage`);
    const json = await res.json();
    return json.success ? json.data : null;
  } catch (err) {
    return null;
  }
}

export async function updateFrontpageSettingsApi(updates) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/frontpage`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// -------------------------------------------------------------
// TIPITAKA MODULE API SERVICES
// -------------------------------------------------------------
export async function fetchTipitakaSettingsApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/tipitaka/settings`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Gagal memuat pengaturan Tipitaka:', err.message);
    return null;
  }
}

export async function fetchTipitakaStatsApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/tipitaka/stats`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Gagal memuat statistik Tipitaka:', err.message);
    return null;
  }
}

export async function updateTipitakaSettingsApi(settings) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/tipitaka/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function clearTipitakaCacheApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/tipitaka/clear-cache`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ─── PUSAT REVISI & POSTING NASKAH TIPITAKA ─────────────────────────────────

export async function fetchAdminTipitakaSectionApi(uid) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/tipitaka/section/${encodeURIComponent(uid)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function updateAdminTipitakaSectionApi(uid, data) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/tipitaka/section/${encodeURIComponent(uid)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function createAdminTipitakaSectionApi(data) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/tipitaka/section`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function resetAdminTipitakaSectionApi(uid) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/tipitaka/section/${encodeURIComponent(uid)}`, {
      method: 'DELETE'
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function translateTipitakaSegmentApi(pali, context = '', engine = '', model = '') {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/tipitaka/translate-segment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pali, context, engine, model })
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function translateTipitakaBatchApi(items, context = '', engine = '', model = '') {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/tipitaka/translate-batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, context, engine, model })
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// Terjemahan Sekali Klik Publik untuk Tipiṭaka (Kamus Offline & NMT)
export async function translateTipitakaPublicSegmentApi(pali, context = '', engine = '', model = '') {
  try {
    const res = await fetch(`${API_BASE_URL}/tipitaka/translate-segment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pali, context, engine, model })
    });
    if (!res.ok) return { success: false, error: `HTTP ${res.status}` };
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function translateTipitakaPublicBatchApi(items, context = '', engine = '', model = '') {
  try {
    const res = await fetch(`${API_BASE_URL}/tipitaka/translate-batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, context, engine, model })
    });
    if (!res.ok) return { success: false, error: `HTTP ${res.status}` };
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// -------------------------------------------------------------
// GOOGLE DRIVE AUTOMATED BACKUP APIs (dppwalubi@gmail.com)
// -------------------------------------------------------------
export async function fetchGoogleDriveBackupStatusApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/backup/gdrive-status`);
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function saveGoogleDriveBackupConfigApi(config) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/backup/gdrive-config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function triggerGoogleDriveBackupSyncApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/backup/gdrive-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// -------------------------------------------------------------
// PEMBERITAHUAN PRATAYANG WHATSAPP KURASI ADMIN
// Penerima: Rusidi, Yoga, Dwipo
// -------------------------------------------------------------
export async function fetchCuratorWaConfigApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/curator-wa-config`);
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function saveCuratorWaConfigApi(config) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/curator-wa-config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function notifyCuratorWaApi(payload) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/curator-wa-notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ================= AUTO-POST & SOCIAL SHARE API =================
export async function fetchSocialShareConfigApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/social-share/config`);
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function saveSocialShareConfigApi(config) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/social-share/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function testSocialShareConnectionApi(platform, customConfig = {}) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/social-share/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform, customConfig })
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function broadcastArticleApi(articleId) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/social-share/broadcast/${articleId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ================= LOCAL SECURITY CHALLENGE & TURNSTILE CONFIG =================
export async function fetchSecurityChallengeApi(purpose = 'login') {
  try {
    const safePurpose = purpose === 'aspirasi' ? 'aspirasi' : 'login';
    const res = await fetch(
      `${API_BASE_URL}/security/challenge?purpose=${encodeURIComponent(safePurpose)}`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(5000)
      }
    );
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      return {
        success: false,
        error: errJson?.error || 'Gagal memuat tantangan keamanan dari server.'
      };
    }
    const json = await res.json().catch(() => ({}));
    if (!json?.success || !json?.data) {
      return {
        success: false,
        error: json?.error || 'Gagal memuat tantangan keamanan dari server.'
      };
    }
    return { success: true, data: json.data };
  } catch (err) {
    return {
      success: false,
      error: err?.message || 'Tidak dapat terhubung ke server verifikasi keamanan.'
    };
  }
}

export async function fetchPublicTurnstileConfigApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/turnstile-config`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(4000)
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function fetchAdminTurnstileConfigApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/turnstile-config`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(4000)
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function saveAdminTurnstileConfigApi(config) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/turnstile-config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json?.success) {
      return {
        success: false,
        status: res.status,
        error: json?.error || 'Gagal menyimpan konfigurasi keamanan ke server.'
      };
    }
    return { success: true, data: json.data, message: json.message };
  } catch (err) {
    return {
      success: false,
      offline: true,
      error: err?.message || 'Server tidak dapat dihubungi.'
    };
  }
}

// ================= UNIFIED ACCOUNT & RBAC MANAGEMENT (SUPER ADMIN) =================
async function requestAccountJson(url, options = {}) {
  try {
    const res = await secureFetch(url, options);
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json?.success) {
      return {
        success: false,
        status: res.status,
        error: json?.error || 'Permintaan pengelolaan akun gagal diproses server.'
      };
    }
    return json;
  } catch (err) {
    return {
      success: false,
      offline: true,
      error: err?.message || 'Server autentikasi tidak dapat dihubungi.'
    };
  }
}

export async function changeSelfPasswordApi(currentPassword, newPassword) {
  return requestAccountJson(`${API_BASE_URL}/auth/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword })
  });
}

export async function fetchStaffAccountsApi() {
  return requestAccountJson(`${API_BASE_URL}/admin/staff-accounts`, {
    method: 'GET',
    headers: { Accept: 'application/json' }
  });
}

export async function createStaffAccountApi(payload) {
  return requestAccountJson(`${API_BASE_URL}/admin/staff-accounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function updateStaffAccountApi(id, payload) {
  return requestAccountJson(`${API_BASE_URL}/admin/staff-accounts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function resetStaffAccountPasswordApi(id, newPassword) {
  return requestAccountJson(`${API_BASE_URL}/admin/staff-accounts/${encodeURIComponent(id)}/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ newPassword })
  });
}

export async function deleteStaffAccountApi(id) {
  return requestAccountJson(`${API_BASE_URL}/admin/staff-accounts/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
}

export async function fetchRolePermissionsApi() {
  return requestAccountJson(`${API_BASE_URL}/admin/role-permissions`, {
    method: 'GET',
    headers: { Accept: 'application/json' }
  });
}

export async function saveRolePermissionsApi(matrix) {
  return requestAccountJson(`${API_BASE_URL}/admin/role-permissions`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(matrix)
  });
}

export async function fetchDpdAccountsApi() {
  return requestAccountJson(`${API_BASE_URL}/admin/dpd-accounts`, {
    method: 'GET',
    headers: { Accept: 'application/json' }
  });
}

export async function saveDpdAccountApi(payload, existingId = null) {
  const url = existingId
    ? `${API_BASE_URL}/admin/dpd-accounts/${encodeURIComponent(existingId)}`
    : `${API_BASE_URL}/admin/dpd-accounts`;
  return requestAccountJson(url, {
    method: existingId ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function deleteDpdAccountApi(id) {
  return requestAccountJson(`${API_BASE_URL}/admin/dpd-accounts/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
}

export async function fetchMajelisAccountsApi() {
  return requestAccountJson(`${API_BASE_URL}/admin/majelis-accounts`, {
    method: 'GET',
    headers: { Accept: 'application/json' }
  });
}

export async function saveMajelisAccountApi(payload, existingId = null) {
  const url = existingId
    ? `${API_BASE_URL}/admin/majelis-accounts/${encodeURIComponent(existingId)}`
    : `${API_BASE_URL}/admin/majelis-accounts`;
  return requestAccountJson(url, {
    method: existingId ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function deleteMajelisAccountApi(id) {
  return requestAccountJson(`${API_BASE_URL}/admin/majelis-accounts/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
}

export async function impersonateAccountApi(targetType, targetId) {
  return requestAccountJson(`${API_BASE_URL}/admin/impersonate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ targetType, targetId })
  });
}

export async function resetAllAccountsApi(payload) {
  return requestAccountJson(`${API_BASE_URL}/admin/reset-all-accounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

// ================= SUPER ADMIN EMAIL OTP RESET & SETTINGS =================
export async function requestSuperAdminEmailResetApi(email) {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/superadmin/request-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json?.success) {
      return {
        success: false,
        status: res.status,
        code: json?.code,
        retryAfterSeconds: json?.retryAfterSeconds,
        error: json?.error || 'Gagal memproses permintaan reset kata sandi via email.'
      };
    }
    return json;
  } catch (err) {
    return {
      success: false,
      offline: true,
      error: err?.message || 'Tidak dapat terhubung ke server.'
    };
  }
}

export async function confirmSuperAdminEmailResetApi({ email, otp, newPassword }) {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/superadmin/confirm-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp, newPassword })
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json?.success) {
      return {
        success: false,
        status: res.status,
        error: json?.error || 'Verifikasi OTP atau reset kata sandi gagal.'
      };
    }
    return json;
  } catch (err) {
    return {
      success: false,
      offline: true,
      error: err?.message || 'Tidak dapat terhubung ke server.'
    };
  }
}

export async function fetchEmailSettingsApi() {
  return requestAccountJson(`${API_BASE_URL}/admin/email-settings`, {
    method: 'GET',
    headers: { Accept: 'application/json' }
  });
}

export async function saveEmailSettingsApi(payload) {
  return requestAccountJson(`${API_BASE_URL}/admin/email-settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function testEmailSettingsApi(testEmail) {
  return requestAccountJson(`${API_BASE_URL}/admin/email-settings/test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ testEmail })
  });
}


