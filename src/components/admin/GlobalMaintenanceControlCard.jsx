import React, { useState, useEffect, lazy, Suspense } from 'react';
import {
  Wrench,
  AlertTriangle,
  CheckCircle2,
  ToggleLeft,
  ToggleRight,
  Eye,
  Edit3,
  Save,
  RotateCcw,
  Clock,
  Mail,
  Phone,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Info
} from 'lucide-react';
import { useAdmin, DEFAULT_MAINTENANCE_SETTINGS } from '../../context/AdminContext';

const MaintenancePage = lazy(() => import('../../pages/MaintenancePage'));

export default function GlobalMaintenanceControlCard({ onShowToast, compact = false }) {
  const {
    maintenanceSettings,
    updateMaintenanceSettings,
    toggleMaintenanceMode,
    resetMaintenanceSettings
  } = useAdmin();

  const isEnabled = maintenanceSettings?.enabled || false;

  // Local form state for inline editing
  const [isEditing, setIsEditing] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: maintenanceSettings?.title || DEFAULT_MAINTENANCE_SETTINGS.title,
    subtitle: maintenanceSettings?.subtitle || DEFAULT_MAINTENANCE_SETTINGS.subtitle,
    message: maintenanceSettings?.message || DEFAULT_MAINTENANCE_SETTINGS.message,
    estimatedEndTime: maintenanceSettings?.estimatedEndTime || DEFAULT_MAINTENANCE_SETTINGS.estimatedEndTime,
    contactEmail: maintenanceSettings?.contactEmail || DEFAULT_MAINTENANCE_SETTINGS.contactEmail,
    contactPhone: maintenanceSettings?.contactPhone || DEFAULT_MAINTENANCE_SETTINGS.contactPhone
  });

  // Keep form data in sync if context changes externally
  useEffect(() => {
    if (maintenanceSettings) {
      setFormData({
        title: maintenanceSettings.title || DEFAULT_MAINTENANCE_SETTINGS.title,
        subtitle: maintenanceSettings.subtitle || DEFAULT_MAINTENANCE_SETTINGS.subtitle,
        message: maintenanceSettings.message || DEFAULT_MAINTENANCE_SETTINGS.message,
        estimatedEndTime: maintenanceSettings.estimatedEndTime || DEFAULT_MAINTENANCE_SETTINGS.estimatedEndTime,
        contactEmail: maintenanceSettings.contactEmail || DEFAULT_MAINTENANCE_SETTINGS.contactEmail,
        contactPhone: maintenanceSettings.contactPhone || DEFAULT_MAINTENANCE_SETTINGS.contactPhone
      });
    }
  }, [maintenanceSettings]);

  const handleToggle = () => {
    toggleMaintenanceMode();
    const nextState = !isEnabled;
    const msg = nextState
      ? '⚠️ Mode Pemeliharaan Seluruh Website DIAKTIFKAN. Halaman publik sekarang menampilkan layar pemeliharaan.'
      : '✅ Mode Pemeliharaan DIMATIKAN. Seluruh website kini kembali ONLINE untuk publik.';
    if (onShowToast) onShowToast(msg);
  };

  const handleSaveSettings = (e) => {
    e?.preventDefault();
    updateMaintenanceSettings(formData);
    setIsEditing(false);
    if (onShowToast) onShowToast('Pengaturan teks dan jadwal pemeliharaan berhasil disimpan!');
  };

  const handleResetDefaults = () => {
    if (window.confirm('Pulihkan teks dan kontak pemeliharaan ke pengaturan standar DPP WALUBI?')) {
      resetMaintenanceSettings();
      setFormData({
        title: DEFAULT_MAINTENANCE_SETTINGS.title,
        subtitle: DEFAULT_MAINTENANCE_SETTINGS.subtitle,
        message: DEFAULT_MAINTENANCE_SETTINGS.message,
        estimatedEndTime: DEFAULT_MAINTENANCE_SETTINGS.estimatedEndTime,
        contactEmail: DEFAULT_MAINTENANCE_SETTINGS.contactEmail,
        contactPhone: DEFAULT_MAINTENANCE_SETTINGS.contactPhone
      });
      if (onShowToast) onShowToast('Pesan pemeliharaan telah dipulihkan ke setelan bawaan.');
    }
  };

  return (
    <>
      <div
        className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
          isEnabled
            ? 'border-amber-400 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-rose-500/10 shadow-md ring-2 ring-amber-400/30'
            : 'border-gray-200 bg-gradient-to-r from-gray-50 via-white to-gray-50/50 shadow-2xs'
        }`}
      >
        {/* Top Header Card */}
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs transition-colors ${
                isEnabled
                  ? 'bg-amber-500 text-gray-950 animate-pulse'
                  : 'bg-gray-100 text-gray-600 border border-gray-200'
              }`}
            >
              {isEnabled ? (
                <ShieldAlert className="w-6 h-6" />
              ) : (
                <Wrench className="w-6 h-6" />
              )}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide flex items-center gap-1.5 shadow-2xs ${
                    isEnabled
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isEnabled ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'
                    }`}
                  />
                  <span>
                    {isEnabled ? 'Mode Pemeliharaan Aktif' : 'Website Online Normal'}
                  </span>
                </span>

                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  Kontrol Global Seluruh Website
                </span>
              </div>

              <h4 className="text-base sm:text-lg font-black text-gray-900 leading-snug">
                Mode Pemeliharaan Seluruh Website (Maintenance Mode)
              </h4>

              <p className="text-xs text-gray-600 max-w-2xl leading-relaxed">
                {isEnabled ? (
                  <span className="font-semibold text-amber-900">
                    Perhatian: Website sedang offline untuk publik. Seluruh pengunjung dialihkan ke halaman pemeliharaan. Hanya Administrator & Pengurus yang login dapat melihat dan mengelola isi website.
                  </span>
                ) : (
                  <span>
                    Seluruh modul dan halaman website sedang beroperasi online secara normal dan dapat diakses dengan bebas oleh pengunjung publik se-Indonesia.
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Action Switch & Controls */}
          <div className="flex flex-wrap items-center sm:flex-col sm:items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggle}
              className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer shadow-md ${
                isEnabled
                  ? 'bg-amber-500 hover:bg-amber-600 text-gray-950 font-black ring-2 ring-amber-300'
                  : 'bg-gray-900 hover:bg-gray-800 text-white'
              }`}
              title={
                isEnabled
                  ? 'Klik untuk mematikan mode pemeliharaan (Kembalikan website online)'
                  : 'Klik untuk mengaktifkan mode pemeliharaan (Alihkan pengunjung ke halaman maintenance)'
              }
            >
              {isEnabled ? (
                <>
                  <ToggleRight className="w-5 h-5 text-gray-950 fill-current" />
                  <span>MAINTENANCE ON</span>
                </>
              ) : (
                <>
                  <ToggleLeft className="w-5 h-5 text-gray-400" />
                  <span>MAINTENANCE OFF</span>
                </>
              )}
            </button>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {isEnabled && (
                <button
                  type="button"
                  onClick={() => {
                    window.history.pushState({}, '', '/');
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }}
                  className="px-2.5 py-1 text-[11px] font-extrabold text-amber-950 bg-amber-400 hover:bg-amber-300 border border-amber-500 rounded-lg transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
                  title="Buka halaman beranda untuk melihat Tampilan Pengunjung saat Maintenance Aktif"
                >
                  <Eye className="w-3 h-3 text-gray-950" />
                  <span>Lihat Tampilan Pengunjung</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsPreviewOpen(true)}
                className="px-2.5 py-1 text-[11px] font-bold text-gray-700 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
                title="Lihat simulasi tampilan yang dilihat pengunjung"
              >
                <Eye className="w-3 h-3 text-amber-600" />
                <span>Pratinjau</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="px-2.5 py-1 text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
                title="Sesuaikan judul, pesan, dan waktu pemeliharaan"
              >
                <Edit3 className="w-3 h-3" />
                <span>{isEditing ? 'Tutup Pengaturan' : 'Atur Pesan'}</span>
                {isEditing ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Maintenance Settings Form */}
        {isEditing && (
          <div className="border-t border-gray-200/80 bg-white/90 p-4 sm:p-6 space-y-4 animate-in slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h5 className="text-xs font-black uppercase tracking-wider text-gray-800">
                  Kustomisasi Teks & Informasi Pemeliharaan
                </h5>
              </div>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="text-[11px] font-bold text-gray-500 hover:text-red-600 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Default</span>
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Judul Utama */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">
                    Judul Utama Halaman Pemeliharaan
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Contoh: Website Sedang Dalam Pemeliharaan Berkala"
                    className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all font-semibold"
                    required
                  />
                </div>

                {/* Subjudul / Lembaga */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">
                    Subjudul / Identitas Organisasi
                  </label>
                  <input
                    type="text"
                    value={formData.subtitle}
                    onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                    placeholder="Contoh: Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (DPP WALUBI)"
                    className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
                  />
                </div>
              </div>

              {/* Pesan Keterangan / Pengumuman Umat */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">
                  Pesan & Penjelasan untuk Pengunjung / Umat
                </label>
                <textarea
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Tuliskan keterangan perbaikan, tujuan pemeliharaan, atau permohonan maaf..."
                  className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all leading-relaxed"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Estimasi Waktu Selesai */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Estimasi Waktu Selesai</span>
                  </label>
                  <input
                    type="text"
                    value={formData.estimatedEndTime}
                    onChange={(e) => setFormData({ ...formData, estimatedEndTime: e.target.value })}
                    placeholder="Contoh: 25 Oktober 2026, Pukul 15:00 WIB"
                    className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
                  />
                </div>

                {/* Email Kontak Darurat */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-amber-600" />
                    <span>Email Sekretariat Bantuan</span>
                  </label>
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    placeholder="dppwalubi@walubi.or.id"
                    className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
                  />
                </div>

                {/* Nomor Telepon / WhatsApp */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Telepon / WhatsApp</span>
                  </label>
                  <input
                    type="text"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    placeholder="(021) 659-7777 / 0812-1111-2222"
                    className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
                  />
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3.5 py-1.5 text-xs font-bold text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-black text-xs transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Pengaturan</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Interactive Fullscreen Preview Modal */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-[100000] overflow-y-auto bg-black/90 flex flex-col animate-in fade-in duration-200">
          <div className="p-3 bg-amber-400 text-gray-950 px-4 sm:px-8 flex items-center justify-between shadow-md sticky top-0 z-50">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider">
              <Eye className="w-4 h-4" />
              <span>Simulasi Pratinjau: Tampilan Pengunjung Saat Maintenance Mode Aktif</span>
            </div>
            <button
              type="button"
              onClick={() => setIsPreviewOpen(false)}
              className="px-4 py-1 rounded-lg bg-gray-950 hover:bg-gray-800 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs"
            >
              Tutup Pratinjau
            </button>
          </div>

          <div className="flex-1">
            <Suspense fallback={
              <div className="min-h-screen bg-gray-950 flex items-center justify-center text-amber-400">
                <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              </div>
            }>
              <MaintenancePage
                isPreview={true}
                previewSettings={{ ...formData, enabled: true }}
                onClosePreview={() => setIsPreviewOpen(false)}
              />
            </Suspense>
          </div>
        </div>
      )}
    </>
  );
}
