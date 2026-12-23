import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  Download,
  Key,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

/**
 * Panel khusus Super Administrator untuk mereset seluruh akun yang dikelola secara massal,
 * memperbarui hash scrypt, menaikkan tokenVersion (revokasi seluruh sesi aktif),
 * serta mengekspor manifes kredensial satu-kali dalam format CSV.
 */
export default function MassAccountResetPanel({ showToast }) {
  const { resetAllAccounts, staffUsers, dpdAccounts, majelisAccounts } = useAdmin();

  const [scope, setScope] = useState('all'); // 'all' | 'staff' | 'dpd' | 'majelis'
  const [passwordMode, setPasswordMode] = useState('random'); // 'random' | 'custom'
  const [customPassword, setCustomPassword] = useState('');
  const [includeSuperAdmin, setIncludeSuperAdmin] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [confirmationText, setConfirmationText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resultManifest, setResultManifest] = useState(null);
  const [copiedRow, setCopiedRow] = useState('');

  const totalStaff = staffUsers?.length || 0;
  const totalDpd = dpdAccounts?.length || 21;
  const totalMajelis = majelisAccounts?.length || 14;

  const estimatedTargetCount = (() => {
    if (scope === 'staff') return includeSuperAdmin ? totalStaff : Math.max(0, totalStaff - 1);
    if (scope === 'dpd') return totalDpd;
    if (scope === 'majelis') return totalMajelis;
    const base = totalStaff + totalDpd + totalMajelis;
    return includeSuperAdmin ? base : Math.max(0, base - 1);
  })();

  const handleExecuteResetAll = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (confirmationText.trim() !== 'RESET AKUN WALUBI') {
      setErrorMsg('Konfirmasi keamanan harus diketik persis: RESET AKUN WALUBI');
      return;
    }
    if (!currentPassword) {
      setErrorMsg('Kata sandi Super Administrator saat ini wajib dimasukkan untuk otorisasi.');
      return;
    }
    if (passwordMode === 'custom' && customPassword.trim().length < 8) {
      setErrorMsg('Kata sandi sementara seragam minimal 8 karakter.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await resetAllAccounts({
        scope,
        passwordMode,
        customPassword: customPassword.trim(),
        includeSuperAdmin,
        currentPassword,
        confirmationText: confirmationText.trim()
      });
      setResultManifest(res);
      setCurrentPassword('');
      setConfirmationText('');
      setCustomPassword('');
      if (showToast) {
        showToast(`Reset massal berhasil dijalankan pada ${res.totalReset} akun!`);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menjalankan reset massal akun.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!resultManifest?.accounts?.length) return;
    const headers = ['Kategori', 'Nama', 'Username', 'Peran', 'Kata_Sandi_Baru'];
    const rows = resultManifest.accounts.map((row) => [
      `"${String(row.category || '').replace(/"/g, '""')}"`,
      `"${String(row.name || '').replace(/"/g, '""')}"`,
      `"${String(row.username || '').replace(/"/g, '""')}"`,
      `"${String(row.role || '').replace(/"/g, '""')}"`,
      `"${String(row.newPassword || '').replace(/"/g, '""')}"`
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Reset_Kredensial_WALUBI_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyAll = () => {
    if (!resultManifest?.accounts?.length) return;
    const text = resultManifest.accounts
      .map((a) => `[${a.category}] ${a.name} | @${a.username} | Password: ${a.newPassword}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopiedRow('ALL');
    setTimeout(() => setCopiedRow(''), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-rose-200 shadow-xs overflow-hidden">
        <div className="px-6 py-5 bg-gradient-to-r from-rose-950 via-red-900 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/30 border border-rose-300/30 text-[10px] font-black uppercase tracking-wider text-rose-100">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-300" />
              <span>Otoritas Eksklusif Super Administrator</span>
            </div>
            <h3 className="text-lg sm:text-xl font-black">Reset Massal Seluruh Akun Portal</h3>
            <p className="text-xs text-rose-100/90 max-w-2xl leading-relaxed">
              Mereset kata sandi dengan hash <code className="font-mono font-bold">scrypt</code> baru serta menaikkan <code className="font-mono font-bold">tokenVersion</code> untuk mencabut seluruh sesi JWT aktif secara seketika.
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-center shrink-0">
            <span className="text-[10px] text-rose-200 uppercase font-bold block">Target Terdampak</span>
            <span className="text-xl font-black text-amber-300">{estimatedTargetCount} Akun</span>
          </div>
        </div>

        <form onSubmit={handleExecuteResetAll} className="p-6 space-y-5 text-xs">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Peringatan Keamanan Sebelum Eksekusi:</p>
              <p className="text-[11px] leading-relaxed">
                Seluruh akun pada cakupan yang dipilih tidak akan bisa login memakai kata sandi lama dan seluruh sesi perangkat yang sedang aktif akan otomatis keluar. Kredensial baru ditampilkan <strong>satu kali</strong> setelah reset selesai — pastikan segera mengunduh file CSV sebelum meninggalkan halaman ini.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-800 uppercase tracking-wider text-[11px]">
                Cakupan Reset Akun
              </label>
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 focus:bg-white focus:outline-hidden focus:border-rose-500"
              >
                <option value="all">Semua Akun (Staf Pusat/KCBI/Kontributor + {totalDpd} DPD + {totalMajelis} Majelis)</option>
                <option value="staff">Hanya Akun Staf Pusat, KCBI & Kontributor ({totalStaff} Akun)</option>
                <option value="dpd">Hanya Akun Pengurus DPD Provinsi ({totalDpd} Akun)</option>
                <option value="majelis">Hanya Akun 14 Majelis Anggota ({totalMajelis} Akun)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-gray-800 uppercase tracking-wider text-[11px]">
                Mode Kata Sandi Baru
              </label>
              <select
                value={passwordMode}
                onChange={(e) => setPasswordMode(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 focus:bg-white focus:outline-hidden focus:border-rose-500"
              >
                <option value="random">Acak Kuat Unik per Akun (Direkomendasikan untuk Produksi)</option>
                <option value="custom">Kata Sandi Sementara Seragam (Minimal 8 Karakter)</option>
              </select>
            </div>
          </div>

          {passwordMode === 'custom' && (
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-800 text-[11px]">
                Kata Sandi Sementara Seragam (Min. 8 Karakter) *
              </label>
              <input
                type="text"
                required
                minLength={8}
                value={customPassword}
                onChange={(e) => setCustomPassword(e.target.value)}
                placeholder="Masukkan kata sandi sementara yang kuat..."
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold text-gray-900 focus:bg-white focus:outline-hidden focus:border-rose-500"
              />
            </div>
          )}

          {(scope === 'all' || scope === 'staff') && (
            <label className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-gray-50 border border-gray-200 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSuperAdmin}
                onChange={(e) => setIncludeSuperAdmin(e.target.checked)}
                className="rounded text-rose-600 focus:ring-rose-500"
              />
              <span className="text-xs font-bold text-gray-800">
                Ikut reset kata sandi akun root <code className="px-1.5 py-0.5 bg-white border border-gray-200 rounded font-mono">admin</code> (Super Administrator) — sesi Anda saat ini tetap diperbarui otomatis agar dapat mengunduh manifes.
              </span>
            </label>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-800 text-[11px]">
                Kata Sandi Super Admin Saat Ini *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Verifikasi password Super Admin Anda..."
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-rose-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-gray-800 text-[11px]">
                Ketik Konfirmasi: <code className="text-rose-700 font-mono">RESET AKUN WALUBI</code> *
              </label>
              <input
                type="text"
                required
                value={confirmationText}
                onChange={(e) => setConfirmationText(e.target.value)}
                placeholder="RESET AKUN WALUBI"
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold text-rose-900 focus:bg-white focus:outline-hidden focus:border-rose-500"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-gray-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Seluruh aksi tercatat di audit log server.</span>
            </span>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
              <span>{isSubmitting ? 'Memproses Reset Massal...' : `Jalankan Reset (${estimatedTargetCount} Akun)`}</span>
            </button>
          </div>
        </form>
      </div>

      {/* One-time Reset Result Manifest */}
      {resultManifest && Array.isArray(resultManifest.accounts) && (
        <div className="bg-white rounded-3xl border border-emerald-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 bg-emerald-50 border-b border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <h4 className="font-black text-sm text-emerald-950">
                  Manifes Kredensial Baru ({resultManifest.totalReset} Akun)
                </h4>
                <p className="text-[11px] text-emerald-800">
                  Tampil satu kali — segera unduh CSV atau salin sebelum berpindah halaman.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyAll}
                className="px-3 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                {copiedRow === 'ALL' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedRow === 'ALL' ? 'Semua Disalin' : 'Salin Semua'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-black uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-4">Kategori</th>
                  <th className="py-2.5 px-4">Nama Lembaga / Staf</th>
                  <th className="py-2.5 px-4">Username</th>
                  <th className="py-2.5 px-4">Kata Sandi Baru</th>
                  <th className="py-2.5 px-4 text-right">Salin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {resultManifest.accounts.map((acc) => (
                  <tr key={`${acc.category}-${acc.username}`} className="hover:bg-gray-50/70">
                    <td className="py-2.5 px-4 font-bold text-gray-600">{acc.category}</td>
                    <td className="py-2.5 px-4 font-bold text-gray-900">{acc.name}</td>
                    <td className="py-2.5 px-4 font-mono text-gray-800">{acc.username}</td>
                    <td className="py-2.5 px-4">
                      <code className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 font-mono font-black text-emerald-900">
                        {acc.newPassword}
                      </code>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(`${acc.username} / ${acc.newPassword}`);
                          setCopiedRow(acc.username);
                          setTimeout(() => setCopiedRow(''), 2000);
                        }}
                        className="p-1.5 rounded-lg bg-gray-100 hover:bg-emerald-100 text-gray-600 hover:text-emerald-800 cursor-pointer"
                        title="Salin username & sandi"
                      >
                        {copiedRow === acc.username ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Key className="w-3.5 h-3.5" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
