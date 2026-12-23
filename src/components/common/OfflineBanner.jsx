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

    const handleOffline = () => {
      setIsOffline(true);
      setShowReconnected(false);
      setIsDismissed(false);
    };

    const handleOnline = () => {
      setIsOffline(false);
      setShowReconnected(true);
      const timer = setTimeout(() => {
        setShowReconnected(false);
      }, 3500);
      return () => clearTimeout(timer);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (isOffline && !isDismissed) {
    return (
      <aside
        aria-label="Status Koneksi Internet"
        role="status"
        className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-[99998] p-3.5 rounded-2xl bg-slate-900/95 text-white border border-amber-500/40 shadow-2xl backdrop-blur-md flex items-center justify-between gap-3 animate-in slide-in-from-bottom duration-300"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
            <WifiOff className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-amber-300">Mode Luar Jaringan (Offline)</p>
            <p className="text-[11px] text-slate-300 leading-tight mt-0.5">
              Koneksi terputus. Anda tetap dapat membaca arsip warta yang tersimpan di perangkat.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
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
        className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 z-[99998] px-4 py-2.5 rounded-2xl bg-emerald-700 text-white shadow-2xl backdrop-blur-md flex items-center gap-2.5 animate-in slide-in-from-bottom duration-300 border border-emerald-400/40"
      >
        <Wifi className="w-4 h-4 text-emerald-200" />
        <span className="text-xs font-bold">Koneksi internet terhubung kembali!</span>
      </aside>
    );
  }

  return null;
}
