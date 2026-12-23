import React, { useState, useMemo } from 'react';
import { BookOpen, Plus, Search, ExternalLink, Copy, Trash2, Edit3, MapPin, Eye, ArrowUpDown, Calendar, Sparkles } from 'lucide-react';
import PdfCoverImage from '../../common/PdfCoverImage';
import { sortWaisakBooksByYear } from '../../../data/waisakBooksData';

export default function WaisakBooksTab({
  waisakBooksList,
  waisakBookSearch,
  setWaisakBookSearch,
  setEditingBook,
  setIsBookModalOpen,
  duplicateWaisakBook,
  deleteWaisakBook,
  onOpenFlipbook,
  showToast
}) {
  const [sortOrder, setSortOrder] = useState('year-desc');
  const [selectedYearFilter, setSelectedYearFilter] = useState('Semua');

  // Daftar tahun unik yang tersedia (diurutkan dari tahun terbaru)
  const availableYears = useMemo(() => {
    const years = Array.from(new Set((waisakBooksList || []).map(b => b.year).filter(Boolean)));
    years.sort((a, b) => {
      const numA = parseInt(a, 10);
      const numB = parseInt(b, 10);
      if (!isNaN(numA) && !isNaN(numB)) return numB - numA;
      if (!isNaN(numA)) return -1;
      if (!isNaN(numB)) return 1;
      return a.localeCompare(b);
    });
    return ['Semua', ...years];
  }, [waisakBooksList]);

  // Filter dan urutkan buku (otomatis tahun terbaru pertama)
  const filtered = useMemo(() => {
    const list = (waisakBooksList || []).filter(b => {
      const matchYear = selectedYearFilter === 'Semua' || b.year === selectedYearFilter;
      const matchSearch =
        !waisakBookSearch ||
        b.title.toLowerCase().includes(waisakBookSearch.toLowerCase()) ||
        (b.month && b.month.toLowerCase().includes(waisakBookSearch.toLowerCase())) ||
        (b.year && b.year.toLowerCase().includes(waisakBookSearch.toLowerCase())) ||
        (b.location && b.location.toLowerCase().includes(waisakBookSearch.toLowerCase())) ||
        (b.theme && b.theme.toLowerCase().includes(waisakBookSearch.toLowerCase())) ||
        (b.description && b.description.toLowerCase().includes(waisakBookSearch.toLowerCase()));
      return matchYear && matchSearch;
    });

    return sortWaisakBooksByYear(list, sortOrder);
  }, [waisakBooksList, waisakBookSearch, selectedYearFilter, sortOrder]);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-500" />
            <span>Manajemen Buku Acara Waisak Nasional WALUBI</span>
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola buku panduan, rundown prosesi Borobudur, tata ibadah, dokumen PDF, dan sampul
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setEditingBook(null);
              setIsBookModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-xs hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Buku Acara</span>
          </button>
        </div>
      </div>

      {/* Filter / Search Bar & Sort Controls */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari buku acara berdasarkan judul, tahun, tema, lokasi..."
              value={waisakBookSearch}
              onChange={(e) => setWaisakBookSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-amber-500"
            />
          </div>

          {/* Opsi Urutan Buku */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-2 bg-amber-50/60 border border-amber-200/80 rounded-xl text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span className="text-amber-900 font-bold text-[11px] whitespace-nowrap">Urutkan:</span>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="bg-transparent font-black text-gray-900 text-xs focus:outline-none cursor-pointer pr-1"
                aria-label="Pilihan Urutan Buku Waisak"
              >
                <option value="year-desc">Tahun Terbaru (2026 → Terlama)</option>
                <option value="year-asc">Tahun Terlama (Arsip Lama → Baru)</option>
                <option value="title-asc">Judul Buku (A - Z)</option>
              </select>
            </div>

            <span className="text-xs text-gray-500 font-semibold shrink-0 pl-1">
              Total: <strong className="text-gray-900">{filtered.length}</strong> buku acara
            </span>
          </div>
        </div>

        {/* Filter Cepat Per Tahun */}
        {availableYears.length > 2 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs pt-1">
            <span className="text-[11px] font-bold text-gray-400 flex items-center gap-1 mr-1 shrink-0">
              <Calendar className="w-3.5 h-3.5 text-amber-500" />
              <span>Tahun:</span>
            </span>
            {availableYears.map((yr) => (
              <button
                key={yr}
                onClick={() => setSelectedYearFilter(yr)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  selectedYearFilter === yr
                    ? 'bg-amber-500 text-slate-950 shadow-xs ring-1 ring-amber-600/30'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
              >
                {yr === 'Semua' ? 'Semua Tahun' : yr === 'Khusus' ? 'Edisi Khusus' : `Tahun ${yr}`}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Grid Buku Acara */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((book) => (
          <div
            key={book.id}
            className="rounded-2xl border border-gray-200 p-4 hover:shadow-md transition-shadow flex flex-col justify-between bg-white relative group"
          >
            <div className="space-y-3">
              <div className="flex gap-3.5 items-start">
                <div className="w-20 h-28 rounded-xl overflow-hidden bg-gray-100 shrink-0 border border-gray-200 relative shadow-xs">
                  <PdfCoverImage
                    pdfUrl={book.pdfUrl}
                    fallbackCover={book.cover || book.localCover}
                    alt={book.title}
                    showSpine={true}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 text-[10px] font-black border border-amber-200 inline-block">
                    {book.edition || `Tahun ${book.year}`}
                  </span>
                  <h4 className="font-black text-gray-900 text-xs sm:text-sm line-clamp-2 leading-snug" title={book.title}>
                    {book.title}
                  </h4>
                  <p className="text-[11px] text-gray-500 font-medium">
                    {book.month} {book.year ? `• ${book.year}` : ''} • {book.pages || 64} Halaman
                  </p>
                  {book.location && (
                    <p className="text-[10px] text-blue-700 font-medium flex items-center gap-1 truncate" title={book.location}>
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>{book.location}</span>
                    </p>
                  )}
                </div>
              </div>

              {book.description && (
                <p className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed">
                  {book.description}
                </p>
              )}
            </div>

            {/* Actions Toolbar */}
            <div className="flex items-center justify-between gap-1 pt-3 border-t border-gray-100 mt-3 text-xs">
              <div className="flex items-center gap-1">
                {onOpenFlipbook && (
                  <button
                    onClick={() => onOpenFlipbook(book)}
                    className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer flex items-center gap-1 font-bold text-[11px]"
                    title="Buka Flipbook 3D"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Flipbook</span>
                  </button>
                )}
                <a
                  href={book.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-blue-600 transition-colors"
                  title="Buka Dokumen PDF"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(book.pdfUrl);
                    if (showToast) showToast('Tautan PDF berhasil disalin!');
                  }}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors cursor-pointer"
                  title="Salin Tautan PDF"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    duplicateWaisakBook(book.id);
                    if (showToast) showToast(`Buku "${book.title}" berhasil diduplikasi!`);
                  }}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-amber-600 transition-colors cursor-pointer"
                  title="Duplikasi Buku Acara Ini"
                >
                  <Copy className="w-4 h-4 text-amber-600" />
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditingBook(book);
                    setIsBookModalOpen(true);
                  }}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-amber-50 hover:text-amber-700 transition-colors cursor-pointer"
                  title="Edit Buku Acara"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Yakin ingin menghapus "${book.title}"?`)) {
                      deleteWaisakBook(book.id);
                      if (showToast) showToast(`Buku "${book.title}" berhasil dihapus.`);
                    }
                  }}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                  title="Hapus Buku Acara"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-400 text-xs">
            Tidak ada buku acara yang sesuai dengan pencarian "{waisakBookSearch}".
          </div>
        )}
      </div>
    </div>
  );
}
