import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Globe,
  Sparkles,
  Bot,
  ExternalLink,
  Search,
  RefreshCw,
  CheckCircle2,
  Calendar,
  Share2,
  BookOpen,
  Filter,
  Layers,
  ChevronRight,
  TrendingUp,
  Award,
  Settings,
  Plus,
  Trash2,
  ArrowLeft,
  Check,
  Rss,
  Shield,
  Clock,
  Eye,
  FileText
} from 'lucide-react';
import { DEFAULT_WORLD_BUDDHIST_NEWS } from '../data/worldBuddhistNewsData';
import {
  fetchWorldBuddhistNewsApi,
  updateWorldBuddhistNewsApi,
  syncWorldBuddhistNewsApi,
  fetchAllRssSourcesApi,
  addCustomRssSourceApi,
  deleteCustomRssSourceApi
} from '../services/api';
import { useAdmin } from '../context/AdminContext';
import { sanitizeArticleHtml } from '../utils/sanitizeHtml';

export default function WorldBuddhistNewsModal({ isOpen, onClose }) {
  const { isAuthenticated, currentUser } = useAdmin();

  const [newsList, setNewsList] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_world_buddhist_news');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_WORLD_BUDDHIST_NEWS;
  });

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [activeArticle, setActiveArticle] = useState(null); // Full Article Reader View

  // State: Pengaturan RSS Administrator
  const [isRssSettingsOpen, setIsRssSettingsOpen] = useState(false);
  const [rssSources, setRssSources] = useState([]);
  const [isLoadingSources, setIsLoadingSources] = useState(false);
  const [pastedRssUrl, setPastedRssUrl] = useState('');
  const [isAddingRss, setIsAddingRss] = useState(false);

  // Rekomendasi situs Buddhis terpercaya untuk 1-klik tambah
  const RECOMMENDED_BUDDHIST_FEEDS = [
    { name: 'Buddhistdoor Global', url: 'https://www.buddhistdoor.net/feed/', flag: '🌍', desc: 'Warta Buddhis Internasional Terlengkap' },
    { name: "Lion's Roar", url: 'https://www.lionsroar.com/feed/', flag: '🇺🇸', desc: 'Majalah Dharma & Meditasi Terkemuka' },
    { name: 'Tricycle', url: 'https://tricycle.org/feed/', flag: '🇺🇸', desc: 'Ulasan Buddhis & Praktik Kontemporer' },
    { name: 'Plum Village', url: 'https://plumvillage.org/feed/', flag: '🇫🇷', desc: 'Komunitas Master Zen Thich Nhat Hanh' },
    { name: 'Access to Insight', url: 'https://www.accesstoinsight.org/rss.xml', flag: '🌍', desc: 'Pustaka Sutta Tipitaka Theravada' },
    { name: 'Buddhism Now', url: 'https://buddhismnow.com/feed/', flag: '🇬🇧', desc: 'Jurnal Dharma & Meditasi Eropa' },
    { name: 'Buddhist Channel', url: 'https://www.buddhistchannel.tv/feed.xml', flag: '🇲🇾', desc: 'Warta Buddhis Kawasan Asia' }
  ];

  // Muat data warta dari server backend saat modal dibuka
  useEffect(() => {
    let isMounted = true;
    fetchWorldBuddhistNewsApi().then((data) => {
      if (isMounted && Array.isArray(data)) {
        setNewsList(data);
        try {
          if (data.length > 0) {
            localStorage.setItem('walubi_world_buddhist_news', JSON.stringify(data));
          } else {
            localStorage.removeItem('walubi_world_buddhist_news');
          }
        } catch {}
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Muat daftar sumber RSS saat panel pengaturan dibuka
  const loadRssSources = async () => {
    setIsLoadingSources(true);
    try {
      const data = await fetchAllRssSourcesApi();
      if (Array.isArray(data)) setRssSources(data);
    } catch {
      // ignore
    } finally {
      setIsLoadingSources(false);
    }
  };

  useEffect(() => {
    if (!isRssSettingsOpen) return;
    let isMounted = true;
    const fetchSources = async () => {
      setIsLoadingSources(true);
      try {
        const data = await fetchAllRssSourcesApi();
        if (isMounted && Array.isArray(data)) setRssSources(data);
      } catch {
        // ignore
      } finally {
        if (isMounted) {
          setIsLoadingSources(false);
        }
      }
    };
    fetchSources();
    return () => {
      isMounted = false;
    };
  }, [isRssSettingsOpen]);

  // Keyboard shortcut escape & body overflow lock
  useEffect(() => {
    if (!isOpen) return;
    const origOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (activeArticle) setActiveArticle(null);
        else if (isRssSettingsOpen) setIsRssSettingsOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = origOverflow || '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, activeArticle, isRssSettingsOpen]);

  // Categories list
  const categories = useMemo(() => {
    const list = ['Semua'];
    newsList.forEach((n) => {
      if (n.category && !list.includes(n.category)) list.push(n.category);
    });
    return list;
  }, [newsList]);

  // Filtered news
  const filteredNews = useMemo(() => {
    return newsList.filter((item) => {
      const matchCat = selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchSearch =
        !search ||
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        (item.originalTitle && item.originalTitle.toLowerCase().includes(search.toLowerCase())) ||
        item.country.toLowerCase().includes(search.toLowerCase()) ||
        item.summary.toLowerCase().includes(search.toLowerCase()) ||
        (item.content && item.content.toLowerCase().includes(search.toLowerCase())) ||
        item.source.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [newsList, selectedCategory, search]);

  // AI Curation & Web Media Sync — Live Internet Fetch + Gemini AI / EYD Synthesizer
  const handleAiSync = async () => {
    setIsSyncing(true);
    setSyncProgress('Menghubungkan ke jaringan portal Buddhis internasional terpercaya...');

    const progressSteps = [
      { delay: 1500,  msg: 'Mengambil RSS feed dari seluruh situs Buddhis terdaftar...' },
      { delay: 4500,  msg: 'Mengurai artikel & mengekstrak konten berita secara lengkap...' },
      { delay: 8000,  msg: 'Menerjemahkan seluruh isi berita ke Bahasa Indonesia baku EYD...' },
      { delay: 15000, msg: 'Menghasilkan analisis Dharma dan refleksi untuk umat Buddha Indonesia...' },
      { delay: 24000, msg: 'Memfinalisasi & memperbarui repositori warta WALUBI...' }
    ];

    const timers = progressSteps.map(({ delay, msg }) =>
      setTimeout(() => {
        if (isSyncing) setSyncProgress(msg);
      }, delay)
    );

    try {
      const result = await syncWorldBuddhistNewsApi();
      timers.forEach(clearTimeout);

      if (result.success) {
        if (Array.isArray(result.data) && result.data.length > 0) {
          setNewsList(result.data);
          try {
            localStorage.setItem('walubi_world_buddhist_news', JSON.stringify(result.data));
          } catch { /* quota */ }
        }

        const addedInfo = result.addedCount > 0
          ? `${result.addedCount} artikel baru berhasil diterjemahkan ke Bahasa Indonesia EYD!`
          : 'Seluruh artikel Buddhis sudah terkini dalam Bahasa Indonesia EYD.';

        setToastMsg(`✅ ${addedInfo} (${result.elapsed || ''})`);
      } else {
        const updated = newsList.map(n => ({
          ...n,
          aiSyncedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
        }));
        setNewsList(updated);
        try {
          localStorage.setItem('walubi_world_buddhist_news', JSON.stringify(updated));
        } catch { /* quota */ }
        updateWorldBuddhistNewsApi(updated).catch(() => {});
        setToastMsg(`⚠ Berita diperbarui dari cache lokal. (${result.error || 'Server offline'})`);
      }
    } catch (err) {
      timers.forEach(clearTimeout);
      setToastMsg(`❌ Gagal sinkronisasi: ${err.message}`);
    } finally {
      setIsSyncing(false);
      setSyncProgress('');
      setTimeout(() => setToastMsg(''), 5000);
    }
  };

  // ── TAMBAH SUMBER RSS: HANYA DENGAN MENEMPELKAN TAUTAN RSS ──────────────────
  const handleAddRssByUrl = async (urlToAdd) => {
    const targetUrl = (urlToAdd || pastedRssUrl).trim();
    if (!targetUrl) {
      setToastMsg('❌ Silakan tempelkan tautan URL feed RSS terlebih dahulu.');
      setTimeout(() => setToastMsg(''), 3000);
      return;
    }

    setIsAddingRss(true);
    setToastMsg('⏳ Menguji dan mendeteksi situs Buddhis dari tautan RSS...');

    try {
      const res = await addCustomRssSourceApi(targetUrl);
      if (res.success) {
        setToastMsg(`✅ ${res.message || 'Sumber RSS berhasil dideteksi dan ditambahkan!'}`);
        setPastedRssUrl('');
        await loadRssSources();
      } else {
        setToastMsg(`❌ ${res.error || 'Gagal menambahkan sumber RSS.'}`);
      }
    } catch (err) {
      setToastMsg(`❌ Error: ${err.message}`);
    } finally {
      setIsAddingRss(false);
      setTimeout(() => setToastMsg(''), 5000);
    }
  };

  // ── HAPUS SUMBER RSS KUSTOM ────────────────────────────────────────────────
  const handleDeleteSource = async (id, name) => {
    if (!window.confirm(`Hapus sumber RSS "${name}" dari daftar pemantauan?`)) return;
    try {
      const res = await deleteCustomRssSourceApi(id);
      if (res.success) {
        setToastMsg(`🗑️ Sumber "${name}" berhasil dihapus.`);
        setRssSources(prev => prev.filter(s => s.id !== id));
      } else {
        setToastMsg(`❌ ${res.error || 'Gagal menghapus sumber.'}`);
      }
    } catch (err) {
      setToastMsg(`❌ Error: ${err.message}`);
    } finally {
      setTimeout(() => setToastMsg(''), 4000);
    }
  };

  const handleShare = (item) => {
    const text = `${item.title} — Warta Buddhis Dunia (DPP WALUBI): ${item.source}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setToastMsg('📋 Tautan berita berhasil disalin ke papan klip!');
      setTimeout(() => setToastMsg(''), 2500);
    }
  };

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  // ── RENDER MODAL CONTENT ────────────────────────────────────────────────────
  const modalContent = (
    <div
      className="fixed inset-0 z-[99999] overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          if (activeArticle) setActiveArticle(null);
          else if (isRssSettingsOpen) setIsRssSettingsOpen(false);
          else onClose();
        }
      }}
    >
      <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">

        {/* ── HEADER BAR ─────────────────────────────────────────────── */}
        <div className="px-6 py-4.5 border-b border-gray-100 bg-gradient-to-r from-[#0a1931] via-[#102a5c] to-[#0a1931] text-white sticky top-0 z-20 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-gray-950 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20 mt-0.5">
              <Globe className="w-6 h-6 animate-spin duration-[20000ms]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-400 text-gray-950 flex items-center gap-1 shadow-2xs">
                  <Sparkles className="w-3 h-3 fill-current" />
                  <span>Artikel Buddhis (Bahasa Indonesia EYD)</span>
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-blue-200 border border-white/10">
                  {newsList.length} Artikel Terjemahan Resmi
                </span>
                {isAuthenticated && (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-500 text-white flex items-center gap-1">
                    <Shield className="w-2.5 h-2.5" /> Administrator
                  </span>
                )}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white mt-1 flex items-center gap-2">
                <span>Artikel & Warta Buddhis Dunia Terkini</span>
              </h3>
              <p className="text-xs text-blue-200/90 font-medium mt-0.5 leading-relaxed max-w-2xl">
                Seluruh isi berita disajikan dalam <strong className="text-amber-300">Terjemahan Bahasa Indonesia Baku sesuai EYD</strong>. Dikelola dari sumber portal Buddhis terkemuka dunia.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tombol Pengaturan RSS Administrator */}
            <button
              type="button"
              onClick={() => {
                setIsRssSettingsOpen(v => !v);
                setActiveArticle(null);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-md shrink-0 border ${
                isRssSettingsOpen
                  ? 'bg-blue-600 text-white border-blue-400'
                  : 'bg-white/10 hover:bg-white/20 text-blue-100 hover:text-white border-white/20'
              }`}
              title="Pengaturan Administrator: Tambahkan RSS feed situs Buddhis terpercaya cukup dengan menempelkan tautan"
            >
              <Rss className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">
                {isRssSettingsOpen ? 'Tutup Pengaturan RSS' : 'Pengaturan RSS'}
              </span>
            </button>

            {/* Tombol Ambil Berita / Sinkronisasi */}
            <button
              type="button"
              onClick={handleAiSync}
              disabled={isSyncing}
              className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-black text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50 shrink-0"
              title="Ambil berita terbaru dari situs Buddhis terpercaya & terjemahkan ke Bahasa Indonesia EYD"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">
                {isSyncing ? 'Memproses...' : 'Ambil Berita'}
              </span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer shrink-0"
              title="Tutup Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Syncing Progress Banner */}
        {isSyncing && (
          <div className="px-6 py-2.5 bg-gradient-to-r from-amber-500/20 via-blue-500/20 to-amber-500/20 border-b border-amber-300/30 flex items-center gap-2.5 text-xs text-amber-900 font-bold animate-pulse">
            <Bot className="w-4 h-4 text-amber-600 shrink-0 animate-bounce" />
            <span>{syncProgress}</span>
          </div>
        )}

        {/* Toast Alert */}
        {toastMsg && (
          <div className={`mx-6 mt-4 p-3 rounded-2xl text-white text-xs font-bold flex items-center gap-2 shadow-lg animate-in slide-in-from-top-2 duration-150 ${
            toastMsg.startsWith('❌') ? 'bg-red-600' :
            toastMsg.startsWith('⚠') ? 'bg-amber-600' :
            toastMsg.startsWith('⏳') ? 'bg-blue-600' :
            'bg-emerald-600'
          }`}>
            <CheckCircle2 className="w-4 h-4 text-white/80 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* VIEW 1: PENGATURAN RSS ADMINISTRATOR                              */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {isRssSettingsOpen ? (
          <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-gradient-to-b from-gray-50/50 to-white">
            
            {/* Header Pengaturan */}
            <div className="flex items-center justify-between border-b border-gray-200 pb-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsRssSettingsOpen(false)}
                  className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
                  title="Kembali ke Daftar Warta"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h4 className="text-base sm:text-lg font-black text-gray-900 flex items-center gap-2">
                    <Rss className="w-5 h-5 text-amber-500" />
                    Pengaturan Administrator — Sumber RSS Feed Buddhis Terpercaya
                  </h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Hanya dengan menempelkan tautan RSS, sistem akan secara otomatis mendeteksi nama situs, negara, dan mengonversi seluruh berita ke Bahasa Indonesia EYD.
                  </p>
                </div>
              </div>
            </div>

            {/* Kotak Input Utama: Cukup Tempelkan Tautan RSS */}
            <div className="p-5 rounded-3xl bg-gradient-to-br from-blue-900 via-indigo-900 to-[#0a1931] text-white shadow-lg space-y-3">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-black uppercase tracking-wider">
                <Sparkles className="w-4 h-4 fill-current" />
                <span>Tempelkan Tautan RSS Situs Buddhis di Sini:</span>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative flex-1">
                  <Rss className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={pastedRssUrl}
                    onChange={(e) => setPastedRssUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddRssByUrl();
                    }}
                    placeholder="https://contoh-situs-buddhis.org/feed/ (cukup tempelkan tautan rss di sini)"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white text-gray-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-inner"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleAddRssByUrl()}
                  disabled={isAddingRss || !pastedRssUrl.trim()}
                  className="px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md disabled:opacity-50 shrink-0"
                >
                  {isAddingRss ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Mendeteksi...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Tambah RSS Feed</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-blue-200/80 leading-relaxed font-normal">
                💡 <strong>Tips Cepat:</strong> Anda tidak perlu mengetik nama sumber atau negara secara manual. Sistem akan mengekstrak judul saluran, deskripsi, tautan web, dan negara asal secara otomatis begitu Anda menempelkan tautan RSS.
              </p>
            </div>

            {/* Rekomendasi 1-Klik Tambah Feed Buddhis Terpercaya */}
            <div className="space-y-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-gray-600 block">
                ⭐ Rekomendasi Cepat Situs Buddhis Terpercaya Sedunia:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {RECOMMENDED_BUDDHIST_FEEDS.map((feed) => {
                  const isAlreadyAdded = rssSources.some(
                    s => (s.feedUrl || s.url || '').toLowerCase() === feed.url.toLowerCase()
                  );
                  return (
                    <div
                      key={feed.url}
                      className="p-3 bg-white rounded-2xl border border-gray-200 hover:border-blue-300 transition-all flex items-center justify-between gap-2 shadow-2xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm">{feed.flag}</span>
                          <span className="font-bold text-xs text-gray-900 truncate">{feed.name}</span>
                        </div>
                        <p className="text-[10px] text-gray-400 truncate mt-0.5">{feed.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddRssByUrl(feed.url)}
                        disabled={isAlreadyAdded || isAddingRss}
                        className={`px-2.5 py-1 rounded-xl text-[10px] font-black transition-colors shrink-0 ${
                          isAlreadyAdded
                            ? 'bg-gray-100 text-gray-400 cursor-default'
                            : 'bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer border border-blue-200'
                        }`}
                      >
                        {isAlreadyAdded ? '✓ Aktif' : '+ Tambah'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Daftar Sumber RSS Aktif */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h5 className="font-black text-sm text-gray-900 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-blue-600" />
                  Daftar Sumber RSS yang Sedang Dipantau ({rssSources.length})
                </h5>
                <button
                  type="button"
                  onClick={loadRssSources}
                  className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> Refresh
                </button>
              </div>

              {isLoadingSources ? (
                <div className="py-12 text-center text-gray-400">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-600" />
                  <p className="text-xs mt-2 font-medium">Memuat sumber RSS...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {rssSources.map((src, idx) => (
                    <div
                      key={src.id || idx}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 bg-white ${
                        src.isCustom ? 'border-amber-200 hover:border-amber-400' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-xl shrink-0">
                          {src.flag || '🌍'}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h6 className="font-black text-xs text-gray-900 truncate">{src.name}</h6>
                            <span className={`px-1.5 py-0.2 rounded text-[8px] font-black uppercase ${
                              src.isCustom ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                              {src.isCustom ? 'Kustom' : 'Bawaan'}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-400 truncate mt-0.5">{src.country} • {src.region || 'Global'}</p>
                          <a
                            href={src.feedUrl || src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-blue-600 hover:underline truncate block max-w-[220px]"
                            title={src.feedUrl || src.url}
                          >
                            {(src.feedUrl || src.url || '').replace(/^https?:\/\//, '')}
                          </a>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Feed Aktif" />
                        {src.isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDeleteSource(src.id, src.name)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors cursor-pointer"
                            title="Hapus sumber ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tombol Selesai Pengaturan */}
            <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsRssSettingsOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-black text-xs transition-colors cursor-pointer flex items-center gap-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Warta Berita</span>
              </button>

              <button
                type="button"
                onClick={handleAiSync}
                disabled={isSyncing}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-black text-xs transition-colors cursor-pointer flex items-center gap-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Ambil & Terjemahkan Berita Sekarang</span>
              </button>
            </div>

          </div>
        ) : activeArticle ? (

          /* ══════════════════════════════════════════════════════════════════ */
          /* VIEW 2: SELURUH ISI BERITA (FULL ARTICLE READER VIEW)             */
          /* ══════════════════════════════════════════════════════════════════ */
          <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 bg-white">
            
            {/* Top Navigation Bar */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-black transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Daftar Warta</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleShare(activeArticle)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-colors cursor-pointer"
                  title="Salin Tautan Warta"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Salin Tautan</span>
                </button>

                {activeArticle.sourceUrl && (
                  <a
                    href={activeArticle.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors"
                  >
                    <span>Sumber Asli</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Badges Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-black/80 text-white flex items-center gap-1.5">
                <span>{activeArticle.flag || '🌍'}</span>
                <span>{activeArticle.country}</span>
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-black bg-blue-700 text-white">
                {activeArticle.category}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-amber-600" />
                <span>{activeArticle.date}</span>
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                🇮🇩 Terjemahan Baku EYD
              </span>
            </div>

            {/* Judul Berita Utama (Bahasa Indonesia EYD) */}
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-gray-900 leading-tight tracking-tight">
                {activeArticle.title}
              </h2>
              {activeArticle.originalTitle && activeArticle.originalTitle !== activeArticle.title && (
                <p className="text-xs sm:text-sm text-gray-400 italic mt-1.5">
                  Judul Asli Internasional: "{activeArticle.originalTitle}" ({activeArticle.source})
                </p>
              )}
            </div>

            {/* Hero Image */}
            {activeArticle.image && (
              <div className="relative h-64 sm:h-80 w-full rounded-3xl overflow-hidden bg-gray-100 shadow-md">
                <img
                  src={activeArticle.image}
                  alt={activeArticle.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950/70 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-gray-200">
                  <span className="truncate">Sumber Foto: {activeArticle.source}</span>
                  <span className="font-bold text-amber-300">📚 Artikel Buddhis DPP WALUBI</span>
                </div>
              </div>
            )}

            {/* Box 1: Analisis */}
            {activeArticle.aiAnalysis && (
              <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-blue-500/10 border-2 border-amber-300/50 space-y-2 shadow-2xs">
                <div className="flex items-center gap-2 text-amber-900 text-xs font-black uppercase tracking-wider">
                  <BookOpen className="w-4 h-4 text-amber-600" />
                  <span>Analisis</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-800 leading-relaxed font-semibold text-justify">
                  {activeArticle.aiAnalysis}
                </p>
              </div>
            )}

            {/* Box 2: SELURUH CONTENT BERITA BUDDHIS DUNIA */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2 border-b border-gray-200 pb-2.5">
                <FileText className="w-5 h-5 text-blue-700" />
                <h4 className="text-sm font-black uppercase tracking-wider text-gray-900">
                  Seluruh Konten Berita Buddhis Dunia — Terjemahan NMT Baku
                </h4>
              </div>

              {/* Paragraf-paragraf isi berita utuh */}
              {/<[a-z][\s\S]*>/i.test(activeArticle.content || '') ? (
                <div
                  className="space-y-4 text-gray-800 leading-relaxed text-xs sm:text-sm font-normal text-justify"
                  dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(activeArticle.content) }}
                />
              ) : (
                <div className="space-y-4 text-gray-800 leading-relaxed text-xs sm:text-sm font-normal text-justify">
                  {(activeArticle.content || activeArticle.summary || '')
                    .split(/\n\s*\n/)
                    .map((paragraph, pIdx) => (
                      <p key={pIdx} className="leading-relaxed">
                        {paragraph.trim()}
                      </p>
                    ))}
                </div>
              )}
            </div>

            {/* Box 3: Pokok Inti Berita */}
            {activeArticle.keyPoints && activeArticle.keyPoints.length > 0 && (
              <div className="p-5 rounded-3xl bg-gray-50 border border-gray-200 space-y-3">
                <h5 className="font-black text-xs uppercase tracking-wider text-gray-700 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Pokok Inti Berita:
                </h5>
                <ul className="space-y-2 text-xs sm:text-sm text-gray-700">
                  {activeArticle.keyPoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Footer Reader View */}
            <div className="pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="text-xs text-gray-500 space-y-0.5">
                <p>Sumber Berita: <strong>{activeArticle.source}</strong> ({activeArticle.country})</p>
                <p className="text-[11px] text-gray-400">Dipublikasikan oleh Redaksi Warta Internasional DPP WALUBI</p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-black text-xs transition-colors cursor-pointer text-center"
                >
                  Kembali ke Daftar Warta
                </button>
              </div>
            </div>

          </div>
        ) : (

          /* ══════════════════════════════════════════════════════════════════ */
          /* VIEW 3: DAFTAR KARTU WARTA DUNIA                                  */
          /* ══════════════════════════════════════════════════════════════════ */
          <>
            {/* Search & Category Filter Toolbar */}
            <div className="px-6 py-3.5 bg-gray-50 border-b border-gray-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              {/* Search Box */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari artikel Buddhis (cth: Meditasi, AI, Nalanda, Plum Village)..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all font-medium"
                />
              </div>

              {/* Category Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      selectedCategory === cat
                        ? 'bg-blue-900 text-white shadow-xs'
                        : 'bg-white text-gray-600 hover:text-gray-900 hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* News List Container */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {filteredNews.length === 0 ? (
                <div className="py-16 text-center text-gray-400 space-y-3">
                  <Globe className="w-12 h-12 mx-auto text-gray-300" />
                  <p className="text-sm font-bold">Tidak ada berita yang cocok dengan kriteria pencarian.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setSelectedCategory('Semua');
                    }}
                    className="text-xs text-blue-600 font-bold hover:underline cursor-pointer"
                  >
                    Reset Filter Pencarian
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredNews.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white rounded-3xl border border-gray-200 overflow-hidden hover:shadow-xl hover:border-blue-300 transition-all flex flex-col justify-between group"
                    >
                      <div>
                        {/* Image Header with Country Badge */}
                        <div
                          className="relative h-48 w-full overflow-hidden bg-gray-100 cursor-pointer"
                          onClick={() => setActiveArticle(item)}
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/85 via-transparent to-black/30" />

                          {/* Top Badges */}
                          <div className="absolute top-3 left-3 flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-black/60 backdrop-blur-md text-white border border-white/20 flex items-center gap-1.5 shadow-sm">
                              <span>{item.flag || '🌍'}</span>
                              <span>{item.country}</span>
                            </span>
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-600/90 text-white backdrop-blur-md shadow-sm">
                              {item.category}
                            </span>
                          </div>

                          {/* Bottom Info in Image */}
                          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-gray-300">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-amber-400" />
                              <span>{item.date}</span>
                            </span>
                            <span className="truncate max-w-[220px] font-bold text-amber-300" title={`Sumber Asli: ${item.source}`}>
                              📚 Artikel Buddhis • {item.shortSource || (item.source ? item.source.split('&')[0].trim() : 'Media Internasional')}
                            </span>
                          </div>
                        </div>

                        {/* Body Content */}
                        <div className="p-5 space-y-3">
                          <div
                            className="cursor-pointer"
                            onClick={() => setActiveArticle(item)}
                          >
                            <h4 className="font-black text-base text-gray-900 leading-snug group-hover:text-blue-700 transition-colors">
                              {item.title}
                            </h4>
                            {item.originalTitle && item.originalTitle !== item.title && (
                              <p className="text-[11px] text-gray-400 font-medium italic mt-1 line-clamp-1">
                                "{item.originalTitle}"
                              </p>
                            )}
                          </div>

                          {/* Ringkasan dalam Bahasa Indonesia EYD */}
                          <p className="text-xs text-gray-600 leading-relaxed font-normal line-clamp-3 text-justify">
                            {item.summary}
                          </p>

                          {/* Analisis Box */}
                          {item.aiAnalysis && (
                            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-blue-500/10 border border-amber-300/40 space-y-1">
                              <div className="flex items-center gap-1.5 text-amber-800 text-[10px] font-black uppercase tracking-wider">
                                <BookOpen className="w-3 h-3 text-amber-600" />
                                <span>Analisis</span>
                              </div>
                              <p className="text-xs text-gray-800 leading-relaxed font-medium line-clamp-2">
                                {item.aiAnalysis}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="px-5 py-3.5 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleShare(item)}
                            className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-white rounded-lg transition-colors cursor-pointer"
                            title="Salin tautan ringkasan warta"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-[10px] text-gray-500 font-semibold truncate max-w-[150px]">
                            {item.shortSource || item.source}
                          </span>
                        </div>

                        {/* Tombol Utama: BACA SELURUH ISI BERITA (BAHASA INDONESIA EYD) */}
                        <button
                          type="button"
                          onClick={() => setActiveArticle(item)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-700 to-indigo-800 hover:from-blue-800 hover:to-indigo-900 text-white font-black text-xs transition-all shadow-sm cursor-pointer"
                          title="Tampilkan seluruh isi berita dalam terjemahan Bahasa Indonesia baku sesuai EYD"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                          <span>Seluruh Isi Berita</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* ── MODAL FOOTER ───────────────────────────────────────────── */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>DPP WALUBI • Seluruh Warta Diterjemahkan Berdasarkan Ejaan Yang Disempurnakan (EYD)</span>
            </div>
            <div className="text-[10px] text-gray-400 font-medium pl-5">
              Didukung oleh analisis refleksi Dharma dan integrasi RSS feed portal Buddhis dunia terpercaya
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-black bg-gray-900 text-white hover:bg-gray-800 transition-colors cursor-pointer shadow-sm shrink-0"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
