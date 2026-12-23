import React, { useState, useMemo } from 'react';
import {
  MapPin,
  ShieldCheck,
  Building,
  UserCheck,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Filter
} from 'lucide-react';
import {
  MAP_VIEWBOX,
  INDONESIA_PATHS,
  WALUBI_DPD_MAPPING,
  PROVINCE_CENTROIDS
} from '../../data/indonesiaMapData';

function InstagramIcon({ className = "w-3.5 h-3.5 fill-current" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  );
}

const EMPTY_DPD_LIST = [];

export default function IndonesiaMap({
  dpdList = EMPTY_DPD_LIST,
  selectedProvince = '',
  onSelectProvince = null,
  variant = 'banner', // 'banner' (navy blue gradient) | 'card' (white/light) | 'compact'
  showPins = true,
  className = ''
}) {
  const [hoveredId, setHoveredId] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0, show: false });
  const [activeDpdData, setActiveDpdData] = useState(null);

  // Quick lookup dictionary for DPD by province name
  const dpdByProvince = useMemo(() => {
    const map = {};
    dpdList.forEach(dpd => {
      map[dpd.province] = dpd;
    });
    return map;
  }, [dpdList]);

  // Reverse lookup: province code (e.g. 'ID-SU') -> DPD object
  const dpdByCode = useMemo(() => {
    const map = {};
    Object.entries(WALUBI_DPD_MAPPING).forEach(([provName, code]) => {
      if (dpdByProvince[provName]) {
        map[code] = dpdByProvince[provName];
      }
    });
    return map;
  }, [dpdByProvince]);

  // Handle hover on SVG path
  const handleMouseEnter = (path, e) => {
    if (path.isForeign) return;
    setHoveredId(path.id);
    const dpd = dpdByCode[path.id];
    setActiveDpdData(dpd || { province: path.name, notRegistered: true });
    
    // Position tooltip relative to container
    const rect = e.currentTarget.closest('svg').getBoundingClientRect();
    setTooltipPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      show: true
    });
  };

  const handleMouseMove = (e) => {
    const svgEl = e.currentTarget.closest('svg');
    if (!svgEl) return;
    const rect = svgEl.getBoundingClientRect();
    setTooltipPos(prev => ({
      ...prev,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    }));
  };

  const handleMouseLeave = () => {
    setHoveredId(null);
    setTooltipPos(prev => ({ ...prev, show: false }));
  };

  const handlePinMouseEnter = (dpd, code, e) => {
    setHoveredId(code);
    setActiveDpdData(dpd);
    const svgEl = e.currentTarget.closest('svg');
    if (svgEl) {
      const rect = svgEl.getBoundingClientRect();
      setTooltipPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        show: true
      });
    }
  };

  const handlePinClick = (dpd) => {
    if (onSelectProvince) {
      onSelectProvince(dpd.province === selectedProvince ? '' : dpd.province);
    }
  };

  const handleClick = (path) => {
    if (path.isForeign) return;
    const dpd = dpdByCode[path.id];
    if (onSelectProvince) {
      if (dpd) {
        onSelectProvince(dpd.province === selectedProvince ? '' : dpd.province);
      } else {
        onSelectProvince(path.name === selectedProvince ? '' : path.name);
      }
    }
  };

  const isBanner = variant === 'banner';

  return (
    <div
      className={`relative w-full rounded-3xl overflow-hidden select-none transition-all duration-300 ${
        isBanner
          ? 'bg-gradient-to-b from-[#0f2452] via-[#14316d] to-[#0a1838] text-white border border-blue-900/60 shadow-xl'
          : 'bg-slate-900 text-white border border-slate-800 shadow-lg'
      } ${className}`}
    >
      {/* Background Glow / Radial Ambience */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-red-500/10 rounded-full blur-3xl"></div>
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
      </div>

      {/* Header Bar */}
      <div className="relative z-10 px-5 sm:px-8 pt-5 sm:pt-6 pb-2 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600/90 text-white border border-red-500/30 shadow-xs">
              <Sparkles className="w-3 h-3" />
              <span>Peta Interaktif DPD</span>
            </span>
            <span className="text-xs text-blue-200/80 font-medium">
              Negara Kesatuan Republik Indonesia
            </span>
          </div>
          <h2 className="text-lg sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <span>Sebaran {dpdList.length} DPD WALUBI se-Nusantara</span>
          </h2>
          <p className="text-xs text-blue-200/70 max-w-2xl mt-0.5">
            Arahkan kursor atau klik provinsi untuk melihat pimpinan daerah, sekretariat kantor, dan kontak resmi DPD.
          </p>
        </div>

        {/* Legend Badges */}
        <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-medium shrink-0">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]"></span>
            <span className="text-white font-bold">{dpdList.length} DPD Terdaftar</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-blue-300">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600/60"></span>
            <span>Provinsi Lainnya</span>
          </div>
          {selectedProvince && (
            <button
              onClick={() => onSelectProvince && onSelectProvince('')}
              className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-extrabold text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
              title="Reset Filter"
            >
              <span>Reset: {selectedProvince}</span>
              <span>×</span>
            </button>
          )}
        </div>
      </div>

      {/* SVG Canvas Map Container */}
      <div className="relative z-10 w-full px-2 sm:px-6 py-2 sm:py-4">
        <svg
          viewBox={MAP_VIEWBOX}
          className="w-full h-auto max-h-[460px] filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] transition-transform duration-200"
          style={{ overflow: 'visible' }}
        >
          {/* Defs for gradients & filters */}
          <defs>
            {/* Glow filter for active/hovered pin */}
            <filter id="map-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            {/* Gradient for DPD provinces */}
            <linearGradient id="grad-dpd-active" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </linearGradient>

            {/* Gradient for selected province */}
            <linearGradient id="grad-selected" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>

            {/* Gradient for hovered province */}
            <linearGradient id="grad-hover" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>

            {/* Filters & Gradients for Animated Location Pins */}
            <filter id="pin-core-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="1.8" floodColor="#ef4444" floodOpacity="0.8" />
            </filter>
            <filter id="pin-active-glow" x="-80%" y="-80%" width="260%" height="260%">
              <feDropShadow dx="0" dy="0" stdDeviation="3.2" floodColor="#fbbf24" floodOpacity="0.95" />
            </filter>
            <radialGradient id="pin-pulse-grad">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.85" />
              <stop offset="60%" stopColor="#ef4444" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="pin-pulse-gold">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* 1. Base Province Paths */}
          <g id="indonesia-provinces">
            {INDONESIA_PATHS.map((path) => {
              const dpd = dpdByCode[path.id];
              const hasDpd = Boolean(dpd);
              const isHovered = hoveredId === path.id;
              const isSelected = selectedProvince && (
                dpd?.province?.toLowerCase() === selectedProvince.toLowerCase() ||
                path.name?.toLowerCase() === selectedProvince.toLowerCase()
              );

              // Foreign territories (Sabah, Sarawak, Brunei, Timor-Leste)
              if (path.isForeign) {
                return (
                  <path
                    key={path.id}
                    id={path.id}
                    d={path.d}
                    fill="#1e293b"
                    fillOpacity="0.4"
                    stroke="#334155"
                    strokeWidth="0.5"
                    strokeDasharray="2 2"
                    className="pointer-events-none"
                  />
                );
              }

              // Color logic
              let fill = '#1e293b'; // Default non-DPD province
              let stroke = '#334155';
              let strokeWidth = '0.7';

              if (hasDpd) {
                fill = '#1d4ed8'; // Rich royal blue for active DPD
                stroke = '#60a5fa';
                strokeWidth = '0.9';
              }

              if (isHovered) {
                fill = 'url(#grad-hover)';
                stroke = '#ffffff';
                strokeWidth = '1.8';
              } else if (isSelected) {
                fill = 'url(#grad-selected)';
                stroke = '#fef08a';
                strokeWidth = '2';
              }

              return (
                <path
                  key={path.id}
                  id={path.id}
                  data-name={path.name}
                  d={path.d}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                  className={`transition-all duration-200 cursor-pointer ${
                    hasDpd ? 'hover:brightness-110' : 'opacity-80 hover:opacity-100'
                  }`}
                  onMouseEnter={(e) => handleMouseEnter(path, e)}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                  onClick={() => handleClick(path)}
                />
              );
            })}
          </g>

          {/* 2. Interactive Animated Radar Pins for Registered DPDs */}
          {showPins && (
            <g id="dpd-pins">
              {dpdList.map((dpd, pinIdx) => {
                const provName = dpd.province;
                const code = WALUBI_DPD_MAPPING[provName] || 
                             Object.keys(PROVINCE_CENTROIDS).find(c => PROVINCE_CENTROIDS[c]?.name?.toLowerCase() === provName?.toLowerCase());
                if (!code) return null;
                const centroid = PROVINCE_CENTROIDS[code];
                if (!centroid) return null;

                const isHovered = hoveredId === code;
                const isSelected = selectedProvince && selectedProvince.toLowerCase() === provName.toLowerCase();
                const animDelay = (pinIdx * 0.12).toFixed(2);

                return (
                  <g
                    key={`pin-${code}-${provName}`}
                    transform={`translate(${centroid.x}, ${centroid.y})`}
                    className="cursor-pointer group transition-all duration-300"
                    onMouseEnter={(e) => handlePinMouseEnter(dpd, code, e)}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    onClick={() => handlePinClick(dpd)}
                  >
                    {/* Invisible hit-area circle for effortless clicking & hovering */}
                    <circle r="14" fill="transparent" />

                    {/* Wave 1: Primary Radar Pulse Animation */}
                    <circle
                      r="2"
                      fill="none"
                      stroke={isSelected ? '#fbbf24' : '#ef4444'}
                      strokeWidth={isSelected ? '1.4' : '1.0'}
                      opacity="0.8"
                    >
                      <animate
                        attributeName="r"
                        values={isSelected ? '2;14;18' : '2;10;14'}
                        dur={isSelected ? '1.4s' : '2.4s'}
                        begin={`${animDelay}s`}
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0.9;0.35;0"
                        dur={isSelected ? '1.4s' : '2.4s'}
                        begin={`${animDelay}s`}
                        repeatCount="indefinite"
                      />
                    </circle>

                    {/* Wave 2: Secondary Echo Radar Pulse */}
                    <circle
                      r="2"
                      fill="none"
                      stroke={isSelected ? '#f59e0b' : '#f87171'}
                      strokeWidth={isSelected ? '1.2' : '0.8'}
                      opacity="0.6"
                    >
                      <animate
                        attributeName="r"
                        values={isSelected ? '2;10;13' : '2;7;10'}
                        dur={isSelected ? '1.4s' : '2.4s'}
                        begin={`${(Number(animDelay) + 0.7).toFixed(2)}s`}
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0.7;0.2;0"
                        dur={isSelected ? '1.4s' : '2.4s'}
                        begin={`${(Number(animDelay) + 0.7).toFixed(2)}s`}
                        repeatCount="indefinite"
                      />
                    </circle>

                    {/* Soft Pulsing Ambient Glow Aura */}
                    <circle
                      r={isSelected ? '6' : '4.2'}
                      fill={isSelected ? 'url(#pin-pulse-gold)' : 'url(#pin-pulse-grad)'}
                    >
                      <animate
                        attributeName="r"
                        values={isSelected ? '5.5;7.5;5.5' : '3.6;5.0;3.6'}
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

                    {/* Solid Pin Base Dot */}
                    <circle
                      r={isSelected ? '4.5' : '3.0'}
                      fill={isSelected ? '#f59e0b' : '#dc2626'}
                      filter={isSelected ? 'url(#pin-active-glow)' : 'url(#pin-core-glow)'}
                    />

                    {/* Center Crisp Dot (Jewel Core) */}
                    <circle
                      r={isSelected ? '2.5' : '1.7'}
                      fill="#ffffff"
                      stroke={isSelected ? '#92400e' : '#991b1b'}
                      strokeWidth={isSelected ? '0.9' : '0.7'}
                    />

                    {/* Quick province label on hover/select */}
                    {(isHovered || isSelected) && (
                      <g transform="translate(0, -11)" className="pointer-events-none">
                        <rect
                          x={-Math.min(provName.length * 3.4, 55)}
                          y="-15"
                          width={Math.min(provName.length * 6.8, 110)}
                          height="16"
                          rx="4"
                          fill="#0f172a"
                          stroke={isSelected ? '#fbbf24' : '#ef4444'}
                          strokeWidth="1.0"
                          opacity="0.96"
                          className="drop-shadow-md"
                        />
                        <text
                          textAnchor="middle"
                          y="-4"
                          fill={isSelected ? '#fef08a' : '#ffffff'}
                          fontSize="7.5"
                          fontWeight="bold"
                          fontFamily="sans-serif"
                        >
                          {provName}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          )}
        </svg>

        {/* Floating Mouse Tooltip (When hovered over a province) */}
        {tooltipPos.show && activeDpdData && (
          <div
            className="absolute z-30 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-3 transition-opacity duration-150"
            style={{
              left: `${Math.max(120, Math.min(tooltipPos.x, 820))}px`,
              top: `${Math.max(20, tooltipPos.y - 12)}px`
            }}
          >
            <div className="bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-2xl shadow-2xl border border-white/20 min-w-[220px] max-w-[280px]">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-red-600 text-white flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{activeDpdData.notRegistered ? 'Wilayah Nusantara' : 'DPD WALUBI'}</span>
                </span>
                <span className="text-[10px] text-blue-200 font-bold">
                  {activeDpdData.province}
                </span>
              </div>

              {activeDpdData.leader ? (
                <div className="space-y-1 text-xs">
                  <div className="flex items-start gap-1.5 text-gray-200">
                    <UserCheck className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-gray-400 block">Ketua DPD:</span>
                      <strong className="text-white font-bold">{activeDpdData.leader}</strong>
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5 text-gray-300 text-[11px] pt-1 border-t border-white/10">
                    <Building className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{activeDpdData.location}</span>
                  </div>

                  {activeDpdData.instagram && (
                    <div className="text-[10px] text-pink-300 font-medium flex items-center gap-1 pt-0.5">
                      <InstagramIcon className="w-3 h-3" />
                      <span>{activeDpdData.instagram}</span>
                    </div>
                  )}

                  <div className="pt-2 text-[10px] text-amber-300 font-bold flex items-center justify-between">
                    <span>Klik untuk filter DPD ini</span>
                    <ChevronRight className="w-3 h-3" />
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-gray-300">
                  Provinsi {activeDpdData.province} berada dalam naungan koordinasi DPP WALUBI.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Summary & Quick Province Selector */}
      <div className="relative z-10 px-5 sm:px-8 py-3.5 bg-black/30 backdrop-blur-md border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4 text-blue-200">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-bold text-white">{dpdList.length} Dewan Pengurus Daerah</span>
          </div>
          <span className="text-white/20 hidden sm:inline">•</span>
          <span className="text-blue-200/80 hidden sm:inline">Terkoordinasi DPP WALUBI Pusat</span>
        </div>

        {/* Quick Dropdown or Click Indicator */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-blue-300/80 hidden md:inline">Pilih Cepat:</span>
          <select
            value={selectedProvince}
            onChange={(e) => onSelectProvince && onSelectProvince(e.target.value)}
            className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3 py-1.5 rounded-xl border border-white/20 cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
          >
            <option value="" className="bg-slate-900 text-white">-- Seluruh {dpdList.length} DPD Indonesia --</option>
            {dpdList.map((dpd) => (
              <option key={dpd.province} value={dpd.province} className="bg-slate-900 text-white">
                {dpd.province} - {dpd.leader}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
