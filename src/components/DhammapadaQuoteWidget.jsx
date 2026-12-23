/**
 * DhammapadaQuoteWidget.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Modul Renungan Kutipan Suci Dhammapada (Khuddaka Nikāya - Tipiṭaka)
 * Mengambil materi secara acak dari seluruh 26 Vagga (Bait 1 hingga Bait 423),
 * menampilkan teks asli bahasa Pāḷi di atas dan terjemahan bahasa Indonesia di bawahnya,
 * berganti secara otomatis setiap 2 jam sekali.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import React, { useState, useEffect, useMemo } from 'react';
import {
  Copy,
  Check,
  Quote,
  Compass,
  ArrowRight
} from 'lucide-react';
import { TIPITAKA_CORE_TEXTS } from '../data/tipitakaCoreTexts';

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

// Palet 5 Warna Luhur Bendera Buddhis (Chabbannaraṁsi / Sadwarna)
// Berganti secara berurutan dan estetis setiap kali materi kutipan berotasi:
// 1. Nīla (Biru) - Cinta Kasih (Metta) & Perdamaian
// 2. Pīta (Kuning) - Kebijaksanaan & Jalan Tengah
// 3. Lohita (Merah) - Semangat Luhur & Kebajikan
// 4. Odāta (Putih) - Kemurnian Dharma & Kebebasan Hakiki
// 5. Manjiṭṭha (Jingga / Oranye) - Hikmah Mendalam & Keteguhan Batin
const BUDDHIST_FLAG_THEMES = [
  {
    name: 'Biru (Nīla)',
    cardBg: 'bg-gradient-to-br from-blue-50/95 via-sky-50/75 to-indigo-50/85 border-blue-200/90 shadow-blue-900/5',
    wheelBorder: 'border-blue-900',
    quoteIcon: 'text-blue-600/50',
    paliText: 'text-[#122240]',
    divider: 'via-blue-400',
    dividerEmblem: 'text-blue-600',
    indoText: 'text-slate-800',
    footerBorder: 'border-blue-200/80',
    footerText: 'text-blue-950',
    footerIcon: 'text-blue-700',
    copyBtn: 'bg-white/90 hover:bg-white text-blue-900 border-blue-300',
    link: 'text-blue-900 hover:text-blue-950',
    linkIcon: 'text-blue-700'
  },
  {
    name: 'Kuning (Pīta)',
    cardBg: 'bg-gradient-to-br from-amber-50/95 via-yellow-50/75 to-amber-100/85 border-amber-200/90 shadow-amber-900/5',
    wheelBorder: 'border-amber-900',
    quoteIcon: 'text-amber-600/50',
    paliText: 'text-[#2c2219]',
    divider: 'via-amber-400',
    dividerEmblem: 'text-amber-600',
    indoText: 'text-slate-800',
    footerBorder: 'border-amber-300/60',
    footerText: 'text-amber-950',
    footerIcon: 'text-amber-700',
    copyBtn: 'bg-white/90 hover:bg-white text-amber-900 border-amber-300',
    link: 'text-amber-900 hover:text-amber-950',
    linkIcon: 'text-amber-700'
  },
  {
    name: 'Merah (Lohita)',
    cardBg: 'bg-gradient-to-br from-rose-50/95 via-red-50/75 to-pink-50/85 border-rose-200/90 shadow-rose-900/5',
    wheelBorder: 'border-rose-900',
    quoteIcon: 'text-rose-600/50',
    paliText: 'text-[#381619]',
    divider: 'via-rose-400',
    dividerEmblem: 'text-rose-600',
    indoText: 'text-slate-800',
    footerBorder: 'border-rose-200/80',
    footerText: 'text-rose-950',
    footerIcon: 'text-rose-700',
    copyBtn: 'bg-white/90 hover:bg-white text-rose-900 border-rose-300',
    link: 'text-rose-900 hover:text-rose-950',
    linkIcon: 'text-rose-700'
  },
  {
    name: 'Putih (Odāta)',
    cardBg: 'bg-gradient-to-br from-white via-slate-50/90 to-zinc-100/85 border-slate-200/90 shadow-slate-900/5',
    wheelBorder: 'border-slate-800',
    quoteIcon: 'text-slate-500/50',
    paliText: 'text-slate-900',
    divider: 'via-slate-400',
    dividerEmblem: 'text-slate-600',
    indoText: 'text-slate-700',
    footerBorder: 'border-slate-200',
    footerText: 'text-slate-900',
    footerIcon: 'text-slate-700',
    copyBtn: 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300',
    link: 'text-slate-900 hover:text-slate-950',
    linkIcon: 'text-slate-700'
  },
  {
    name: 'Jingga (Manjiṭṭha)',
    cardBg: 'bg-gradient-to-br from-orange-50/95 via-amber-50/75 to-orange-100/85 border-orange-200/90 shadow-orange-900/5',
    wheelBorder: 'border-orange-900',
    quoteIcon: 'text-orange-600/50',
    paliText: 'text-[#3b2011]',
    divider: 'via-orange-400',
    dividerEmblem: 'text-orange-600',
    indoText: 'text-slate-800',
    footerBorder: 'border-orange-200/80',
    footerText: 'text-orange-950',
    footerIcon: 'text-orange-700',
    copyBtn: 'bg-white/90 hover:bg-white text-orange-900 border-orange-300',
    link: 'text-orange-950 hover:text-black',
    linkIcon: 'text-orange-700'
  }
];

export default function DhammapadaQuoteWidget({ onNavigate }) {
  // 1. Kumpulkan seluruh 423 bait Dhammapada dari Vagga 1 sampai Vagga 26
  const allQuotes = useMemo(() => {
    const list = [];
    for (let i = 1; i <= 26; i++) {
      const key = `dhp-v${i}`;
      const vagga = TIPITAKA_CORE_TEXTS[key];
      if (vagga && Array.isArray(vagga.segments)) {
        vagga.segments.forEach((seg) => {
          list.push({
            id: seg.id || `dhp${seg.verseNumber}`,
            verseNumber: seg.verseNumber,
            citation: seg.citation || `Dhammapada Bait ${seg.verseNumber}`,
            pali: (seg.pali || '').replace(/^[A-Z][a-z]+vatthu\s*/, '').trim(),
            indo: seg.indo || '',
            vaggaNumber: i,
            vaggaTitlePali: vagga.titlePali || `Vagga ${i}`,
            vaggaTitleId: vagga.titleId || 'Bagian Dhammapada',
            chapterId: key
          });
        });
      }
    }
    return list;
  }, []);

  // 2. Pemilihan kutipan deterministik acak berdasarkan slot waktu 2 jam
  const getIndexForSlot = (slot) => {
    if (allQuotes.length === 0) return 0;
    let hash = (slot ^ 0x9e3779b9) * 1664525 + 1013904223;
    hash = (hash ^ (hash >>> 16)) >>> 0;
    return hash % allQuotes.length;
  };

  // State rotasi 2 jam
  const [currentSlot, setCurrentSlot] = useState(() => Math.floor(Date.now() / TWO_HOURS_MS));
  const [isCopied, setIsCopied] = useState(false);

  // Periksa rotasi waktu setiap 30 detik untuk memastikan pergantian otomatis tepat setiap 2 jam
  useEffect(() => {
    const checkSlot = () => {
      const slot = Math.floor(Date.now() / TWO_HOURS_MS);
      if (slot !== currentSlot) {
        setCurrentSlot(slot);
      }
    };
    const interval = setInterval(checkSlot, 30000);
    return () => clearInterval(interval);
  }, [currentSlot]);

  // Quote yang aktif ditampilkan berdasarkan slot 2 jam
  const currentQuote = useMemo(() => {
    if (allQuotes.length === 0) return null;
    const index = getIndexForSlot(currentSlot);
    return allQuotes[index];
  }, [allQuotes, currentSlot]);

  // Berganti warna background secara bergantian mengambil warna bendera Buddhis (Biru, Kuning, Merah, Putih, Jingga)
  const currentTheme = useMemo(() => {
    const idx = Math.abs(currentSlot) % BUDDHIST_FLAG_THEMES.length;
    return BUDDHIST_FLAG_THEMES[idx];
  }, [currentSlot]);

  // Salin kutipan ke clipboard
  const handleCopyQuote = async () => {
    if (!currentQuote) return;
    const shareText = `"${currentQuote.pali}"\n\n"${currentQuote.indo}"\n\n— Kitab Dhammapada Bait ${currentQuote.verseNumber} (Vagga ${currentQuote.vaggaNumber}: ${currentQuote.vaggaTitlePali})\nKitab Suci Tipiṭaka WALUBI`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareText;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    } catch {
      alert('Gagal menyalin kutipan.');
    }
  };

  // Buka langsung di pembaca Tipitaka
  const handleOpenInTipitaka = () => {
    if (!currentQuote) return;
    if (onNavigate) {
      onNavigate('tipitaka', {
        pitaka: 'sp',
        book: 'kn-dhp',
        chapter: currentQuote.chapterId,
        verse: currentQuote.verseNumber
      });
    }
  };

  if (!currentQuote) return null;

  return (
    <div className={`relative overflow-hidden rounded-3xl ${currentTheme.cardBg} shadow-sm hover:shadow-md transition-all duration-500 p-5 sm:p-6 lg:p-7`}>
      
      {/* Ornamen Latar Belakang Roda Dhamma (Dharmachakra Emas Transparan 15% Berputar Lembut) */}
      <div className="absolute -right-8 -top-8 w-52 h-52 sm:w-64 sm:h-64 opacity-15 pointer-events-none select-none flex items-center justify-center overflow-hidden">
        <img
          src="/images/dharma-wheel-gold.png"
          alt="Roda Dhamma"
          className="w-full h-full object-contain animate-[spin_120s_linear_infinite]"
        />
      </div>

      <div className="relative z-10 space-y-4">
        
        {/* Teks Kutipan Dwi-Bahasa: Pāḷi Asli di atas, Terjemahan Indonesia di bawah */}
        <div className="space-y-3.5">
          
          {/* Naskah Pāḷi */}
          <div className="relative pl-7 sm:pl-9">
            <Quote className={`w-5 h-5 sm:w-6 sm:h-6 ${currentTheme.quoteIcon} absolute left-0 top-0.5`} />
            <blockquote className={`font-serif text-base sm:text-lg lg:text-xl font-bold leading-relaxed ${currentTheme.paliText} italic tracking-tight`}>
              "{currentQuote.pali}"
            </blockquote>
          </div>

          {/* Garis Pemisah Emas Berornamen */}
          <div className="flex items-center gap-3 py-0.5">
            <div className={`h-px bg-gradient-to-r from-transparent ${currentTheme.divider} to-transparent flex-1`} />
            <span className={`${currentTheme.dividerEmblem} text-xs font-serif font-black`}>☸</span>
            <div className={`h-px bg-gradient-to-r from-transparent ${currentTheme.divider} to-transparent flex-1`} />
          </div>

          {/* Terjemahan Bahasa Indonesia Baku */}
          <div className="pl-7 sm:pl-9 space-y-1">
            <p className={`text-xs sm:text-sm lg:text-base leading-relaxed ${currentTheme.indoText} font-medium`}>
              "{currentQuote.indo}"
            </p>
          </div>
        </div>

        {/* Footer Info & Tautan Pembaca Tipiṭaka */}
        <div className={`pt-3 border-t ${currentTheme.footerBorder} flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs`}>
          <div className={`flex items-center gap-1.5 ${currentTheme.footerText} font-bold`}>
            <Compass className={`w-3.5 h-3.5 ${currentTheme.footerIcon} shrink-0`} />
            <span>
              Kitab Dhammapada Bait {currentQuote.verseNumber} • Vagga {currentQuote.vaggaNumber}: {currentQuote.vaggaTitlePali} ({currentQuote.vaggaTitleId})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyQuote}
              className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer active:scale-95 ${currentTheme.copyBtn}`}
              title="Salin kutipan Pāḷi dan terjemahan"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className={`w-3.5 h-3.5 ${currentTheme.footerIcon}`} />
                  <span>Salin</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleOpenInTipitaka}
              className={`inline-flex items-center gap-1.5 text-xs font-black cursor-pointer group ${currentTheme.link}`}
            >
              <span>Buka di Tipiṭaka</span>
              <ArrowRight className={`w-3.5 h-3.5 ${currentTheme.linkIcon} group-hover:translate-x-1 transition-transform`} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
