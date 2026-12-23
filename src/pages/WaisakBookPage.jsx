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
  Cloud,
  MapPin,
  ArrowUpDown
} from 'lucide-react';
import { WAISAK_BOOKS_DATA, sortWaisakBooksByYear } from '../data/waisakBooksData';
import { useAdmin } from '../context/AdminContext';
import WaisakBookEditorModal from '../components/admin/WaisakBookEditorModal';
import MagazineFlipbookModal from '../components/magazine/MagazineFlipbookModal';
import PdfCoverImage from '../components/common/PdfCoverImage';
import { parseGoogleDriveUrl } from '../utils/googleDrive';
import ScrollReveal from '../components/common/ScrollReveal';

export default function WaisakBookPage({ onNavigate }) {
  const {
    waisakBooksList,
    duplicateWaisakBook,
    deleteWaisakBook,
    resetWaisakBooks,
    currentUser,
    isAuthenticated
  } = useAdmin();

  // Koleksi buku acara resmi (diurutkan otomatis dari tahun terbaru)
  const rawBooks = Array.isArray(waisakBooksList) && waisakBooksList.length > 0 ? waisakBooksList : WAISAK_BOOKS_DATA;
  const activeBooks = useMemo(() => sortWaisakBooksByYear(rawBooks, 'year-desc'), [rawBooks]);

  const [selectedBook, setSelectedBook] = useState(() => activeBooks[0]);
  const [selectedYear, setSelectedYear] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('year-desc');
  const [copied, setCopied] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingData, setEditingData] = useState(null);
  const [toast, setToast] = useState('');
  const [isFlipbookOpen, setIsFlipbookOpen] = useState(false);
  const [flipbookPublication, setFlipbookPublication] = useState(null);

  const selectedDrive = useMemo(() => parseGoogleDriveUrl(selectedBook?.pdfUrl), [selectedBook?.pdfUrl]);

  const handleOpenFlipbook = (book) => {
    setFlipbookPublication(book || selectedBook);
    setIsFlipbookOpen(true);
  };

  // Keep selected book valid if deleted or updated
  useEffect(() => {
    if (selectedBook) {
      const match = activeBooks.find(b => b.id === selectedBook.id);
      if (match) setSelectedBook(match);
      else setSelectedBook(activeBooks[0]);
    } else {
      setSelectedBook(activeBooks[0]);
    }
  }, [activeBooks]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedBook?.id]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(activeBooks.map(b => b.year).filter(Boolean)));
    years.sort((a, b) => {
      const numA = parseInt(a, 10);
      const numB = parseInt(b, 10);
      if (!isNaN(numA) && !isNaN(numB)) return numB - numA;
      if (!isNaN(numA)) return -1;
      if (!isNaN(numB)) return 1;
      return a.localeCompare(b);
    });
    return ['Semua', ...years];
  }, [activeBooks]);

  const filteredBooks = useMemo(() => {
    const list = activeBooks.filter((book) => {
      const matchYear =
        selectedYear === 'Semua' || book.year === selectedYear;

      const matchQuery =
        !searchQuery ||
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (book.month && book.month.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (book.location && book.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (book.theme && book.theme.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (book.description && book.description.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchYear && matchQuery;
    });

    return sortWaisakBooksByYear(list, sortOrder);
  }, [activeBooks, selectedYear, searchQuery, sortOrder]);

  const handleCopyLink = (book) => {
    const shareUrl = `${window.location.origin}/buku-acara-waisak`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenAdd = () => {
    if (!isAuthenticated) {
      showToast('Akses Terbatas: Silakan login sebagai Administrator untuk menambah buku acara.');
      return;
    }
    setEditingData(null);
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (book) => {
    if (!isAuthenticated) {
      showToast('Akses Terbatas: Silakan login sebagai Administrator untuk mengubah data buku.');
      return;
    }
    setEditingData(book);
    setIsEditorOpen(true);
  };

  const handleDelete = (book) => {
    if (!isAuthenticated) {
      showToast('Akses Terbatas: Hanya Administrator yang dapat menghapus buku acara.');
      return;
    }
    if (window.confirm(`Apakah Anda yakin ingin menghapus "${book.title}"?`)) {
      deleteWaisakBook(book.id);
      showToast(`Buku acara "${book.title}" berhasil dihapus.`);
    }
  };

  const handleDuplicate = (book) => {
    if (!isAuthenticated) {
      showToast('Akses Terbatas: Silakan login sebagai Administrator untuk menduplikasi buku acara.');
      return;
    }
    const dup = duplicateWaisakBook(book.id);
    if (dup) {
      showToast(`Buku acara "${book.title}" berhasil diduplikasi!`);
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
        <span className="text-gray-700 font-bold">Buku Acara Waisak</span>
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
          <div className="relative overflow-hidden bg-gradient-to-r from-amber-950 via-[#78350f] to-[#451a03] text-white p-8 sm:p-10 rounded-3xl space-y-4 shadow-xl">
            <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-md text-xs font-black uppercase tracking-wider bg-amber-400 text-slate-950 shadow-xs">
                    Publikasi Resmi Waisak Nasional
                  </span>
                  <span className="px-3 py-1 rounded-md text-xs font-bold bg-white/10 text-amber-200 backdrop-blur-md">
                    {activeBooks.length} Edisi Tersedia
                  </span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                  Buku Acara Waisak
                </h1>
                <p className="text-xs sm:text-sm text-amber-100/90 font-normal leading-relaxed">
                  Buku panduan resmi Dewan Pengurus Pusat (DPP) WALUBI yang memuat susunan prosesi, jadwal puja bakti, meditasi detik-detik Tri Suci Waisak Candi Borobudur, peta prosesi Candi Mendut, dan panduan ibadah umat Buddha nusantara.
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
                  className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                  title="Tambah Buku Acara Waisak Baru"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Buku Acara</span>
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* 3. Featured Showcase (3D Cover & Comprehensive Details) */}
      {selectedBook && (
        <ScrollReveal direction="up" delay={60}>
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-gradient-to-br from-amber-50/40 via-white to-orange-50/30 p-6 sm:p-8 rounded-3xl border border-amber-200/70 relative">
              
              {/* Admin Quick Action Pill on Featured Card */}
              {isAdmin && (
                <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(selectedBook)}
                    className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    title="Edit data buku acara ini"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                    <span>Edit Buku Ini</span>
                  </button>
                  <button
                    onClick={() => handleDelete(selectedBook)}
                    className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                    title="Hapus buku acara ini"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Cover image with 3D Spine and Tilt */}
              <div className="md:col-span-5 flex justify-center py-2">
                <div
                  className="relative group cursor-pointer"
                  onClick={() => handleOpenFlipbook(selectedBook)}
                  title="Klik untuk membuka dan membaca dalam bentuk Flipbook 3D"
                >
                  <div className="relative w-60 sm:w-72 rounded-2xl overflow-hidden shadow-2xl border-2 border-white bg-white group-hover:scale-105 transition-transform duration-300">
                    <PdfCoverImage
                      pdfUrl={selectedBook.pdfUrl}
                      fallbackCover={selectedBook.cover || selectedBook.localCover}
                      alt={selectedBook.title}
                      showSpine={true}
                      className="w-full h-full object-cover aspect-[3/4]"
                    />
                    {/* Overlay Hover Icon */}
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white space-y-2 p-4 text-center z-20">
                      <div className="w-12 h-12 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-lg font-bold">
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-black tracking-wide uppercase">Buka Flipbook 3D</span>
                      <span className="text-[10px] text-amber-200 font-medium">Buku interaktif seperti membuka lembar fisik</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Details & Actions */}
              <div className="md:col-span-7 space-y-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
                      {selectedBook.year ? `Tahun ${selectedBook.year}` : 'Edisi Khusus'}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>{selectedBook.pages || 64} Halaman Lengkap</span>
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                    {selectedBook.title}
                  </h2>

                  <p className="text-xs sm:text-sm font-bold text-amber-800">
                    {selectedBook.edition} {selectedBook.month ? `• ${selectedBook.month}` : ''}
                  </p>

                  {selectedBook.location && (
                    <p className="text-xs text-slate-600 flex items-center gap-1.5 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{selectedBook.location}</span>
                    </p>
                  )}
                </div>

                {selectedBook.theme && (
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-300/60 text-xs space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 block">Tema Waisak:</span>
                    <p className="font-semibold text-slate-800 italic leading-relaxed">
                      "{selectedBook.theme}"
                    </p>
                  </div>
                )}

                {selectedBook.description && (
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    {selectedBook.description}
                  </p>
                )}

                {/* Main Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => handleOpenFlipbook(selectedBook)}
                    className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                    title="Baca buku dalam bentuk flipbook interaktif 3D"
                  >
                    <BookOpen className="w-4 h-4 text-slate-950" />
                    <span>Buka Flipbook 3D</span>
                  </button>

                  <a
                    href={selectedBook.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-300 transition-colors flex items-center gap-2"
                    title="Buka dokumen PDF asli di tab baru"
                  >
                    <ExternalLink className="w-4 h-4 text-slate-600" />
                    <span>Buka PDF Asli</span>
                  </a>

                  {selectedDrive.isGoogleDrive && selectedDrive.downloadUrl && (
                    <a
                      href={selectedDrive.downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-300 transition-colors flex items-center gap-2"
                      title="Unduh berkas PDF buku acara"
                    >
                      <Download className="w-4 h-4 text-slate-600" />
                      <span>Unduh PDF</span>
                    </a>
                  )}

                  <button
                    onClick={() => handleCopyLink(selectedBook)}
                    className="p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors cursor-pointer"
                    title="Salin tautan buku acara"
                  >
                    {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                  </button>
                </div>

                {/* Embedded Viewer toggle / info */}
                {selectedDrive.isGoogleDrive && (
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-1">
                    <Cloud className="w-3.5 h-3.5 text-blue-500" />
                    <span>Tersimpan aman di Google Drive Resmi WALUBI (Bebas iklan, akses cepat & dapat diunduh).</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* 4. Filter by Year & Search Toolbar */}
      <ScrollReveal direction="up" delay={80}>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Year Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {availableYears.map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    selectedYear === yr
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {yr === 'Semua' ? 'Semua Tahun' : yr === 'Khusus' ? 'Pedoman Khusus' : `Waisak ${yr}`}
                </button>
              ))}
            </div>

            {/* Search Input & Sort Selector */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari edisi, tema, atau lokasi..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center gap-1.5 px-3 py-2 bg-amber-50/60 border border-amber-200/80 rounded-xl text-xs shrink-0 w-full sm:w-auto justify-between sm:justify-start">
                <ArrowUpDown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="text-amber-900 font-bold text-[11px] whitespace-nowrap">Urutan:</span>
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="bg-transparent font-black text-slate-800 text-xs focus:outline-none cursor-pointer"
                  aria-label="Urutan Buku Waisak"
                >
                  <option value="year-desc">Tahun Terbaru (2026 → Terlama)</option>
                  <option value="year-asc">Tahun Terlama (Arsip Lama → Baru)</option>
                  <option value="title-asc">Judul Buku (A - Z)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* 5. Archive Grid of Books */}
      <ScrollReveal direction="up" delay={100}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-500" />
              <span>Daftar Seluruh Buku Acara Waisak ({filteredBooks.length})</span>
            </h3>
            {isAdmin && (
              <button
                onClick={handleOpenAdd}
                className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Buku Acara</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
            {filteredBooks.map((book) => {
              const isSelected = selectedBook?.id === book.id;
              return (
                <div
                  key={book.id}
                  className={`group rounded-2xl bg-white border p-3 flex flex-col justify-between transition-all hover:shadow-lg relative ${
                    isSelected ? 'border-amber-500 ring-2 ring-amber-400 shadow-md' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div
                    onClick={() => setSelectedBook(book)}
                    className="cursor-pointer space-y-2.5"
                  >
                    {/* Cover 3D with Spine */}
                    <div className="relative w-full rounded-xl overflow-hidden bg-slate-100 shadow-xs border border-slate-200 aspect-[3/4]">
                      <PdfCoverImage
                        pdfUrl={book.pdfUrl}
                        fallbackCover={book.cover || book.localCover}
                        alt={book.title}
                        showSpine={true}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-black text-amber-800 block truncate">
                        {book.edition || `Waisak ${book.year}`}
                      </span>
                      <h4 className="font-bold text-slate-900 text-xs line-clamp-2 leading-snug group-hover:text-amber-800 transition-colors" title={book.title}>
                        {book.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-medium truncate">
                        {book.pages || 64} Hlm • {book.month || book.year}
                      </p>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="pt-2.5 border-t border-slate-100 mt-2 flex items-center justify-between text-xs">
                    <button
                      onClick={() => handleOpenFlipbook(book)}
                      className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                      title="Buka Flipbook 3D"
                    >
                      <Eye className="w-3 h-3 text-amber-600" />
                      <span>Baca</span>
                    </button>

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDuplicate(book)}
                          className="p-1 rounded text-slate-400 hover:text-amber-600 cursor-pointer"
                          title="Duplikasi buku ini"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(book)}
                          className="p-1 rounded text-slate-400 hover:text-slate-800 cursor-pointer"
                          title="Edit buku ini"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(book)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Hapus buku ini"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {filteredBooks.length === 0 && (
              <div className="col-span-full py-12 text-center text-slate-400 text-xs">
                Tidak ada buku acara yang sesuai dengan pencarian "{searchQuery}".
              </div>
            )}
          </div>
        </div>
      </ScrollReveal>

      {/* Editor Modal */}
      {isEditorOpen && (
        <WaisakBookEditorModal
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          initialData={editingData}
          onSuccess={(msg) => showToast(msg)}
        />
      )}

      {/* Flipbook 3D Reader Modal */}
      {isFlipbookOpen && flipbookPublication && (
        <MagazineFlipbookModal
          isOpen={isFlipbookOpen}
          onClose={() => {
            setIsFlipbookOpen(false);
            setFlipbookPublication(null);
          }}
          magazine={flipbookPublication}
        />
      )}

    </div>
  );
}
