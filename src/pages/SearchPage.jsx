import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, Home, ChevronRight, Eye, MessageSquare, ArrowRight } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import ScrollReveal from '../components/common/ScrollReveal';

export default function SearchPage({ initialQuery = "", onSelectArticle, onNavigate }) {
  const { articles } = useAdmin();
  const [query, setQuery] = useState(initialQuery);
  const searchInputRef = useRef(null);

  const searchableArticles = useMemo(
    () => (articles || []).filter((a) => !a.status || a.status === 'published'),
    [articles]
  );

  useEffect(() => {
    setQuery(initialQuery || "");
  }, [initialQuery]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    searchInputRef.current?.focus({ preventScroll: true });
  }, []);

  const results = query.trim() === ""
    ? searchableArticles.slice(0, 12)
    : searchableArticles.filter(art => {
        const q = query.toLowerCase();
        return (
          (art.title || '').toLowerCase().includes(q) ||
          (art.excerpt || '').toLowerCase().includes(q) ||
          (art.category || '').toLowerCase().includes(q) ||
          (art.author || '').toLowerCase().includes(q)
        );
      });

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
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-gray-700 font-bold">Pencarian Warta & Konten</span>
      </nav>

      {/* 2. Search Toolbar Banner */}
      <ScrollReveal direction="up" delay={40}>
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xs space-y-4">
          <h1 className="text-xl sm:text-2xl font-black text-gray-900">
            Cari Berita & Informasi WALUBI
          </h1>
          
          <div className="relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Ketik topik atau kata kunci (misal: Borobudur, katarak, Waisak, DPD, baksos, Semarang)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 text-sm sm:text-base bg-gray-50 border border-gray-200 rounded-2xl focus:bg-white focus:outline-hidden focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all shadow-inner"
            />
          </div>

          {/* Quick Suggestion Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="text-gray-400 font-bold">Kata Kunci Populer:</span>
            {['Waisak', 'Borobudur', 'Bakti Sosial', 'Katarak', 'DPD Sumut', 'Pendidikan'].map((tag) => (
              <button
                key={tag}
                onClick={() => setQuery(tag)}
                className="px-3 py-1 rounded-lg bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-600 font-semibold transition-colors cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* 3. Results Overview */}
      <div className="text-xs text-gray-500 font-medium">
        {query.trim() === "" ? (
          <span>Menampilkan warta terkini</span>
        ) : (
          <span>Ditemukan <strong className="text-gray-900">{results.length}</strong> hasil pencarian untuk "<strong className="text-red-600">{query}</strong>"</span>
        )}
      </div>

      {/* 4. Results Grid */}
      <ScrollReveal direction="up" delay={60}>
      {results.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-gray-200 space-y-2">
          <p className="text-base font-bold text-gray-800">Tidak ada hasil yang cocok dengan pencarian Anda.</p>
          <p className="text-xs text-gray-400">Silakan coba kata kunci lain yang lebih umum.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((art) => (
            <article
              key={`search-page-${art.id}`}
              onClick={() => onSelectArticle(art)}
              className="group cursor-pointer bg-white rounded-2xl border border-gray-200 hover:border-red-300 hover:shadow-lg p-4 flex flex-col justify-between transition-all duration-200"
            >
              <div>
                <div className="aspect-16/10 rounded-xl overflow-hidden bg-gray-100 relative mb-3">
                  <img
                    src={art.image}
                    alt={art.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-black/75 text-white backdrop-blur-xs">
                    {art.category}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-gray-400 font-medium mb-1.5">
                  <span className="text-red-600 font-bold">{art.author}</span>
                  <span>•</span>
                  <span>{art.date}</span>
                </div>

                <h3 className="font-bold text-base text-gray-900 group-hover:text-red-600 leading-snug line-clamp-2 transition-colors mb-2">
                  {art.title}
                </h3>

                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed font-normal">
                  {art.excerpt}
                </p>
              </div>

              <div className="pt-3 mt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-medium">
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {art.views}
                </span>
                <span className="text-red-600 font-bold group-hover:translate-x-1 transition-transform">
                  Baca Selengkapnya →
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
      </ScrollReveal>

    </div>
  );
}
