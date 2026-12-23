import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  RotateCcw,
  Image as ImageIcon,
  Link as LinkIcon,
  Eye,
  CheckCircle2,
  Sliders,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import ImageUploadInput from './ImageUploadInput';
import { useAdmin, DEFAULT_FRONTPAGE_SETTINGS } from '../../context/AdminContext';
import { updateFrontpageSettingsApi } from '../../services/api';

export default function SidebarBannerEditorModal({ isOpen, onClose }) {
  const { frontpageSettings, updateFrontpageSettings } = useAdmin();
  const currentBanner = frontpageSettings?.sidebarBanner || DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner;

  const [form, setForm] = useState(currentBanner);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(frontpageSettings?.sidebarBanner || DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner);
      setSaveSuccess(false);
    }
  }, [isOpen, frontpageSettings]);

  if (!isOpen) return null;

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    updateFrontpageSettings({
      sidebarBanner: form
    });
    try {
      await updateFrontpageSettingsApi({
        ...frontpageSettings,
        sidebarBanner: form
      });
    } catch (err) {
      console.warn('Sync warning:', err);
    }
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 800);
  };

  const handleReset = () => {
    if (confirm('Kembalikan materi banner sidebar ke poster bawaan (Hari Pahlawan 2026)?')) {
      setForm(DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 my-8">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-red-600 to-red-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-xl">
              <Sliders className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="font-black text-sm">Kelola Banner Sidebar Beranda</h4>
              <p className="text-[11px] text-red-100/90">
                Ubah materi gambar, judul, atau tautan banner sidebar sewaktu-waktu
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
          {/* Status Keaktifan Banner */}
          <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-800">Status Tampil di Sidebar</p>
              <p className="text-[11px] text-gray-500">
                {form.enabled ? 'Banner aktif dan tampil di sidebar paling atas.' : 'Banner disembunyikan sementara dari beranda.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setForm(p => ({ ...p, enabled: !p.enabled }))}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 ${
                form.enabled
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${form.enabled ? 'bg-white' : 'bg-gray-400'}`} />
              {form.enabled ? 'Aktif' : 'Nonaktif'}
            </button>
          </div>

          {/* Upload / Tautan Gambar */}
          <div className="space-y-1.5">
            <ImageUploadInput
              value={form.image}
              onChange={(imgUrl) => setForm(p => ({ ...p, image: imgUrl }))}
              label="Materi Gambar Banner (Rasio Portrait 4:5 / Poster)"
              helpText="Pilih file gambar poster (JPG, PNG, WebP) atau masukkan tautan URL. Disarankan rasio portrait 4:5."
              placeholder="/images/sidebar-banner-pahlawan-2026.jpg"
            />
          </div>

          {/* Judul Banner */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-red-600" />
              <span>Judul / Keterangan Alt Text</span>
            </label>
            <input
              type="text"
              required
              value={form.title || ''}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              placeholder="Contoh: Selamat Hari Pahlawan 10 November 2026"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
            />
          </div>

          {/* Subjudul / Keterangan Penulis */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700">Subjudul / Keterangan Tambahan</label>
            <input
              type="text"
              value={form.subtitle || ''}
              onChange={e => setForm(p => ({ ...p, subtitle: e.target.value }))}
              placeholder="Contoh: DPP WALUBI • Dr. (H.C.) Dra. S. Hartati Murdaya"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-gray-600 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
            />
          </div>

          {/* Tautan URL Tujuan */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
              <LinkIcon className="w-3.5 h-3.5 text-red-600" />
              <span>Tautan Aksi Klik (Opsional)</span>
            </label>
            <input
              type="text"
              value={form.linkUrl || ''}
              onChange={e => setForm(p => ({ ...p, linkUrl: e.target.value }))}
              placeholder="https://... atau #/berita/... (Kosongkan untuk Lightbox Zoom)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
            />
            <p className="text-[10px] text-gray-400">
              Jika dikosongkan, banner akan membuka tampilan pratinjau penuh (Lightbox Zoom) saat diklik pengunjung.
            </p>
          </div>

          {/* Checkbox: Buka di tab baru jika ada link */}
          {form.linkUrl && (
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={!!form.openInNewTab}
                onChange={e => setForm(p => ({ ...p, openInNewTab: e.target.checked }))}
                className="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500"
              />
              <span className="text-xs text-gray-700 font-medium">Buka tautan di tab peramban baru (_blank)</span>
            </label>
          )}

          {/* Footer Tombol Aksi */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-600 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Kembalikan ke poster Hari Pahlawan 2026"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default</span>
            </button>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-600 text-xs font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saveSuccess}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer shadow-md disabled:opacity-50"
              >
                {saveSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-white" />
                    <span>Tersimpan!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Simpan Perubahan</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
