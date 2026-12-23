import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  ExternalLink,
  Download,
  Home,
  ChevronRight,
  Sparkles,
  Layers,
  Search,
  CheckCircle2,
  Share2,
  Eye,
  FileText,
  Plus,
  Edit3,
  Trash2,
  Settings,
  Lock,
  RotateCcw,
  Copy,
  Cloud
} from 'lucide-react';
import { MAGAZINES_DATA } from '../data/walubiData';
import { useAdmin } from '../context/AdminContext';
import MagazineEditorModal from '../components/admin/MagazineEditorModal';
import MagazineFlipbookModal from '../components/magazine/MagazineFlipbookModal';
import PdfCoverImage from '../components/common/PdfCoverImage';
import { parseGoogleDriveUrl } from '../utils/googleDrive';
import ScrollReveal from '../components/common/ScrollReveal';

export default function MagazinePage({ onNavigate }) {
  const {
    magazinesList,
    duplicateMagazine,
    deleteMagazine,
    resetMagazines,
    currentUser,
    isAuthenticated
  } = useAdmin();

  const activeMagazines = Array.isArray(magazinesList) && magazinesList.length > 0 ? magazinesList : MAGAZINES_DATA;

  const [selectedMag, setSelectedMag] = useState(() => activeMagazines[0]);
  const [selectedYear, setSelectedYear] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingData, setEditingData] = useState(null);
  const [toast, setToast] = useState('');
  const [isFlipbookOpen, setIsFlipbookOpen] = useState(false);
  const [flipbookMagazine, setFlipbookMagazine] = useState(null);

  const selectedDrive = useMemo(() => parseGoogleDriveUrl(selectedMag?.pdfUrl), [selectedMag?.pdfUrl]);

  const handleOpenFlipbook = (mag) => {
    setFlipbookMagazine(mag || selectedMag);
    setIsFlipbookOpen(true);
  };

  // Keep selected magazine valid if deleted or updated
  useEffect(() => {
    if (selectedMag) {
      const match = activeMagazines.find(m => m.id === selectedMag.id);
      if (match) setSelectedMag(match);
      else setSelectedMag(activeMagazines[0]);
    } else {
      setSelectedMag(activeMagazines[0]);
    }
  }, [activeMagazines]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedMag?.id]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const filteredMagazines = useMemo(() => {
    return activeMagazines.filter((mag) => {
      const matchYear =
        selectedYear === 'Semua' ||
        (selectedYear === 'Tabloid' ? mag.year === 'Tabloid' : mag.year === selectedYear);

      const matchQuery =
        !searchQuery ||
        mag.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mag.month.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (mag.description && mag.description.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchYear && matchQuery;
    });
  }, [activeMagazines, selectedYear, searchQuery]);

  const handleCopyLink = (mag) => {
    const shareUrl = `${window.location.origin}/#/majalah`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenAdd = () => {
    if (!isAuthenticated) {
      showToast('Akses Terbatas: Silakan login sebagai Administrator untuk menambah edisi.');
      return;
    }
    setEditingData(null);
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (mag) => {
    if (!isAuthenticated) {
      showToast('Akses Terbatas: Silakan login sebagai Administrator untuk mengubah edisi.');
      return;
    }
    setEditingData(mag);
    setIsEditorOpen(true);
  };

  const handleDelete = (mag) => {
    if (!isAuthenticated) {
      showToast('Akses Terbatas: Hanya Administrator yang dapat menghapus edisi.');
      return;
    }
    if (window.confirm(`Apakah Anda yakin ingin menghapus "${mag.title}"?`)) {
      deleteMagazine(mag.id);
      showToast(`Edisi "${mag.title}" berhasil dihapus.`);
    }
  };

  const handleDuplicate = (mag) => {
    if (!isAuthenticated) {
      showToast('Akses Terbatas: Silakan login sebagai Administrator untuk menduplikasi edisi.');
      return;
    }
    const dup = duplicateMagazine(mag.id);
    if (dup) {
      showToast(`Edisi "${mag.title}" berhasil diduplikasi!`);
    }
  };

  const isAdmin = Boolean(isAuthenticated && (currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator' || currentUser?.role === 'Tim Media WALUBI'));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      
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
        <span className="text-gray-700 font-bold">Majalah & Tabloid Digital</span>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 animate-in slide-in-from-top-2 duration-200 shadow-sm">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 2. Hero Banner (Hanya Tampil pada Mode Admin, Disembunyikan untuk Pengunjung) */}
      {isAdmin && (
        <ScrollReveal direction="up" delay={40}>
          <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-[#163a83] to-[#0f2352] text-white p-8 sm:p-10 rounded-3xl space-y-4 shadow-xl">
            <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-md text-xs font-black uppercase tracking-wider bg-amber-400 text-slate-950">
                    Edisi Digital Resmi
                  </span>
                  <span className="px-3 py-1 rounded-md text-xs font-bold bg-white/10 text-blue-200 backdrop-blur-md">
                    {activeMagazines.length} Edisi Tersedia
                  </span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                  Majalah Warta WALUBI & Tabloid Mingguan
                </h1>
                <p className="text-xs sm:text-sm text-blue-100 font-normal leading-relaxed">
                  Publikasi resmi Dewan Pengurus Pusat (DPP) WALUBI yang menyajikan ulasan mendalam ajaran Dharma, kegiatan bakti sosial kemanusiaan, dinamika keumatan daerah, dan rubrik inspiratif lintas generasi.
                </p>
              </div>

              {/* Action Buttons for Administrator */}
              <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  onClick={() => onNavigate('admin')}
                  className="px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs backdrop-blur-md border border-white/25 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  title="Buka panel admin lengkap"
                >
                  <Settings className="w-4 h-4 text-amber-300" />
                  <span>Panel Admin</span>
                </button>
                <button
                  onClick={handleOpenAdd}
                  className="px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                  title="Tambah Edisi Baru Majalah / Tabloid"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Tambah Edisi Majalah</span>
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* 3. Featured Showcase (3D Cover & Comprehensive Details) */}
      {selectedMag && (
        <ScrollReveal direction="up" delay={60}>
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-gradient-to-br from-slate-50 via-white to-blue-50/30 p-6 sm:p-8 rounded-3xl border border-slate-200 relative">
            
            {/* Admin Quick Action Pill on Featured Card */}
            {isAdmin && (
              <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(selectedMag)}
                  className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  title="Edit data edisi ini"
                >
                  <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                  <span>Edit Edisi Ini</span>
                </button>
                <button
                  onClick={() => handleDelete(selectedMag)}
                  className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                  title="Hapus edisi ini"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Cover image with 3D Spine and Tilt */}
            <div className="md:col-span-5 flex justify-center py-2">
              <div
                className="relative group cursor-pointer"
                onClick={() => handleOpenFlipbook(selectedMag)}
                title="Klik untuk membuka dan membaca dalam bentuk Flipbook 3D"
              >
                <div className="relative w-60 sm:w-72 rounded-2xl overflow-hidden shadow-2xl border-2 border-white bg-white group-hover:scale-105 transition-transform duration-300">
                  <PdfCoverImage
                    pdfUrl={selectedMag.pdfUrl}
                    fallbackCover={selectedMag.cover || selectedMag.localCover}
                    alt={selectedMag.title}
                    showSpine={true}
                    className="w-full h-full object-cover aspect-[3/4]"
                  />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white shadow-md z-20">
                    {selectedMag.badge || 'Resmi'}
                  </span>

                  {/* Interactive Flipbook Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end p-5 text-white z-20 text-center">
                    <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center shadow-lg mb-2 transform group-hover:scale-110 transition-transform">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs font-black uppercase tracking-wider text-white">
                      Buka Flipbook 3D
                    </span>
                    <span className="text-[11px] text-amber-300 font-semibold mt-0.5">
                      Klik untuk Baca Langsung ({selectedMag.pages || 48} Hal)
                    </span>
                  </div>
                </div>
                <div className="w-52 sm:w-60 h-4 bg-slate-900/20 blur-md rounded-full mx-auto mt-4 transform scale-90"></div>
              </div>
            </div>

            {/* Description & Action */}
            <div className="md:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {selectedMag.month}
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{selectedMag.pages || 48} Halaman</span>
                </span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold border flex items-center gap-1 ${
                  selectedDrive.isGoogleDrive
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-purple-100 text-purple-800 border-purple-200'
                }`}>
                  <Cloud className="w-3.5 h-3.5" />
                  <span>{selectedDrive.isGoogleDrive ? 'Google Drive Resmi' : (selectedMag.platform || 'Digital')}</span>
                </span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                  {selectedMag.title}
                </h2>
                <p className="text-xs font-bold text-slate-500 mt-1">
                  {selectedMag.edition || `${selectedMag.title} • ${selectedMag.month}`}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {selectedMag.description ||
                  'Menyajikan liputan mendalam seputar peringatan hari besar keagamaan, peresmian vihara di berbagai provinsi, bakti sosial operasi katarak dan pengobatan gratis, wawasan Buddha Dharma, serta rubrik inspirasi lintas generasi.'}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                {/* Tombol Utama: Baca Langsung dalam Bentuk Flipbook */}
                <button
                  type="button"
                  onClick={() => handleOpenFlipbook(selectedMag)}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-700 hover:to-rose-800 text-white font-bold text-xs flex items-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer ring-2 ring-red-400/30 active:scale-95"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Baca Langsung Flipbook 3D</span>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                </button>

                <a
                  href={selectedDrive.isGoogleDrive ? selectedDrive.viewUrl : selectedMag.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs flex items-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>{selectedDrive.isGoogleDrive ? 'Buka di Google Drive' : `Buka di ${selectedMag.platform || 'Cloud'}`}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <a
                  href={selectedDrive.isGoogleDrive ? selectedDrive.downloadUrl : selectedMag.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Dokumen</span>
                </a>

                <button
                  onClick={() => handleCopyLink(selectedMag)}
                  className="p-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors cursor-pointer"
                  title="Salin Tautan"
                >
                  {copied ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

          </div>
        </div>
      </ScrollReveal>
      )}

      {/* 4. Filter, Search & Grid of Issues */}
      <ScrollReveal direction="up" delay={60}>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-xl text-slate-900 flex items-center gap-2">
              <span>Seluruh Arsip Majalah & Tabloid</span>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-slate-200 text-slate-800">
                {filteredMagazines.length}
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Temukan edisi berdasarkan tahun rilis atau kata kunci pencarian
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Search Box */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari edisi, topik, bulan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-red-600 focus:ring-1 focus:ring-red-600 shadow-2xs"
              />
            </div>

            {isAdmin && (
              <button
                onClick={handleOpenAdd}
                className="px-3.5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer shadow-xs"
                title="Tambah edisi majalah baru"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Tambah Edisi</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {['Semua', '2026', '2025', '2024', '2023', 'Tabloid'].map((year) => (
            <button
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedYear === year
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {year === 'Semua' ? `Semua Edisi (${activeMagazines.length})` : year === 'Tabloid' ? 'Tabloid Mingguan' : `Tahun ${year}`}
            </button>
          ))}
        </div>

        {/* Grid Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMagazines.map((mag) => {
            const isSelected = selectedMag?.id === mag.id;
            return (
              <div
                key={`mag-page-list-${mag.id}`}
                className={`group relative p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                  isSelected
                    ? 'border-red-500 bg-white ring-2 ring-red-500/20 shadow-md'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                }`}
              >
                <div
                  onClick={() => setSelectedMag(mag)}
                  className="cursor-pointer flex gap-4"
                >
                  {/* 3D Thumbnail */}
                  <div className="relative w-20 h-28 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0 shadow-xs group-hover:scale-105 transition-transform duration-200">
                    <PdfCoverImage
                      pdfUrl={mag.pdfUrl}
                      fallbackCover={mag.cover || mag.localCover}
                      alt={mag.title}
                      showSpine={true}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-black bg-black/70 text-white z-20">
                      {mag.pages || 48}p
                    </span>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                          {mag.month}
                        </span>
                        {mag.badge && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-amber-100 text-amber-800">
                            {mag.badge}
                          </span>
                        )}
                      </div>
                      <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 group-hover:text-red-600 transition-colors line-clamp-2 mt-0.5">
                        {mag.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 font-normal">
                        {mag.description || `${mag.edition} • Warta inspirasi umat Buddha`}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-[11px] gap-2">
                      <span className="font-bold text-slate-600 flex items-center gap-1">
                        {parseGoogleDriveUrl(mag.pdfUrl).isGoogleDrive ? (
                          <>
                            <Cloud className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-700">Google Drive</span>
                          </>
                        ) : (
                          <>
                            <FileText className="w-3 h-3 text-slate-400" />
                            <span>{mag.platform || 'Online'}</span>
                          </>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenFlipbook(mag);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-600 text-red-700 hover:text-white font-bold text-[11px] flex items-center gap-1 transition-all cursor-pointer border border-red-200"
                        title="Buka dan baca edisi ini dalam format Flipbook"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>Baca Flipbook</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Admin Row Actions */}
                {isAdmin && (
                  <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-end gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDuplicate(mag);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                      title="Duplikat Edisi Ini"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Duplikat</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEdit(mag);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(mag);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Hapus</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      </ScrollReveal>

      {/* Editor Modal for Adding / Editing Magazine */}
      <MagazineEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        initialData={editingData}
        onSuccess={(msg) => showToast(msg)}
      />

      {/* Interactive 3D Flipbook Reader Modal */}
      <MagazineFlipbookModal
        isOpen={isFlipbookOpen}
        magazine={flipbookMagazine || selectedMag}
        onClose={() => setIsFlipbookOpen(false)}
      />

    </div>
  );
}
