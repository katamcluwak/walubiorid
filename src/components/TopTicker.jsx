import React from 'react';
import { Volume2, Sparkles, Clock, Radio } from 'lucide-react';
import { ARTICLES_DATA } from '../data/walubiData';
import { useAdmin } from '../context/AdminContext';
import TopTickerCalendar from './common/TopTickerCalendar';
import TopTickerWeather from './common/TopTickerWeather';

export default function TopTicker({ onSelectArticle, latestArticles = [], onOpenLiturgyModal }) {
  const { dpdBroadcasts } = useAdmin();

  // Use recent articles for ticker items with safe fallback
  const safeList = (Array.isArray(latestArticles) && latestArticles.length > 0) ? latestArticles : ARTICLES_DATA;
  
  // Combine with DPD instant broadcasts so provincial updates run at top speed
  const broadcastItems = (dpdBroadcasts || []).map(bc => ({
    id: `bc-${bc.id}`,
    title: `[${bc.province}] ${bc.title}`,
    isBroadcast: true
  }));

  const tickerItems = [...broadcastItems, ...safeList].slice(0, 10);

  return (
    <div className="bg-[#0b0f19] text-white text-xs border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-4">
        {/* Left: Ticker Badge & Marquee */}
        <div className="flex items-center gap-2.5 sm:gap-3 overflow-hidden flex-1">
          {/* Informasi Suhu Berdasarkan IP Pengakses Daerah */}
          <TopTickerWeather />

          <div className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-gray-950 font-bold px-2.5 py-0.5 rounded text-[11px] uppercase tracking-wider shrink-0 shadow-sm">
            <Sparkles className="w-3 h-3 fill-current" />
            <span>Kilas Berita</span>
          </div>
          
          <div className="overflow-hidden whitespace-nowrap relative flex-1">
            <div className="animate-ticker inline-flex items-center gap-8 text-gray-300">
              {tickerItems.map((art, idx) => (
                <button
                  key={`ticker-1-${art.id || idx}`}
                  onClick={() => onSelectArticle(art)}
                  className="hover:text-amber-400 transition-colors cursor-pointer text-left font-medium inline-flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"></span>
                  <span className="truncate max-w-[260px] sm:max-w-[380px]">{art.title}</span>
                </button>
              ))}
              {/* Duplicate for seamless infinite loop */}
              {tickerItems.map((art, idx) => (
                <button
                  key={`ticker-2-${art.id || idx}`}
                  onClick={() => onSelectArticle(art)}
                  className="hover:text-amber-400 transition-colors cursor-pointer text-left font-medium inline-flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"></span>
                  <span className="truncate max-w-[260px] sm:max-w-[380px]">{art.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Date & Edition Info (Alternating Gregorian & Buddhist Lunar Calendar) */}
        <TopTickerCalendar onOpenLiturgyModal={onOpenLiturgyModal} />
      </div>
    </div>
  );
}
