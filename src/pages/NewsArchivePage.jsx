import React, { useState, useMemo, useEffect } from 'react';
import { Search, Calendar, Eye, MessageSquare, ChevronLeft, ChevronRight, Home, ChevronDown, Filter } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import ScrollReveal from '../components/common/ScrollReveal';
import { DEFAULT_ARTICLE_IMAGE, applyImageFallback } from '../utils/defaultImages';

const EMPTY_ARTICLES = [];

export default function NewsArchivePage({
  articles = EMPTY_ARTICLES,
  initialCategory = "Semua",
  onSelectArticle,
  onNavigate
}) {
  const { currentUser, isAuthenticated } = useAdmin();
  const isAdmin = Boolean(isAuthenticated && (currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator'));
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    setSelectedCategory(initialCategory || "Semua");
  }, [initialCategory]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage, selectedCategory]);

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
        art.excerpt.toLowerCase().includes(query) ||
        art.author.toLowerCase().includes(query);

      return matchCat && matchQuery;
    });
  }, [articles, selectedCategory, searchQuery]);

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      
      {/* 1. Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
        <button
          onClick={() => onNavigate('home')}
          className="hover:text-red-600 flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Beranda</span>
        </button>
        <span className="text-gray-400">/</span>
        <span className="text-gray-700 font-bold">Media & Warta Berita</span>
        {selectedCategory !== "Semua" && (
          <>
            <span className="text-gray-400">/</span>
            <span className="text-red-600 font-bold">{selectedCategory}</span>
          </>
        )}
      </nav>

      {/* 2. Header Banner (Hanya Tampil pada Mode Admin, Disembunyikan untuk Pengunjung) */}
      {isAdmin && (
        <ScrollReveal direction="up" delay={40}>
          <div className="bg-gradient-to-r from-[#163a83] to-[#0f2352] text-white p-8 sm:p-10 rounded-3xl space-y-3 shadow-md">
            <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-red-600 text-white">
              Arsip Resmi
            </span>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Pusat Warta & Media Informasi WALUBI
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 max-w-2xl font-normal leading-relaxed">
              Kumpulan berita terlengkap kegiatan sosial, keagamaan, pembinaan umat, wawasan Dharma, dan kebijakan organisasi dari DPP WALUBI serta pengurus daerah se-Indonesia.
            </p>
          </div>
        </ScrollReveal>
      )}

      {/* 3. Toolbar & Filters */}
      <ScrollReveal direction="up" delay={50}>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Category Pill Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80 shrink-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari judul berita atau topik..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all"
            />
          </div>

        </div>

        <div className="text-xs text-gray-500 flex items-center justify-between pt-1 border-t border-gray-100 font-medium">
          <span>Menampilkan <strong className="text-gray-900">{filteredArticles.length}</strong> artikel berita</span>
          {selectedCategory !== "Semua" && (
            <button
              onClick={() => handleCategoryChange("Semua")}
              className="text-red-600 hover:underline font-bold cursor-pointer"
            >
              Reset Filter Kategori
            </button>
          )}
        </div>
      </div>
      </ScrollReveal>

      {/* 4. Articles Grid */}
      <ScrollReveal direction="up" delay={60}>
      {paginatedArticles.length === 0 ? (
        <div className="py-24 text-center bg-white rounded-3xl border border-gray-200 space-y-3">
          <p className="text-lg font-bold text-gray-800">Tidak ada berita yang sesuai pencarian.</p>
          <p className="text-xs text-gray-500">Coba gunakan kata kunci umum atau pilih kategori "Semua".</p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("Semua");
            }}
            className="px-5 py-2 bg-red-600 text-white font-bold text-xs rounded-xl hover:bg-red-700 transition-colors"
          >
            Tampilkan Semua Berita
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedArticles.map((art) => (
            <article
              key={`news-page-${art.id}`}
              onClick={() => onSelectArticle(art)}
              className="group cursor-pointer bg-white rounded-2xl border border-gray-200 hover:border-red-300 hover:shadow-xl p-4 flex flex-col justify-between transition-all duration-200"
            >
              <div>
                {/* Thumbnail */}
                <div className="aspect-16/10 rounded-xl overflow-hidden bg-gray-100 relative mb-3">
                  <img
                    src={art.image}
                    alt={art.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => applyImageFallback(e, DEFAULT_ARTICLE_IMAGE)}
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-black/75 text-white backdrop-blur-xs">
                    {art.category}
                  </span>
                </div>

                {/* Metadata */}
                <div className="flex items-center gap-2 text-[11px] text-gray-400 font-medium mb-1.5">
                  <span className="text-red-600 font-bold">{art.author}</span>
                  <span>•</span>
                  <span>{art.date}</span>
                </div>

                {/* Title */}
                <h3 className="font-bold text-base text-gray-900 group-hover:text-red-600 leading-snug line-clamp-2 transition-colors mb-2">
                  {art.title}
                </h3>

                {/* Excerpt */}
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-4 font-normal">
                  {art.excerpt}
                </p>
              </div>

              {/* Card Footer */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-medium">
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
                <span className="text-red-600 font-bold group-hover:translate-x-1 transition-transform">
                  Baca Berita →
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
      </ScrollReveal>

      {/* 5. Pagination */}
      {totalPages > 1 && (
        <ScrollReveal direction="up" delay={50}>
          <div className="bg-white p-4 rounded-2xl border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <span className="text-gray-500">
              Halaman <strong className="text-gray-900">{currentPage}</strong> dari <strong className="text-gray-900">{totalPages}</strong>
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 font-bold cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 font-bold cursor-pointer"
              >
                <span>Berikutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </ScrollReveal>
      )}

    </div>
  );
}
