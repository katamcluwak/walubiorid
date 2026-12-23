import React, { useState, useMemo, useEffect } from 'react';
import {
  Building2,
  Trees,
  Search,
  Plus,
  Upload,
  Edit2,
  Trash2,
  RotateCcw,
  MapPin,
  User,
  Phone,
  Mail,
  Printer,
  Navigation,
  Check,
  FileText,
  Landmark,
  Compass,
  LocateFixed
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { OFFICIAL_14_MAJELIS, matchesMajelis } from '../../../data/viharaDirectoryData';
import ViharaImportModal from '../ViharaImportModal';

export default function ViharasTab({
  showToast,
  isPengurusMajelis: propIsPengurusMajelis,
  currentUser: propCurrentUser
}) {
  const {
    currentUser: contextCurrentUser,
    isAdmin,
    isPengurusMajelis: contextIsPengurusMajelis,
    viharas = [],
    addVihara,
    updateVihara,
    deleteVihara,
    clearAllViharas,
    resetViharasToDefault
  } = useAdmin();

  const currentUser = propCurrentUser || contextCurrentUser;
  const isPengurusMajelis = propIsPengurusMajelis ?? contextIsPengurusMajelis ?? (currentUser?.role === 'Pengurus Majelis');

  // Target majelis akun pengurus jika login sebagai Pengurus Majelis
  const userMajelis = isPengurusMajelis ? (currentUser?.majelisCode || currentUser?.majelisName || '') : null;

  // Majelis Filter
  const [selectedMajelis, setSelectedMajelis] = useState(() => {
    if (userMajelis) {
      return userMajelis;
    }
    return 'Semua';
  });

  // Sinkronisasi otomatis saat userMajelis berubah
  useEffect(() => {
    if (userMajelis && selectedMajelis !== userMajelis) {
      setSelectedMajelis(userMajelis);
    }
  }, [userMajelis, selectedMajelis]);

  const effectiveMajelis = userMajelis || selectedMajelis;

  const [selectedArea, setSelectedArea] = useState('Semua'); // 'Semua' | 'Perkotaan' | 'Pedesaan'
  const [search, setSearch] = useState('');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form State
  const defaultMajelis = userMajelis || (selectedMajelis !== 'Semua' ? selectedMajelis : 'ZFZ Kasogatan');

  const [form, setForm] = useState({
    mandarinName: '',
    name: '',
    tier: 'Vihara',
    type: 'Vihara',
    majelis: defaultMajelis,
    areaType: 'Perkotaan',
    province: 'DKI Jakarta',
    city: '',
    address: '',
    leader: '',
    phone: '',
    whatsapp: '',
    fax: '',
    email: '',
    note: '',
    schedule: 'Kebaktian Rutin: Setiap Minggu & Hari Uposatha (Cap Go / Ce It)',
    lat: '',
    lng: ''
  });

  // Hitung jumlah vihara per majelis
  const countsByMajelis = useMemo(() => {
    const list = Array.isArray(viharas) ? viharas : [];
    const counts = {};
    OFFICIAL_14_MAJELIS.forEach(m => {
      counts[m.code] = list.filter(v => matchesMajelis(v.majelis, m.code)).length;
    });
    return counts;
  }, [viharas]);

  // Vihara yang sesuai dengan filter majelis saat ini
  const majelisFilteredViharas = useMemo(() => {
    const list = Array.isArray(viharas) ? viharas : [];
    if (userMajelis) {
      return list.filter(v => matchesMajelis(v.majelis, userMajelis));
    }
    if (selectedMajelis === 'Semua') return list;
    return list.filter(v => matchesMajelis(v.majelis, selectedMajelis));
  }, [viharas, userMajelis, selectedMajelis]);

  // Statistik area (Perkotaan & Pedesaan) untuk majelis terpilih
  const areaCounts = useMemo(() => {
    return {
      totalAll: Array.isArray(viharas) ? viharas.length : 0,
      totalCurrent: majelisFilteredViharas.length,
      perkotaan: majelisFilteredViharas.filter(v => v.areaType === 'Perkotaan').length,
      pedesaan: majelisFilteredViharas.filter(v => v.areaType === 'Pedesaan').length
    };
  }, [viharas, majelisFilteredViharas]);

  // Filter gabungan (Majelis + Area + Search)
  const filteredViharas = useMemo(() => {
    return majelisFilteredViharas.filter(v => {
      const matchArea = selectedArea === 'Semua' || v.areaType === selectedArea;
      const q = search.toLowerCase().trim();
      const matchQuery =
        !q ||
        (v.name && v.name.toLowerCase().includes(q)) ||
        (v.mandarinName && v.mandarinName.toLowerCase().includes(q)) ||
        (v.city && v.city.toLowerCase().includes(q)) ||
        (v.province && v.province.toLowerCase().includes(q)) ||
        (v.address && v.address.toLowerCase().includes(q)) ||
        (v.leader && v.leader.toLowerCase().includes(q)) ||
        (v.tier && v.tier.toLowerCase().includes(q)) ||
        (v.majelis && v.majelis.toLowerCase().includes(q)) ||
        (v.note && v.note.toLowerCase().includes(q));

      return matchArea && matchQuery;
    });
  }, [majelisFilteredViharas, selectedArea, search]);

  const openAdd = () => {
    setEditingId(null);
    const targetM = userMajelis || (selectedMajelis !== 'Semua' ? selectedMajelis : defaultMajelis);
    setForm({
      mandarinName: '',
      name: '',
      tier: targetM === 'ZFZ Kasogatan' ? 'Leizangsi (雷藏寺)' : 'Vihara',
      type: 'Vihara',
      majelis: targetM,
      areaType: 'Perkotaan',
      province: 'DKI Jakarta',
      city: '',
      address: '',
      leader: '',
      phone: '',
      whatsapp: '',
      fax: '',
      email: '',
      note: '',
      schedule: 'Kebaktian Rutin: Setiap Minggu & Hari Uposatha (Cap Go / Ce It)',
      lat: '',
      lng: ''
    });
    setIsEditorOpen(true);
  };

  const openEdit = (v) => {
    if (userMajelis && !matchesMajelis(v.majelis, userMajelis)) {
      alert(`Anda hanya memiliki izin mengelola rumah ibadah naungan Majelis ${userMajelis}.`);
      return;
    }
    setEditingId(v.id);
    setForm({
      mandarinName: v.mandarinName || '',
      name: v.name || '',
      tier: v.tier || 'Vihara',
      type: v.type || 'Vihara',
      majelis: userMajelis || v.majelis || 'ZFZ Kasogatan',
      areaType: v.areaType || 'Perkotaan',
      province: v.province || '',
      city: v.city || '',
      address: v.address || '',
      leader: v.leader || '',
      phone: v.phone || '',
      whatsapp: v.whatsapp || '',
      fax: v.fax || '',
      email: v.email || '',
      note: v.note || '',
      schedule: v.schedule || '',
      lat: v.coordinates?.lat ? String(v.coordinates.lat) : '',
      lng: v.coordinates?.lng ? String(v.coordinates.lng) : ''
    });
    setIsEditorOpen(true);
  };

  const handleAutofillGps = () => {
    if (!navigator.geolocation) {
      alert('Peramban Anda tidak mendukung deteksi lokasi GPS.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(prev => ({
          ...prev,
          lat: String(pos.coords.latitude.toFixed(6)),
          lng: String(pos.coords.longitude.toFixed(6))
        }));
        if (showToast) showToast('Koordinat GPS Anda berhasil dideteksi!');
      },
      () => {
        alert('Gagal mendeteksi lokasi GPS. Pastikan izin lokasi diaktifkan pada peramban Anda.');
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name || !form.city) {
      alert('Mohon isi Nama Vihara dan Kota/Kabupaten.');
      return;
    }

    const finalMajelis = userMajelis || form.majelis;
    if (!finalMajelis) {
      alert('Mohon tentukan Naungan Majelis.');
      return;
    }

    if (editingId && userMajelis) {
      const existing = viharas.find(v => v.id === editingId);
      if (existing && !matchesMajelis(existing.majelis, userMajelis)) {
        alert(`Anda hanya berwenang mengubah data vihara naungan Majelis ${userMajelis}.`);
        return;
      }
    }

    const payload = {
      ...form,
      majelis: finalMajelis,
      coordinates: {
        lat: form.lat ? parseFloat(form.lat) : null,
        lng: form.lng ? parseFloat(form.lng) : null
      }
    };

    if (editingId) {
      updateVihara(editingId, payload);
      if (showToast) showToast(`Data vihara "${form.name}" berhasil diperbarui!`);
    } else {
      addVihara(payload);
      if (showToast) showToast(`Vihara baru "${form.name}" berhasil ditambahkan ke Majelis ${finalMajelis}!`);
    }
    setIsEditorOpen(false);
    setEditingId(null);
  };

  const handleDelete = (id, name, viharaMajelis) => {
    if (userMajelis && viharaMajelis && !matchesMajelis(viharaMajelis, userMajelis)) {
      alert(`Anda hanya berwenang menghapus data vihara naungan Majelis ${userMajelis}.`);
      return;
    }
    if (window.confirm(`Yakin ingin menghapus data vihara "${name}"?`)) {
      deleteVihara(id);
      if (showToast) showToast('Vihara berhasil dihapus dari direktori.');
    }
  };

  const handleResetToKasogatanDefault = () => {
    if (window.confirm('Muat ulang 65 Data Resmi Vihara Zhenfozong Kasogatan (27 Desa & 38 Perkotaan)? Data majelis lain akan tetap terjaga.')) {
      resetViharasToDefault();
      if (showToast) showToast('65 Data Resmi Vihara ZFZ Kasogatan berhasil dipulihkan!');
    }
  };

  const handleClear = () => {
    if (userMajelis) {
      if (window.confirm(`Yakin ingin mengosongkan seluruh data vihara khusus Majelis Anda (${userMajelis})?`)) {
        const toDelete = viharas.filter(v => matchesMajelis(v.majelis, userMajelis));
        toDelete.forEach(v => deleteVihara(v.id));
        if (showToast) showToast(`Seluruh data vihara naungan Majelis ${userMajelis} berhasil dikosongkan.`);
      }
      return;
    }

    if (selectedMajelis === 'Semua') {
      if (window.confirm('PERINGATAN: Kosongkan seluruh data vihara dari SEMUA 14 MAJELIS?')) {
        clearAllViharas();
        if (showToast) showToast('Seluruh data vihara pada semua majelis telah dikosongkan.');
      }
    } else {
      if (window.confirm(`Yakin ingin mengosongkan seluruh data vihara khusus Majelis "${selectedMajelis}"?`)) {
        // Hapus vihara khusus majelis terpilih
        const toDelete = viharas.filter(v => matchesMajelis(v.majelis, selectedMajelis));
        toDelete.forEach(v => deleteVihara(v.id));
        if (showToast) showToast(`Data vihara untuk Majelis ${selectedMajelis} berhasil dikosongkan.`);
      }
    }
  };

  const selectedMajelisObj = OFFICIAL_14_MAJELIS.find(m => m.code === (userMajelis || selectedMajelis));

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border flex items-center gap-1 ${
              userMajelis ? 'bg-emerald-100 text-emerald-900 border-emerald-200' : 'bg-blue-100 text-blue-900 border-blue-200'
            }`}>
              <Landmark className={`w-3 h-3 ${userMajelis ? 'text-emerald-700' : 'text-blue-700'}`} />
              <span>
                {userMajelis
                  ? `Majelis ${userMajelis} (Akses Khusus Majelis)`
                  : (selectedMajelis === 'Semua'
                    ? 'Direktori Terintegrasi 14 Majelis WALUBI'
                    : `Majelis ${selectedMajelis}`)}
              </span>
            </span>
            <span className="text-xs text-gray-500 font-semibold">
              {userMajelis
                ? `${areaCounts.totalCurrent} Rumah Ibadah Terdaftar di Majelis ${userMajelis}`
                : (selectedMajelis === 'Semua'
                  ? `Total ${areaCounts.totalAll} Rumah Ibadah Terdaftar (14 Majelis)`
                  : `${areaCounts.totalCurrent} Rumah Ibadah di Majelis ${selectedMajelis}`)}
            </span>
          </div>

          <h3 className="text-xl font-black text-gray-900 mt-1">
            {userMajelis
              ? `Direktori Rumah Ibadah & Vihara Majelis ${userMajelis}`
              : 'Pengaturan Direktori Rumah Ibadah & Vihara Terdekat'}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {userMajelis
              ? `Kelola data Rumah Ibadah, Vihara, dan Cetiya naungan ${selectedMajelisObj ? selectedMajelisObj.name : userMajelis}. Perubahan hanya berlaku untuk majelis Anda.`
              : (selectedMajelis === 'Semua'
                ? 'Kelola data Rumah Ibadah, Vihara, Candi, Klenteng, dan Cetiya di bawah naungan 14 Majelis WALUBI se-Indonesia.'
                : `Kelola data Rumah Ibadah naungan ${selectedMajelisObj ? selectedMajelisObj.name : selectedMajelis} dengan pemisahan wilayah Perkotaan dan Desa.`)}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap self-start sm:self-center">
          <button
            onClick={openAdd}
            className={`px-4 py-2 rounded-xl text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
              userMajelis ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Vihara</span>
          </button>

          <button
            onClick={() => setIsImportModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            title="Impor data vihara dari file Excel (.xlsx / .xls), CSV, atau JSON"
          >
            <Upload className="w-4 h-4" />
            <span>Impor Data Vihara</span>
          </button>

          {(!userMajelis || userMajelis === 'ZFZ Kasogatan') && (
            <button
              onClick={handleResetToKasogatanDefault}
              className="px-3 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Muat ulang 65 Data Resmi Vihara ZFZ Kasogatan dari berkas resmi"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Muat 65 Resmi ZFZ</span>
            </button>
          )}

          <button
            onClick={handleClear}
            className="px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title={userMajelis ? `Kosongkan seluruh data khusus Majelis ${userMajelis}` : (selectedMajelis === 'Semua' ? 'Kosongkan seluruh data dari semua majelis' : `Kosongkan data khusus ${selectedMajelis}`)}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{userMajelis ? `Kosongkan Vihara ${userMajelis}` : (selectedMajelis === 'Semua' ? 'Kosongkan Semua' : `Kosongkan ${selectedMajelis}`)}</span>
          </button>
        </div>
      </div>

      {/* ── BAR FILTER UTAMA: PEMILIH MAJELIS & PEMISAH WILAYAH ── */}
      <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Filter Majelis (14 Majelis WALUBI) */}
          {userMajelis ? (
            <div className="flex items-center gap-2 flex-1">
              <label className="text-xs font-bold text-emerald-800 whitespace-nowrap flex items-center gap-1">
                <Landmark className="w-3.5 h-3.5 text-emerald-600" />
                <span>Majelis Anda:</span>
              </label>
              <div className="w-full lg:w-96 py-2 px-3 text-xs font-black bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-950 flex items-center justify-between shadow-2xs">
                <span>{userMajelis} — {selectedMajelisObj?.name || userMajelis}</span>
                <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded font-bold">Terkunci (Hak Akses Majelis)</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-1">
              <label className="text-xs font-bold text-gray-700 whitespace-nowrap flex items-center gap-1">
                <Landmark className="w-3.5 h-3.5 text-blue-600" />
                <span>Pilih Majelis:</span>
              </label>
              <select
                value={selectedMajelis}
                onChange={(e) => setSelectedMajelis(e.target.value)}
                className="w-full lg:w-96 py-2 px-3 text-xs font-bold bg-white border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
              >
                <option value="Semua">
                  🏛️ Semua 14 Majelis WALUBI ({areaCounts.totalAll} Vihara)
                </option>
                {OFFICIAL_14_MAJELIS.map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.code} — {m.name} ({countsByMajelis[m.code] || 0} Vihara)
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Quick Search */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama, Hanzi, kota, majelis, pimpinan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
            />
          </div>
        </div>

        {/* Tab Pemisah Wilayah (Perkotaan & Pedesaan) */}
        <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-gray-200/60">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mr-1">Wilayah:</span>
          <button
            onClick={() => setSelectedArea('Semua')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedArea === 'Semua'
                ? (userMajelis ? 'bg-emerald-600 text-white shadow-xs' : 'bg-blue-600 text-white shadow-xs')
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
            }`}
          >
            <span>Semua Wilayah</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${selectedArea === 'Semua' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-700'}`}>
              {areaCounts.totalCurrent}
            </span>
          </button>

          <button
            onClick={() => setSelectedArea('Perkotaan')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedArea === 'Perkotaan'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Perkotaan (Urban)</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${selectedArea === 'Perkotaan' ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-800'}`}>
              {areaCounts.perkotaan}
            </span>
          </button>

          <button
            onClick={() => setSelectedArea('Pedesaan')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedArea === 'Pedesaan'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
            }`}
          >
            <Trees className="w-3.5 h-3.5" />
            <span>Vihara Desa (Rural)</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${selectedArea === 'Pedesaan' ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-800'}`}>
              {areaCounts.pedesaan}
            </span>
          </button>
        </div>
      </div>

      {/* ── DRAWER FORM TAMBAH / EDIT VIHARA ── */}
      {isEditorOpen && (
        <form onSubmit={handleSave} className="bg-blue-50/80 p-5 rounded-2xl border border-blue-200 space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-blue-200/70 pb-3">
            <h4 className="font-bold text-sm text-blue-950 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>{editingId ? 'Edit Data Rumah Ibadah' : 'Tambah Rumah Ibadah / Vihara Baru'}</span>
            </h4>
            <span className="text-xs text-blue-700 font-semibold">
              {userMajelis
                ? `Hak Akses: Khusus Rumah Ibadah Naungan Majelis ${userMajelis}`
                : 'Terbuka untuk seluruh 14 Majelis Anggota WALUBI'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {/* Majelis Naungan */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Naungan Majelis WALUBI *
              </label>
              {userMajelis ? (
                <div className="w-full px-3 py-2 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-black text-emerald-950 flex items-center justify-between">
                  <span>{userMajelis} — {selectedMajelisObj?.name || userMajelis}</span>
                  <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded font-bold">Otomatis Terkunci</span>
                </div>
              ) : (
                <select
                  required
                  value={form.majelis}
                  onChange={(e) => setForm({ ...form, majelis: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-black text-amber-950 focus:ring-2 focus:ring-blue-500"
                >
                  {OFFICIAL_14_MAJELIS.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.code} — {m.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Nama Vihara Indonesia */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Nama Vihara Indonesia (印尼名) *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: Vihara Maha Welas Asih"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold"
              />
            </div>

            {/* Nama Mandarin */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Nama Mandarin (中文名, opsional)
              </label>
              <input
                type="text"
                value={form.mandarinName}
                onChange={(e) => setForm({ ...form, mandarinName: e.target.value })}
                placeholder="印尼雷藏寺 / 圓果雷藏寺"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold font-serif"
              />
            </div>

            {/* Kategori Wilayah (Perkotaan / Desa) */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Kategori Wilayah (Pemisah Desa/Kota) *
              </label>
              <select
                value={form.areaType}
                onChange={(e) => setForm({ ...form, areaType: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-black text-blue-900"
              >
                <option value="Perkotaan">🏙️ Vihara Perkotaan (Urban)</option>
                <option value="Pedesaan">🌾 Vihara Desa (Pedesaan / Rural)</option>
              </select>
            </div>

            {/* Tingkatan / Kategori Bangunan */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Tingkatan / Jenis Bangunan
              </label>
              <select
                value={form.tier}
                onChange={(e) => setForm({ ...form, tier: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-semibold"
              >
                <option value="Vihara">Vihara</option>
                <option value="Cetiya">Cetiya / Arama</option>
                <option value="Klenteng">Klenteng / Bio / Tridharma</option>
                <option value="Candi Buddhis">Candi Buddhis</option>
                <option value="Leizangsi (雷藏寺)">Leizangsi (雷藏寺)</option>
                <option value="Tang (堂)">Tang (堂)</option>
                <option value="Tongxiuhui (同修會)">Tongxiuhui / Cetiya (同修會)</option>
                <option value="Asrama / Pusdiklat">Asrama / Pusdiklat Buddhis</option>
              </select>
            </div>

            {/* Pimpinan / Tangzhu */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Pimpinan / Kepala Vihara / Tangzhu
              </label>
              <input
                type="text"
                value={form.leader}
                onChange={(e) => setForm({ ...form, leader: e.target.value })}
                placeholder="Nama Ketua / Pimpinan"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            {/* Kota / Kabupaten */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Kota / Kabupaten *
              </label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Contoh: Kota Semarang / Tangerang"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            {/* Provinsi */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Provinsi *
              </label>
              <input
                type="text"
                required
                value={form.province}
                onChange={(e) => setForm({ ...form, province: e.target.value })}
                placeholder="Jawa Tengah / Banten / DKI Jakarta"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            {/* Telepon */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">Telepon</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="021-5919080"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            {/* WhatsApp */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">WhatsApp</label>
              <input
                type="text"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                placeholder="0812xxxxxxxx"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="vihara@domain.com"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            {/* Fax */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">Fax</label>
              <input
                type="text"
                value={form.fax}
                onChange={(e) => setForm({ ...form, fax: e.target.value })}
                placeholder="Nomor Fax"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            {/* Alamat Lengkap */}
            <div className="md:col-span-3">
              <label className="block font-bold text-gray-700 mb-1">Alamat Lengkap</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Jl. ... RT/RW ... Kelurahan ... Kecamatan ..."
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            {/* Jadwal Kebaktian Rutin */}
            <div className="md:col-span-3">
              <label className="block font-bold text-gray-700 mb-1">Jadwal Kebaktian / Puja Bakti Rutin</label>
              <input
                type="text"
                value={form.schedule}
                onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                placeholder="Contoh: Kebaktian Rutin Setiap Minggu Pukul 09.00 WIB & Ce It / Cap Go"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            {/* Catatan Khusus */}
            <div className="md:col-span-3">
              <label className="block font-bold text-gray-700 mb-1">Catatan Khusus (Status Lahan / Bangunan / Surat)</label>
              <input
                type="text"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Keterangan renovasi, sertifikat tanah wakaf, dsb."
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            {/* Koordinat GPS */}
            <div>
              <label className="block font-bold text-gray-700 mb-1">Latitude GPS</label>
              <input
                type="text"
                value={form.lat}
                onChange={(e) => setForm({ ...form, lat: e.target.value })}
                placeholder="-6.2485"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Longitude GPS</label>
              <input
                type="text"
                value={form.lng}
                onChange={(e) => setForm({ ...form, lng: e.target.value })}
                placeholder="106.5872"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={handleAutofillGps}
                className="w-full py-2 px-3 rounded-xl border border-blue-300 bg-white hover:bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title="Deteksi koordinat GPS saya saat ini"
              >
                <LocateFixed className="w-4 h-4 text-blue-600" />
                <span>Gunakan GPS Saya</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-blue-200/60">
            <button
              type="button"
              onClick={() => setIsEditorOpen(false)}
              className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors cursor-pointer shadow-xs"
            >
              Simpan Data Vihara
            </button>
          </div>
        </form>
      )}

      {/* ── DAFTAR KARTU VIHARA ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredViharas.length === 0 ? (
          <div className="md:col-span-2 text-center py-14 text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200 space-y-2">
            <Building2 className="w-10 h-10 mx-auto text-gray-300" />
            <p className="font-bold text-sm text-gray-700">
              Tidak ada rumah ibadah ditemukan untuk kriteria ini.
            </p>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              {selectedMajelis !== 'Semua'
                ? `Belum ada vihara terdaftar untuk Majelis ${selectedMajelis}. Silakan klik tombol "+ Tambah Vihara" di atas untuk menambahkan rumah ibadah baru di majelis ini.`
                : 'Coba ubah kata kunci pencarian atau pilih majelis lainnya.'}
            </p>
            <button
              type="button"
              onClick={openAdd}
              className="mt-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Vihara untuk {selectedMajelis === 'Semua' ? 'Majelis' : selectedMajelis}</span>
            </button>
          </div>
        ) : (
          filteredViharas.map((v) => {
            const isDesa = v.areaType === 'Pedesaan';
            return (
              <div
                key={v.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between shadow-2xs hover:shadow-xs ${
                  isDesa
                    ? 'border-emerald-200 bg-emerald-50/20 hover:border-emerald-400'
                    : 'border-blue-200 bg-blue-50/20 hover:border-blue-400'
                }`}
              >
                <div>
                  {/* Badges Majelis, Wilayah & Tier */}
                  <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {/* Badge Majelis Naungan */}
                      <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300 flex items-center gap-1">
                        <Landmark className="w-3 h-3 text-amber-700" />
                        <span>{v.majelis || 'WALUBI'}</span>
                      </span>

                      {/* Badge Pemisah Desa / Kota */}
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1 border ${
                        isDesa ? 'bg-emerald-100 text-emerald-900 border-emerald-300' : 'bg-indigo-100 text-indigo-900 border-indigo-300'
                      }`}>
                        {isDesa ? <Trees className="w-2.5 h-2.5" /> : <Building2 className="w-2.5 h-2.5" />}
                        <span>{isDesa ? '🌾 Vihara Desa' : '🏙️ Perkotaan'}</span>
                      </span>

                      {/* Badge Tingkatan / Tier */}
                      {v.tier && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-900 border border-blue-200">
                          {v.tier}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Nama Mandarin */}
                  {v.mandarinName && (
                    <div className="font-serif text-lg font-black text-amber-950 tracking-wider">
                      {v.mandarinName}
                    </div>
                  )}

                  {/* Nama Vihara Indonesia */}
                  <h4 className="font-bold text-sm text-gray-900 leading-snug">
                    {v.name}
                  </h4>

                  <div className="space-y-1.5 text-xs text-gray-600 mt-2.5">
                    {v.leader && (
                      <div className="font-bold text-amber-950 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>Pimpinan / Tangzhu: {v.leader}</span>
                      </div>
                    )}
                    <div className="flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                      <span>{v.address ? `${v.address} — ` : ''}<strong>{v.city}, {v.province}</strong></span>
                    </div>
                    {v.phone && (
                      <div className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>{v.phone}</span>
                      </div>
                    )}
                    {v.schedule && (
                      <div className="text-[11px] text-gray-500 italic">
                        {v.schedule}
                      </div>
                    )}
                    {v.note && (
                      <div className="p-2 rounded-xl bg-yellow-50 text-yellow-950 border border-yellow-200 text-[11px] mt-1.5">
                        <strong>Keterangan:</strong> {v.note}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-gray-400 font-mono">
                    {v.coordinates?.lat && v.coordinates?.lng ? (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${v.coordinates.lat},${v.coordinates.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center gap-1 font-sans font-bold"
                      >
                        <Compass className="w-3 h-3 text-blue-500" />
                        <span>GPS Maps</span>
                      </a>
                    ) : (
                      <span>GPS: Belum diatur</span>
                    )}
                  </div>

                  {(!userMajelis || matchesMajelis(v.majelis, userMajelis)) ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEdit(v)}
                        className="px-2.5 py-1 rounded-lg border border-gray-200 hover:bg-blue-50 hover:text-blue-700 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(v.id, v.name, v.majelis)}
                        className="px-2.5 py-1 rounded-lg border border-red-200 bg-red-50/50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11px] text-gray-400 font-semibold italic px-2 py-0.5 rounded bg-gray-50 border border-gray-200">
                      Hanya Baca (Majelis Lain)
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Impor Data Vihara */}
      <ViharaImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={(count, mode) => {
          if (showToast) {
            showToast(`Berhasil mengimpor ${count} data vihara (${mode === 'append' ? 'ditambahkan' : 'diganti'}).`);
          }
        }}
      />
    </div>
  );
}
