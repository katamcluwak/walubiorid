import React, { useState, useMemo } from 'react';
import {
  Compass,
  X,
  MapPin,
  Search,
  Navigation,
  Phone,
  MessageCircle,
  Clock,
  User,
  Building2,
  ExternalLink,
  LocateFixed,
  Loader2,
  Check,
  Plus,
  Edit2,
  Trash2,
  Settings,
  Save,
  AlertCircle,
  RotateCcw,
  Mail,
  Printer,
  Trees,
  Landmark,
  FileText
} from 'lucide-react';
import {
  calculateDistanceKm,
  getGoogleMapsNavigationUrl,
  OFFICIAL_14_MAJELIS,
  matchesMajelis
} from '../../data/viharaDirectoryData';
import { useAdmin } from '../../context/AdminContext';

export default function ViharaDirectoryModal({ isOpen, onClose }) {
  const {
    isAuthenticated,
    currentUser,
    viharas = [],
    addVihara,
    updateVihara,
    deleteVihara,
    clearAllViharas,
    resetViharasToDefault
  } = useAdmin();

  const isAdmin = Boolean(
    isAuthenticated &&
      (currentUser?.role === 'Administrator' ||
        currentUser?.role === 'Super Administrator' ||
        currentUser?.role?.includes('Admin') ||
        currentUser?.role === 'Pengurus Majelis')
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAreaType, setSelectedAreaType] = useState('Semua'); // 'Semua' | 'Perkotaan' | 'Pedesaan'
  const [selectedMajelis, setSelectedMajelis] = useState('Semua');
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  // Admin Editor States
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingViharaId, setEditingViharaId] = useState(null);
  const [adminActionMsg, setAdminActionMsg] = useState('');

  // Hitung jumlah vihara per majelis
  const countsByMajelis = useMemo(() => {
    const list = Array.isArray(viharas) ? viharas : [];
    const counts = {};
    OFFICIAL_14_MAJELIS.forEach((m) => {
      counts[m.code] = list.filter((v) => matchesMajelis(v.majelis, m.code)).length;
    });
    return counts;
  }, [viharas]);

  // Vihara yang sesuai dengan filter majelis saat ini
  const majelisFilteredViharas = useMemo(() => {
    const list = Array.isArray(viharas) ? viharas : [];
    if (selectedMajelis === 'Semua') return list;
    return list.filter((v) => matchesMajelis(v.majelis, selectedMajelis));
  }, [viharas, selectedMajelis]);

  const [viharaForm, setViharaForm] = useState({
    mandarinName: '',
    name: '',
    tier: 'Vihara',
    type: 'Vihara',
    majelis: 'ZFZ Kasogatan',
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
    lng: '',
    image: ''
  });

  // Count area categories berdasarkan majelis terpilih
  const areaCounts = useMemo(() => {
    return {
      totalAll: Array.isArray(viharas) ? viharas.length : 0,
      total: majelisFilteredViharas.length,
      perkotaan: majelisFilteredViharas.filter((v) => v.areaType === 'Perkotaan').length,
      pedesaan: majelisFilteredViharas.filter((v) => v.areaType === 'Pedesaan').length
    };
  }, [viharas, majelisFilteredViharas]);

  // Request browser GPS position
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Peramban Anda tidak mendukung penentuan lokasi GPS.');
      return;
    }
    setLocating(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        setLocationError('Izin akses lokasi ditolak. Anda tetap dapat mencari vihara berdasarkan nama, kota, atau majelis.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Helper to autofill form GPS coordinates from current user location
  const handleAutofillFormGps = () => {
    if (userLocation?.lat && userLocation?.lng) {
      setViharaForm((prev) => ({
        ...prev,
        lat: String(userLocation.lat),
        lng: String(userLocation.lng)
      }));
      return;
    }

    if (!navigator.geolocation) {
      alert('Peramban tidak mendukung GPS.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setViharaForm((prev) => ({
          ...prev,
          lat: String(pos.coords.latitude),
          lng: String(pos.coords.longitude)
        }));
      },
      () => {
        alert('Gagal mendeteksi lokasi GPS saat ini. Silakan masukkan koordinat secara manual.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Filter & calculate distance if location available
  const viharaList = useMemo(() => {
    const list = (Array.isArray(majelisFilteredViharas) ? majelisFilteredViharas : []).map((v) => {
      let distance = null;
      if (userLocation && v.coordinates?.lat && v.coordinates?.lng) {
        distance = calculateDistanceKm(
          userLocation.lat,
          userLocation.lng,
          v.coordinates.lat,
          v.coordinates.lng
        );
      }
      return { ...v, distance };
    });

    const filtered = list.filter((v) => {
      const matchArea = selectedAreaType === 'Semua' || v.areaType === selectedAreaType;

      const q = searchQuery.toLowerCase().trim();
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

    // If GPS is active, sort by nearest distance
    if (userLocation) {
      return filtered.sort((a, b) => {
        if (a.distance === null) return 1;
        if (b.distance === null) return -1;
        return a.distance - b.distance;
      });
    }

    return filtered;
  }, [majelisFilteredViharas, selectedAreaType, searchQuery, userLocation]);

  const openAddForm = () => {
    setEditingViharaId(null);
    const defaultMajelis = selectedMajelis !== 'Semua' ? selectedMajelis : 'ZFZ Kasogatan';
    setViharaForm({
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
      lat: userLocation?.lat ? String(userLocation.lat) : '',
      lng: userLocation?.lng ? String(userLocation.lng) : '',
      image: ''
    });
    setIsEditorOpen(true);
  };

  const openEditForm = (vihara) => {
    setEditingViharaId(vihara.id);
    setViharaForm({
      mandarinName: vihara.mandarinName || '',
      name: vihara.name || '',
      tier: vihara.tier || 'Vihara',
      type: vihara.type || 'Vihara',
      majelis: vihara.majelis || 'ZFZ Kasogatan',
      areaType: vihara.areaType || 'Perkotaan',
      province: vihara.province || '',
      city: vihara.city || '',
      address: vihara.address || '',
      leader: vihara.leader || '',
      phone: vihara.phone || '',
      whatsapp: vihara.whatsapp || '',
      fax: vihara.fax || '',
      email: vihara.email || '',
      note: vihara.note || '',
      schedule: vihara.schedule || 'Kebaktian Rutin: Setiap Minggu & Hari Uposatha (Cap Go / Ce It)',
      lat: vihara.coordinates?.lat ? String(vihara.coordinates.lat) : '',
      lng: vihara.coordinates?.lng ? String(vihara.coordinates.lng) : '',
      image: vihara.image || ''
    });
    setIsEditorOpen(true);
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    if (!viharaForm.name || !viharaForm.city) {
      alert('Mohon isi Nama Rumah Ibadah dan Kota/Kabupaten.');
      return;
    }

    const coordinates = {
      lat: viharaForm.lat ? parseFloat(viharaForm.lat) : null,
      lng: viharaForm.lng ? parseFloat(viharaForm.lng) : null
    };

    const payload = {
      ...viharaForm,
      coordinates
    };

    if (editingViharaId) {
      updateVihara(editingViharaId, payload);
      setAdminActionMsg(`Data vihara "${viharaForm.name}" berhasil diperbarui.`);
    } else {
      addVihara(payload);
      setAdminActionMsg(`Data vihara baru "${viharaForm.name}" berhasil ditambahkan.`);
    }

    setIsEditorOpen(false);
    setEditingViharaId(null);
    setTimeout(() => setAdminActionMsg(''), 4000);
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Yakin ingin menghapus data vihara "${name}"?`)) {
      deleteVihara(id);
      setAdminActionMsg(`Data vihara "${name}" telah dihapus.`);
      setTimeout(() => setAdminActionMsg(''), 4000);
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Yakin ingin mengosongkan seluruh data vihara pada semua majelis?')) {
      clearAllViharas();
      setAdminActionMsg('Seluruh isi data vihara pada semua majelis telah disingkirkan / dikosongkan.');
      setTimeout(() => setAdminActionMsg(''), 4000);
    }
  };

  const handleResetToDefault = () => {
    if (window.confirm('Muat ulang 65 data resmi Rumah Ibadah & Vihara Majelis Zhenfozong Kasogatan (27 Desa & 38 Perkotaan)?')) {
      resetViharasToDefault();
      setAdminActionMsg('Data resmi 65 Vihara ZFZ Kasogatan (Desa & Perkotaan) berhasil dimuat ulang!');
      setTimeout(() => setAdminActionMsg(''), 4000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-blue-200/60 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner">
              <Building2 className="w-6 h-6 text-blue-200" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-300 text-blue-950">
                  Direktori Nasional
                </span>
                <span className="text-blue-200 text-xs font-semibold">
                  {selectedMajelis === 'Semua' ? '14 Majelis Agama Buddha Anggota DPP WALUBI' : `Naungan Majelis ${selectedMajelis}`}
                </span>
                {isAdmin && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-blue-950">
                    Mode Pengaturan Admin
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight leading-snug">
                {selectedMajelis === 'Semua'
                  ? 'Direktori Rumah Ibadah & Vihara Majelis'
                  : `Direktori Rumah Ibadah Majelis ${selectedMajelis}`}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <>
                <button
                  onClick={openAddForm}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-400 hover:bg-blue-300 text-blue-950 font-extrabold text-xs transition-all shadow-sm active:scale-95 cursor-pointer"
                  title="Tambah Vihara atau Candi Baru ke Direktori"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Vihara</span>
                </button>
                <button
                  onClick={handleResetToDefault}
                  className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs transition-all cursor-pointer"
                  title="Muat ulang 65 Data Resmi Vihara ZFZ Kasogatan"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Muat 65 Resmi ZFZ</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white cursor-pointer"
              title="Tutup Direktori"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* GPS Location Bar & Status */}
        <div className="px-6 py-3 bg-blue-50/80 border-b border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleGetLocation}
              disabled={locating}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-2xs ${
                userLocation
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
              title="Gunakan sensor GPS perangkat Anda untuk mengurutkan vihara terdekat"
            >
              {locating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Mendeteksi Lokasi GPS...</span>
                </>
              ) : userLocation ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>GPS Aktif: Vihara Diurutkan Terdekat</span>
                </>
              ) : (
                <>
                  <LocateFixed className="w-3.5 h-3.5" />
                  <span>Cari Vihara Terdekat (Aktifkan GPS)</span>
                </>
              )}
            </button>

            {locationError && (
              <span className="text-[11px] text-red-600 font-medium">
                {locationError}
              </span>
            )}

            {adminActionMsg && (
              <span className="text-[11px] text-blue-700 font-bold flex items-center gap-1 animate-in fade-in">
                <Check className="w-3.5 h-3.5" />
                <span>{adminActionMsg}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <>
                <button
                  onClick={openAddForm}
                  className="sm:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah</span>
                </button>
                <button
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 font-bold text-xs transition-colors cursor-pointer"
                  title="Singkirkan / Kosongkan seluruh data vihara dari semua majelis"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Kosongkan Semua</span>
                </button>
              </>
            )}
            <span className="text-xs text-blue-900 font-bold">
              Total: {areaCounts.total} Rumah Ibadah
            </span>
          </div>
        </div>

        {/* PRIMARY FILTER BAR: Majelis, Pemisah Vihara Perkotaan & Vihara Desa */}
        <div className="px-6 py-2.5 bg-gradient-to-r from-amber-50/70 via-blue-50/40 to-emerald-50/70 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 flex-wrap">
            {/* Filter Majelis Dropdown */}
            <div className="flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span className="text-xs font-black text-gray-700">Majelis:</span>
              <select
                value={selectedMajelis}
                onChange={(e) => setSelectedMajelis(e.target.value)}
                className="px-2.5 py-1 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs max-w-[210px] truncate"
              >
                <option value="Semua">🏛️ Semua Majelis ({areaCounts.totalAll})</option>
                {OFFICIAL_14_MAJELIS.map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.code} — {m.name} ({countsByMajelis[m.code] || 0})
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Wilayah */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-gray-700 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-blue-700" />
                <span>Wilayah:</span>
              </span>
              <div className="inline-flex p-1 bg-white rounded-2xl border border-gray-300 shadow-2xs gap-1">
                <button
                  onClick={() => setSelectedAreaType('Semua')}
                  className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedAreaType === 'Semua'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <span>Semua</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${selectedAreaType === 'Semua' ? 'bg-white/25 text-white' : 'bg-gray-200 text-gray-700'}`}>
                    {areaCounts.total}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedAreaType('Perkotaan')}
                  className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedAreaType === 'Perkotaan'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Perkotaan</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${selectedAreaType === 'Perkotaan' ? 'bg-white/25 text-white' : 'bg-indigo-100 text-indigo-800'}`}>
                    {areaCounts.perkotaan}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedAreaType('Pedesaan')}
                  className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedAreaType === 'Pedesaan'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Trees className="w-3.5 h-3.5" />
                  <span>Vihara Desa</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${selectedAreaType === 'Pedesaan' ? 'bg-white/25 text-white' : 'bg-emerald-100 text-emerald-800'}`}>
                    {areaCounts.pedesaan}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Search */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama, kota, pimpinan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-gray-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Admin Form Drawer if open */}
        {isEditorOpen && (
          <div className="bg-blue-50/95 border-b border-blue-200 p-5 shrink-0 max-h-[58vh] overflow-y-auto animate-in slide-in-from-top-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black text-blue-950 flex items-center gap-2">
                <Settings className="w-4 h-4 text-blue-600" />
                <span>{editingViharaId ? 'Edit Data Rumah Ibadah & Vihara' : 'Tambah Rumah Ibadah / Vihara Baru'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="text-gray-500 hover:text-gray-800 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Nama Mandarin (中文名)</label>
                <input
                  type="text"
                  value={viharaForm.mandarinName}
                  onChange={(e) => setViharaForm({ ...viharaForm, mandarinName: e.target.value })}
                  placeholder="Contoh: 印尼雷藏寺 / 圓果雷藏寺"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold font-serif focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Nama Vihara Indonesia (印尼名) *</label>
                <input
                  type="text"
                  required
                  value={viharaForm.name}
                  onChange={(e) => setViharaForm({ ...viharaForm, name: e.target.value })}
                  placeholder="Contoh: Vihara Vajra Bumi Nusantara"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Kategori Wilayah (Pemisah Desa/Kota) *</label>
                <select
                  value={viharaForm.areaType}
                  onChange={(e) => setViharaForm({ ...viharaForm, areaType: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-black text-blue-900"
                >
                  <option value="Perkotaan">🏙️ Vihara Perkotaan (Urban)</option>
                  <option value="Pedesaan">🌾 Vihara Desa (Pedesaan / Rural)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Tingkatan / Tier</label>
                <select
                  value={viharaForm.tier}
                  onChange={(e) => setViharaForm({ ...viharaForm, tier: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-semibold"
                >
                  <option value="Vihara">Vihara</option>
                  <option value="Cetiya">Cetiya</option>
                  <option value="Klenteng / Bio">Klenteng / Bio</option>
                  <option value="Candi">Candi Buddhis</option>
                  <option value="Arama / Pusdiklat">Arama / Pusdiklat</option>
                  <option value="Leizangsi (雷藏寺)">Leizangsi (雷藏寺)</option>
                  <option value="Tang (堂)">Tang (堂)</option>
                  <option value="Tongxiuhui (同修會)">Tongxiuhui / Cetiya (同修會)</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Naungan Majelis WALUBI *</label>
                <select
                  value={viharaForm.majelis}
                  onChange={(e) => setViharaForm({ ...viharaForm, majelis: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold text-amber-900"
                >
                  {OFFICIAL_14_MAJELIS.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.code} — {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">堂主 / Pimpinan Vihara</label>
                <input
                  type="text"
                  value={viharaForm.leader}
                  onChange={(e) => setViharaForm({ ...viharaForm, leader: e.target.value })}
                  placeholder="Nama Tangzhu / Ketua Vihara"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Kota / Kabupaten *</label>
                <input
                  type="text"
                  required
                  value={viharaForm.city}
                  onChange={(e) => setViharaForm({ ...viharaForm, city: e.target.value })}
                  placeholder="Contoh: Tangerang / Semarang / Cilacap"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Provinsi *</label>
                <input
                  type="text"
                  required
                  value={viharaForm.province}
                  onChange={(e) => setViharaForm({ ...viharaForm, province: e.target.value })}
                  placeholder="Banten / Jawa Tengah / dll."
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Telepon</label>
                <input
                  type="text"
                  value={viharaForm.phone}
                  onChange={(e) => setViharaForm({ ...viharaForm, phone: e.target.value })}
                  placeholder="Contoh: 021-5919080"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Fax</label>
                <input
                  type="text"
                  value={viharaForm.fax}
                  onChange={(e) => setViharaForm({ ...viharaForm, fax: e.target.value })}
                  placeholder="Nomor Fax (opsional)"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={viharaForm.email}
                  onChange={(e) => setViharaForm({ ...viharaForm, email: e.target.value })}
                  placeholder="alamat@email.com"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">WhatsApp Pengurus</label>
                <input
                  type="text"
                  value={viharaForm.whatsapp}
                  onChange={(e) => setViharaForm({ ...viharaForm, whatsapp: e.target.value })}
                  placeholder="628123456789"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Alamat Lengkap</label>
                <input
                  type="text"
                  value={viharaForm.address}
                  onChange={(e) => setViharaForm({ ...viharaForm, address: e.target.value })}
                  placeholder="Jl. ... RT/RW ... Kelurahan ... Kecamatan ..."
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Catatan Khusus (Lahan, Surat, Renovasi)</label>
                <input
                  type="text"
                  value={viharaForm.note}
                  onChange={(e) => setViharaForm({ ...viharaForm, note: e.target.value })}
                  placeholder="Keterangan status vihara / tanah"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              {/* GPS Coordinates Group */}
              <div className="md:col-span-3 bg-white p-3 rounded-xl border border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-gray-800 flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-blue-600" />
                    <span>Koordinat GPS (Untuk Navigasi Google Maps & Deteksi Terdekat)</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleAutofillFormGps}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-800 font-bold text-[11px] cursor-pointer"
                  >
                    <LocateFixed className="w-3 h-3 text-blue-700" />
                    <span>Gunakan Koordinat GPS Saya Saat Ini</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 font-semibold mb-0.5">Latitude (Lintang)</label>
                    <input
                      type="text"
                      value={viharaForm.lat}
                      onChange={(e) => setViharaForm({ ...viharaForm, lat: e.target.value })}
                      placeholder="-6.2485"
                      className="w-full px-3 py-1.5 bg-gray-50 border border-gray-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-semibold mb-0.5">Longitude (Bujur)</label>
                    <input
                      type="text"
                      value={viharaForm.lng}
                      onChange={(e) => setViharaForm({ ...viharaForm, lng: e.target.value })}
                      placeholder="106.5872"
                      className="w-full px-3 py-1.5 bg-gray-50 border border-gray-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="md:col-span-3 flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingViharaId ? 'Simpan Perubahan' : 'Tambahkan ke Direktori'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Scrollable Vihara Cards List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {viharaList.length === 0 ? (
            <div className="text-center py-16 px-4 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-100 shadow-xs">
                <Building2 className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-1.5">
                Tidak Ada Rumah Ibadah Ditemukan
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed mb-5">
                {searchQuery
                  ? `Tidak ada vihara yang cocok dengan kata kunci "${searchQuery}". Coba kata kunci lain atau pilih Semua Wilayah.`
                  : 'Direktori vihara saat ini kosong. Klik tombol Reset Data Resmi di bawah untuk memuat 65 Vihara Resmi ZFZ Kasogatan.'}
              </p>
              {isAdmin && (
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={handleResetToDefault}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Muat 65 Vihara ZFZ Kasogatan</span>
                  </button>
                  <button
                    onClick={openAddForm}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs border border-gray-300 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Manual</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {viharaList.map((vihara, index) => {
                const mapsUrl = getGoogleMapsNavigationUrl(vihara);
                const isDesa = vihara.areaType === 'Pedesaan';
                const waNumber = vihara.whatsapp || (vihara.phone ? vihara.phone.replace(/[^0-9]/g, '') : null);
                const waUrl = waNumber && waNumber.length > 7
                  ? `https://wa.me/${waNumber.startsWith('0') ? '62' + waNumber.slice(1) : waNumber}?text=${encodeURIComponent(
                      `Namo Buddhaya, salam kebajikan dari umat WALUBI. Saya ingin bertanya mengenai jadwal kebaktian di ${vihara.name}.`
                    )}`
                  : null;

                return (
                  <div
                    key={vihara.id || `vih-${index}`}
                    className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                      isDesa
                        ? 'border-emerald-200/80 bg-gradient-to-br from-white via-emerald-50/20 to-white hover:border-emerald-400 hover:shadow-md'
                        : 'border-blue-200/80 bg-gradient-to-br from-white via-blue-50/20 to-white hover:border-blue-400 hover:shadow-md'
                    }`}
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {/* Area Badge: Desa vs Perkotaan */}
                          <span
                            className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 border ${
                              isDesa
                                ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                : 'bg-indigo-100 text-indigo-900 border-indigo-300'
                            }`}
                          >
                            {isDesa ? <Trees className="w-2.5 h-2.5 text-emerald-700" /> : <Building2 className="w-2.5 h-2.5 text-indigo-700" />}
                            <span>{isDesa ? '🌾 Vihara Desa' : '🏙️ Perkotaan'}</span>
                          </span>

                          {/* Tier Badge */}
                          {vihara.tier && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                              {vihara.tier}
                            </span>
                          )}

                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-900 border border-blue-200 flex items-center gap-1">
                            <Landmark className="w-2.5 h-2.5 text-blue-600" />
                            <span>{vihara.majelis || 'WALUBI'}</span>
                          </span>
                        </div>

                        {vihara.distance !== null && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <Compass className="w-3 h-3 text-emerald-600" />
                            <span>{vihara.distance} km</span>
                          </span>
                        )}
                      </div>

                      {/* Dual Names: Mandarin (Hanzi) & Indonesian */}
                      <div className="mb-2.5">
                        {vihara.mandarinName && (
                          <div className="font-serif text-lg sm:text-xl font-black text-amber-950 tracking-wider mb-0.5">
                            {vihara.mandarinName}
                          </div>
                        )}
                        <h3 className="text-base font-black text-gray-900 leading-snug">
                          {vihara.name}
                        </h3>
                      </div>

                      {/* Info rows */}
                      <div className="space-y-1.5 text-xs text-gray-600 mb-3">
                        {/* Tangzhu / Pimpinan */}
                        {vihara.leader && (
                          <div className="flex items-center gap-2 text-gray-800 bg-amber-50/70 p-1.5 rounded-lg border border-amber-100">
                            <User className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            <span className="font-bold text-amber-950">
                              {vihara.mandarinName ? '堂主 (Pimpinan): ' : 'Pimpinan / Pengurus: '}
                              <span className="font-semibold text-gray-900">{vihara.leader}</span>
                            </span>
                          </div>
                        )}

                        {/* Alamat Lengkap */}
                        <div className="flex items-start gap-2 pt-1">
                          <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                          <span className="line-clamp-2 text-gray-700">
                            {vihara.address} — <strong className="text-gray-900">{vihara.city}, {vihara.province}</strong>
                          </span>
                        </div>

                        {/* Kontak: Telp, Fax, Email */}
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px]">
                          {vihara.phone && (
                            <div className="flex items-center gap-1 text-gray-700">
                              <Phone className="w-3 h-3 text-blue-600 shrink-0" />
                              <a href={`tel:${vihara.phone}`} className="hover:underline font-semibold">
                                {vihara.phone}
                              </a>
                            </div>
                          )}

                          {vihara.fax && (
                            <div className="flex items-center gap-1 text-gray-600">
                              <Printer className="w-3 h-3 text-gray-500 shrink-0" />
                              <span>Fax: {vihara.fax}</span>
                            </div>
                          )}

                          {vihara.email && (
                            <div className="flex items-center gap-1 text-gray-700">
                              <Mail className="w-3 h-3 text-indigo-600 shrink-0" />
                              <a href={`mailto:${vihara.email}`} className="hover:underline font-medium text-indigo-700">
                                {vihara.email}
                              </a>
                            </div>
                          )}
                        </div>

                        {/* Catatan Khusus jika ada */}
                        {vihara.note && (
                          <div className="flex items-start gap-1.5 bg-yellow-50/80 p-2 rounded-xl border border-yellow-200 text-yellow-950 text-[11px] mt-1.5">
                            <FileText className="w-3 h-3 text-yellow-700 shrink-0 mt-0.5" />
                            <span><strong className="font-bold">Keterangan:</strong> {vihara.note}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-2xs"
                          title="Buka rute navigasi Google Maps"
                        >
                          <Navigation className="w-3 h-3" />
                          <span>Rute Maps</span>
                        </a>

                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300 transition-colors shadow-2xs"
                            title="Hubungi pengurus via WhatsApp"
                          >
                            <MessageCircle className="w-3 h-3 text-emerald-600" />
                            <span>WhatsApp</span>
                          </a>
                        )}

                        {vihara.email && (
                          <a
                            href={`mailto:${vihara.email}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold transition-colors"
                            title="Kirim email ke vihara"
                          >
                            <Mail className="w-3 h-3 text-gray-600" />
                            <span>Email</span>
                          </a>
                        )}
                      </div>

                      {isAdmin && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEditForm(vihara)}
                            className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors cursor-pointer"
                            title="Edit Data Vihara Ini"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(vihara.id, vihara.name)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                            title="Hapus Data Vihara Ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Note */}
        <div className="px-6 py-2.5 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-gray-500 font-medium shrink-0">
          <span>
            Direktori Resmi Rumah Ibadah 14 Majelis Agama Buddha se-Indonesia di bawah naungan DPP WALUBI • {areaCounts.totalAll} Total Terdaftar.
          </span>
          {isAdmin && (
            <button
              onClick={handleResetToDefault}
              className="text-blue-700 hover:text-blue-900 font-bold hover:underline cursor-pointer"
            >
              Muat 65 Data Resmi ZFZ Kasogatan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}