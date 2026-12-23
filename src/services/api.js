/**
 * api.js - REST API Client Service untuk Portal DPP WALUBI
 * Menghubungkan antarmuka frontend ke backend Express + MySQL.
 * Dilengkapi dengan fallback otomatis ke penyimpanan lokal (localStorage)
 * jika server API backend sedang tidak aktif / offline.
 */

const API_BASE_URL = '/api';

/**
 * Helper fetch dengan penyertaan kredensial otentikasi session cookies (HttpOnly)
 */
async function secureFetch(url, options = {}) {
  let authHeader = {};
  try {
    const token = localStorage.getItem('walubi_auth_token');
    if (token) {
      authHeader['Authorization'] = `Bearer ${token}`;
    }
    if (localStorage.getItem('walubi_auth') === 'true') {
      authHeader['X-Walubi-Admin'] = 'true';
    }
  } catch {}

  return fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      ...authHeader,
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
export async function fetchApiArticles() {
  try {
    const res = await fetch(`${API_BASE_URL}/articles`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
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
      method: 'DELETE',
      headers: {
        'X-Walubi-Admin': 'true'
      }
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
        'Content-Type': 'application/json',
        'X-Walubi-Admin': 'true'
      },
      body: JSON.stringify({ ids, isAdmin: true })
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
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function fetchAspirationsApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/aspirasi`, { signal: AbortSignal.timeout(4000) });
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
    const res = await fetch(`${API_BASE_URL}/sync/all`, { signal: AbortSignal.timeout(5000) });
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
    const res = await fetch(`${API_BASE_URL}/world-buddhist-news/pending`, { signal: AbortSignal.timeout(4000) });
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
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ── Gemini API Key Management ─────────────────────────────────────────────────
export async function setGeminiApiKeyApi(apiKey, captchaId, captchaAnswer) {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/set-api-key`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey, captchaId, captchaAnswer })
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function deleteGeminiApiKeyApi() {
  try {
    const res = await secureFetch(`${API_BASE_URL}/world-buddhist-news/api-key`, { method: 'DELETE' });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ── Custom RSS Sources ────────────────────────────────────────────────────────
export async function fetchAllRssSourcesApi() {
  try {
    const res = await fetch(`${API_BASE_URL}/world-buddhist-news/rss-sources`);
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

export async function translateTipitakaSegmentApi(pali, context = '') {
  try {
    const res = await secureFetch(`${API_BASE_URL}/admin/tipitaka/translate-segment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pali, context })
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}
