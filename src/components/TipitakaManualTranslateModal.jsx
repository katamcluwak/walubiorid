import React, { useState, useEffect, useMemo } from 'react';
import {
  PenTool,
  Edit3,
  Check,
  X,
  Sparkles,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Save,
  RotateCcw,
  Copy,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  Globe
} from 'lucide-react';
import { translateTipitakaPublicSegmentApi, updateAdminTipitakaSectionApi } from '../services/api';

// Glosarium istilah Buddhis & Diakritik Pāḷi untuk disisipkan cepat
const QUICK_BUDDHIST_TERMS = [
  { label: 'anicca', insert: 'anicca (ketidaktetapan)' },
  { label: 'dukkha', insert: 'dukkha (penderitaan)' },
  { label: 'anattā', insert: 'anattā (tanpa inti kekal)' },
  { label: 'nibbāna', insert: 'nibbāna (kedamaian sejati)' },
  { label: 'dhamma', insert: 'dhamma (ajaran kebenaran)' },
  { label: 'saṅgha', insert: 'saṅgha (persamuan mulia)' },
  { label: 'kamma', insert: 'kamma (perbuatan)' },
  { label: 'citta', insert: 'citta (batin/pikiran)' },
  { label: 'sīla', insert: 'sīla (moralitas luhur)' },
  { label: 'samādhi', insert: 'samādhi (konsentrasi benar)' },
  { label: 'paññā', insert: 'paññā (kebijaksanaan)' },
  { label: 'mettā', insert: 'mettā (cinta kasih)' },
  { label: 'karuṇā', insert: 'karuṇā (welas asih)' }
];

export default function TipitakaManualTranslateModal({
  isOpen,
  onClose,
  chapterTitlePali = '',
  chapterTitleId = '',
  chapterKey = '',
  verses = [],
  initialVerseIndex = 0,
  userAiTranslations = {},
  onSaveVerseTranslation,
  isAdmin = false,
  showToast
}) {
  const [currentIdx, setCurrentIdx] = useState(initialVerseIndex);
  const [inputText, setInputText] = useState('');
  const [isAiDraftLoading, setIsAiDraftLoading] = useState(false);
  const [isServerSaving, setIsServerSaving] = useState(false);
  const [copiedPali, setCopiedPali] = useState(false);
  const [activeWordLookup, setActiveWordLookup] = useState(null);

  // Sync index when initialVerseIndex changes or modal opens
  useEffect(() => {
    if (isOpen) {
      const validIdx = Math.max(0, Math.min(initialVerseIndex, verses.length - 1));
      setCurrentIdx(validIdx);
    }
  }, [isOpen, initialVerseIndex, verses.length]);

  const currentVerse = verses[currentIdx] || null;
  const verseKey = currentVerse ? (currentVerse.id || `verse-${currentIdx}`) : '';
  const existingOverride = (chapterKey && userAiTranslations[chapterKey])
    ? userAiTranslations[chapterKey][verseKey]
    : null;

  // Initialize input text when current verse changes
  useEffect(() => {
    if (currentVerse) {
      if (existingOverride && typeof existingOverride.indo === 'string') {
        setInputText(existingOverride.indo);
      } else {
        setInputText(currentVerse.indo || '');
      }
      setActiveWordLookup(null);
    }
  }, [currentIdx, currentVerse, existingOverride]);

  if (!isOpen || !currentVerse) return null;

  // Split Pāḷi words for interactive token chip lookup
  const paliWords = (currentVerse.pali || '')
    .replace(/[.,;?!:—"“”()]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1);

  // Insert term at cursor or append
  const handleInsertTerm = (term) => {
    setInputText((prev) => (prev ? `${prev} ${term}` : term));
  };

  // Gunakan saran Kamus Offline / NMT sebagai draf awal
  const handleFetchAiDraft = async () => {
    if (!currentVerse.pali) return;
    setIsAiDraftLoading(true);
    try {
      const res = await translateTipitakaPublicSegmentApi(currentVerse.pali, '', 'offline-lexicon');
      const suggested = res?.translation || res?.translatedText;
      if (res && res.success && suggested) {
        setInputText(suggested);
        if (showToast) showToast('Saran terjemahan Kamus/NMT berhasil dimuat ke draf editor!', 'success');
      } else {
        if (showToast) showToast('Gagal memuat saran terjemahan: ' + (res?.error || 'Koneksi terputus'), 'error');
      }
    } catch (err) {
      if (showToast) showToast('Gagal memuat draf terjemahan: ' + err.message, 'error');
    } finally {
      setIsAiDraftLoading(false);
    }
  };

  // Simpan Terjemahan Manual ke Memori Lokal & Bacaan Pengguna
  const handleSaveLocal = (shouldAdvance = false) => {
    if (!currentVerse) return;
    const trimmed = inputText.trim();
    if (!trimmed) {
      if (showToast) showToast('Teks terjemahan tidak boleh kosong.', 'error');
      return;
    }

    onSaveVerseTranslation({
      chapterKey,
      verseId: verseKey,
      indo: trimmed,
      originalIndo: currentVerse.originalIndo || currentVerse.indo,
      isManualTranslated: true,
      engine: 'manual',
      updatedAt: new Date().toISOString()
    });

    if (showToast) showToast(`Bait ${currentVerse.verseNumber || currentIdx + 1} berhasil disimpan ke terjemahan Anda!`, 'success');

    if (shouldAdvance && currentIdx < verses.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    }
  };

  // Admin: Simpan dan Publikasikan Permanen ke Server WALUBI
  const handleSaveServerAdmin = async () => {
    if (!isAdmin) return;
    const trimmed = inputText.trim();
    if (!trimmed) {
      if (showToast) showToast('Teks terjemahan tidak boleh kosong.', 'error');
      return;
    }

    setIsServerSaving(true);
    try {
      // 1. Simpan dulu ke local state
      handleSaveLocal(false);

      // 2. Buat array segments baru dengan pembaruan bait ini
      const updatedSegments = verses.map((v, i) => {
        if (i === currentIdx) {
          return {
            ...v,
            indo: trimmed
          };
        }
        return v;
      });

      const payload = {
        titlePali: chapterTitlePali,
        titleId: chapterTitleId,
        segments: updatedSegments
      };

      const res = await updateAdminTipitakaSectionApi(chapterKey, payload);
      if (res && res.success) {
        if (showToast) showToast('Revisi terjemahan berhasil dipublikasikan permanen ke server WALUBI!', 'success');
      } else {
        if (showToast) showToast('Gagal menyimpan ke server: ' + (res?.error || 'Kesalahan otentikasi'), 'error');
      }
    } catch (err) {
      if (showToast) showToast('Gagal sinkronisasi ke server: ' + err.message, 'error');
    } finally {
      setIsServerSaving(false);
    }
  };

  // Salin teks Pāḷi ke clipboard
  const handleCopyPali = () => {
    if (currentVerse.pali) {
      navigator.clipboard.writeText(currentVerse.pali);
      setCopiedPali(true);
      setTimeout(() => setCopiedPali(false), 2000);
    }
  };

  // Reset ke naskah bawaan
  const handleResetToDefault = () => {
    const orig = currentVerse.originalIndo || currentVerse.indo || '';
    setInputText(orig);
    if (showToast) showToast('Draf dikembalikan ke naskah bawaan.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 w-full max-w-4xl max-h-[92vh] rounded-3xl shadow-2xl border border-amber-300 dark:border-zinc-700 flex flex-col overflow-hidden text-slate-800 dark:text-gray-100">
        
        {/* 1. Header Bar */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-900 via-teal-950 to-slate-900 text-white flex items-center justify-between border-b border-emerald-500/20 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <PenTool className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black tracking-tight text-white truncate">
                  Studio Terjemahan Manual Tipiṭaka
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Presisi Umat & Ahli
                </span>
              </div>
              <p className="text-xs text-slate-300 truncate">
                {chapterTitlePali} • {chapterTitleId}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
            title="Tutup Studio"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2. Verse Stepper Navigation */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-50 dark:bg-zinc-800/60 border-b border-slate-200 dark:border-zinc-700 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
              disabled={currentIdx === 0}
              className="p-1.5 rounded-xl bg-white dark:bg-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-600 border border-slate-200 dark:border-zinc-600 disabled:opacity-40 transition-all cursor-pointer"
              title="Bait Sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-xs font-black text-slate-800 dark:text-gray-200 px-2">
              Bait {currentVerse.verseNumber || currentIdx + 1} dari {verses.length}
            </span>

            <button
              type="button"
              onClick={() => setCurrentIdx((prev) => Math.min(verses.length - 1, prev + 1))}
              disabled={currentIdx >= verses.length - 1}
              className="p-1.5 rounded-xl bg-white dark:bg-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-600 border border-slate-200 dark:border-zinc-600 disabled:opacity-40 transition-all cursor-pointer"
              title="Bait Berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {existingOverride?.isManualTranslated ? (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 flex items-center gap-1 border border-emerald-300 dark:border-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Diterjemahkan Manual
              </span>
            ) : existingOverride?.isAiTranslated ? (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 flex items-center gap-1 border border-amber-300">
                <Sparkles className="w-3 h-3 text-amber-600" />
                Draf AI
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700 dark:bg-zinc-700 dark:text-slate-300">
                Terjemahan Bawaan
              </span>
            )}

            {currentVerse.citation && (
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-white dark:bg-zinc-800 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-zinc-700">
                {currentVerse.citation}
              </span>
            )}
          </div>
        </div>

        {/* 3. Main Workspace Area (Scrollable) */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          
          {/* Card 1: Pāḷi Canonical Source */}
          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-zinc-800/80 border border-amber-200 dark:border-zinc-700 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Teks Naskah Pāḷi (Chaṭṭha Saṅgāyana)
              </span>
              <button
                type="button"
                onClick={handleCopyPali}
                className="text-[11px] font-bold text-amber-700 dark:text-amber-400 hover:text-amber-900 flex items-center gap-1 cursor-pointer"
                title="Salin Naskah Pāḷi"
              >
                {copiedPali ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedPali ? 'Tersalin' : 'Salin Pāḷi'}
              </button>
            </div>

            <p className="font-serif text-base sm:text-lg leading-relaxed text-slate-900 dark:text-amber-100 font-semibold select-text">
              {currentVerse.pali || '(Teks Pāḷi tidak tersedia)'}
            </p>

            {/* Clickable Word Tokens for Quick Inspection */}
            {paliWords.length > 0 && (
              <div className="pt-2 border-t border-amber-200/60 dark:border-zinc-700">
                <div className="text-[10px] font-bold text-slate-500 dark:text-gray-400 mb-1.5">
                  Klik kata Pāḷi untuk disisipkan atau diperiksa:
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto p-1">
                  {paliWords.map((word, wIdx) => (
                    <button
                      key={wIdx}
                      type="button"
                      onClick={() => {
                        setActiveWordLookup(word);
                        handleInsertTerm(`(${word})`);
                      }}
                      className="px-2 py-0.5 rounded-lg text-xs font-serif bg-white dark:bg-zinc-700 hover:bg-amber-100 dark:hover:bg-zinc-600 text-slate-700 dark:text-gray-200 border border-amber-200 dark:border-zinc-600 transition-all cursor-pointer"
                      title={`Klik untuk menyisipkan "(${word})"`}
                    >
                      {word}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Card 2: Original Reference Translation */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-200 dark:border-zinc-700 text-xs space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Referensi Terjemahan Bawaan:
            </div>
            <p className="text-slate-600 dark:text-slate-300 italic leading-relaxed">
              "{currentVerse.originalIndo || currentVerse.indo || 'Belum ada terjemahan resmi'}"
            </p>
          </div>

          {/* Card 3: Manual Translation Textarea Editor */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-white flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5 text-emerald-600" />
                Terjemahan Bahasa Indonesia Manual:
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleFetchAiDraft}
                  disabled={isAiDraftLoading}
                  className="px-2.5 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 font-bold text-[11px] flex items-center gap-1.5 transition-all cursor-pointer border border-amber-400/40 disabled:opacity-50"
                  title="Gunakan Kamus Pāḷi Offline / NMT untuk mengisi draf awal"
                >
                  {isAiDraftLoading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3 text-amber-600" />}
                  <span>{isAiDraftLoading ? 'Mengambil Saran...' : 'Saran Kamus/NMT ke Draf'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetToDefault}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 dark:text-slate-300 font-bold text-[11px] flex items-center gap-1 transition-all cursor-pointer"
                  title="Kembalikan teks ke terjemahan bawaan"
                >
                  <RotateCcw className="w-3 h-3 text-slate-500" />
                  <span>Pulihkan</span>
                </button>
              </div>
            </div>

            <textarea
              rows={4}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Tuliskan terjemahan Bahasa Indonesia yang tepat, jernih, dan selaras dengan Dhamma..."
              className="w-full p-4 rounded-2xl text-sm leading-relaxed border-2 border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-gray-100 focus:outline-hidden focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 shadow-inner transition-all font-sans"
            />

            {/* Quick Insert Buddhist Terms Bar */}
            <div className="space-y-1 pt-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Sisipkan Istilah Dhamma & Diakritik:
              </span>
              <div className="flex flex-wrap gap-1">
                {QUICK_BUDDHIST_TERMS.map((term, tIdx) => (
                  <button
                    key={tIdx}
                    type="button"
                    onClick={() => handleInsertTerm(term.insert)}
                    className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 hover:bg-emerald-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-zinc-700 transition-all cursor-pointer"
                  >
                    +{term.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 4. Action Footer */}
        <div className="p-4 sm:p-5 bg-slate-50 dark:bg-zinc-800/80 border-t border-slate-200 dark:border-zinc-700 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 dark:text-gray-400 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Terjemahan manual otomatis disimpan di peramban Anda.</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white dark:bg-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-600 text-slate-700 dark:text-gray-300 font-bold text-xs border border-slate-200 dark:border-zinc-600 cursor-pointer transition-all"
            >
              Tutup
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={handleSaveServerAdmin}
                disabled={isServerSaving}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-black text-xs shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all"
                title="Simpan permanen naskah ini ke basis data resmi server WALUBI"
              >
                {isServerSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>{isServerSaving ? 'Menyimpan Server...' : 'Publikasikan ke Server'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleSaveLocal(false)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Simpan Bait Ini</span>
            </button>

            {currentIdx < verses.length - 1 && (
              <button
                type="button"
                onClick={() => handleSaveLocal(true)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-800 hover:from-emerald-800 hover:to-teal-900 text-white font-black text-xs shadow-md flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <span>Simpan & Lanjut</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
