import React from 'react';
import {
  Wrench,
  Clock,
  Mail,
  Phone,
  Shield,
  Lock,
  ExternalLink,
  Sparkles,
  Info,
  Globe,
  Share2
} from 'lucide-react';
import { useAdmin, DEFAULT_MAINTENANCE_SETTINGS } from '../context/AdminContext';

export default function MaintenancePage({ onOpenAdminLogin, isPreview = false, previewSettings = null, onClosePreview }) {
  const { maintenanceSettings: contextSettings } = useAdmin();
  const settings = previewSettings || contextSettings || DEFAULT_MAINTENANCE_SETTINGS;

  return (
    <div className="min-h-screen bg-[#0d1117] text-white flex flex-col justify-between selection:bg-amber-500 selection:text-gray-950 relative overflow-hidden font-sans">
      {/* Buddhist Flag Color Accent Bar at the Very Top (Chabbannarangsi: Blue, Yellow, Red, White, Orange) */}
      <div className="h-1.5 w-full flex sticky top-0 z-50 shadow-md">
        <div className="flex-1 bg-[#0055A5]" title="Biru - Bakti & Kasih Sayang" />
        <div className="flex-1 bg-[#FCD116]" title="Kuning - Kebijaksanaan" />
        <div className="flex-1 bg-[#CE1126]" title="Merah - Kekuatan & Semangat" />
        <div className="flex-1 bg-[#FFFFFF]" title="Putih - Kesucian" />
        <div className="flex-1 bg-[#FF6A00]" title="Oranye - Semangat Dharma" />
      </div>

      {/* Decorative Background Lighting & Dharma Glow */}
      <div className="absolute top-[-15%] left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-gradient-to-b from-amber-500/15 via-red-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Bar */}
      <header className="relative z-10 px-4 sm:px-8 py-5 border-b border-gray-800/80 bg-gray-950/60 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          {/* Logo & Identity */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 p-0.5 shadow-lg shadow-amber-500/20 shrink-0">
              <div className="w-full h-full bg-gray-950 rounded-[14px] flex items-center justify-center overflow-hidden p-1">
                <img
                  src="/logos/walubi-icon.png"
                  alt="DPP WALUBI Logo"
                  className="w-9 h-9 object-contain"
                  onError={(e) => {
                    e.currentTarget.src = '/logos/walubi-logo.png';
                  }}
                />
              </div>
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 block">
                Dewan Pengurus Pusat
              </span>
              <h1 className="text-sm sm:text-base font-black text-white tracking-tight">
                PERWAKILAN UMAT BUDDHA INDONESIA
              </h1>
            </div>
          </div>

          {/* Action buttons (Preview indicator or Admin Login button) */}
          <div className="flex items-center gap-2">
            {isPreview ? (
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-amber-400 text-gray-950 shadow-sm animate-pulse">
                  Pratinjau Pengunjung
                </span>
                {onClosePreview && (
                  <button
                    type="button"
                    onClick={onClosePreview}
                    className="px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Tutup Pratinjau
                  </button>
                )}
              </div>
            ) : (
              onOpenAdminLogin && (
                <button
                  type="button"
                  onClick={onOpenAdminLogin}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-gray-300 hover:text-white bg-gray-900/90 hover:bg-gray-800 border border-gray-700/80 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs group"
                  title="Akses masuk untuk Pengurus & Administrator DPP WALUBI"
                >
                  <Lock className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
                  <span>Login Pengurus</span>
                </button>
              )
            )}
          </div>
        </div>
      </header>

      {/* Main Hero & Content Section */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
        <div className="max-w-3xl w-full mx-auto text-center space-y-8 animate-in fade-in zoom-in-95 duration-300">
          
          {/* Animated Central Icon with 3D Perspective Cyan Water Ripple Pool (Sesuai Lampiran) */}
          <div className="relative inline-flex items-center justify-center w-full max-w-sm h-48 mx-auto">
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

            {/* Central Icon Floating in Slow Motion directly over the ripple pool */}
            <div className="water-float-logo w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gray-900/90 border-2 border-amber-500/50 shadow-[0_10px_25px_rgba(0,240,255,0.45)] flex items-center justify-center relative z-20 backdrop-blur-md">
              <Wrench className="w-11 h-11 text-amber-400 animate-bounce duration-1000" />
              <div className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-400 text-gray-950 flex items-center justify-center font-black text-xs shadow-md">
                ⚡
              </div>
            </div>
          </div>

          {/* Badge & Headlines */}
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-500/10 text-amber-300 border border-amber-500/30 shadow-inner">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span>Mode Pemeliharaan Sistem Berkala</span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              {settings.title || 'Website Sedang Dalam Pemeliharaan Berkala'}
            </h2>

            {settings.subtitle && (
              <p className="text-xs sm:text-sm font-semibold text-amber-300/90 tracking-wide uppercase">
                {settings.subtitle}
              </p>
            )}

            <div className="max-w-2xl mx-auto pt-2">
              <p className="text-sm sm:text-base text-gray-300 leading-relaxed font-normal">
                {settings.message ||
                  'Mohon maaf atas ketidaknyamanan Anda. Portal Resmi DPP WALUBI saat ini sedang melakukan pemeliharaan sistem rutin, peningkatan performa, dan pembaruan data untuk kenyamanan serta pelayanan umat yang lebih baik.'}
              </p>
            </div>
          </div>

          {/* Key Information Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto text-left">
            {/* Card 1: Estimasi Selesai */}
            <div className="p-4 rounded-2xl bg-gray-900/80 border border-gray-800 backdrop-blur-sm space-y-1.5 shadow-lg">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-black uppercase tracking-wider">
                <Clock className="w-4 h-4 shrink-0" />
                <span>Estimasi Waktu Selesai</span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-white">
                {settings.estimatedEndTime || 'Dalam Proses Penyelesaian Segera'}
              </p>
              <p className="text-[11px] text-gray-400">
                Pembaruan diterapkan secara real-time dan situs akan kembali online otomatis.
              </p>
            </div>

            {/* Card 2: Keamanan Data & Sistem */}
            <div className="p-4 rounded-2xl bg-gray-900/80 border border-gray-800 backdrop-blur-sm space-y-1.5 shadow-lg">
              <div className="flex items-center gap-2 text-blue-400 text-xs font-black uppercase tracking-wider">
                <Shield className="w-4 h-4 shrink-0" />
                <span>Integritas Sistem</span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-white">
                Optimalisasi Basis Data & Keamanan
              </p>
              <p className="text-[11px] text-gray-400">
                Arsip berita, dokumen Waisak, majalah digital, dan data organisasi tetap terjaga aman.
              </p>
            </div>
          </div>

          {/* Official Contact Channels */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-gray-900/90 to-gray-950 border border-gray-800 max-w-2xl mx-auto space-y-3 shadow-xl">
            <div className="text-xs font-black uppercase tracking-wider text-gray-400 flex items-center justify-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-amber-400" />
              <span>Saluran Bantuan & Komunikasi Darurat Sekretariat</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium pt-1">
              {settings.contactEmail && (
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-800/80 hover:bg-gray-800 text-gray-200 hover:text-white border border-gray-700/60 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-amber-400" />
                  <span>{settings.contactEmail}</span>
                </a>
              )}

              {settings.contactPhone && (
                <a
                  href={`tel:${settings.contactPhone.split('/')[0].trim()}`}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-800/80 hover:bg-gray-800 text-gray-200 hover:text-white border border-gray-700/60 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{settings.contactPhone}</span>
                </a>
              )}
            </div>

            {/* Official Social Media Outlets */}
            <div className="pt-2 border-t border-gray-800/80 flex flex-wrap items-center justify-center gap-3 text-xs">
              <span className="text-[11px] text-gray-500 font-medium">Ikuti warta terkini:</span>
              <a
                href="https://www.youtube.com/@dppwalubi"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-red-400 hover:text-red-300 font-bold transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
                <span>YouTube @dppwalubi</span>
              </a>
              <span className="text-gray-700">•</span>
              <a
                href="https://instagram.com/dppwalubi_pusat"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-pink-400 hover:text-pink-300 font-bold transition-colors"
              >
                <span>Instagram @dppwalubi_pusat</span>
              </a>
              <span className="text-gray-700">•</span>
              <a
                href="https://facebook.com/dpp.walubi.1"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-bold transition-colors"
              >
                <span>Facebook DPP WALUBI</span>
              </a>
            </div>
          </div>

          {/* Buddhist Quote of Peace */}
          <div className="pt-4 max-w-lg mx-auto">
            <p className="font-serif italic text-xs sm:text-sm text-amber-200/80">
              &ldquo;Sabbe Satta Bhavantu Sukhitatta&rdquo;
            </p>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Semoga Semua Makhluk Hidup Berbahagia
            </p>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 px-4 py-5 border-t border-gray-900 bg-gray-950/80 text-center text-xs text-gray-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (DPP WALUBI). Hak Cipta Dilindungi.</p>
          {onOpenAdminLogin && !isPreview && (
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="text-gray-400 hover:text-amber-400 font-medium transition-colors cursor-pointer flex items-center gap-1"
            >
              <Lock className="w-3 h-3" />
              <span>Masuk Portal Administrator</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
