import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Compass,
  MapPin,
  Search,
  Navigation,
  Phone,
  MessageCircle,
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
  FileText,
  FileDown,
  FileSpreadsheet,
  ChevronDown,
  Download,
  Upload,
  Home,
  ChevronRight,
  Sparkles,
  Share2,
  X
} from 'lucide-react';
import {
  calculateDistanceKm,
  getGoogleMapsNavigationUrl,
  OFFICIAL_14_MAJELIS,
  matchesMajelis
} from '../data/viharaDirectoryData';
import { useAdmin } from '../context/AdminContext';
import { generateViharaDirectoryPdf, exportViharaDirectoryExcel } from '../utils/viharaPdfExport';
import ViharaImportModal from '../components/admin/ViharaImportModal';

// Klasifikasi Wilayah Pulau Nusantara se-Indonesia untuk Direktori Vihara
const VIHARA_ISLAND_REGIONS = [
  { id: 'all', name: 'Semua Wilayah' },
  { id: 'sumatera', name: 'Sumatera', filter: (v) => /sumatera|riau|jambi|lampung|babel|bangka|bengkulu|aceh/i.test(`${v.province || ''} ${v.city || ''} ${v.address || ''}`) },
  { id: 'jawa', name: 'Jawa', filter: (v) => /jawa|jakarta|dki|banten|yogyakarta|diy/i.test(`${v.province || ''} ${v.city || ''} ${v.address || ''}`) },
  { id: 'kalimantan', name: 'Kalimantan', filter: (v) => /kalimantan|kalsel|kalbar|kaltim|kalteng|kalut/i.test(`${v.province || ''} ${v.city || ''} ${v.address || ''}`) },
  { id: 'sulawesi', name: 'Sulawesi', filter: (v) => /sulawesi|sulut|sulsel|sulteng|sultra|gorontalo/i.test(`${v.province || ''} ${v.city || ''} ${v.address || ''}`) },
  { id: 'bali-nusa', name: 'Bali & Nusa', filter: (v) => /bali|nusa|ntb|ntt|lombok/i.test(`${v.province || ''} ${v.city || ''} ${v.address || ''}`) },
  { id: 'papua-maluku', name: 'Papua & Maluku', filter: (v) => /papua|maluku/i.test(`${v.province || ''} ${v.city || ''} ${v.address || ''}`) }
];

export default function ViharaPage({ onNavigate, params = {} }) {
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

  const [searchQuery, setSearchQuery] = useState(params.q || '');
  const [selectedAreaType, setSelectedAreaType] = useState(params.area || 'Semua'); // 'Semua' | 'Perkotaan' | 'Pedesaan'
  const [selectedMajelis, setSelectedMajelis] = useState(params.majelis || 'Semua');
  const [selectedIsland, setSelectedIsland] = useState('all'); // 'all' | 'sumatera' | 'jawa' | ...

  // GPS Location State
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [selectedMapVihara, setSelectedMapVihara] = useState(null);

  // Admin Notification Toast
  const [adminActionMsg, setAdminActionMsg] = useState('');

  // Export State (PDF & Excel)
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [pdfToast, setPdfToast] = useState('');
  const exportMenuRef = useRef(null);

  // Admin CRUD Editor Drawer State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingViharaId, setEditingViharaId] = useState(null);
  const [viharaForm, setViharaForm] = useState({
    mandarinName: '',
    name: '',
    tier: 'Vihara',
    type: 'Vihara',
    majelis: 'ZFZ Kasogatan',
    areaType: 'Perkotaan',
    province: '',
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

  // Calculate live counts per category
  const areaCounts = useMemo(() => {
    const list = Array.isArray(viharas) ? viharas : [];
    const majelisFiltered = selectedMajelis === 'Semua'
      ? list
      : list.filter((v) => matchesMajelis(v.majelis, selectedMajelis));

    return {
      total: majelisFiltered.length,
      perkotaan: majelisFiltered.filter((v) => v.areaType === 'Perkotaan').length,
      pedesaan: majelisFiltered.filter((v) => v.areaType === 'Pedesaan').length,
      totalAll: list.length
    };
  }, [viharas, selectedMajelis]);

  // Counts by Majelis
  const countsByMajelis = useMemo(() => {
    const counts = {};
    const list = Array.isArray(viharas) ? viharas : [];
    list.forEach((v) => {
      const code = v.majelis || 'Lainnya';
      counts[code] = (counts[code] || 0) + 1;
    });
    return counts;
  }, [viharas]);

  // Filter based on selected majelis
  const majelisFilteredViharas = useMemo(() => {
    const list = Array.isArray(viharas) ? viharas : [];
    if (selectedMajelis === 'Semua') return list;
    return list.filter((v) => matchesMajelis(v.majelis, selectedMajelis));
  }, [viharas, selectedMajelis]);

  // GPS Geolocation Handler
  const handleGetLocation = () => {
    if (userLocation) {
      setUserLocation(null);
      setLocationError('');
      return;
    }

    if (!navigator.geolocation) {
      setLocationError('Peramban Anda tidak mendukung deteksi GPS.');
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
        if (err.code === 1) {
          setLocationError('Izin akses lokasi ditolak oleh browser.');
        } else if (err.code === 2) {
          setLocationError('Lokasi tidak tersedia saat ini.');
        } else {
          setLocationError('Waktu permintaan lokasi GPS habis.');
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleUseCurrentLocationForForm = () => {
    if (userLocation) {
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

      // Filter Berdasarkan Wilayah Pulau Nusantara
      let matchIsland = true;
      if (selectedIsland !== 'all') {
        const islandObj = VIHARA_ISLAND_REGIONS.find((r) => r.id === selectedIsland);
        if (islandObj && islandObj.filter) {
          matchIsland = islandObj.filter(v);
        }
      }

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

      return matchArea && matchIsland && matchQuery;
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
  }, [majelisFilteredViharas, selectedAreaType, selectedIsland, searchQuery, userLocation]);

  // Close PDF Export Dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setIsExportMenuOpen(false);
      }
    }
    if (isExportMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isExportMenuOpen]);

  // Handle Export PDF
  const handleExportPdf = async (scope = 'filtered') => {
    setIsExportMenuOpen(false);
    setIsExportingPdf(true);
    setPdfToast('Sedang menyiapkan dokumen PDF Direktori...');

    try {
      let targetList = [];
      let majelisLabel = selectedMajelis;
      let areaLabel = selectedAreaType;

      if (scope === 'all') {
        targetList = Array.isArray(viharas) ? viharas : [];
        majelisLabel = 'Semua';
        areaLabel = 'Semua';
      } else if (scope === 'perkotaan') {
        const base = Array.isArray(viharas) ? viharas : [];
        targetList = base.filter((v) => v.areaType === 'Perkotaan');
        areaLabel = 'Perkotaan';
      } else if (scope === 'pedesaan') {
        const base = Array.isArray(viharas) ? viharas : [];
        targetList = base.filter((v) => v.areaType === 'Pedesaan');
        areaLabel = 'Pedesaan';
      } else {
        // scope === 'filtered'
        targetList = viharaList;
      }

      if (targetList.length === 0) {
        setPdfToast('Tidak ada data vihara untuk diekspor pada filter ini.');
        setTimeout(() => setPdfToast(''), 4000);
        setIsExportingPdf(false);
        return;
      }

      const result = await generateViharaDirectoryPdf({
        viharas: targetList,
        majelisFilter: majelisLabel,
        areaFilter: areaLabel,
        searchQuery: scope === 'filtered' ? searchQuery : '',
        isAdmin
      });

      setPdfToast(`PDF berhasil diunduh (${result.totalCount} rumah ibadah, ${result.totalPages} halaman)!`);
      setTimeout(() => setPdfToast(''), 5000);
    } catch (err) {
      console.error('Gagal mengekspor PDF Direktori:', err);
      setPdfToast(`Gagal mengekspor PDF: ${err.message || 'Kesalahan sistem'}`);
      setTimeout(() => setPdfToast(''), 5000);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Handle Export Excel (.xlsx)
  const handleExportExcel = async (scope = 'filtered') => {
    setIsExportMenuOpen(false);
    setIsExportingExcel(true);
    setPdfToast('Menyiapkan file spreadsheet Excel (.xlsx)...');

    try {
      let targetList = [];
      let majelisLabel = selectedMajelis;
      let areaLabel = selectedAreaType;
      let islandLabel = selectedIsland !== 'all' ? (VIHARA_ISLAND_REGIONS.find((r) => r.id === selectedIsland)?.name || selectedIsland) : 'Semua';

      if (scope === 'all') {
        targetList = Array.isArray(viharas) ? viharas : [];
        majelisLabel = 'Semua';
        areaLabel = 'Semua';
        islandLabel = 'Semua';
      } else if (scope === 'perkotaan') {
        const base = Array.isArray(viharas) ? viharas : [];
        targetList = base.filter((v) => v.areaType === 'Perkotaan');
        areaLabel = 'Perkotaan';
      } else if (scope === 'pedesaan') {
        const base = Array.isArray(viharas) ? viharas : [];
        targetList = base.filter((v) => v.areaType === 'Pedesaan');
        areaLabel = 'Pedesaan';
      } else {
        // scope === 'filtered'
        targetList = viharaList;
      }

      if (targetList.length === 0) {
        setPdfToast('Tidak ada data vihara untuk diekspor pada pilihan ini.');
        setTimeout(() => setPdfToast(''), 4000);
        setIsExportingExcel(false);
        return;
      }

      const result = await exportViharaDirectoryExcel({
        viharas: targetList,
        majelisFilter: majelisLabel,
        areaFilter: areaLabel,
        islandFilter: islandLabel
      });

      setPdfToast(`Excel berhasil diunduh (${result.count} data rumah ibadah)!`);
      setTimeout(() => setPdfToast(''), 5000);
    } catch (err) {
      console.error('Gagal mengekspor Excel Direktori:', err);
      setPdfToast(`Gagal mengekspor Excel: ${err.message || 'Kesalahan sistem'}`);
      setTimeout(() => setPdfToast(''), 5000);
    } finally {
      setIsExportingExcel(false);
    }
  };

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

  return (
    <div className="min-h-screen bg-slate-50 pt-20 pb-20 font-sans text-slate-800">
      
      {/* 1. BREADCRUMBS */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <button
              onClick={() => onNavigate && onNavigate('home')}
              className="hover:text-blue-900 flex items-center gap-1 transition"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-blue-900 font-bold">Direktori Rumah Ibadah & Vihara Majelis</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* 2. FULL-PAGE HEADER BANNER (Hanya dapat dilihat oleh Admin) */}
        {isAdmin && (
          <div className="rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-950 text-white p-6 sm:p-8 shadow-xl border border-blue-800 relative overflow-hidden">
            {/* Subtle Buddhist Lotus Watermark */}
            <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-10 pointer-events-none">
              <Building2 className="w-96 h-96 text-white" />
            </div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner shrink-0">
                  <Building2 className="w-8 h-8 text-blue-300" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-300 text-blue-950 shadow-sm">
                      Direktori Nasional
                    </span>
                    <span className="text-blue-200 text-xs font-semibold">
                      {selectedMajelis === 'Semua' ? '14 Majelis Agama Buddha Anggota DPP WALUBI' : `Naungan Majelis ${selectedMajelis}`}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-400 text-blue-950">
                      Mode Pengaturan Admin
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight text-white">
                    {selectedMajelis === 'Semua'
                      ? 'Direktori Rumah Ibadah & Vihara Majelis'
                      : `Direktori Rumah Ibadah Majelis ${selectedMajelis}`}
                  </h1>
                  <p className="mt-2 text-xs sm:text-sm text-blue-200 max-w-2xl leading-relaxed">
                    Pusat informasi dan navigasi GPS seluruh Rumah Ibadah, Candi, Vihara, dan Cetiya di bawah naungan 14 Majelis Anggota DPP WALUBI se-Indonesia.
                  </p>
                </div>
              </div>

              {/* Header Action Buttons (Ekspor PDF + Admin controls) */}
              <div className="flex items-center gap-2.5 flex-wrap shrink-0">
                <button
                  type="button"
                  onClick={() => handleExportPdf('filtered')}
                  disabled={isExportingPdf}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs transition-all shadow-sm active:scale-95 cursor-pointer backdrop-blur-sm border border-white/20"
                  title="Ekspor PDF Dokumen Direktori Vihara"
                >
                  {isExportingPdf ? (
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                  ) : (
                    <FileDown className="w-4 h-4 text-amber-300" />
                  )}
                  <span>Ekspor PDF ({viharaList.length})</span>
                </button>

                <button
                  onClick={openAddForm}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-400 hover:bg-blue-300 text-blue-950 font-black text-xs transition-all shadow-md active:scale-95 cursor-pointer"
                  title="Tambah Vihara atau Candi Baru ke Direktori"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Vihara</span>
                </button>
                <button
                  onClick={() => setIsImportModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs transition-all shadow-md active:scale-95 cursor-pointer"
                  title="Impor data vihara dari file Excel (.xlsx / .xls), CSV, atau JSON"
                >
                  <Upload className="w-4 h-4" />
                  <span>Impor Data Vihara</span>
                </button>
                <button
                  onClick={handleResetToDefault}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs transition-all cursor-pointer backdrop-blur-sm"
                  title="Muat ulang 65 Data Resmi Vihara ZFZ Kasogatan"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Muat 65 Resmi ZFZ</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. CONTROL & GPS TOOLBAR */}
        <div className={`bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isAdmin ? 'mt-6' : 'mt-2'}`}>
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleGetLocation}
              disabled={locating}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-sm active:scale-95 ${
                userLocation
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-blue-900 text-white hover:bg-blue-950'
              }`}
              title="Gunakan sensor GPS perangkat Anda untuk mengurutkan vihara terdekat"
            >
              {locating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Mendeteksi Lokasi GPS Anda...</span>
                </>
              ) : userLocation ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>GPS Aktif: Vihara Diurutkan Terdekat</span>
                </>
              ) : (
                <>
                  <LocateFixed className="w-4 h-4" />
                  <span>Cari Vihara Terdekat (Aktifkan GPS)</span>
                </>
              )}
            </button>

            {locationError && (
              <span className="text-xs text-red-600 font-semibold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {locationError}
              </span>
            )}

            {adminActionMsg && (
              <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 animate-in fade-in bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{adminActionMsg}</span>
              </span>
            )}

            {pdfToast && (
              <span className={`text-xs font-bold flex items-center gap-1.5 animate-in fade-in px-3 py-1 rounded-lg border ${
                pdfToast.includes('Gagal') || pdfToast.includes('Tidak ada')
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}>
                {isExportingPdf ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                ) : (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                )}
                <span>{pdfToast}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Menu Ekspor Dokumen Resmi (PDF & Excel) */}
            <div className="relative inline-block text-left" ref={exportMenuRef}>
              <button
                type="button"
                onClick={() => setIsExportMenuOpen((prev) => !prev)}
                disabled={isExportingPdf || isExportingExcel}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold text-xs shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                title="Buka menu opsi ekspor dokumen Direktori Vihara (PDF & Excel)"
              >
                {isExportingPdf || isExportingExcel ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>{isExportingExcel ? 'Menyiapkan Excel...' : 'Menyiapkan PDF...'}</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-4 h-4 text-white" />
                    <span>Menu Ekspor Dokumen</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-white/80 transition-transform duration-200 ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                  </>
                )}
              </button>

              {/* Dropdown Menu Popup */}
              {isExportMenuOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white shadow-2xl border border-slate-200 py-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  {/* SPREADSHEET EXCEL */}
                  <div className="px-3.5 py-1.5 border-b border-slate-100 mb-1 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Format Spreadsheet Excel</span>
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      .XLSX 1-Klik
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleExportExcel('filtered')}
                    className="w-full text-left px-3.5 py-2 hover:bg-emerald-50/60 flex items-start gap-2.5 transition group cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 group-hover:text-emerald-800">
                        Ekspor Excel Sesuai Filter Saat Ini
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {viharaList.length} rumah ibadah terfilter
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportExcel('all')}
                    className="w-full text-left px-3.5 py-2 hover:bg-emerald-50/60 flex items-start gap-2.5 transition group cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                      <Building2 className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 group-hover:text-emerald-800">
                        Ekspor Excel Seluruh Nasional
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Semua {areaCounts.totalAll} rumah ibadah 14 majelis
                      </p>
                    </div>
                  </button>

                  {/* DOKUMEN CETAK RESMI PDF */}
                  <div className="my-1.5 border-t border-slate-100 pt-1.5 px-3.5 pb-1 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <FileDown className="w-3.5 h-3.5 text-red-600" />
                      <span>Format Cetak Resmi WALUBI</span>
                    </span>
                    <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                      A4 Landscape
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleExportPdf('filtered')}
                    className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-start gap-2.5 transition group cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                      <FileDown className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 group-hover:text-red-700">
                        Ekspor PDF Sesuai Filter
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {viharaList.length} rumah ibadah
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportPdf('all')}
                    className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-start gap-2.5 transition group cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                      <Building2 className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 group-hover:text-blue-700">
                        Ekspor PDF Seluruh Nasional
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Semua {areaCounts.totalAll} rumah ibadah
                      </p>
                    </div>
                  </button>

                  <div className="my-1 border-t border-slate-100"></div>

                  <button
                    type="button"
                    onClick={() => handleExportPdf('perkotaan')}
                    className="w-full text-left px-3.5 py-1.5 hover:bg-slate-50 flex items-center gap-2.5 transition text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full bg-blue-500 ml-2 shrink-0"></span>
                    <span>Khusus Vihara Perkotaan (PDF: {areaCounts.perkotaan})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportPdf('pedesaan')}
                    className="w-full text-left px-3.5 py-1.5 hover:bg-slate-50 flex items-center gap-2.5 transition text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500 ml-2 shrink-0"></span>
                    <span>Khusus Vihara Pedesaan (PDF: {areaCounts.pedesaan})</span>
                  </button>
                </div>
              )}
            </div>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-300 transition cursor-pointer"
                  title="Impor data vihara dari file Excel (.xlsx / .xls), CSV, atau JSON"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Impor Data Vihara</span>
                </button>

                <button
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs border border-red-200 transition cursor-pointer"
                  title="Singkirkan / Kosongkan seluruh data vihara dari semua majelis"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Kosongkan Semua</span>
                </button>
              </>
            )}
            <span className="text-xs text-blue-950 font-black bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-200">
              Total: {areaCounts.total} Rumah Ibadah
            </span>
          </div>
        </div>

        {/* 4. PRIMARY FILTER BAR: Majelis, Pemisah Vihara Perkotaan & Vihara Desa, Search */}
        <div className="mt-4 bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            {/* Filter Majelis Dropdown */}
            <div className="flex items-center gap-2">
              <Landmark className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="text-xs font-black text-slate-700 uppercase tracking-wider">Majelis:</span>
              <select
                value={selectedMajelis}
                onChange={(e) => setSelectedMajelis(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm max-w-[260px] truncate"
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
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1">
                <Compass className="w-4 h-4 text-blue-700" />
                <span>Wilayah:</span>
              </span>
              <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 shadow-inner gap-1">
                <button
                  onClick={() => setSelectedAreaType('Semua')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedAreaType === 'Semua'
                      ? 'bg-blue-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                  }`}
                >
                  <span>Semua</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${selectedAreaType === 'Semua' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                    {areaCounts.total}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedAreaType('Perkotaan')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedAreaType === 'Perkotaan'
                      ? 'bg-indigo-700 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Perkotaan</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${selectedAreaType === 'Perkotaan' ? 'bg-white/20 text-white' : 'bg-indigo-100 text-indigo-900'}`}>
                    {areaCounts.perkotaan}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedAreaType('Pedesaan')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedAreaType === 'Pedesaan'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                  }`}
                >
                  <Trees className="w-3.5 h-3.5" />
                  <span>Vihara Desa</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${selectedAreaType === 'Pedesaan' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-900'}`}>
                    {areaCounts.pedesaan}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama, kota, pimpinan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            />
          </div>
        </div>

        {/* 4b. Filter Cepat Berdasarkan Pulau Nusantara */}
        <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5 scrollbar-none">
          <div className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-slate-500 uppercase tracking-wider pl-1 pr-2 border-r border-slate-200 shrink-0">
            <Compass className="w-3.5 h-3.5 text-red-600" />
            <span>Pulau:</span>
          </div>
          {VIHARA_ISLAND_REGIONS.map((island) => {
            const isActive = selectedIsland === island.id;
            const count = (Array.isArray(viharas) ? viharas : []).filter((v) => (island.id === 'all' ? true : island.filter ? island.filter(v) : true)).length;
            return (
              <button
                key={`vihara-island-${island.id}`}
                type="button"
                onClick={() => setSelectedIsland(island.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                  isActive
                    ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-sm ring-2 ring-red-600/30'
                    : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                }`}
              >
                <span>{island.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                    isActive ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 5. ADMIN FORM DRAWER */}
        {isEditorOpen && (
          <div className="mt-4 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border-2 border-blue-400 animate-in slide-in-from-top-3">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200">
              <h3 className="text-base font-black text-blue-950 flex items-center gap-2">
                <Settings className="w-5 h-5 text-blue-600" />
                <span>{editingViharaId ? 'Edit Data Rumah Ibadah & Vihara' : 'Tambah Rumah Ibadah / Vihara Baru'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Mandarin (中文名)</label>
                <input
                  type="text"
                  value={viharaForm.mandarinName}
                  onChange={(e) => setViharaForm({ ...viharaForm, mandarinName: e.target.value })}
                  placeholder="Contoh: 印尼雷藏寺 / 圓果雷藏寺"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold font-serif focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Vihara Indonesia (印尼名) *</label>
                <input
                  type="text"
                  required
                  value={viharaForm.name}
                  onChange={(e) => setViharaForm({ ...viharaForm, name: e.target.value })}
                  placeholder="Contoh: Vihara Vajra Bumi Nusantara"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Kategori Wilayah (Pemisah Desa/Kota) *</label>
                <select
                  value={viharaForm.areaType}
                  onChange={(e) => setViharaForm({ ...viharaForm, areaType: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-black text-blue-900"
                >
                  <option value="Perkotaan">🏙️ Vihara Perkotaan (Urban)</option>
                  <option value="Pedesaan">🌾 Vihara Desa (Pedesaan / Rural)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Tingkatan / Tier</label>
                <select
                  value={viharaForm.tier}
                  onChange={(e) => setViharaForm({ ...viharaForm, tier: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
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
                <label className="block font-bold text-slate-700 mb-1">Naungan Majelis WALUBI *</label>
                <select
                  value={viharaForm.majelis}
                  onChange={(e) => setViharaForm({ ...viharaForm, majelis: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-amber-900"
                >
                  {OFFICIAL_14_MAJELIS.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.code} — {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">堂主 / Pimpinan Vihara</label>
                <input
                  type="text"
                  value={viharaForm.leader}
                  onChange={(e) => setViharaForm({ ...viharaForm, leader: e.target.value })}
                  placeholder="Nama Tangzhu / Ketua Vihara"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Kota / Kabupaten *</label>
                <input
                  type="text"
                  required
                  value={viharaForm.city}
                  onChange={(e) => setViharaForm({ ...viharaForm, city: e.target.value })}
                  placeholder="Contoh: Tangerang / Semarang / Cilacap"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Provinsi *</label>
                <input
                  type="text"
                  required
                  value={viharaForm.province}
                  onChange={(e) => setViharaForm({ ...viharaForm, province: e.target.value })}
                  placeholder="Banten / Jawa Tengah / dll."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Telepon</label>
                <input
                  type="text"
                  value={viharaForm.phone}
                  onChange={(e) => setViharaForm({ ...viharaForm, phone: e.target.value })}
                  placeholder="Contoh: 021-5919080"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Fax</label>
                <input
                  type="text"
                  value={viharaForm.fax}
                  onChange={(e) => setViharaForm({ ...viharaForm, fax: e.target.value })}
                  placeholder="Nomor Fax (opsional)"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={viharaForm.email}
                  onChange={(e) => setViharaForm({ ...viharaForm, email: e.target.value })}
                  placeholder="alamat@email.com"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">WhatsApp Pengurus</label>
                <input
                  type="text"
                  value={viharaForm.whatsapp}
                  onChange={(e) => setViharaForm({ ...viharaForm, whatsapp: e.target.value })}
                  placeholder="628123456789"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Alamat Lengkap</label>
                <input
                  type="text"
                  value={viharaForm.address}
                  onChange={(e) => setViharaForm({ ...viharaForm, address: e.target.value })}
                  placeholder="Jl. ... RT/RW ... Kelurahan ... Kecamatan ..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Catatan Khusus (Lahan, Surat, Renovasi)</label>
                <input
                  type="text"
                  value={viharaForm.note}
                  onChange={(e) => setViharaForm({ ...viharaForm, note: e.target.value })}
                  placeholder="Contoh: Tanah Hibah / Vihara Dayak"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="md:col-span-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-800">Koordinat Navigasi GPS Google Maps</span>
                  <button
                    type="button"
                    onClick={handleUseCurrentLocationForForm}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-900 font-bold text-[11px] cursor-pointer transition"
                  >
                    <LocateFixed className="w-3.5 h-3.5 text-blue-700" />
                    <span>Gunakan Koordinat GPS Saya Saat Ini</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Latitude (Lintang)</label>
                    <input
                      type="text"
                      value={viharaForm.lat}
                      onChange={(e) => setViharaForm({ ...viharaForm, lat: e.target.value })}
                      placeholder="-6.2485"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Longitude (Bujur)</label>
                    <input
                      type="text"
                      value={viharaForm.lng}
                      onChange={(e) => setViharaForm({ ...viharaForm, lng: e.target.value })}
                      placeholder="106.5872"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="md:col-span-3 flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold shadow-md transition cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingViharaId ? 'Simpan Perubahan' : 'Tambahkan ke Direktori'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 6. VIHARA CARDS GRID */}
        <div className="mt-6">
          {viharaList.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-lg mx-auto shadow-sm">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-100 shadow-sm">
                <Building2 className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                Tidak Ada Rumah Ibadah Ditemukan
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed mb-6">
                {searchQuery
                  ? `Tidak ada vihara yang cocok dengan kata kunci "${searchQuery}". Coba kata kunci lain atau pilih Semua Wilayah.`
                  : 'Direktori vihara saat ini kosong. Klik tombol di bawah untuk memuat 65 Vihara Resmi ZFZ Kasogatan.'}
              </p>
              {isAdmin && (
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={handleResetToDefault}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs shadow transition cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Muat 65 Vihara ZFZ Kasogatan</span>
                  </button>
                  <button
                    onClick={openAddForm}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-300 transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Manual</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {viharaList.map((vihara, index) => {
                const mapsUrl = getGoogleMapsNavigationUrl(vihara);
                const isDesa = vihara.areaType === 'Pedesaan';
                const waNumber = vihara.whatsapp || (isAdmin && vihara.phone ? vihara.phone.replace(/[^0-9]/g, '') : null);
                const waUrl = waNumber && waNumber.length > 7
                  ? `https://wa.me/${waNumber.startsWith('0') ? '62' + waNumber.slice(1) : waNumber}?text=${encodeURIComponent(
                      `Namo Buddhaya, salam kebajikan dari umat WALUBI. Saya ingin bertanya mengenai jadwal kebaktian di ${vihara.name}.`
                    )}`
                  : null;

                return (
                  <div
                    key={vihara.id || `vih-${index}`}
                    className={`p-6 rounded-3xl border transition-all duration-200 flex flex-col justify-between shadow-sm hover:shadow-md bg-white ${
                      isDesa
                        ? 'border-emerald-200 hover:border-emerald-400'
                        : 'border-blue-200 hover:border-blue-400'
                    }`}
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Area Badge: Desa vs Perkotaan */}
                          <span
                            className={`text-[10px] font-black uppercase px-3 py-1 rounded-full flex items-center gap-1.5 border ${
                              isDesa
                                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                                : 'bg-indigo-50 text-indigo-900 border-indigo-200'
                            }`}
                          >
                            {isDesa ? <Trees className="w-3 h-3 text-emerald-700" /> : <Building2 className="w-3 h-3 text-indigo-700" />}
                            <span>{isDesa ? '🌾 Vihara Desa' : '🏙️ Perkotaan'}</span>
                          </span>

                          {/* Tier Badge */}
                          {vihara.tier && (
                            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                              {vihara.tier}
                            </span>
                          )}

                          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-900 border border-blue-200 flex items-center gap-1">
                            <Landmark className="w-3 h-3 text-blue-600" />
                            <span>{vihara.majelis || 'WALUBI'}</span>
                          </span>
                        </div>

                        {vihara.distance !== null && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-black px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-sm animate-pulse">
                            <Compass className="w-3.5 h-3.5 text-emerald-700" />
                            <span>{vihara.distance} km</span>
                          </span>
                        )}
                      </div>

                      {/* Dual Names: Mandarin (Hanzi) & Indonesian */}
                      <div className="mb-3">
                        {vihara.mandarinName && (
                          <div className="font-serif text-xl sm:text-2xl font-black text-amber-950 tracking-wider mb-1">
                            {vihara.mandarinName}
                          </div>
                        )}
                        <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                          {vihara.name}
                        </h3>
                      </div>

                      {/* Info rows */}
                      <div className="space-y-2 text-xs text-slate-600 mb-4">
                        {/* Tangzhu / Pimpinan */}
                        {vihara.leader && (
                          <div className="flex items-center gap-2 text-slate-800 bg-amber-50/80 p-2 rounded-xl border border-amber-200">
                            <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 font-bold text-[10px]">
                              堂
                            </div>
                            <span className="font-bold text-amber-950">
                              {vihara.mandarinName ? '堂主 (Pimpinan): ' : 'Pimpinan / Pengurus: '}
                              <span className="font-semibold text-slate-900">{vihara.leader}</span>
                            </span>
                          </div>
                        )}

                        {/* Alamat Lengkap */}
                        <div className="flex items-start gap-2 pt-1">
                          <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                          <span className="line-clamp-2 text-slate-700 leading-relaxed">
                            {vihara.address} — <strong className="text-slate-900">{vihara.city}, {vihara.province}</strong>
                          </span>
                        </div>

                        {/* Kontak: Telp, Fax, Email (Hanya dapat dilihat oleh Admin) */}
                        {isAdmin && (vihara.phone || vihara.fax || vihara.email) && (
                          <div className="flex flex-wrap items-center gap-3.5 pt-1 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                            {vihara.phone && (
                              <div className="flex items-center gap-1.5 text-slate-700">
                                <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                <a href={`tel:${vihara.phone}`} className="hover:underline font-bold text-blue-900">
                                  {vihara.phone}
                                </a>
                              </div>
                            )}

                            {vihara.fax && (
                              <div className="flex items-center gap-1.5 text-slate-500">
                                <Printer className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>Fax: {vihara.fax}</span>
                              </div>
                            )}

                            {vihara.email && (
                              <div className="flex items-center gap-1.5 text-slate-700">
                                <Mail className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                                <a href={`mailto:${vihara.email}`} className="hover:underline font-medium text-indigo-700">
                                  {vihara.email}
                                </a>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Catatan Khusus jika ada */}
                        {vihara.note && (
                          <div className="flex items-start gap-2 bg-amber-50/70 p-2.5 rounded-xl border border-amber-200 text-amber-950 text-xs mt-2">
                            <FileText className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                            <span><strong className="font-bold">Keterangan:</strong> {vihara.note}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-bold transition shadow-sm"
                          title="Buka rute navigasi Google Maps"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>Rute Maps</span>
                        </a>

                        {vihara.coordinates?.lat && vihara.coordinates?.lng && (
                          <button
                            type="button"
                            onClick={() => setSelectedMapVihara(vihara)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition shadow-xs cursor-pointer"
                            title="Tampilkan peta interaktif OpenStreetMap"
                          >
                            <MapPin className="w-3.5 h-3.5 text-red-600" />
                            <span>Peta</span>
                          </button>
                        )}

                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300 transition shadow-sm"
                            title="Hubungi pengurus via WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                            <span>WhatsApp</span>
                          </a>
                        )}

                        {/* Tombol Email (Hanya dapat dilihat oleh Admin) */}
                        {isAdmin && vihara.email && (
                          <a
                            href={`mailto:${vihara.email}`}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                            title="Kirim email ke vihara (Admin)"
                          >
                            <Mail className="w-3.5 h-3.5 text-slate-500" />
                            <span>Email</span>
                          </a>
                        )}
                      </div>

                      {isAdmin && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => openEditForm(vihara)}
                            className="p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 transition cursor-pointer"
                            title="Edit Data Vihara Ini"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(vihara.id, vihara.name)}
                            className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition cursor-pointer"
                            title="Hapus Data Vihara Ini"
                          >
                            <Trash2 className="w-4 h-4" />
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

        {/* 7. FOOTER NOTE */}
        <div className="mt-8 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 shadow-sm">
          <span>
            Direktori Resmi Rumah Ibadah 14 Majelis Agama Buddha se-Indonesia di bawah naungan DPP WALUBI • {areaCounts.totalAll} Total Terdaftar.
          </span>
          {isAdmin && (
            <button
              onClick={handleResetToDefault}
              className="text-blue-900 hover:text-blue-950 font-bold hover:underline cursor-pointer"
            >
              Muat 65 Data Resmi ZFZ Kasogatan
            </button>
          )}
        </div>

      </div>

      {/* 8. MODAL IMPOR DATA VIHARA */}
      <ViharaImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={(count, mode) => {
          setAdminActionMsg(`Berhasil mengimpor ${count} data vihara (${mode === 'append' ? 'ditambahkan' : 'diganti'}).`);
          setTimeout(() => setAdminActionMsg(''), 5000);
        }}
      />

      {/* 9. MODAL PETA INTERAKTIF OPENSTREETMAP */}
      {selectedMapVihara && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-gray-100 flex flex-col">
            <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-900 to-indigo-950 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">Peta Lokasi Vihara / Rumah Ibadah</span>
                <h3 className="text-base sm:text-lg font-black">{selectedMapVihara.name}</h3>
                {selectedMapVihara.mandarinName && (
                  <p className="text-xs text-amber-200">{selectedMapVihara.mandarinName}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedMapVihara(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Embedded OpenStreetMap */}
            <div className="h-72 sm:h-80 w-full bg-slate-100 relative">
              <iframe
                title={`Peta Lokasi ${selectedMapVihara.name}`}
                sandbox="allow-scripts allow-same-origin allow-popups"
                width="100%"
                height="100%"
                className="border-0"
                loading="lazy"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(selectedMapVihara.coordinates.lng) - 0.01}%2C${Number(selectedMapVihara.coordinates.lat) - 0.01}%2C${Number(selectedMapVihara.coordinates.lng) + 0.01}%2C${Number(selectedMapVihara.coordinates.lat) + 0.01}&layer=mapnik&marker=${selectedMapVihara.coordinates.lat}%2C${selectedMapVihara.coordinates.lng}`}
              />
            </div>

            <div className="p-4 sm:p-5 space-y-3 bg-white">
              <div className="text-xs text-gray-600 space-y-1">
                <p><strong>Alamat:</strong> {selectedMapVihara.address || '-'}</p>
                <p><strong>Kota / Provinsi:</strong> {selectedMapVihara.city || '-'}, {selectedMapVihara.province || '-'}</p>
                <p className="font-mono text-[11px] text-gray-500">
                  Koordinat GPS: {selectedMapVihara.coordinates.lat}, {selectedMapVihara.coordinates.lng}
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-gray-100">
                <a
                  href={getGoogleMapsNavigationUrl(selectedMapVihara)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Buka di Google Maps</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedMapVihara(null)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
