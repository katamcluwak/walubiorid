import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  MapPin,
  Building,
  UserCheck,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Edit3,
  Search,
  Key,
  RotateCcw,
  Sparkles,
  Lock,
  Globe,
  Camera,
  Upload,
  User,
  Loader2
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { ALL_INDONESIA_PROVINCES } from '../../data/indonesiaMapData';
import { uploadFile } from '../../utils/fileUploadHelper';
import { formatGoogleDriveDirectImageUrl } from '../../utils/googleDrive';
import GoogleDriveIcon from '../common/GoogleDriveIcon';
import { getLeaderInitials } from '../../utils/leaderInitials';
import CaptchaBox from '../common/CaptchaBox';

function InstagramIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  );
}

export default function DpdSettingsModal({ isOpen, onClose, onDpdChange }) {
  const { dpdList, addDpd, updateDpd, deleteDpd, dpdAccounts, addDpdAccount, currentUser, isAuthenticated } = useAdmin();
  const isAdmin = Boolean(isAuthenticated && (currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator'));

  const [activeTab, setActiveTab] = useState('add'); // 'add' | 'manage'
  const [editingIndex, setEditingIndex] = useState(null);
  const [searchManage, setSearchManage] = useState('');
  const [toast, setToast] = useState('');

  // Form State for Add / Edit
  const [province, setProvince] = useState('');
  const [customProvince, setCustomProvince] = useState('');
  const [location, setLocation] = useState('');
  const [leader, setLeader] = useState('');
  const [leaderPhoto, setLeaderPhoto] = useState('');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [address, setAddress] = useState('');
  const [instagram, setInstagram] = useState('');
  const [status, setStatus] = useState('Aktif');
  const [createAccount, setCreateAccount] = useState(true);

  // Security Captcha state
  const [captchaInput, setCaptchaInput] = useState('');
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const [captchaError, setCaptchaError] = useState('');

  if (!isOpen) return null;

  // List of provinces currently registered in DPD List
  const registeredProvinces = new Set(dpdList.map(d => (d.province || '').toLowerCase()));

  // Handle province change from dropdown
  const handleProvinceSelect = (provName) => {
    setProvince(provName);
    const foundProv = ALL_INDONESIA_PROVINCES.find(p => p.name === provName);
    if (foundProv) {
      if (!location) setLocation(foundProv.capital);
      if (!instagram) setInstagram(`@walubi.${foundProv.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`);
    }
  };

  // Reset form
  const resetForm = () => {
    setProvince('');
    setCustomProvince('');
    setLocation('');
    setLeader('');
    setLeaderPhoto('');
    setAddress('');
    setInstagram('');
    setStatus('Aktif');
    setEditingIndex(null);
    setCaptchaInput('');
    setIsCaptchaValid(false);
    setCaptchaError('');
  };

  // Start editing a DPD
  const handleStartEdit = (dpd, index) => {
    setEditingIndex(index);
    setProvince(dpd.province || '');
    setLocation(dpd.location || '');
    setLeader(dpd.leader || '');
    setLeaderPhoto(dpd.leaderPhoto || dpd.photo || '');
    setAddress(dpd.address || '');
    setInstagram(dpd.instagram || '');
    setStatus(dpd.status || 'Aktif');
    setActiveTab('add');
  };

  // Handle submit (Add or Edit)
  const handleSubmit = (e) => {
    e.preventDefault();
    setCaptchaError('');

    const targetProvince = province === 'LAINNYA' ? customProvince.trim() : province.trim();
    if (!targetProvince) {
      alert('Mohon pilih atau masukkan nama Provinsi!');
      return;
    }
    if (!leader.trim()) {
      alert('Mohon masukkan nama Pimpinan / Ketua DPD!');
      return;
    }

    // Verify Captcha (Bypass jika terautentikasi sebagai Admin)
    if (!isAdmin) {
      if (!captchaInput.trim()) {
        setCaptchaError('Mohon masukkan kode verifikasi captcha keamanan.');
        return;
      }
      if (!isCaptchaValid) {
        setCaptchaError('Kode verifikasi captcha tidak cocok. Silakan ulangi.');
        return;
      }
    }

    const cleanInstagram = instagram.trim()
      ? (instagram.trim().startsWith('@') ? instagram.trim() : `@${instagram.trim()}`)
      : `@walubi.${targetProvince.toLowerCase().replace(/[^a-z0-9]/g, '')}`;

    const newDpdItem = {
      province: targetProvince,
      location: location.trim() || 'Ibukota Provinsi',
      leader: leader.trim(),
      leaderPhoto: leaderPhoto.trim(),
      photo: leaderPhoto.trim(),
      address: address.trim() || `Sekretariat DPD WALUBI ${targetProvince}`,
      instagram: cleanInstagram,
      status: status || 'Aktif'
    };

    if (editingIndex !== null) {
      // Update existing DPD
      updateDpd(editingIndex, newDpdItem);
      setToast(`Berhasil memperbarui data DPD WALUBI ${targetProvince}!`);
    } else {
      // Check if already registered
      if (registeredProvinces.has(targetProvince.toLowerCase())) {
        alert(`DPD untuk provinsi "${targetProvince}" sudah ada di dalam direktori! Anda dapat mengeditnya di tab Kelola.`);
        return;
      }

      // Add New DPD
      addDpd(newDpdItem);

      // Create matching login account if requested
      if (createAccount) {
        const provId = targetProvince.toLowerCase().replace(/[^a-z0-9]/g, '');
        const exists = dpdAccounts.some(a => a.province.toLowerCase() === targetProvince.toLowerCase());
        if (!exists) {
          addDpdAccount({
            id: provId,
            province: targetProvince,
            location: newDpdItem.location,
            leader: newDpdItem.leader,
            address: newDpdItem.address,
            instagram: cleanInstagram,
            username: `dpd_${provId}`,
            password: 'dpdwalubi2026',
            email: `dpd.${provId}@walubi.or.id`,
            status: 'Aktif'
          });
        }
      }

      setToast(`Berhasil menambahkan lokasi baru DPD WALUBI ${targetProvince}!`);
    }

    if (onDpdChange) onDpdChange(newDpdItem);
    resetForm();
    setTimeout(() => setToast(''), 5000);
  };

  // Filtered DPD list for Manage tab
  const filteredManage = dpdList.filter(d =>
    d.province?.toLowerCase().includes(searchManage.toLowerCase()) ||
    d.location?.toLowerCase().includes(searchManage.toLowerCase()) ||
    d.leader?.toLowerCase().includes(searchManage.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#163a83] via-[#1b4393] to-[#0f2452] text-white p-5 sm:p-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-amber-300 shadow-sm">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black tracking-tight">
                  Pengaturan Direktori DPD WALUBI se-Indonesia
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-600 text-white shadow-xs">
                  {dpdList.length} DPD
                </span>
              </div>
              <p className="text-xs text-blue-200 mt-0.5">
                Penambahan lokasi DPD tertentu, pembaruan kepengurusan, dan koordinasi daerah
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="p-2 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Controls */}
        <div className="grid grid-cols-2 bg-gray-100 p-1.5 border-b border-gray-200 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('add')}
            className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'add'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Plus className="w-4 h-4 text-red-600" />
            <span>{editingIndex !== null ? 'Edit Lokasi DPD' : '+ Tambah Lokasi DPD Tertentu'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('manage')}
            className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'manage'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Daftar & Kelola ({dpdList.length} DPD)</span>
          </button>
        </div>

        {/* Toast Alert */}
        {toast && (
          <div className="p-3.5 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top-2 duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="overflow-y-auto p-5 sm:p-7 flex-1">
          
          {/* TAB 1: FORM TAMBAH / EDIT LOKASI DPD TERTENTU */}
          {activeTab === 'add' && (
            <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl mx-auto">
              
              <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-2.5 text-xs text-amber-900">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Lokasi DPD baru yang Anda tambahkan akan otomatis tampil pada <strong>Peta Interaktif Indonesia</strong> dengan titik radar berkedip, masuk ke <strong>Direktori DPD</strong>, dan dapat langsung mempublikasikan warta daerah.
                </p>
              </div>

              {/* Row 1: Pilih Provinsi */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-red-600" />
                    <span>Provinsi Lokasi DPD (34 Provinsi Nusantara) *</span>
                  </span>
                  {editingIndex !== null && (
                    <span className="text-[10px] text-blue-600 font-bold">Mode Edit</span>
                  )}
                </label>

                <select
                  required
                  value={province}
                  onChange={(e) => handleProvinceSelect(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-300 rounded-xl font-bold text-gray-900 focus:bg-white focus:outline-hidden focus:border-red-600 focus:ring-1 focus:ring-red-600"
                >
                  <option value="">-- Pilih Salah Satu Provinsi Indonesia --</option>
                  {ALL_INDONESIA_PROVINCES.map((p) => {
                    const isRegistered = registeredProvinces.has(p.name.toLowerCase());
                    return (
                      <option key={p.code} value={p.name}>
                        {p.name} {isRegistered ? '✓ (Sudah Terdaftar)' : '★ (Tersedia / Siap Ditambahkan)'}
                      </option>
                    );
                  })}
                  <option value="LAINNYA">-- Tulis Nama Provinsi / Wilayah Khusus Lainnya --</option>
                </select>

                {province === 'LAINNYA' && (
                  <input
                    type="text"
                    required
                    value={customProvince}
                    onChange={(e) => setCustomProvince(e.target.value)}
                    placeholder="Ketikkan nama provinsi atau wilayah khusus baru..."
                    className="w-full mt-2 px-3.5 py-2 text-xs bg-white border border-red-300 rounded-xl font-bold text-gray-900"
                  />
                )}
              </div>

              {/* Row 2: Kota Kedudukan & Nama Ketua */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Kota / Wilayah Kedudukan *
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Contoh: Kota Jayapura / Mataram"
                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-red-600" />
                    <span>Nama Ketua / Pimpinan DPD *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={leader}
                    onChange={(e) => setLeader(e.target.value)}
                    placeholder="Contoh: Suryanto, S.E., M.M."
                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
              </div>

              {/* Pengaturan Foto Ketua Umum DPD */}
              <div className="bg-gray-50/90 p-3.5 rounded-2xl border border-gray-200 space-y-2.5">
                <div className="flex items-center justify-between border-b border-gray-200/70 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-red-600" />
                    <span className="text-[11px] font-bold text-gray-900 uppercase tracking-wider">
                      Foto Ketua Umum DPD (Sudut Curve)
                    </span>
                  </div>
                  {leaderPhoto ? (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Foto Terpasang
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                      Monogram Aktif
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3.5 items-start">
                  {/* Pratinjau Foto */}
                  <div className="w-20 h-26 rounded-2xl overflow-hidden border-2 border-red-200 bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center shrink-0 self-center sm:self-start shadow-xs relative">
                    {leaderPhoto ? (
                      <img
                        src={leaderPhoto}
                        alt={leader || 'Ketua DPD'}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="text-center p-1">
                        <User className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                        <span className="text-[9px] font-bold text-gray-400 block leading-tight">Monogram</span>
                      </div>
                    )}
                  </div>

                  {/* Kontrol Upload & URL Foto */}
                  <div className="flex-1 space-y-2 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className={`relative overflow-hidden cursor-pointer ${isUploadingPhoto ? 'bg-red-400 cursor-wait' : 'bg-red-600 hover:bg-red-700'} text-white px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-all`}>
                        {isUploadingPhoto ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        <span>{isUploadingPhoto ? 'Mengunggah Foto...' : 'Unggah Berkas Foto'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={isUploadingPhoto}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              setIsUploadingPhoto(true);
                              const res = await uploadFile(file, 'leaders');
                              setLeaderPhoto(res.url);
                            } catch (err) {
                              alert('Gagal mengunggah foto: ' + (err.message || 'Terjadi kesalahan'));
                            } finally {
                              setIsUploadingPhoto(false);
                              e.target.value = '';
                            }
                          }}
                        />
                      </label>

                      {leaderPhoto && (
                        <button
                          type="button"
                          onClick={() => setLeaderPhoto('')}
                          className="px-2.5 py-1.5 bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-red-600 border border-gray-200 hover:border-red-200 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold text-gray-500 uppercase">
                          Tautan Foto (Google Drive / Online URL)
                        </label>
                        <span className="text-[10px] text-blue-600 font-semibold flex items-center gap-1">
                          <GoogleDriveIcon className="w-3 h-3" />
                          <span>Google Drive</span>
                        </span>
                      </div>
                      <input
                        type="text"
                        placeholder="Contoh: https://drive.google.com/file/d/... atau https://..."
                        value={leaderPhoto}
                        onChange={(e) => {
                          const formatted = formatGoogleDriveDirectImageUrl(e.target.value);
                          setLeaderPhoto(formatted);
                        }}
                        className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-xl focus:ring-1 focus:ring-red-500 focus:outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 3: Alamat Sekretariat */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
                  <Building className="w-3.5 h-3.5 text-blue-600" />
                  <span>Alamat Lengkap Kantor Sekretariat DPD</span>
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Contoh: Jl. Ahmad Yani No. 12, Kel. Gurabesi, Kota Jayapura"
                  className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>

              {/* Row 4: Instagram & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
                    <InstagramIcon className="w-3.5 h-3.5 text-pink-600" />
                    <span>Akun Instagram Resmi DPD</span>
                  </label>
                  <input
                    type="text"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="@walubi.namadaerah"
                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-mono text-pink-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Status Kepengurusan
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Definitif">Definitif</option>
                    <option value="Pelayanan Khusus">Pelayanan Khusus</option>
                    <option value="Masa Transisi">Masa Transisi</option>
                  </select>
                </div>
              </div>

              {/* Checkbox: Buat Akun Login DPD */}
              {editingIndex === null && (
                <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Key className="w-4 h-4 text-blue-700 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-blue-900">
                        Otomatis Buat Akun Login Pengurus DPD
                      </p>
                      <p className="text-[11px] text-blue-700">
                        Username otomatis dibuat (cth: <code className="font-mono">dpd_[kode]</code>) dengan password default <code className="font-mono">dpdwalubi2026</code>.
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={createAccount}
                    onChange={(e) => setCreateAccount(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded cursor-pointer"
                  />
                </div>
              )}

              {/* Security Captcha */}
              <CaptchaBox
                userInput={captchaInput}
                onChange={(val) => {
                  setCaptchaInput(val);
                  if (captchaError) setCaptchaError('');
                }}
                onValidate={(isValid) => setIsCaptchaValid(isValid)}
                error={captchaError}
              />

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-gray-200 flex items-center justify-end gap-3">
                {editingIndex !== null && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    Batal Edit
                  </button>
                )}
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingIndex !== null ? 'Simpan Pembaruan DPD' : '+ Simpan Lokasi DPD Baru'}</span>
                </button>
              </div>

            </form>
          )}

          {/* TAB 2: DAFTAR & KELOLA SELURUH DPD */}
          {activeTab === 'manage' && (
            <div className="space-y-4">
              
              {/* Search Toolbar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchManage}
                    onChange={(e) => setSearchManage(e.target.value)}
                    placeholder="Cari provinsi, kota, atau ketua..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div className="text-xs text-gray-500 font-bold">
                  Total Terdaftar: <strong className="text-gray-900">{dpdList.length} DPD</strong>
                </div>
              </div>

              {/* Grid List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
                {filteredManage.map((dpd, idx) => {
                  const originalIndex = dpdList.findIndex(d => d.province === dpd.province);
                  return (
                    <div
                      key={`manage-dpd-${dpd.province}-${idx}`}
                      className="p-4 rounded-2xl border border-gray-200 bg-white hover:border-red-300 hover:shadow-md transition-all flex flex-col justify-between space-y-2.5"
                    >
                      <div className="flex items-start gap-3">
                        {/* Foto Ketua DPD di Kiri */}
                        <div className="w-16 h-20 rounded-xl overflow-hidden border border-red-200/80 bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center shrink-0 shadow-2xs">
                          {(dpd.leaderPhoto || dpd.photo) ? (
                            <img
                              src={dpd.leaderPhoto || dpd.photo}
                              alt={dpd.leader}
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center font-black text-xs text-gray-800 shadow-2xs border border-gray-200">
                              {getLeaderInitials(dpd.leader, 'DPD')}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider bg-red-50 px-2 py-0.5 rounded">
                              {dpd.location}
                            </span>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                              {dpd.status || 'Aktif'}
                            </span>
                          </div>

                          <h4 className="text-sm font-extrabold text-gray-900 mt-1">
                            DPD WALUBI {dpd.province}
                          </h4>
                          <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                            {dpd.address}
                          </p>

                          <div className="pt-1.5 text-xs text-gray-700 space-y-0.5">
                            <div className="flex items-center gap-1 font-semibold">
                              <UserCheck className="w-3.5 h-3.5 text-red-600 shrink-0" />
                              <span className="truncate">Ketua: {dpd.leader}</span>
                            </div>
                            {dpd.instagram && (
                              <div className="flex items-center gap-1 text-[11px] text-pink-600 font-medium">
                                <InstagramIcon className="w-3 h-3 text-pink-500 shrink-0" />
                                <span className="truncate">{dpd.instagram}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(dpd, originalIndex >= 0 ? originalIndex : idx)}
                          className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Hapus lokasi DPD WALUBI ${dpd.province} dari direktori?`)) {
                              deleteDpd(originalIndex >= 0 ? originalIndex : idx);
                              setToast(`DPD WALUBI ${dpd.province} telah dihapus.`);
                              setTimeout(() => setToast(''), 4000);
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
