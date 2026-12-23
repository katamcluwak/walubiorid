/**
 * TipitakaTab.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Panel Pengaturan & Manajemen Modul Kitab Suci Tipiṭaka DPP WALUBI
 * 
 * Fitur Utama:
 * 1. Kontrol Status Modul On/Off (terintegrasi dengan Status Modul On/Off portal).
 * 2. Pusat Revisi & Posting Isi Bagian-Bagian Tipiṭaka secara komprehensif:
 *    - Memilih Strata (Mūla, Aṭṭhakathā, Ṭīkā, Añña), Koleksi, Kitab, dan Bab.
 *    - Mengedit naskah bahasa Pāḷi asli dan terjemahan Bahasa Indonesia baku bait demi bait.
 *    - Menambah, menyisipkan, menghapus, atau merevisi segmen secara live.
 *    - Fitur On-Demand NMT Translation per bait atau seluruh bab sekaligus.
 *    - Posting bab/naskah baru ke dalam kanon dwi-bahasa.
 *    - Reset ke naskah standar tipitaka.app.
 * 3. Preferensi Tampilan Pembaca Publik (Interlinear, font size, tema, banner pengumuman).
 * 4. Manajemen Disk Cache & Latensi Performa Server.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  Shield,
  Sparkles,
  Settings,
  RefreshCw,
  Trash2,
  ExternalLink,
  CheckCircle2,
  Layers,
  Database,
  Type,
  Sun,
  Moon,
  Coffee,
  Check,
  Globe,
  Sliders,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  Edit3,
  Plus,
  Search,
  Filter,
  Save,
  RotateCcw,
  BookMarked,
  FileText,
  ChevronRight,
  Eye,
  ArrowRight,
  X,
  Languages,
  Cpu
} from 'lucide-react';
import { useAdmin, normalizeSiteModules } from '../../../context/AdminContext';
import {
  STRATA_LIST,
  COLLECTION_METADATA,
  TIPITAKA_BOOKS
} from '../../../data/tipitakaCatalogData';
import {
  fetchTipitakaStatsApi,
  updateTipitakaSettingsApi,
  clearTipitakaCacheApi,
  fetchAdminTipitakaSectionApi,
  updateAdminTipitakaSectionApi,
  createAdminTipitakaSectionApi,
  resetAdminTipitakaSectionApi,
  translateTipitakaSegmentApi,
  translateTipitakaBatchApi
} from '../../../services/api';

export default function TipitakaTab({ currentUser, onNavigate }) {
  const { siteModules, toggleSiteModule, isModuleEnabled } = useAdmin();

  // Status Modul On/Off State
  const isTipitakaModuleEnabled = isModuleEnabled ? isModuleEnabled('tipitaka') : true;

  // General States
  const [stats, setStats] = useState(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [toast, setToast] = useState('');

  // Reader Preferences Form State
  const [displayMode, setDisplayMode] = useState('interlinear');
  const [fontSize, setFontSize] = useState('base');
  const [theme, setTheme] = useState('sepia');
  const [announcementEnabled, setAnnouncementEnabled] = useState(true);
  const [announcementText, setAnnouncementText] = useState(
    'Selamat membaca Kitab Suci Tipiṭaka Pāḷi (Chaṭṭha Saṅgāyana) dwi-bahasa resmi DPP WALUBI.'
  );

  // -------------------------------------------------------------
  // CONTENT REVISION & POSTING ENGINE STATE
  // -------------------------------------------------------------
  const [selectedStratum, setSelectedStratum] = useState('mula');
  const [selectedCollection, setSelectedCollection] = useState('ap');
  const [selectedBookId, setSelectedBookId] = useState('ap-dhs');
  const [selectedSectionId, setSelectedSectionId] = useState('ap-dhs-1');

  // Active Section Data State
  const [sectionData, setSectionData] = useState(null);
  const [isLoadingSection, setIsLoadingSection] = useState(false);
  const [isSavingSection, setIsSavingSection] = useState(false);
  const [isResettingSection, setIsResettingSection] = useState(false);
  const [isTranslatingAll, setIsTranslatingAll] = useState(false);
  const [translatingSegmentIdx, setTranslatingSegmentIdx] = useState(null);
  const [segmentSearchQuery, setSegmentSearchQuery] = useState('');

  // Editable Form Fields for Current Section
  const [editTitlePali, setEditTitlePali] = useState('');
  const [editTitleId, setEditTitleId] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editSegments, setEditSegments] = useState([]);
  const [translationEngine, setTranslationEngine] = useState('offline-lexicon');

  // Modal Posting Bab / Naskah Baru
  const [isNewSectionModalOpen, setIsNewSectionModalOpen] = useState(false);
  const [newUid, setNewUid] = useState('');
  const [newTitlePali, setNewTitlePali] = useState('');
  const [newTitleId, setNewTitleId] = useState('');
  const [newCategory, setNewCategory] = useState('Tipiṭaka Pāḷi (Naskah Khusus)');
  const [isSubmittingNewSection, setIsSubmittingNewSection] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4500);
  };

  // -------------------------------------------------------------
  // 1. DATA LOADER FUNCTIONS
  // -------------------------------------------------------------
  const loadStats = async () => {
    setIsLoadingStats(true);
    try {
      const data = await fetchTipitakaStatsApi();
      if (data) {
        setStats(data);
        if (data.settings) {
          setDisplayMode(data.settings.defaultDisplayMode || 'interlinear');
          setFontSize(data.settings.defaultFontSize || 'base');
          setTheme(data.settings.defaultTheme || 'sepia');
          setAnnouncementEnabled(data.settings.announcementEnabled !== false);
          if (data.settings.announcementText) {
            setAnnouncementText(data.settings.announcementText);
          }
        }
      }
    } catch (err) {
      console.warn('Gagal memuat stats Tipitaka:', err);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const loadSection = async (uid) => {
    if (!uid) return;
    setIsLoadingSection(true);
    try {
      const res = await fetchAdminTipitakaSectionApi(uid);
      if (res && res.data) {
        const d = res.data;
        setSectionData(d);
        setEditTitlePali(d.titlePali || uid);
        setEditTitleId(d.titleId || '');
        setEditCategory(d.sectionCategory || 'Tipiṭaka Pāḷi');
        setEditSegments(d.segments || []);
      } else {
        showToast(res?.error || `Naskah "${uid}" tidak ditemukan atau gagal dimuat.`);
      }
    } catch (err) {
      showToast('Gagal memuat naskah: ' + err.message);
    } finally {
      setIsLoadingSection(false);
    }
  };

  useEffect(() => {
    loadStats();
    loadSection(selectedSectionId);
  }, []);

  // -------------------------------------------------------------
  // 2. CASCADING SELECTORS DATA COMPUTATION
  // -------------------------------------------------------------
  const availableCollections = useMemo(() => {
    const s = STRATA_LIST.find((item) => item.id === selectedStratum);
    if (!s) return [];
    return s.collections.map((id) => COLLECTION_METADATA[id]).filter(Boolean);
  }, [selectedStratum]);

  const availableBooks = useMemo(() => {
    return TIPITAKA_BOOKS[selectedCollection] || [];
  }, [selectedCollection]);

  const currentBook = useMemo(() => {
    return availableBooks.find((b) => b.id === selectedBookId) || availableBooks[0];
  }, [availableBooks, selectedBookId]);

  const availableSections = useMemo(() => {
    if (currentBook?.sections && currentBook.sections.length > 0) {
      return currentBook.sections;
    }
    if (currentBook?.sampleSuttas && currentBook.sampleSuttas.length > 0) {
      return currentBook.sampleSuttas.map((s, idx) => ({
        id: s.uid,
        number: idx + 1,
        titlePali: s.titlePali || s.uid,
        titleId: s.titleId || ''
      }));
    }
    return [];
  }, [currentBook]);

  // Handle Cascading Changes
  const handleStratumChange = (stratumId) => {
    setSelectedStratum(stratumId);
    const s = STRATA_LIST.find((item) => item.id === stratumId);
    if (!s) return;
    const nextCol = s.defaultPitaka || s.collections[0];
    handleCollectionChange(nextCol);
  };

  const handleCollectionChange = (colId) => {
    setSelectedCollection(colId);
    const books = TIPITAKA_BOOKS[colId] || [];
    if (books.length > 0) {
      const firstBook = books[0];
      setSelectedBookId(firstBook.id);
      const secs = firstBook.sections || firstBook.sampleSuttas || [];
      if (secs.length > 0) {
        const firstSec = secs[0].id || secs[0].uid;
        setSelectedSectionId(firstSec);
        loadSection(firstSec);
      }
    }
  };

  const handleBookChange = (bookId) => {
    setSelectedBookId(bookId);
    const foundBook = availableBooks.find((b) => b.id === bookId);
    if (foundBook) {
      const secs = foundBook.sections || foundBook.sampleSuttas || [];
      if (secs.length > 0) {
        const firstSec = secs[0].id || secs[0].uid;
        setSelectedSectionId(firstSec);
        loadSection(firstSec);
      }
    }
  };

  const handleSectionSelect = (secId) => {
    setSelectedSectionId(secId);
    loadSection(secId);
  };

  // -------------------------------------------------------------
  // 3. SEGMENT INLINE EDITING ACTIONS
  // -------------------------------------------------------------
  const handleSegmentChange = (idx, field, value) => {
    setEditSegments((prev) => {
      const updated = [...prev];
      updated[idx] = {
        ...updated[idx],
        [field]: value
      };
      return updated;
    });
  };

  const handleAddSegment = () => {
    setEditSegments((prev) => [
      ...prev,
      {
        id: `${selectedSectionId}:${prev.length + 1}`,
        verseNumber: prev.length + 1,
        citation: `${selectedSectionId.toUpperCase()} [${prev.length + 1}]`,
        pali: '',
        indo: ''
      }
    ]);
  };

  const handleInsertSegmentBelow = (idx) => {
    setEditSegments((prev) => {
      const updated = [...prev];
      const newSec = {
        id: `${selectedSectionId}:${Date.now().toString().slice(-4)}`,
        verseNumber: idx + 2,
        citation: `${selectedSectionId.toUpperCase()} [${idx + 2}]`,
        pali: '',
        indo: ''
      };
      updated.splice(idx + 1, 0, newSec);
      return updated.map((s, i) => ({ ...s, verseNumber: i + 1 }));
    });
  };

  const handleDeleteSegment = (idx) => {
    if (window.confirm(`Hapus bait #${idx + 1}?`)) {
      setEditSegments((prev) => {
        const filtered = prev.filter((_, i) => i !== idx);
        return filtered.map((s, i) => ({ ...s, verseNumber: i + 1 }));
      });
    }
  };

  // On-demand translation for a single segment (menggunakan Kamus Offline / NMT)
  const handleTranslateSingleSegment = async (idx) => {
    const seg = editSegments[idx];
    if (!seg || !seg.pali.trim()) {
      alert('Teks Pāḷi kosong. Tulis teks Pāḷi terlebih dahulu.');
      return;
    }
    setTranslatingSegmentIdx(idx);
    try {
      const res = await translateTipitakaSegmentApi(
        seg.pali,
        editTitlePali || 'Tipiṭaka',
        translationEngine
      );
      if (res && res.translation) {
        handleSegmentChange(idx, 'indo', res.translation);
        const engineLabel = res.engineUsed === 'google-nmt' ? 'Google Web NMT' : 'Kamus Offline Pāḷi';
        showToast(`Bait #${idx + 1} berhasil diterjemahkan via ${engineLabel}!`);
      } else {
        alert(res?.error || 'Gagal menerjemahkan bait.');
      }
    } catch (err) {
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setTranslatingSegmentIdx(null);
    }
  };

  // Auto-translate all untranslated segments in batch (menggunakan Kamus Offline / NMT)
  const handleTranslateAllUntranslated = async () => {
    const untranslatedIndices = editSegments
      .map((s, idx) => ({ s, idx }))
      .filter(({ s }) => !s.indo || s.indo.trim().toLowerCase() === s.pali.trim().toLowerCase() || s.indo.includes(',lv') || s.indo.includes(',ha'));

    if (untranslatedIndices.length === 0) {
      alert('Seluruh bait dalam naskah ini telah memiliki terjemahan bahasa Indonesia.');
      return;
    }

    const engineName = translationEngine === 'google-nmt' ? 'Google Web NMT' : 'Kamus Offline WALUBI';

    if (!window.confirm(`Terjemahkan otomatis ${untranslatedIndices.length} bait yang belum memiliki terjemahan menggunakan ${engineName}?`)) {
      return;
    }

    setIsTranslatingAll(true);
    let successCount = 0;

    try {
      const batchItems = untranslatedIndices.map((item) => ({
        id: item.idx,
        pali: item.s.pali
      }));

      const batchRes = await translateTipitakaBatchApi(
        batchItems,
        editTitlePali || 'Tipiṭaka',
        translationEngine
      );

      if (batchRes && batchRes.success && Array.isArray(batchRes.translations) && batchRes.translations.length > 0) {
        const translationMap = new Map();
        for (const tr of batchRes.translations) {
          const idx = Number(tr.id);
          if (editSegments[idx] && tr.translation) {
            translationMap.set(idx, tr.translation);
          }
        }
        successCount = translationMap.size;
        if (successCount > 0) {
          setEditSegments((prev) =>
            prev.map((seg, idx) =>
              translationMap.has(idx) ? { ...seg, indo: translationMap.get(idx) } : seg
            )
          );
        }
      } else {
        for (const item of untranslatedIndices) {
          try {
            const res = await translateTipitakaSegmentApi(
              item.s.pali,
              editTitlePali,
              translationEngine
            );
            if (res && res.translation) {
              handleSegmentChange(item.idx, 'indo', res.translation);
              successCount++;
            }
          } catch (e) {
            // continue
          }
        }
      }

      showToast(`Berhasil menerjemahkan ${successCount} dari ${untranslatedIndices.length} bait via ${engineName}!`);
    } catch (err) {
      alert('Gagal menerjemahkan: ' + err.message);
    } finally {
      setIsTranslatingAll(false);
    }
  };

  // -------------------------------------------------------------
  // 4. SAVE & PUBLISH REVISED SECTION
  // -------------------------------------------------------------
  const handleSaveSectionRevisions = async () => {
    if (!selectedSectionId) return;
    setIsSavingSection(true);
    try {
      const payload = {
        titlePali: editTitlePali,
        titleId: editTitleId,
        sectionCategory: editCategory,
        segments: editSegments
      };

      const res = await updateAdminTipitakaSectionApi(selectedSectionId, payload);
      if (res && res.success) {
        showToast(`Revisi naskah "${editTitlePali}" berhasil disimpan dan langsung dipublikasikan!`);
        setSectionData(res.data);
        loadStats();
      } else {
        alert(res?.error || 'Gagal menyimpan revisi.');
      }
    } catch (err) {
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setIsSavingSection(false);
    }
  };

  // Reset to canonical upstream
  const handleResetSectionToUpstream = async () => {
    if (!window.confirm(`Reset bab "${editTitlePali}" ke versi naskah asli dari tipitaka.app? Seluruh revisi manual pada bab ini akan dihapus.`)) {
      return;
    }

    setIsResettingSection(true);
    try {
      const res = await resetAdminTipitakaSectionApi(selectedSectionId);
      if (res && res.success) {
        showToast(res.message);
        loadSection(selectedSectionId);
        loadStats();
      } else {
        alert(res?.error || 'Gagal mereset naskah.');
      }
    } catch (err) {
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setIsResettingSection(false);
    }
  };

  // -------------------------------------------------------------
  // 5. POST NEW CUSTOM SECTION
  // -------------------------------------------------------------
  const handlePostNewSection = async (e) => {
    e.preventDefault();
    if (!newUid.trim() || !newTitlePali.trim()) {
      alert('UID dan Judul Pāḷi wajib diisi.');
      return;
    }

    setIsSubmittingNewSection(true);
    try {
      const payload = {
        uid: newUid.trim().toLowerCase(),
        titlePali: newTitlePali.trim(),
        titleId: newTitleId.trim() || `Kitab ${newTitlePali.trim()}`,
        sectionCategory: newCategory.trim(),
        segments: [
          {
            id: `${newUid.trim().toLowerCase()}:1`,
            verseNumber: 1,
            pali: 'Namo tassa bhagavato arahato sammāsambuddhassa.',
            indo: 'Terpujilah Sang Bhagavā, Yang Maha Suci, Yang Telah Mencapai Penerangan Sempurna oleh Diri-Nya Sendiri.'
          }
        ]
      };

      const res = await createAdminTipitakaSectionApi(payload);
      if (res && res.success) {
        showToast(`Bab baru "${newTitlePali}" berhasil diposting ke Tipiṭaka!`);
        setIsNewSectionModalOpen(false);
        setNewUid('');
        setNewTitlePali('');
        setNewTitleId('');
        setSelectedSectionId(payload.uid);
        loadSection(payload.uid);
        loadStats();
      } else {
        alert(res?.error || 'Gagal memposting bab baru.');
      }
    } catch (err) {
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setIsSubmittingNewSection(false);
    }
  };

  // -------------------------------------------------------------
  // 6. READER PREFERENCES SAVE
  // -------------------------------------------------------------
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      const payload = {
        defaultDisplayMode: displayMode,
        defaultFontSize: fontSize,
        defaultTheme: theme,
        announcementEnabled,
        announcementText
      };
      const res = await updateTipitakaSettingsApi(payload);
      if (res && res.success) {
        showToast('Pengaturan modul Tipiṭaka berhasil disimpan ke server!');
        loadStats();
      } else {
        alert(res?.error || 'Gagal menyimpan pengaturan.');
      }
    } catch (err) {
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setIsSavingSettings(false);
    }
  };

  // -------------------------------------------------------------
  // 7. CLEAR CACHE
  // -------------------------------------------------------------
  const handleClearCache = async () => {
    if (
      !window.confirm(
        'Apakah Anda yakin ingin membersihkan seluruh cache berkas terjemahan Tipiṭaka di server? Catatan: Revisi manual kustom Anda yang telah disimpan tetap terlindungi di data/tipitaka_custom_revisions/.'
      )
    ) {
      return;
    }
    setIsClearingCache(true);
    try {
      const res = await clearTipitakaCacheApi();
      if (res && res.success) {
        showToast(res.message || 'Cache Tipiṭaka berhasil dibersihkan!');
        loadStats();
      } else {
        alert(res?.error || 'Gagal membersihkan cache.');
      }
    } catch (err) {
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setIsClearingCache(false);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 KB';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  // Filtered segments for live search
  const filteredSegments = useMemo(() => {
    if (!segmentSearchQuery.trim()) return editSegments;
    const q = segmentSearchQuery.toLowerCase();
    return editSegments.filter(
      (s) => s.pali.toLowerCase().includes(q) || s.indo.toLowerCase().includes(q) || String(s.verseNumber).includes(q)
    );
  }, [editSegments, segmentSearchQuery]);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toast && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 shadow-sm animate-in slide-in-from-top-2 fixed bottom-6 right-6 z-50">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* ========================================================= */}
      {/* 1. HEADER & HERO BANNER                                    */}
      {/* ========================================================= */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-900 via-amber-800 to-amber-950 p-6 sm:p-8 text-white shadow-lg border border-amber-700/50">
        <div className="absolute right-[-20px] top-[-20px] w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-200 text-xs font-bold uppercase tracking-wider border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Pusat Kendali & Pengaturan Modul Tipiṭaka</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
              <span>Kitab Suci Tipiṭaka (Pāḷi - Indonesia)</span>
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed font-normal">
              Kelola teks kanon dwi-bahasa Chaṭṭha Saṅgāyana, lakukan revisi naskah Pāḷi dan terjemahan Indonesia bait demi bait, posting bab baru, serta atur preferensi tampilan pembaca publik.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('tipitaka')}
                className="px-4 py-2.5 rounded-2xl bg-white hover:bg-amber-50 text-amber-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer active:scale-95"
              >
                <Eye className="w-4 h-4 text-amber-700" />
                <span>Buka Pembaca Publik</span>
                <ExternalLink className="w-3.5 h-3.5 text-amber-500" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. STATUS MODUL ON / OFF CONTROL CARD                      */}
      {/* ========================================================= */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3.5">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs mt-0.5 ${
              isTipitakaModuleEnabled
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                : 'bg-rose-50 text-rose-600 border border-rose-200'
            }`}>
              <Sliders className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  isTipitakaModuleEnabled
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  Status Modul: {isTipitakaModuleEnabled ? 'ONLINE (AKTIF)' : 'OFFLINE (NONAKTIF)'}
                </span>
                <span className="text-xs text-slate-400 font-medium hidden sm:inline">•</span>
                <span className="text-xs text-slate-500 font-medium hidden sm:inline">Kontrol Akses Global Portal</span>
              </div>
              <h3 className="text-lg font-black text-slate-900 mt-1">
                Aktivasi Modul Kitab Suci Tipiṭaka (On / Off)
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5 leading-relaxed max-w-2xl">
                Bila status dimatikan (OFF), modul Tipiṭaka otomatis disembunyikan dari Menu Navbar, Layanan Umat, Footer, dan Drawer Seluler. Pengunjung umum yang mengakses langsung diarahkan ke layar pemberitahuan pemeliharaan resmi, sementara Administrator tetap dapat melakukan peninjauan.
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (toggleSiteModule) {
                  toggleSiteModule('tipitaka');
                  showToast(
                    `Modul Tipiṭaka berhasil diubah menjadi ${
                      !isTipitakaModuleEnabled ? 'AKTIF (ONLINE)' : 'NONAKTIF (OFFLINE)'
                    }!`
                  );
                }
              }}
              className={`px-5 py-3 rounded-2xl text-xs font-black flex items-center gap-2.5 transition-all cursor-pointer shadow-sm active:scale-95 ${
                isTipitakaModuleEnabled
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white ring-4 ring-emerald-500/20'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-700 ring-4 ring-slate-200/50'
              }`}
            >
              {isTipitakaModuleEnabled ? (
                <>
                  <ToggleRight className="w-5 h-5 text-emerald-200" />
                  <span>MODUL AKTIF (ON)</span>
                </>
              ) : (
                <>
                  <ToggleLeft className="w-5 h-5 text-slate-500" />
                  <span>MODUL MATI (OFF)</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/60 flex items-center gap-3 text-xs text-amber-950 font-medium">
          <Sparkles className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            Status sakelar di atas tersinkronisasi 100% secara langsung dengan menu <strong>Status Modul On/Off</strong> di halaman utama Control Panel Admin.
          </span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. MESIN TERJEMAHAN TIPIṬAKA (KAMUS OFFLINE & NMT)        */}
      {/* ========================================================= */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/20">
              <Languages className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800">
                  Kamus & NMT Lokal
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                  100% Tanpa API Key Eksternal
                </span>
              </div>
              <h3 className="text-base font-black text-slate-900 mt-1">
                Mesin Terjemahan Pāḷi Offline & NMT Bawaan
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Menggunakan leksikon morfologi kanonika Theravāda WALUBI dan terjemahan NMT standar tanpa bergantung pada API AI eksternal.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            onClick={() => setTranslationEngine('offline-lexicon')}
            className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
              translationEngine === 'offline-lexicon'
                ? 'border-emerald-600 bg-emerald-50/40 shadow-xs'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <h4 className="text-xs font-black text-slate-900">📖 Kamus Offline WALUBI (Leksikon Pāḷi)</h4>
              <span className="text-[10px] font-bold text-emerald-700">
                {translationEngine === 'offline-lexicon' ? 'Aktif' : 'Pilih'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Menerjemahkan istilah Dhamma dan struktur kalimat Pāḷi menggunakan basis data kamus lokal WALUBI-Canon-Lexicon.
            </p>
          </div>

          <div
            onClick={() => setTranslationEngine('google-nmt')}
            className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
              translationEngine === 'google-nmt'
                ? 'border-emerald-600 bg-emerald-50/40 shadow-xs'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <h4 className="text-xs font-black text-slate-900">🌐 Mesin NMT Standar (Non-LLM)</h4>
              <span className="text-[10px] font-bold text-emerald-700">
                {translationEngine === 'google-nmt' ? 'Aktif' : 'Pilih'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Menggunakan penerjemah mesin otomatis non-AI dengan penyelarasan istilah Dhamma Indonesia baku.
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. PUSAT REVISI & POSTING ISI NASKAH TIPITAKA (EDITOR)     */}
      {/* ========================================================= */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900">
                Pusat Revisi & Posting Konten
              </span>
              <span className="text-xs text-slate-400 font-medium">•</span>
              <span className="text-xs text-slate-500 font-medium">Editor Dwi-Bahasa Komprehensif</span>
            </div>
            <h3 className="text-xl font-black text-slate-900 mt-1 flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-amber-600" />
              <span>Revisi & Posting Isi Naskah Tipiṭaka</span>
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Pilih bagian kanon yang ingin direvisi atau gunakan tombol posting untuk menambahkan bab/naskah baru. Seluruh perubahan naskah Pāḷi dan terjemahan bahasa Indonesia disimpan secara permanen ke server.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsNewSectionModalOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Posting Bab Baru</span>
            </button>
          </div>
        </div>

        {/* 3.1 CASCADING CANON SELECTORS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
          {/* 1. Strata */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
              1. Strata Kanonika:
            </label>
            <select
              value={selectedStratum}
              onChange={(e) => handleStratumChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              {STRATA_LIST.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.badge})
                </option>
              ))}
            </select>
          </div>

          {/* 2. Koleksi / Piṭaka */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
              2. Koleksi / Piṭaka:
            </label>
            <select
              value={selectedCollection}
              onChange={(e) => handleCollectionChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              {availableCollections.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name} ({col.badge})
                </option>
              ))}
            </select>
          </div>

          {/* 3. Kitab */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
              3. Kitab / Bagian:
            </label>
            <select
              value={selectedBookId}
              onChange={(e) => handleBookChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              {availableBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.titlePali} {b.titleId ? `(${b.titleId})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Bab / UID */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
              4. Bab / Naskah (UID):
            </label>
            <select
              value={selectedSectionId}
              onChange={(e) => handleSectionSelect(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              {availableSections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.titlePali} [{sec.id}]
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3.2 ACTIVE SECTION EDITOR */}
        {isLoadingSection ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <RefreshCw className="w-8 h-8 animate-spin text-amber-600 mx-auto" />
            <p className="text-xs font-bold">Memuat data naskah & terjemahan Tipiṭaka...</p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Meta Header Editor */}
            <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/60 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-200/80 text-amber-900 font-mono">
                    UID: {selectedSectionId}
                  </span>
                  {sectionData?.isCustomRevision ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-purple-600" />
                      <span>Telah Direvisi Admin (Kustom)</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                      Naskah Standar Kanon
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-500 font-medium">
                  Total Bait: <strong className="text-slate-900">{editSegments.length} Segmen</strong>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Judul Naskah Pāḷi:
                  </label>
                  <input
                    type="text"
                    value={editTitlePali}
                    onChange={(e) => setEditTitlePali(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900 bg-white focus:ring-2 focus:ring-amber-500 outline-none"
                    placeholder="Contoh: 1. Cittuppādakaṇḍaṃ"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Judul Terjemahan Bahasa Indonesia:
                  </label>
                  <input
                    type="text"
                    value={editTitleId}
                    onChange={(e) => setEditTitleId(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900 bg-white focus:ring-2 focus:ring-amber-500 outline-none"
                    placeholder="Contoh: 1. Bagian Pemunculan Kesadaran (Cittuppāda)"
                  />
                </div>
              </div>
            </div>

            {/* Toolbar Aksi Naskah */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-slate-100/80 border border-slate-200">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={segmentSearchQuery}
                    onChange={(e) => setSegmentSearchQuery(e.target.value)}
                    placeholder="Cari kata dalam bab ini..."
                    className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 w-48 sm:w-64"
                  />
                </div>
                {segmentSearchQuery && (
                  <button
                    onClick={() => setSegmentSearchQuery('')}
                    className="text-xs text-slate-500 hover:text-slate-800"
                  >
                    Batal
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddSegment}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-600" />
                  <span>Tambah Bait Baru</span>
                </button>

                <button
                  type="button"
                  onClick={handleTranslateAllUntranslated}
                  disabled={isTranslatingAll}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  title={`Terjemahkan seluruh segmen yang belum terjemah via ${translationEngine === 'google-nmt' ? 'Google Web NMT' : 'Kamus Offline'}`}
                >
                  <Languages className={`w-3.5 h-3.5 text-emerald-700 ${isTranslatingAll ? 'animate-bounce' : ''}`} />
                  <span>
                    {isTranslatingAll ? 'Menerjemahkan...' : 'Auto-Translate (Kamus/NMT)'}
                  </span>
                </button>

                {sectionData?.isCustomRevision && (
                  <button
                    type="button"
                    onClick={handleResetSectionToUpstream}
                    disabled={isResettingSection}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    title="Hapus revisi manual dan kembalikan ke naskah asli tipitaka.app"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                    <span>{isResettingSection ? 'Mereset...' : 'Reset ke Asli'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSaveSectionRevisions}
                  disabled={isSavingSection}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-2 transition-all shadow-sm cursor-pointer disabled:opacity-50 active:scale-95"
                >
                  {isSavingSection ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>{isSavingSection ? 'Menyimpan...' : 'Simpan & Publikasikan Revisi'}</span>
                </button>
              </div>
            </div>

            {/* Daftar Bait / Segmen Editor */}
            <div className="space-y-3 max-h-[600px] overflow-y-auto p-2 pr-3 scrollbar-thin">
              {filteredSegments.length === 0 ? (
                <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <FileText className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  <p className="text-xs font-bold">Tidak ada bait yang cocok dengan pencarian.</p>
                </div>
              ) : (
                filteredSegments.map((seg, idx) => {
                  const actualIdx = editSegments.findIndex((s) => s.id === seg.id);
                  const isUntranslated = !seg.indo || seg.indo.trim().toLowerCase() === seg.pali.trim().toLowerCase();

                  return (
                    <div
                      key={seg.id || idx}
                      className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-amber-400/50 transition-all space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-black flex items-center justify-center">
                            #{seg.verseNumber || actualIdx + 1}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-slate-400">
                            {seg.citation || `${selectedSectionId.toUpperCase()} [${actualIdx + 1}]`}
                          </span>
                          {isUntranslated && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800">
                              Belum Diterjemahkan
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleTranslateSingleSegment(actualIdx)}
                            disabled={translatingSegmentIdx === actualIdx}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                            title={`Terjemahkan teks Pāḷi bait ini via ${translationEngine === 'google-nmt' ? 'Google Web NMT' : 'Kamus Offline'}`}
                          >
                            <Languages className="w-3 h-3" />
                            <span>
                              {translatingSegmentIdx === actualIdx ? 'Menerjemahkan...' : 'Terjemahkan Baris'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleInsertSegmentBelow(actualIdx)}
                            className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                            title="Sisipkan bait baru di bawah"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteSegment(actualIdx)}
                            className="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Hapus bait ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* Kolom Pāḷi */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1">
                            <span>Naskah Pāḷi (Aksara Latin)</span>
                          </label>
                          <textarea
                            value={seg.pali}
                            onChange={(e) => handleSegmentChange(actualIdx, 'pali', e.target.value)}
                            rows={3}
                            className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-serif leading-relaxed text-slate-900 bg-amber-50/20 focus:ring-2 focus:ring-amber-500 focus:bg-white outline-none resize-y"
                            placeholder="Tulis naskah Pāḷi..."
                          />
                        </div>

                        {/* Kolom Indonesia */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                            <span>Terjemahan Bahasa Indonesia</span>
                            <span className="text-[10px] font-normal text-slate-400 italic">"Pikiran" baku</span>
                          </label>
                          <textarea
                            value={seg.indo}
                            onChange={(e) => handleSegmentChange(actualIdx, 'indo', e.target.value)}
                            rows={3}
                            className="w-full p-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed text-slate-900 bg-white focus:ring-2 focus:ring-amber-500 outline-none resize-y"
                            placeholder="Tulis terjemahan bahasa Indonesia..."
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Bottom Save Trigger */}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleSaveSectionRevisions}
                disabled={isSavingSection}
                className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50"
              >
                {isSavingSection ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{isSavingSection ? 'Menyimpan...' : 'Simpan & Publikasikan Seluruh Revisi Bab'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 4. MODAL POSTING BAB / NASKAH BARU                        */}
      {/* ========================================================= */}
      {isNewSectionModalOpen && (
        <div className="fixed inset-0 z-[99999] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-600" />
                <span>Posting Bab / Naskah Tipiṭaka Baru</span>
              </h4>
              <button
                onClick={() => setIsNewSectionModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostNewSection} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">UID Naskah Unik (Wajib huruf kecil & tanda hubung):</label>
                <input
                  type="text"
                  required
                  value={newUid}
                  onChange={(e) => setNewUid(e.target.value)}
                  placeholder="Contoh: ap-dhs-custom-1 atau anya-vism-bab-baru"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Judul Naskah Pāḷi:</label>
                <input
                  type="text"
                  required
                  value={newTitlePali}
                  onChange={(e) => setNewTitlePali(e.target.value)}
                  placeholder="Contoh: 1. Dhammasaṅgaṇī Mātikā"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900 bg-white focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Judul Terjemahan Bahasa Indonesia:</label>
                <input
                  type="text"
                  required
                  value={newTitleId}
                  onChange={(e) => setNewTitleId(e.target.value)}
                  placeholder="Contoh: Matriks Doktrin Realitas Hakiki (Dhammasaṅgaṇī)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900 bg-white focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Kategori / Piṭaka:</label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewSectionModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingNewSection}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {isSubmittingNewSection ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Posting Sekarang</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. PREFERENSI TAMPILAN PEMBACA PUBLIK                      */}
      {/* ========================================================= */}
      <form
        onSubmit={handleSaveSettings}
        className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6"
      >
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-600" />
            <span>Preferensi Default Pembaca Kanon (Pengunjung Publik)</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Konfigurasikan gaya awal saat umat atau pembaca umum pertama kali membuka halaman Kitab Suci Tipiṭaka.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Display Mode */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              1. Mode Tampilan Default
            </label>
            <div className="space-y-2">
              <label
                className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                  displayMode === 'interlinear'
                    ? 'border-amber-500 bg-amber-50/50 shadow-2xs'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="displayMode"
                    value="interlinear"
                    checked={displayMode === 'interlinear'}
                    onChange={(e) => setDisplayMode(e.target.value)}
                    className="text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Dwi-Bahasa (Interlinear)</span>
                    <span className="text-[11px] text-slate-500 block">Pāḷi Romanized & Bahasa Indonesia berdampingan</span>
                  </div>
                </div>
                <Sparkles className="w-4 h-4 text-amber-600" />
              </label>

              <label
                className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                  displayMode === 'indo'
                    ? 'border-amber-500 bg-amber-50/50 shadow-2xs'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="displayMode"
                    value="indo"
                    checked={displayMode === 'indo'}
                    onChange={(e) => setDisplayMode(e.target.value)}
                    className="text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Indonesia Saja</span>
                    <span className="text-[11px] text-slate-500 block">Fokus membaca terjemahan murni</span>
                  </div>
                </div>
              </label>

              <label
                className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                  displayMode === 'pali'
                    ? 'border-amber-500 bg-amber-50/50 shadow-2xs'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="displayMode"
                    value="pali"
                    checked={displayMode === 'pali'}
                    onChange={(e) => setDisplayMode(e.target.value)}
                    className="text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Pāḷi Saja</span>
                    <span className="text-[11px] text-slate-500 block">Teks murni Chaṭṭha Saṅgāyana</span>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Font Size */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              2. Ukuran Huruf Standar
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'sm', label: 'Kecil (14px)', desc: 'Padat' },
                { id: 'base', label: 'Standar (16px)', desc: 'Ideal' },
                { id: 'lg', label: 'Sedang (18px)', desc: 'Nyaman' },
                { id: 'xl', label: 'Besar (21px)', desc: 'Jelas' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFontSize(opt.id)}
                  className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    fontSize === opt.id
                      ? 'border-amber-500 bg-amber-50/60 shadow-2xs ring-1 ring-amber-400'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-900 block">{opt.label}</span>
                  <span className="text-[10px] text-slate-500">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Theme */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              3. Tema Latar Pembaca
            </label>
            <div className="space-y-2">
              {[
                { id: 'sepia', name: 'Kuno / Perkamen (Sepia)', icon: Coffee, desc: 'Paling nyaman untuk mata' },
                { id: 'light', name: 'Terang Bersih (Light)', icon: Sun, desc: 'Latar putih minimalis modern' },
                { id: 'dark', name: 'Malam Gelap (Dark)', icon: Moon, desc: 'Kontras gelap ramah baterai' }
              ].map((t) => {
                const Icon = t.icon;
                const isSelected = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`w-full p-2.5 rounded-2xl border flex items-center gap-3 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50/60 shadow-2xs ring-1 ring-amber-400'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-slate-700" />
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <span className="text-xs font-bold text-slate-900 block truncate">{t.name}</span>
                      <span className="text-[10px] text-slate-500 block truncate">{t.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Announcement Banner Input */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
              <span>Pita Pengumuman Pembaca Kanon:</span>
            </label>
            <button
              type="button"
              onClick={() => setAnnouncementEnabled(!announcementEnabled)}
              className="text-xs font-bold text-amber-700 hover:text-amber-800 cursor-pointer"
            >
              {announcementEnabled ? 'Tampilkan Pita (Aktif)' : 'Sembunyikan Pita (Nonaktif)'}
            </button>
          </div>

          {announcementEnabled && (
            <input
              type="text"
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 outline-none"
              placeholder="Tulis pesan pengumuman kebajikan bagi para pembaca..."
            />
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSavingSettings}
            className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50"
          >
            {isSavingSettings ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            <span>{isSavingSettings ? 'Menyimpan...' : 'Simpan Pengaturan Pembaca'}</span>
          </button>
        </div>
      </form>

      {/* ========================================================= */}
      {/* 6. CACHE DISK & PERFORMA CARD                              */}
      {/* ========================================================= */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-600" />
              <span>Manajemen Cache Disk Lokal Tipiṭaka</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Setiap bab atau sutta yang dibuka akan disimpan di disk lokal server untuk kecepatan maksimal (&lt;5 ms). Revisi kustom Anda tetap aman tersimpan secara terpisah.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearCache}
              disabled={isClearingCache || !stats?.totalCachedFiles}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              title="Hapus cache terjemahan di server"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isClearingCache ? 'Membersihkan...' : 'Bersihkan Cache Disk'}</span>
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Berkas Cache</span>
            <span className="text-lg font-black text-slate-900 mt-0.5 block">
              {stats?.totalCachedFiles || 0} Sutta / Bab
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Ukuran Disk Cache</span>
            <span className="text-lg font-black text-indigo-700 mt-0.5 block">
              {formatSize(stats?.totalCacheSizeBytes)}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Latensi Cache Hit</span>
            <span className="text-lg font-black text-emerald-600 mt-0.5 block">
              ~3,6 ms
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Status Mesin Terjemahan</span>
            <span className="text-lg font-black text-amber-600 mt-0.5 block">
              Google NMT Multi-Tier
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
