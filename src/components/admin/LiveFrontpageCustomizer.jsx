import React, { useState } from 'react';
import {
  Edit3,
  Save,
  RotateCcw,
  X,
  Sliders,
  Sparkles,
  FileText,
  HeartHandshake,
  Video,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Link as LinkIcon
} from 'lucide-react';
import ImageUploadInput from '../common/ImageUploadInput';
import { useAdmin, DEFAULT_FRONTPAGE_SETTINGS } from '../../context/AdminContext';
import { updateFrontpageSettingsApi } from '../../services/api';

export default function LiveFrontpageCustomizer() {
  const {
    isLiveEditingFrontpage,
    setIsLiveEditingFrontpage,
    frontpageSettings,
    updateFrontpageSettings,
    stats,
    updateStats,
    featuredVideo,
    updateVideo
  } = useAdmin();

  const [panelOpen, setPanelOpen] = useState(true);
  const [activeSection, setActiveSection] = useState('banners'); // banners, waisak, video, stats
  const [saveToast, setSaveToast] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  if (!isLiveEditingFrontpage) return null;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      try {
        localStorage.setItem('walubi_custom_frontpage', JSON.stringify(frontpageSettings));
      } catch (e) {}

      const res = await updateFrontpageSettingsApi(frontpageSettings);
      if (res && res.success === false) {
        console.warn('Backend response:', res.error);
      }
    } catch (err) {
      console.warn('Gagal sync ke server, tersimpan di browser:', err);
    } finally {
      setIsSaving(false);
      setSaveToast(true);
      setTimeout(() => setSaveToast(false), 3000);
    }
  };

  const handleReset = async () => {
    if (confirm('Kembalikan seluruh teks frontpage ke pengaturan standar WALUBI?')) {
      updateFrontpageSettings(DEFAULT_FRONTPAGE_SETTINGS);
      try {
        await updateFrontpageSettingsApi(DEFAULT_FRONTPAGE_SETTINGS);
      } catch (e) {}
      setSaveToast(true);
      setTimeout(() => setSaveToast(false), 3000);
    }
  };

  return (
    <>
      {/* 1. Top Fixed Warning & Control Strip */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-amber-600 via-red-600 to-amber-700 text-white px-4 py-2 shadow-xl border-b border-amber-300/40 flex flex-wrap items-center justify-between gap-3 text-xs select-none">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping"></span>
          <span className="font-black tracking-wide uppercase flex items-center gap-1.5 text-amber-100">
            <Edit3 className="w-4 h-4 text-white" />
            <span>Mode Edit Frontpage Live Aktif</span>
          </span>
          <span className="text-amber-200 hidden md:inline">
            • Ketik perubahan di panel, tampilan beranda berubah secara langsung!
          </span>
        </div>

        <div className="flex items-center gap-2">
          {saveToast && (
            <span className="px-3 py-1 rounded-lg bg-emerald-500 text-white font-bold flex items-center gap-1.5 shadow-sm animate-in fade-in">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Tersimpan!</span>
            </span>
          )}

          <button
            onClick={() => setPanelOpen(!panelOpen)}
            className="px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{panelOpen ? 'Sembunyikan Panel' : 'Buka Panel Editor'}</span>
          </button>

          <button
            onClick={handleReset}
            className="px-2.5 py-1 rounded-lg bg-black/20 hover:bg-black/40 text-amber-100 hover:text-white font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            title="Reset ke Teks Bawaan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            onClick={handleSave}
            className="px-3.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Simpan</span>
          </button>

          <button
            onClick={() => setIsLiveEditingFrontpage(false)}
            className="p-1 rounded-lg bg-black/30 hover:bg-black/50 text-white transition-colors cursor-pointer"
            title="Tutup Mode Edit"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Floating Live Customizer Drawer / Panel */}
      {panelOpen && (
        <aside
          aria-label="Panel Editor Frontpage"
          className="fixed bottom-4 right-4 z-50 w-96 max-w-[calc(100vw-2rem)] bg-white rounded-3xl shadow-2xl border-2 border-red-500/30 overflow-hidden flex flex-col max-h-[85vh] animate-in slide-in-from-bottom-4 duration-300"
        >
          {/* Panel Header */}
          <div className="bg-[#111827] text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-red-500" />
              <div>
                <h4 className="font-extrabold text-xs tracking-wider uppercase">Live Frontpage Editor</h4>
                <p className="text-[10px] text-gray-400">Edit teks & konten beranda langsung</p>
              </div>
            </div>
            <button
              onClick={() => setPanelOpen(false)}
              className="p-1 rounded-full text-gray-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Section Navigation Tabs */}
          <div className="flex border-b border-gray-100 bg-gray-50 text-[11px] font-bold text-gray-600 overflow-x-auto">
            <button
              onClick={() => setActiveSection('sidebar-banner')}
              className={`px-3 py-2.5 flex items-center gap-1 shrink-0 border-b-2 transition-colors cursor-pointer ${
                activeSection === 'sidebar-banner' ? 'border-red-600 text-red-600 bg-white' : 'border-transparent hover:text-gray-900'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Sidebar Banner</span>
            </button>
            <button
              onClick={() => setActiveSection('banners')}
              className={`px-3 py-2.5 flex items-center gap-1 shrink-0 border-b-2 transition-colors cursor-pointer ${
                activeSection === 'banners' ? 'border-red-600 text-red-600 bg-white' : 'border-transparent hover:text-gray-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Action Banners</span>
            </button>
            <button
              onClick={() => setActiveSection('waisak')}
              className={`px-3 py-2.5 flex items-center gap-1 shrink-0 border-b-2 transition-colors cursor-pointer ${
                activeSection === 'waisak' ? 'border-red-600 text-red-600 bg-white' : 'border-transparent hover:text-gray-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Waisak & DPD</span>
            </button>
            <button
              onClick={() => setActiveSection('stats')}
              className={`px-3 py-2.5 flex items-center gap-1 shrink-0 border-b-2 transition-colors cursor-pointer ${
                activeSection === 'stats' ? 'border-red-600 text-red-600 bg-white' : 'border-transparent hover:text-gray-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Statistik</span>
            </button>
            <button
              onClick={() => setActiveSection('video')}
              className={`px-3 py-2.5 flex items-center gap-1 shrink-0 border-b-2 transition-colors cursor-pointer ${
                activeSection === 'video' ? 'border-red-600 text-red-600 bg-white' : 'border-transparent hover:text-gray-900'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Video</span>
            </button>
          </div>

          {/* Form Content */}
          <div className="overflow-y-auto p-4 space-y-4 text-xs">
            {/* TAB 0: SIDEBAR BANNER */}
            {activeSection === 'sidebar-banner' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-red-50/60 border border-red-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-gray-900">Status Banner Sidebar</p>
                      <p className="text-[10px] text-gray-500">Tampil di posisi paling atas sidebar beranda</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const currentEnabled = frontpageSettings.sidebarBanner?.enabled !== false;
                        updateFrontpageSettings({
                          sidebarBanner: {
                            ...(frontpageSettings.sidebarBanner || DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner),
                            enabled: !currentEnabled
                          }
                        });
                      }}
                      className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors ${
                        frontpageSettings.sidebarBanner?.enabled !== false
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${frontpageSettings.sidebarBanner?.enabled !== false ? 'bg-white' : 'bg-gray-400'}`} />
                      {frontpageSettings.sidebarBanner?.enabled !== false ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>

                  <ImageUploadInput
                    value={frontpageSettings.sidebarBanner?.image !== undefined ? frontpageSettings.sidebarBanner.image : DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner.image}
                    onChange={(imgUrl) => updateFrontpageSettings({
                      sidebarBanner: {
                        ...(frontpageSettings.sidebarBanner || DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner),
                        image: imgUrl
                      }
                    })}
                    label="Materi Gambar Poster (Rasio 4:5)"
                    helpText="Unggah gambar poster portrait (rasio 4:5) atau masukkan URL gambar."
                    placeholder="/images/sidebar-banner-pahlawan-2026.jpg"
                  />

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-600 uppercase">Judul / Keterangan Poster</label>
                    <input
                      type="text"
                      value={frontpageSettings.sidebarBanner?.title !== undefined ? frontpageSettings.sidebarBanner.title : DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner.title}
                      onChange={(e) => updateFrontpageSettings({
                        sidebarBanner: {
                          ...(frontpageSettings.sidebarBanner || DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner),
                          title: e.target.value
                        }
                      })}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-600 uppercase">Subjudul / Penulis (Opsional)</label>
                    <input
                      type="text"
                      value={frontpageSettings.sidebarBanner?.subtitle !== undefined ? frontpageSettings.sidebarBanner.subtitle : DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner.subtitle}
                      onChange={(e) => updateFrontpageSettings({
                        sidebarBanner: {
                          ...(frontpageSettings.sidebarBanner || DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner),
                          subtitle: e.target.value
                        }
                      })}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-gray-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-600 uppercase">Tautan Aksi Klik (Opsional)</label>
                    <input
                      type="text"
                      value={frontpageSettings.sidebarBanner?.linkUrl || ''}
                      onChange={(e) => updateFrontpageSettings({
                        sidebarBanner: {
                          ...(frontpageSettings.sidebarBanner || DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner),
                          linkUrl: e.target.value
                        }
                      })}
                      placeholder="https://... atau kosongkan untuk Lightbox Zoom"
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-mono text-[11px]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => updateFrontpageSettings({
                      sidebarBanner: DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner
                    })}
                    className="w-full py-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 text-gray-600 font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset ke Poster Hari Pahlawan 2026</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 1: ACTION BANNERS */}
            {activeSection === 'banners' && (
              <div className="space-y-4">
                <div className="p-3 rounded-2xl bg-red-50/60 border border-red-100 space-y-2">
                  <span className="font-black text-red-700 uppercase tracking-wider flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Kartu Kiri: Dokumen & Regulasi</span>
                  </span>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-600 uppercase">Judul Kartu</label>
                    <input
                      type="text"
                      value={frontpageSettings.bannerDocTitle}
                      onChange={(e) => updateFrontpageSettings({ bannerDocTitle: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-600 uppercase">Subjudul / Deskripsi</label>
                    <input
                      type="text"
                      value={frontpageSettings.bannerDocSubtitle}
                      onChange={(e) => updateFrontpageSettings({ bannerDocSubtitle: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-gray-600"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-gray-900 text-white space-y-2">
                  <span className="font-black text-amber-400 uppercase tracking-wider flex items-center gap-1">
                    <HeartHandshake className="w-3.5 h-3.5" />
                    <span>Kartu Kanan: Bakti Sosial Kemanusiaan</span>
                  </span>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Judul Kartu</label>
                    <input
                      type="text"
                      value={frontpageSettings.bannerBaksosTitle}
                      onChange={(e) => updateFrontpageSettings({ bannerBaksosTitle: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-gray-800 border border-gray-700 rounded-lg font-bold text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Subjudul / Deskripsi</label>
                    <input
                      type="text"
                      value={frontpageSettings.bannerBaksosSubtitle}
                      onChange={(e) => updateFrontpageSettings({ bannerBaksosSubtitle: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-300"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: WAISAK & DPD CALLOUT */}
            {activeSection === 'waisak' && (
              <div className="space-y-4">
                <div className="p-3 rounded-2xl bg-red-50 border border-red-200 space-y-2">
                  <span className="font-black text-red-800 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-red-600" />
                    <span>Banner Merah Waisak Borobudur</span>
                  </span>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-600 uppercase">Judul Banner</label>
                    <input
                      type="text"
                      value={frontpageSettings.waisakTitle}
                      onChange={(e) => updateFrontpageSettings({ waisakTitle: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-600 uppercase">Keterangan Subjudul</label>
                    <input
                      type="text"
                      value={frontpageSettings.waisakSubtitle}
                      onChange={(e) => updateFrontpageSettings({ waisakSubtitle: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-gray-600"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 space-y-2">
                  <span className="font-black text-blue-900 uppercase tracking-wider">
                    Banner Biru Direktori DPD
                  </span>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-600 uppercase">Judul</label>
                    <input
                      type="text"
                      value={frontpageSettings.dpdTitle}
                      onChange={(e) => updateFrontpageSettings({ dpdTitle: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-600 uppercase">Deskripsi</label>
                    <textarea
                      rows={2}
                      value={frontpageSettings.dpdSubtitle}
                      onChange={(e) => updateFrontpageSettings({ dpdSubtitle: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-gray-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: STATISTIK & MILESTONES */}
            {activeSection === 'stats' && (
              <div className="space-y-3">
                <p className="text-[11px] text-gray-500">
                  Ubah 4 angka capaian dan label yang tampil di bilah statistik beranda:
                </p>
                {stats.map((st, idx) => (
                  <div key={`stat-edit-${idx}`} className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
                    <span className="font-bold text-[10px] text-gray-400 uppercase">Capaian #{idx + 1}</span>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[9px] font-bold text-gray-500">Angka</label>
                        <input
                          type="text"
                          value={st.value}
                          onChange={(e) => {
                            const copy = [...stats];
                            copy[idx] = { ...copy[idx], value: e.target.value };
                            updateStats(copy);
                          }}
                          className="w-full px-2 py-1 bg-white border border-gray-300 rounded font-black text-red-600 text-xs"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[9px] font-bold text-gray-500">Label Utama</label>
                        <input
                          type="text"
                          value={st.label}
                          onChange={(e) => {
                            const copy = [...stats];
                            copy[idx] = { ...copy[idx], label: e.target.value };
                            updateStats(copy);
                          }}
                          className="w-full px-2 py-1 bg-white border border-gray-300 rounded font-bold text-xs"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: VIDEO BERANDA */}
            {activeSection === 'video' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-600 uppercase">Judul Video Dokumentasi</label>
                  <input
                    type="text"
                    value={featuredVideo.title}
                    onChange={(e) => updateVideo({ title: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-600 uppercase">YouTube Video ID</label>
                  <input
                    type="text"
                    value={featuredVideo.youtubeId}
                    onChange={(e) => updateVideo({ youtubeId: e.target.value })}
                    placeholder="Contoh: Hy-5ZIqyXOA"
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-mono text-xs text-red-600 font-bold"
                  />
                  <p className="text-[10px] text-gray-400">Kode setelah 'watch?v=' di URL YouTube</p>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-600 uppercase">Deskripsi Video</label>
                  <textarea
                    rows={3}
                    value={featuredVideo.subtitle}
                    onChange={(e) => updateVideo({ subtitle: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-gray-600"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Panel Footer */}
          <div className="p-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[10px] text-gray-400 font-medium">Perubahan langsung aktif</span>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              Simpan Permanen
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
