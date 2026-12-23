/**
 * TipitakaLiveEditorModal.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Modal Editor Materi Kitab Suci Tipiṭaka Secara Live oleh Administrator.
 * Memungkinkan administrator merevisi judul, bait bahasa Pāḷi asli, serta
 * terjemahan bahasa Indonesia secara langsung dan mempublikasikannya seketika.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  BookOpen,
  Sparkles,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  ArrowDown,
  Search,
  CheckCircle2,
  AlertCircle,
  Eye,
  Edit3,
  Languages,
  Zap,
  Loader2,
  ShieldCheck,
  Compass
} from 'lucide-react';
import {
  fetchAdminTipitakaSectionApi,
  updateAdminTipitakaSectionApi,
  resetAdminTipitakaSectionApi,
  translateTipitakaSegmentApi,
  translateTipitakaBatchApi
} from '../../services/api';

export default function TipitakaLiveEditorModal({
  isOpen,
  onClose,
  sectionUid,
  initialData = null,
  onSaveSuccess,
  onResetSuccess,
  targetVerseIdx = null
}) {
  const [activeTab, setActiveTab] = useState('editor'); // 'editor' | 'preview'
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isTranslatingAll, setIsTranslatingAll] = useState(false);
  const [translatingIdx, setTranslatingIdx] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form Fields
  const [titlePali, setTitlePali] = useState('');
  const [titleId, setTitleId] = useState('');
  const [sectionCategory, setSectionCategory] = useState('Tipiṭaka Pāḷi');
  const [segments, setSegments] = useState([]);

  const listRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4500);
  };

  // Muat data bab dari server atau initialData saat modal dibuka
  useEffect(() => {
    if (!isOpen || !sectionUid) return;
    let isMounted = true;

    setErrorMsg('');
    setToast('');
    setSearchQuery('');
    setActiveTab('editor');

    const loadData = async () => {
      setIsLoading(true);
      try {
        const res = await fetchAdminTipitakaSectionApi(sectionUid);
        if (!isMounted) return;
        if (res && res.data) {
          const d = res.data;
          setTitlePali(d.titlePali || initialData?.titlePali || sectionUid);
          setTitleId(d.titleId || initialData?.titleId || '');
          setSectionCategory(d.sectionCategory || initialData?.sectionCategory || 'Tipiṭaka Pāḷi');
          setSegments(Array.isArray(d.segments) ? d.segments : (initialData?.segments || []));
        } else if (initialData) {
          setTitlePali(initialData.titlePali || sectionUid);
          setTitleId(initialData.titleId || '');
          setSectionCategory(initialData.sectionCategory || 'Tipiṭaka Pāḷi');
          setSegments(Array.isArray(initialData.segments) ? initialData.segments : []);
        } else {
          setErrorMsg(res?.error || `Gagal memuat materi untuk "${sectionUid}".`);
        }
      } catch (err) {
        if (!isMounted) return;
        if (initialData) {
          setTitlePali(initialData.titlePali || sectionUid);
          setTitleId(initialData.titleId || '');
          setSectionCategory(initialData.sectionCategory || 'Tipiṭaka Pāḷi');
          setSegments(Array.isArray(initialData.segments) ? initialData.segments : []);
        } else {
          setErrorMsg('Gagal memuat naskah: ' + err.message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, [isOpen, sectionUid]);

  // Auto-scroll ke bait target jika ditentukan
  useEffect(() => {
    if (isOpen && targetVerseIdx !== null && segments.length > 0) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`editor-segment-${targetVerseIdx}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-2', 'ring-amber-500');
        }
      }, 350);
      const highlightTimer = setTimeout(() => {
        const el = document.getElementById(`editor-segment-${targetVerseIdx}`);
        if (el) {
          el.classList.remove('ring-2', 'ring-amber-500');
        }
      }, 3350);
      return () => {
        clearTimeout(timer);
        clearTimeout(highlightTimer);
      };
    }
  }, [isOpen, targetVerseIdx, segments]);

  // Filter segmen berdasarkan pencarian kata kunci
  const filteredSegments = useMemo(() => {
    if (!searchQuery.trim()) {
      return segments.map((seg, idx) => ({ seg, originalIndex: idx }));
    }
    const q = searchQuery.toLowerCase();
    return segments
      .map((seg, idx) => ({ seg, originalIndex: idx }))
      .filter(
        ({ seg }) =>
          (seg.pali && seg.pali.toLowerCase().includes(q)) ||
          (seg.indo && seg.indo.toLowerCase().includes(q)) ||
          (seg.citation && seg.citation.toLowerCase().includes(q)) ||
          String(seg.verseNumber).includes(q)
      );
  }, [segments, searchQuery]);

  // Handler ubah field per segmen
  const handleSegmentChange = (idx, field, value) => {
    setSegments((prev) => {
      const updated = [...prev];
      updated[idx] = {
        ...updated[idx],
        [field]: value
      };
      return updated;
    });
  };

  // Tambah segmen baru di akhir
  const handleAddSegment = () => {
    setSegments((prev) => [
      ...prev,
      {
        id: `${sectionUid}:${prev.length + 1}`,
        verseNumber: prev.length + 1,
        citation: `${sectionUid.toUpperCase()} [${prev.length + 1}]`,
        pali: '',
        indo: ''
      }
    ]);
    showToast(`Bait #${segments.length + 1} ditambahkan di bagian akhir`);
  };

  // Sisipkan segmen di bawah bait tertentu
  const handleInsertBelow = (idx) => {
    setSegments((prev) => {
      const updated = [...prev];
      const newSec = {
        id: `${sectionUid}:${Date.now().toString().slice(-4)}`,
        verseNumber: idx + 2,
        citation: `${sectionUid.toUpperCase()} [${idx + 2}]`,
        pali: '',
        indo: ''
      };
      updated.splice(idx + 1, 0, newSec);
      return updated.map((s, i) => ({
        ...s,
        verseNumber: i + 1,
        citation: s.citation || `${sectionUid.toUpperCase()} [${i + 1}]`
      }));
    });
    showToast(`Bait baru disisipkan di bawah bait #${idx + 1}`);
  };

  // Hapus bait
  const handleDeleteSegment = (idx) => {
    if (window.confirm(`Yakin ingin menghapus bait #${idx + 1}?`)) {
      setSegments((prev) => {
        const filtered = prev.filter((_, i) => i !== idx);
        return filtered.map((s, i) => ({
          ...s,
          verseNumber: i + 1,
          citation: s.citation || `${sectionUid.toUpperCase()} [${i + 1}]`
        }));
      });
      showToast(`Bait #${idx + 1} berhasil dihapus`);
    }
  };

  // Terjemahkan otomatis bait tunggal (NMT / AI)
  const handleTranslateSingle = async (idx) => {
    const seg = segments[idx];
    if (!seg || !seg.pali.trim()) {
      alert('Teks Pāḷi masih kosong. Masukkan teks Pāḷi sebelum menerjemahkan.');
      return;
    }

    setTranslatingIdx(idx);
    try {
      const res = await translateTipitakaSegmentApi(seg.pali, titlePali || 'Tipiṭaka');
      if (res && res.translation) {
        handleSegmentChange(idx, 'indo', res.translation);
        showToast(`Bait #${idx + 1} berhasil diterjemahkan!`);
      } else {
        alert(res?.error || 'Gagal menerjemahkan bait.');
      }
    } catch (err) {
      alert('Terjadi kesalahan terjemahan: ' + err.message);
    } finally {
      setTranslatingIdx(null);
    }
  };

  // Terjemahkan otomatis seluruh bait yang belum memiliki terjemahan via Kamus Offline / NMT
  const handleTranslateAll = async () => {
    const untranslated = segments
      .map((seg, idx) => ({ seg, idx }))
      .filter(({ seg }) => !seg.indo || !seg.indo.trim() || seg.indo.trim().toLowerCase() === seg.pali.trim().toLowerCase());

    if (untranslated.length === 0) {
      alert('Seluruh bait sudah memiliki terjemahan bahasa Indonesia.');
      return;
    }

    if (
      !window.confirm(
        `Terjemahkan otomatis ${untranslated.length} bait yang belum memiliki terjemahan menggunakan Kamus Offline / NMT?`
      )
    ) {
      return;
    }

    setIsTranslatingAll(true);
    let successCount = 0;

    try {
      const batchItems = untranslated.map((item) => ({
        id: item.idx,
        pali: item.seg.pali
      }));

      const batchRes = await translateTipitakaBatchApi(batchItems, titlePali || 'Tipiṭaka');

      if (batchRes && batchRes.success && Array.isArray(batchRes.translations) && batchRes.translations.length > 0) {
        const translationMap = new Map();
        for (const tr of batchRes.translations) {
          const idx = Number(tr.id);
          if (segments[idx] && tr.translation) {
            translationMap.set(idx, tr.translation);
          }
        }
        successCount = translationMap.size;
        if (successCount > 0) {
          setSegments((prev) =>
            prev.map((seg, idx) =>
              translationMap.has(idx) ? { ...seg, indo: translationMap.get(idx) } : seg
            )
          );
        }
      } else {
        // Fallback per bait
        for (const item of untranslated) {
          try {
            const res = await translateTipitakaSegmentApi(item.seg.pali, titlePali || 'Tipiṭaka');
            if (res && res.translation) {
              handleSegmentChange(item.idx, 'indo', res.translation);
              successCount++;
            }
          } catch (e) {
            console.warn(`Gagal menerjemahkan bait index ${item.idx}:`, e);
          }
        }
      }

      showToast(`Selesai! ${successCount} dari ${untranslated.length} bait berhasil diterjemahkan.`);
    } catch (err) {
      alert('Gagal menerjemahkan: ' + err.message);
    } finally {
      setIsTranslatingAll(false);
    }
  };

  // Simpan materi secara langsung (Live) ke server
  const handleSaveLive = async () => {
    if (!titlePali.trim()) {
      alert('Judul Pāḷi tidak boleh kosong.');
      return;
    }

    setIsSaving(true);
    setErrorMsg('');

    try {
      const payload = {
        titlePali: titlePali.trim(),
        titleId: titleId.trim() || `Kitab ${titlePali.trim()}`,
        sectionCategory: sectionCategory.trim(),
        segments: segments.map((s, idx) => ({
          id: s.id || `${sectionUid}:${idx + 1}`,
          verseNumber: Number(s.verseNumber || idx + 1),
          citation: s.citation || `${sectionUid.toUpperCase()} [${s.verseNumber || idx + 1}]`,
          pali: (s.pali || '').trim(),
          indo: (s.indo || '').trim()
        }))
      };

      const res = await updateAdminTipitakaSectionApi(sectionUid, payload);

      if (res && res.success) {
        showToast('Materi Tipiṭaka berhasil diperbarui secara live!');
        if (onSaveSuccess) {
          onSaveSuccess(res.data || payload);
        }
        setTimeout(() => {
          onClose();
        }, 800);
      } else {
        setErrorMsg(res?.error || 'Gagal menyimpan perubahan materi Tipiṭaka.');
      }
    } catch (err) {
      setErrorMsg('Kesalahan sistem saat menyimpan: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Reset ke naskah kanon standar tipitaka.app
  const handleResetStandard = async () => {
    if (
      !window.confirm(
        `Reset naskah bab "${titlePali || sectionUid}" ke versi kanon standar asli?\nSemua revisi kustom yang pernah dibuat akan dihapus.`
      )
    ) {
      return;
    }

    setIsResetting(true);
    try {
      const res = await resetAdminTipitakaSectionApi(sectionUid);
      if (res && res.success) {
        showToast('Naskah berhasil di-reset ke versi kanon standar.');
        if (onResetSuccess) {
          onResetSuccess();
        }
        setTimeout(() => {
          onClose();
        }, 1000);
      } else {
        alert(res?.error || 'Gagal me-reset naskah.');
      }
    } catch (err) {
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setIsResetting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-gray-200 dark:border-zinc-800 shadow-2xl w-full max-w-5xl my-auto overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* MODAL HEADER */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#163a83] via-[#1a4499] to-[#0f2352] text-white flex items-center justify-between gap-4 shrink-0 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-gray-950 flex items-center justify-center font-black shadow-md shrink-0">
              <Edit3 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-amber-400 text-gray-950">
                  Mode Administrator (Live)
                </span>
                <span className="text-xs font-mono text-blue-200">
                  UID: {sectionUid}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black tracking-tight text-white truncate">
                Edit Materi Tipiṭaka: {titlePali || sectionUid}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Tabs (Form Editor vs Live Preview) */}
            <div className="hidden sm:flex items-center bg-white/10 p-1 rounded-xl text-xs font-bold border border-white/15">
              <button
                type="button"
                onClick={() => setActiveTab('editor')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'editor'
                    ? 'bg-amber-400 text-gray-950 shadow-xs'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Formulir Bait ({segments.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'preview'
                    ? 'bg-amber-400 text-gray-950 shadow-xs'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Pratinjau Dwi-Bahasa</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              title="Tutup jendela editor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* TOAST / ERROR NOTIFICATION */}
        {toast && (
          <div className="p-3 bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 px-6 shrink-0 animate-in slide-in-from-top-1">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-red-600 text-white text-xs font-bold flex items-center gap-2 px-6 shrink-0 animate-in slide-in-from-top-1">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* MODAL BODY (SCROLLABLE) */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-gray-50/50 dark:bg-zinc-900/50" ref={listRef}>
          {isLoading ? (
            <div className="py-20 text-center space-y-3">
              <Loader2 className="w-10 h-10 text-amber-500 animate-spin mx-auto" />
              <p className="text-sm font-bold text-gray-600 dark:text-gray-300">
                Memuat materi kanon Tipiṭaka...
              </p>
            </div>
          ) : activeTab === 'editor' ? (
            <>
              {/* 1. METADATA SECTION */}
              <div className="p-5 rounded-2xl bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 shadow-2xs space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-zinc-700">
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-amber-600" />
                    <span>Informasi & Judul Bagian Kanon</span>
                  </h3>
                  <span className="text-[11px] text-gray-500 font-mono">
                    {segments.length} Bait Terdaftar
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-300">
                      Judul Bahasa Pāḷi <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={titlePali}
                      onChange={(e) => setTitlePali(e.target.value)}
                      placeholder="Contoh: Yamakavagga"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-gray-100 font-bold focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-300">
                      Judul Terjemahan Indonesia
                    </label>
                    <input
                      type="text"
                      value={titleId}
                      onChange={(e) => setTitleId(e.target.value)}
                      placeholder="Contoh: Bait Berganda / Pasangan"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-gray-100 font-medium focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-300">
                      Kategori Kanon / Kitab
                    </label>
                    <input
                      type="text"
                      value={sectionCategory}
                      onChange={(e) => setSectionCategory(e.target.value)}
                      placeholder="Contoh: Khuddaka Nikāya - Sutta Piṭaka"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-gray-100 font-medium focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              {/* 2. SEGMENT ACTIONS TOOLBAR */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-zinc-800 p-3.5 rounded-2xl border border-gray-200 dark:border-zinc-700 shadow-2xs">
                {/* Search within segments */}
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari dalam bait (kata Pāḷi / Indonesia)..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* Batch Actions */}
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleAddSegment}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Tambah Bait</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleTranslateAll}
                    disabled={isTranslatingAll}
                    className={`px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-all ${
                      isTranslatingAll ? 'opacity-70 cursor-wait' : ''
                    }`}
                    title="Terjemahkan otomatis bait yang belum memiliki terjemahan dengan Kamus Offline / NMT"
                  >
                    <Languages className="w-3.5 h-3.5 text-amber-300" />
                    <span>{isTranslatingAll ? 'Menerjemahkan...' : 'Auto-Translate (Kamus/NMT)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetStandard}
                    disabled={isResetting}
                    className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-700 font-bold text-xs border border-gray-200 dark:border-zinc-700 flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Kembalikan materi ke versi kanon standar asli"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isResetting ? 'Me-reset...' : 'Reset Standar'}</span>
                  </button>
                </div>
              </div>

              {/* 3. SEGMENTS CARD LIST */}
              <div className="space-y-4">
                {filteredSegments.length === 0 ? (
                  <div className="py-12 text-center space-y-2 bg-white dark:bg-zinc-800 rounded-3xl border border-dashed border-gray-200 dark:border-zinc-700">
                    <p className="text-sm font-bold text-gray-500">
                      {searchQuery ? `Tidak ada bait yang cocok dengan pencarian "${searchQuery}".` : 'Belum ada bait dalam bab ini.'}
                    </p>
                    <button
                      type="button"
                      onClick={handleAddSegment}
                      className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-xs"
                    >
                      + Tambah Bait Pertama
                    </button>
                  </div>
                ) : (
                  filteredSegments.map(({ seg, originalIndex }) => (
                    <div
                      key={seg.id || originalIndex}
                      id={`editor-segment-${originalIndex}`}
                      className="p-5 rounded-2xl bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 shadow-2xs space-y-3 relative group transition-all"
                    >
                      {/* Segment Header */}
                      <div className="flex items-center justify-between gap-3 pb-2 border-b border-gray-100 dark:border-zinc-700/60">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 text-xs font-black flex items-center justify-center">
                            {seg.verseNumber || originalIndex + 1}
                          </span>
                          <span className="text-xs font-mono font-bold text-gray-500">
                            {seg.citation || `${sectionUid.toUpperCase()} [${originalIndex + 1}]`}
                          </span>
                        </div>

                        {/* Quick Action Buttons */}
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleTranslateSingle(originalIndex)}
                            disabled={translatingIdx === originalIndex}
                            className={`px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                              translatingIdx === originalIndex ? 'opacity-60 cursor-wait' : ''
                            }`}
                            title="Terjemahkan bait Pāḷi ini ke bahasa Indonesia secara otomatis (NMT)"
                          >
                            <Zap className="w-3 h-3 text-amber-500" />
                            <span>{translatingIdx === originalIndex ? 'Menerjemahkan...' : 'Terjemahkan NMT'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleInsertBelow(originalIndex)}
                            className="p-1 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                            title="Sisipkan bait baru di bawah"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteSegment(originalIndex)}
                            className="p-1 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                            title="Hapus bait ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Textareas: Pali on Top, Indonesia Below */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Pali Text Input */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                            Naskah Pāḷi (Chaṭṭha Saṅgāyana)
                          </label>
                          <textarea
                            rows={3}
                            value={seg.pali || ''}
                            onChange={(e) => handleSegmentChange(originalIndex, 'pali', e.target.value)}
                            placeholder="Ketik bait naskah bahasa Pāḷi..."
                            className="w-full p-3 rounded-xl border border-amber-200 dark:border-zinc-700 bg-amber-50/20 dark:bg-zinc-900 font-serif text-sm leading-relaxed text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                          />
                        </div>

                        {/* Indonesian Translation Input */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-black uppercase tracking-wider text-blue-800 dark:text-blue-300 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
                            Terjemahan Bahasa Indonesia Baku
                          </label>
                          <textarea
                            rows={3}
                            value={seg.indo || ''}
                            onChange={(e) => handleSegmentChange(originalIndex, 'indo', e.target.value)}
                            placeholder="Ketik terjemahan bahasa Indonesia yang setia dan akurat..."
                            className="w-full p-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm leading-relaxed text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            /* 4. LIVE PREVIEW TAB */
            <div className="space-y-4 max-w-3xl mx-auto">
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-center space-y-1">
                <span className="text-xs font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider">
                  Pratinjau Dwi-Bahasa (Pāḷi + Indonesia)
                </span>
                <h3 className="text-xl font-serif font-black text-amber-950 dark:text-amber-100">
                  {titlePali} ({titleId})
                </h3>
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  {sectionCategory} • {segments.length} Bait
                </p>
              </div>

              <div className="space-y-3">
                {segments.map((seg, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 space-y-2 shadow-2xs"
                  >
                    <div className="text-[10px] font-black uppercase tracking-wider text-amber-700 font-mono">
                      {seg.citation || `Bait ${idx + 1}`}
                    </div>
                    <blockquote className="font-serif text-base font-bold text-amber-950 dark:text-amber-200 italic leading-relaxed">
                      "{seg.pali}"
                    </blockquote>
                    <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed font-medium pt-1 border-t border-gray-100 dark:border-zinc-700">
                      "{seg.indo}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* MODAL FOOTER */}
        <div className="px-6 py-4 bg-white dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-800 flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-gray-500 hidden sm:flex items-center gap-1.5 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Perubahan materi akan tersimpan langsung ke cache kanon publik.</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800 text-xs font-bold transition-colors cursor-pointer"
            >
              Batal
            </button>

            <button
              type="button"
              onClick={handleSaveLive}
              disabled={isSaving || isLoading}
              className={`px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5 ${
                isSaving ? 'opacity-70 cursor-wait' : ''
              }`}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan & Mempublikasikan...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 text-amber-300" />
                  <span>Simpan & Publikasikan Live</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
