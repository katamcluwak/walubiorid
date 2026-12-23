import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  User,
  Key,
  Copy,
  Eye,
  EyeOff,
  Search,
  Plus,
  Edit3,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Lock,
  Share2,
  Check,
  X,
  Trash2,
  Building2,
  ArrowRight,
  BookOpen,
  Sparkles,
  Users,
  Info,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { MAJELIS_ACCESS_RULES } from '../../data/majelisAccounts';
import CaptchaBox from '../common/CaptchaBox';
import CredentialRevealModal from './CredentialRevealModal';

function InstagramIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  );
}

export default function MajelisAccountManager() {
  const {
    majelisAccounts,
    updateMajelisAccount,
    resetMajelisAccountPassword,
    addMajelisAccount,
    impersonateAccount
  } = useAdmin();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [traditionFilter, setTraditionFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');

  // Feedback State
  const [copiedInfo, setCopiedInfo] = useState('');
  const [revealedCredential, setRevealedCredential] = useState(null);

  // Modal State for Editing Majelis Account
  const [editingAccount, setEditingAccount] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Modal State for Adding New Majelis Account
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newTradition, setNewTradition] = useState('Theravada');
  const [newLeader, setNewLeader] = useState('');
  const [newSecretary, setNewSecretary] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newInstagram, setNewInstagram] = useState('');
  const [newAddress, setNewAddress] = useState('');

  // Form State for Editing (bebas plaintext password)
  const [editForm, setEditForm] = useState({
    username: '',
    leader: '',
    secretary: '',
    email: '',
    phone: '',
    address: '',
    instagram: '',
    status: 'Aktif',
    canPublishNews: true,
    canEditProfile: true,
    canManageAspirations: true
  });

  // Modal State for Password Reset with Captcha
  const [resetModalAccount, setResetModalAccount] = useState(null);
  const [newResetPassword, setNewResetPassword] = useState('');
  const [isResetCaptchaValid, setIsResetCaptchaValid] = useState(false);
  const [resetCaptchaError, setResetCaptchaError] = useState('');

  // Filtered Accounts
  const filteredAccounts = useMemo(() => {
    const list = Array.isArray(majelisAccounts) ? majelisAccounts : [];
    return list.filter((acc) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        acc.code.toLowerCase().includes(q) ||
        acc.name.toLowerCase().includes(q) ||
        (acc.tradition && acc.tradition.toLowerCase().includes(q)) ||
        (acc.leader && acc.leader.toLowerCase().includes(q)) ||
        acc.username.toLowerCase().includes(q) ||
        (acc.email && acc.email.toLowerCase().includes(q)) ||
        (acc.instagram && acc.instagram.toLowerCase().includes(q));

      const matchTradition =
        traditionFilter === 'Semua' ||
        (acc.tradition && acc.tradition.toLowerCase().includes(traditionFilter.toLowerCase()));

      const matchStatus =
        statusFilter === 'Semua' ||
        (statusFilter === 'Aktif'
          ? !acc.status || !acc.status.toLowerCase().includes('nonaktif')
          : acc.status && acc.status.toLowerCase().includes('nonaktif'));

      return matchSearch && matchTradition && matchStatus;
    });
  }, [majelisAccounts, searchQuery, traditionFilter, statusFilter]);

  // Copy to clipboard helper
  const handleCopy = (text, type, id) => {
    navigator.clipboard.writeText(text);
    setCopiedInfo(`${type}-${id}`);
    setTimeout(() => setCopiedInfo(''), 2500);
  };

  // Copy public account access info (tanpa menyertakan kata sandi plaintext)
  const handleCopyAllCredentials = (acc) => {
    const portalUrl = typeof window !== 'undefined' ? `${window.location.origin}/admin` : '/admin';
    const fullText = `AKSES LOGIN PORTAL WALUBI
Lembaga: ${acc.name} (${acc.code})
Tradisi: ${acc.tradition}
Username: ${acc.username}
Portal URL: ${portalUrl}
Hak Akses: Publikasi Warta Majelis ${acc.code} & Edit Profil Direktori
(Kata sandi terenkripsi scrypt — gunakan tombol Reset Sandi bila lupa)`;

    navigator.clipboard.writeText(fullText);
    setCopiedInfo(`all-${acc.id}`);
    setTimeout(() => setCopiedInfo(''), 2500);
  };

  // Open Edit Modal
  const openEditModal = (acc) => {
    setEditingAccount(acc);
    setEditForm({
      username: acc.username,
      leader: acc.leader || '',
      secretary: acc.secretary || '',
      email: acc.email || '',
      phone: acc.phone || '',
      address: acc.address || '',
      instagram: acc.instagram || '',
      status: acc.status && acc.status.toLowerCase().includes('nonaktif') ? 'Nonaktif' : 'Aktif',
      canPublishNews: acc.canPublishNews !== false,
      canEditProfile: acc.canEditProfile !== false,
      canManageAspirations: acc.canManageAspirations !== false
    });
    setIsEditModalOpen(true);
  };

  // Save Edit
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingAccount) return;

    await updateMajelisAccount(editingAccount.id, editForm);
    setIsEditModalOpen(false);
    setEditingAccount(null);
  };

  // Handle Add New Majelis Account
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!newCode || !newName || !newUsername) {
      alert('Singkatan, Nama Resmi, dan Username wajib diisi.');
      return;
    }

    try {
      const result = await addMajelisAccount({
        code: newCode,
        name: newName,
        tradition: newTradition,
        leader: newLeader,
        secretary: newSecretary,
        username: newUsername,
        password: newPassword.trim(),
        email: newEmail,
        phone: newPhone,
        instagram: newInstagram,
        address: newAddress,
        status: 'Aktif'
      });

      setIsAddModalOpen(false);
      setNewCode('');
      setNewName('');
      setNewUsername('');
      setNewPassword('');
      setNewLeader('');
      setNewSecretary('');
      setNewEmail('');
      setNewPhone('');
      setNewInstagram('');
      setNewAddress('');

      if (result?.temporaryPassword) {
        setRevealedCredential({
          label: result.account?.name || newName,
          username: result.account?.username || newUsername,
          role: 'Pengurus Majelis',
          password: result.temporaryPassword
        });
      }
    } catch (err) {
      alert(err.message || 'Gagal mendaftarkan akun Majelis.');
    }
  };

  // Handle Execute Reset Password with Captcha
  const handleExecuteResetPassword = async (e) => {
    e.preventDefault();
    if (!resetModalAccount) return;

    if (!isResetCaptchaValid) {
      setResetCaptchaError('Selesaikan verifikasi keamanan Captcha.');
      return;
    }

    const rawPass = newResetPassword.trim();
    if (rawPass && rawPass.length < 6) {
      alert('Kata sandi baru minimal 6 karakter (atau kosongkan untuk acak otomatis).');
      return;
    }

    try {
      const res = await resetMajelisAccountPassword(resetModalAccount.id, rawPass || undefined);
      const target = resetModalAccount;
      setResetModalAccount(null);
      setNewResetPassword('');
      setIsResetCaptchaValid(false);
      setResetCaptchaError('');
      if (res?.temporaryPassword) {
        setRevealedCredential({
          label: `${target.name} (${target.code})`,
          username: target.username,
          role: 'Pengurus Majelis',
          password: res.temporaryPassword
        });
      }
    } catch (err) {
      alert(err.message || 'Gagal me-reset kata sandi Majelis.');
    }
  };

  // Super Admin Impersonation Session Switch (tanpa plaintext password)
  const handleSimulateLogin = async (acc) => {
    if (confirm(`Beralih sesi ke "${acc.name}" (${acc.code}) sebagai Super Administrator?`)) {
      try {
        await impersonateAccount('majelis', acc.id);
      } catch (err) {
        alert(err.message || 'Gagal beralih ke sesi Majelis.');
      }
    }
  };

  return (
    <div className="space-y-6">

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl border border-emerald-800/40">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold text-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Hak Akses Terdesentralisasi 14 Majelis Anggota DPP WALUBI</span>
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Manajemen Akun & Aturan Hak Akses 14 Majelis
            </h2>
            <p className="text-emerald-100/80 text-xs sm:text-sm mt-1 leading-relaxed">
              Aturan otentikasi dan isolasi data kelembagaan. Setiap majelis anggota WALUBI memiliki kredensial mandiri untuk mempublikasikan warta kegiatan majelis, mengelola direktori vihara, dan melayani aspirasi umat binaannya.
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs">
            <span className="px-3 py-1.5 rounded-xl bg-white/10 font-bold backdrop-blur-md border border-white/10">
              Total: <strong className="text-emerald-300">{majelisAccounts?.length || 14} Akun Majelis</strong>
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-white/10 font-bold backdrop-blur-md border border-white/10">
              Status: <strong className="text-emerald-300">100% Aktif & Terdaftar</strong>
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-200 font-bold border border-emerald-400/30 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Keamanan: Enkripsi Hash scrypt Terlindungi</span>
            </span>
          </div>
        </div>
      </div>

      {/* ================= ATURAN HAK AKSES RESMI (RULE POLICY BANNER) ================= */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm text-gray-900">
                Matriks Aturan & Kewenangan Akun Majelis (Rule Policy Matrix)
              </h3>
              <p className="text-[11px] text-gray-500">
                Kebijakan keamanan sistem yang membatasi dan melindungi hak publikasi masing-masing majelis anggota
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {MAJELIS_ACCESS_RULES.map((rule) => (
            <div
              key={rule.id}
              className="p-4 rounded-2xl bg-gray-50/70 border border-gray-200/80 space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase inline-block ${rule.badgeColor}`}>
                  {rule.badge}
                </span>
                <h4 className="font-bold text-xs text-gray-900 leading-snug">
                  {rule.title}
                </h4>
                <p className="text-[11px] text-gray-600 leading-relaxed font-normal">
                  {rule.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ================= SEARCH & CONTROLS ================= */}
      <div className="bg-white rounded-3xl border border-gray-200 p-5 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari majelis berdasarkan singkatan, nama, pimpinan, username, tradisi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-emerald-600 font-medium"
            />
          </div>

          {/* Filters & Add Account Button */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={traditionFilter}
              onChange={(e) => setTraditionFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-700 focus:bg-white"
            >
              <option value="Semua">Semua Tradisi</option>
              <option value="Theravada">Theravada</option>
              <option value="Mahayana">Mahayana</option>
              <option value="Tantrayana">Tantrayana</option>
              <option value="Kasogatan">Kasogatan</option>
              <option value="Tridharma">Tridharma</option>
              <option value="Maitreya">Maitreya</option>
              <option value="Nichiren Shoshu">Nichiren Shoshu</option>
              <option value="Lintas Tradisi">Lintas Tradisi</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-700 focus:bg-white"
            >
              <option value="Semua">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Akun Majelis</span>
            </button>
          </div>
        </div>

        {/* Feedback message */}
        {copiedInfo && (
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Kredensial berhasil disalin ke clipboard!</span>
          </div>
        )}
      </div>

      {/* ================= ACCOUNTS GRID ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAccounts.map((acc) => {
          return (
            <div
              key={acc.id}
              className="bg-white rounded-3xl border border-gray-200 hover:border-emerald-300 p-5 space-y-4 shadow-2xs transition-all flex flex-col justify-between"
            >
              {/* Header card: Logo, Code, Tradition, Status */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gray-50 p-1.5 border border-gray-200 shrink-0 flex items-center justify-center">
                      <img
                        src={acc.logo}
                        alt={acc.code}
                        className="w-full h-full object-contain"
                        onError={(e) => { e.target.src = '/logos/walubi-icon.png'; }}
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">
                          {acc.tradition}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          {acc.status || 'Aktif'}
                        </span>
                      </div>
                      <h4 className="font-black text-sm text-gray-900 mt-1">
                        {acc.code}
                      </h4>
                      <p className="text-xs text-gray-500 font-medium line-clamp-1">
                        {acc.name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleCopyAllCredentials(acc)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                      title="Salin Seluruh Kredensial Akun"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEditModal(acc)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                      title="Edit Akun & Aturan Izin"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Account Details Box */}
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 space-y-2 text-xs">
                  
                  {/* Username Row */}
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-medium">Username:</span>
                    <div className="flex items-center gap-1.5">
                      <code className="font-mono font-bold text-gray-900 bg-white px-2 py-0.5 rounded border border-gray-200">
                        {acc.username}
                      </code>
                      <button
                        onClick={() => handleCopy(acc.username, 'user', acc.id)}
                        className="p-1 text-gray-400 hover:text-gray-700 rounded hover:bg-white"
                        title="Salin Username"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Security Status Row (tanpa plaintext password) */}
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-medium">Kata Sandi:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-[10px] inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        <span>Terenkripsi scrypt</span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-white border border-gray-200 text-gray-500 font-mono text-[10px]">
                        v{acc.tokenVersion || 1}
                      </span>
                    </div>
                  </div>

                  {/* Contact & Leader Info */}
                  <div className="pt-2 border-t border-gray-200 space-y-1 text-[11px] text-gray-600">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Pimpinan:</span>
                      <strong className="text-gray-800">{acc.leader || '-'}</strong>
                    </div>
                    {acc.secretary && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Sekretaris:</span>
                        <span className="text-gray-700">{acc.secretary}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Email:</span>
                      <span className="text-gray-700 font-mono text-[10px]">{acc.email || '-'}</span>
                    </div>
                    {acc.instagram && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Instagram:</span>
                        <span className="text-pink-600 font-semibold">{acc.instagram}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Rules / Permissions Pill Tags */}
                <div className="flex flex-wrap gap-1.5 text-[10px] pt-1">
                  <span className="px-2 py-0.5 rounded-md font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                    ✓ Warta Majelis: {acc.code}
                  </span>
                  <span className="px-2 py-0.5 rounded-md font-bold bg-blue-50 text-blue-800 border border-blue-200/60">
                    ✓ Profil Direktori
                  </span>
                  <span className="px-2 py-0.5 rounded-md font-bold bg-purple-50 text-purple-800 border border-purple-200/60">
                    ✓ Aspirasi Khusus
                  </span>
                  <span className="px-2 py-0.5 rounded-md font-bold bg-gray-100 text-gray-500 border border-gray-200">
                    ✕ Admin Global
                  </span>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setResetModalAccount(acc);
                    setNewResetPassword('');
                    setIsResetCaptchaValid(false);
                    setResetCaptchaError('');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3 text-amber-700" />
                  <span>Reset Sandi</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSimulateLogin(acc)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                  title="Uji coba tampilan portal dengan hak akses majelis ini"
                >
                  <span>Masuk sbg Akun Ini</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* ================= MODAL: EDIT AKUN MAJELIS ================= */}
      {isEditModalOpen && editingAccount && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-black text-sm text-gray-900">Edit Akun & Aturan Majelis</h4>
                  <p className="text-[11px] text-gray-500">{editingAccount.name} ({editingAccount.code})</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs text-gray-700">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 text-[11px]">Username Login</label>
                  <input
                    type="text"
                    required
                    value={editForm.username}
                    onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 text-[11px]">Status Akun Login</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-xs text-gray-800"
                  >
                    <option value="Aktif">Aktif (Dapat Login)</option>
                    <option value="Nonaktif">Nonaktif (Blokir Login)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 text-[11px]">Nama Pimpinan</label>
                  <input
                    type="text"
                    value={editForm.leader}
                    onChange={(e) => setEditForm({ ...editForm, leader: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 text-[11px]">Nama Sekretaris</label>
                  <input
                    type="text"
                    value={editForm.secretary}
                    onChange={(e) => setEditForm({ ...editForm, secretary: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 text-[11px]">Email Resmi</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 text-[11px]">Akun Instagram</label>
                  <input
                    type="text"
                    value={editForm.instagram}
                    onChange={(e) => setEditForm({ ...editForm, instagram: e.target.value })}
                    placeholder="@nama.majelis"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 text-[11px]">Alamat Sekretariat Majelis</label>
                <textarea
                  rows="2"
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                />
              </div>

              {/* Status & Rules */}
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                <span className="font-bold text-gray-900 block text-[11px]">Aturan & Izin Akses Akun:</span>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-[11px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.canPublishNews}
                      onChange={(e) => setEditForm({ ...editForm, canPublishNews: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Izinkan unggah & edit warta majelis mandiri</span>
                  </label>
                  <label className="flex items-center gap-2 text-[11px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.canEditProfile}
                      onChange={(e) => setEditForm({ ...editForm, canEditProfile: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Izinkan perbarui profil direktori majelis</span>
                  </label>
                  <label className="flex items-center gap-2 text-[11px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.canManageAspirations}
                      onChange={(e) => setEditForm({ ...editForm, canManageAspirations: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Izinkan tindak lanjut aspirasi & pesan keumatan</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: RESET PASSWORD DENGAN CAPTCHA ================= */}
      {resetModalAccount && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-black text-sm text-gray-900">Reset Kata Sandi Akun Majelis</h4>
                  <p className="text-[11px] text-gray-500">{resetModalAccount.name} ({resetModalAccount.code})</p>
                </div>
              </div>
              <button
                onClick={() => setResetModalAccount(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleExecuteResetPassword} className="space-y-3.5 text-xs text-gray-700">
              <div className="space-y-1">
                <label className="font-bold text-gray-700 text-[11px]">
                  Kata Sandi Baru (Opsional — kosongkan untuk acak kuat otomatis)
                </label>
                <input
                  type="text"
                  minLength={6}
                  value={newResetPassword}
                  onChange={(e) => setNewResetPassword(e.target.value)}
                  placeholder="Kosongkan untuk acak otomatis (min. 6 karakter)..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs font-bold text-emerald-800"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500">
                  Gunakan kombinasi huruf dan angka minimal 6 karakter demi keamanan akun majelis.
                </span>
              </div>

              {/* Captcha Security */}
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                <label className="text-[11px] font-bold text-gray-800 block">
                  Verifikasi Keamanan Reset Kata Sandi:
                </label>
                <CaptchaBox
                  onValidate={(valid) => {
                    setIsResetCaptchaValid(valid);
                    if (valid) setResetCaptchaError('');
                  }}
                />
                {resetCaptchaError && (
                  <p className="text-[11px] text-red-600 font-bold">{resetCaptchaError}</p>
                )}
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setResetModalAccount(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!isResetCaptchaValid}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs shadow-xs transition-all ${
                    isResetCaptchaValid
                      ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Konfirmasi Reset Sandi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: TAMBAH AKUN MAJELIS BARU ================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-black text-sm text-gray-900">Tambah Akun Majelis Anggota Baru</h4>
                  <p className="text-[11px] text-gray-500">Daftarkan kredensial majelis anggota resmi WALUBI</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs text-gray-700">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 text-[11px]">Singkatan / Kode Majelis *</label>
                  <input
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => {
                      setNewCode(e.target.value);
                      const clean = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '');
                      setNewUsername(`majelis_${clean}`);
                    }}
                    placeholder="Contoh: MAGABUDHI"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 text-[11px]">Tradisi Buddhis</label>
                  <select
                    value={newTradition}
                    onChange={(e) => setNewTradition(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  >
                    <option value="Theravada">Theravada</option>
                    <option value="Mahayana">Mahayana</option>
                    <option value="Tantrayana / Vajrayana">Tantrayana / Vajrayana</option>
                    <option value="Kasogatan & Tantrayana">Kasogatan & Tantrayana</option>
                    <option value="Tridharma">Tridharma</option>
                    <option value="Maitreya">Maitreya</option>
                    <option value="Nichiren Shoshu">Nichiren Shoshu</option>
                    <option value="Tanah Suci (Pure Land)">Tanah Suci (Pure Land)</option>
                    <option value="Lintas Tradisi">Lintas Tradisi</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 text-[11px]">Nama Lengkap Resmi Majelis *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contoh: Majelis Agama Buddha Theravada Indonesia"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 text-[11px]">Username Login *</label>
                  <input
                    type="text"
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 text-[11px]">Kata Sandi Awal (Opsional)</label>
                  <input
                    type="text"
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Kosongkan untuk acak otomatis"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs font-bold text-emerald-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 text-[11px]">Nama Ketua Umum / Pimpinan</label>
                  <input
                    type="text"
                    value={newLeader}
                    onChange={(e) => setNewLeader(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 text-[11px]">Email Resmi</label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
                >
                  Tambah Akun Majelis
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CredentialRevealModal
        credential={revealedCredential}
        onClose={() => setRevealedCredential(null)}
      />
    </div>
  );
}
