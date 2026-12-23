/**
 * WartaDuniaTab.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Panel Admin — Artikel Buddhis (Pusat Kendali Artikel & Berita Buddhis Dunia)
 * Kelola berita Buddhis internasional: scheduler, pending queue, terbit, settings
 * ─────────────────────────────────────────────────────────────────────────────
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  Globe, Sparkles, Bot, RefreshCw, CheckCircle2, XCircle,
  Clock, Newspaper, Trash2, Eye, Calendar, ChevronRight,
  Zap, Shield, Settings, AlertTriangle, ToggleLeft, ToggleRight,
  ExternalLink, Info, Download, Play, Square, Hash, Layers,
  Check, X as XIcon, Bell, Key, Lock, Plus, Star, Rss, BookOpen, FileText,
  Edit3, RotateCcw, Save
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import {
  syncWorldBuddhistNewsApi,
  fetchPendingBuddhistNewsApi,
  fetchWorldBuddhistNewsApi,
  fetchSchedulerStatusApi,
  fetchWartaDuniaSettingsApi,
  updateWartaDuniaSettingsApi,
  approveBuddhistNewsApi,
  approveAllBuddhistNewsApi,
  rejectBuddhistNewsApi,
  deletePublishedBuddhistNewsApi,
  deletePendingBuddhistNewsApi,
  getCaptchaApi,
  setGeminiApiKeyApi,
  deleteGeminiApiKeyApi,
  fetchAllRssSourcesApi,
  addCustomRssSourceApi,
  updateRssSourceApi,
  resetRssSourceApi,
  deleteCustomRssSourceApi,
  resetAllRssSourcesApi,
  purgeAllRssSourcesAndArticlesApi
} from '../../../services/api';

// ── Helper ────────────────────────────────────────────────────────────────────
function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }) + ' WIB';
  } catch { return iso; }
}

function timeAgo(iso) {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'baru saja';
  if (m < 60) return `${m} mnt lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [msg, onClose]);
  const colors = {
    success: 'bg-emerald-600',
    error:   'bg-red-600',
    warning: 'bg-amber-500',
    info:    'bg-blue-600'
  };
  return (
    <div className={`fixed bottom-6 right-6 z-[99999] flex items-start gap-3 px-4 py-3 rounded-2xl text-white text-sm font-bold shadow-2xl max-w-sm animate-in slide-in-from-bottom-4 duration-200 ${colors[type] || colors.info}`}>
      {type === 'success' && <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />}
      {type === 'error'   && <XCircle      className="w-5 h-5 shrink-0 mt-0.5" />}
      {type === 'warning' && <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />}
      {type === 'info'    && <Info          className="w-5 h-5 shrink-0 mt-0.5" />}
      <span className="leading-snug">{msg}</span>
      <button type="button" onClick={onClose} className="ml-1 opacity-70 hover:opacity-100 cursor-pointer shrink-0">
        <XIcon className="w-4 h-4" />
      </button>
    </div>
  );
}

// ── Kartu Artikel (Pending / Published) ───────────────────────────────────────
function ArticleCard({ item, mode, onApprove, onReject, onDelete, onDeletePending, loading }) {
  const [showFullContent, setShowFullContent] = useState(false);

  return (
    <div className={`bg-white rounded-2xl border overflow-hidden flex flex-col transition-all hover:shadow-md ${
      mode === 'pending' ? 'border-amber-200 hover:border-amber-300' : 'border-gray-200 hover:border-blue-200'
    }`}>
      {/* Gambar */}
      {item.image && (
        <div className="relative h-36 overflow-hidden bg-gray-100 shrink-0">
          <img src={item.image} alt={item.title} className="w-full h-full object-cover" loading="lazy"
            onError={e => { e.currentTarget.style.display = 'none'; }} />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/70 via-transparent to-transparent" />
          <div className="absolute top-2 left-2 flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-black/60 text-white backdrop-blur-sm flex items-center gap-1">
              <span>{item.flag}</span><span>{item.country}</span>
            </span>
            {mode === 'pending' && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white">
                PENDING
              </span>
            )}
            {mode === 'published' && item.isLiveFetched && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-500 text-white flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping inline-block" />LIVE
              </span>
            )}
          </div>
          <div className="absolute bottom-2 right-2">
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-600/80 text-white backdrop-blur-sm">
              {item.category}
            </span>
          </div>
        </div>
      )}

      {/* Body */}
      <div className="p-3.5 flex-1 space-y-2">
        <h4 className="font-black text-sm text-gray-900 leading-snug line-clamp-2">{item.title}</h4>
        {item.originalTitle && item.originalTitle !== item.title && (
          <p className="text-[10px] text-gray-400 italic line-clamp-1">"{item.originalTitle}"</p>
        )}
        <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{item.summary}</p>

        {/* Toggle Seluruh Isi Berita */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowFullContent(v => !v)}
            className="text-[10px] text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 cursor-pointer"
          >
            <BookOpen className="w-3 h-3" />
            <span>{showFullContent ? 'Tutup Isi Berita Lengkap' : 'Lihat Seluruh Isi Berita'}</span>
          </button>

          {showFullContent && (
            <div className="mt-2.5 p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-800 space-y-2 max-h-64 overflow-y-auto">
              {item.aiAnalysis && (
                <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                  <strong className="block mb-0.5 font-black">Analisis:</strong>
                  {item.aiAnalysis}
                </div>
              )}
              <div className="space-y-1.5">
                <strong className="block text-[11px] font-black text-gray-700">Seluruh Isi Berita:</strong>
                {(item.content || item.summary || '')
                  .split(/\n\s*\n/)
                  .map((p, idx) => (
                    <p key={idx} className="leading-relaxed">{p.trim()}</p>
                  ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-500 pt-1">
          <span className="flex items-center gap-1"><Globe className="w-3 h-3 text-blue-400" />{item.shortSource || item.source?.split('&')[0].trim()}</span>
          <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-gray-400" />{item.date || '—'}</span>
          {mode === 'pending' && item.fetchedAt && (
            <span className="text-amber-600 font-semibold flex items-center gap-1">
              <Clock className="w-3 h-3" />{timeAgo(item.fetchedAt)}
            </span>
          )}
          {mode === 'published' && item.publishedAt && (
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />{timeAgo(item.publishedAt)}
            </span>
          )}
        </div>
      </div>

      {/* Footer Aksi */}
      <div className={`px-3.5 py-2.5 border-t flex items-center justify-between gap-2 ${
        mode === 'pending' ? 'bg-amber-50/50 border-amber-100' : 'bg-gray-50/60 border-gray-100'
      }`}>
        {item.sourceUrl && (
          <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer"
            className="text-[10px] text-blue-600 hover:underline flex items-center gap-0.5 font-semibold">
            <ExternalLink className="w-3 h-3" />Sumber
          </a>
        )}

        <div className="flex items-center gap-1.5 ml-auto">
          {mode === 'pending' && (
            <>
              <button
                type="button"
                onClick={() => onDeletePending ? onDeletePending(item.id) : onReject(item.id)}
                disabled={loading}
                title="Hapus permanen artikel ini dari antrian"
                className="px-2 py-1.5 rounded-lg text-xs font-black bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-red-700 border border-gray-200 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Hapus</span>
              </button>
              <button
                type="button"
                onClick={() => onReject(item.id)}
                disabled={loading}
                className="px-2.5 py-1.5 rounded-lg text-xs font-black bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <XCircle className="w-3.5 h-3.5" /><span>Tolak</span>
              </button>
              <button
                type="button"
                onClick={() => onApprove(item.id)}
                disabled={loading}
                className="px-2.5 py-1.5 rounded-lg text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50 shadow-sm"
              >
                {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>Terbitkan</span>
              </button>
            </>
          )}
          {mode === 'published' && (
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              disabled={loading}
              className="px-2.5 py-1.5 rounded-lg text-xs font-black bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" /><span>Hapus</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── MAIN COMPONENT ────────────────────────────────────────────────────────────
export default function WartaDuniaTab({ currentUser }) {
  const {
    publishWorldNewsArticle,
    publishWorldNewsArticles,
    removeWorldNewsArticle
  } = useAdmin();

  const [pendingNews,   setPendingNews]   = useState([]);
  const [publishedNews, setPublishedNews] = useState([]);
  const [schedulerStatus, setSchedulerStatus] = useState(null);
  const [settings, setSettings]   = useState({ intervalHours: 6, autoEnabled: true, maxArticles: 30, maxPerSync: 12 });
  const [settingsDraft, setSettingsDraft] = useState(null); // null = tidak sedang edit
  const [isSyncing,     setIsSyncing]     = useState(false);
  const [loadingIds,    setLoadingIds]    = useState(new Set());
  const [isApprovingAll, setIsApprovingAll] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeSection, setActiveSection] = useState('pending'); // pending | published | settings | sources
  const [serverOnline, setServerOnline] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);

  // ── State: API Key & Captcha ──────────────────────────────────────────────
  const [captcha, setCaptcha] = useState(null);           // { id, question }
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isLoadingCaptcha, setIsLoadingCaptcha] = useState(false);
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [isDeletingKey, setIsDeletingKey] = useState(false);
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);

  // ── State: RSS Sources ────────────────────────────────────────────────────
  const [allSources, setAllSources] = useState([]);
  const [isLoadingSources, setIsLoadingSources] = useState(false);
  const [newSource, setNewSource] = useState({ name: '', feedUrl: '', url: '', country: '', flag: '', region: '' });
  const [isAddingSource, setIsAddingSource] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSource, setEditingSource] = useState(null);
  const [isSavingEditSource, setIsSavingEditSource] = useState(false);
  const [isResettingSource, setIsResettingSource] = useState(false);
  const [loadingSourceId, setLoadingSourceId] = useState(null);
  const [deletingSourceId, setDeletingSourceId] = useState(null);
  const [isResettingAll, setIsResettingAll] = useState(false);
  const [isPurgingAll, setIsPurgingAll] = useState(false);

  const adminName = currentUser?.username || currentUser?.name || 'Admin';

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  // ── Load semua data ───────────────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    try {
      const [pending, published, status, cfg] = await Promise.all([
        fetchPendingBuddhistNewsApi(),
        fetchWorldBuddhistNewsApi(),
        fetchSchedulerStatusApi(),
        fetchWartaDuniaSettingsApi()
      ]);
      if (pending   !== null) setPendingNews(pending || []);
      if (published !== null) setPublishedNews(published || []);
      if (status    !== null) { setSchedulerStatus(status); setServerOnline(true); }
      else setServerOnline(false);
      if (cfg !== null) {
        setSettings(cfg);
        setSettingsDraft(null);
      }
      setLastRefresh(new Date());
    } catch {
      setServerOnline(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
    const interval = setInterval(loadAll, 30000); // refresh setiap 30 detik
    return () => clearInterval(interval);
  }, [loadAll]);

  // ── Sync Manual ──────────────────────────────────────────────────────────
  const handleSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    showToast('Mengambil berita dari 6 situs Buddhis internasional...', 'info');
    try {
      const result = await syncWorldBuddhistNewsApi(adminName);
      if (result.success) {
        showToast(result.message || 'Sinkronisasi selesai!', 'success');
        await loadAll();
        setActiveSection('pending');
      } else {
        showToast(result.error || 'Gagal sinkronisasi.', 'error');
        setServerOnline(false);
      }
    } catch (err) {
      showToast(`Error: ${err.message}`, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // ── Approve / Reject / Delete ─────────────────────────────────────────────
  const handleApprove = async (id) => {
    const itemToApprove = pendingNews.find(n => n.id === id);
    setLoadingIds(prev => new Set(prev).add(id));
    try {
      const res = await approveBuddhistNewsApi(id, adminName);
      if (res.success) {
        showToast('Artikel berhasil disetujui & otomatis tayang di Berita Terbaru Beranda! 🎉', 'success');
        setPendingNews(p => p.filter(n => n.id !== id));
        const approvedObj = res.portalArticle || res.data || { ...itemToApprove, status: 'published', publishedAt: new Date().toISOString() };
        setPublishedNews(prev => [approvedObj, ...prev.filter(x => x.id !== id)]);

        // Pasang otomatis ke Berita Terbaru dan Slider 5 Berita Utama
        if (publishWorldNewsArticle) {
          publishWorldNewsArticle(approvedObj);
        }

        // Segera alihkan tampilan ke daftar artikel yang telah terbit
        setActiveSection('published');
        await loadAll();
      } else showToast(res.error || 'Gagal menerbitkan.', 'error');
    } finally {
      setLoadingIds(prev => { const s = new Set(prev); s.delete(id); return s; });
    }
  };

  const handleDeletePending = async (id) => {
    if (!window.confirm('Hapus artikel ini secara permanen dari antrian?')) return;
    setLoadingIds(prev => new Set(prev).add(id));
    try {
      const res = await deletePendingBuddhistNewsApi(id);
      if (res.success) {
        showToast('Artikel dihapus dari antrian.', 'success');
        setPendingNews(p => p.filter(n => n.id !== id));
      } else showToast(res.error || 'Gagal menghapus.', 'error');
    } finally {
      setLoadingIds(prev => { const s = new Set(prev); s.delete(id); return s; });
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Tolak dan hapus artikel ini dari antrian?')) return;
    setLoadingIds(prev => new Set(prev).add(id));
    try {
      const res = await rejectBuddhistNewsApi(id, adminName);
      if (res.success) {
        showToast('Artikel ditolak.', 'warning');
        setPendingNews(p => p.filter(n => n.id !== id));
      } else showToast(res.error || 'Gagal menolak.', 'error');
    } finally {
      setLoadingIds(prev => { const s = new Set(prev); s.delete(id); return s; });
    }
  };

  const handleApproveAll = async () => {
    if (!window.confirm(`Terbitkan semua ${pendingNews.length} artikel sekaligus? Artikel akan langsung terpasang otomatis di Berita Terbaru Beranda.`)) return;
    setIsApprovingAll(true);
    try {
      const pendingSnapshot = [...pendingNews];
      const res = await approveAllBuddhistNewsApi(adminName);
      if (res.success) {
        showToast(res.message || `${res.addedCount} artikel diterbitkan & tayang di Beranda! 🎉`, 'success');
        setPendingNews([]);

        // Pasang semua artikel yang disetujui otomatis ke Berita Terbaru Beranda
        if (publishWorldNewsArticles) {
          publishWorldNewsArticles(res.portalArticles || pendingSnapshot);
        }

        await loadAll();
        setActiveSection('published');
      } else showToast(res.error || 'Gagal.', 'error');
    } finally {
      setIsApprovingAll(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus artikel ini dari daftar berita terbit?')) return;
    setLoadingIds(prev => new Set(prev).add(id));
    try {
      const res = await deletePublishedBuddhistNewsApi(id);
      if (res.success) {
        showToast('Artikel dihapus dari daftar terbit dan Beranda.', 'warning');
        setPublishedNews(p => p.filter(n => n.id !== id));
        if (removeWorldNewsArticle) {
          removeWorldNewsArticle(id);
        }
      } else showToast(res.error || 'Gagal menghapus.', 'error');
    } finally {
      setLoadingIds(prev => { const s = new Set(prev); s.delete(id); return s; });
    }
  };

  // ── Simpan Pengaturan ─────────────────────────────────────────────────────
  const handleSaveSettings = async () => {
    if (!settingsDraft) return;
    setIsSavingSettings(true);
    try {
      const res = await updateWartaDuniaSettingsApi(settingsDraft);
      if (res.success) {
        showToast('Pengaturan berhasil disimpan!', 'success');
        setSettings(settingsDraft);
        setSettingsDraft(null);
        await loadAll();
      } else showToast(res.error || 'Gagal menyimpan.', 'error');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const draft = settingsDraft || settings;

  // ── Load RSS Sources ──────────────────────────────────────────────────────
  const loadSources = useCallback(async () => {
    setIsLoadingSources(true);
    try {
      const data = await fetchAllRssSourcesApi();
      setAllSources(Array.isArray(data) ? data : []);
    } finally {
      setIsLoadingSources(false);
    }
  }, []);

  // Muat sources ketika tab Sources aktif
  useEffect(() => {
    if (activeSection === 'sources') loadSources();
  }, [activeSection, loadSources]);

  // ── Captcha: muat captcha baru ────────────────────────────────────────────
  const loadCaptcha = useCallback(async () => {
    setIsLoadingCaptcha(true);
    setCaptchaAnswer('');
    try {
      const res = await getCaptchaApi();
      if (res.success) setCaptcha(res.data);
      else showToast('Gagal memuat captcha.', 'error');
    } finally {
      setIsLoadingCaptcha(false);
    }
  }, []);

  // Muat captcha ketika form API key ditampilkan
  useEffect(() => {
    if (showApiKeyInput) loadCaptcha();
  }, [showApiKeyInput, loadCaptcha]);

  // ── Simpan Gemini API Key ─────────────────────────────────────────────────
  const handleSaveApiKey = async () => {
    if (!apiKeyInput.trim()) return showToast('Masukkan API Key terlebih dahulu.', 'error');
    if (!captcha?.id)        return showToast('Captcha belum dimuat. Coba lagi.', 'error');
    if (!captchaAnswer.trim()) return showToast('Jawab captcha terlebih dahulu.', 'error');
    setIsSavingKey(true);
    try {
      const res = await setGeminiApiKeyApi(apiKeyInput.trim(), captcha.id, captchaAnswer.trim());
      if (res.success) {
        showToast(`API Key berhasil disimpan! (${res.masked})`, 'success');
        setApiKeyInput('');
        setCaptchaAnswer('');
        setCaptcha(null);
        setShowApiKeyInput(false);
        await loadAll(); // refresh agar geminiKeySet ter-update
      } else {
        showToast(res.error || 'Gagal menyimpan.', 'error');
        loadCaptcha(); // refresh captcha setelah gagal
      }
    } finally {
      setIsSavingKey(false);
    }
  };

  // ── Hapus Gemini API Key ──────────────────────────────────────────────────
  const handleDeleteApiKey = async () => {
    if (!window.confirm('Hapus Gemini API Key? Terjemahan AI akan berhenti bekerja.')) return;
    setIsDeletingKey(true);
    try {
      const res = await deleteGeminiApiKeyApi();
      if (res.success) {
        showToast('API Key berhasil dihapus.', 'warning');
        await loadAll();
      } else showToast(res.error || 'Gagal menghapus.', 'error');
    } finally {
      setIsDeletingKey(false);
    }
  };

  // ── Tambah RSS Source Kustom ──────────────────────────────────────────────
  const handleAddSource = async () => {
    if (!newSource.feedUrl.trim()) return showToast('Tautan URL Feed RSS wajib diisi.', 'error');
    setIsAddingSource(true);
    try {
      const res = await addCustomRssSourceApi(newSource);
      if (res.success) {
        showToast(res.message || `Sumber "${res.data.name}" berhasil dideteksi dan ditambahkan!`, 'success');
        setNewSource({ name: '', feedUrl: '', url: '', country: '', flag: '', region: '' });
        setShowAddForm(false);
        await loadSources();
      } else showToast(res.error || 'Gagal menambahkan sumber.', 'error');
    } finally {
      setIsAddingSource(false);
    }
  };

  // ── Edit Pengaturan Sumber RSS (Bawaan & Kustom) ─────────────────────────
  const handleOpenEditSource = (source) => {
    setEditingSource({
      id: source.id,
      name: source.name || '',
      originalName: source.originalName || source.name || '',
      feedUrl: source.feedUrl || source.url || '',
      url: source.url || source.sourceUrl || '',
      sourceUrl: source.sourceUrl || source.url || '',
      country: source.country || 'Global',
      flag: source.flag || '🌍',
      region: source.region || 'Global',
      isActive: source.isActive !== false,
      isBuiltIn: !!source.isBuiltIn,
      isCustom: !!source.isCustom,
      hasOverride: !!source.hasOverride
    });
  };

  const handleCloseEditSource = () => {
    setEditingSource(null);
  };

  const handleSaveEditSource = async () => {
    if (!editingSource) return;
    if (!editingSource.feedUrl?.trim()) return showToast('Tautan URL Feed RSS tidak boleh kosong.', 'error');
    if (!editingSource.name?.trim()) return showToast('Nama media/sumber tidak boleh kosong.', 'error');

    setIsSavingEditSource(true);
    try {
      const res = await updateRssSourceApi(editingSource.id, editingSource);
      if (res.success) {
        showToast(res.message || 'Pengaturan sumber RSS berhasil disimpan!', 'success');
        setEditingSource(null);
        await loadSources();
      } else {
        showToast(res.error || 'Gagal menyimpan pengaturan sumber.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSavingEditSource(false);
    }
  };

  const handleResetSource = async (id) => {
    if (!window.confirm('Kembalikan sumber ini ke setelan awal bawaan sistem?')) return;
    setIsResettingSource(true);
    try {
      const res = await resetRssSourceApi(id);
      if (res.success) {
        showToast(res.message || 'Sumber berhasil di-reset ke setelan awal bawaan.', 'success');
        setEditingSource(null);
        await loadSources();
      } else {
        showToast(res.error || 'Gagal mereset sumber.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsResettingSource(false);
    }
  };

  const handleToggleSourceStatus = async (src) => {
    const nextActive = src.isActive === false ? true : false;
    setLoadingSourceId(src.id);
    try {
      const res = await updateRssSourceApi(src.id, { ...src, isActive: nextActive });
      if (res.success) {
        setAllSources(prev => prev.map(s => s.id === src.id ? { ...s, isActive: nextActive } : s));
        showToast(`Sumber "${src.name}" sekarang ${nextActive ? 'Aktif' : 'Nonaktif'}.`, nextActive ? 'success' : 'warning');
      } else {
        showToast(res.error || 'Gagal mengubah status sumber.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingSourceId(null);
    }
  };

  const handleDeleteSource = async (id, name, isBuiltIn) => {
    const confirmMsg = isBuiltIn
      ? `Hapus sumber bawaan "${name}" dari daftar aktif?\n\n(Catatan: Anda dapat memulihkannya kembali kapan saja melalui tombol "Pulihkan Sumber Bawaan").`
      : `Hapus sumber berita RSS "${name}" secara permanen?`;

    if (!window.confirm(confirmMsg)) return;

    setDeletingSourceId(id);
    try {
      const res = await deleteCustomRssSourceApi(id);
      if (res.success) {
        showToast(res.message || `Sumber RSS "${name}" berhasil dihapus.`, 'success');
        await loadSources();
      } else {
        showToast(res.error || 'Gagal menghapus sumber RSS.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeletingSourceId(null);
    }
  };

  const handleResetAllSources = async () => {
    if (!window.confirm('Pulihkan semua sumber bawaan sistem yang dihapus atau dimodifikasi kembali ke kondisi awal default?')) return;
    setIsResettingAll(true);
    try {
      const res = await resetAllRssSourcesApi();
      if (res.success) {
        showToast(res.message || 'Semua sumber bawaan berhasil dipulihkan!', 'success');
        await loadSources();
      } else {
        showToast(res.error || 'Gagal memulihkan sumber bawaan.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsResettingAll(false);
    }
  };

  const handlePurgeAllSourcesAndArticles = async () => {
    if (!window.confirm('PERINGATAN:\n\nApakah Anda yakin ingin menghapus SELURUH sumber RSS (bawaan & kustom) sekaligus menghapus SELURUH artikel yang telah diposting oleh sumber RSS tersebut dalam proyek ini?')) return;
    setIsPurgingAll(true);
    try {
      const res = await purgeAllRssSourcesAndArticlesApi();
      if (res.success) {
        showToast(res.message || 'Seluruh sumber RSS dan artikel terkait berhasil dihapus.', 'success');
        try {
          localStorage.removeItem('walubi_world_buddhist_news');
        } catch {}
        await Promise.all([loadSources(), loadAll()]);
      } else {
        showToast(res.error || 'Gagal menghapus seluruh sumber dan artikel.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsPurgingAll(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* Toast */}
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-[#0a1931] via-[#102a5c] to-[#071329] rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 bottom-0 w-48 h-48 opacity-5 pointer-events-none">
          <Globe className="w-full h-full" />
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-gray-950 flex items-center gap-1 uppercase">
                <Shield className="w-3 h-3" /> Admin Only
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${
                serverOnline ? 'border-emerald-400/50 text-emerald-300 bg-emerald-400/10' : 'border-red-400/50 text-red-300 bg-red-400/10'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${serverOnline ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
                {serverOnline ? 'Server Online' : 'Server Offline'}
              </span>
              {schedulerStatus?.autoEnabled && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-blue-400/50 text-blue-200 bg-blue-400/10 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Auto-Scheduler Aktif
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black flex items-center gap-2">
              <Globe className="w-6 h-6 text-amber-400" />
              Artikel Buddhis — Pusat Kendali
            </h2>
            <p className="text-xs text-blue-200/80 max-w-xl leading-relaxed">
              Kelola pengambilan artikel Buddhis internasional secara otomatis, terjemahkan ke Bahasa Indonesia EYD, validasi sebelum tayang, dan atur seluruh pengaturan sistem.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSync}
            disabled={isSyncing || !serverOnline}
            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-black text-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-lg shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Mengambil Berita...' : '🌐 Ambil Berita Sekarang'}</span>
          </button>
        </div>
      </div>

      {/* ── Status Bar ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: 'Menunggu Persetujuan',
            value: pendingNews.length,
            icon: Bell,
            color: pendingNews.length > 0 ? 'amber' : 'gray',
            sub: pendingNews.length > 0 ? 'Perlu divalidasi' : 'Antrian kosong'
          },
          {
            label: 'Berita Terbit',
            value: publishedNews.length,
            icon: Newspaper,
            color: 'blue',
            sub: 'Tampil di website'
          },
          {
            label: 'Update Berikutnya',
            value: schedulerStatus?.autoEnabled && schedulerStatus?.nextSync
              ? formatDateTime(schedulerStatus.nextSync).split(',')[1]?.trim() || '—'
              : 'Nonaktif',
            icon: Clock,
            color: 'emerald',
            sub: `Interval: ${schedulerStatus?.intervalHours || settings.intervalHours} jam`
          },
          {
            label: 'Terakhir Sync',
            value: schedulerStatus?.lastSync ? timeAgo(schedulerStatus.lastSync) : 'Belum pernah',
            icon: CheckCircle2,
            color: 'purple',
            sub: schedulerStatus?.lastSync ? formatDateTime(schedulerStatus.lastSync).split(',')[0] : '—'
          }
        ].map(({ label, value, icon: Icon, color, sub }) => {
          const colors = {
            amber:  'bg-amber-50  border-amber-200  text-amber-700',
            blue:   'bg-blue-50   border-blue-200   text-blue-700',
            emerald:'bg-emerald-50 border-emerald-200 text-emerald-700',
            purple: 'bg-purple-50 border-purple-200 text-purple-700',
            gray:   'bg-gray-50   border-gray-200   text-gray-500'
          };
          return (
            <div key={label} className={`p-4 rounded-2xl border flex flex-col gap-2 ${colors[color]}`}>
              <div className="flex items-center justify-between">
                <Icon className="w-4 h-4 opacity-70" />
                {color === 'amber' && pendingNews.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                )}
              </div>
              <div>
                <p className="text-xl font-black leading-none">{value}</p>
                <p className="text-[10px] font-bold mt-0.5 opacity-80">{label}</p>
                <p className="text-[9px] opacity-60 mt-0.5">{sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Tab Navigasi ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-gray-200 overflow-x-auto pb-px">
        {[
          { id: 'pending',   label: 'Antrian Pending',  icon: Bell,      badge: pendingNews.length > 0 ? pendingNews.length : null },
          { id: 'published', label: 'Berita Terbit',    icon: Newspaper, badge: publishedNews.length },
          { id: 'settings',  label: 'Pengaturan',       icon: Settings,  badge: null },
          { id: 'sources',   label: 'Sumber RSS',       icon: Globe,     badge: null }
        ].map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            onClick={() => setActiveSection(id)}
            className={`px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 border-b-2 cursor-pointer ${
              activeSection === id
                ? 'border-blue-700 text-blue-700 bg-blue-50'
                : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
            {badge !== null && badge !== undefined && (
              <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-black ${
                activeSection === id
                  ? 'bg-blue-700 text-white'
                  : id === 'pending' && badge > 0
                    ? 'bg-amber-500 text-white animate-pulse'
                    : 'bg-gray-200 text-gray-700'
              }`}>{badge}</span>
            )}
          </button>
        ))}
        <div className="ml-auto shrink-0">
          <button
            onClick={loadAll}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
            title="Refresh data"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          {lastRefresh && (
            <span className="text-[9px] text-gray-400 ml-1">
              {timeAgo(lastRefresh.toISOString())}
            </span>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* SECTION: PENDING QUEUE                                        */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {activeSection === 'pending' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h3 className="font-black text-gray-900 flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-500" />
                Antrian Menunggu Persetujuan
                {pendingNews.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-black bg-amber-100 text-amber-800">
                    {pendingNews.length} artikel
                  </span>
                )}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Artikel yang diambil dari internet dan menunggu validasi admin sebelum tampil di website.
              </p>
            </div>
            {pendingNews.length > 1 && (
              <button
                onClick={handleApproveAll}
                disabled={isApprovingAll}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shadow-sm"
              >
                {isApprovingAll
                  ? <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Memproses...</>
                  : <><CheckCircle2 className="w-3.5 h-3.5" /> Terbitkan Semua ({pendingNews.length})</>}
              </button>
            )}
          </div>

          {pendingNews.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-white rounded-2xl border border-dashed border-gray-200">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto">
                <Bell className="w-8 h-8 text-gray-300" />
              </div>
              <div>
                <p className="font-bold text-gray-500">Tidak ada artikel menunggu persetujuan</p>
                <p className="text-xs text-gray-400 mt-1">Klik "Ambil Berita Sekarang" untuk mengambil berita terbaru dari internet.</p>
              </div>
              <button
                onClick={handleSync}
                disabled={isSyncing || !serverOnline}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Mengambil...' : 'Ambil Berita Sekarang'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {pendingNews.map(item => (
                <ArticleCard
                  key={item.id}
                  item={item}
                  mode="pending"
                  onApprove={handleApprove}
                  onReject={handleReject}
                  onDeletePending={handleDeletePending}
                  loading={loadingIds.has(item.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* SECTION: PUBLISHED                                             */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {activeSection === 'published' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h3 className="font-black text-gray-900 flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-blue-600" />
                Berita Terbit
                <span className="px-2 py-0.5 rounded-full text-xs font-black bg-blue-100 text-blue-800">
                  {publishedNews.length} artikel
                </span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Artikel yang sudah disetujui dan tampil di rubrik <strong>Artikel Buddhis</strong>.
              </p>
            </div>
          </div>

          {publishedNews.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-white rounded-2xl border border-dashed border-gray-200">
              <Newspaper className="w-12 h-12 text-gray-300 mx-auto" />
              <p className="font-bold text-gray-500">Belum ada berita yang diterbitkan.</p>
              <p className="text-xs text-gray-400">Setujui artikel dari antrian pending untuk menampilkannya di website.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {publishedNews.map(item => (
                <ArticleCard
                  key={item.id}
                  item={item}
                  mode="published"
                  onDelete={handleDelete}
                  loading={loadingIds.has(item.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* SECTION: SETTINGS                                              */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {activeSection === 'settings' && (
        <div className="space-y-5">
          <div>
            <h3 className="font-black text-gray-900 flex items-center gap-2">
              <Settings className="w-5 h-5 text-gray-600" /> Pengaturan Sistem
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">Konfigurasi Gemini API Key, auto-scheduler, dan jumlah artikel.</p>
          </div>

          {/* ── Bagian: Gemini API Key ── */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="p-5 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  schedulerStatus?.geminiKeySet ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                }`}>
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-black text-sm text-gray-900">Gemini AI API Key</p>
                  <p className="text-xs text-gray-500 mt-0.5 max-w-sm">
                    Diperlukan untuk menerjemahkan berita ke Bahasa Indonesia EYD. Tanpa API Key, berita tampil dalam bahasa Inggris asli.
                  </p>
                  {schedulerStatus?.geminiKeyMasked && (
                    <p className="text-xs text-emerald-700 font-mono mt-1 bg-emerald-50 px-2 py-0.5 rounded-lg inline-block">
                      🔑 {schedulerStatus.geminiKeyMasked}
                    </p>
                  )}
                  <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline font-semibold mt-1 inline-flex items-center gap-1">
                    <ExternalLink className="w-3 h-3" /> Dapatkan gratis di aistudio.google.com
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`px-3 py-1 rounded-full text-xs font-black ${
                  schedulerStatus?.geminiKeySet
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-red-100 text-red-700'
                }`}>
                  {schedulerStatus?.geminiKeySet ? '✓ Aktif' : '✗ Belum Diisi'}
                </span>
                {schedulerStatus?.geminiKeySet ? (
                  <button
                    onClick={handleDeleteApiKey}
                    disabled={isDeletingKey}
                    className="px-3 py-1.5 rounded-xl text-xs font-black bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {isDeletingKey ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                    Hapus Key
                  </button>
                ) : (
                  <button
                    onClick={() => setShowApiKeyInput(v => !v)}
                    className="px-3 py-1.5 rounded-xl text-xs font-black bg-blue-700 hover:bg-blue-800 text-white transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Key className="w-3.5 h-3.5" />
                    {showApiKeyInput ? 'Batal' : 'Pasang Key'}
                  </button>
                )}
              </div>
            </div>

            {/* Form Input API Key + Captcha */}
            {showApiKeyInput && !schedulerStatus?.geminiKeySet && (
              <div className="border-t border-gray-100 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 space-y-4">
                <p className="text-xs font-black text-gray-700 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-blue-600" /> Masukkan Gemini API Key dengan Verifikasi Captcha
                </p>

                {/* Input API Key */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600">Gemini API Key</label>
                  <input
                    type="password"
                    value={apiKeyInput}
                    onChange={e => setApiKeyInput(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    autoComplete="off"
                  />
                  <p className="text-[10px] text-gray-400">Harus diawali dengan <code>AIza</code>. Key disimpan terenkripsi dan tidak pernah ditampilkan di frontend.</p>
                </div>

                {/* Captcha */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-600 flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-blue-600" /> Verifikasi Captcha (Keamanan)
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 px-4 py-3 rounded-xl bg-white border-2 border-blue-200 text-center">
                      {isLoadingCaptcha ? (
                        <RefreshCw className="w-5 h-5 animate-spin text-gray-400 mx-auto" />
                      ) : captcha ? (
                        <p className="text-xl font-black text-blue-800 tracking-widest">{captcha.question}</p>
                      ) : (
                        <p className="text-xs text-gray-400">Captcha belum dimuat</p>
                      )}
                    </div>
                    <button
                      onClick={loadCaptcha}
                      disabled={isLoadingCaptcha}
                      className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-500 transition-colors cursor-pointer disabled:opacity-50"
                      title="Muat captcha baru"
                    >
                      <RefreshCw className={`w-4 h-4 ${isLoadingCaptcha ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                  <input
                    type="number"
                    value={captchaAnswer}
                    onChange={e => setCaptchaAnswer(e.target.value)}
                    placeholder="Ketik jawaban di sini..."
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    onKeyDown={e => { if (e.key === 'Enter') handleSaveApiKey(); }}
                  />
                </div>

                {/* Tombol Simpan */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => { setShowApiKeyInput(false); setApiKeyInput(''); setCaptchaAnswer(''); }}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 border border-gray-200 bg-white transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSaveApiKey}
                    disabled={isSavingKey || !captcha || !apiKeyInput.trim() || !captchaAnswer.trim()}
                    className="flex-1 px-4 py-2 rounded-xl text-xs font-black bg-blue-700 hover:bg-blue-800 text-white transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSavingKey
                      ? <><RefreshCw className="w-3.5 h-3.5 animate-spin" />Menyimpan...</>
                      : <><Check className="w-3.5 h-3.5" />Simpan API Key</>}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Bagian: Auto-Scheduler & Pengaturan ── */}
          <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">

            {/* Auto-Scheduler Toggle */}
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-black text-sm text-gray-900">Auto-Update Terjadwal</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Server otomatis mengambil berita terbaru dari internet sesuai interval yang ditentukan.
                    Hasil masuk ke antrian persetujuan admin terlebih dahulu.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSettingsDraft({ ...draft, autoEnabled: !draft.autoEnabled })}
                className="shrink-0 cursor-pointer"
                title={draft.autoEnabled ? 'Klik untuk menonaktifkan' : 'Klik untuk mengaktifkan'}
              >
                {draft.autoEnabled
                  ? <ToggleRight className="w-10 h-10 text-emerald-500" />
                  : <ToggleLeft  className="w-10 h-10 text-gray-400" />}
              </button>
            </div>

            {/* Interval */}
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-black text-sm text-gray-900">Interval Auto-Update</p>
                  <p className="text-xs text-gray-500 mt-0.5">Seberapa sering server mengambil berita baru secara otomatis.</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={draft.intervalHours}
                  onChange={e => setSettingsDraft({ ...draft, intervalHours: Number(e.target.value) })}
                  className="px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                >
                  {[1, 2, 3, 4, 6, 8, 12, 24].map(h => (
                    <option key={h} value={h}>{h} Jam</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Max Articles */}
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-black text-sm text-gray-900">Maks. Berita Tersimpan</p>
                  <p className="text-xs text-gray-500 mt-0.5">Jumlah maksimal berita terbit yang disimpan. Berita lama otomatis dihapus.</p>
                </div>
              </div>
              <select
                value={draft.maxArticles}
                onChange={e => setSettingsDraft({ ...draft, maxArticles: Number(e.target.value) })}
                className="px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer shrink-0"
              >
                {[10, 15, 20, 25, 30, 40, 50].map(n => (
                  <option key={n} value={n}>{n} artikel</option>
                ))}
              </select>
            </div>

            {/* Max Per Sync */}
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Hash className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-black text-sm text-gray-900">Maks. Artikel per Sinkronisasi</p>
                  <p className="text-xs text-gray-500 mt-0.5">Batas artikel baru yang diproses dalam satu kali sinkronisasi (menghemat kuota Gemini AI).</p>
                </div>
              </div>
              <select
                value={draft.maxPerSync}
                onChange={e => setSettingsDraft({ ...draft, maxPerSync: Number(e.target.value) })}
                className="px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer shrink-0"
              >
                {[3, 5, 6, 8, 10, 12, 15, 20].map(n => (
                  <option key={n} value={n}>{n} artikel</option>
                ))}
              </select>
            </div>
          </div>

          {/* Tombol Simpan Pengaturan */}
          {settingsDraft && (
            <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <p className="text-xs text-amber-800 font-semibold flex-1">Ada perubahan yang belum disimpan.</p>
              <button
                onClick={() => setSettingsDraft(null)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >Batal</button>
              <button
                onClick={handleSaveSettings}
                disabled={isSavingSettings}
                className="px-4 py-1.5 rounded-xl text-xs font-black bg-blue-700 hover:bg-blue-800 text-white transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSavingSettings ? <><RefreshCw className="w-3.5 h-3.5 animate-spin" />Menyimpan...</> : <><Check className="w-3.5 h-3.5" />Simpan Pengaturan</>}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* SECTION: SOURCES RSS                                           */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {activeSection === 'sources' && (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h3 className="font-black text-gray-900 flex items-center gap-2">
                <Rss className="w-5 h-5 text-blue-600" /> Sumber Berita RSS
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Situs Buddhis internasional yang dimonitor. Tambahkan sumber kustom untuk memperluas cakupan berita.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {allSources.length > 0 && (
                <button
                  type="button"
                  onClick={handlePurgeAllSourcesAndArticles}
                  disabled={isPurgingAll}
                  className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-red-200 disabled:opacity-50"
                  title="Hapus seluruh sumber RSS dan seluruh artikel terkait dalam proyek ini"
                >
                  <Trash2 className={`w-3.5 h-3.5 ${isPurgingAll ? 'animate-spin' : ''}`} />
                  Hapus Seluruh Sumber & Artikel
                </button>
              )}
              <button
                type="button"
                onClick={handleResetAllSources}
                disabled={isResettingAll}
                className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-gray-200 disabled:opacity-50"
                title="Pulihkan semua sumber bawaan yang dimodifikasi atau dihapus"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isResettingAll ? 'animate-spin' : ''}`} />
                Pulihkan Sumber Bawaan
              </button>
              <button
                onClick={() => setShowAddForm(v => !v)}
                className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-black flex items-center gap-2 transition-colors cursor-pointer"
              >
                {showAddForm ? <XIcon className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {showAddForm ? 'Batal' : 'Tambah Sumber'}
              </button>
            </div>
          </div>

          {/* Form Tambah Sumber Kustom — Cukup Tempelkan Tautan RSS */}
          {showAddForm && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5 space-y-4">
              <div>
                <p className="font-black text-sm text-gray-800 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-blue-600" /> Tambah Sumber RSS Situs Buddhis Terpercaya
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Cukup tempelkan tautan URL feed RSS. Sistem AI akan secara otomatis mengidentifikasi nama media, deskripsi, dan negara asal.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                  <Rss className="w-3.5 h-3.5 text-blue-600" /> Tautan URL Feed RSS <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  value={newSource.feedUrl}
                  onChange={e => setNewSource(p => ({ ...p, feedUrl: e.target.value }))}
                  placeholder="https://contoh-situs-buddhis.org/feed/ (cukup tempelkan tautan di sini)"
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
                />
              </div>

              {/* Opsi Lanjutan (Opsional) */}
              <div className="border-t border-blue-100 pt-3 space-y-2">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
                  Opsi Tambahan (Opsional — akan terisi otomatis jika dikosongkan):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-600">Nama Sumber (Opsional)</label>
                    <input
                      type="text"
                      value={newSource.name}
                      onChange={e => setNewSource(p => ({ ...p, name: e.target.value }))}
                      placeholder="Biarkan kosong untuk deteksi otomatis"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-600">Negara (Opsional)</label>
                    <input
                      type="text"
                      value={newSource.country}
                      onChange={e => setNewSource(p => ({ ...p, country: e.target.value }))}
                      placeholder="cth: Thailand, India, Global"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={handleAddSource}
                disabled={isAddingSource || !newSource.feedUrl.trim()}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shadow-sm"
              >
                {isAddingSource
                  ? <><RefreshCw className="w-4 h-4 animate-spin" />Mendeteksi & Menyimpan...</>
                  : <><Check className="w-4 h-4" />Deteksi & Tambahkan Sumber RSS</>}
              </button>
            </div>
          )}

          {/* Daftar Sumber */}
          {isLoadingSources ? (
            <div className="py-12 text-center">
              <RefreshCw className="w-8 h-8 animate-spin text-gray-300 mx-auto" />
              <p className="text-xs text-gray-400 mt-2">Memuat sumber...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {allSources.map((src, idx) => (
                <div key={src.id || idx} className={`p-4 bg-white rounded-2xl border hover:shadow-sm transition-all flex items-center gap-3 ${
                  src.isCustom ? 'border-indigo-200 hover:border-indigo-300' : 'border-gray-200 hover:border-blue-200'
                }`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                    src.isCustom ? 'bg-indigo-50 border border-indigo-200' : 'bg-blue-50 border border-blue-200'
                  }`}>
                    {src.flag || '🌍'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="font-black text-sm text-gray-900 truncate">{src.name}</p>
                      {src.isCustom && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-indigo-100 text-indigo-700">KUSTOM</span>
                      )}
                      {src.isBuiltIn && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-blue-100 text-blue-700">BAWAAN</span>
                      )}
                      {src.hasOverride && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-purple-100 text-purple-700">DIUBAH</span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-400 truncate">{src.country}</p>
                    <a href={src.url || src.feedUrl} target="_blank" rel="noopener noreferrer"
                      className="text-[10px] text-blue-600 hover:underline font-semibold flex items-center gap-0.5 mt-0.5 truncate">
                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />{(src.url || src.feedUrl || '').replace('https://', '')}
                    </a>
                    {src.feedUrl && (
                      <p className="text-[9px] text-gray-400 font-mono truncate mt-0.5">{src.feedUrl.replace('https://', '')}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleSourceStatus(src)}
                      disabled={loadingSourceId === src.id}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black flex items-center gap-1 transition-colors cursor-pointer ${
                        src.isActive !== false
                          ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200 line-through'
                      }`}
                      title={src.isActive !== false ? 'Klik untuk menonaktifkan' : 'Klik untuk mengaktifkan'}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${src.isActive !== false ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
                      {src.isActive !== false ? 'Aktif' : 'Nonaktif'}
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditSource(src)}
                        className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 transition-colors cursor-pointer"
                        title={`Edit Pengaturan Sumber "${src.name}"`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSource(src.id, src.name, src.isBuiltIn)}
                        disabled={deletingSourceId === src.id}
                        className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors cursor-pointer disabled:opacity-50"
                        title={src.isBuiltIn ? `Hapus sumber bawaan "${src.name}"` : `Hapus sumber kustom "${src.name}"`}
                      >
                        {deletingSourceId === src.id ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {allSources.length === 0 && !isLoadingSources && (
                <div className="col-span-2 py-10 text-center text-gray-400">
                  <Globe className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm font-bold">Belum ada sumber RSS</p>
                </div>
              )}
            </div>
          )}

          {/* Modal Edit Sumber RSS */}
          {editingSource && (
            <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
              <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="px-6 py-4 bg-gradient-to-r from-blue-700 to-indigo-800 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-white/10 rounded-xl">
                      <Edit3 className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-black text-sm">Edit Pengaturan Sumber RSS</h4>
                      <p className="text-[11px] text-blue-100/80">
                        {editingSource.isBuiltIn ? `Sumber Bawaan: ${editingSource.originalName}` : 'Sumber Berita Kustom'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCloseEditSource}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">Nama Media / Publikasi *</label>
                    <input
                      type="text"
                      value={editingSource.name}
                      onChange={e => setEditingSource(p => ({ ...p, name: e.target.value }))}
                      placeholder="Contoh: Tricycle: The Buddhist Review"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                      <Rss className="w-3.5 h-3.5 text-blue-600" /> Tautan Feed RSS (XML / Atom) *
                    </label>
                    <input
                      type="url"
                      value={editingSource.feedUrl}
                      onChange={e => setEditingSource(p => ({ ...p, feedUrl: e.target.value }))}
                      placeholder="https://situs-buddhis.org/feed/"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                    <p className="text-[10px] text-gray-400">Tautan feed yang dibaca robot AI saat sinkronisasi warta internasional.</p>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                      <ExternalLink className="w-3.5 h-3.5 text-blue-600" /> URL Situs Web Resmi
                    </label>
                    <input
                      type="url"
                      value={editingSource.url}
                      onChange={e => setEditingSource(p => ({ ...p, url: e.target.value }))}
                      placeholder="https://situs-buddhis.org"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-700">Bendera</label>
                      <input
                        type="text"
                        value={editingSource.flag}
                        onChange={e => setEditingSource(p => ({ ...p, flag: e.target.value }))}
                        placeholder="🌍 / 🇺🇸"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                    <div className="col-span-2 space-y-1">
                      <label className="text-xs font-bold text-gray-700">Negara Asal</label>
                      <input
                        type="text"
                        value={editingSource.country}
                        onChange={e => setEditingSource(p => ({ ...p, country: e.target.value }))}
                        placeholder="Amerika Serikat / Global / Inggris"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-gray-800">Status Keaktifan Sumber</p>
                      <p className="text-[11px] text-gray-500">
                        {editingSource.isActive ? 'Sumber aktif dimonitor dan diambil warta beritanya.' : 'Sumber dinonaktifkan sementara dari sinkronisasi.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingSource(p => ({ ...p, isActive: !p.isActive }))}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 ${
                        editingSource.isActive
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${editingSource.isActive ? 'bg-white' : 'bg-gray-400'}`} />
                      {editingSource.isActive ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>
                </div>

                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    {editingSource.isBuiltIn && editingSource.hasOverride && (
                      <button
                        type="button"
                        onClick={() => handleResetSource(editingSource.id)}
                        disabled={isResettingSource}
                        className="px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Kembalikan ke nilai awal bawaan sistem"
                      >
                        <RotateCcw className={`w-3.5 h-3.5 ${isResettingSource ? 'animate-spin' : ''}`} />
                        <span>Reset Default</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const id = editingSource.id;
                        const name = editingSource.name;
                        const isBuiltIn = editingSource.isBuiltIn;
                        handleCloseEditSource();
                        handleDeleteSource(id, name, isBuiltIn);
                      }}
                      className="px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      title="Hapus sumber ini"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Sumber</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCloseEditSource}
                      className="px-4 py-2 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-600 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveEditSource}
                      disabled={isSavingEditSource}
                      className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm disabled:opacity-50"
                    >
                      {isSavingEditSource ? (
                        <><RefreshCw className="w-3.5 h-3.5 animate-spin" /><span>Menyimpan...</span></>
                      ) : (
                        <><Save className="w-3.5 h-3.5" /><span>Simpan Pengaturan</span></>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-800">
            <p className="font-black mb-1">ℹ️ Tentang Sumber RSS</p>
            <p className="leading-relaxed">
              Berita diambil menggunakan protokol RSS/Atom standar. Setiap sinkronisasi memproses hingga <strong>12 artikel baru</strong> dari semua sumber (bawaan + kustom) untuk menghemat kuota Gemini AI.
              Artikel yang sudah ada (deduplication berdasarkan judul) otomatis dilewati.
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
