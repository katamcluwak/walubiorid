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
  MapPin,
  ExternalLink,
  Lock,
  Share2,
  FileSpreadsheet,
  Check,
  X,
  Trash2,
  Building2,
  ArrowRight
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { DPD_DEFAULT_PASSWORD } from '../../data/dpdAccounts';

function InstagramIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  );
}

export default function DpdAccountManager() {
  const {
    currentUser,
    dpdAccounts,
    updateDpdAccount,
    resetDpdAccountPassword,
    addDpdAccount,
    deleteDpdAccount,
    login
  } = useAdmin();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');

  // Visible Passwords Set (for eye toggle)
  const [visiblePasswords, setVisiblePasswords] = useState({});

  // Feedback State
  const [copiedInfo, setCopiedInfo] = useState('');

  // Modal State for Editing DPD Account
  const [editingAccount, setEditingAccount] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Modal State for Adding New DPD Account
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newProvince, setNewProvince] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newLeader, setNewLeader] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('dpdwalubi2026');
  const [newInstagram, setNewInstagram] = useState('');
  const [newAddress, setNewAddress] = useState('');

  // Form State for Editing
  const [editForm, setEditForm] = useState({
    username: '',
    password: '',
    leader: '',
    location: '',
    address: '',
    instagram: '',
    status: 'Aktif'
  });

  // Filtered Accounts
  const filteredAccounts = useMemo(() => {
    const list = Array.isArray(dpdAccounts) ? dpdAccounts : [];
    return list.filter((acc) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        acc.province.toLowerCase().includes(q) ||
        acc.leader.toLowerCase().includes(q) ||
        acc.location.toLowerCase().includes(q) ||
        acc.username.toLowerCase().includes(q) ||
        acc.instagram.toLowerCase().includes(q);

      const matchStatus =
        statusFilter === 'Semua' ||
        (statusFilter === 'Aktif'
          ? !acc.status || !acc.status.toLowerCase().includes('nonaktif')
          : acc.status && acc.status.toLowerCase().includes('nonaktif'));

      return matchSearch && matchStatus;
    });
  }, [dpdAccounts, searchQuery, statusFilter]);

  // Toggle Password Visibility
  const togglePasswordVisibility = (id) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Copy helper
  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopiedInfo(label);
    setTimeout(() => setCopiedInfo(''), 2500);
  };

  // Copy Full Credential Card (for sending via WhatsApp/Email to DPD officials)
  const handleCopyFullCredential = (acc) => {
    const text = `*KREDENSIAL LOGIN PANEL DPD WALUBI*
Provinsi: DPD WALUBI ${acc.province}
Pimpinan: ${acc.leader}
Kantor: ${acc.location}

Tautan Login: https://walubi.or.id/#/admin
Username: ${acc.username}
Password: ${acc.password}

_Harap simpan kredensial ini dengan aman dan tidak disebarluaskan._`;

    navigator.clipboard.writeText(text);
    setCopiedInfo(`Format pesan untuk DPD ${acc.province}`);
    setTimeout(() => setCopiedInfo(''), 2500);
  };

  // Open Edit Modal
  const openEditModal = (acc) => {
    setEditingAccount(acc);
    setEditForm({
      username: acc.username,
      password: acc.password,
      leader: acc.leader,
      location: acc.location,
      address: acc.address || '',
      instagram: acc.instagram || '',
      status: acc.status && acc.status.toLowerCase().includes('nonaktif') ? 'Nonaktif' : 'Aktif'
    });
    setIsEditModalOpen(true);
  };

  // Save Edit Changes
  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingAccount) return;

    updateDpdAccount(editingAccount.id, {
      username: editForm.username.trim(),
      password: editForm.password.trim(),
      leader: editForm.leader.trim(),
      location: editForm.location.trim(),
      address: editForm.address.trim(),
      instagram: editForm.instagram.trim().startsWith('@') ? editForm.instagram.trim() : `@${editForm.instagram.trim()}`,
      status: editForm.status === 'Aktif' ? 'Aktif' : 'Nonaktif'
    });

    setIsEditModalOpen(false);
    setEditingAccount(null);
  };

  // Quick Reset Password to default
  const handleQuickResetPassword = (acc) => {
    if (window.confirm(`Reset kata sandi DPD ${acc.province} ke password standar "${DPD_DEFAULT_PASSWORD}"?`)) {
      resetDpdAccountPassword(acc.id, DPD_DEFAULT_PASSWORD);
      setCopiedInfo(`Password DPD ${acc.province} direset ke ${DPD_DEFAULT_PASSWORD}`);
      setTimeout(() => setCopiedInfo(''), 2500);
    }
  };

  // Save New DPD Account
  const handleSaveNewAccount = (e) => {
    e.preventDefault();
    if (!newProvince.trim() || !newUsername.trim()) {
      alert('Nama Provinsi dan Username wajib diisi!');
      return;
    }

    addDpdAccount({
      province: newProvince.trim(),
      location: newLocation.trim() || 'Ibukota Provinsi',
      leader: newLeader.trim() || 'Ketua DPD',
      username: newUsername.trim().toLowerCase(),
      password: newPassword.trim(),
      instagram: newInstagram.trim().startsWith('@') ? newInstagram.trim() : `@${newInstagram.trim()}`,
      address: newAddress.trim(),
      status: 'Aktif'
    });

    setIsAddModalOpen(false);
    setNewProvince('');
    setNewLocation('');
    setNewLeader('');
    setNewUsername('');
    setNewAddress('');
  };

  // Export CSV of Credentials
  const handleExportCsv = () => {
    const headers = ['No', 'Provinsi', 'Username', 'Password', 'Ketua_DPD', 'Lokasi', 'Instagram', 'Alamat', 'Status'];
    const rows = (dpdAccounts || []).map((acc, idx) => [
      idx + 1,
      `"${acc.province}"`,
      `"${acc.username}"`,
      `"${acc.password}"`,
      `"${acc.leader}"`,
      `"${acc.location}"`,
      `"${acc.instagram}"`,
      `"${acc.address || ''}"`,
      `"${acc.status || 'Aktif'}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Kredensial_Akun_20_DPD_WALUBI_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-[#163a83] to-[#0f2352] text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white shadow-xs">
              Akses Khusus: Admin & Super Admin
            </span>
            <span className="text-xs text-blue-200 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Otoritas Pusat DPP WALUBI</span>
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
            <Key className="w-6 h-6 text-amber-300" />
            <span>Manajemen Akun Login {dpdAccounts?.length || 21} DPD se-Indonesia</span>
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 max-w-2xl leading-relaxed">
            Hanya Administrator atau Super Admin yang dapat melihat, mengedit kata sandi, mengatur hak akses, dan mereset kredensial akun Pengurus DPD daerah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
            title="Download seluruh akun sebagai file Excel / CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Ekspor Kredensial (.CSV)</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Tambah Akun DPD</span>
          </button>
        </div>
      </div>

      {/* Copy Notification Toast */}
      {copiedInfo && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 shadow-sm animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{copiedInfo} berhasil disalin ke clipboard!</span>
        </div>
      )}

      {/* 2. Quick Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Total Akun DPD</span>
          <div className="text-2xl sm:text-3xl font-black text-gray-900">
            {dpdAccounts?.length || 21}
          </div>
          <p className="text-[11px] text-gray-500">Provinsi se-Indonesia</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Status Aktif</span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600">
            {dpdAccounts?.filter(a => !a.status || !a.status.toLowerCase().includes('nonaktif')).length || 21}
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold">Siap digunakan login</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Password Universal</span>
          <div className="text-sm sm:text-base font-black font-mono text-amber-700 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200 truncate">
            {DPD_DEFAULT_PASSWORD}
          </div>
          <p className="text-[10px] text-gray-500">Password cadangan semua DPD</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Otoritas Pengelola</span>
          <div className="text-sm sm:text-base font-black text-red-600 flex items-center gap-1.5 pt-1">
            <ShieldCheck className="w-4 h-4 text-red-600" />
            <span>Admin / Super Admin</span>
          </div>
          <p className="text-[10px] text-gray-500">Diproteksi dari user DPD</p>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari provinsi, ketua, username, kota..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 focus:ring-1 focus:ring-red-600"
          />
        </div>

        {/* Filter Status */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Status:</span>
          <div className="inline-flex rounded-xl bg-gray-100 p-1 text-xs font-bold">
            {['Semua', 'Aktif', 'Nonaktif'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-gray-900 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Accounts Table */}
      <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50/80 border-b border-gray-200 text-gray-600 font-extrabold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 w-12 text-center">No</th>
                <th className="py-3.5 px-4">Provinsi & Pimpinan DPD</th>
                <th className="py-3.5 px-4">Username Login</th>
                <th className="py-3.5 px-4">Kata Sandi (Password)</th>
                <th className="py-3.5 px-4">Instagram</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Aksi Kelola</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-normal">
              {filteredAccounts.map((acc, index) => {
                const isPasswordVisible = !!visiblePasswords[acc.id];
                const isInactive = acc.status && acc.status.toLowerCase().includes('nonaktif');

                return (
                  <tr key={acc.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* No */}
                    <td className="py-3 px-4 font-mono font-bold text-gray-400 text-center">
                      #{String(index + 1).padStart(2, '0')}
                    </td>

                    {/* Province & Leader */}
                    <td className="py-3 px-4">
                      <div>
                        <span className="font-black text-sm text-gray-900 block">
                          DPD {acc.province}
                        </span>
                        <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mt-0.5">
                          <User className="w-3 h-3 text-gray-400 shrink-0" />
                          <span>Ketua: <strong className="text-gray-700">{acc.leader}</strong></span>
                          <span>•</span>
                          <span className="text-gray-400">{acc.location}</span>
                        </div>
                      </div>
                    </td>

                    {/* Username */}
                    <td className="py-3 px-4">
                      <div className="inline-flex items-center gap-1.5 bg-gray-100 px-2.5 py-1 rounded-lg font-mono font-bold text-gray-800">
                        <span>{acc.username}</span>
                        <button
                          onClick={() => handleCopy(acc.username, `Username ${acc.province}`)}
                          className="text-gray-400 hover:text-gray-700 cursor-pointer"
                          title="Salin Username"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </td>

                    {/* Password with Eye toggle */}
                    <td className="py-3 px-4">
                      <div className="inline-flex items-center gap-1.5 bg-amber-50/80 border border-amber-200/60 px-2.5 py-1 rounded-lg font-mono font-bold text-amber-900">
                        <span>{isPasswordVisible ? acc.password : '••••••••••••'}</span>
                        <button
                          onClick={() => togglePasswordVisibility(acc.id)}
                          className="text-amber-700 hover:text-amber-950 cursor-pointer"
                          title={isPasswordVisible ? "Sembunyikan Password" : "Lihat Password"}
                        >
                          {isPasswordVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                        <button
                          onClick={() => handleCopy(acc.password, `Password ${acc.province}`)}
                          className="text-amber-700 hover:text-amber-950 cursor-pointer"
                          title="Salin Password"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </td>

                    {/* Instagram */}
                    <td className="py-3 px-4">
                      <a
                        href={`https://instagram.com/${(acc.instagram || '').replace('@', '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-pink-600 hover:text-pink-700 font-bold"
                      >
                        <InstagramIcon className="w-3 h-3" />
                        <span>{acc.instagram}</span>
                      </a>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        isInactive
                          ? 'bg-red-100 text-red-700 border border-red-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}>
                        {isInactive ? 'Nonaktif' : 'Aktif'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        
                        {/* Copy Full Credentials */}
                        <button
                          onClick={() => handleCopyFullCredential(acc)}
                          className="p-1.5 rounded-lg bg-gray-100 hover:bg-emerald-50 text-gray-600 hover:text-emerald-700 transition-colors cursor-pointer"
                          title="Salin Pesan Kredensial Lengkap untuk DPD"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Quick Reset Password */}
                        <button
                          onClick={() => handleQuickResetPassword(acc)}
                          className="p-1.5 rounded-lg bg-gray-100 hover:bg-amber-50 text-gray-600 hover:text-amber-700 transition-colors cursor-pointer"
                          title={`Reset Password ke default (${DPD_DEFAULT_PASSWORD})`}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>

                        {/* Edit Account */}
                        <button
                          onClick={() => openEditModal(acc)}
                          className="p-1.5 rounded-lg bg-gray-100 hover:bg-blue-50 text-gray-600 hover:text-blue-700 transition-colors cursor-pointer"
                          title="Edit Data Akun & Sandi"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {/* Test Login As DPD */}
                        <button
                          onClick={async () => {
                            if (window.confirm(`Masuk ke panel sebagai Pengurus DPD ${acc.province}?`)) {
                              await login(acc.username, acc.password || `${acc.username}@2026`);
                            }
                          }}
                          className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-black text-white text-[10px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                          title="Beralih ke Sesi DPD Ini"
                        >
                          <span>Masuk</span>
                          <ArrowRight className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MODAL: EDIT AKUN DPD ================= */}
      {isEditModalOpen && editingAccount && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col">
            
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#163a83] to-[#0f2352] text-white">
              <div>
                <h3 className="font-extrabold text-base">
                  Edit Akun Login DPD {editingAccount.province}
                </h3>
                <p className="text-xs text-blue-200">
                  Ubah username, password, atau identitas kepengurusan daerah
                </p>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 rounded-full hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              
              {/* Row 1: Username & Password */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Username Login
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.username}
                    onChange={(e) => setEditForm(prev => ({ ...prev, username: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-mono font-bold bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Kata Sandi (Password)
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.password}
                    onChange={(e) => setEditForm(prev => ({ ...prev, password: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-mono font-bold bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                  />
                </div>
              </div>

              {/* Row 2: Leader Name & City */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Nama Ketua DPD
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.leader}
                    onChange={(e) => setEditForm(prev => ({ ...prev, leader: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Kota / Wilayah Sekretariat
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.location}
                    onChange={(e) => setEditForm(prev => ({ ...prev, location: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                  />
                </div>
              </div>

              {/* Row 3: Instagram & Status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Instagram Resmi DPD
                  </label>
                  <input
                    type="text"
                    value={editForm.instagram}
                    onChange={(e) => setEditForm(prev => ({ ...prev, instagram: e.target.value }))}
                    placeholder="@walubi.daerah"
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Status Akun Login
                  </label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-bold"
                  >
                    <option value="Aktif">Aktif (Dapat Login)</option>
                    <option value="Nonaktif">Nonaktif (Blokir Akses Login)</option>
                  </select>
                </div>
              </div>

              {/* Row 4: Address */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Alamat Kantor Sekretariat
                </label>
                <textarea
                  rows={2}
                  value={editForm.address}
                  onChange={(e) => setEditForm(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                />
              </div>

              {/* Actions */}
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* ================= MODAL: TAMBAH DPD BARU ================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col">
            
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-red-600 text-white">
              <div>
                <h3 className="font-extrabold text-base">
                  Tambah Akun Pengurus DPD Baru
                </h3>
                <p className="text-xs text-red-100">
                  Daftarkan provinsi baru ke dalam sistem direktori dan login DPD
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-full hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewAccount} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Nama Provinsi <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Papua Barat"
                    value={newProvince}
                    onChange={(e) => {
                      setNewProvince(e.target.value);
                      if (!newUsername) {
                        const clean = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '');
                        setNewUsername(`dpd_${clean}`);
                      }
                    }}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Kota / Wilayah
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Manokwari"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Username Login <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="dpd_papuabarat"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono font-bold bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Password Akun <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono font-bold bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Nama Pimpinan / Ketua
                  </label>
                  <input
                    type="text"
                    placeholder="Nama Ketua DPD"
                    value={newLeader}
                    onChange={(e) => setNewLeader(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Instagram DPD
                  </label>
                  <input
                    type="text"
                    placeholder="@walubi.papuabarat"
                    value={newInstagram}
                    onChange={(e) => setNewInstagram(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Alamat Kantor Sekretariat
                </label>
                <textarea
                  rows={2}
                  placeholder="Jl. Pahlawan No. 1..."
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Daftarkan Akun DPD</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
