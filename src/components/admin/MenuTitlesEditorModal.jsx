import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Edit3,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  Layout,
  Navigation,
  Layers,
  Save,
  Compass,
  Sliders,
  Maximize2,
  Sidebar,
  Flame
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

export default function MenuTitlesEditorModal({ isOpen, onClose, onSuccess }) {
  const { menuTitles, updateAllMenuTitles, resetMenuTitles, DEFAULT_MENU_TITLES } = useAdmin();
  const [form, setForm] = useState({ ...DEFAULT_MENU_TITLES });
  const [initialTitles, setInitialTitles] = useState(null);
  const [activeGroup, setActiveGroup] = useState('utama');
  const [viewMode, setViewMode] = useState('modal'); // 'modal' (tengah) | 'dock' (panel samping live)

  useEffect(() => {
    if (isOpen) {
      const current = menuTitles ? { ...DEFAULT_MENU_TITLES, ...menuTitles } : { ...DEFAULT_MENU_TITLES };
      setForm(current);
      setInitialTitles(current);
    }
  }, [isOpen]);

  // Lock body scroll only in modal mode so dock mode allows free scrolling of the page
  useEffect(() => {
    if (!isOpen) return;

    if (viewMode === 'modal') {
      const origOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = origOverflow || '';
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [isOpen, viewMode]);

  // Keyboard shortcut: ESC to cancel/close
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, initialTitles]);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const handleChange = (key, val) => {
    setForm((prev) => {
      const updated = { ...prev, [key]: val };
      // Live preview: updates Navbar menu titles in real-time as user types
      updateAllMenuTitles(updated);
      return updated;
    });
  };

  const handleSave = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    updateAllMenuTitles(form);
    if (onSuccess) {
      onSuccess('Seluruh judul menu navigasi berhasil disimpan dan diperbarui!');
    }
    onClose();
  };

  const handleCancel = () => {
    // Revert live changes back to the state before modal was opened
    if (initialTitles) {
      updateAllMenuTitles(initialTitles);
    }
    onClose();
  };

  const handleReset = () => {
    if (window.confirm('Kembalikan semua judul menu ke teks standar bawaan?')) {
      resetMenuTitles();
      setForm({ ...DEFAULT_MENU_TITLES });
      if (onSuccess) {
        onSuccess('Judul menu navigasi dipulihkan ke standar default.');
      }
    }
  };

  const modalContent = (
    <div
      className={
        viewMode === 'modal'
          ? "fixed inset-0 z-[99999] overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
          : "fixed top-14 right-4 bottom-4 w-full sm:w-[460px] z-[99999] flex flex-col pointer-events-auto animate-in slide-in-from-right duration-200"
      }
      onClick={(e) => {
        if (viewMode === 'modal' && e.target === e.currentTarget) {
          handleCancel();
        }
      }}
    >
      <div
        className={
          viewMode === 'modal'
            ? "relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]"
            : "relative w-full h-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200 flex flex-col ring-1 ring-black/10"
        }
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#163a83] to-[#1e4da1] text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 shadow-inner shrink-0">
              <Navigation className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black tracking-tight">
                  Editor Judul Menu
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase bg-amber-400 text-amber-950">
                  Live Preview
                </span>
              </div>
              <p className="text-[11px] text-blue-100 font-normal line-clamp-1">
                Ketik perubahan di form, judul menu di Navbar berubah langsung!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Toggle Dock / Modal Mode */}
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'modal' ? 'dock' : 'modal')}
              className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              title={viewMode === 'modal' ? "Beralih ke Panel Samping (Lihat Halaman Utama Langsung)" : "Kembali ke Dialog Tengah Layar"}
            >
              {viewMode === 'modal' ? (
                <>
                  <Sidebar className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden sm:inline text-[11px]">Sisi Kanan</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden sm:inline text-[11px]">Tengah</span>
                </>
              )}
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={handleCancel}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              title="Tutup & Batal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab switcher for Menu Groups */}
        <div className="px-4 sm:px-6 py-2.5 bg-gray-50 border-b border-gray-200 flex items-center gap-1.5 overflow-x-auto text-xs shrink-0 select-none">
          <button
            type="button"
            onClick={() => setActiveGroup('utama')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeGroup === 'utama'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Layout className="w-3.5 h-3.5" />
            <span>Menu Utama</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveGroup('tentang')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeGroup === 'tentang'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Tentang Kami</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveGroup('media')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeGroup === 'media'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Media & Berita</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveGroup('lainnya')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeGroup === 'lainnya'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Layanan</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveGroup('waisak')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeGroup === 'waisak'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-600" />
            <span>Sub-Menu Waisak</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">

          {/* GROUP 1: Menu Utama */}
          {activeGroup === 'utama' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">
                  Label Menu Navigasi Utama (Navbar Desktop & Mobile)
                </h4>
                <span className="text-[10px] text-gray-400 font-mono">Navbar Utama</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Menu 1: Beranda</span>
                    <span className="text-[10px] font-mono text-gray-400">home</span>
                  </label>
                  <input
                    type="text"
                    value={form.home || ''}
                    onChange={(e) => handleChange('home', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-medium"
                    placeholder="Beranda"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Menu 2: Dropdown Profil / Organisasi</span>
                    <span className="text-[10px] font-mono text-gray-400">about</span>
                  </label>
                  <input
                    type="text"
                    value={form.about || ''}
                    onChange={(e) => handleChange('about', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-medium"
                    placeholder="Tentang Kami"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Menu 3: Direktori 14 Majelis</span>
                    <span className="text-[10px] font-mono text-gray-400">majelis</span>
                  </label>
                  <input
                    type="text"
                    value={form.majelis || ''}
                    onChange={(e) => handleChange('majelis', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-medium"
                    placeholder="14 Majelis Anggota"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Menu 4: Dropdown Media & Publikasi</span>
                    <span className="text-[10px] font-mono text-gray-400">media</span>
                  </label>
                  <input
                    type="text"
                    value={form.media || ''}
                    onChange={(e) => handleChange('media', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-medium"
                    placeholder="Media & Berita"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Menu 5: Waisak Nasional Borobudur</span>
                    <span className="text-[10px] font-mono text-gray-400">waisak</span>
                  </label>
                  <input
                    type="text"
                    value={form.waisak || ''}
                    onChange={(e) => handleChange('waisak', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-bold text-red-600"
                    placeholder="WAISAK 2026 BOROBUDUR"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Tombol Akselerasi: Aspirasi Umat</span>
                    <span className="text-[10px] font-mono text-gray-400">aspirasi</span>
                  </label>
                  <input
                    type="text"
                    value={form.aspirasi || ''}
                    onChange={(e) => handleChange('aspirasi', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-medium text-rose-700"
                    placeholder="Layanan Aspirasi Umat"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* GROUP 2: Submenu Tentang Kami */}
          {activeGroup === 'tentang' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">
                  Item Submenu Dropdown "Tentang Kami"
                </h4>
                <span className="text-[10px] text-gray-400 font-mono">Organisasi</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Submenu Profil & Sejarah</span>
                    <span className="text-[10px] font-mono text-gray-400">profil</span>
                  </label>
                  <input
                    type="text"
                    value={form.profil || ''}
                    onChange={(e) => handleChange('profil', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Submenu Anggaran Dasar & ART</span>
                    <span className="text-[10px] font-mono text-gray-400">adart</span>
                  </label>
                  <input
                    type="text"
                    value={form.adart || ''}
                    onChange={(e) => handleChange('adart', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Submenu Struktur Organisasi</span>
                    <span className="text-[10px] font-mono text-gray-400">struktur</span>
                  </label>
                  <input
                    type="text"
                    value={form.struktur || ''}
                    onChange={(e) => handleChange('struktur', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Submenu Dewan & Vidyaka Sabha</span>
                    <span className="text-[10px] font-mono text-gray-400">dewan</span>
                  </label>
                  <input
                    type="text"
                    value={form.dewan || ''}
                    onChange={(e) => handleChange('dewan', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Submenu Direktori DPD</span>
                    <span className="text-[10px] font-mono text-gray-400">dpd</span>
                  </label>
                  <input
                    type="text"
                    value={form.dpd || ''}
                    onChange={(e) => handleChange('dpd', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Submenu Himne Resmi WALUBI</span>
                    <span className="text-[10px] font-mono text-gray-400">himne</span>
                  </label>
                  <input
                    type="text"
                    value={form.himne || ''}
                    onChange={(e) => handleChange('himne', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* GROUP 3: Submenu Media & Publikasi */}
          {activeGroup === 'media' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">
                  Item Submenu Dropdown "Media & Berita"
                </h4>
                <span className="text-[10px] text-gray-400 font-mono">Publikasi</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Berita Terkini (Highlight)</span>
                    <span className="text-[10px] font-mono text-gray-400">beritaTerbaru</span>
                  </label>
                  <input
                    type="text"
                    value={form.beritaTerbaru || ''}
                    onChange={(e) => handleChange('beritaTerbaru', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-medium"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Warta WALUBI (Nasional)</span>
                    <span className="text-[10px] font-mono text-gray-400">wartaWalubi</span>
                  </label>
                  <input
                    type="text"
                    value={form.wartaWalubi || ''}
                    onChange={(e) => handleChange('wartaWalubi', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-medium"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Warta DPD WALUBI Daerah</span>
                    <span className="text-[10px] font-mono text-gray-400">wartaDpd</span>
                  </label>
                  <input
                    type="text"
                    value={form.wartaDpd || ''}
                    onChange={(e) => handleChange('wartaDpd', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-medium"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Artikel Dharma & Edukasi</span>
                    <span className="text-[10px] font-mono text-gray-400">artikelDharma</span>
                  </label>
                  <input
                    type="text"
                    value={form.artikelDharma || ''}
                    onChange={(e) => handleChange('artikelDharma', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-medium"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Majalah & Tabloid Digital</span>
                    <span className="text-[10px] font-mono text-gray-400">majalah</span>
                  </label>
                  <input
                    type="text"
                    value={form.majalah || ''}
                    onChange={(e) => handleChange('majalah', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-medium"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Galeri Video Dokumentasi</span>
                    <span className="text-[10px] font-mono text-gray-400">video</span>
                  </label>
                  <input
                    type="text"
                    value={form.video || ''}
                    onChange={(e) => handleChange('video', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-medium"
                    required
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Seluruh Arsip Berita (Archive)</span>
                    <span className="text-[10px] font-mono text-gray-400">arsipBerita</span>
                  </label>
                  <input
                    type="text"
                    value={form.arsipBerita || ''}
                    onChange={(e) => handleChange('arsipBerita', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-medium"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* GROUP 4: Program & Layanan Lainnya */}
          {activeGroup === 'lainnya' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">
                  Label Menu Program & Layanan Sosial
                </h4>
                <span className="text-[10px] text-gray-400 font-mono">Layanan</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Kalender & Agenda Kegiatan</span>
                    <span className="text-[10px] font-mono text-gray-400">agenda</span>
                  </label>
                  <input
                    type="text"
                    value={form.agenda || ''}
                    onChange={(e) => handleChange('agenda', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Bakti Sosial Kemanusiaan</span>
                    <span className="text-[10px] font-mono text-gray-400">baksos</span>
                  </label>
                  <input
                    type="text"
                    value={form.baksos || ''}
                    onChange={(e) => handleChange('baksos', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                    required
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Kontak & Sekretariat Footer</span>
                    <span className="text-[10px] font-mono text-gray-400">sekretariat</span>
                  </label>
                  <input
                    type="text"
                    value={form.sekretariat || ''}
                    onChange={(e) => handleChange('sekretariat', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* GROUP 5: Sub-Menu Halaman Waisak */}
          {activeGroup === 'waisak' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-red-600" />
                    <h4 className="text-xs font-black uppercase tracking-wider text-amber-950">
                      Pratinjau Live 4 Judul Tab Sub-Menu Waisak
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-900 font-bold">
                    Halaman Waisak
                  </span>
                </div>

                {/* Live Visual Preview matching the exact screenshot */}
                <div className="p-3 bg-white/90 backdrop-blur-xs rounded-xl border border-amber-200/80 shadow-inner flex flex-wrap items-center gap-2">
                  <span className="px-4 py-2 rounded-full text-xs font-extrabold bg-red-600 text-white shadow-xs">
                    {form.waisakTabTema || 'Tema & Makna Waisak'}
                  </span>
                  <span className="px-4 py-2 rounded-full text-xs font-bold text-gray-700 bg-gray-100 border border-gray-200">
                    {form.waisakTabProsesi || 'Rundown Acara'}
                  </span>
                  <span className="px-4 py-2 rounded-full text-xs font-bold text-gray-700 bg-gray-100 border border-gray-200">
                    {form.waisakTabStreaming || 'Live Streaming'}
                  </span>
                </div>
                <p className="text-[11px] text-amber-900 leading-relaxed">
                  Ketik pada kotak di bawah untuk mengubah judul masing-masing tombol sub-menu pada halaman Waisak Borobudur.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Judul Tab 1: Tema & Makna Waisak</span>
                    <span className="text-[10px] font-mono text-gray-400">waisakTabTema</span>
                  </label>
                  <input
                    type="text"
                    value={form.waisakTabTema || ''}
                    onChange={(e) => handleChange('waisakTabTema', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-bold"
                    placeholder="Tema & Makna Waisak"
                    required
                  />
                  <p className="text-[10px] text-gray-500">
                    Tab tema resmi, sub-tema, dan pesan Waisak
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Judul Tab 2: Rundown Acara</span>
                    <span className="text-[10px] font-mono text-gray-400">waisakTabProsesi</span>
                  </label>
                  <input
                    type="text"
                    value={form.waisakTabProsesi || ''}
                    onChange={(e) => handleChange('waisakTabProsesi', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-bold"
                    placeholder="Rundown Acara"
                    required
                  />
                  <p className="text-[10px] text-gray-500">
                    Tab berkas PDF rundown dan susunan acara resmi Waisak Candi Borobudur
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>Judul Tab 3: Live Streaming</span>
                    <span className="text-[10px] font-mono text-gray-400">waisakTabStreaming</span>
                  </label>
                  <input
                    type="text"
                    value={form.waisakTabStreaming || ''}
                    onChange={(e) => handleChange('waisakTabStreaming', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-bold"
                    placeholder="Live Streaming"
                    required
                  />
                  <p className="text-[10px] text-gray-500">
                    Tab siaran langsung YouTube detik-detik Waisak
                  </p>
                </div>
              </div>
            </div>
          )}
          <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 sticky bottom-0 bg-white">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-bold text-gray-500 hover:text-red-600 flex items-center gap-1.5 transition-colors cursor-pointer py-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Pulihkan Judul Default</span>
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 text-xs font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
