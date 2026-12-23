import React, { useState } from 'react';
import {
  X,
  Lock,
  User,
  Key,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Building2,
  Sparkles,
  Users
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { DPD_ACCOUNTS, DPD_DEFAULT_PASSWORD } from '../../data/dpdAccounts';
import { MAJELIS_ACCOUNTS, MAJELIS_DEFAULT_PASSWORD } from '../../data/majelisAccounts';
import CaptchaBox from '../common/CaptchaBox';

export default function AdminLoginModal({ isOpen, onClose, onLoginSuccess }) {
  const { login, majelisAccounts, dpdAccounts } = useAdmin();
  const [loginType, setLoginType] = useState('admin'); // 'admin' | 'dpd' | 'majelis' | 'kontributor'
  const [selectedDpdId, setSelectedDpdId] = useState('sumut');
  const [selectedMajelisId, setSelectedMajelisId] = useState('majubuthi');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('walubi2026');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaInput, setCaptchaInput] = useState('');
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const [captchaError, setCaptchaError] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  // Handle switching login type tabs
  const availableDpdAccounts = dpdAccounts?.length > 0 ? dpdAccounts : DPD_ACCOUNTS;
  const dpdCount = availableDpdAccounts.length;

  const handleTypeChange = (type) => {
    setLoginType(type);
    setError('');
    setCaptchaError('');
    if (type === 'admin') {
      setUsername('admin');
      setPassword('walubi2026');
    } else if (type === 'kontributor') {
      setUsername('kontributor');
      setPassword('walubi2026');
    } else if (type === 'dpd') {
      const dpd = DPD_ACCOUNTS.find(d => d.id === selectedDpdId) || DPD_ACCOUNTS[0];
      setUsername(dpd.username);
      setPassword(dpd.password);
    } else if (type === 'majelis') {
      const pool = majelisAccounts?.length > 0 ? majelisAccounts : MAJELIS_ACCOUNTS;
      const maj = pool.find(m => m.id === selectedMajelisId) || pool[0];
      setSelectedMajelisId(maj.id);
      setUsername(maj.username || (maj.code || '').toLowerCase().replace(/[^a-z0-9]/g, ''));
      setPassword(maj.password || MAJELIS_DEFAULT_PASSWORD);
    }
  };

  // Handle selecting a specific DPD
  const handleDpdSelect = (dpdId) => {
    setSelectedDpdId(dpdId);
    const pool = dpdAccounts?.length > 0 ? dpdAccounts : DPD_ACCOUNTS;
    const dpd = pool.find(d => d.id === dpdId);
    if (dpd) {
      setUsername(dpd.username);
      setPassword(dpd.password);
    }
  };

  // Handle selecting a specific Majelis
  const handleMajelisSelect = (majId) => {
    setSelectedMajelisId(majId);
    const pool = majelisAccounts?.length > 0 ? majelisAccounts : MAJELIS_ACCOUNTS;
    const maj = pool.find(m => m.id === majId || m.code === majId);
    if (maj) {
      setUsername(maj.username || (maj.code || '').toLowerCase().replace(/[^a-z0-9]/g, ''));
      setPassword(maj.password || MAJELIS_DEFAULT_PASSWORD);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCaptchaError('');

    // Captcha security validation
    if (!captchaInput.trim()) {
      setCaptchaError('Mohon isi kode verifikasi captcha.');
      return;
    }

    if (!isCaptchaValid) {
      setCaptchaError('Kode verifikasi captcha tidak cocok. Silakan ulangi.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await login(username, password);
      setIsLoading(false);
      if (res && res.success) {
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          setCaptchaInput('');
          setIsCaptchaValid(false);
          onClose();
          if (onLoginSuccess) onLoginSuccess();
        }, 600);
      } else {
        setError(res?.error || 'Login gagal. Silakan periksa kembali kredensial Anda.');
      }
    } catch (err) {
      setIsLoading(false);
      setError('Terjadi kendala saat menghubungi server login.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col my-4">
        
        {/* Header with WALUBI brand colors */}
        <div className="relative bg-gradient-to-br from-[#163a83] to-[#0f2352] text-white p-6 sm:p-7 text-center">
          <button
            onClick={onClose}
            type="button"
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Tutup modal login"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-16 h-16 rounded-2xl bg-white p-2.5 mx-auto mb-3 shadow-lg flex items-center justify-center">
            <img
              src="/logos/walubi-icon.png"
              alt="WALUBI"
              className="w-full h-full object-contain"
            />
          </div>

          <h2 className="text-xl font-black tracking-tight">
            Portal Masuk Resmi WALUBI
          </h2>
          <p className="text-xs text-blue-200 mt-1 font-medium">
            Masuk sebagai Administrator, Pengurus DPD, Pengurus Majelis, atau Kontributor
          </p>
        </div>

        {/* Quick Role Switcher Tabs */}
        <div className="grid grid-cols-4 bg-gray-100 p-1.5 border-b border-gray-200 text-xs font-bold">
          <button
            type="button"
            onClick={() => handleTypeChange('admin')}
            className={`py-2 px-1 rounded-xl transition-all cursor-pointer text-center text-[11px] sm:text-xs ${
              loginType === 'admin'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Admin
          </button>

          <button
            type="button"
            onClick={() => handleTypeChange('dpd')}
            className={`py-2 px-1 rounded-xl transition-all cursor-pointer text-center flex items-center justify-center gap-1 text-[11px] sm:text-xs ${
              loginType === 'dpd'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>{dpdCount} DPD</span>
          </button>

          <button
            type="button"
            onClick={() => handleTypeChange('majelis')}
            className={`py-2 px-1 rounded-xl transition-all cursor-pointer text-center flex items-center justify-center gap-1 text-[11px] sm:text-xs ${
              loginType === 'majelis'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>14 Majelis</span>
          </button>

          <button
            type="button"
            onClick={() => handleTypeChange('kontributor')}
            className={`py-2 px-1 rounded-xl transition-all cursor-pointer text-center text-[11px] sm:text-xs ${
              loginType === 'kontributor'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Kontributor
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-7 space-y-4">
          
          {/* DPD Quick Selector when in DPD mode */}
          {loginType === 'dpd' && (
            <div className="p-3.5 rounded-2xl bg-red-50/70 border border-red-200/80 space-y-2">
              <label className="block text-xs font-bold text-red-900 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-red-600" />
                <span>Pilih Provinsi DPD ({dpdCount} DPD se-Indonesia):</span>
              </label>
              <select
                value={selectedDpdId}
                onChange={(e) => handleDpdSelect(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-red-300 rounded-xl font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-red-600"
              >
                {(dpdAccounts?.length > 0 ? dpdAccounts : DPD_ACCOUNTS).map((dpd) => (
                  <option key={dpd.id} value={dpd.id}>
                    DPD {dpd.province} — {dpd.leader} ({dpd.location})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-red-800 font-medium">
                Kredensial otomatis terisi untuk pengurus DPD terpilih.
              </p>
            </div>
          )}

          {/* Majelis Quick Selector when in Majelis mode */}
          {loginType === 'majelis' && (
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2">
              <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-amber-600" />
                <span>Pilih Majelis Anggota WALUBI (14 Majelis):</span>
              </label>
              <select
                value={selectedMajelisId}
                onChange={(e) => handleMajelisSelect(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-amber-300 rounded-xl font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-amber-600"
              >
                {(majelisAccounts?.length > 0 ? majelisAccounts : MAJELIS_ACCOUNTS).map((maj) => (
                  <option key={maj.id} value={maj.id}>
                    {maj.code} — {maj.name} ({maj.tradition})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-amber-800 font-medium">
                Kredensial otomatis terisi untuk pengurus Majelis terpilih.
              </p>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-700 animate-in shake duration-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-800 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Login Berhasil! Mengalihkan ke Panel...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username / Email */}
            <div className="space-y-1.5">
              <label
                htmlFor="admin-username"
                className="block text-xs font-bold text-gray-700 uppercase tracking-wider"
              >
                Username / Akun
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="admin-username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin, kontributor, dpd_sumut, atau majubuthi"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all font-mono"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-gray-700 uppercase tracking-wider"
              >
                Kata Sandi (Password)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Key className="w-4 h-4" />
                </div>
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Keamanan Captcha Sederhana Anti-Bot */}
            <CaptchaBox
              userInput={captchaInput}
              onChange={(val) => {
                setCaptchaInput(val);
                if (captchaError) setCaptchaError('');
              }}
              onValidate={(isValid) => setIsCaptchaValid(isValid)}
              error={captchaError}
            />

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || success}
              className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm tracking-wide shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>
                    {loginType === 'dpd'
                      ? 'Masuk ke Panel Pengurus DPD'
                      : loginType === 'majelis'
                      ? 'Masuk ke Panel Pengurus Majelis'
                      : 'Masuk ke Panel Administrator'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Credential Reference Footer */}
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Kredensial Siap Pakai:</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] font-mono">
              <div className="p-1.5 rounded-lg bg-white border border-slate-200">
                <span className="block font-sans font-bold text-slate-900">Admin</span>
                <span className="text-slate-600">user: admin</span>
                <span className="text-slate-600 block">pass: walubi2026</span>
              </div>
              <div className="p-1.5 rounded-lg bg-white border border-slate-200">
                <span className="block font-sans font-bold text-red-700">{dpdCount} DPD</span>
                <span className="text-slate-600">user: dpd_[kode]</span>
                <span className="text-slate-600 block">pass: dpdwalubi2026</span>
              </div>
              <div className="p-1.5 rounded-lg bg-white border border-slate-200">
                <span className="block font-sans font-bold text-amber-700">14 Majelis</span>
                <span className="text-slate-600">user: [kode]</span>
                <span className="text-slate-600 block">pass: majelis2026</span>
              </div>
              <div className="p-1.5 rounded-lg bg-white border border-slate-200">
                <span className="block font-sans font-bold text-slate-900">Kontributor</span>
                <span className="text-slate-600">user: kontributor</span>
                <span className="text-slate-600 block">pass: walubi2026</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
