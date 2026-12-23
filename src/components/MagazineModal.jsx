import React, { useState, useMemo } from 'react';
import {
  X,
  BookOpen,
  ExternalLink,
  Download,
  Sparkles,
  Search,
  Filter,
  Calendar,
  Layers,
  ChevronRight,
  Eye,
  CheckCircle2,
  Share2,
  FileText
} from 'lucide-react';
import { MAGAZINES_DATA } from '../data/walubiData';
import { useAdmin } from '../context/AdminContext';
import MagazineFlipbookModal from './magazine/MagazineFlipbookModal';

export default function MagazineModal({ isOpen, onClose, initialMagazine = null }) {
  const { magazinesList } = useAdmin();
  const activeMagazines = Array.isArray(magazinesList) && magazinesList.length > 0 ? magazinesList : MAGAZINES_DATA;
  const [selectedMag, setSelectedMag] = useState(initialMagazine || activeMagazines[0]);
  const [selectedYear, setSelectedYear] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Filtered issues based on year and search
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
  }, [selectedYear, searchQuery]);

  const handleCopyLink = (mag) => {
    navigator.clipboard.writeText(mag.pdfUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Modern Header */}
        <div className="px-6 py-4.5 border-b border-gray-100 flex items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-[#163a83] to-[#0f2452] text-white sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-amber-300 shadow-inner">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
                  Majalah Warta WALUBI & Tabloid Mingguan
                </h2>
                <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950">
                  Edisi Digital Resmi
                </span>
              </div>
              <p className="text-xs text-blue-100/90 font-medium">
                15 Edisi Digital Resmi • Pembinaan Dharma, Bakti Sosial, dan Kabar Keumatan
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-5 sm:p-8 flex-1 space-y-7 bg-slate-50/50">
          
          {/* 1. Main Selected Magazine Showcase (Ultra-Modern 3D Cover & Action Panel) */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-slate-50 to-blue-50/40 p-6 sm:p-8 border border-slate-200/80 shadow-md">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              
              {/* 3D Magazine Cover with Spine & Shadow */}
              <div className="md:col-span-5 flex justify-center py-2">
                <div className="relative group cursor-pointer" onClick={() => setIsReaderOpen(true)}>
                  {/* 3D Book perspective container */}
                  <div className="relative w-56 sm:w-64 rounded-xl overflow-hidden shadow-2xl transition-all duration-300 transform group-hover:-translate-y-2 group-hover:rotate-1 group-hover:shadow-3xl bg-white border border-slate-200">
                    
                    {/* Spine gradient effect on left edge */}
                    <div className="absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/40 via-white/20 to-transparent z-10 pointer-events-none"></div>
                    
                    {/* Sheen reflection highlight */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                    <img
                      src={selectedMag.cover}
                      alt={selectedMag.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto object-cover aspect-[3/4]"
                      onError={(e) => {
                        e.target.src = selectedMag.localCover || "/images/warta-xxiv.webp";
                      }}
                    />

                    {/* Badge Overlay */}
                    <div className="absolute top-3 right-3 z-20">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white shadow-md">
                        {selectedMag.badge || 'Resmi'}
                      </span>
                    </div>

                    {/* Bottom overlay on hover */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 text-white text-center opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-xs font-bold z-20">
                      <Eye className="w-4 h-4 text-amber-300" />
                      <span>Klik untuk Buka Pratinjau</span>
                    </div>
                  </div>

                  {/* 3D drop-shadow floor reflection */}
                  <div className="w-48 sm:w-56 h-4 bg-slate-900/20 blur-md rounded-full mx-auto mt-3 transform scale-90"></div>
                </div>
              </div>

              {/* Description & Action Panel */}
              <div className="md:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                    {selectedMag.month}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
                    <Layers className="w-3 h-3" />
                    <span>{selectedMag.pages || 48} Halaman</span>
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                    {selectedMag.platform || 'OneDrive'} Direct
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                    {selectedMag.title}
                  </h3>
                  <p className="text-xs font-bold text-slate-500 mt-1">
                    {selectedMag.edition || `${selectedMag.title} • ${selectedMag.month}`}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  {selectedMag.description ||
                    'Menyajikan liputan mendalam seputar perayaan hari besar keagamaan Buddha di seluruh Indonesia, bakti sosial medis, wawasan ajaran Buddha Dharma, serta kabar pembinaan keumatan dari 14 Majelis Anggota.'}
                </p>

                {/* Quick Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsReaderOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-white font-bold text-xs flex items-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer ring-2 ring-red-400/30"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Baca Langsung Flipbook</span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  </button>

                  <a
                    href={selectedMag.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
                  >
                    <span>Buka di {selectedMag.platform || 'OneDrive'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <a
                    href={selectedMag.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Unduh PDF</span>
                  </a>

                  <button
                    onClick={() => handleCopyLink(selectedMag)}
                    className="p-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors cursor-pointer"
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

          {/* 2. Interactive Filter & Search Bar */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <span>Arsip Seluruh Edisi Majalah & Tabloid</span>
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-slate-200 text-slate-700">
                    {filteredMagazines.length}
                  </span>
                </h4>
                <p className="text-xs text-slate-500">
                  Pilih tahun atau cari judul edisi yang ingin Anda baca
                </p>
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari edisi, bulan, topik..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-red-600 focus:ring-1 focus:ring-red-600"
                />
              </div>
            </div>

            {/* Year Filter Buttons */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {['Semua', '2026', '2025', '2024', '2023', 'Tabloid'].map((year) => (
                <button
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    selectedYear === year
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {year === 'Semua' ? 'Semua Edisi (15)' : year === 'Tabloid' ? 'Tabloid Mingguan' : `Tahun ${year}`}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Grid of All 15 Magazine Issues with 3D Tilt */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMagazines.map((mag) => {
              const isSelected = selectedMag.id === mag.id;
              return (
                <div
                  key={`mag-grid-${mag.id}`}
                  onClick={() => setSelectedMag(mag)}
                  className={`group relative p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex gap-4 ${
                    isSelected
                      ? 'bg-white border-red-500 ring-2 ring-red-500/20 shadow-md'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  {/* Thumbnail Cover with 3D Spine */}
                  <div className="relative w-20 h-28 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0 shadow-xs group-hover:scale-105 transition-transform duration-200">
                    <div className="absolute inset-y-0 left-0 w-1.5 bg-black/30 z-10"></div>
                    <img
                      src={mag.cover}
                      alt={mag.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = mag.localCover || "/images/warta-xxiv.webp";
                      }}
                    />
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-black bg-black/70 text-white">
                      {mag.pages || 48}p
                    </span>
                  </div>

                  {/* Info */}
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
                      <h5 className="font-extrabold text-xs text-slate-900 group-hover:text-red-600 transition-colors line-clamp-2 mt-0.5">
                        {mag.title}
                      </h5>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 font-normal">
                        {mag.description || `${mag.edition} • Warta inspirasi umat Buddha`}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-600 flex items-center gap-1">
                        <FileText className="w-3 h-3 text-slate-400" />
                        <span>{mag.platform || 'Online'}</span>
                      </span>
                      <span className="font-bold text-red-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                        <span>Pilih</span>
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            Publikasi Resmi Dewan Pengurus Pusat (DPP) WALUBI • Hak Cipta Dilindungi
          </p>
          <div className="flex items-center gap-3 font-semibold">
            <a
              href="https://walubi.or.id/majalah-warta-walubi-2/"
              target="_blank"
              rel="noreferrer"
              className="text-red-600 hover:text-red-700 flex items-center gap-1"
            >
              <span>Arsip di walubi.or.id</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>

      </div>

      {/* Interactive 3D Flipbook Reader */}
      <MagazineFlipbookModal
        isOpen={isReaderOpen}
        magazine={selectedMag}
        onClose={() => setIsReaderOpen(false)}
      />

    </div>
  );
}
