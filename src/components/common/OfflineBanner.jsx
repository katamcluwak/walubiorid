import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi, X } from 'lucide-react';

export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [showReconnected, setShowReconnected] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let reconnectTimer = null;

    const handleOffline = () => {
      clearTimeout(reconnectTimer);
      setIsOffline(true);
      setShowReconnected(false);
      setIsDismissed(false);
    };

    const handleOnline = () => {
      setIsOffline(false);
      setShowReconnected(true);
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(() => {
        setShowReconnected(false);
      }, 3500);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      clearTimeout(reconnectTimer);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (isOffline && !isDismissed) {
    return (
      <aside
        aria-label="Status Koneksi Internet"
        role="status"
        className="fixed top-16 sm:top-18 lg:top-28 left-1/2 -translate-x-1/2 z-[99999] p-3 sm:p-3.5 rounded-2xl bg-slate-950/95 text-white border border-amber-500/50 shadow-2xl backdrop-blur-md flex items-center justify-between gap-3 max-w-[92vw] sm:max-w-md animate-in slide-in-from-top-4 duration-300 ring-2 ring-amber-500/20"
      >
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center shrink-0">
            <WifiOff className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
              <p className="text-xs font-bold text-amber-300">Mode Luar Jaringan (Offline)</p>
            </div>
            <p className="text-[11px] text-slate-300 leading-tight mt-0.5">
              Koneksi terputus. Anda tetap dapat membaca arsip warta, direktori, dan Tipiṭaka dari memori perangkat.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          title="Tutup Notifikasi"
          aria-label="Tutup"
        >
          <X className="w-4 h-4" />
        </button>
      </aside>
    );
  }

  if (showReconnected) {
    return (
      <aside
        aria-label="Status Koneksi Internet"
        role="status"
        className="fixed top-16 sm:top-18 lg:top-28 left-1/2 -translate-x-1/2 z-[99999] px-4 py-2.5 rounded-2xl bg-emerald-700/95 text-white shadow-2xl backdrop-blur-md flex items-center gap-2.5 animate-in slide-in-from-top-4 duration-300 border border-emerald-400/50 max-w-[92vw] sm:max-w-md"
      >
        <div className="w-6 h-6 rounded-lg bg-emerald-500/30 flex items-center justify-center shrink-0">
          <Wifi className="w-4 h-4 text-emerald-200" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-emerald-100">Koneksi Internet Pulih Kembali</p>
          <p className="text-[10px] text-emerald-200">Menyinkronkan data terbaru dengan server WALUBI...</p>
        </div>
      </aside>
    );
  }

  return null;
}
