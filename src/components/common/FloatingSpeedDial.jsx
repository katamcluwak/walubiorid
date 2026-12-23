import React, { useState, useEffect, useRef } from 'react';
import {
  MessageCircle,
  MessageSquare,
  ArrowUp,
  X,
  Headphones,
  FileQuestion,
  ExternalLink,
  ChevronUp
} from 'lucide-react';

export default function FloatingSpeedDial({ onOpenAspirationModal, onNavigate }) {
  const [isOpen, setIsOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const menuRef = useRef(null);

  // Monitor scroll position for "Scroll to Top" button
  useEffect(() => {
    const handleScroll = () => {
      if (typeof window !== 'undefined') {
        setShowScrollTop(window.scrollY > 280);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close speed dial when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleScrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenAspiration = () => {
    setIsOpen(false);
    if (typeof onOpenAspirationModal === 'function') {
      onOpenAspirationModal();
    } else if (typeof onNavigate === 'function') {
      onNavigate('aspirasi');
    }
  };

  const handleOpenWhatsAppHotline = () => {
    setIsOpen(false);
    const greeting = encodeURIComponent('Halo Sekretariat DPP WALUBI, saya ingin bertanya terkait informasi dan kegiatan WALUBI.');
    window.open(`https://api.whatsapp.com/send?phone=628111925828&text=${greeting}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      ref={menuRef}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-2.5 pointer-events-auto"
      aria-label="Aksi Cepat & Layanan Bantuan DPP WALUBI"
    >
      {/* 1. Scroll to Top Floating Button (Always accessible when scrolled down) */}
      {showScrollTop && (
        <button
          type="button"
          onClick={handleScrollToTop}
          className="w-11 h-11 rounded-full bg-slate-900/90 hover:bg-slate-900 text-white shadow-xl hover:shadow-2xl border border-slate-700/60 backdrop-blur-sm flex items-center justify-center transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95 group animate-in fade-in slide-in-from-bottom-2"
          title="Kembali ke atas halaman"
          aria-label="Kembali ke atas halaman"
        >
          <ArrowUp className="w-5 h-5 text-amber-400 group-hover:-translate-y-0.5 transition-transform" />
        </button>
      )}

      {/* 2. Expanded Speed Dial Items */}
      {isOpen && (
        <div className="flex flex-col items-end gap-2 mb-1 animate-in fade-in slide-in-from-bottom-3 duration-200">
          {/* Item A: Layanan Aspirasi Umat */}
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold text-slate-800 bg-white/95 px-3 py-1.5 rounded-xl shadow-md border border-slate-200/80 backdrop-blur-sm whitespace-nowrap">
              Layanan Aspirasi Umat
            </span>
            <button
              type="button"
              onClick={handleOpenAspiration}
              className="w-12 h-12 rounded-full bg-blue-700 hover:bg-blue-800 text-white shadow-lg flex items-center justify-center transition-all duration-150 cursor-pointer hover:scale-105 active:scale-95 border-2 border-white"
              title="Kirim pesan aspirasi, masukan, atau pertanyaan umat"
              aria-label="Kirim Pesan Aspirasi Umat"
            >
              <MessageSquare className="w-5 h-5" />
            </button>
          </div>

          {/* Item B: WhatsApp Hotline Sekretariat DPP WALUBI */}
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold text-slate-800 bg-white/95 px-3 py-1.5 rounded-xl shadow-md border border-slate-200/80 backdrop-blur-sm whitespace-nowrap flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Hotline WhatsApp Sekretariat</span>
            </span>
            <button
              type="button"
              onClick={handleOpenWhatsAppHotline}
              className="w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg flex items-center justify-center transition-all duration-150 cursor-pointer hover:scale-105 active:scale-95 border-2 border-white"
              title="Hubungi WhatsApp Sekretariat DPP WALUBI"
              aria-label="Hubungi WhatsApp Sekretariat DPP WALUBI"
            >
              <MessageCircle className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {/* 3. Main Speed Dial Trigger FAB */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 cursor-pointer border-2 border-white/80 active:scale-95 ${
          isOpen
            ? 'bg-slate-900 text-white rotate-90 ring-4 ring-slate-900/20'
            : 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white hover:scale-105 ring-4 ring-red-600/25 shadow-red-600/30'
        }`}
        title={isOpen ? 'Tutup Menu Akses Cepat' : 'Akses Cepat Hotline & Layanan Umat WALUBI'}
        aria-label="Menu Akses Cepat DPP WALUBI"
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <div className="relative flex items-center justify-center">
            <Headphones className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full ring-2 ring-red-600 animate-ping"></span>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full ring-2 ring-red-600"></span>
          </div>
        )}
      </button>
    </div>
  );
}
