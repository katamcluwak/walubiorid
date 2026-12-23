import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Shield,
  UserCheck,
  Users,
  Key,
  Lock,
  Unlock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Plus,
  Search,
  Sliders,
  Edit3,
  Trash2,
  Copy,
  Check,
  Eye,
  EyeOff,
  AlertCircle,
  FileText,
  Building2,
  MapPin,
  Sparkles,
  Info,
  Layers,
  ChevronDown,
  HelpCircle,
  CheckSquare,
  Square,
  MessageCircle,
  Phone,
  ShieldAlert,
  Mail
} from 'lucide-react';
import { useAdmin, normalizeSiteModules, DEFAULT_SITE_MODULES } from '../../../context/AdminContext';
import CuratorWhatsAppModal from '../CuratorWhatsAppModal';
import CredentialRevealModal from '../CredentialRevealModal';
import MassAccountResetPanel from '../MassAccountResetPanel';
import EmailRecoverySettingsPanel from '../EmailRecoverySettingsPanel';

export default function RoleManagerTab({ showToast, initialSubTab = null }) {
  const {
    DEFAULT_ROLE_DEFINITIONS,
    DEFAULT_ROLE_PERMISSIONS,
    rolePermissions,
    updateRolePermission,
    setAllPermissionsForRole,
    resetRolePermissions,
    staffUsers,
    addStaffUser,
    updateStaffUser,
    deleteStaffUser,
    toggleStaffUserStatus,
    resetStaffUserPassword,
    resetStaffUsers,
    siteModules,
    currentUser
  } = useAdmin();

  // Sub-tabs: 'matrix' | 'users' | 'guide' | 'reset-all' | 'email-recovery'
  const [activeSubTab, setActiveSubTab] = useState(initialSubTab || 'matrix');

  React.useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  // Search & Filters for Matrix
  const [matrixSearch, setMatrixSearch] = useState('');
  const [matrixCategory, setMatrixCategory] = useState('Semua');

  // Search & Filters for Users
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('Semua');
  const [userStatusFilter, setUserStatusFilter] = useState('Semua');

  // Modal States
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
  const [selectedUserForPassword, setSelectedUserForPassword] = useState(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [showPasswordText, setShowPasswordText] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [revealedCredential, setRevealedCredential] = useState(null);
  const [isAccountActionBusy, setIsAccountActionBusy] = useState(false);

  // WhatsApp Curator Preview Modal State
  const [isCuratorWaModalOpen, setIsCuratorWaModalOpen] = useState(false);
  const [curatorWaModalTab, setCuratorWaModalTab] = useState('settings');

  // New User Form State
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    username: '',
    email: '',
    role: 'Kontributor Berita',
    scope: 'Pusat (Nasional)',
    password: ''
  });

  // Normalized modules list (all 19 modules)
  const allModulesList = useMemo(() => {
    const map = normalizeSiteModules(siteModules || DEFAULT_SITE_MODULES);
    return Object.values(map);
  }, [siteModules]);

  // Unique categories for matrix filtering
  const moduleCategories = useMemo(() => {
    const cats = new Set(allModulesList.map(m => m.category || 'Umum'));
    return ['Semua', ...Array.from(cats)];
  }, [allModulesList]);

  // Filtered modules for matrix
  const filteredModules = useMemo(() => {
    return allModulesList.filter(mod => {
      const matchSearch =
        mod.name.toLowerCase().includes(matrixSearch.toLowerCase()) ||
        mod.id.toLowerCase().includes(matrixSearch.toLowerCase()) ||
        (mod.description && mod.description.toLowerCase().includes(matrixSearch.toLowerCase()));

      const matchCat = matrixCategory === 'Semua' || mod.category === matrixCategory;
      return matchSearch && matchCat;
    });
  }, [allModulesList, matrixSearch, matrixCategory]);

  // Filtered staff users
  const filteredStaffUsers = useMemo(() => {
    return (staffUsers || []).filter(u => {
      const matchSearch =
        u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
        (u.email && u.email.toLowerCase().includes(userSearch.toLowerCase())) ||
        (u.scope && u.scope.toLowerCase().includes(userSearch.toLowerCase()));

      const matchRole = userRoleFilter === 'Semua' || u.role === userRoleFilter;
      const matchStatus = userStatusFilter === 'Semua' || u.status === userStatusFilter;
      return matchSearch && matchRole && matchStatus;
    });
  }, [staffUsers, userSearch, userRoleFilter, userStatusFilter]);

  // Copy helper
  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
    if (showToast) showToast('Teks berhasil disalin ke clipboard!');
  };

  // Generate strong password
  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let res = 'Wlb-';
    for (let i = 0; i < 8; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPasswordInput(res);
  };

  // Submit Add User
  const handleAddUserSubmit = async (e) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.username.trim()) {
      alert('Nama lengkap dan Username wajib diisi!');
      return;
    }

    setIsAccountActionBusy(true);
    try {
      const result = await addStaffUser({
        name: newUserForm.name.trim(),
        username: newUserForm.username.trim(),
        email: newUserForm.email.trim(),
        role: newUserForm.role,
        scope: newUserForm.scope,
        password: newUserForm.password.trim()
      });

      if (showToast) showToast(`Akun pengguna "${newUserForm.name}" berhasil didaftarkan di server!`);
      setIsAddUserModalOpen(false);
      setNewUserForm({
        name: '',
        username: '',
        email: '',
        role: 'Kontributor Berita',
        scope: 'Pusat (Nasional)',
        password: ''
      });
      if (result?.temporaryPassword) {
        setRevealedCredential({
          label: result.user?.name || newUserForm.name.trim(),
          username: result.user?.username || newUserForm.username.trim(),
          role: result.user?.role || newUserForm.role,
          password: result.temporaryPassword
        });
      }
    } catch (err) {
      alert(err.message || 'Gagal menambahkan akun.');
    } finally {
      setIsAccountActionBusy(false);
    }
  };

  // Submit Password Reset
  const handlePasswordResetSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUserForPassword) return;
    const rawPwd = newPasswordInput.trim();
    if (rawPwd && rawPwd.length < 6) {
      alert('Kata sandi baru minimal 6 karakter (atau kosongkan untuk generate acak otomatis).');
      return;
    }

    setIsAccountActionBusy(true);
    try {
      const res = await resetStaffUserPassword(selectedUserForPassword.id, rawPwd || undefined);
      if (showToast) showToast(`Kata sandi "${selectedUserForPassword.name}" diperbarui & sesi lama dicabut!`);
      const targetUser = selectedUserForPassword;
      setIsResetPasswordModalOpen(false);
      setSelectedUserForPassword(null);
      setNewPasswordInput('');
      if (res?.temporaryPassword) {
        setRevealedCredential({
          label: targetUser.name,
          username: targetUser.username,
          role: targetUser.role,
          password: res.temporaryPassword
        });
      }
    } catch (err) {
      alert(err.message || 'Gagal memperbarui kata sandi akun.');
    } finally {
      setIsAccountActionBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-500/20 via-transparent to-transparent pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-500/30 text-purple-200 border border-purple-400/30 backdrop-blur-sm">
                Sistem Keamanan & Otorisasi RBAC
              </span>
              <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-white/10 text-white/90 border border-white/10">
                19 Modul Sistem Terkelola
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-purple-400 shrink-0" />
              <span>Role Manager & Kontrol Hak Akses</span>
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed font-normal">
              Atur matriks kewenangan per modul untuk setiap peran resmi organisasi WALUBI, kelola akun staf & administrator, serta tentukan hak akses publikasi warta secara aman dan terintegrasi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsAddUserModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold text-xs shadow-lg shadow-purple-900/30 transition-all flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Akun Staf</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Apakah Anda yakin ingin memulihkan seluruh izin modul ke standar bawaan resmi WALUBI?')) {
                  resetRolePermissions();
                  if (showToast) showToast('Matriks izin seluruh peran berhasil dipulihkan ke standar resmi!');
                }
              }}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/15 transition-all flex items-center gap-2 cursor-pointer"
              title="Pulihkan izin ke pengaturan standar resmi"
            >
              <RotateCcw className="w-4 h-4 text-purple-300" />
              <span>Reset Standar</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-white/10 text-xs">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-[10px] text-purple-300 uppercase tracking-wider font-extrabold block">Total Peran Resmi</span>
            <span className="text-lg font-black text-white mt-0.5 block">{DEFAULT_ROLE_DEFINITIONS.length} Role</span>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-[10px] text-purple-300 uppercase tracking-wider font-extrabold block">Akun Staf Terdaftar</span>
            <span className="text-lg font-black text-white mt-0.5 block">{staffUsers?.length || 0} Akun</span>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-[10px] text-purple-300 uppercase tracking-wider font-extrabold block">Modul Website Aktif</span>
            <span className="text-lg font-black text-emerald-400 mt-0.5 block">
              {allModulesList.filter(m => m.enabled).length} / {allModulesList.length} Modul
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-[10px] text-purple-300 uppercase tracking-wider font-extrabold block">Tingkat Keamanan</span>
            <span className="text-lg font-black text-purple-300 mt-0.5 block flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-emerald-400" />
              <span>Tinggi (RBAC Level 3)</span>
            </span>
          </div>
        </div>
      </div>

      {/* 2. Sub-tab Navigation */}
      <div className="flex border-b border-gray-200 gap-2 sm:gap-4 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveSubTab('matrix')}
          className={`py-3 px-4 font-black text-xs sm:text-sm border-b-2 transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
            activeSubTab === 'matrix'
              ? 'border-purple-600 text-purple-700 bg-purple-50/50 rounded-t-xl'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Matriks Izin Modul (RBAC)</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 ml-1">
            {allModulesList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('users')}
          className={`py-3 px-4 font-black text-xs sm:text-sm border-b-2 transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
            activeSubTab === 'users'
              ? 'border-purple-600 text-purple-700 bg-purple-50/50 rounded-t-xl'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Manajemen Akun Staf & Penugasan Role</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700 ml-1">
            {staffUsers?.length || 0}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('guide')}
          className={`py-3 px-4 font-black text-xs sm:text-sm border-b-2 transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
            activeSubTab === 'guide'
              ? 'border-purple-600 text-purple-700 bg-purple-50/50 rounded-t-xl'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Panduan Hak Akses & Wewenang Resmi</span>
        </button>

        {currentUser?.role === 'Super Administrator' && (
          <>
            <button
              type="button"
              onClick={() => setActiveSubTab('reset-all')}
              className={`py-3 px-4 font-black text-xs sm:text-sm border-b-2 transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                activeSubTab === 'reset-all'
                  ? 'border-rose-600 text-rose-700 bg-rose-50/60 rounded-t-xl'
                  : 'border-transparent text-rose-600 hover:text-rose-800'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Reset Massal Semua Akun</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('email-recovery')}
              className={`py-3 px-4 font-black text-xs sm:text-sm border-b-2 transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                activeSubTab === 'email-recovery'
                  ? 'border-indigo-600 text-indigo-700 bg-indigo-50/60 rounded-t-xl'
                  : 'border-transparent text-indigo-600 hover:text-indigo-800'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>Pemulihan Email & SMTP</span>
            </button>
          </>
        )}
      </div>

      {/* 3. TAB 1: Matriks Izin Modul (RBAC Matrix) */}
      {activeSubTab === 'matrix' && (
        <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-xs space-y-4">
          {/* Filter Bar */}
          <div className="p-4 sm:p-5 border-b border-gray-100 bg-gray-50/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={matrixSearch}
                onChange={(e) => setMatrixSearch(e.target.value)}
                placeholder="Cari modul (cth: berita, vihara, tipitaka, dpd)..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 transition-all font-medium"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto">
              {moduleCategories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setMatrixCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    matrixCategory === cat
                      ? 'bg-purple-700 text-white shadow-2xs'
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Notice */}
          <div className="mx-5 p-3 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5">
            <Info className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Catatan Hak Akses:</strong> Peran <em>Super Administrator</em> memiliki wewenang permanen (terkunci ON) atas seluruh modul demi menjamin kontinuitas sistem. Untuk peran lain, klik tombol toggle per kolom untuk mengizinkan atau mencabut akses secara instan.
            </span>
          </div>

          {/* Interactive Matrix Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/90 text-gray-700">
                  <th className="py-3.5 px-4 font-black uppercase text-[10px] tracking-wider w-80 min-w-[280px]">
                    Modul Website ({filteredModules.length})
                  </th>
                  {DEFAULT_ROLE_DEFINITIONS.map(role => (
                    <th key={role.id} className="py-3.5 px-3 font-black text-center min-w-[130px]">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${role.badgeColor}`}>
                          {role.name}
                        </span>
                        {role.isRoot ? (
                          <span className="text-[9px] text-gray-400 font-bold flex items-center gap-1">
                            <Lock className="w-2.5 h-2.5 text-purple-600" /> Root Akses Penuh
                          </span>
                        ) : (
                          <div className="flex items-center gap-1 mt-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                setAllPermissionsForRole(role.name, true);
                                if (showToast) showToast(`Semua modul diizinkan untuk peran "${role.name}"`);
                              }}
                              className="text-[9px] text-purple-700 hover:underline font-bold cursor-pointer"
                              title="Beri semua izin modul"
                            >
                              Semua
                            </button>
                            <span className="text-gray-300">•</span>
                            <button
                              type="button"
                              onClick={() => {
                                setAllPermissionsForRole(role.name, false);
                                if (showToast) showToast(`Semua izin modul dicabut untuk peran "${role.name}"`);
                              }}
                              className="text-[9px] text-rose-700 hover:underline font-bold cursor-pointer"
                              title="Cabut semua izin modul"
                            >
                              Kosongkan
                            </button>
                          </div>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredModules.map((mod, idx) => {
                  return (
                    <tr
                      key={mod.id}
                      className={`hover:bg-purple-50/30 transition-colors ${
                        idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center font-bold text-[10px] font-mono shrink-0 uppercase">
                            {mod.id.substring(0, 3)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-gray-900 text-xs">{mod.name}</span>
                              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-gray-100 text-gray-600">
                                {mod.category}
                              </span>
                            </div>
                            <p className="text-[11px] text-gray-500 font-normal line-clamp-1 mt-0.5">
                              {mod.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      {DEFAULT_ROLE_DEFINITIONS.map(role => {
                        const isSuper = role.isRoot;
                        const perms = rolePermissions[role.name] || {};
                        const isAllowed = isSuper ? true : perms[mod.id] === true;

                        return (
                          <td key={role.id} className="py-3 px-3 text-center align-middle">
                            {isSuper ? (
                              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 font-black text-[10px] border border-purple-200">
                                <Lock className="w-3 h-3 text-purple-600" />
                                <span>LOCKED</span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  updateRolePermission(role.name, mod.id, !isAllowed);
                                  if (showToast) {
                                    showToast(
                                      `Izin modul "${mod.name}" untuk "${role.name}" ${
                                        !isAllowed ? 'DIBERIKAN' : 'DICABUT'
                                      }!`
                                    );
                                  }
                                }}
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer shadow-2xs ${
                                  isAllowed
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                                    : 'bg-gray-100 text-gray-400 border border-gray-200 hover:bg-gray-200 hover:text-gray-700'
                                }`}
                                title={`Klik untuk ${isAllowed ? 'mencabut' : 'mengizinkan'} modul`}
                              >
                                {isAllowed ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>IZIN</span>
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="w-3.5 h-3.5 text-gray-400" />
                                    <span>TUTUP</span>
                                  </>
                                )}
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredModules.length === 0 && (
            <div className="py-12 text-center text-gray-400 space-y-2">
              <Layers className="w-10 h-10 mx-auto text-gray-300" />
              <p className="text-sm font-bold">Tidak ada modul yang cocok dengan kriteria pencarian matriks.</p>
            </div>
          )}

          <div className="p-4 border-t border-gray-100 bg-gray-50/60 flex items-center justify-between text-xs text-gray-500">
            <span>Matriks Otorisasi DPP WALUBI • Total {filteredModules.length} dari 19 modul ditampilkan</span>
            <button
              type="button"
              onClick={() => {
                const jsonStr = JSON.stringify(rolePermissions, null, 2);
                handleCopy(jsonStr, 'export-rbac');
              }}
              className="text-purple-700 font-bold hover:underline cursor-pointer flex items-center gap-1"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Salin Konfigurasi JSON RBAC</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. TAB 2: Manajemen Akun Staf & Penugasan Role */}
      {activeSubTab === 'users' && (
        <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-xs space-y-4">
          {/* Header & User Filters */}
          <div className="p-4 sm:p-5 border-b border-gray-100 bg-gray-50/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Cari staf (nama, username, email, wilayah)..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 transition-all font-medium"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Filter Role */}
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              >
                <option value="Semua">Semua Peran ({staffUsers?.length || 0})</option>
                {DEFAULT_ROLE_DEFINITIONS.map(r => (
                  <option key={r.id} value={r.name}>{r.name}</option>
                ))}
              </select>

              {/* Filter Status */}
              <select
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              >
                <option value="Semua">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>

              <button
                type="button"
                onClick={() => setIsAddUserModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Pengguna</span>
              </button>
            </div>
          </div>

          {/* User List Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/90 text-gray-700">
                  <th className="py-3.5 px-4 font-black uppercase text-[10px] tracking-wider">Pengguna / Nama Staf</th>
                  <th className="py-3.5 px-4 font-black uppercase text-[10px] tracking-wider">Peran Saat Ini (Role Assignment)</th>
                  <th className="py-3.5 px-4 font-black uppercase text-[10px] tracking-wider">Wilayah / Afiliasi</th>
                  <th className="py-3.5 px-4 font-black uppercase text-[10px] tracking-wider text-center">Status</th>
                  <th className="py-3.5 px-4 font-black uppercase text-[10px] tracking-wider text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredStaffUsers.map((user, idx) => {
                  const roleDef = DEFAULT_ROLE_DEFINITIONS.find(r => r.name === user.role) || {
                    badgeColor: 'bg-gray-100 text-gray-700'
                  };
                  const isRootAdmin = user.username === 'admin' || user.role === 'Super Administrator';

                  return (
                    <tr
                      key={user.id}
                      className={`hover:bg-purple-50/30 transition-colors ${
                        idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-700 to-indigo-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-2xs">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-gray-900 text-xs">{user.name}</span>
                              {isRootAdmin && (
                                <span className="px-1.5 py-0.2 rounded bg-purple-100 text-purple-900 font-extrabold text-[9px]">
                                  ROOT
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-gray-500 font-mono mt-0.5">
                              <span>@{user.username}</span>
                              {user.email && (
                                <>
                                  <span>•</span>
                                  <span className="text-gray-400 font-sans">{user.email}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role Dropdown Assignment */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <select
                            value={user.role}
                            disabled={isRootAdmin}
                            onChange={async (e) => {
                              const newRole = e.target.value;
                              try {
                                await updateStaffUser(user.id, { role: newRole });
                                if (showToast) showToast(`Peran untuk "${user.name}" berhasil diubah menjadi "${newRole}"!`);
                              } catch (err) {
                                alert(err.message || 'Gagal memperbarui peran akun.');
                              }
                            }}
                            className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                              isRootAdmin
                                ? 'bg-purple-50 text-purple-900 border-purple-200 cursor-not-allowed opacity-90'
                                : 'bg-white border-gray-200 text-gray-800 hover:border-purple-300 focus:ring-2 focus:ring-purple-500/20'
                            }`}
                          >
                            {DEFAULT_ROLE_DEFINITIONS.map(r => (
                              <option key={r.id} value={r.name} disabled={r.isRoot && !isRootAdmin}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-gray-600 font-medium">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span>{user.scope || 'DPP WALUBI Pusat'}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          disabled={isRootAdmin}
                          onClick={async () => {
                            try {
                              await toggleStaffUserStatus(user.id);
                              if (showToast) {
                                showToast(
                                  `Status akun "${user.name}" diubah menjadi ${
                                    user.status === 'active' ? 'NONAKTIF' : 'AKTIF'
                                  }!`
                                );
                              }
                            } catch (err) {
                              alert(err.message || 'Gagal memperbarui status akun.');
                            }
                          }}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition-all cursor-pointer ${
                            user.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                          } ${isRootAdmin ? 'cursor-not-allowed opacity-90' : ''}`}
                        >
                          {user.status === 'active' ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedUserForPassword(user);
                              setNewPasswordInput('');
                              setIsResetPasswordModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors cursor-pointer"
                            title="Ganti / Reset Password Akun"
                          >
                            <Key className="w-3.5 h-3.5" />
                          </button>

                          {!isRootAdmin && (
                            <button
                              type="button"
                              onClick={async () => {
                                if (window.confirm(`Yakin ingin menghapus akun staf "${user.name}" (@${user.username})?`)) {
                                  try {
                                    await deleteStaffUser(user.id);
                                    if (showToast) showToast(`Akun "${user.name}" berhasil dihapus.`);
                                  } catch (err) {
                                    alert(err.message);
                                  }
                                }
                              }}
                              className="p-1.5 rounded-lg text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
                              title="Hapus Akun Pengguna"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredStaffUsers.length === 0 && (
            <div className="py-12 text-center text-gray-400 space-y-2">
              <Users className="w-10 h-10 mx-auto text-gray-300" />
              <p className="text-sm font-bold">Tidak ada akun staf yang sesuai kriteria filter.</p>
            </div>
          )}

          <div className="p-4 border-t border-gray-100 bg-gray-50/60 flex items-center justify-between text-xs text-gray-500">
            <span>Menampilkan {filteredStaffUsers.length} dari {staffUsers?.length || 0} akun terdaftar</span>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Pulihkan daftar staf ke akun resmi bawaan DPP WALUBI?')) {
                  resetStaffUsers();
                  if (showToast) showToast('Daftar akun staf berhasil dipulihkan!');
                }
              }}
              className="text-purple-700 font-bold hover:underline cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Daftar Akun Default</span>
            </button>
          </div>
        </div>
      )}

      {/* 5. TAB 3: Panduan Hak Akses & Wewenang Resmi */}
      {activeSubTab === 'guide' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {DEFAULT_ROLE_DEFINITIONS.map(role => (
            <div
              key={role.id}
              className="bg-white rounded-3xl border border-gray-200 p-6 shadow-xs flex flex-col justify-between space-y-5 hover:border-purple-300 hover:shadow-md transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wide border ${role.badgeColor}`}>
                    {role.name}
                  </span>
                  {role.isRoot ? (
                    <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-900 font-mono text-[9px] font-bold">
                      LEVEL 0
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-mono text-[9px] font-bold">
                      TERBATAS
                    </span>
                  )}
                </div>

                <p className="text-xs text-gray-600 leading-relaxed font-normal">
                  {role.description}
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-gray-100 text-xs">
                <div className="flex items-center justify-between text-gray-600">
                  <span>Publikasi Langsung:</span>
                  <span className={`font-bold flex items-center gap-1 ${role.canPublishDirectly ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {role.canPublishDirectly ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Ya (Live)</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                        <span>Perlu Kurasi Admin</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between text-gray-600">
                  <span>Kontrol Role & Pengguna:</span>
                  <span className={`font-bold ${role.canManageRoles ? 'text-purple-700' : 'text-gray-400'}`}>
                    {role.canManageRoles ? 'Penuh (Superadmin)' : 'Tidak Diizinkan'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-gray-600">
                  <span>Cakupan Wilayah:</span>
                  <span className="font-bold text-gray-800">
                    {role.id === 'dpd' ? 'Daerah Provinsi' : role.id === 'majelis' ? 'Majelis Terkait' : 'Nasional (Seluruh RI)'}
                  </span>
                </div>

                {/* Pemberitahuan Pratayang WhatsApp untuk Kontributor Berita (Perlu Kurasi Admin) */}
                {role.id === 'kontributor' && (
                  <div className="mt-3.5 pt-3 border-t border-emerald-100 bg-gradient-to-br from-emerald-50/90 via-emerald-50/50 to-teal-50/70 rounded-2xl p-3 space-y-2.5 border border-emerald-200/80 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-emerald-900 font-black text-[11px]">
                        <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Pemberitahuan Pratayang WA Kurator</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCuratorWaModalTab('settings');
                          setIsCuratorWaModalOpen(true);
                        }}
                        className="px-2 py-0.5 rounded-lg bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-[10px] font-bold shadow-2xs flex items-center gap-1 transition-all cursor-pointer"
                        title="Atur Nomor Kurator & Format Pesan WhatsApp"
                      >
                        <Sliders className="w-2.5 h-2.5 text-emerald-600" />
                        <span>Pengaturan</span>
                      </button>
                    </div>

                    <p className="text-[10px] text-emerald-800/90 leading-relaxed font-normal">
                      Setiap usulan warta kontributor yang memerlukan kurasi admin dapat dikirimkan pratayangnya ke WhatsApp tim kurator:
                    </p>

                    <div className="space-y-1.5 text-[10px]">
                      <div className="flex items-center justify-between px-2.5 py-1.5 bg-white/95 rounded-xl border border-emerald-100 shadow-2xs">
                        <div className="flex items-center gap-1.5 font-bold text-gray-800">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Rusidi</span>
                          <span className="text-[9px] font-medium text-gray-500 bg-gray-100 px-1.5 py-0.2 rounded">Dewan Redaksi</span>
                        </div>
                        <a
                          href="https://wa.me/62818787372"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-emerald-700 hover:text-emerald-800 font-bold hover:underline"
                        >
                          +620818787372
                        </a>
                      </div>

                      <div className="flex items-center justify-between px-2.5 py-1.5 bg-white/95 rounded-xl border border-emerald-100 shadow-2xs">
                        <div className="flex items-center gap-1.5 font-bold text-gray-800">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Yoga</span>
                          <span className="text-[9px] font-medium text-gray-500 bg-gray-100 px-1.5 py-0.2 rounded">Kurator Warta</span>
                        </div>
                        <a
                          href="https://wa.me/6285719447776"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-emerald-700 hover:text-emerald-800 font-bold hover:underline"
                        >
                          +6285719447776
                        </a>
                      </div>

                      <div className="flex items-center justify-between px-2.5 py-1.5 bg-white/95 rounded-xl border border-emerald-100 shadow-2xs">
                        <div className="flex items-center gap-1.5 font-bold text-gray-800">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Dwipo</span>
                          <span className="text-[9px] font-medium text-gray-500 bg-gray-100 px-1.5 py-0.2 rounded">Redaksi Konten</span>
                        </div>
                        <a
                          href="https://wa.me/6285331383980"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-emerald-700 hover:text-emerald-800 font-bold hover:underline"
                        >
                          +6285331383980
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setCuratorWaModalTab('send');
                        setIsCuratorWaModalOpen(true);
                      }}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-[11px] flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer hover:shadow-md"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Kirim / Uji Pratayang ke WhatsApp Kurator</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5b. TAB 4: Reset Massal Semua Akun (Super Admin Only) */}
      {activeSubTab === 'reset-all' && currentUser?.role === 'Super Administrator' && (
        <MassAccountResetPanel showToast={showToast} />
      )}

      {/* 5c. TAB 5: Pengaturan Pemulihan Email & SMTP Super Admin */}
      {activeSubTab === 'email-recovery' && currentUser?.role === 'Super Administrator' && (
        <EmailRecoverySettingsPanel showToast={showToast} />
      )}

      {/* 6. MODAL: Tambah Pengguna Baru */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-[99999] overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-8">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-gray-900">Tambah Akun Staf Baru</h3>
                  <p className="text-xs text-gray-500 font-medium">Buat akun untuk pengurus majelis, DPD, redaksi, atau kontributor.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddUserModalOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-200 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddUserSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Nama Lengkap Staf *</label>
                <input
                  type="text"
                  required
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                  placeholder="Cth: Bhikkhu Arya / Hendra Wijaya"
                  className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Username Login *</label>
                  <input
                    type="text"
                    required
                    value={newUserForm.username}
                    onChange={(e) => setNewUserForm({ ...newUserForm, username: e.target.value })}
                    placeholder="cth: hendra_media"
                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Alamat Email Resmi</label>
                  <input
                    type="email"
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    placeholder="staf@walubi.or.id"
                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Peran (Role Assignment) *</label>
                  <select
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 font-bold text-gray-800"
                  >
                    {DEFAULT_ROLE_DEFINITIONS.filter(r => !r.isRoot).map(r => (
                      <option key={r.id} value={r.name}>{r.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Wilayah / Afiliasi</label>
                  <input
                    type="text"
                    value={newUserForm.scope}
                    onChange={(e) => setNewUserForm({ ...newUserForm, scope: e.target.value })}
                    placeholder="cth: Majelis ZFZ / DPD Jateng"
                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Kata Sandi Awal (Opsional — kosongkan untuk acak otomatis kuat)
                </label>
                <input
                  type="text"
                  minLength={6}
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                  placeholder="Kosongkan untuk generate kata sandi acak otomatis..."
                  className="w-full px-3.5 py-2 text-xs font-mono bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-black bg-purple-600 hover:bg-purple-700 text-white shadow-md transition-colors cursor-pointer"
                >
                  Simpan & Daftarkan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. MODAL: Reset Password Pengguna */}
      {isResetPasswordModalOpen && selectedUserForPassword && (
        <div className="fixed inset-0 z-[99999] overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-8">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-gray-900">Reset Password Akun</h3>
                  <p className="text-xs text-gray-500 font-medium">Pengguna: <strong>{selectedUserForPassword.name}</strong></p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsResetPasswordModalOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-200 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePasswordResetSubmit} className="p-6 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-gray-700">Password Baru</label>
                  <button
                    type="button"
                    onClick={generateRandomPassword}
                    className="text-[11px] font-bold text-purple-700 hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-purple-600" />
                    <span>Buat Acak (Strong)</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPasswordText ? 'text' : 'password'}
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    placeholder="Kosongkan untuk buat acak otomatis kuat..."
                    className="w-full pl-3.5 pr-20 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 font-mono font-bold"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setShowPasswordText(!showPasswordText)}
                      className="p-1.5 text-gray-400 hover:text-gray-700 rounded-md cursor-pointer"
                      title={showPasswordText ? 'Sembunyikan' : 'Tampilkan'}
                    >
                      {showPasswordText ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(newPasswordInput, 'pwd-copy')}
                      className="p-1.5 text-gray-400 hover:text-purple-700 rounded-md cursor-pointer"
                      title="Salin Password"
                    >
                      {copiedKey === 'pwd-copy' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-gray-500 leading-relaxed bg-amber-50 p-3 rounded-xl border border-amber-200 text-amber-900">
                Password baru ini akan berlaku untuk login staf tersebut. Pastikan menyalin dan memberikan kredensial ini kepada staf yang bersangkutan secara aman.
              </p>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsResetPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-black bg-amber-600 hover:bg-amber-700 text-white shadow-md transition-colors cursor-pointer"
                >
                  Terapkan Password Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. MODAL: Pengaturan & Kirim Pemberitahuan Pratayang WhatsApp Kurator */}
      <CuratorWhatsAppModal
        isOpen={isCuratorWaModalOpen}
        onClose={() => setIsCuratorWaModalOpen(false)}
        initialTab={curatorWaModalTab}
        showToast={showToast}
      />

      {/* 8. MODAL: Tampilkan Kredensial Baru Satu-Kali (Tanpa Plaintext Storage) */}
      <CredentialRevealModal
        credential={revealedCredential}
        onClose={() => setRevealedCredential(null)}
      />
    </div>
  );
}
