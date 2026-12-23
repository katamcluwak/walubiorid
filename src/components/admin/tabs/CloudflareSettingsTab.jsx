import React, { useState } from 'react';
import {
  ShieldCheck,
  Shield,
  Lock,
  Unlock,
  Key,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Info,
  Check,
  Sliders,
  Copy,
  AlertTriangle,
  ArrowRight,
  HelpCircle,
  CheckSquare,
  Globe
} from 'lucide-react';
import { useAdmin, DEFAULT_CLOUDFLARE_SETTINGS } from '../../../context/AdminContext';
import CloudflareTurnstile from '../../common/CloudflareTurnstile';

export default function CloudflareSettingsTab({ showToast }) {
  const {
    cloudflareSettings,
    updateCloudflareSettings,
    toggleCloudflareEnabled,
    resetCloudflareSettings
  } = useAdmin();

  // Local form state
  const [formData, setFormData] = useState({
    enabled: cloudflareSettings?.enabled !== false,
    mode: cloudflareSettings?.mode || 'interactive',
    protectLogin: cloudflareSettings?.protectLogin !== false,
    protectAspirasi: cloudflareSettings?.protectAspirasi !== false,
    siteKey: cloudflareSettings?.siteKey || '',
    secretKey: cloudflareSettings?.secretKey || '',
    difficulty: cloudflareSettings?.difficulty || 'normal'
  });

  const [showSecretKey, setShowSecretKey] = useState(false);
  const [testResetKey, setTestResetKey] = useState(0);
  const [testVerified, setTestVerified] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Handle Save
  const handleSave = (e) => {
    if (e) e.preventDefault();
    updateCloudflareSettings(formData);
    setIsSaved(true);
    if (showToast) showToast('Pengaturan Keamanan Cloudflare Turnstile berhasil disimpan!');
    setTimeout(() => setIsSaved(false), 2500);
  };

  // Handle Reset to Default
  const handleReset = () => {
    if (window.confirm('Kembalikan seluruh pengaturan Cloudflare ke setelan bawaan standar WALUBI?')) {
      resetCloudflareSettings();
      setFormData(DEFAULT_CLOUDFLARE_SETTINGS);
      if (showToast) showToast('Pengaturan Cloudflare dipulihkan ke default!');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Hero Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-400/20 via-transparent to-transparent pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/25 text-amber-200 border border-amber-300/30 backdrop-blur-sm flex items-center gap-1.5">
                <svg viewBox="0 0 100 60" className="w-4 h-2.5" fill="none">
                  <path d="M68.5 25.8c-1.6-9.8-10.1-17.3-20.4-17.3-8.6 0-16 5.3-19.1 12.9-1.8-.7-3.8-1.1-5.8-1.1-9 0-16.3 7.3-16.3 16.3 0 8.7 6.8 15.8 15.4 16.2h44.3c8.2-.5 14.7-7.2 14.7-15.5 0-7.4-5.3-13.6-12.8-14.7v-1.8z" fill="#F38020"/>
                  <path d="M78.8 30.5c-.7 0-1.3.1-2 .2 3.1 3.1 4.9 7.4 4.9 12.1 0 2.5-.5 4.8-1.5 7h10.9c4.9 0 8.9-4 8.9-8.9 0-4.9-4-8.9-8.9-8.9h-12.3z" fill="#FAAD3F"/>
                </svg>
                <span>Cloudflare Turnstile Security</span>
              </span>
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                formData.enabled
                  ? 'bg-emerald-500/30 text-emerald-200 border-emerald-400/30'
                  : 'bg-rose-500/30 text-rose-200 border-rose-400/30'
              }`}>
                {formData.enabled ? 'Sistem Aktif (Online)' : 'Nonaktif (Bypassed)'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-amber-300 shrink-0" />
              <span>Pengaturan Keamanan Cloudflare Turnstile</span>
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed font-normal">
              Kelola proteksi anti-bot pintar untuk mencegah serangan brute force pada form login dan formulir publik tanpa mempersulit umat dengan teka-teki gambar yang membingungkan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-amber-50 text-orange-900 font-black text-xs shadow-lg transition-all flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95"
            >
              <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
              <span>Simpan Perubahan</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2.5 rounded-xl bg-black/25 hover:bg-black/40 text-white font-bold text-xs border border-white/15 transition-all flex items-center gap-2 cursor-pointer"
              title="Reset ke pengaturan default"
            >
              <RotateCcw className="w-4 h-4 text-amber-300" />
              <span>Reset Standar</span>
            </button>
          </div>
        </div>

        {/* Quick Spec Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-white/10 text-xs">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-[10px] text-amber-200 uppercase tracking-wider font-extrabold block">Mode Verifikasi</span>
            <span className="text-sm font-black text-white mt-0.5 block capitalize">
              {formData.mode === 'interactive' ? 'Interaktif (Klik)' : 'Smart Managed (Otomatis)'}
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-[10px] text-amber-200 uppercase tracking-wider font-extrabold block">Cakupan Form</span>
            <span className="text-sm font-black text-white mt-0.5 block">
              {[formData.protectLogin && 'Login', formData.protectAspirasi && 'Aspirasi'].filter(Boolean).join(', ') || 'Tidak Ada'}
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-[10px] text-amber-200 uppercase tracking-wider font-extrabold block">Mesin Turnstile</span>
            <span className="text-sm font-black text-emerald-400 mt-0.5 block">
              {formData.siteKey ? 'Cloudflare Official API' : 'Turnstile Built-In Engine'}
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-[10px] text-amber-200 uppercase tracking-wider font-extrabold block">Privasi Pengunjung</span>
            <span className="text-sm font-black text-white mt-0.5 block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Bebas Cookie Pelacak</span>
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main Form Grid */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Card: Saklar Utama On / Off */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${formData.enabled ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
              <h3 className="text-base font-black text-gray-900">
                Saklar Status Proteksi Cloudflare Turnstile
              </h3>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed max-w-2xl">
              Aktifkan untuk melindungi seluruh menu login administrator dan pengurus dari upaya peretasan otomatis (brute force) dan spam.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className={`text-xs font-black uppercase ${formData.enabled ? 'text-emerald-700' : 'text-gray-400'}`}>
              {formData.enabled ? 'ONLINE (AKTIF)' : 'OFFLINE (NONAKTIF)'}
            </span>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, enabled: !formData.enabled })}
              className={`w-14 h-8 rounded-full transition-colors p-1 cursor-pointer relative shadow-inner ${
                formData.enabled ? 'bg-emerald-600' : 'bg-gray-300'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${
                  formData.enabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Card: Pilihan Mode Verifikasi */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-orange-600" />
              <span>Pilihan Mode Verifikasi Manusia</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Tentukan bagaimana widget Cloudflare berinteraksi dengan pengguna saat login
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {/* Mode 1: Interaktif (Manual Checkbox) */}
            <div
              onClick={() => setFormData({ ...formData, mode: 'interactive' })}
              className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                formData.mode === 'interactive'
                  ? 'border-orange-500 bg-orange-50/40 shadow-xs'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-orange-100 text-orange-800">
                    Rekomendasi Utama
                  </span>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    formData.mode === 'interactive' ? 'border-orange-600 bg-orange-600 text-white' : 'border-gray-300'
                  }`}>
                    {formData.mode === 'interactive' && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </div>
                <h4 className="font-black text-sm text-gray-900">
                  Mode Interaktif (Wajib Centang Manual)
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed font-normal">
                  Pengguna wajib mencentang kotak <em>"Verifikasi bahwa Anda adalah manusia"</em>. Memberikan rasa kepastian keamanan tinggi dan familiar bagi seluruh pengguna internet modern.
                </p>
              </div>
            </div>

            {/* Mode 2: Smart Managed (Invisible Auto) */}
            <div
              onClick={() => setFormData({ ...formData, mode: 'invisible' })}
              className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                formData.mode === 'invisible'
                  ? 'border-orange-500 bg-orange-50/40 shadow-xs'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-100 text-purple-800">
                    Otomatis / Cepat
                  </span>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    formData.mode === 'invisible' ? 'border-orange-600 bg-orange-600 text-white' : 'border-gray-300'
                  }`}>
                    {formData.mode === 'invisible' && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </div>
                <h4 className="font-black text-sm text-gray-900">
                  Mode Pintar (Smart Managed / Invisible)
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed font-normal">
                  Verifikasi dijalankan otomatis di latar belakang secara hening tanpa mengharuskan pengguna klik, kecuali jika browser terindikasi bot atau IP mencurigakan.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Card: Cakupan Proteksi Form */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-600" />
              <span>Cakupan Proteksi Formulir (Target Forms)</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Pilih formulir portal yang wajib dilindungi oleh Cloudflare Turnstile
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50 hover:bg-white flex items-start gap-3 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={formData.protectLogin}
                onChange={(e) => setFormData({ ...formData, protectLogin: e.target.checked })}
                className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500 mt-0.5 cursor-pointer"
              />
              <div>
                <span className="font-black text-xs text-gray-900 block">
                  Menu Login Admin & Staf Pengurus
                </span>
                <span className="text-[11px] text-gray-500 font-normal leading-relaxed mt-0.5 block">
                  Melindungi modal login Administrator, DPD, Majelis, dan Kontributor Berita dari serangan brute-force kamus kata sandi.
                </span>
              </div>
            </label>

            <label className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50 hover:bg-white flex items-start gap-3 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={formData.protectAspirasi}
                onChange={(e) => setFormData({ ...formData, protectAspirasi: e.target.checked })}
                className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500 mt-0.5 cursor-pointer"
              />
              <div>
                <span className="font-black text-xs text-gray-900 block">
                  Layanan Aspirasi & Pertanyaan Umat
                </span>
                <span className="text-[11px] text-gray-500 font-normal leading-relaxed mt-0.5 block">
                  Mencegah spammer mengirim ribuan pesan palsu atau iklan judi online secara otomatis ke pesan masuk pengurus WALUBI.
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Card: Kunci API Cloudflare Resmi (Opsional) */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                <Key className="w-4 h-4 text-purple-600" />
                <span>Kunci API Cloudflare Turnstile Resmi (Opsional)</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Masukkan Sitekey dan Secret Key dari akun Cloudflare organisasi DPP WALUBI
              </p>
            </div>
            <a
              href="https://dash.cloudflare.com/?to=/:account/turnstile"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-orange-600 hover:text-orange-700 font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <span>Buka Cloudflare Dashboard</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Mode Standar (Siap Pakai):</strong> Jika kolom Sitekey dan Secret Key di bawah dikosongkan, sistem portal secara otomatis menggunakan <em>Built-In Engine</em> yang sudah berjalan sempurna tanpa perlu daftar akun Cloudflare.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Turnstile Sitekey (Public Key)
              </label>
              <input
                type="text"
                value={formData.siteKey}
                onChange={(e) => setFormData({ ...formData, siteKey: e.target.value })}
                placeholder="cth: 0x4AAAAAAAcdeFgHiJkLmNoP"
                className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-mono"
              />
              <span className="text-[10px] text-gray-400 block">Kunci publik yang disematkan ke antarmuka klien</span>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Turnstile Secret Key (Private Key)
              </label>
              <div className="relative">
                <input
                  type={showSecretKey ? 'text' : 'password'}
                  value={formData.secretKey}
                  onChange={(e) => setFormData({ ...formData, secretKey: e.target.value })}
                  placeholder="cth: 0x4AAAAAAAqWeRtYuIoP..."
                  className="w-full pl-3.5 pr-10 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowSecretKey(!showSecretKey)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showSecretKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <span className="text-[10px] text-gray-400 block">Kunci rahasia untuk otentikasi di level server backend</span>
            </div>
          </div>
        </div>

        {/* Card: Live Interactive Preview Widget */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Uji Coba Langsung Widget Cloudflare (Live Preview)</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Klik kotak verifikasi di bawah untuk mencoba simulasi verifikasi sebelum diterapkan
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setTestResetKey(k => k + 1);
                setTestVerified(false);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Uji Coba</span>
            </button>
          </div>

          <div className="max-w-md p-4 rounded-2xl bg-gray-50 border border-gray-200">
            <CloudflareTurnstile
              key={testResetKey}
              resetKey={testResetKey}
              mode={formData.mode}
              onVerify={(isValid) => setTestVerified(isValid)}
            />

            <div className="mt-3 pt-3 border-t border-gray-200/80 flex items-center justify-between text-xs">
              <span className="text-gray-500 font-medium">Status Hasil Uji Coba:</span>
              <span className={`font-black flex items-center gap-1 ${testVerified ? 'text-emerald-600' : 'text-gray-400'}`}>
                {testVerified ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Lolos Verifikasi Manusia</span>
                  </>
                ) : (
                  <span>Menunggu Verifikasi...</span>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Save Action Bar */}
        <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-gray-500 font-medium">
            Pengaturan keamanan langsung diterapkan ke seluruh form website secara seketika.
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
            >
              Batal / Reset
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black text-xs shadow-md transition-all cursor-pointer flex items-center gap-2 hover:scale-105 active:scale-95"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isSaved ? 'Tersimpan!' : 'Simpan Konfigurasi Cloudflare'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
