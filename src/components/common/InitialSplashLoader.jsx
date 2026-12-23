import React, { useEffect, useState } from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';

export default function InitialSplashLoader({ minDuration = 1800, forceShow = false }) {
  const [shouldRender, setShouldRender] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Menghubungkan layanan portal...');
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Tampilkan animasi pembuka hanya sekali per sesi kecuali dipaksa (forceShow)
    if (!forceShow && typeof sessionStorage !== 'undefined' && sessionStorage.getItem('walubi_splash_shown') === 'true') {
      setShouldRender(false);
      return;
    }

    // Tampilkan animasi loading dengan gelombang seismik saat halaman dimuat
    setShouldRender(true);

    const startTime = Date.now();
    const statusMessages = [
      'Menghubungkan layanan portal...',
      'Memuat warta & agenda Dharma terkini...',
      'Menyelaraskan data DPP WALUBI...',
      'Selamat datang di Portal Resmi WALUBI'
    ];

    let messageIndex = 0;
    const msgInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % statusMessages.length;
      setStatusText(statusMessages[messageIndex]);
    }, 450);

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / minDuration) * 100));
      setProgress(pct);

      if (pct >= 100) {
        clearInterval(progressInterval);
        clearInterval(msgInterval);
        setStatusText('Selamat datang di Portal Resmi WALUBI');
        setIsFadingOut(true);
        sessionStorage.setItem('walubi_splash_shown', 'true');
      }
    }, 30);

    return () => {
      clearInterval(progressInterval);
      clearInterval(msgInterval);
    };
  }, [minDuration, forceShow]);

  useEffect(() => {
    if (!isFadingOut) return;
    const fadeTimer = setTimeout(() => {
      setShouldRender(false);
    }, 350);
    return () => clearTimeout(fadeTimer);
  }, [isFadingOut]);

  // Tombol lewati langsung
  const handleSkip = () => {
    setIsFadingOut(true);
    sessionStorage.setItem('walubi_splash_shown', 'true');
  };

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-b from-[#070b14] via-[#0b1324] to-[#05080f] text-white select-none overflow-hidden transition-all duration-600 ease-out ${
        isFadingOut ? 'opacity-0 scale-105 pointer-events-none filter blur-sm' : 'opacity-100 scale-100'
      }`}
      style={{ willChange: isFadingOut ? 'opacity, transform' : 'auto' }}
      aria-label="Memuat Portal WALUBI"
      role="status"
    >
      {/* Tombol Lewati di pojok kanan atas */}
      <button
        onClick={handleSkip}
        type="button"
        className="absolute top-6 right-6 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-[11px] font-bold text-gray-300 tracking-wider transition-colors cursor-pointer backdrop-blur-md"
        title="Lewati animasi pembuka"
      >
        LEWATI ✕
      </button>

      {/* Background Decorative Dharma Aura / Radial Glow */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-amber-500/10 blur-[120px] pointer-events-none -translate-y-6 animate-pulse" />
      <div className="absolute w-[360px] h-[360px] rounded-full bg-red-600/10 blur-[100px] pointer-events-none translate-y-6" />

      {/* Main Container */}
      <div className="relative z-10 flex flex-col items-center max-w-sm w-full px-6 text-center">
        
        {/* Emblem & Cyan Water Ripple Pool (Perspektif Riak Air 3D Sesuai Lampiran) */}
        <div className="relative w-full max-w-sm h-52 flex items-center justify-center mb-6">
          
          {/* ─── 3D PERSPECTIVE WATER RIPPLE POOL (MENDATAR BERPERSPEKTIF SESUAI LAMPIRAN) ─── */}
          <div className="water-ripple-3d-scene">
            <div className="water-ripple-3d-disc">
              {/* Cyan Caustic Water Glow */}
              <div className="water-pool-cyan-glow" />

              {/* Concentric Water Ripple Waves Radiating Outward */}
              <div className="water-ripple-ring water-ripple-ring-5" />
              <div className="water-ripple-ring water-ripple-ring-4" />
              <div className="water-ripple-ring water-ripple-ring-3" />
              <div className="water-ripple-ring water-ripple-ring-2" />
              <div className="water-ripple-ring water-ripple-ring-1" />

              {/* Caustic Distortion Ribbons */}
              <div className="water-caustic-layer-1" />
              <div className="water-caustic-layer-2" />

              {/* Center Water Droplet Impact Epicenter */}
              <div className="water-drop-epicenter" />
            </div>
          </div>

          {/* Central Logo - TRANSPARAN MURNI TANPA BACKGROUND PUTIH */}
          <div className="water-float-logo relative z-20 flex items-center justify-center -translate-y-2 transition-transform duration-300">
            <img
              src="/logos/walubi-icon.png"
              alt="Logo DPP WALUBI"
              className="w-28 h-28 sm:w-32 sm:h-32 object-contain drop-shadow-[0_10px_25px_rgba(0,240,255,0.65)] drop-shadow-[0_2px_12px_rgba(251,191,36,0.4)] relative z-10 select-none pointer-events-none"
              onError={(e) => {
                e.target.src = '/logos/walubi-logo.png';
              }}
            />
          </div>
        </div>

        {/* Title Typography */}
        <div className="space-y-1.5 mb-8">
          <div className="flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-current animate-pulse" />
            <span className="text-[11px] font-black tracking-[0.25em] uppercase text-amber-400/90">
              PORTAL RESMI NASIONAL
            </span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-current animate-pulse" />
          </div>

          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-amber-100 via-white to-amber-200 bg-clip-text text-transparent drop-shadow-sm">
            DPP WALUBI
          </h1>
          <p className="text-xs font-semibold text-gray-300 tracking-wide uppercase">
            Perwakilan Umat Buddha Indonesia
          </p>
          <p className="text-[11px] text-gray-400 font-medium pt-0.5">
            Pancasila · Buddha Dharma · Dharma Negara
          </p>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full space-y-2.5">
          <div className="w-full bg-gray-900/90 border border-gray-800 rounded-full h-2 p-0.5 shadow-inner overflow-hidden relative">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-600 via-amber-400 to-amber-300 transition-all duration-75 ease-out relative shadow-[0_0_12px_rgba(245,158,11,0.7)]"
              style={{ width: `${progress}%` }}
            >
              {/* Glowing head light on progress bar */}
              <div className="absolute right-0 top-0 bottom-0 w-3 bg-white/90 rounded-full blur-[1px]" />
            </div>
          </div>

          {/* Progress Percent & Live Status Text */}
          <div className="flex items-center justify-between text-[11px] font-medium text-gray-400 px-1">
            <span className="truncate max-w-[240px] text-left text-gray-300 animate-in fade-in duration-200">
              {statusText}
            </span>
            <span className="font-mono font-bold text-amber-400 shrink-0">
              {progress}%
            </span>
          </div>
        </div>

        {/* Bottom subtle assurance */}
        <div className="mt-8 flex items-center justify-center gap-1.5 text-[10px] text-gray-500 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Wadah Kebersamaan Umat Buddha se-Indonesia</span>
        </div>

      </div>
    </div>
  );
}
