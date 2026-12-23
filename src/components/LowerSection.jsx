import React, { useState } from 'react';
import { Play, Eye, MessageSquare, Heart, Bookmark, ArrowRight, Share2, X, Sparkles, ExternalLink } from 'lucide-react';
import { ARTICLES_DATA, FEATURED_VIDEO } from '../data/walubiData';
import { useAdmin } from '../context/AdminContext';
import { DEFAULT_ARTICLE_IMAGE, applyImageFallback } from '../utils/defaultImages';

export default function LowerSection({
  articles = [],
  video = null,
  onSelectArticle,
  onOpenVideoModal,
  onOpenNewsArchive
}) {
  const { isModuleEnabled, videosList, featuredVideo } = useAdmin();
  const [isPlaying, setIsPlaying] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());

  const showVideo = !isModuleEnabled || isModuleEnabled('video');
  const showBerita = !isModuleEnabled || isModuleEnabled('berita');

  if (!showVideo && !showBerita) return null;

  // Video unggulan resmi DPP WALUBI (dimuat secara on-demand)
  const pool = Array.isArray(videosList) && videosList.length > 0 ? videosList : [FEATURED_VIDEO];
  const officialFeatured = pool.find(v => v?.isFeatured) || pool[0] || FEATURED_VIDEO;

  // Active Video in Pemutar Video Aktif
  const activeVideo = (video && video.id !== 'video-featured' && video.youtubeId)
    ? video
    : (featuredVideo && featuredVideo.id !== 'video-featured' && featuredVideo.youtubeId)
      ? featuredVideo
      : officialFeatured;

  // Thumbnail YouTube yang pasti tersedia (hqdefault 480x360 dijamin selalu ada untuk seluruh video YouTube)
  const youtubeThumbnail = (activeVideo?.thumbnail && !activeVideo.thumbnail.includes('maxresdefault.jpg'))
    ? activeVideo.thumbnail
    : activeVideo?.youtubeId
      ? `https://img.youtube.com/vi/${activeVideo.youtubeId}/hqdefault.jpg`
      : DEFAULT_ARTICLE_IMAGE;

  const fallbackThumbnail = activeVideo?.youtubeId
    ? `https://img.youtube.com/vi/${activeVideo.youtubeId}/sddefault.jpg`
    : DEFAULT_ARTICLE_IMAGE;

  const toggleBookmark = (e, id) => {
    e.stopPropagation();
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Safe articles with fallback
  const safeArticles = (Array.isArray(articles) && articles.length > 0) ? articles : ARTICLES_DATA;

  // 3 Articles for Warta Terkini
  const wartaTerkini = safeArticles.slice(1, 4);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className={`grid grid-cols-1 ${showVideo && showBerita ? 'lg:grid-cols-2' : ''} gap-8`}>
        
        {/* ================= LEFT: Pemutar Video Aktif (Galeri Video & Siaran Resmi DPP WALUBI) ================= */}
        {showVideo && (
          <div className="flex flex-col">
            {/* Section Header */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></span>
                <h2 className="text-xl font-bold tracking-tight text-gray-900">
                  Video Dokumentasi
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-red-50 text-red-700 border border-red-200">
                  Pemutar Video Aktif
                </span>
              </div>
              <button
                onClick={() => onOpenVideoModal(activeVideo)}
                className="min-h-[40px] sm:min-h-0 px-1 text-sm font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 group transition-colors cursor-pointer"
                title="Buka Galeri Video & Siaran Resmi DPP WALUBI"
              >
                <span>Lihat Semua</span>
                <span className="group-hover:translate-x-0.5 transition-transform">→</span>
              </button>
            </div>

            {/* Video Player Card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-xs flex-1 flex flex-col justify-between">
              
              {/* Media Container: Active Iframe Player OR Interactive Thumbnail */}
              {isPlaying ? (
                <div className="space-y-2">
                  <div className="relative aspect-16/9 rounded-xl overflow-hidden bg-black shadow-lg border border-gray-900">
                    <iframe
                      src={`https://www.youtube.com/embed/${activeVideo.youtubeId || "o1MrnE088LM"}?autoplay=1&rel=0`}
                      title={activeVideo.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500 pt-0.5">
                    <span className="inline-flex items-center gap-1.5 text-red-600 font-bold text-[11px]">
                      <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
                      Sedang Diputar • Saluran YouTube @dppwalubi
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPlaying(false)}
                      className="text-[11px] font-semibold text-gray-600 hover:text-red-600 flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Tutup Pemutar</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setIsPlaying(true)}
                  className="relative aspect-16/9 rounded-xl overflow-hidden cursor-pointer group bg-gray-900 shadow-inner"
                  title="Klik untuk memutar langsung di Pemutar Video Aktif"
                >
                  <img
                    src={youtubeThumbnail}
                    alt={activeVideo.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onLoad={(e) => {
                      // Jika YouTube merespons dengan placeholder abu-abu 120x90 saat 404, alihkan ke hqdefault
                      if (e.target.naturalWidth === 120 && activeVideo?.youtubeId) {
                        e.target.src = `https://img.youtube.com/vi/${activeVideo.youtubeId}/hqdefault.jpg`;
                      }
                    }}
                    onError={(e) => {
                      if (e.target.src !== fallbackThumbnail && !e.target.src.endsWith(DEFAULT_ARTICLE_IMAGE)) {
                        e.target.src = fallbackThumbnail;
                      } else {
                        applyImageFallback(e, DEFAULT_ARTICLE_IMAGE);
                      }
                    }}
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors"></div>

                  {/* Centered Circular Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-xs border-2 border-white/80 flex items-center justify-center text-white shadow-xl group-hover:scale-110 group-hover:bg-red-600 group-hover:border-red-600 transition-transform duration-300">
                      <Play className="w-7 h-7 fill-current ml-1" />
                    </div>
                  </div>

                  {/* Top Left: Pemutar Video Aktif Indicator */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/75 text-white font-bold text-[10px] tracking-wider backdrop-blur-xs flex items-center gap-1.5 border border-white/10">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                    <span>Pemutar Video Aktif</span>
                  </div>

                  {/* Duration Pill at bottom-right */}
                  {activeVideo.duration && (
                    <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/80 text-white font-bold text-xs tracking-wider backdrop-blur-xs">
                      {activeVideo.duration}
                    </div>
                  )}
                </div>
              )}

              {/* Video Details */}
              <div className="pt-4 space-y-2.5">
                {/* Channel / Author line */}
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                  <div className="w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px] font-black shadow-2xs">
                    W
                  </div>
                  <span className="text-gray-900 font-bold">{activeVideo.author || 'DPP WALUBI'}</span>
                  <span>•</span>
                  <span>{activeVideo.timeAgo || 'Terbaru'}</span>
                  {activeVideo.category && (
                    <>
                      <span>•</span>
                      <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 text-[10px] font-bold border border-red-200/60">
                        {activeVideo.category}
                      </span>
                    </>
                  )}
                </div>

                {/* Title */}
                <h3
                  onClick={() => onOpenVideoModal(activeVideo)}
                  className="text-base sm:text-lg font-extrabold text-gray-900 hover:text-red-600 transition-colors cursor-pointer leading-snug line-clamp-2"
                  title={activeVideo.title}
                >
                  {activeVideo.title}
                </h3>

                {/* Description snippet */}
                <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 leading-relaxed font-normal">
                  {activeVideo.subtitle}
                </p>

                {/* Stats Bar & Action link */}
                <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500 font-medium">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 hover:text-gray-900 transition-colors">
                      <Eye className="w-4 h-4 text-gray-400" />
                      <span>{activeVideo.views || '180'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 hover:text-gray-900 transition-colors">
                      <MessageSquare className="w-4 h-4 text-gray-400" />
                      <span>{activeVideo.comments || 3}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-red-500 font-semibold">
                      <Heart className="w-4 h-4 fill-current text-red-500" />
                      <span>{activeVideo.likes || 12}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenVideoModal(activeVideo)}
                    className="text-xs font-bold text-red-600 hover:text-red-700 inline-flex items-center gap-1 group/btn transition-colors cursor-pointer"
                    title="Buka Galeri Video & Siaran Resmi DPP WALUBI"
                  >
                    <span>Galeri Video Resmi</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= RIGHT: Warta Terkini ================= */}
        {showBerita && (
          <div className="flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-200">
              <h2 className="text-xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
                <span>Warta Terkini</span>
                <span className="w-2 h-2 rounded-full bg-red-600"></span>
              </h2>
              <button
                onClick={() => onOpenNewsArchive()}
                className="min-h-[40px] sm:min-h-0 px-1 text-sm font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 group transition-colors cursor-pointer"
              >
                <span>Lihat Semua</span>
                <span className="group-hover:translate-x-0.5 transition-transform">→</span>
              </button>
            </div>

            {/* Articles List */}
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              {wartaTerkini.map((art) => {
                const isBookmarked = bookmarkedIds.has(art.id);
                return (
                  <div
                    key={`warta-${art.id}`}
                    onClick={() => onSelectArticle && onSelectArticle(art)}
                    className="group bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-xs hover:shadow-md transition-shadow duration-200 flex flex-col sm:flex-row gap-4 items-start sm:items-center cursor-pointer"
                  >
                    {/* Thumbnail */}
                    <div className="relative w-full sm:w-36 h-44 sm:h-24 rounded-xl overflow-hidden shrink-0 bg-gray-100">
                      <img
                        src={art.image}
                        alt={art.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => applyImageFallback(e, DEFAULT_ARTICLE_IMAGE)}
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-black/60 text-white backdrop-blur-xs">
                        {art.category}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="text-xs text-gray-500 font-medium">
                        <span>{art.date}</span>
                        <span className="mx-1.5">•</span>
                        <span>{art.readTime || '3 min'}</span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-gray-900 group-hover:text-red-600 transition-colors line-clamp-2 leading-snug">
                        {art.title}
                      </h3>
                      <p className="text-xs text-gray-500 line-clamp-1">
                        {art.excerpt}
                      </p>
                    </div>

                    {/* Bookmark Action */}
                    <button
                      onClick={(e) => toggleBookmark(e, art.id)}
                      className={`min-w-[40px] min-h-[40px] inline-flex items-center justify-center p-2 rounded-xl transition-colors cursor-pointer shrink-0 self-end sm:self-center ${
                        isBookmarked
                          ? 'text-red-600 bg-red-50 hover:bg-red-100'
                          : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                      }`}
                      title={isBookmarked ? "Hapus dari penanda" : "Tandai berita"}
                      aria-label="Tandai berita"
                    >
                      <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
