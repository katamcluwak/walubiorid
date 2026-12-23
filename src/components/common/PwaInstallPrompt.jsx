import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Share, PlusSquare } from 'lucide-react';

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    // Periksa apakah sudah terpasang sebagai standalone PWA
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (isStandalone) return;

    // Periksa apakah user sebelumnya sudah menutup prompt di sesi ini
    if (sessionStorage.getItem('walubi_pwa_dismissed')) return;

    // Deteksi iOS Safari
    const ua = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(isIosDevice);

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Di iOS Safari, tampilkan prompt setelah 5 detik jika bukan standalone
    let iosTimer = null;
    if (isIosDevice && !isStandalone) {
      iosTimer = setTimeout(() => setShowPrompt(true), 5000);
    }

    return () => {
      clearTimeout(iosTimer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIos) {
      setShowIosGuide(true);
      return;
    }

    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowPrompt(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    sessionStorage.setItem('walubi_pwa_dismissed', 'true');
  };

  if (!showPrompt) return null;

  return (
    <>
      {/* Floating PWA Install Bar */}
      <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-40 animate-in slide-in-from-bottom duration-300">
        <div className="p-4 bg-gradient-to-r from-red-700 via-amber-700 to-red-800 text-white rounded-2xl shadow-2xl border border-amber-300/40 flex items-center justify-between gap-3 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white p-1.5 shadow-md shrink-0 flex items-center justify-center">
              <img
                src="/logos/walubi-icon.png"
                alt="WALUBI"
                className="w-full h-full object-contain"
                onError={(e) => { e.target.src = '/logos/walubi-logo.png'; }}
              />
            </div>
            <div className="min-w-0">
              <div className="font-black text-xs sm:text-sm text-yellow-300 leading-tight truncate">
                Pasang Aplikasi WALUBI
              </div>
              <div className="text-[11px] text-gray-200 truncate mt-0.5">
                Akses cepat & bebas kuota di layar utama ponsel
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleInstallClick}
              className="px-3 py-1.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-red-950 font-black text-xs shadow-md transition-all active:scale-95 flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Pasang</span>
            </button>
            <button
              onClick={handleDismiss}
              className="p-1 rounded-full text-white/70 hover:text-white transition-colors"
              title="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* iOS Safari Installation Guide Modal */}
      {showIosGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-base">Cara Pasang di iPhone / iPad</h3>
              <p className="text-xs text-gray-500 mt-1">
                Ikuti 2 langkah mudah berikut untuk menambahkan Portal WALUBI ke layar utama:
              </p>
            </div>
            <div className="space-y-2 text-left text-xs bg-gray-50 p-4 rounded-2xl border border-gray-200">
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-red-600 text-white font-black text-[11px] flex items-center justify-center shrink-0">1</span>
                <span>Ketuk ikon <strong>Bagikan (Share)</strong> <Share className="w-3.5 h-3.5 inline text-blue-600 mx-0.5" /> di bilah bawah peramban Safari Anda.</span>
              </div>
              <div className="flex items-start gap-2.5 pt-1">
                <span className="w-5 h-5 rounded-full bg-red-600 text-white font-black text-[11px] flex items-center justify-center shrink-0">2</span>
                <span>Gulir ke bawah dan pilih <strong>"Tambah ke Layar Utama" (Add to Home Screen)</strong> <PlusSquare className="w-3.5 h-3.5 inline text-gray-700 mx-0.5" />.</span>
              </div>
            </div>
            <button
              onClick={() => { setShowIosGuide(false); setShowPrompt(false); }}
              className="w-full py-2.5 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs shadow-md transition-colors"
            >
              Mengerti & Tutup
            </button>
          </div>
        </div>
      )}
    </>
  );
}
