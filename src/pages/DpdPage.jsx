import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Search,
  UserCheck,
  ShieldCheck,
  Home,
  ChevronRight,
  PlusCircle,
  Newspaper,
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  X,
  Lock,
  AlertCircle,
  ShieldAlert,
  Settings,
  Plus,
  User,
  Camera,
  Loader2,
  Download,
  FileSpreadsheet,
  FileText,
  Navigation,
  Phone,
  ExternalLink,
  Compass
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { uploadFile } from '../utils/fileUploadHelper';
import { getOfficialDpdPhoto, enrichDpdListWithOfficialPhotos } from '../data/dpdLeaderPhotos';
import { exportDpdDirectoryPdf, exportDpdDirectoryExcel } from '../utils/dpdExportHelper';
import DpdArticlesModal from '../components/DpdArticlesModal';
import QuickArticleModal from '../components/admin/QuickArticleModal';
import AdminLoginModal from '../components/admin/AdminLoginModal';
import DpdSettingsModal from '../components/admin/DpdSettingsModal';
import IndonesiaMap from '../components/common/IndonesiaMap';
import ScrollReveal from '../components/common/ScrollReveal';
import { getLeaderInitials } from '../utils/leaderInitials';

function InstagramIcon({ className = "w-3.5 h-3.5 fill-current" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  );
}

// Komponen Kolom Foto Ketua DPD WALUBI dengan Sudut Curve Elegan (rounded-2xl)
export function DpdLeaderPhoto({
  src,
  name = '',
  province = '',
  canUpload = true,
  onUpload,
  isUploading = false,
  className = ''
}) {
  const [imgError, setImgError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const initials = getLeaderInitials(name, 'DPD');
  const officialFallback = getOfficialDpdPhoto(province, name);
  const activeSrc = !imgError ? (src || officialFallback) : null;

  // Reset status error jika src foto diperbarui
  useEffect(() => {
    setImgError(false);
    setIsLoaded(false);
  }, [src]);

  const hasPhoto = Boolean(activeSrc);

  return (
    <div
      className={`relative shrink-0 w-20 sm:w-24 h-26 sm:h-30 rounded-2xl overflow-hidden border-2 border-red-200/90 hover:border-red-400 bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 flex items-center justify-center transition-all group shadow-xs ${className}`}
      title={`Ketua DPD: ${name || province}`}
    >
      {/* Skeleton Shimmer Loading Placeholder (Opsi C) */}
      {hasPhoto && !isLoaded && (
        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse z-10 flex items-center justify-center">
          <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
        </div>
      )}

      {hasPhoto ? (
        <img
          src={activeSrc}
          alt={name || `Ketua DPD ${province}`}
          onLoad={() => setIsLoaded(true)}
          onError={() => setImgError(true)}
          className={`w-full h-full object-cover object-top transition-all duration-500 group-hover:scale-105 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          loading="lazy"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-1 text-center select-none relative">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/95 shadow-2xs flex items-center justify-center font-black text-xs text-gray-800 border border-white/80 shrink-0">
            {initials}
          </div>
          <div className="flex items-center justify-center opacity-40 mt-1">
            <User className="w-3.5 h-3.5 text-gray-700" />
          </div>
          <span className="absolute bottom-1 inset-x-1 text-[8px] font-black uppercase text-center tracking-wider py-0.5 rounded-md bg-white/90 backdrop-blur-xs text-red-700 shadow-2xs border border-white/70 truncate">
            KETUA DPD
          </span>
        </div>
      )}

      {/* Upload Kontrol & Input untuk Administrator / Pengurus DPD */}
      {canUpload && (
        <>
          <input
            type="file"
            accept="image/*"
            disabled={isUploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && onUpload) {
                onUpload(file);
              }
              e.target.value = '';
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-30 disabled:cursor-not-allowed"
            title={`Klik untuk mengunggah / mengganti foto Ketua DPD ${province}`}
          />

          <div
            className={`absolute inset-0 bg-black/60 backdrop-blur-2xs opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity z-20 p-1 text-center pointer-events-none ${
              isUploading ? '!opacity-100' : ''
            }`}
          >
            {isUploading ? (
              <div className="flex flex-col items-center gap-1">
                <Loader2 className="w-5 h-5 animate-spin text-amber-300" />
                <span className="text-[9px] font-bold text-amber-200 leading-tight">Mengunggah...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-0.5">
                <div className="w-6 h-6 rounded-full bg-red-600 flex items-center justify-center shadow-md">
                  <Camera className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-[9px] font-black text-white leading-tight">Ganti Foto</span>
                <span className="text-[7px] text-amber-200">Klik di sini</span>
              </div>
            )}
          </div>

          {!isUploading && (
            <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white/95 text-red-600 shadow-xs flex items-center justify-center pointer-events-none z-20 border border-gray-200">
              <Camera className="w-3 h-3 text-red-600" />
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Navigasi Klasifikasi Pulau se-Indonesia (Opsi A)
const ISLAND_REGIONS = [
  { id: 'all', name: 'Semua Wilayah' },
  { id: 'sumatera', name: 'Sumatera', filter: (d) => /sumatera|riau|jambi|lampung|babel|bangka/i.test(d.province) },
  { id: 'jawa', name: 'Jawa', filter: (d) => /jawa|jakarta|dki|banten|yogyakarta|diy/i.test(d.province) },
  { id: 'kalimantan', name: 'Kalimantan', filter: (d) => /kalimantan|kalsel|kalbar|kaltim/i.test(d.province) },
  { id: 'sulawesi', name: 'Sulawesi', filter: (d) => /sulawesi|sulut|sulsel/i.test(d.province) },
  { id: 'bali-nusa', name: 'Bali & Nusa', filter: (d) => /bali|nusa/i.test(d.province) },
  { id: 'papua-maluku', name: 'Papua & Maluku', filter: (d) => /papua|maluku/i.test(d.province) }
];

export default function DpdPage({ onNavigate }) {
  const { dpdList, updateDpd, applyAllOfficialDpdPhotos, articles, currentUser, isAuthenticated } = useAdmin();
  const isAdmin = Boolean(isAuthenticated && (currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator'));
  const [search, setSearch] = useState("");
  const [selectedIsland, setSelectedIsland] = useState('all');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [isDpdSettingsOpen, setIsDpdSettingsOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState(null);
  const [targetDpd, setTargetDpd] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [uploadingDpdProvince, setUploadingDpdProvince] = useState(null);

  // State untuk Ekspor Dokumen Resmi PDF & Excel (Opsi B)
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  // State untuk Warta Khusus DPD (Opsi D)
  const [selectedDpdForArticles, setSelectedDpdForArticles] = useState(null);
  const [isDpdArticlesModalOpen, setIsDpdArticlesModalOpen] = useState(false);

  // Fungsi 1-klik untuk menerapkan foto resmi seluruh ketua DPD se-Indonesia
  const handleApplyAllOfficialPhotos = () => {
    try {
      if (applyAllOfficialDpdPhotos) {
        applyAllOfficialDpdPhotos();
      } else {
        const enriched = enrichDpdListWithOfficialPhotos(dpdList);
        localStorage.setItem('walubi_custom_dpd', JSON.stringify(enriched));
      }
      setToastMessage("✨ Berhasil! Seluruh 21 foto resmi Ketua DPD se-Indonesia telah terpasang dengan sekali klik!");
      setTimeout(() => setToastMessage(''), 5000);
    } catch (e) {
      console.error(e);
      setToastMessage("Gagal menerapkan foto: " + (e.message || "Terjadi kesalahan"));
      setTimeout(() => setToastMessage(''), 5000);
    }
  };

  // Handler Ekspor Direktori DPD ke PDF (Opsi B)
  const handleExportPdf = async () => {
    try {
      setIsExportingPdf(true);
      setToastMessage('Sedang menyusun Buku Direktori DPD resmi format PDF...');
      const regionName = ISLAND_REGIONS.find(r => r.id === selectedIsland)?.name || 'Seluruh Indonesia';
      await exportDpdDirectoryPdf(filtered, { regionTitle: regionName });
      setToastMessage('✅ Buku Direktori DPD WALUBI (PDF) berhasil diunduh!');
      setTimeout(() => setToastMessage(''), 4500);
    } catch (err) {
      console.error(err);
      setToastMessage(`Gagal mengekspor PDF: ${err.message || 'Terjadi kesalahan'}`);
      setTimeout(() => setToastMessage(''), 5000);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Handler Ekspor Direktori DPD ke Excel (.xlsx) (Opsi B)
  const handleExportExcel = async () => {
    try {
      setIsExportingExcel(true);
      setToastMessage('Sedang menyiapkan spreadsheet Excel Direktori DPD...');
      await exportDpdDirectoryExcel(filtered);
      setToastMessage('✅ Direktori DPD WALUBI (.xlsx) berhasil diunduh!');
      setTimeout(() => setToastMessage(''), 4500);
    } catch (err) {
      console.error(err);
      setToastMessage(`Gagal mengekspor Excel: ${err.message || 'Terjadi kesalahan'}`);
      setTimeout(() => setToastMessage(''), 5000);
    } finally {
      setIsExportingExcel(false);
    }
  };

  // Helper pencarian warta kegiatan khusus DPD (Opsi D)
  const getArticlesForDpd = (dpd) => {
    if (!dpd) return [];
    const provLower = (dpd.province || '').toLowerCase();
    const locLower = (dpd.location || '').toLowerCase();
    return articles.filter(art => {
      const title = (art.title || '').toLowerCase();
      const excerpt = (art.excerpt || '').toLowerCase();
      const dpdField = (art.dpd || '').toLowerCase();
      const tags = (art.hashtags || []).map(t => t.toLowerCase()).join(' ');
      return (
        dpdField.includes(provLower) ||
        title.includes(provLower) ||
        excerpt.includes(provLower) ||
        tags.includes(provLower.replace(/\s+/g, '')) ||
        (locLower && title.includes(locLower))
      );
    });
  };

  const handleOpenDpdArticles = (dpd) => {
    setSelectedDpdForArticles(dpd);
    setIsDpdArticlesModalOpen(true);
  };

  const handleQuickDpdPhotoUpload = async (province, targetIndex, file) => {
    if (!file) return;
    try {
      setUploadingDpdProvince(province);
      setToastMessage(`Sedang mengunggah foto Ketua DPD ${province}...`);
      const res = await uploadFile(file, 'leaders');

      const realIndex = targetIndex >= 0 ? targetIndex : dpdList.findIndex(d => d.province === province);
      if (realIndex !== -1 && updateDpd) {
        const updatedItem = {
          ...dpdList[realIndex],
          leaderPhoto: res.url,
          photo: res.url
        };
        updateDpd(realIndex, updatedItem);
        setToastMessage(`Foto Ketua DPD ${province} berhasil diperbarui!`);
        setTimeout(() => setToastMessage(''), 4000);
      }
    } catch (err) {
      console.error(err);
      setToastMessage(`Gagal mengunggah foto: ${err.message || 'Terjadi kesalahan'}`);
      setTimeout(() => setToastMessage(''), 5000);
    } finally {
      setUploadingDpdProvince(null);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filtered = dpdList.filter(dpd => {
    const matchesSearch =
      dpd.province.toLowerCase().includes(search.toLowerCase()) ||
      dpd.location.toLowerCase().includes(search.toLowerCase()) ||
      dpd.leader.toLowerCase().includes(search.toLowerCase()) ||
      (dpd.instagram && dpd.instagram.toLowerCase().includes(search.toLowerCase()));

    if (!matchesSearch) return false;

    // Filter berdasarkan wilayah pulau (Opsi A)
    if (selectedIsland === 'all') return true;
    const regionObj = ISLAND_REGIONS.find(r => r.id === selectedIsland);
    return regionObj && regionObj.filter ? regionObj.filter(dpd) : true;
  });

  // Dedicated DPD articles
  const dpdArticles = articles.filter(art => 
    art.category === 'Warta DPD Walubi' || 
    (art.dpd && art.dpd.trim() !== '') ||
    art.hashtags?.some(tag => tag.toLowerCase().includes('#dpd'))
  );

  // Requirement: Pengaturan Direktori DPD WALUBI se-Indonesia & Penambahan Lokasi DPD Tertentu
  const handleOpenDpdSettings = () => {
    if (!currentUser) {
      setAuthNotice({
        title: 'Login Administrator Diperlukan',
        message: 'Pengaturan Direktori DPD dan penambahan lokasi DPD tertentu hanya dapat dilakukan oleh Super Administrator DPP WALUBI Pusat.'
      });
      return;
    }

    if (currentUser.role !== 'Super Administrator') {
      setToastMessage(`Akses Terbatas: Anda saat ini login sebagai "${currentUser.role}". Pengaturan Direktori DPD hanya dapat dikelola oleh Super Administrator DPP WALUBI.`);
      setTimeout(() => setToastMessage(''), 6000);
      return;
    }

    setIsDpdSettingsOpen(true);
  };

  // Requirement: Tombol upload berita DPD hanya dapat dilakukan oleh DPD yang bersangkutan setelah melakukan login
  const handleOpenUpload = (province = '') => {
    // 1. Harus login terlebih dahulu
    if (!currentUser) {
      setAuthNotice({
        province,
        title: 'Login Pengurus DPD Diperlukan',
        message: 'Tombol upload berita DPD hanya dapat dilakukan oleh Pengurus DPD yang bersangkutan atau Administrator setelah melakukan login resmi.'
      });
      return;
    }

    const isSuperAdmin = currentUser.role === 'Super Administrator';
    const isDpdUser = currentUser.role === 'Pengurus DPD';

    // 2. Izin khusus DPD atau Super Administrator
    if (!isSuperAdmin && !isDpdUser) {
      setToastMessage(`Akses Ditolak: Anda saat ini login sebagai "${currentUser.role}". Hanya Pengurus DPD resmi atau Super Admin yang berwenang mengunggah Berita DPD.`);
      setTimeout(() => setToastMessage(''), 6000);
      return;
    }

    // 3. Pengurus DPD hanya dapat mengunggah berita untuk DPD provinsinya sendiri
    if (isDpdUser && province && currentUser.dpdProvince && province.toLowerCase() !== currentUser.dpdProvince.toLowerCase()) {
      setToastMessage(`Akses Terbatas: Anda login sebagai Pengurus DPD ${currentUser.dpdProvince}. Anda hanya memiliki hak akses untuk mengunggah berita untuk wilayah DPD ${currentUser.dpdProvince}.`);
      setTimeout(() => setToastMessage(''), 7000);
      return;
    }

    const finalProvince = isDpdUser ? currentUser.dpdProvince : (province || '');
    setTargetDpd(finalProvince);
    setUploadModalOpen(true);
  };

  const handleUploadSuccess = (newArt) => {
    setToastMessage(`Berhasil menerbitkan warta baru: "${newArt.title}"!`);
    setTimeout(() => setToastMessage(''), 5000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 space-y-8 animate-in fade-in duration-200">
      
      {/* 1. Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
        <button
          onClick={() => onNavigate('home')}
          className="hover:text-red-600 flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Beranda</span>
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-gray-700 font-bold">Direktori DPD WALUBI se-Indonesia</span>
      </nav>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 animate-in slide-in-from-top-2 duration-200 shadow-sm">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 2. Banner Header (Hanya Tampil pada Mode Admin, Disembunyikan untuk Pengunjung) */}
      {(isAdmin || currentUser?.role === 'Pengurus DPD') && (
        <ScrollReveal direction="up" delay={40}>
          <div className="bg-gradient-to-r from-[#163a83] via-[#1a4499] to-[#0f2352] text-white p-8 sm:p-10 rounded-3xl space-y-4 shadow-lg relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-red-600 text-white inline-block">
                  Jaringan Nusantara
                </span>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                  Dewan Pengurus Daerah (DPD) WALUBI
                </h1>
                <p className="text-xs sm:text-sm text-blue-100 font-normal leading-relaxed">
                  Tersebar di seluruh provinsi dari Sumatera Utara hingga Papua untuk membina, melayani, dan mempererat kerukunan umat Buddha serta masyarakat Indonesia.
                </p>
              </div>

              <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Pengaturan Direktori DPD WALUBI se-Indonesia */}
                <button
                  onClick={handleOpenDpdSettings}
                  className="px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs backdrop-blur-md border border-white/25 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                  title="Pengaturan Direktori DPD & Tambah Lokasi DPD Tertentu"
                >
                  <Settings className="w-4 h-4 text-amber-300" />
                  <span>Pengaturan Direktori DPD</span>
                </button>

                <button
                  onClick={() => handleOpenUpload('')}
                  className="px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>+ Upload Berita DPD</span>
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* 3. Peta Interaktif Indonesia Resmi (amCharts Geodata Mercator) */}
      <ScrollReveal direction="up" delay={60}>
        <IndonesiaMap
          dpdList={dpdList}
          selectedProvince={search}
          onSelectProvince={(prov) => {
            setSearch(prov);
            if (prov) {
              const el = document.getElementById('dpd-search-bar');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          }}
        />
      </ScrollReveal>

      {/* 4. Search & Summary Toolbar */}
      <ScrollReveal direction="up" delay={60}>
        <div id="dpd-search-bar" className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Cari provinsi, kota, ketua, atau akun Instagram..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-10 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
              title="Hapus pencarian"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs text-gray-500 font-medium">
          <div className="hidden md:block">
            Ditemukan <strong className="text-gray-900">{filtered.length}</strong> kepengurusan DPD
            {search && <span className="ml-1 text-red-600 font-bold">({search})</span>}
          </div>

          {/* Tombol Aksi 1-Klik Pasang Foto Resmi Seluruh Ketua DPD se-Indonesia */}
          <button
            onClick={handleApplyAllOfficialPhotos}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-amber-600 hover:from-red-700 hover:to-amber-700 text-white font-extrabold shadow-md hover:shadow-lg transition-all cursor-pointer transform hover:-translate-y-0.5 active:scale-95 border border-red-500/30"
            title="Terapkan foto resmi seluruh Ketua DPD se-Indonesia dalam 1-klik"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-200 animate-pulse shrink-0" />
            <span>⚡ Pasang Foto Resmi Ketua DPD (1-Klik)</span>
          </button>

          {/* Tombol Ekspor PDF & Excel Resmi (Opsi B) */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-red-50 text-red-700 font-bold text-xs border border-red-200 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
              title="Unduh Buku Direktori DPD WALUBI se-Indonesia Format PDF Resmi Siap Cetak"
            >
              {isExportingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-red-600" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-red-600" />
              )}
              <span>Buku PDF</span>
            </button>

            <button
              onClick={handleExportExcel}
              disabled={isExportingExcel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
              title="Unduh Data Direktori DPD Format Spreadsheet Microsoft Excel (.xlsx)"
            >
              {isExportingExcel ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
              ) : (
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              )}
              <span>Excel (.xlsx)</span>
            </button>
          </div>

          <button
            onClick={handleOpenDpdSettings}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold transition-colors cursor-pointer border border-amber-200"
            title="Tambah lokasi DPD provinsi tertentu"
          >
            <Plus className="w-3.5 h-3.5 text-amber-600" />
            <span>Tambah Lokasi DPD</span>
          </button>

          <button
            onClick={() => handleOpenUpload('')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold transition-colors cursor-pointer border border-red-200"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Kirim Berita DPD</span>
          </button>
        </div>
      </div>
      </ScrollReveal>

      {/* 4b. Filter Cepat Berdasarkan Pulau Nusantara (Opsi A) */}
      <ScrollReveal direction="up" delay={50}>
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5 scrollbar-none">
          <div className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-gray-500 uppercase tracking-wider pl-1 pr-2 border-r border-gray-200">
            <Compass className="w-3.5 h-3.5 text-red-600" />
            <span>Wilayah:</span>
          </div>
          {ISLAND_REGIONS.map((island) => {
            const isActive = selectedIsland === island.id;
            const count = dpdList.filter((d) => (island.id === 'all' ? true : island.filter ? island.filter(d) : true)).length;
            return (
              <button
                key={`island-tab-${island.id}`}
                onClick={() => setSelectedIsland(island.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                  isActive
                    ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-sm ring-2 ring-red-600/30'
                    : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200'
                }`}
              >
                <span>{island.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                    isActive ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </ScrollReveal>

      {/* 4. DPD Cards Grid dengan Kolom Foto Ketua Umum DPD di Sebelah Kiri */}
      <ScrollReveal direction="up" delay={60}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((dpd, idx) => {
          const originalIndex = dpdList.findIndex(d => d.province === dpd.province);

          return (
            <div
              key={`dpd-page-card-${idx}`}
              className="bg-white p-4 sm:p-5 rounded-3xl border border-gray-200/90 hover:border-red-300 hover:shadow-xl transition-all duration-300 flex flex-col justify-between gap-3.5 group/card"
            >
              {/* Bagian Atas: Kolom Foto Ketua di Kiri + Informasi Wilayah DPD di Kanan */}
              <div className="flex items-start gap-3.5 sm:gap-4">
                {/* Kolom Foto Ketua DPD (Sebelah Kiri dengan Upload Langsung 1-Klik) */}
                <DpdLeaderPhoto
                  src={dpd.leaderPhoto || dpd.photo}
                  name={dpd.leader}
                  province={dpd.province}
                  canUpload={true}
                  isUploading={uploadingDpdProvince === dpd.province}
                  onUpload={(file) => handleQuickDpdPhotoUpload(dpd.province, originalIndex, file)}
                />

                {/* Kolom Informasi DPD (Sebelah Kanan) */}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-1.5 flex-wrap">
                    <span className="text-[10px] font-black text-red-700 uppercase tracking-wider bg-red-50/90 px-2 py-0.5 rounded-md border border-red-200/60 shadow-2xs">
                      {dpd.location}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full whitespace-nowrap border border-emerald-200/80 shadow-2xs">
                      {dpd.status || 'Aktif'}
                    </span>
                  </div>

                  <h3 className="text-base font-black text-gray-900 leading-snug tracking-tight">
                    DPD WALUBI {dpd.province}
                  </h3>

                  <p className="text-xs text-gray-500 font-medium line-clamp-2 leading-relaxed">
                    {dpd.address}
                  </p>

                  <div className="pt-0.5 flex items-center gap-1.5 text-xs text-gray-800 font-bold">
                    <UserCheck className="w-3.5 h-3.5 text-red-600 shrink-0" />
                    <span className="truncate" title={dpd.leader}>
                      Ketua: {dpd.leader}
                    </span>
                  </div>

                  {dpd.instagram && (
                    <div className="pt-0.5">
                      <a
                        href={`https://instagram.com/${dpd.instagram.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[11px] text-pink-600 hover:text-pink-700 font-semibold transition-colors group"
                      >
                        <InstagramIcon className="w-3.5 h-3.5 text-pink-500 group-hover:scale-110 transition-transform shrink-0" />
                        <span className="truncate">{dpd.instagram}</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Bagian Bawah: Aksi Interaktif Nyata (Opsi A & Opsi D) */}
              {(() => {
                const dpdSpecificArticles = getArticlesForDpd(dpd);
                const mapsQuery = encodeURIComponent(
                  `DPD WALUBI ${dpd.province} ${dpd.address && dpd.address !== '-' ? dpd.address : dpd.location}`
                );
                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

                return (
                  <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
                    {/* Baris Tombol Aksi Nyata (Maps, Vihara di Wilayah, Warta DPD) */}
                    <div className="grid grid-cols-3 gap-1.5 text-xs">
                      {/* Google Maps Direct Navigation (Opsi A) */}
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-2 rounded-xl bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-blue-700 border border-gray-200 hover:border-blue-200 font-bold text-[11px] flex items-center justify-center gap-1 transition-all shadow-2xs"
                        title={`Buka peta lokasi DPD WALUBI ${dpd.province} di Google Maps`}
                      >
                        <Navigation className="w-3 h-3 text-blue-600 shrink-0" />
                        <span className="truncate">Maps</span>
                      </a>

                      {/* Navigasi Vihara di Provinsi (Opsi A) */}
                      <button
                        type="button"
                        onClick={() => {
                          if (onNavigate) {
                            onNavigate('vihara', { q: dpd.province });
                          } else {
                            window.history.pushState({}, '', `/vihara?q=${encodeURIComponent(dpd.province)}`);
                            window.dispatchEvent(new PopStateEvent('popstate'));
                          }
                        }}
                        className="py-1.5 px-2 rounded-xl bg-gray-50 hover:bg-amber-50 text-gray-700 hover:text-amber-800 border border-gray-200 hover:border-amber-200 font-bold text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
                        title={`Cari daftar vihara di provinsi ${dpd.province}`}
                      >
                        <Compass className="w-3 h-3 text-amber-600 shrink-0" />
                        <span className="truncate">Vihara</span>
                      </button>

                      {/* Modal Pop-up Warta Kegiatan Khusus DPD (Opsi D) */}
                      <button
                        type="button"
                        onClick={() => handleOpenDpdArticles(dpd)}
                        className={`py-1.5 px-2 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs border ${
                          dpdSpecificArticles.length > 0
                            ? 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200'
                            : 'bg-gray-50 hover:bg-gray-100 text-gray-600 border-gray-200'
                        }`}
                        title={`Lihat ${dpdSpecificArticles.length} warta & kegiatan DPD ${dpd.province}`}
                      >
                        <Newspaper className="w-3 h-3 text-red-600 shrink-0" />
                        <span className="truncate">Warta</span>
                        {dpdSpecificArticles.length > 0 && (
                          <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[9px] font-black">
                            {dpdSpecificArticles.length}
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Tombol Kirim / Upload Warta DPD */}
                    <button
                      type="button"
                      onClick={() => handleOpenUpload(dpd.province)}
                      className="w-full py-1.5 px-3 rounded-xl bg-gray-50 hover:bg-red-50 text-gray-700 hover:text-red-700 border border-gray-200 hover:border-red-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs active:scale-98"
                    >
                      <PlusCircle className="w-3.5 h-3.5 text-red-600" />
                      <span>+ Kirim Warta DPD {dpd.location}</span>
                    </button>
                  </div>
                );
              })()}
            </div>
          );
        })}
      </div>
      </ScrollReveal>

      {/* 5. Dedicated Warta Khusus DPD Section */}
      <ScrollReveal direction="up" delay={60}>
      <div className="pt-8 border-t border-gray-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase bg-red-100 text-red-700">
                Kategori Khusus
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-red-600" />
                <span>Warta & Kegiatan DPD WALUBI se-Indonesia</span>
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Dokumentasi aktivitas, karya bakti, dan perayaan keagamaan DPD WALUBI di seluruh nusantara.
            </p>
          </div>

          <button
            onClick={() => handleOpenUpload('')}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Kirim Berita DPD</span>
          </button>
        </div>

        {dpdArticles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dpdArticles.slice(0, 6).map((art) => (
              <div
                key={`dpd-art-${art.id}`}
                onClick={() => onNavigate('detail', art.id)}
                className="group bg-white rounded-2xl border border-gray-200 overflow-hidden hover:border-red-300 hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-16/9 overflow-hidden bg-gray-100">
                    <img
                      src={art.image}
                      alt={art.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 rounded-t-2xl shadow-xs"
                      loading="lazy"
                    />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-red-600 text-white shadow-xs">
                        {art.category}
                      </span>
                      {art.dpd && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-blue-900 text-white shadow-xs">
                          {art.dpd}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center gap-3 text-[11px] text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{art.date}</span>
                      </span>
                      {art.readTime && (
                        <span className="flex items-center gap-1 text-red-600 font-medium">
                          <Clock className="w-3 h-3" />
                          <span>{art.readTime}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-extrabold text-sm text-gray-900 group-hover:text-red-600 transition-colors line-clamp-2">
                      {art.title}
                    </h3>

                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed text-justify">
                      {art.excerpt}
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-0 flex items-center justify-between text-xs font-bold text-red-600 group-hover:translate-x-1 transition-transform">
                  <span>Baca Warta Lengkap</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-300 p-6 space-y-3">
            <Newspaper className="w-10 h-10 text-gray-300 mx-auto" />
            <h4 className="font-bold text-gray-700 text-sm">Belum Ada Warta Khusus DPD</h4>
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              Jadilah yang pertama menerbitkan warta dan dokumentasi kegiatan DPD WALUBI di daerah Anda.
            </p>
            <button
              onClick={() => handleOpenUpload('')}
              className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors cursor-pointer"
            >
              + Terbitkan Berita DPD Sekarang
            </button>
          </div>
        )}
      </div>
      </ScrollReveal>

      {/* Quick Article Modal for DPD */}
      <QuickArticleModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        initialCategory="Warta DPD Walubi"
        initialDpd={targetDpd}
        onSuccess={handleUploadSuccess}
      />

      {/* Auth Restriction Notice Modal */}
      {authNotice && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-gray-100 space-y-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-gray-900">
                {authNotice.title}
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                {authNotice.message}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-left text-[11px] text-slate-700 space-y-1">
              <span className="font-bold flex items-center gap-1 text-slate-900">
                <ShieldCheck className="w-3.5 h-3.5 text-red-600" />
                <span>Petunjuk Login Pengurus DPD:</span>
              </span>
              <p>
                Gunakan kredensial resmi DPD Anda (contoh: username <code className="bg-slate-200 px-1 py-0.5 rounded text-red-700 font-bold">dpd_sumut</code> dengan password default <code className="bg-slate-200 px-1 py-0.5 rounded text-red-700 font-bold">dpdwalubi2026</code>).
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setAuthNotice(null)}
                className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl border border-gray-300 text-gray-700 font-bold text-xs hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthNotice(null);
                  setLoginModalOpen(true);
                }}
                className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Login Pengurus DPD</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin / DPD Login Modal */}
      <AdminLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={() => {
          setLoginModalOpen(false);
          setToastMessage('Berhasil masuk! Silakan klik kembali tombol upload berita DPD Anda.');
          setTimeout(() => setToastMessage(''), 5000);
        }}
      />

      {/* Pengaturan Direktori DPD WALUBI se-Indonesia & Penambahan Lokasi Modal */}
      <DpdSettingsModal
        isOpen={isDpdSettingsOpen}
        onClose={() => setIsDpdSettingsOpen(false)}
        onDpdChange={(dpd) => {
          setToastMessage(`Direktori DPD WALUBI ${dpd?.province || ''} berhasil diperbarui!`);
          setTimeout(() => setToastMessage(''), 5000);
        }}
      />

      {/* Modal Warta & Kegiatan Spesifik DPD (Opsi D) */}
      <DpdArticlesModal
        isOpen={isDpdArticlesModalOpen}
        onClose={() => setIsDpdArticlesModalOpen(false)}
        dpd={selectedDpdForArticles}
        articles={selectedDpdForArticles ? getArticlesForDpd(selectedDpdForArticles) : []}
        onNavigateArticle={(artId) => {
          setIsDpdArticlesModalOpen(false);
          if (onNavigate) {
            onNavigate('article', artId);
          } else {
            window.history.pushState({}, '', `/berita/${encodeURIComponent(artId)}`);
            window.dispatchEvent(new PopStateEvent('popstate'));
          }
        }}
        onOpenUpload={(prov) => {
          setIsDpdArticlesModalOpen(false);
          handleOpenUpload(prov);
        }}
      />

    </div>
  );
}