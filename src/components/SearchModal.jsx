import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Calendar, Tag, ArrowRight } from 'lucide-react';

export default function SearchModal({ isOpen, onClose, articles = [], onSelectArticle }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
    setQuery("");
  }, [isOpen]);

  if (!isOpen) return null;

  const results = query.trim() === "" 
    ? [] 
    : articles.filter(art => 
        art.title.toLowerCase().includes(query.toLowerCase()) ||
        art.excerpt.toLowerCase().includes(query.toLowerCase()) ||
        art.category.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 10);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 pt-16 sm:pt-24 animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col">
        
        {/* Search Input Bar */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Ketik kata kunci (misal: Borobudur, katarak, Waisak, DPD, baksos)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full text-sm sm:text-base text-gray-900 placeholder:text-gray-400 focus:outline-hidden"
          />
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
          {query.trim() === "" ? (
            <div className="py-12 text-center text-gray-400 text-xs">
              Mulai mengetik untuk mencari dari 140+ berita dan arsip resmi WALUBI.
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center text-gray-500 text-xs">
              Tidak ditemukan hasil untuk "<span className="font-bold">{query}</span>".
            </div>
          ) : (
            results.map((art) => (
              <div
                key={`search-res-${art.id}`}
                onClick={() => {
                  onClose();
                  onSelectArticle(art);
                }}
                className="group cursor-pointer p-3.5 rounded-2xl hover:bg-red-50/50 border border-transparent hover:border-red-100 transition-all flex items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] text-gray-400 mb-1">
                    <span className="font-bold text-red-600 uppercase">{art.category}</span>
                    <span>•</span>
                    <span>{art.date}</span>
                  </div>
                  <h4 className="font-bold text-sm text-gray-900 group-hover:text-red-600 line-clamp-1 leading-snug">
                    {art.title}
                  </h4>
                  <p className="text-xs text-gray-500 line-clamp-1 mt-0.5 font-normal">
                    {art.excerpt}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-red-600 group-hover:translate-x-1 transition-all shrink-0" />
              </div>
            ))
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-5 py-2.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
          <span>Menampilkan hasil pencarian instan</span>
          <span>Tekan ESC untuk menutup</span>
        </div>

      </div>
    </div>
  );
}
