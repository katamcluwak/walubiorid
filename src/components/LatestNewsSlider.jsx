import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Clock, Calendar, Flame, Pause, Play, ArrowRight } from 'lucide-react';
import { ARTICLES_DATA } from '../data/walubiData';
import { DEFAULT_ARTICLE_IMAGE, applyImageFallback } from '../utils/defaultImages';

export default function LatestNewsSlider({ articles = [], onSelectArticle }) {
  // Always ensure we have valid articles to display with fallback
  const safeArticles = (Array.isArray(articles) && articles.length > 0) ? articles : ARTICLES_DATA;
  const sliderArticles = safeArticles.slice(0, 5);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(null);

  // Auto slide every 5.5 seconds unless hovered or paused
  useEffect(() => {
    if (isPaused || sliderArticles.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % sliderArticles.length);
    }, 5500);

    return () => clearInterval(interval);
  }, [isPaused, sliderArticles.length]);

  const handlePrev = (e) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? sliderArticles.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % sliderArticles.length);
  };

  // Touch swipe support for mobile
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) handleNext();
    else if (diff < -50) handlePrev();
    touchStartX.current = null;
  };

  const currentArticle = sliderArticles[currentIndex] || sliderArticles[0] || ARTICLES_DATA[0];

  return (
    <div
      className="group relative rounded-3xl overflow-hidden bg-gray-950 shadow-md border border-gray-100/50 h-[440px] sm:h-[480px] lg:h-[490px] flex flex-col justify-between p-5 sm:p-6 lg:p-7 select-none transition-shadow duration-300"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label="Slider 5 Berita Terbaru"
    >
      {/* Background Image Slides with Smooth Fade */}
      <div className="absolute inset-0">
        {sliderArticles.map((art, idx) => (
          <div
            key={`slide-bg-${art.id || idx}`}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              idx === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <img
              src={art.image}
              alt={art.title}
              loading={idx === 0 ? "eager" : "lazy"}
              ref={(img) => {
                if (img) img.setAttribute('fetchpriority', idx === 0 ? 'high' : 'low');
              }}
              decoding="async"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
              onError={(e) => applyImageFallback(e, DEFAULT_ARTICLE_IMAGE)}
            />
            {/* Dark Vignette Overlay for Crisp Contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/30 transition-opacity duration-300"></div>
          </div>
        ))}
      </div>

      {/* Top Slider Pill & Counter */}
      <div className="relative z-20 flex items-center justify-between mb-auto pb-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/20 text-white text-xs font-bold shadow-sm">
          <Flame className="w-3.5 h-3.5 text-red-500 fill-current animate-pulse" />
          <span className="tracking-wide">5 BERITA TERBARU</span>
          <span className="text-white/60">|</span>
          <span className="text-red-400 font-extrabold">{currentIndex + 1} / {sliderArticles.length}</span>
        </div>

        {/* Auto-play status icon */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsPaused(!isPaused);
          }}
          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center p-2 rounded-full bg-black/50 text-white/80 hover:text-white backdrop-blur-md border border-white/10 transition-colors cursor-pointer"
          title={isPaused ? "Lanjutkan Slide Otomatis" : "Jeda Slide"}
          aria-label={isPaused ? "Lanjutkan Slide" : "Jeda Slide"}
        >
          {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Slide Navigation Arrows */}
      <button
        onClick={handlePrev}
        className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 min-w-[42px] min-h-[42px] w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-opacity opacity-85 sm:opacity-0 group-hover:opacity-100 hover:scale-110 shadow-lg cursor-pointer"
        aria-label="Berita Sebelumnya"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button
        onClick={handleNext}
        className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 min-w-[42px] min-h-[42px] w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-opacity opacity-85 sm:opacity-0 group-hover:opacity-100 hover:scale-110 shadow-lg cursor-pointer"
        aria-label="Berita Selanjutnya"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Main Slide Content Overlay */}
      <div
        onClick={() => onSelectArticle && onSelectArticle(currentArticle)}
        className="relative z-20 space-y-2 sm:space-y-2.5 cursor-pointer pt-4"
      >
        {/* Category Badge & Read Time */}
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] sm:text-xs font-bold uppercase tracking-wider shadow-sm ${
              currentArticle.isWorldNews
                ? 'bg-blue-950/90 text-amber-300 border border-amber-400/40'
                : 'bg-red-600 text-white'
            }`}
          >
            <Sparkles className={`w-3 h-3 fill-current ${currentArticle.isWorldNews ? 'text-amber-400' : 'text-white'}`} />
            <span>
              {currentArticle.isWorldNews
                ? `📚 Artikel Buddhis • ${currentArticle.shortSource || 'Internasional'}`
                : (currentArticle.category || "Warta Walubi")}
            </span>
          </span>
          <span className="text-xs text-gray-300 font-medium inline-flex items-center gap-1">
            <Clock className="w-3 h-3 text-red-400" />
            <span>{currentArticle.readTime || '3 min read'}</span>
          </span>
        </div>

        {/* Title */}
        <h2 className="text-sm sm:text-base md:text-lg font-bold text-white leading-snug tracking-tight drop-shadow-md group-hover:text-red-200 transition-colors line-clamp-2">
          {currentArticle.title}
        </h2>

        {/* Excerpt */}
        <p className="text-gray-200 text-xs sm:text-sm leading-relaxed line-clamp-2 max-w-3xl drop-shadow-xs font-normal">
          {currentArticle.excerpt}
        </p>

        {/* Metadata */}
        <div className="pt-1 flex flex-wrap items-center gap-2.5 text-xs text-gray-300 font-medium">
          <span className="text-white font-semibold">{currentArticle.author || 'walubi_4dm1n'}</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3 text-gray-400" />
            <span>{currentArticle.date}</span>
          </span>
          <span className="hidden sm:inline">•</span>
          <span className="text-red-400 font-bold inline-flex items-center gap-1">
            <span>Baca Lengkap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      {/* Interactive 5 Thumbnails Preview Bar (Visible on tablet & desktop) */}
      <div className="relative z-20 hidden md:grid grid-cols-5 gap-2 pt-3 mt-3 border-t border-white/15">
        {sliderArticles.map((art, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={`thumb-preview-${art.id || idx}`}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(idx);
              }}
              className={`flex items-center gap-2 p-1.5 rounded-xl transition-colors text-left cursor-pointer border ${
                isActive
                  ? 'bg-red-600/30 border-red-500 shadow-md ring-1 ring-red-400'
                  : 'bg-black/40 border-white/10 hover:bg-white/10 opacity-75 hover:opacity-100'
              }`}
            >
              <img
                src={art.image}
                alt={art.title || `Berita ${idx + 1}`}
                loading="lazy"
                decoding="async"
                className="w-8 h-8 rounded-lg object-cover shrink-0"
                onError={(e) => applyImageFallback(e, DEFAULT_ARTICLE_IMAGE)}
              />
              <div className="min-w-0 flex-1">
                <span className={`text-[10px] font-extrabold uppercase block truncate ${isActive ? 'text-red-300' : 'text-gray-300'}`}>
                  Berita {idx + 1}
                </span>
                <span className="text-[11px] font-semibold text-white truncate block leading-tight">
                  {art.title}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Mobile Indicator Dots */}
      <div className="relative z-20 flex md:hidden items-center gap-1 pt-1 mt-1 border-t border-white/10">
        {sliderArticles.map((art, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={`dot-${art.id || idx}`}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(idx);
              }}
              className="min-h-[40px] min-w-[40px] px-1 flex items-center justify-center cursor-pointer"
              title={`Buka Berita ke-${idx + 1}`}
              aria-label={`Slide ${idx + 1}`}
            >
              <span
                className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                  isActive
                    ? 'w-8 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]'
                    : 'w-3 bg-white/30 hover:bg-white/60'
                }`}
              />
            </button>
          );
        })}
      </div>

    </div>
  );
}
