import React, { useState, useRef } from 'react';
import {
  ExternalLink,
  Edit3,
  Maximize2,
  X,
  Download,
  Eye,
  Sparkles,
  Info,
  Upload,
  Camera,
  Loader2,
  Settings,
  CheckCircle2
} from 'lucide-react';
import { useAdmin, DEFAULT_FRONTPAGE_SETTINGS } from '../../context/AdminContext';
import { uploadFile } from '../../utils/fileUploadHelper';
import { updateFrontpageSettingsApi } from '../../services/api';
import SidebarBannerEditorModal from './SidebarBannerEditorModal';

export default function SidebarBannerWidget({ onNavigate }) {
  const {
    frontpageSettings,
    updateFrontpageSettings,
    isAuthenticated,
    currentUser,
    isLiveEditingFrontpage
  } = useAdmin();

  const fileInputRef = useRef(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const banner = frontpageSettings?.sidebarBanner || DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner;
  
  // Validasi login admin (didukung autentikasi state & localStorage)
  const isAuthorizedAdmin = Boolean(
    (isAuthenticated || (typeof window !== 'undefined' && localStorage.getItem('walubi_auth') === 'true')) &&
    (!currentUser?.role ||
      currentUser?.role === 'Super Administrator' ||
      currentUser?.role === 'Administrator' ||
      currentUser?.role === 'Tim Media WALUBI')
  );

  const showToast = (text, type = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Handler Upload Gambar Langsung / Instan dari PC
  const handleDirectFileSelect = async (file) => {
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) {
      showToast('Berkas harus berupa gambar (JPG, PNG, atau WebP).', 'error');
      return;
    }

    setIsUploading(true);
    try {
      const uploadRes = await uploadFile(file, 'general');
      if (uploadRes && uploadRes.url) {
        const newBanner = {
          ...banner,
          enabled: true,
          image: uploadRes.url,
          updatedAt: new Date().toISOString()
        };

        // Simpan langsung ke state lokal & server database
        updateFrontpageSettings({ sidebarBanner: newBanner });
        try {
          await updateFrontpageSettingsApi({
            ...frontpageSettings,
            sidebarBanner: newBanner
          });
        } catch (apiErr) {
          console.warn('API sync warn:', apiErr);
        }

        showToast('Foto banner berhasil diunggah & diperbarui seketika!', 'success');
      } else {
        throw new Error('Gagal memproses berkas gambar.');
      }
    } catch (err) {
      console.error('Direct banner upload error:', err);
      showToast(err.message || 'Gagal mengunggah foto banner.', 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    if (!isAuthorizedAdmin) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    if (!isAuthorizedAdmin) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    if (!isAuthorizedAdmin) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      await handleDirectFileSelect(file);
    }
  };

  // If banner is disabled and user is not an admin, don't render anything
  if (!banner?.enabled && !isAuthorizedAdmin && !isLiveEditingFrontpage) {
    return null;
  }

  // If disabled but admin is looking, show discreet placeholder so they can turn it back on
  if (!banner?.enabled && (isAuthorizedAdmin || isLiveEditingFrontpage)) {
    return (
      <div className="p-4 rounded-3xl border-2 border-dashed border-amber-300 bg-amber-50/70 text-amber-900 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleDirectFileSelect(f);
          }}
        />
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-amber-600 shrink-0" />
          <div>
            <p className="font-bold">Banner Sidebar Nonaktif</p>
            <p className="text-[11px] text-amber-700">Pengunjung saat ini tidak melihat banner ini.</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
          >
            {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            <span>Upload & Aktifkan</span>
          </button>
          <button
            type="button"
            onClick={() => setIsEditorOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Kelola</span>
          </button>
        </div>
        <SidebarBannerEditorModal
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
        />
      </div>
    );
  }

  const handleBannerClick = () => {
    if (banner?.linkUrl && banner.linkUrl.trim()) {
      const url = banner.linkUrl.trim();
      if (banner.openInNewTab || url.startsWith('http')) {
        window.open(url, banner.openInNewTab ? '_blank' : '_self', 'noopener,noreferrer');
      } else if (url.startsWith('#/') || url.startsWith('/')) {
        const cleanUrl = url.startsWith('#/') ? url.slice(1) : url;
        window.history.pushState({}, '', cleanUrl);
        window.dispatchEvent(new PopStateEvent('popstate'));
      } else {
        window.location.href = url;
      }
    } else {
      setIsLightboxOpen(true);
    }
  };

  const bannerImg = banner?.image || '/images/sidebar-banner-pahlawan-2026.webp';

  return (
    <>
      {/* Hidden File Input untuk Upload Instan */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleDirectFileSelect(file);
        }}
      />

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="relative group rounded-3xl border border-gray-200/80 bg-white shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden w-full h-[440px] sm:h-[480px] lg:h-[490px] flex flex-col"
      >
        {/* ================= BAR AKSI ADMIN LANGSUNG (INSTAN) ================= */}
        {isAuthorizedAdmin && (
          <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-2 pointer-events-auto">
            {/* Badge Admin */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold shadow-md select-none">
              <Sparkles className="w-3 h-3 text-amber-400 fill-current" />
              <span className="hidden sm:inline">Admin:</span>
              <span>Banner</span>
            </div>

            {/* Tombol Aksi Instan */}
            <div className="flex items-center gap-1.5">
              {/* Tombol 1: Upload / Ganti Gambar Seketika */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                disabled={isUploading}
                title="Ganti & Upload Gambar Banner Langsung dari Komputer"
                className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-[11px] font-extrabold backdrop-blur-md flex items-center gap-1.5 shadow-lg transition-all cursor-pointer hover:scale-105 disabled:opacity-50"
              >
                {isUploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>Ganti Foto</span>
              </button>

              {/* Tombol 2: Pengaturan Lengkap (Judul, URL, Status) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditorOpen(true);
                }}
                title="Buka Pengaturan Lengkap Banner (Judul, Tautan URL, dll)"
                className="p-1.5 rounded-xl bg-black/75 hover:bg-black active:scale-95 text-white backdrop-blur-md flex items-center justify-center shadow-lg transition-all cursor-pointer hover:scale-105"
              >
                <Settings className="w-4 h-4 text-amber-300" />
              </button>
            </div>
          </div>
        )}

        {/* Kontainer Gambar Utama dengan Tinggi Selaras dengan Slider Berita */}
        <div
          onClick={handleBannerClick}
          className="w-full h-full flex-1 bg-gray-100 overflow-hidden relative cursor-pointer select-none"
          title={banner?.linkUrl ? `Buka: ${banner.linkUrl}` : 'Klik untuk memperbesar poster'}
        >
          <img
            src={bannerImg}
            alt={banner?.title || 'Banner Sidebar WALUBI'}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500 ease-out"
            loading="lazy"
            onError={(e) => {
              e.target.src = '/images/sidebar-banner-pahlawan-2026.webp';
            }}
          />

          {/* Overlay Efek Hover */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-300 flex items-center justify-center p-4">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform scale-95 group-hover:scale-100 flex flex-col items-center gap-2">
              {isAuthorizedAdmin ? (
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xl transition-all cursor-pointer hover:scale-105 active:scale-95"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Upload Foto Baru</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBannerClick();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-black/80 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 shadow-xl transition-all cursor-pointer hover:scale-105 active:scale-95 backdrop-blur-sm"
                  >
                    <Maximize2 className="w-4 h-4 text-amber-300" />
                    <span>Lihat Poster</span>
                  </button>
                </div>
              ) : (
                <div className="px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-sm text-white text-xs font-bold flex items-center gap-1.5 shadow-lg">
                  {banner?.linkUrl ? (
                    <>
                      <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                      <span>Buka Informasi</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
                      <span>Lihat Poster Penuh</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Loading Spinner Overlay saat Upload Sedang Berjalan */}
        {isUploading && (
          <div className="absolute inset-0 z-40 bg-black/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-white animate-in fade-in duration-200">
            <Loader2 className="w-10 h-10 text-red-500 animate-spin mb-3" />
            <p className="text-sm font-black tracking-wide">Mengunggah Foto Banner...</p>
            <p className="text-[11px] text-gray-300 mt-1">Mengompresi dan menyimpan otomatis ke server</p>
          </div>
        )}

        {/* Drag and Drop Glowing Indicator saat Admin Menyeret Gambar ke Banner */}
        {isDragging && (
          <div className="absolute inset-0 z-40 bg-red-600/90 backdrop-blur-xs border-4 border-dashed border-white rounded-3xl flex flex-col items-center justify-center p-4 text-white animate-in zoom-in-95 duration-150">
            <Upload className="w-12 h-12 animate-bounce mb-2" />
            <p className="text-base font-black">Lepaskan Gambar Di Sini</p>
            <p className="text-xs text-red-100 mt-0.5">Poster akan langsung di-upload dan dipasang!</p>
          </div>
        )}

        {/* Toast Notifikasi Feedback Langsung */}
        {toastMessage && (
          <div className="absolute bottom-3 left-3 right-3 z-50 animate-in slide-in-from-bottom duration-200">
            <div
              className={`p-2.5 rounded-xl text-white text-xs font-bold flex items-center justify-between gap-2 shadow-2xl ${
                toastMessage.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
              }`}
            >
              <div className="flex items-center gap-1.5 truncate">
                {toastMessage.type === 'error' ? (
                  <X className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span className="truncate">{toastMessage.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
                className="text-white/80 hover:text-white p-0.5 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Modal: Tampilan Resolusi Penuh saat diklik */}
      {isLightboxOpen && (
        <div
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-[10000] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-transparent flex flex-col items-center justify-center animate-in zoom-in-95 duration-200"
          >
            {/* Action Bar Atas */}
            <div className="w-full flex items-center justify-between pb-3 text-white">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-bold text-white drop-shadow truncate max-w-xs sm:max-w-md">
                  {banner?.title || 'Poster DPP WALUBI'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {isAuthorizedAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsLightboxOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="px-3 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Ganti Foto</span>
                  </button>
                )}
                <a
                  href={bannerImg}
                  download="banner-walubi.jpg"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                  title="Unduh / Buka Asli"
                >
                  <Download className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(false)}
                  className="p-2 rounded-full bg-white/15 hover:bg-red-600 text-white transition-colors cursor-pointer"
                  title="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Gambar Lightbox */}
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/20 max-h-[85vh] bg-black/50">
              <img
                src={bannerImg}
                alt={banner?.title || 'Banner Sidebar WALUBI'}
                className="w-auto h-auto max-h-[82vh] max-w-full object-contain mx-auto"
              />
            </div>

            {banner?.subtitle && (
              <p className="text-xs text-gray-300 text-center mt-3 font-medium">
                {banner.subtitle}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Editor Modal Lengkap (Judul, URL, Reset, Nonaktif) */}
      <SidebarBannerEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
      />
    </>
  );
}
