import React, { useState } from 'react';
import { AlertTriangle, RotateCcw, ExternalLink, Share2, Sparkles, CheckCircle2, Image as ImageIcon, Edit3, ShieldCheck, Sliders, Mail } from 'lucide-react';
import { FacebookRoundIcon, YoutubeRoundIcon, InstagramRoundIcon } from '../SocialMediaEditorModal';
import { useAdmin, DEFAULT_FRONTPAGE_SETTINGS } from '../../../context/AdminContext';
import SidebarBannerEditorModal from '../../common/SidebarBannerEditorModal';

export default function SettingsTab({
  settingsForm,
  setSettingsForm,
  handleSettingsSave,
  resetToDefaults,
  showToast,
  onOpenCloudflareSettings,
  onOpenEmailRecoverySettings
}) {
  const { frontpageSettings, cloudflareSettings } = useAdmin();
  const [isBannerEditorOpen, setIsBannerEditorOpen] = useState(false);
  const sidebarBanner = frontpageSettings?.sidebarBanner || DEFAULT_FRONTPAGE_SETTINGS.sidebarBanner;
  const socials = settingsForm.socials || {};

  const updateSocialField = (field, value) => {
    setSettingsForm({
      ...settingsForm,
      socials: {
        ...settingsForm.socials,
        [field]: value
      }
    });
  };

  const handleResetSocialDefaults = () => {
    if (confirm('Kembalikan tautan medsos ke akun resmi standar WALUBI?')) {
      setSettingsForm({
        ...settingsForm,
        socials: {
          facebook: 'https://www.facebook.com/dpp.walubi.1',
          youtube: 'https://www.youtube.com/@dppwalubi',
          instagram: 'https://www.instagram.com/dppwalubi_pusat/'
        }
      });
      showToast('Link medsos diisi dengan tautan resmi standar WALUBI.');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      <div>
        <h3 className="text-lg font-black text-gray-900">
          Pengaturan Identitas, Kontak & Media Sosial Situs
        </h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Sesuaikan alamat sekretariat, nomor telepon, email resmi, tautan akun medsos (Facebook, YouTube, Instagram), dan opsi reset data
        </p>
      </div>

      <form onSubmit={handleSettingsSave} className="space-y-6">
        
        {/* Bagian 1: Identitas & Kontak Organisasi */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Nama Organisasi
              </label>
              <input
                type="text"
                required
                value={settingsForm.name || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Singkatan / Brand
              </label>
              <input
                type="text"
                required
                value={settingsForm.shortName || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, shortName: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-bold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Alamat Kantor Pusat (Main Office)
            </label>
            <textarea
              rows={2}
              required
              value={settingsForm.address || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
              className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Telepon
              </label>
              <input
                type="text"
                value={settingsForm.phone || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Email Resmi
              </label>
              <input
                type="email"
                value={settingsForm.email || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Tahun Waisak Aktif
              </label>
              <input
                type="text"
                value={settingsForm.activeBE || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, activeBE: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-bold"
              />
            </div>
          </div>
        </div>

        {/* Bagian 2: Pengaturan Link Media Sosial Resmi (Facebook, YouTube, Instagram) */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-gray-50 via-slate-50 to-amber-50/40 border border-gray-200 space-y-4 shadow-2xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-gray-200/80 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-xs">
                <Share2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-black text-gray-900 leading-tight">
                  Pengaturan Link Media Sosial Resmi
                </h4>
                <p className="text-[11px] text-gray-500 font-medium">
                  Tautan akun resmi yang diakses pengunjung via ikon bulat di footer dan widget sidebar
                </p>
              </div>
            </div>

            {/* Live Preview Ikon Bulat Sesuai Screenshot User */}
            <div className="flex items-center gap-2.5 p-1.5 bg-white rounded-2xl border border-gray-200 shadow-2xs shrink-0">
              <span className="text-[10px] font-bold text-gray-500 uppercase px-1.5 hidden sm:inline">
                Live Ikon:
              </span>
              <a
                href={socials.facebook || '#'}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-gray-200 hover:border-blue-600 hover:bg-blue-600 hover:text-white flex items-center justify-center text-gray-700 transition-all shadow-xs hover:scale-105"
                title={`Facebook: ${socials.facebook || 'Belum diisi'}`}
              >
                <FacebookRoundIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
              </a>

              <a
                href={socials.youtube || '#'}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-gray-200 hover:border-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center text-gray-700 transition-all shadow-xs hover:scale-105"
                title={`YouTube: ${socials.youtube || 'Belum diisi'}`}
              >
                <YoutubeRoundIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
              </a>

              <a
                href={socials.instagram || '#'}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-gray-200 hover:border-pink-600 hover:bg-pink-600 hover:text-white flex items-center justify-center text-gray-700 transition-all shadow-xs hover:scale-105"
                title={`Instagram: ${socials.instagram || 'Belum diisi'}`}
              >
                <InstagramRoundIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* 1. Facebook */}
            <div className="p-3.5 rounded-xl border border-gray-200 bg-white space-y-2 hover:border-blue-300 transition-all">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
                    <FacebookRoundIcon className="w-3 h-3 fill-current" />
                  </span>
                  <span>Facebook</span>
                </label>
                {socials.facebook && (
                  <a
                    href={socials.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-0.5"
                  >
                    <span>Uji Buka</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
              <input
                type="url"
                value={socials.facebook || ''}
                onChange={(e) => updateSocialField('facebook', e.target.value)}
                placeholder="https://facebook.com/walubi"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg font-medium focus:bg-white focus:outline-hidden focus:border-blue-500"
              />
              <p className="text-[10px] text-gray-400 truncate">
                Default: <code className="font-mono">https://facebook.com/walubi</code>
              </p>
            </div>

            {/* 2. YouTube */}
            <div className="p-3.5 rounded-xl border border-gray-200 bg-white space-y-2 hover:border-red-300 transition-all">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center">
                    <YoutubeRoundIcon className="w-3 h-3 fill-current" />
                  </span>
                  <span>YouTube</span>
                </label>
                {socials.youtube && (
                  <a
                    href={socials.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-bold text-red-600 hover:underline flex items-center gap-0.5"
                  >
                    <span>Uji Buka</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
              <input
                type="url"
                value={socials.youtube || ''}
                onChange={(e) => updateSocialField('youtube', e.target.value)}
                placeholder="https://youtube.com/@dppwalubi"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg font-medium focus:bg-white focus:outline-hidden focus:border-red-500"
              />
              <p className="text-[10px] text-gray-400 truncate">
                Default: <code className="font-mono">https://youtube.com/@dppwalubi</code>
              </p>
            </div>

            {/* 3. Instagram */}
            <div className="p-3.5 rounded-xl border border-gray-200 bg-white space-y-2 hover:border-pink-300 transition-all">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-pink-50 border border-pink-200 text-pink-600 flex items-center justify-center">
                    <InstagramRoundIcon className="w-3 h-3 fill-current" />
                  </span>
                  <span>Instagram</span>
                </label>
                {socials.instagram && (
                  <a
                    href={socials.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-bold text-pink-600 hover:underline flex items-center gap-0.5"
                  >
                    <span>Uji Buka</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
              <input
                type="url"
                value={socials.instagram || ''}
                onChange={(e) => updateSocialField('instagram', e.target.value)}
                placeholder="https://instagram.com/dppwalubi_pusat"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg font-medium focus:bg-white focus:outline-hidden focus:border-pink-500"
              />
              <p className="text-[10px] text-gray-400 truncate">
                Default: <code className="font-mono">https://instagram.com/dppwalubi_pusat/</code>
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={handleResetSocialDefaults}
              className="text-xs font-bold text-gray-500 hover:text-red-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Gunakan Akun Standar WALUBI</span>
            </button>
            <span className="text-[11px] text-gray-400">
              Perubahan langsung tampil di footer portal & sidebar
            </span>
          </div>
        </div>

        {/* Bagian 3: Banner Sidebar Beranda (Paling Atas) */}
        <div className="p-5 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-red-600" />
                <span>Banner Sidebar Beranda (Paling Atas)</span>
              </h4>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Materi poster / flyer yang tampil di posisi paling atas sidebar beranda website (rasio 4:5)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsBannerEditorOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Kelola Materi Banner Sidebar</span>
            </button>
          </div>

          {/* Mini preview bar */}
          <div className="p-3 bg-white rounded-xl border border-gray-200 flex items-center gap-3">
            <div className="w-12 h-15 rounded-lg overflow-hidden bg-gray-100 shrink-0 border border-gray-200 shadow-2xs">
              <img
                src={sidebarBanner.image || '/images/sidebar-banner-pahlawan-2026.jpg'}
                alt="Banner Sidebar"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  sidebarBanner.enabled !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                }`}>
                  {sidebarBanner.enabled !== false ? 'Aktif' : 'Nonaktif'}
                </span>
                <p className="text-xs font-bold text-gray-900 truncate">
                  {sidebarBanner.title || 'Selamat Hari Pahlawan 10 November 2026'}
                </p>
              </div>
              <p className="text-[11px] text-gray-500 truncate mt-0.5">
                {sidebarBanner.subtitle || 'DPP WALUBI'}
              </p>
            </div>
          </div>
        </div>

        {/* Bagian 4: Keamanan Anti-Bot Cloudflare Turnstile */}
        <div className="p-5 rounded-2xl border border-orange-200 bg-orange-50/40 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-orange-600" />
                <span>Keamanan Anti-Bot Cloudflare Turnstile</span>
              </h4>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Status proteksi verifikasi manusia pada menu login dan formulir pesan aspirasi umat
              </p>
            </div>
            {onOpenCloudflareSettings && (
              <button
                type="button"
                onClick={onOpenCloudflareSettings}
                className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Buka Pengaturan Lengkap Cloudflare</span>
              </button>
            )}
          </div>

          <div className="p-3 bg-white rounded-xl border border-gray-200 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2.5">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                cloudflareSettings?.enabled !== false ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-gray-100 text-gray-600'
              }`}>
                {cloudflareSettings?.enabled !== false ? 'Aktif (Terlindungi)' : 'Nonaktif'}
              </span>
              <span className="text-xs font-bold text-gray-800">
                Mode: {cloudflareSettings?.mode === 'invisible' ? 'Smart Managed (Otomatis)' : 'Interaktif (Wajib Centang)'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-gray-500 font-medium">
              <span>Cakupan: {cloudflareSettings?.protectLogin !== false ? 'Login Admin' : ''}{cloudflareSettings?.protectAspirasi !== false ? ' & Form Aspirasi' : ''}</span>
            </div>
          </div>
        </div>

        {/* Bagian 4b: Pintasan Pemulihan Kata Sandi Super Admin via Email */}
        {onOpenEmailRecoverySettings && (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-indigo-50/80 to-blue-50/50 border border-indigo-200/80 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white shadow-xs border border-indigo-200 flex items-center justify-center text-indigo-700">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-gray-900">
                    Pemulihan Kata Sandi Super Admin via Email (OTP 6-Digit)
                  </h4>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Konfigurasi SMTP resmi / Gmail App Password dan Webhook Google Apps Script untuk fitur lupa sandi Super Admin
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenEmailRecoverySettings}
                className="px-3.5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Atur Email Pemulihan & SMTP</span>
              </button>
            </div>
          </div>
        )}

        {/* Tombol Simpan Form Utama */}
        <div className="pt-2 flex items-center justify-between border-t border-gray-200">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95"
          >
            Simpan Seluruh Pengaturan & Link Medsos
          </button>
        </div>
      </form>

      {/* Reset to Default Data Option */}
      <div className="p-5 rounded-2xl bg-red-50 border border-red-200 space-y-3 mt-6">
        <div className="flex items-center gap-2 text-red-700 font-bold text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>Reset Data ke Versi Asli Kloning</span>
        </div>
        <p className="text-xs text-red-900 leading-relaxed font-normal">
          Jika Anda ingin membatalkan semua perubahan kustom dan mengembalikan seluruh data berita, agenda, video, dan DPD persis seperti saat pertama kali dikloning dari website https://walubi.or.id/, klik tombol di bawah.
        </p>
        <div>
          <button
            type="button"
            onClick={() => {
              if (confirm('PERINGATAN: Seluruh perubahan kustom Anda akan dihapus dan dikembalikan ke data kloning asli dari walubi.or.id. Lanjutkan?')) {
                resetToDefaults();
                showToast('Data berhasil dikembalikan ke default kloning!');
              }
            }}
            className="px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Kembalikan ke Data Kloning Asli</span>
          </button>
        </div>
      </div>

      {/* Modal Editor Banner Sidebar */}
      <SidebarBannerEditorModal
        isOpen={isBannerEditorOpen}
        onClose={() => setIsBannerEditorOpen(false)}
      />
    </div>
  );
}
