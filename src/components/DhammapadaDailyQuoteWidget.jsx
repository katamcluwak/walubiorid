import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  BookOpen,
  Share2,
  Copy,
  Check,
  RotateCw,
  Quote,
  ExternalLink,
  ChevronRight,
  HeartHandshake
} from 'lucide-react';
import { TIPITAKA_CORE_TEXTS } from '../data/tipitakaCoreTexts';

// Flatten all Dhammapada canonical verses across all 26 Vaggas
const ALL_DHAMMAPADA_VERSES = (() => {
  if (!TIPITAKA_CORE_TEXTS) return [];
  const chapters = Object.keys(TIPITAKA_CORE_TEXTS)
    .filter((k) => k.startsWith('dhp-'))
    .map((k) => TIPITAKA_CORE_TEXTS[k]);

  return chapters.flatMap((chap) =>
    (chap.segments || []).map((seg) => ({
      ...seg,
      vaggaNumber: chap.vaggaNumber,
      vaggaPali: chap.titlePali,
      vaggaId: chap.titleId,
      chapterId: chap.chapterId
    }))
  );
})();

export default function DhammapadaDailyQuoteWidget({ onNavigate }) {
  // Deterministic daily index based on day of the year
  const initialIndex = useMemo(() => {
    if (!ALL_DHAMMAPADA_VERSES.length) return 0;
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now - start;
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    return dayOfYear % ALL_DHAMMAPADA_VERSES.length;
  }, []);

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [copied, setCopied] = useState(false);

  const currentVerse = ALL_DHAMMAPADA_VERSES[currentIndex] || {
    citation: 'Dhammapada 1',
    vaggaPali: 'Yamakavagga',
    vaggaId: 'Bait Berpasangan',
    pali: 'Manopubbaṅgamā dhammā, manoseṭṭhā manomayā...',
    indo: 'Pikiran adalah pelopor dari segala sesuatu; pikiran adalah pemimpin, segala sesuatu dibuat oleh pikiran.'
  };

  const handleNextQuote = () => {
    if (!ALL_DHAMMAPADA_VERSES.length) return;
    setCurrentIndex((prev) => (prev + 1) % ALL_DHAMMAPADA_VERSES.length);
  };

  const handleRandomQuote = () => {
    if (!ALL_DHAMMAPADA_VERSES.length) return;
    const randomIndex = Math.floor(Math.random() * ALL_DHAMMAPADA_VERSES.length);
    setCurrentIndex(randomIndex);
  };

  const handleCopy = async () => {
    const textToCopy = `"${currentVerse.indo}"\n\n— ${currentVerse.citation} (${currentVerse.vaggaPali}: ${currentVerse.vaggaId})\nPāḷi: ${currentVerse.pali}\n\nSumber: Tipiṭaka WALUBI (https://walubi.or.id)`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      setCopied(false);
    }
  };

  const handleShareWhatsApp = () => {
    const shareMessage = `*Ayat Dhammapada Hari Ini — DPP WALUBI*\n\n"${currentVerse.indo}"\n\n— *${currentVerse.citation}* (${currentVerse.vaggaPali} — ${currentVerse.vaggaId})\n\n_Teks Pāḷi:_ "${currentVerse.pali}"\n\nBaca naskah suci Tipiṭaka selengkapnya di:\nhttps://walubi.or.id/tipitaka?book=kn-dhp`;
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleOpenTipitaka = () => {
    if (typeof onNavigate === 'function') {
      onNavigate('tipitaka', { book: 'kn-dhp', chapter: currentVerse.chapterId });
    }
  };

  return (
    <section
      aria-label="Santapan Rohani Ayat Dhammapada Hari Ini"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6"
    >
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-50 via-white to-orange-50/40 border border-amber-200/80 shadow-md hover:shadow-lg transition-all duration-300">
        {/* Subtle Decorative Buddhist Wheel Watermark */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 text-amber-200/25 pointer-events-none select-none">
          <svg viewBox="0 0 200 200" fill="currentColor" className="w-full h-full opacity-60">
            <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="6" />
            <circle cx="100" cy="100" r="26" fill="none" stroke="currentColor" strokeWidth="6" />
            <circle cx="100" cy="100" r="10" fill="currentColor" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
              <line
                key={angle}
                x1="100"
                y1="100"
                x2={100 + 74 * Math.cos((angle * Math.PI) / 180)}
                y2={100 + 74 * Math.sin((angle * Math.PI) / 180)}
                stroke="currentColor"
                strokeWidth="5"
              />
            ))}
          </svg>
        </div>

        {/* Top Accent Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-red-600 via-amber-500 to-yellow-400"></div>

        <div className="p-5 sm:p-7 relative z-10">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-red-700 bg-red-100/70 px-2 py-0.5 rounded-full">
                    Santapan Rohani Harian
                  </span>
                  <span className="text-[11px] font-bold text-amber-900/80">
                    Kanon Tipitaka Pāḷi
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <span>Ayat Dhammapada Hari Ini</span>
                  <span className="text-xs font-bold text-amber-700 font-mono">
                    ({currentVerse.citation})
                  </span>
                </h3>
              </div>
            </div>

            {/* Quick Actions (Random / Next Verse) */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleRandomQuote}
                className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-amber-100/60 text-slate-700 text-xs font-bold border border-amber-200 transition-all cursor-pointer flex items-center gap-1 shadow-2xs hover:text-amber-900"
                title="Tampilkan hikmah Dhammapada lainnya secara acak"
              >
                <RotateCw className="w-3.5 h-3.5 text-amber-600" />
                <span className="hidden sm:inline">Acak Hikmah</span>
              </button>

              <button
                type="button"
                onClick={handleNextQuote}
                className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                title="Beralih ke bait berikutnya"
              >
                <span>Bait Berikutnya</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quote Body */}
          <div className="py-4 sm:py-5">
            {/* Indonesian Translation (Main Highlight) */}
            <div className="relative pl-6 sm:pl-8">
              <Quote className="w-5 h-5 text-amber-400 absolute left-0 top-0 opacity-80" />
              <blockquote className="text-base sm:text-lg md:text-xl font-medium text-slate-900 leading-relaxed tracking-tight italic">
                "{currentVerse.indo}"
              </blockquote>
            </div>

            {/* Original Pali Chaṭṭha Saṅgāyana Text */}
            {currentVerse.pali && (
              <div className="mt-3.5 pl-6 sm:pl-8">
                <p className="text-xs sm:text-sm font-serif italic text-amber-900/80 leading-relaxed bg-amber-100/40 p-2.5 rounded-xl border border-amber-200/50">
                  <span className="font-sans font-bold text-[10px] tracking-wider uppercase text-amber-800 mr-1.5 not-italic">
                    Pāḷi Chaṭṭha Saṅgāyana:
                  </span>
                  {currentVerse.pali}
                </p>
              </div>
            )}

            {/* Vagga Context Metadata */}
            <div className="mt-3 pl-6 sm:pl-8 flex items-center gap-2 text-xs text-slate-500 flex-wrap">
              <span className="font-bold text-slate-700">
                Bab: {currentVerse.vaggaPali}
              </span>
              <span>•</span>
              <span className="text-slate-600">
                {currentVerse.vaggaId}
              </span>
              <span>•</span>
              <span className="text-slate-500 font-mono text-[11px]">
                {currentVerse.citation}
              </span>
            </div>
          </div>

          {/* Footer Action Bar */}
          <div className="pt-3.5 border-t border-amber-100 flex flex-wrap items-center justify-between gap-3">
            {/* Share & Copy Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* WhatsApp Share Button */}
              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all cursor-pointer active:scale-95"
                title="Bagikan santapan rohani ini ke WhatsApp"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Bagikan ke WhatsApp</span>
              </button>

              {/* Copy Quote Button */}
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs border transition-all cursor-pointer shadow-2xs ${
                  copied
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                }`}
                title="Salin kutipan ke papan klip"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Salin Kutipan</span>
                  </>
                )}
              </button>
            </div>

            {/* Full Tipitaka Explorer Link */}
            <button
              type="button"
              onClick={handleOpenTipitaka}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 hover:text-red-800 transition-colors cursor-pointer group"
            >
              <BookOpen className="w-3.5 h-3.5 text-red-600 group-hover:scale-110 transition-transform" />
              <span>Buka Kitab Suci Tipiṭaka WALUBI</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
