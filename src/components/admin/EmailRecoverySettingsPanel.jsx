import React, { useEffect, useState } from 'react';
import {
  Mail,
  Server,
  ShieldCheck,
  Send,
  Key,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Code2,
  Save,
  RefreshCw
} from 'lucide-react';
import {
  fetchEmailSettingsApi,
  saveEmailSettingsApi,
  testEmailSettingsApi
} from '../../services/api';

/**
 * Panel konfigurasi pengiriman email pemulihan Super Administrator
 * Mendukung SMTP / Gmail App Password dan Webhook Google Apps Script (MailApp).
 */
export default function EmailRecoverySettingsPanel({ showToast }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [showSmtpPass, setShowSmtpPass] = useState(false);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);
  const [showAppsScriptCode, setShowAppsScriptCode] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [form, setForm] = useState({
    mode: 'auto',
    superAdminEmail: 'dppwalubi@gmail.com',
    smtpHost: 'smtp.gmail.com',
    smtpPort: 465,
    smtpSecure: true,
    smtpUser: 'dppwalubi@gmail.com',
    smtpPass: '',
    smtpFrom: 'Portal Resmi DPP WALUBI <dppwalubi@gmail.com>',
    webhookEnabled: false,
    webhookUrl: '',
    webhookSecret: ''
  });

  const [statusFlags, setStatusFlags] = useState({
    hasSmtpPass: false,
    hasWebhookSecret: false,
    smtpConfigured: false,
    webhookConfigured: false,
    isConfigured: false,
    updatedAt: null
  });
  const [appsScriptTemplate, setAppsScriptTemplate] = useState('');
  const [testEmailTarget, setTestEmailTarget] = useState('dppwalubi@gmail.com');

  const applyServerState = (cfg, template = '') => {
    if (!cfg) return;
    setForm((prev) => ({
      ...prev,
      mode: cfg.mode || 'auto',
      superAdminEmail: cfg.superAdminEmail || prev.superAdminEmail || 'dppwalubi@gmail.com',
      smtpHost: cfg.smtpHost || '',
      smtpPort: Number(cfg.smtpPort || 465),
      smtpSecure: cfg.smtpSecure !== undefined ? Boolean(cfg.smtpSecure) : true,
      smtpUser: cfg.smtpUser || '',
      smtpPass: '',
      smtpFrom: cfg.smtpFrom || '',
      webhookEnabled: Boolean(cfg.webhookEnabled),
      webhookUrl: cfg.webhookUrl || '',
      webhookSecret: ''
    }));
    setStatusFlags({
      hasSmtpPass: Boolean(cfg.hasSmtpPass),
      hasWebhookSecret: Boolean(cfg.hasWebhookSecret),
      smtpConfigured: Boolean(cfg.smtpConfigured),
      webhookConfigured: Boolean(cfg.webhookConfigured),
      isConfigured: Boolean(cfg.isConfigured),
      updatedAt: cfg.updatedAt || null
    });
    if (cfg.superAdminEmail) {
      setTestEmailTarget(cfg.superAdminEmail);
    }
    if (template) {
      setAppsScriptTemplate(template);
    }
  };

  useEffect(() => {
    let active = true;
    fetchEmailSettingsApi().then((res) => {
      if (!active) return;
      setLoading(false);
      if (res?.success && res.data) {
        applyServerState(res.data, res.appsScriptTemplate || '');
      } else {
        setFeedback({ type: 'error', text: res?.error || 'Gagal memuat konfigurasi email server.' });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const payload = {
      mode: form.mode,
      superAdminEmail: form.superAdminEmail,
      smtpHost: form.smtpHost,
      smtpPort: Number(form.smtpPort || 465),
      smtpSecure: Boolean(form.smtpSecure),
      smtpUser: form.smtpUser,
      smtpFrom: form.smtpFrom,
      webhookEnabled: Boolean(form.webhookEnabled),
      webhookUrl: form.webhookUrl,
      ...(form.smtpPass.trim() ? { smtpPass: form.smtpPass.trim() } : {}),
      ...(form.webhookSecret.trim() ? { webhookSecret: form.webhookSecret.trim() } : {})
    };

    const res = await saveEmailSettingsApi(payload);
    setSaving(false);
    if (res?.success && res.data) {
      applyServerState(res.data);
      const msg = res.message || 'Konfigurasi email pemulihan berhasil disimpan.';
      setFeedback({ type: 'success', text: msg });
      if (showToast) showToast(msg);
    } else {
      setFeedback({ type: 'error', text: res?.error || 'Gagal menyimpan konfigurasi email.' });
    }
  };

  const handleTestEmail = async () => {
    setTesting(true);
    setFeedback(null);
    const res = await testEmailSettingsApi(testEmailTarget || form.superAdminEmail);
    setTesting(false);
    if (res?.success) {
      const msg = res.message || 'Email uji coba berhasil dikirim.';
      setFeedback({ type: 'success', text: msg });
      if (showToast) showToast(msg);
    } else {
      setFeedback({ type: 'error', text: res?.error || 'Pengiriman email uji coba gagal.' });
    }
  };

  const handleCopyScript = async () => {
    if (!appsScriptTemplate) return;
    try {
      await navigator.clipboard.writeText(appsScriptTemplate);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-gray-200 p-8 flex items-center justify-center gap-3 text-sm font-bold text-gray-600">
        <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
        <span>Memuat pengaturan autentikasi email & SMTP...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className="bg-white rounded-3xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-gray-900">
                Pemulihan Kata Sandi Super Admin via Email (OTP 6-Digit)
              </h3>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                Atur jalur pengiriman OTP resmi menggunakan <strong>SMTP / Gmail App Password</strong> dan/atau{' '}
                <strong>Webhook Google Apps Script</strong>. Kredensial rahasia dienkripsi AES-256-GCM di server.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-black border ${
                statusFlags.smtpConfigured
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-gray-100 text-gray-500 border-gray-200'
              }`}
            >
              SMTP: {statusFlags.smtpConfigured ? 'Siap' : 'Belum Diatur'}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-black border ${
                statusFlags.webhookConfigured
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-gray-100 text-gray-500 border-gray-200'
              }`}
            >
              Apps Script: {statusFlags.webhookConfigured ? 'Siap' : 'Nonaktif'}
            </span>
          </div>
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-start gap-2.5 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Identitas Email Pemulihan & Mode Transport */}
        <div className="bg-white rounded-3xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-sm font-black text-gray-900">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>Email Tujuan Pemulihan & Mode Pengiriman</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Email Resmi Super Administrator
              </label>
              <input
                type="email"
                required
                value={form.superAdminEmail}
                onChange={(e) => setForm({ ...form, superAdminEmail: e.target.value })}
                placeholder="dppwalubi@gmail.com"
                className="w-full px-3.5 py-2.5 text-xs text-gray-900 placeholder:text-gray-400 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 font-mono"
              />
              <p className="text-[11px] text-gray-500">
                Hanya permintaan OTP dengan alamat email persis ini yang menerima kode reset Super Admin.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Prioritas Transport Pengiriman
              </label>
              <select
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 font-bold"
              >
                <option value="auto">Otomatis (Utama SMTP, Fallback ke Webhook Apps Script)</option>
                <option value="smtp">Hanya SMTP Resmi / Gmail App Password</option>
                <option value="webhook">Hanya Webhook Google Apps Script</option>
              </select>
              <p className="text-[11px] text-gray-500">
                Mode Otomatis menjaga pengiriman OTP tetap berjalan bila salah satu jalur terkendala.
              </p>
            </div>
          </div>
        </div>

        {/* Bagian 1: SMTP / Gmail App Password */}
        <div className="bg-white rounded-3xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-sm font-black text-gray-900">
              <Server className="w-4 h-4 text-blue-600" />
              <span>1. Jalur SMTP Resmi / Gmail App Password</span>
            </div>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  smtpHost: 'smtp.gmail.com',
                  smtpPort: 465,
                  smtpSecure: true,
                  smtpUser: prev.smtpUser || prev.superAdminEmail || 'dppwalubi@gmail.com',
                  smtpFrom: prev.smtpFrom || 'Portal Resmi DPP WALUBI <dppwalubi@gmail.com>'
                }))
              }
              className="px-3 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold border border-blue-200 cursor-pointer"
            >
              Gunakan Preset Gmail SSL (Port 465)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">Host Server SMTP</label>
              <input
                type="text"
                value={form.smtpHost}
                onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
                placeholder="smtp.gmail.com atau mail.walubi.or.id"
                className="w-full px-3.5 py-2 text-xs text-gray-900 placeholder:text-gray-400 bg-gray-50 border border-gray-200 rounded-xl font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">Port SMTP</label>
              <input
                type="number"
                min={1}
                max={65535}
                value={form.smtpPort}
                onChange={(e) => {
                  const p = Number(e.target.value || 465);
                  setForm({ ...form, smtpPort: p, smtpSecure: p === 465 });
                }}
                className="w-full px-3.5 py-2 text-xs text-gray-900 bg-gray-50 border border-gray-200 rounded-xl font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">Username / Email Akun SMTP</label>
              <input
                type="text"
                value={form.smtpUser}
                onChange={(e) => setForm({ ...form, smtpUser: e.target.value })}
                placeholder="dppwalubi@gmail.com"
                className="w-full px-3.5 py-2 text-xs text-gray-900 placeholder:text-gray-400 bg-gray-50 border border-gray-200 rounded-xl font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-gray-700">Kata Sandi / Gmail App Password</label>
                {statusFlags.hasSmtpPass && (
                  <span className="text-[10px] font-bold text-emerald-700">Tersimpan terenkripsi</span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showSmtpPass ? 'text' : 'password'}
                  value={form.smtpPass}
                  onChange={(e) => setForm({ ...form, smtpPass: e.target.value })}
                  placeholder={statusFlags.hasSmtpPass ? 'Kosongkan bila tidak ingin mengubah' : 'Masukkan 16-digit Gmail App Password'}
                  className="w-full pl-3.5 pr-10 py-2 text-xs text-gray-900 placeholder:text-gray-400 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowSmtpPass(!showSmtpPass)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-700 cursor-pointer"
                  aria-label="Tampilkan atau sembunyikan password SMTP"
                >
                  {showSmtpPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">Identitas Pengirim (From Header)</label>
              <input
                type="text"
                value={form.smtpFrom}
                onChange={(e) => setForm({ ...form, smtpFrom: e.target.value })}
                placeholder='Portal Resmi DPP WALUBI <dppwalubi@gmail.com>'
                className="w-full px-3.5 py-2 text-xs text-gray-900 placeholder:text-gray-400 bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-200 cursor-pointer mt-4 sm:mt-5">
              <input
                type="checkbox"
                checked={form.smtpSecure}
                onChange={(e) => setForm({ ...form, smtpSecure: e.target.checked })}
                className="w-4 h-4 accent-blue-600 rounded"
              />
              <span className="text-xs font-bold text-gray-800">
                Aktifkan SSL/TLS langsung (direkomendasikan untuk port 465; nonaktifkan untuk STARTTLS port 587)
              </span>
            </label>
          </div>
        </div>

        {/* Bagian 2: Webhook Google Apps Script */}
        <div className="bg-white rounded-3xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-sm font-black text-gray-900">
              <Code2 className="w-4 h-4 text-emerald-600" />
              <span>2. Jalur Webhook Google Apps Script (`MailApp.sendEmail`)</span>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.webhookEnabled}
                onChange={(e) => setForm({ ...form, webhookEnabled: e.target.checked })}
                className="w-4 h-4 accent-emerald-600 rounded"
              />
              <span>Aktifkan Webhook Apps Script</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">URL Web App Google Apps Script</label>
              <input
                type="url"
                value={form.webhookUrl}
                onChange={(e) => setForm({ ...form, webhookUrl: e.target.value })}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-3.5 py-2 text-xs text-gray-900 placeholder:text-gray-400 bg-gray-50 border border-gray-200 rounded-xl font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-gray-700">Secret Webhook (`SHARED_SECRET`)</label>
                {statusFlags.hasWebhookSecret && (
                  <span className="text-[10px] font-bold text-emerald-700">Tersimpan terenkripsi</span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showWebhookSecret ? 'text' : 'password'}
                  value={form.webhookSecret}
                  onChange={(e) => setForm({ ...form, webhookSecret: e.target.value })}
                  placeholder={statusFlags.hasWebhookSecret ? 'Kosongkan bila tidak ingin mengubah' : 'Secret autentikasi untuk doPost(e)'}
                  className="w-full pl-3.5 pr-10 py-2 text-xs text-gray-900 placeholder:text-gray-400 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowWebhookSecret(!showWebhookSecret)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-700 cursor-pointer"
                  aria-label="Tampilkan atau sembunyikan secret webhook"
                >
                  {showWebhookSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {appsScriptTemplate && (
            <div className="rounded-2xl border border-gray-200 bg-slate-50 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowAppsScriptCode(!showAppsScriptCode)}
                  className="text-xs font-bold text-slate-800 hover:text-indigo-700 cursor-pointer flex items-center gap-1.5"
                >
                  <Key className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{showAppsScriptCode ? 'Sembunyikan' : 'Lihat'} Template Google Apps Script (`Code.gs`) untuk `dppwalubi@gmail.com`</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 hover:border-indigo-300 text-xs font-bold text-gray-700 flex items-center gap-1 cursor-pointer"
                >
                  {copiedScript ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedScript ? 'Tersalin' : 'Salin Script'}</span>
                </button>
              </div>
              {showAppsScriptCode && (
                <pre className="text-[11px] bg-slate-900 text-emerald-300 p-3.5 rounded-xl overflow-x-auto font-mono leading-relaxed">
                  {appsScriptTemplate}
                </pre>
              )}
            </div>
          )}
        </div>

        {/* Tombol Simpan & Uji Coba Kirim */}
        <div className="bg-white rounded-3xl border border-gray-200 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-black flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Menyimpan Konfigurasi...' : 'Simpan Pengaturan Email Pemulihan'}</span>
          </button>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="email"
              value={testEmailTarget}
              onChange={(e) => setTestEmailTarget(e.target.value)}
              placeholder="Email tujuan uji coba..."
              className="px-3.5 py-2.5 text-xs text-gray-900 placeholder:text-gray-400 bg-gray-50 border border-gray-200 rounded-xl font-mono min-w-[230px]"
            />
            <button
              type="button"
              disabled={testing}
              onClick={handleTestEmail}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{testing ? 'Mengirim Uji Coba...' : 'Kirim Email Uji Coba'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
