import React from 'react';
import { BookOpen, Plus, Search, ExternalLink, Copy, Trash2, Edit3 } from 'lucide-react';
import PdfCoverImage from '../../common/PdfCoverImage';

export default function MagazinesTab({
  magazinesList,
  magazineSearch,
  setMagazineSearch,
  setEditingMag,
  setIsMagModalOpen,
  duplicateMagazine,
  deleteMagazine,
  showToast
}) {
  const filtered = (magazinesList || []).filter(m => 
    !magazineSearch ||
    m.title.toLowerCase().includes(magazineSearch.toLowerCase()) ||
    m.month.toLowerCase().includes(magazineSearch.toLowerCase()) ||
    (m.description && m.description.toLowerCase().includes(magazineSearch.toLowerCase()))
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-500" />
            <span>Manajemen Edisi Majalah & Tabloid Digital WALUBI</span>
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola publikasi digital Majalah WARTA WALUBI, Tabloid Mingguan, dokumen PDF, dan cover
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setEditingMag(null);
              setIsMagModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Edisi Baru</span>
          </button>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari edisi majalah berdasarkan judul, bulan, tahun..."
            value={magazineSearch}
            onChange={(e) => setMagazineSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
          />
        </div>
        <span className="text-xs text-gray-500 font-semibold shrink-0">
          Total: <strong className="text-gray-900">{magazinesList?.length || 0}</strong> Edisi
        </span>
      </div>

      {/* Grid of Magazines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((mag) => (
          <div
            key={`admin-mag-${mag.id}`}
            className="p-4 rounded-2xl border border-gray-200 hover:border-amber-300 transition-all bg-white flex flex-col justify-between shadow-2xs space-y-3"
          >
            <div className="flex gap-3.5">
              <div className="w-16 h-22 rounded-lg overflow-hidden bg-slate-100 border border-gray-200 shrink-0 shadow-xs relative">
                <PdfCoverImage
                  pdfUrl={mag.pdfUrl}
                  fallbackCover={mag.cover || mag.localCover}
                  alt={mag.title}
                  showSpine={true}
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1 right-1 px-1 py-0.2 rounded text-[8px] font-black bg-black/80 text-white z-20">
                  {mag.pages || 48}p
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded uppercase">
                    {mag.month}
                  </span>
                  {mag.badge && (
                    <span className="text-[9px] font-extrabold text-amber-800 bg-amber-100 px-1.5 py-0.2 rounded">
                      {mag.badge}
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-xs text-gray-900 line-clamp-2 mt-1">
                  {mag.title}
                </h4>
                <p className="text-[10px] text-gray-500 font-mono mt-0.5 truncate">
                  {mag.platform} • {mag.year}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
              <a
                href={mag.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Buka PDF</span>
              </a>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    const dup = duplicateMagazine(mag.id);
                    if (dup) {
                      showToast(`Edisi "${mag.title}" berhasil diduplikasi!`);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                  title="Duplikat Edisi Ini"
                >
                  <Copy className="w-3 h-3" />
                  <span>Duplikat</span>
                </button>
                <button
                  onClick={() => {
                    setEditingMag(mag);
                    setIsMagModalOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Hapus edisi "${mag.title}"?`)) {
                      deleteMagazine(mag.id);
                      showToast(`Edisi "${mag.title}" berhasil dihapus.`);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
