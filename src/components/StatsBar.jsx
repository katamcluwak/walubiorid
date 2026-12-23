import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ChevronRight, Sparkles, MapPin } from 'lucide-react';
import { STATS_DATA, DPD_DATA } from '../data/walubiData';
import { useAdmin } from '../context/AdminContext';
import AnimatedCounter from './common/AnimatedCounter';
import {
  MAP_VIEWBOX,
  INDONESIA_PATHS,
  WALUBI_DPD_MAPPING,
  PROVINCE_CENTROIDS
} from '../data/indonesiaMapData';

export default function StatsBar({ stats = null, onOpenDpdModal = null, onOpenDpd = null }) {
  const activeStats = stats || STATS_DATA;
  const { dpdList } = useAdmin();
  const [hoveredProv, setHoveredProv] = useState(null);
  const containerRef = useRef(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasAnimated(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Pool of DPDs, fallback to default DPD_DATA (21 DPDs including Papua Barat Daya)
  const effectiveDpdList = useMemo(() => {
    if (Array.isArray(dpdList) && dpdList.length > 0) return dpdList;
    return DPD_DATA;
  }, [dpdList]);

  // Lookup map for DPD by province name (lowercase normalized)
  const dpdByProvince = useMemo(() => {
    const map = {};
    effectiveDpdList.forEach((d) => {
      if (d.province) {
        map[d.province.toLowerCase().trim()] = d;
      }
    });
    return map;
  }, [effectiveDpdList]);

  // Lookup map for DPD by province amCharts code (e.g. 'ID-SU', 'ID-PD')
  const dpdByCode = useMemo(() => {
    const map = {};
    Object.entries(WALUBI_DPD_MAPPING).forEach(([provName, code]) => {
      const match = dpdByProvince[provName.toLowerCase().trim()];
      if (match) {
        map[code] = match;
      }
    });
    return map;
  }, [dpdByProvince]);

  const handleClickMap = () => {
    if (onOpenDpdModal) {
      onOpenDpdModal();
    } else if (onOpenDpd) {
      onOpenDpd();
    } else {
      window.history.pushState({}, '', '/dpd');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  return (
    <section ref={containerRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left: Map Sebaran DPD (Replaced crude 7-polygon graphic) */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div
              onClick={handleClickMap}
              className="group relative w-full rounded-2xl bg-gradient-to-br from-[#0c1f44] via-[#122b62] to-[#081530] p-3.5 sm:p-4 text-white border border-blue-900/50 shadow-md hover:shadow-xl hover:border-blue-500/50 transition-all duration-300 cursor-pointer overflow-hidden"
              title="Klik untuk membuka Direktori & Peta Interaktif DPD WALUBI se-Indonesia"
            >
              {/* Radial background ambience glow */}
              <div className="absolute -top-10 -left-10 w-36 h-36 bg-blue-500/15 rounded-full blur-2xl pointer-events-none"></div>
              <div className="absolute -bottom-10 -right-10 w-36 h-36 bg-red-500/10 rounded-full blur-2xl pointer-events-none"></div>

              {/* Map Card Header */}
              <div className="relative z-10 flex items-center justify-between gap-2 mb-2 select-none">
                <div className="flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <span className="text-[11px] font-black text-blue-100 tracking-wider uppercase">
                    Peta Sebaran DPD WALUBI
                  </span>
                </div>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 shrink-0">
                  {effectiveDpdList.length} DPD Aktif
                </span>
              </div>

              {/* Vector Map Canvas */}
              <div className="relative z-10 w-full overflow-hidden">
                <svg
                  viewBox={MAP_VIEWBOX}
                  className="w-full h-auto max-h-[175px] filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)] transition-transform duration-200"
                  style={{ overflow: 'visible' }}
                >
                  <defs>
                    {/* Gradient for active DPD provinces */}
                    <linearGradient id="stat-dpd-active" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#2563eb" />
                      <stop offset="100%" stopColor="#1e3a8a" />
                    </linearGradient>

                    {/* Gradient for hovered province */}
                    <linearGradient id="stat-grad-hover" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#d97706" />
                    </linearGradient>

                    {/* Pin glow drop shadow */}
                    <filter id="stat-pin-glow" x="-50%" y="-50%" width="200%" height="200%">
                      <feDropShadow dx="0" dy="0" stdDeviation="1.6" floodColor="#ef4444" floodOpacity="0.9" />
                    </filter>

                    {/* Pin pulse radial gradient */}
                    <radialGradient id="stat-pulse-grad">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity="0.85" />
                      <stop offset="60%" stopColor="#ef4444" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* 1. Base Province Paths */}
                  <g id="stat-indonesia-provinces">
                    {INDONESIA_PATHS.map((path) => {
                      const dpd = dpdByCode[path.id];
                      const hasDpd = Boolean(dpd);
                      const isHovered = hoveredProv?.id === path.id;

                      // Foreign territories (Sabah, Sarawak, Brunei, Timor-Leste)
                      if (path.isForeign) {
                        return (
                          <path
                            key={`stat-${path.id}`}
                            id={`stat-${path.id}`}
                            d={path.d}
                            fill="#1e293b"
                            fillOpacity="0.35"
                            stroke="#334155"
                            strokeWidth="0.5"
                            strokeDasharray="2 2"
                            className="pointer-events-none"
                          />
                        );
                      }

                      // Coloring: Active DPD vs. Other Provinces
                      let fill = '#1e293b';
                      let stroke = '#334155';
                      let strokeWidth = '0.6';

                      if (hasDpd) {
                        fill = 'url(#stat-dpd-active)';
                        stroke = '#60a5fa';
                        strokeWidth = '0.85';
                      }

                      if (isHovered) {
                        fill = 'url(#stat-grad-hover)';
                        stroke = '#ffffff';
                        strokeWidth = '1.6';
                      }

                      return (
                        <path
                          key={`stat-${path.id}`}
                          id={`stat-${path.id}`}
                          data-name={path.name}
                          d={path.d}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={strokeWidth}
                          strokeLinejoin="round"
                          className={`transition-colors duration-150 ${
                            hasDpd ? 'hover:brightness-125' : 'opacity-70 hover:opacity-100'
                          }`}
                          onMouseEnter={() =>
                            setHoveredProv({
                              id: path.id,
                              name: dpd ? dpd.province : path.name,
                              hasDpd
                            })
                          }
                          onMouseLeave={() => setHoveredProv(null)}
                        />
                      );
                    })}
                  </g>

                  {/* 2. Pulsating Radar Location Pins for all DPDs */}
                  <g id="stat-dpd-pins" className="pointer-events-none">
                    {effectiveDpdList.map((dpd, pinIdx) => {
                      const provName = dpd.province;
                      const code =
                        WALUBI_DPD_MAPPING[provName] ||
                        Object.keys(PROVINCE_CENTROIDS).find(
                          (c) => PROVINCE_CENTROIDS[c]?.name?.toLowerCase() === provName?.toLowerCase()
                        );
                      if (!code) return null;
                      const centroid = PROVINCE_CENTROIDS[code];
                      if (!centroid) return null;

                      const animDelay = (pinIdx * 0.11).toFixed(2);

                      return (
                        <g
                          key={`stat-pin-${code}-${provName}`}
                          transform={`translate(${centroid.x}, ${centroid.y})`}
                        >
                          {/* Radar Wave 1: Primary pulse */}
                          <circle
                            r="2"
                            fill="none"
                            stroke="#ef4444"
                            strokeWidth="1.1"
                            opacity="0.85"
                          >
                            <animate
                              attributeName="r"
                              values="2;10;14"
                              dur="2.4s"
                              begin={`${animDelay}s`}
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="opacity"
                              values="0.9;0.35;0"
                              dur="2.4s"
                              begin={`${animDelay}s`}
                              repeatCount="indefinite"
                            />
                          </circle>

                          {/* Radar Wave 2: Secondary echo pulse */}
                          <circle
                            r="2"
                            fill="none"
                            stroke="#f87171"
                            strokeWidth="0.8"
                            opacity="0.6"
                          >
                            <animate
                              attributeName="r"
                              values="2;7;10"
                              dur="2.4s"
                              begin={`${(Number(animDelay) + 0.7).toFixed(2)}s`}
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="opacity"
                              values="0.7;0.2;0"
                              dur="2.4s"
                              begin={`${(Number(animDelay) + 0.7).toFixed(2)}s`}
                              repeatCount="indefinite"
                            />
                          </circle>

                          {/* Soft glowing ambient aura */}
                          <circle
                            r="3.8"
                            fill="url(#stat-pulse-grad)"
                          >
                            <animate
                              attributeName="r"
                              values="3.2;4.8;3.2"
                              dur="1.8s"
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="opacity"
                              values="0.65;0.95;0.65"
                              dur="1.8s"
                              repeatCount="indefinite"
                            />
                          </circle>

                          {/* Solid Center Beacon Dot */}
                          <circle
                            r="2.4"
                            fill="#ffffff"
                            stroke="#dc2626"
                            strokeWidth="1.2"
                            filter="url(#stat-pin-glow)"
                          />
                        </g>
                      );
                    })}
                  </g>
                </svg>
              </div>

              {/* Map Card Footer Bar */}
              <div className="relative z-10 mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-blue-200/90 font-medium select-none">
                <span className="truncate group-hover:text-amber-300 transition-colors">
                  {hoveredProv ? (
                    <span className="font-bold text-amber-300">
                      📍 {hoveredProv.name} {hoveredProv.hasDpd ? '(DPD Aktif)' : ''}
                    </span>
                  ) : (
                    <span>Tersebar dari Sabang sampai Merauke</span>
                  )}
                </span>
                <span className="flex items-center gap-0.5 text-amber-300 font-bold shrink-0 group-hover:translate-x-0.5 transition-transform">
                  <span>Buka Peta</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>

          {/* Right: 4 Big Numbers matching mockup with smooth rolling counter animation */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center sm:text-left">
            {activeStats.map((st, idx) => (
              <div key={`stat-${idx}`} className="space-y-1 group hover:-translate-y-1 transition-transform duration-300">
                <div className="text-3xl sm:text-4xl font-black text-[#163a83] tracking-tight group-hover:text-red-600 transition-colors">
                  <AnimatedCounter value={st.value} isVisible={hasAnimated} />
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-gray-800 leading-tight">
                  {st.label}
                </div>
                <p className="text-[11px] text-gray-500 hidden sm:block">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
