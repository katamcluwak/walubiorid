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
  ArrowRight,
  Phone,
  Mail,
  Award,
  Calendar,
  Layers,
  Filter
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import CredentialRevealModal from './CredentialRevealModal';

function InstagramIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  );
}

export default function DpdAccountManager() {
  const {
    dpdAccounts,
    updateDpdAccount,
    resetDpdAccountPassword,
    addDpdAccount,
    impersonateAccount,
    // DPC State and Handlers
    dpcList,
    addDpc,
    updateDpc,
    deleteDpc
  } = useAdmin();

  // Active View Tab: 'dpd' (Akun DPD Provinsi) or 'dpc' (Kepengurusan DPC Kota/Kabupaten)
  const [activeTab, setActiveTab] = useState('dpd');

  // Search & Filter State for DPD
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');

  // Search & Filter State for DPC
  const [dpcSearch, setDpcSearch] = useState('');
  const [dpcProvinceFilter, setDpcProvinceFilter] = useState('Semua');
  const [dpcTypeFilter, setDpcTypeFilter] = useState('Semua');
  const [dpcStatusFilter, setDpcStatusFilter] = useState('Semua');

  // Feedback State & One-Time Reveal Modal
  const [copiedInfo, setCopiedInfo] = useState('');
  const [revealedCredential, setRevealedCredential] = useState(null);

  // Modal State for Editing DPD Account
  const [editingAccount, setEditingAccount] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Modal State for Adding New DPD Account
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newProvince, setNewProvince] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newLeader, setNewLeader] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newInstagram, setNewInstagram] = useState('');
  const [newAddress, setNewAddress] = useState('');

  // Form State for Editing DPD (bebas plaintext password)
  const [editForm, setEditForm] = useState({
    username: '',
    leader: '',
    location: '',
    address: '',
    instagram: '',
    status: 'Aktif'
  });

  // Modal State for DPC (Add / Edit)
  const [isDpcModalOpen, setIsDpcModalOpen] = useState(false);
  const [editingDpc, setEditingDpc] = useState(null);
  const [dpcForm, setDpcForm] = useState({
    province: 'Sumatera Utara',
    city: '',
    type: 'Kota',
    name: '',
    leader: '',
    secretary: '',
    phone: '',
    email: '',
    address: '',
    period: '2024–2029',
    skNumber: '',
    username: '',
    password: '',
    status: 'Aktif'
  });

  // Calculate DPC Count per Province
  const dpcCountByProvince = useMemo(() => {
    const counts = {};
    if (Array.isArray(dpcList)) {
      dpcList.forEach(item => {
        const prov = item.province || 'Lainnya';
        counts[prov] = (counts[prov] || 0) + 1;
      });
    }
    return counts;
  }, [dpcList]);

  // List of unique provinces from DPD Accounts
  const provinceOptions = useMemo(() => {
    const list = Array.isArray(dpdAccounts) ? dpdAccounts : [];
    return list.map(a => a.province);
  }, [dpdAccounts]);

  // Filtered DPD Accounts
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

  // Filtered DPC List
  const filteredDpcList = useMemo(() => {
    const list = Array.isArray(dpcList) ? dpcList : [];
    return list.filter((dpc) => {
      const q = dpcSearch.toLowerCase();
      const matchSearch =
        !q ||
        (dpc.name && dpc.name.toLowerCase().includes(q)) ||
        (dpc.city && dpc.city.toLowerCase().includes(q)) ||
        (dpc.province && dpc.province.toLowerCase().includes(q)) ||
        (dpc.leader && dpc.leader.toLowerCase().includes(q)) ||
        (dpc.secretary && dpc.secretary.toLowerCase().includes(q)) ||
        (dpc.skNumber && dpc.skNumber.toLowerCase().includes(q)) ||
        (dpc.address && dpc.address.toLowerCase().includes(q));

      const matchProv =
        dpcProvinceFilter === 'Semua' || dpc.province === dpcProvinceFilter;

      const matchType =
        dpcTypeFilter === 'Semua' || dpc.type === dpcTypeFilter;

      const matchStatus =
        dpcStatusFilter === 'Semua' || dpc.status === dpcStatusFilter;

      return matchSearch && matchProv && matchType && matchStatus;
    });
  }, [dpcList, dpcSearch, dpcProvinceFilter, dpcTypeFilter, dpcStatusFilter]);

  // Copy helper
  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopiedInfo(label);
    setTimeout(() => setCopiedInfo(''), 2500);
  };

  // Copy Access Metadata (tanpa plaintext password)
  const handleCopyFullCredential = (acc) => {
    const portalUrl = typeof window !== 'undefined' ? `${window.location.origin}/admin` : '/admin';
    const text = `*AKSES LOGIN PANEL DPD WALUBI*
Provinsi: DPD WALUBI ${acc.province}
Pimpinan: ${acc.leader}
Kantor: ${acc.location}

Tautan Login: ${portalUrl}
Username: ${acc.username}
Keamanan: Terenkripsi scrypt (gunakan Reset Sandi bila perlu kata sandi sementara baru)`;

    navigator.clipboard.writeText(text);
    setCopiedInfo(`Format akses untuk DPD ${acc.province}`);
    setTimeout(() => setCopiedInfo(''), 2500);
  };

  // Copy Full DPC Card
  const handleCopyDpcInfo = (dpc) => {
    const text = `*INFORMASI KEPENGURUSAN DPC WALUBI*
Nama: ${dpc.name}
Wilayah: ${dpc.city} (${dpc.type})
Naungan: DPD WALUBI Provinsi ${dpc.province}
Ketua: ${dpc.leader || '-'}
Sekretaris: ${dpc.secretary || '-'}
No. HP / WA: ${dpc.phone || '-'}
Email: ${dpc.email || '-'}
Alamat: ${dpc.address || '-'}
Masa Bakti: ${dpc.period || '2024–2029'}
No. SK: ${dpc.skNumber || '-'}
Status: ${dpc.status || 'Aktif'}`;

    navigator.clipboard.writeText(text);
    setCopiedInfo(`Data ${dpc.name}`);
    setTimeout(() => setCopiedInfo(''), 2500);
  };

  // Open Edit Modal for DPD
  const openEditModal = (acc) => {
    setEditingAccount(acc);
    setEditForm({
      username: acc.username,
      leader: acc.leader,
      location: acc.location,
      address: acc.address || '',
      instagram: acc.instagram || '',
      status: acc.status && acc.status.toLowerCase().includes('nonaktif') ? 'Nonaktif' : 'Aktif'
    });
    setIsEditModalOpen(true);
  };

  // Save Edit Changes for DPD
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingAccount) return;

    await updateDpdAccount(editingAccount.id, {
      username: editForm.username.trim(),
      leader: editForm.leader.trim(),
      location: editForm.location.trim(),
      address: editForm.address.trim(),
      instagram: editForm.instagram.trim() ? (editForm.instagram.trim().startsWith('@') ? editForm.instagram.trim() : `@${editForm.instagram.trim()}`) : '',
      status: editForm.status === 'Aktif' ? 'Aktif' : 'Nonaktif'
    });

    setIsEditModalOpen(false);
    setEditingAccount(null);
  };

  // Quick Reset Password for DPD (otomatis acak atau kustom, tampil 1x)
  const handleQuickResetPassword = async (acc) => {
    const tempPass = prompt(
      `Masukkan kata sandi baru untuk DPD ${acc.province} (min. 6 karakter), atau biarkan kosong & klik OK untuk generate acak kuat:`,
      ''
    );
    if (tempPass === null) return;
    const trimmed = tempPass.trim();
    if (trimmed && trimmed.length < 6) {
      alert('Kata sandi baru minimal 6 karakter.');
      return;
    }

    try {
      const res = await resetDpdAccountPassword(acc.id, trimmed || undefined);
      setCopiedInfo(`Password DPD ${acc.province} berhasil diperbarui`);
      setTimeout(() => setCopiedInfo(''), 2500);
      if (res?.temporaryPassword) {
        setRevealedCredential({
          label: `DPD WALUBI ${acc.province}`,
          username: acc.username,
          role: 'Pengurus DPD',
          password: res.temporaryPassword
        });
      }
    } catch (err) {
      alert(err.message || 'Gagal me-reset kata sandi DPD.');
    }
  };

  // Save New DPD Account
  const handleSaveNewAccount = async (e) => {
    e.preventDefault();
    if (!newProvince.trim() || !newUsername.trim()) {
      alert('Nama Provinsi dan Username wajib diisi!');
      return;
    }

    try {
      const res = await addDpdAccount({
        province: newProvince.trim(),
        location: newLocation.trim() || 'Ibukota Provinsi',
        leader: newLeader.trim() || 'Ketua DPD',
        username: newUsername.trim().toLowerCase(),
        password: newPassword.trim(),
        instagram: newInstagram.trim() ? (newInstagram.trim().startsWith('@') ? newInstagram.trim() : `@${newInstagram.trim()}`) : '',
        address: newAddress.trim(),
        status: 'Aktif'
      });

      setIsAddModalOpen(false);
      setNewProvince('');
      setNewLocation('');
      setNewLeader('');
      setNewUsername('');
      setNewPassword('');
      setNewInstagram('');
      setNewAddress('');

      if (res?.temporaryPassword) {
        setRevealedCredential({
          label: `DPD WALUBI ${res.account?.province || newProvince.trim()}`,
          username: res.account?.username || newUsername.trim().toLowerCase(),
          role: 'Pengurus DPD',
          password: res.temporaryPassword
        });
      }
    } catch (err) {
      alert(err.message || 'Gagal mendaftarkan akun DPD.');
    }
  };

  // Open Add DPC Modal
  const openAddDpcModal = (prefillProvince = '') => {
    setEditingDpc(null);
    const defaultProv = prefillProvince || (provinceOptions[0] || 'Sumatera Utara');
    setDpcForm({
      province: defaultProv,
      city: '',
      type: 'Kota',
      name: '',
      leader: '',
      secretary: '',
      phone: '',
      email: '',
      address: '',
      period: '2024–2029',
      skNumber: '',
      username: '',
      password: '',
      status: 'Aktif'
    });
    setIsDpcModalOpen(true);
  };

  // Open Edit DPC Modal
  const openEditDpcModal = (dpc) => {
    setEditingDpc(dpc);
    setDpcForm({
      province: dpc.province || 'DKI Jakarta',
      city: dpc.city || '',
      type: dpc.type || 'Kota',
      name: dpc.name || '',
      leader: dpc.leader || '',
      secretary: dpc.secretary || '',
      phone: dpc.phone || '',
      email: dpc.email || '',
      address: dpc.address || '',
      period: dpc.period || '2024–2029',
      skNumber: dpc.skNumber || '',
      username: dpc.username || '',
      password: dpc.password || '',
      status: dpc.status || 'Aktif'
    });
    setIsDpcModalOpen(true);
  };

  // Save DPC (Add or Edit)
  const handleSaveDpc = (e) => {
    e.preventDefault();
    if (!dpcForm.city.trim() || !dpcForm.province) {
      alert('Nama Kota / Kabupaten dan Provinsi DPD wajib diisi!');
      return;
    }

    const cleanCity = dpcForm.city.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    const officialName = dpcForm.name.trim() || `DPC WALUBI ${dpcForm.type} ${dpcForm.city.trim()}`;
    const username = dpcForm.username.trim() || `dpc_${cleanCity}`;
    const password = dpcForm.password.trim() || `dpc_${cleanCity}@2026`;

    const payload = {
      ...dpcForm,
      city: dpcForm.city.trim(),
      name: officialName,
      leader: dpcForm.leader.trim(),
      secretary: dpcForm.secretary.trim(),
      phone: dpcForm.phone.trim(),
      email: dpcForm.email.trim(),
      address: dpcForm.address.trim(),
      skNumber: dpcForm.skNumber.trim(),
      username,
      password
    };

    if (editingDpc) {
      updateDpc(editingDpc.id, payload);
      setCopiedInfo(`Data ${officialName} berhasil diperbarui`);
    } else {
      addDpc(payload);
      setCopiedInfo(`DPC baru "${officialName}" berhasil didaftarkan`);
    }

    setIsDpcModalOpen(false);
    setEditingDpc(null);
    setTimeout(() => setCopiedInfo(''), 3000);
  };

  // Delete DPC
  const handleDeleteDpc = (id, name) => {
    if (window.confirm(`Yakin ingin menghapus kepengurusan "${name}" dari sistem?`)) {
      deleteDpc(id);
      setCopiedInfo(`"${name}" berhasil dihapus`);
      setTimeout(() => setCopiedInfo(''), 2500);
    }
  };

  // Export CSV of DPD Directory & Account Metadata (bebas plaintext password)
  const handleExportCsv = () => {
    const headers = ['No', 'Provinsi', 'Username', 'Keamanan', 'Ketua_DPD', 'Lokasi', 'Instagram', 'Alamat', 'Status'];
    const rows = (dpdAccounts || []).map((acc, idx) => [
      idx + 1,
      `"${acc.province}"`,
      `"${acc.username}"`,
      `"Enkripsi scrypt (v${acc.tokenVersion || 1})"`,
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
    link.download = `Kredensial_Akun_DPD_WALUBI_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Export CSV of DPC
  const handleExportDpcCsv = () => {
    const headers = ['No', 'Nama_DPC', 'Tipe', 'Kota_Kabupaten', 'Provinsi_DPD', 'Ketua', 'Sekretaris', 'Telepon_WA', 'Email', 'No_SK', 'Masa_Bakti', 'Status'];
    const rows = (dpcList || []).map((item, idx) => [
      idx + 1,
      `"${item.name || ''}"`,
      `"${item.type || 'Kota'}"`,
      `"${item.city || ''}"`,
      `"${item.province || ''}"`,
      `"${item.leader || ''}"`,
      `"${item.secretary || ''}"`,
      `"${item.phone || ''}"`,
      `"${item.email || ''}"`,
      `"${item.skNumber || ''}"`,
      `"${item.period || ''}"`,
      `"${item.status || 'Aktif'}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Data_DPC_Kota_Kabupaten_WALUBI_${new Date().toISOString().slice(0, 10)}.csv`;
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
            <Building2 className="w-6 h-6 text-amber-300" />
            <span>Kelola Kepengurusan DPD Provinsi & DPC Kota/Kabupaten</span>
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 max-w-2xl leading-relaxed">
            Kelola {dpdAccounts?.length || 21} akun DPD Provinsi dan seluruh cabang DPC Kota & Kabupaten se-Indonesia. Tambah kepengurusan baru, perbarui data ketua, nomor SK, dan kredensial login.
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => openAddDpcModal()}
            className="px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black transition-all flex items-center gap-1.5 shadow-md hover:shadow-lg cursor-pointer transform active:scale-95"
            title="Tambah Dewan Pengurus Cabang (DPC) tingkat Kota / Kabupaten baru"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Tambah DPC Kota</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Tambah Akun DPD</span>
          </button>

          <button
            onClick={activeTab === 'dpc' ? handleExportDpcCsv : handleExportCsv}
            className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer border border-white/20"
            title="Download CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Ekspor (.CSV)</span>
          </button>
        </div>
      </div>

      {/* Copy Notification Toast */}
      {copiedInfo && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 shadow-sm animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{copiedInfo} berhasil disalin / disimpan!</span>
        </div>
      )}

      {/* Navigation Switcher: DPD vs DPC */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
        <button
          onClick={() => setActiveTab('dpd')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black transition-all cursor-pointer ${
            activeTab === 'dpd'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          <Building2 className="w-4 h-4 text-amber-400" />
          <span>Akun DPD Provinsi</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            activeTab === 'dpd' ? 'bg-amber-400 text-slate-950' : 'bg-gray-200 text-gray-700'
          }`}>
            {dpdAccounts?.length || 21}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('dpc')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black transition-all cursor-pointer ${
            activeTab === 'dpc'
              ? 'bg-[#163a83] text-white shadow-sm'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          <Layers className="w-4 h-4 text-amber-300" />
          <span>Kepengurusan DPC Kota & Kabupaten</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            activeTab === 'dpc' ? 'bg-amber-300 text-slate-950' : 'bg-blue-100 text-[#163a83]'
          }`}>
            {dpcList?.length || 0} DPC
          </span>
        </button>
      </div>

      {/* =========================================================================
          VIEW 1: AKUN DPD PROVINSI (21 PROVINSI)
      ========================================================================= */}
      {activeTab === 'dpd' && (
        <div className="space-y-6">
          {/* Quick Metrics Row for DPD */}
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
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Total DPC Binaan</span>
              <div className="text-2xl sm:text-3xl font-black text-[#163a83]">
                {dpcList?.length || 0}
              </div>
              <p className="text-[11px] text-blue-600 font-medium">Kota & Kabupaten terdaftar</p>
            </div>

            <div className="bg-white p-4.5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Keamanan Kredensial</span>
              <div className="text-xs sm:text-sm font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200 truncate flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Enkripsi Hash scrypt
              </div>
              <p className="text-[10px] text-gray-500">Kredensial dilindungi di backend</p>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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

          {/* Accounts Table */}
          <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50/80 border-b border-gray-200 text-gray-600 font-extrabold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4 w-12 text-center">No</th>
                    <th className="py-3.5 px-4">Provinsi & Pimpinan DPD</th>
                    <th className="py-3.5 px-4 text-center">DPC Binaan</th>
                    <th className="py-3.5 px-4">Username Login</th>
                    <th className="py-3.5 px-4">Keamanan & Enkripsi</th>
                    <th className="py-3.5 px-4">Instagram</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Aksi Kelola</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-normal">
                  {filteredAccounts.map((acc, index) => {
                    const isInactive = acc.status && acc.status.toLowerCase().includes('nonaktif');
                    const provinceDpcCount = dpcCountByProvince[acc.province] || 0;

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

                        {/* DPC Binaan Count & Quick Add DPC */}
                        <td className="py-3 px-4 text-center">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setDpcProvinceFilter(acc.province);
                                setActiveTab('dpc');
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                                provinceDpcCount > 0
                                  ? 'bg-blue-50 text-[#163a83] border border-blue-200 hover:bg-blue-100'
                                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                              }`}
                              title={`Lihat daftar DPC di ${acc.province}`}
                            >
                              <span>{provinceDpcCount} DPC</span>
                            </button>
                            <button
                              onClick={() => openAddDpcModal(acc.province)}
                              className="p-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 transition-colors cursor-pointer"
                              title={`Tambah DPC Kota/Kabupaten baru di bawah naungan DPD ${acc.province}`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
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

                        {/* Security Status & Token Version (tanpa plaintext password) */}
                        <td className="py-3 px-4">
                          <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg font-bold text-[10px] text-emerald-800">
                            <Lock className="w-3 h-3" />
                            <span>Terenkripsi scrypt</span>
                            <span className="font-mono text-emerald-700">v{acc.tokenVersion || 1}</span>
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
                              title="Atur Ulang Kata Sandi Akun DPD"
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

                            {/* Impersonate / Switch Session (Super Admin) */}
                            <button
                              onClick={async () => {
                                if (window.confirm(`Beralih sesi ke Pengurus DPD ${acc.province} sebagai Super Administrator?`)) {
                                  try {
                                    await impersonateAccount('dpd', acc.id);
                                  } catch (err) {
                                    alert(err.message || 'Gagal beralih sesi.');
                                  }
                                }
                              }}
                              className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-black text-white text-[10px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                              title="Beralih ke Sesi DPD Ini (Tanpa Plaintext Password)"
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
        </div>
      )}

      {/* =========================================================================
          VIEW 2: KEPENGURUSAN DPC KOTA & KABUPATEN
      ========================================================================= */}
      {activeTab === 'dpc' && (
        <div className="space-y-6">
          {/* Quick Metrics Row for DPC */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4.5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Total DPC Terdaftar</span>
              <div className="text-2xl sm:text-3xl font-black text-slate-900">
                {dpcList?.length || 0}
              </div>
              <p className="text-[11px] text-gray-500">Cabang Kota & Kabupaten</p>
            </div>

            <div className="bg-white p-4.5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">DPC Kota</span>
              <div className="text-2xl sm:text-3xl font-black text-[#163a83]">
                {dpcList?.filter(d => d.type === 'Kota').length || 0}
              </div>
              <p className="text-[11px] text-blue-600 font-semibold">Tingkat Kotamadya</p>
            </div>

            <div className="bg-white p-4.5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">DPC Kabupaten</span>
              <div className="text-2xl sm:text-3xl font-black text-amber-600">
                {dpcList?.filter(d => d.type === 'Kabupaten').length || 0}
              </div>
              <p className="text-[11px] text-amber-600 font-semibold">Tingkat Kabupaten</p>
            </div>

            <div className="bg-white p-4.5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Status Aktif</span>
              <div className="text-2xl sm:text-3xl font-black text-emerald-600">
                {dpcList?.filter(d => !d.status || d.status === 'Aktif').length || 0}
              </div>
              <p className="text-[11px] text-emerald-600 font-semibold">SK Sah & Beroperasi</p>
            </div>
          </div>

          {/* DPC Search & Filters Bar */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari DPC Kota, Kabupaten, Ketua, Sekretaris, No SK..."
                value={dpcSearch}
                onChange={(e) => setDpcSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#163a83] focus:ring-1 focus:ring-[#163a83]"
              />
            </div>

            {/* Filter Dropdowns */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Province Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-gray-500 font-bold text-[11px]">DPD:</span>
                <select
                  value={dpcProvinceFilter}
                  onChange={(e) => setDpcProvinceFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-gray-100 border border-gray-200 font-bold text-gray-800 focus:outline-hidden"
                >
                  <option value="Semua">Semua Provinsi DPD</option>
                  {provinceOptions.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              {/* Type Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-gray-500 font-bold text-[11px]">Tipe:</span>
                <select
                  value={dpcTypeFilter}
                  onChange={(e) => setDpcTypeFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-gray-100 border border-gray-200 font-bold text-gray-800 focus:outline-hidden"
                >
                  <option value="Semua">Semua Tipe</option>
                  <option value="Kota">Kota</option>
                  <option value="Kabupaten">Kabupaten</option>
                </select>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-gray-500 font-bold text-[11px]">Status:</span>
                <select
                  value={dpcStatusFilter}
                  onChange={(e) => setDpcStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-gray-100 border border-gray-200 font-bold text-gray-800 focus:outline-hidden"
                >
                  <option value="Semua">Semua Status</option>
                  <option value="Aktif">Aktif</option>
                  <option value="Proses Pelantikan">Proses Pelantikan</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>

              {/* Reset filter button */}
              {(dpcSearch || dpcProvinceFilter !== 'Semua' || dpcTypeFilter !== 'Semua' || dpcStatusFilter !== 'Semua') && (
                <button
                  onClick={() => {
                    setDpcSearch('');
                    setDpcProvinceFilter('Semua');
                    setDpcTypeFilter('Semua');
                    setDpcStatusFilter('Semua');
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-[11px] cursor-pointer"
                >
                  Reset Filter
                </button>
              )}
            </div>
          </div>

          {/* DPC Table */}
          <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50/80 border-b border-gray-200 text-gray-600 font-extrabold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4 w-12 text-center">No</th>
                    <th className="py-3.5 px-4">Nama DPC & Wilayah</th>
                    <th className="py-3.5 px-4">DPD Provinsi Naungan</th>
                    <th className="py-3.5 px-4">Pimpinan (Ketua & Sekretaris)</th>
                    <th className="py-3.5 px-4">Kontak & Sekretariat</th>
                    <th className="py-3.5 px-4">SK & Masa Bakti</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Aksi Kelola</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-normal">
                  {filteredDpcList.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-gray-500">
                        <div className="max-w-xs mx-auto space-y-2">
                          <Building2 className="w-8 h-8 text-gray-300 mx-auto" />
                          <p className="font-bold text-gray-700">Belum ada data DPC yang sesuai filter</p>
                          <p className="text-xs text-gray-400">Tambahkan DPC Kota atau Kabupaten baru dengan tombol di bawah.</p>
                          <button
                            onClick={() => openAddDpcModal(dpcProvinceFilter !== 'Semua' ? dpcProvinceFilter : '')}
                            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#163a83] text-white font-bold text-xs"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Tambah DPC Sekarang</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredDpcList.map((dpc, index) => {
                      const isInactive = dpc.status === 'Nonaktif';
                      const isPending = dpc.status === 'Proses Pelantikan';

                      return (
                        <tr key={dpc.id || index} className="hover:bg-slate-50/80 transition-colors">
                          
                          {/* No */}
                          <td className="py-3 px-4 font-mono font-bold text-gray-400 text-center">
                            #{String(index + 1).padStart(2, '0')}
                          </td>

                          {/* DPC Name & Type */}
                          <td className="py-3 px-4">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-black text-sm text-gray-900">
                                  {dpc.name}
                                </span>
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                                  dpc.type === 'Kota'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {dpc.type || 'Kota'}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-[11px] text-gray-500 mt-0.5">
                                <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                                <span>{dpc.city}</span>
                              </div>
                            </div>
                          </td>

                          {/* Parent DPD */}
                          <td className="py-3 px-4">
                            <span className="font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg inline-block">
                              DPD {dpc.province}
                            </span>
                          </td>

                          {/* Leaders */}
                          <td className="py-3 px-4">
                            <div className="space-y-0.5 text-xs">
                              <div className="flex items-center gap-1.5">
                                <User className="w-3 h-3 text-blue-600 shrink-0" />
                                <span className="font-bold text-gray-800">
                                  {dpc.leader || '-'}
                                </span>
                                <span className="text-[10px] text-gray-400">(Ketua)</span>
                              </div>
                              {dpc.secretary && (
                                <div className="text-[11px] text-gray-500 pl-4.5">
                                  Sekretaris: <span className="text-gray-700">{dpc.secretary}</span>
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Contact & Address */}
                          <td className="py-3 px-4">
                            <div className="space-y-1">
                              {dpc.phone && (
                                <div className="flex items-center gap-1 text-[11px] text-gray-600">
                                  <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                                  <a href={`https://wa.me/${dpc.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="hover:underline font-mono">
                                    {dpc.phone}
                                  </a>
                                </div>
                              )}
                              {dpc.email && (
                                <div className="flex items-center gap-1 text-[11px] text-gray-600">
                                  <Mail className="w-3 h-3 text-blue-600 shrink-0" />
                                  <span className="truncate max-w-[150px]">{dpc.email}</span>
                                </div>
                              )}
                              {dpc.address && (
                                <p className="text-[10px] text-gray-400 line-clamp-1 max-w-[200px]" title={dpc.address}>
                                  {dpc.address}
                                </p>
                              )}
                            </div>
                          </td>

                          {/* Legal / SK */}
                          <td className="py-3 px-4">
                            <div className="space-y-0.5">
                              {dpc.skNumber && (
                                <div className="font-mono text-[11px] font-bold text-gray-700 flex items-center gap-1">
                                  <Award className="w-3 h-3 text-amber-500 shrink-0" />
                                  <span className="truncate max-w-[140px]" title={dpc.skNumber}>{dpc.skNumber}</span>
                                </div>
                              )}
                              <div className="text-[11px] text-gray-500 flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-gray-400 shrink-0" />
                                <span>{dpc.period || '2024–2029'}</span>
                              </div>
                            </div>
                          </td>

                          {/* Status */}
                          <td className="py-3 px-4 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              isInactive
                                ? 'bg-red-100 text-red-700 border border-red-200'
                                : isPending
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            }`}>
                              {dpc.status || 'Aktif'}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {/* Copy Info */}
                              <button
                                onClick={() => handleCopyDpcInfo(dpc)}
                                className="p-1.5 rounded-lg bg-gray-100 hover:bg-emerald-50 text-gray-600 hover:text-emerald-700 transition-colors cursor-pointer"
                                title="Salin Ringkasan Informasi DPC"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Edit DPC */}
                              <button
                                onClick={() => openEditDpcModal(dpc)}
                                className="p-1.5 rounded-lg bg-gray-100 hover:bg-blue-50 text-gray-600 hover:text-blue-700 transition-colors cursor-pointer"
                                title="Edit Data Kepengurusan DPC"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete DPC */}
                              <button
                                onClick={() => handleDeleteDpc(dpc.id, dpc.name)}
                                className="p-1.5 rounded-lg bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-red-700 transition-colors cursor-pointer"
                                title="Hapus DPC ini"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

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
                  Ubah username atau identitas kepengurusan daerah (reset sandi lewat tombol Reset)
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
              
              {/* Row 1: Username */}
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
                    Kata Sandi Awal (Opsional)
                  </label>
                  <input
                    type="text"
                    minLength={6}
                    placeholder="Kosongkan untuk acak otomatis"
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

      {/* ================= MODAL: TAMBAH / EDIT DPC KOTA & KABUPATEN ================= */}
      {isDpcModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col">
            
            {/* Modal Header */}
            <div className="px-6 py-4.5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#163a83] to-[#0f2352] text-white">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-white/10 text-amber-300">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base">
                    {editingDpc ? `Edit DPC ${editingDpc.name}` : 'Tambah DPC Kota / Kabupaten Baru'}
                  </h3>
                  <p className="text-xs text-blue-200">
                    {editingDpc ? 'Perbarui data legalitas, pimpinan, dan kontak cabang' : 'Daftarkan cabang WALUBI tingkat Kota / Kabupaten di bawah naungan DPD'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsDpcModalOpen(false)}
                className="p-1 rounded-full hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveDpc} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              
              {/* Row 1: Parent DPD Province & Region Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    DPD Provinsi Naungan <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={dpcForm.province}
                    onChange={(e) => setDpcForm(prev => ({ ...prev, province: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#163a83] font-bold text-gray-800"
                  >
                    {provinceOptions.map(p => (
                      <option key={p} value={p}>DPD {p}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Tipe Wilayah Cabang <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDpcForm(prev => ({ ...prev, type: 'Kota' }))}
                      className={`px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                        dpcForm.type === 'Kota'
                          ? 'bg-blue-50 border-[#163a83] text-[#163a83]'
                          : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      Kota (Kotamadya)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDpcForm(prev => ({ ...prev, type: 'Kabupaten' }))}
                      className={`px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                        dpcForm.type === 'Kabupaten'
                          ? 'bg-amber-50 border-amber-600 text-amber-800'
                          : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      Kabupaten
                    </button>
                  </div>
                </div>
              </div>

              {/* Row 2: City / Regency Name & Custom DPC Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Nama {dpcForm.type} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={dpcForm.type === 'Kota' ? 'Contoh: Kota Medan / Jakbar' : 'Contoh: Kabupaten Deli Serdang'}
                    value={dpcForm.city}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDpcForm(prev => ({
                        ...prev,
                        city: val,
                        name: prev.name ? prev.name : `DPC WALUBI ${val}`
                      }));
                    }}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#163a83]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Nama Resmi DPC (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder={`DPC WALUBI ${dpcForm.city || dpcForm.type}`}
                    value={dpcForm.name}
                    onChange={(e) => setDpcForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#163a83]"
                  />
                </div>
              </div>

              {/* Row 3: Leader & Secretary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Nama Ketua DPC
                  </label>
                  <input
                    type="text"
                    placeholder="Nama lengkap Ketua DPC"
                    value={dpcForm.leader}
                    onChange={(e) => setDpcForm(prev => ({ ...prev, leader: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#163a83]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Nama Sekretaris DPC
                  </label>
                  <input
                    type="text"
                    placeholder="Nama lengkap Sekretaris"
                    value={dpcForm.secretary}
                    onChange={(e) => setDpcForm(prev => ({ ...prev, secretary: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#163a83]"
                  />
                </div>
              </div>

              {/* Row 4: Phone/WhatsApp & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Nomor WhatsApp / Telepon
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: 0812-3456-7890"
                    value={dpcForm.phone}
                    onChange={(e) => setDpcForm(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-mono bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#163a83]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Alamat Email Resmi DPC
                  </label>
                  <input
                    type="email"
                    placeholder="dpc.kota@walubi.or.id"
                    value={dpcForm.email}
                    onChange={(e) => setDpcForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#163a83]"
                  />
                </div>
              </div>

              {/* Row 5: Period, SK Number, Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Masa Bakti (Periode)
                  </label>
                  <input
                    type="text"
                    placeholder="2024–2029"
                    value={dpcForm.period}
                    onChange={(e) => setDpcForm(prev => ({ ...prev, period: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#163a83]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Nomor Surat Keputusan (SK)
                  </label>
                  <input
                    type="text"
                    placeholder="SK-DPD/XX/DPC-01/2024"
                    value={dpcForm.skNumber}
                    onChange={(e) => setDpcForm(prev => ({ ...prev, skNumber: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-mono bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#163a83]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Status Kepengurusan
                  </label>
                  <select
                    value={dpcForm.status}
                    onChange={(e) => setDpcForm(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#163a83] font-bold text-gray-800"
                  >
                    <option value="Aktif">Aktif (Sah & Beroperasi)</option>
                    <option value="Proses Pelantikan">Proses Pelantikan</option>
                    <option value="Nonaktif">Nonaktif / Demisioner</option>
                  </select>
                </div>
              </div>

              {/* Row 6: Address */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Alamat Kantor Sekretariat DPC
                </label>
                <textarea
                  rows={2}
                  placeholder="Jl. Thamrin No. 12, Kelurahan..."
                  value={dpcForm.address}
                  onChange={(e) => setDpcForm(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#163a83]"
                />
              </div>

              {/* Optional Directory Credential Record */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-[11px] font-black text-slate-700 uppercase tracking-wider block">
                  Catatan Kredensial Administratif DPC (Arsip Direktori — Bukan Login Portal Pusat)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase">Username DPC</label>
                    <input
                      type="text"
                      placeholder={`dpc_${(dpcForm.city || 'kota').toLowerCase().replace(/[^a-z0-9]/g, '')}`}
                      value={dpcForm.username}
                      onChange={(e) => setDpcForm(prev => ({ ...prev, username: e.target.value }))}
                      className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-gray-200 rounded-lg focus:outline-hidden"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase">Password DPC</label>
                    <input
                      type="text"
                      placeholder={`dpc_${(dpcForm.city || 'walubi').toLowerCase().replace(/[^a-z0-9]/g, '')}@2026`}
                      value={dpcForm.password}
                      onChange={(e) => setDpcForm(prev => ({ ...prev, password: e.target.value }))}
                      className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-gray-200 rounded-lg focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsDpcModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#163a83] hover:bg-[#0f2352] text-white text-xs font-black shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingDpc ? 'Simpan Perubahan DPC' : 'Daftarkan DPC Baru'}</span>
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
