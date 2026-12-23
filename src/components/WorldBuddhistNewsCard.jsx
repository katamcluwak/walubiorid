import React, { useState, useEffect } from 'react';
import {
  Globe,
  Sparkles,
  Bot,
  ArrowRight,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { DEFAULT_WORLD_BUDDHIST_NEWS } from '../data/worldBuddhistNewsData';
import { fetchWorldBuddhistNewsApi } from '../services/api';

export default function WorldBuddhistNewsCard({ onOpenModal }) {
  const [allNews, setAllNews] = useState(() => {
    try {
      const saved = localStorage.getItem('walubi_world_buddhist_news');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_WORLD_BUDDHIST_NEWS;
  });

  const [newsIndex, setNewsIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [randomTwoNews, setRandomTwoNews] = useState([]);

  // Sync dengan backend API
  useEffect(() => {
    let isMounted = true;
    fetchWorldBuddhistNewsApi().then((data) => {
      if (isMounted) {
        if (Array.isArray(data)) {
          setAllNews(data);
          try {
            if (data.length > 0) {
              localStorage.setItem('walubi_world_buddhist_news', JSON.stringify(data));
            } else {
              localStorage.removeItem('walubi_world_buddhist_news');
            }
          } catch {}
        }
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Pilih 2 berita saja secara random dari Warta Dunia untuk beranda depan
  useEffect(() => {
    if (Array.isArray(allNews) && allNews.length > 0) {
      const shuffled = [...allNews].sort(() => 0.5 - Math.random());
      setRandomTwoNews(shuffled.slice(0, 2));
      setNewsIndex(0);
    } else {
      setRandomTwoNews([]);
    }
  }, [allNews]);

  const topNews = randomTwoNews.length > 0 ? randomTwoNews : allNews.slice(0, 2);
  const currentItem = topNews[newsIndex] || topNews[0] || (DEFAULT_WORLD_BUDDHIST_NEWS && DEFAULT_WORLD_BUDDHIST_NEWS[0]);

  // Auto-rotate featured story every 6 seconds if not hovered
  useEffect(() => {
    if (isPaused || topNews.length <= 1) return;
    const interval = setInterval(() => {
      setNewsIndex((prev) => (prev + 1) % topNews.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused, topNews.length]);

  if (!currentItem) return null;

  return (
    <div
      onClick={onOpenModal}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="bg-gradient-to-br from-[#0a1931] via-[#102a5c] to-[#071329] rounded-2xl p-5 text-white shadow-md relative overflow-hidden group cursor-pointer border border-blue-800/40 hover:border-amber-400/50 hover:shadow-xl transition-all flex flex-col justify-between"
      title="Buka Artikel Buddhis Dunia Terkini (Bahasa Indonesia EYD)"
    >
      {/* Subtle globe & cosmos watermark background */}
      <div className="absolute right-[-15px] bottom-[-20px] w-36 h-36 opacity-10 pointer-events-none group-hover:opacity-20 group-hover:scale-110 transition-all duration-700">
        <Globe className="w-full h-full text-blue-200" />
      </div>

      <div className="relative z-10 space-y-3">
        {/* Top Header Badge */}
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-black uppercase tracking-wider border border-amber-400/30 flex items-center gap-1.5 shadow-2xs max-w-[72%] truncate" title={`📚 Artikel Buddhis • Sumber Asli: ${currentItem.source}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping shrink-0" />
            <Sparkles className="w-2.5 h-2.5 fill-current shrink-0" />
            <span className="truncate">📚 Artikel Buddhis • {currentItem.shortSource || (currentItem.source ? currentItem.source.split('&')[0].trim() : 'Media Internasional')}</span>
          </span>

          <span className="text-xs font-bold text-amber-300 group-hover:text-amber-200 flex items-center gap-1 transition-colors">
            <span>{allNews.length} Artikel</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </div>

        {/* Dynamic Story Display */}
        <div className="space-y-1.5 min-h-[92px]">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-200">
            <span>{currentItem.flag || '🌍'}</span>
            <span>{currentItem.country}</span>
            <span className="text-blue-400">•</span>
            <span className="text-amber-300/90 text-[10px] font-extrabold uppercase">
              {currentItem.category}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-black text-white leading-snug group-hover:text-amber-300 transition-colors line-clamp-2">
            {currentItem.title}
          </h3>

          <p className="text-xs text-blue-200/90 leading-relaxed font-normal line-clamp-2 text-justify">
            {currentItem.summary}
          </p>
        </div>

        {/* Interactive Indicator Dots */}
        <div className="flex items-center gap-1.5 pt-1">
          {topNews.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setNewsIndex(idx);
              }}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                newsIndex === idx ? 'w-5 bg-amber-400' : 'w-1.5 bg-white/20 hover:bg-white/40'
              }`}
              title={`Warta ${idx + 1}`}
            />
          ))}
        </div>

        {/* Bottom Interactive Teaser Footer */}
        <div className="pt-2.5 border-t border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center p-1 border border-white/20 text-amber-400">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] text-blue-200 font-bold truncate max-w-[150px]">
              {currentItem.shortSource || (currentItem.source ? currentItem.source.split('&')[0].trim() : 'DPP WALUBI')}
            </span>
          </div>

          <span className="text-xs text-amber-300 font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
            <span>Buka Artikel Buddhis</span>
            <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </div>
  );
}
