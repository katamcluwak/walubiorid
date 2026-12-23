import React, { useState, useEffect, useMemo } from 'react';
import { Clock, Moon, Sparkles } from 'lucide-react';

const INDO_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const INDO_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const LUNAR_HOKKIEN_MONTHS = [
  '',
  'Cia Gwee (Bulan 1)',
  'Ji Gwee (Bulan 2)',
  'Sa Gwee (Bulan 3)',
  'Si Gwee (Bulan 4 / Waisak)',
  'Go Gwee (Bulan 5)',
  'Lak Gwee (Bulan 6 / Asadha)',
  'Cit Gwee (Bulan 7 / Ullambana)',
  'Pwe Gwee (Bulan 8)',
  'Kauw Gwee (Bulan 9)',
  'Cap Gwee (Bulan 10 / Kathina)',
  'Cap It Gwee (Bulan 11)',
  'Cap Ji Gwee (Bulan 12)'
];

const LUNAR_HOKKIEN_SHORT = [
  '', 'Cia Gwee', 'Ji Gwee', 'Sa Gwee', 'Si Gwee', 'Go Gwee', 'Lak Gwee',
  'Cit Gwee', 'Pwe Gwee', 'Kauw Gwee', 'Cap Gwee', 'Cap It Gwee', 'Cap Ji Gwee'
];

export default function TopTickerCalendar({ onOpenLiturgyModal }) {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [mode, setMode] = useState('masehi'); // 'masehi' | 'lunar'
  const [isHovered, setIsHovered] = useState(false);

  // Update clock every minute so time/day stays strictly in sync
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Alternating cycle between Masehi and Buddhist Lunar Calendar every 5 seconds
  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setMode((prev) => (prev === 'masehi' ? 'lunar' : 'masehi'));
    }, 5000);
    return () => clearInterval(interval);
  }, [isHovered]);

  // Gregorian format (Masehi)
  const gregorianData = useMemo(() => {
    const dayName = INDO_DAYS[currentDate.getDay()];
    const dayNum = currentDate.getDate();
    const monthName = INDO_MONTHS[currentDate.getMonth()];
    const yearNum = currentDate.getFullYear();
    return {
      text: `${dayName}, ${dayNum} ${monthName} ${yearNum} · Edisi Digital Jakarta`,
      shortText: `${dayName}, ${dayNum} ${monthName} ${yearNum}`
    };
  }, [currentDate]);

  // Buddhist Lunar Calendar format (Kalender Lunar Buddhis)
  const lunarData = useMemo(() => {
    let lDay = 1;
    let lMonth = 1;

    try {
      const fmt = new Intl.DateTimeFormat('id-ID-u-ca-chinese', {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric'
      });
      const parts = fmt.formatToParts(currentDate);
      for (const p of parts) {
        if (p.type === 'day') lDay = parseInt(p.value, 10);
        if (p.type === 'month') lMonth = parseInt(p.value, 10);
      }
    } catch (e) {
      lDay = currentDate.getDate();
      lMonth = currentDate.getMonth() + 1;
    }

    // Buddhist Era (BE) in Indonesia is Gregorian year + 544
    const beYear = currentDate.getFullYear() + 544;

    let phaseName = 'Penanggalan Buddhis';
    if (lDay === 1) {
      phaseName = 'Ce It (Bulan Baru)';
    } else if (lDay === 15) {
      phaseName = 'Cap Go (Purnama Siddhi)';
    } else if (lDay === 8 || lDay === 23) {
      phaseName = 'Hari Uposatha';
    }

    const monthShort = LUNAR_HOKKIEN_SHORT[lMonth] || `Bulan ${lMonth}`;
    const monthFull = LUNAR_HOKKIEN_MONTHS[lMonth] || `Bulan ${lMonth}`;

    return {
      lDay,
      lMonth,
      beYear,
      phaseName,
      isFullMoon: lDay === 15,
      isNewMoon: lDay === 1,
      text: `${lDay} ${monthShort} ${beYear} BE · ${phaseName}`,
      fullText: `Tanggal ${lDay} ${monthFull} ${beYear} BE · ${phaseName}`
    };
  }, [currentDate]);

  const toggleMode = () => {
    setMode((prev) => (prev === 'masehi' ? 'lunar' : 'masehi'));
  };

  return (
    <div
      onClick={toggleMode}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="hidden md:flex items-center gap-2 text-gray-400 hover:text-gray-200 font-medium text-[11px] shrink-0 border-l border-gray-800 pl-4 cursor-pointer select-none transition-colors group"
      title="Klik untuk beralih antara Kalender Masehi & Kalender Lunar Buddhis (BE)"
    >
      {/* Icon with smooth transition */}
      <div className="relative w-4 h-4 flex items-center justify-center shrink-0">
        {mode === 'masehi' ? (
          <Clock className="w-3.5 h-3.5 text-amber-500 transition-all duration-300 group-hover:scale-110" />
        ) : (
          <Moon
            className={`w-3.5 h-3.5 text-amber-400 transition-all duration-300 group-hover:scale-110 ${
              lunarData.isFullMoon ? 'fill-amber-400 text-amber-300 animate-pulse' : 'fill-amber-400/20'
            }`}
          />
        )}
      </div>

      {/* Dynamic Animated Text Label */}
      <div className="relative overflow-hidden min-w-[230px] h-[18px] flex items-center">
        {mode === 'masehi' ? (
          <div
            key="masehi"
            className="flex items-center gap-1.5 animate-in fade-in slide-in-from-bottom-1 duration-300 w-full"
          >
            <span className="truncate">{gregorianData.text}</span>
          </div>
        ) : (
          <div
            key="lunar"
            className="flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1 duration-300 w-full text-amber-300/90 font-medium"
          >
            <span className="truncate">{lunarData.text}</span>
          </div>
        )}
      </div>

      {/* Subtle Mini Switcher Indicators */}
      <div className="flex items-center gap-1 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity pl-1">
        <span
          className={`w-1.5 h-1.5 rounded-full transition-all ${
            mode === 'masehi' ? 'bg-amber-500 scale-110' : 'bg-gray-600'
          }`}
          title="Kalender Masehi"
        />
        <span
          className={`w-1.5 h-1.5 rounded-full transition-all ${
            mode === 'lunar' ? 'bg-amber-400 scale-110' : 'bg-gray-600'
          }`}
          title="Kalender Lunar Buddhis (BE)"
        />
      </div>

      {/* Tautan Kalender Liturgis */}
      {onOpenLiturgyModal && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenLiturgyModal();
          }}
          className="ml-1 px-1.5 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-[10px] font-bold text-amber-300 transition-colors shrink-0"
          title="Buka Kalender Liturgis Resmi Buddhis 2570 BE / 2026 (.ics)"
        >
          Lihat Kalender
        </button>
      )}
    </div>
  );
}
