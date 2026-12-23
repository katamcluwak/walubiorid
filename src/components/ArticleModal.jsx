import React, { useState } from 'react';
import { X, Calendar, User, Clock, Share2, Bookmark, Check, ArrowRight, Edit3 } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { sanitizeArticleHtml } from '../utils/sanitizeHtml';

export default function ArticleModal({ article, onClose, onSelectArticle, allArticles = [], onOpenAdminEdit = null }) {
  const { isAuthenticated } = useAdmin();
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  if (!article) return null;

  // Filter related articles
  const related = allArticles
    .filter(a => a.id !== article.id && (a.category === article.category || Math.random() > 0.5))
    .slice(0, 3);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = (platform) => {
    const text = encodeURIComponent(`${article.title} - WALUBI`);
    const url = encodeURIComponent(window.location.href);
    if (platform === 'wa') window.open(`https://api.whatsapp.com/send?text=${text}%20${url}`, '_blank');
    if (platform === 'fb') window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
    if (platform === 'tw') window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[90vh]">
        
        {/* Sticky Header with Controls */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-red-100 text-red-700">
              {article.category || "Warta Walubi"}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500 font-medium">{article.readTime}</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Admin Quick Edit Button */}
            {isAuthenticated && onOpenAdminEdit && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAdminEdit(article);
                }}
                className="px-3 py-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Edit artikel ini di Panel Admin"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Edit Berita</span>
              </button>
            )}

            {/* Share Menu */}
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => handleShare('wa')}
                className="px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-white rounded-lg transition-colors cursor-pointer"
                title="Bagikan ke WhatsApp"
              >
                WA
              </button>
              <button
                onClick={() => handleShare('fb')}
                className="px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-white rounded-lg transition-colors cursor-pointer"
                title="Bagikan ke Facebook"
              >
                FB
              </button>
              <button
                onClick={handleCopyLink}
                className="px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-white rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Salin Tautan"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>

            {/* Bookmark button */}
            <button
              onClick={() => setBookmarked(!bookmarked)}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
              title="Simpan Berita"
            >
              <Bookmark className={`w-5 h-5 ${bookmarked ? 'fill-red-600 text-red-600' : ''}`} />
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors ml-1 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="overflow-y-auto px-6 sm:px-10 py-6 space-y-6">
          
          {/* Article Title */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 leading-tight">
            {article.title}
          </h1>

          {/* Author & Published Info */}
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-500 pb-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-xs">
                W
              </div>
              <span className="font-semibold text-gray-800">{article.author}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span>{article.date}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-gray-400" />
              <span>{article.readTime}</span>
            </div>
          </div>

          {/* Featured Image */}
          {article.image && (
            <div className="rounded-2xl overflow-hidden bg-gray-100 max-h-[480px]">
              <img
                src={article.image}
                alt={article.title}
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  e.target.src = "https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop";
                }}
              />
            </div>
          )}

          {/* Excerpt Lead */}
          {article.excerpt && (
            <p className="text-base sm:text-lg text-gray-700 font-semibold leading-relaxed border-l-4 border-red-600 pl-4 py-1 italic bg-red-50/50 rounded-r-lg">
              {article.excerpt}
            </p>
          )}

          {/* Full Article Content */}
          <div
            className="prose prose-lg max-w-none text-gray-800 leading-relaxed space-y-4 font-normal"
            dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(article.content || `<p>${article.excerpt}</p>`) }}
          />

          {/* Related Articles Section */}
          {related.length > 0 && (
            <div className="pt-8 mt-8 border-t border-gray-200 space-y-4">
              <h3 className="text-lg font-bold text-gray-900">
                Berita & Artikel Terkait
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {related.map((rel) => (
                  <div
                    key={`rel-${rel.id}`}
                    onClick={() => onSelectArticle(rel)}
                    className="group cursor-pointer bg-gray-50 hover:bg-gray-100 p-3 rounded-xl transition-colors flex flex-col justify-between"
                  >
                    <div className="aspect-16/10 rounded-lg overflow-hidden bg-gray-200 mb-2">
                      <img
                        src={rel.image}
                        alt={rel.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <h4 className="text-xs font-bold text-gray-900 group-hover:text-red-600 line-clamp-2 leading-snug">
                      {rel.title}
                    </h4>
                    <span className="text-[10px] text-gray-400 mt-2 block">
                      {rel.date}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
