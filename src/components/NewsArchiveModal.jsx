import React, { useState, useMemo } from 'react';
import { X, Search, Filter, Calendar, Eye, MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react';
import { DEFAULT_ARTICLE_IMAGE, applyImageFallback } from '../utils/defaultImages';

const EMPTY_ARTICLES = [];

export default function NewsArchiveModal({
  isOpen,
  onClose,
  articles = EMPTY_ARTICLES,
  initialCategory = "Semua",
  onSelectArticle
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const categories = [
    "Semua",
    "Warta Walubi",
    "Warta DPD Walubi",
    "Warta Majelis",
    "Artikel Dharma",
    "KCBI",
    "Waisak",
    "Wacana"
  ];

  const filteredArticles = useMemo(() => {
    return articles.filter(art => {
      const matchCat = selectedCategory === "Semua" || 
        art.category === selectedCategory || 
        (art.categories && art.categories.includes(selectedCategory));
      
      const query = searchQuery.toLowerCase().trim();
      const matchQuery = !query || 
        art.title.toLowerCase().includes(query) || 
        art.excerpt.toLowerCase().includes(query);

      return matchCat && matchQuery;
    });
  }, [articles, selectedCategory, searchQuery]);

  if (!isOpen) return null;

  const totalPages = Math.ceil(filteredArticles.length / itemsPerPage);
  const paginatedArticles = filteredArticles.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between gap-4 bg-white/95 sticky top-0 z-20">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 flex items-center gap-2">
              <span>Arsip Berita & Informasi WALUBI</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 font-bold">
                {filteredArticles.length} Berita
              </span>
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Koleksi seluruh artikel kegiatan, bakti sosial, dan kabar keumatan
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="px-6 py-4 bg-gray-50/80 border-b border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Categories Pill Scroll */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'bg-white text-gray-600 hover:bg-gray-200 border border-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72 shrink-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari judul berita..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
            />
          </div>
        </div>

        {/* Articles Grid */}
        <div className="overflow-y-auto p-6 flex-1">
          {paginatedArticles.length === 0 ? (
            <div className="py-20 text-center text-gray-500 space-y-2">
              <p className="text-base font-semibold">Tidak ditemukan berita yang cocok.</p>
              <p className="text-xs text-gray-400">Silakan coba kata kunci atau kategori lain.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedArticles.map((art) => (
                <article
                  key={`archive-${art.id}`}
                  onClick={() => {
                    onClose();
                    onSelectArticle(art);
                  }}
                  className="group cursor-pointer bg-white rounded-2xl border border-gray-100 hover:border-red-200 hover:shadow-lg p-3.5 flex flex-col justify-between transition-all duration-200"
                >
                  <div>
                    {/* Thumbnail */}
                    <div className="aspect-16/10 rounded-xl overflow-hidden bg-gray-100 relative mb-3">
                      <img
                        src={art.image}
                        alt={art.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => applyImageFallback(e, DEFAULT_ARTICLE_IMAGE)}
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-black/70 text-white backdrop-blur-xs">
                        {art.category}
                      </span>
                    </div>

                    {/* Metadata */}
                    <div className="flex items-center gap-1.5 text-[11px] text-gray-400 font-medium mb-1.5">
                      <span className="text-red-600 font-bold">{art.author}</span>
                      <span>•</span>
                      <span>{art.date}</span>
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-sm text-gray-900 group-hover:text-red-600 leading-snug line-clamp-2 transition-colors mb-2">
                      {art.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-4">
                      {art.excerpt}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-medium">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {art.views}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" />
                        {art.comments}
                      </span>
                    </div>
                    <span className="text-red-600 font-semibold group-hover:translate-x-1 transition-transform">
                      Baca →
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="px-6 py-3 border-t border-gray-100 bg-white flex items-center justify-between text-xs">
            <span className="text-gray-500">
              Halaman <span className="font-bold text-gray-900">{currentPage}</span> dari{' '}
              <span className="font-bold text-gray-900">{totalPages}</span>
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <span>Berikutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
