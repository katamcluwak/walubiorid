import React, { useState, useEffect, useMemo } from 'react';
import {
  Images,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Eye,
  ExternalLink
} from 'lucide-react';

export default function ArticlePhotoCollage({
  primaryImage,
  extraImages = [],
  htmlContent = '',
  articleTitle = 'Warta WALUBI'
}) {
  // Extract all unique images
  const allImages = useMemo(() => {
    const list = [];
    if (primaryImage) list.push(primaryImage);

    if (Array.isArray(extraImages)) {
      extraImages.forEach((img) => {
        if (img && !list.includes(img)) list.push(img);
      });
    }

    // Extract images from htmlContent if present
    if (htmlContent) {
      const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
      let match;
      while ((match = imgRegex.exec(htmlContent)) !== null) {
        const url = match[1];
        if (url && !list.includes(url)) {
          list.push(url);
        }
      }
    }

    return list.filter(Boolean);
  }, [primaryImage, extraImages, htmlContent]);

  // Lightbox state & View mode state
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [showAllPhotos, setShowAllPhotos] = useState(false);

  const openLightbox = (index) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const nextLightbox = (e) => {
    e?.stopPropagation();
    setLightboxIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevLightbox = (e) => {
    e?.stopPropagation();
    setLightboxIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  // Keyboard navigation & body scroll lock for lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextLightbox();
      if (e.key === 'ArrowLeft') prevLightbox();
    };
    window.addEventListener('keydown', handleKeyDown);
    const origOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = origOverflow;
    };
  }, [lightboxIndex, allImages.length]);

  // Listen for clicks on inline article body images to open lightbox
  useEffect(() => {
    const handleCustomOpen = (e) => {
      const src = e.detail?.src;
      if (!src) return;
      const foundIdx = allImages.findIndex(
        (img) => img === src || img.includes(src) || src.includes(img)
      );
      if (foundIdx !== -1) {
        setLightboxIndex(foundIdx);
      } else {
        setLightboxIndex(0);
      }
    };
    window.addEventListener('open-article-photo-lightbox', handleCustomOpen);
    return () => window.removeEventListener('open-article-photo-lightbox', handleCustomOpen);
  }, [allImages]);

  if (allImages.length === 0) return null;

  return (
    <div className="space-y-3.5 my-2">
      {/* 1. Header Bar: Info Dokumen & Tombol Lihat Semua Foto */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-0.5 px-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0 shadow-2xs">
            <Images className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-xs sm:text-sm text-gray-900">
                Galeri Kolase Dokumentasi
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                {allImages.length} Foto
              </span>
            </div>
            <p className="text-[11px] text-gray-500 hidden sm:block">
              {showAllPhotos
                ? 'Menampilkan seluruh foto dokumentasi dalam format grid proporsional'
                : 'Klik foto untuk melihat pratinjau ukuran penuh resolusi tinggi'}
            </p>
          </div>
        </div>

        {allImages.length > 1 && (
          <div className="flex items-center gap-2">
            {allImages.length >= 4 && (
              <button
                type="button"
                onClick={() => setShowAllPhotos(!showAllPhotos)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                  showAllPhotos
                    ? 'bg-red-600 text-white hover:bg-red-700 ring-2 ring-red-300/50'
                    : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 hover:border-gray-300'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>
                  {showAllPhotos
                    ? 'Tampilan Kolase Ringkas'
                    : `Lihat Semua (${allImages.length} Foto)`}
                </span>
              </button>
            )}
            <span className="text-[11px] text-gray-400 font-medium sm:hidden">
              Ketuk untuk perbesar
            </span>
          </div>
        )}
      </div>

      {/* 2. Mode Grid Seluruh Foto (Expanded Grid Collage) */}
      {showAllPhotos ? (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
            {allImages.map((img, idx) => (
              <div
                key={`grid-all-${idx}`}
                onClick={() => openLightbox(idx)}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-gray-950 shadow-xs hover:shadow-lg transition-all duration-300 cursor-pointer border border-gray-200/80"
              >
                <img
                  src={img}
                  alt={`${articleTitle} - Foto ${idx + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    e.target.src =
                      'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop';
                  }}
                />
                {/* Index badge */}
                <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold shadow-xs">
                  Foto #{idx + 1}
                </div>

                {/* Hover overlay with zoom icon */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center text-white shadow-lg">
                    <Maximize2 className="w-5 h-5 drop-shadow" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200/70 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-gray-500 font-medium">
              Menampilkan {allImages.length} foto dokumentasi resmi WALUBI secara proporsional.
            </span>
            <button
              type="button"
              onClick={() => setShowAllPhotos(false)}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-gray-100 text-gray-700 font-bold border border-gray-200 transition-colors cursor-pointer shadow-2xs"
            >
              Kembali ke Kolase Ringkas
            </button>
          </div>
        </div>
      ) : (
        /* 3. Mode Kolase Ringkas Proporsional (Harmonious Editorial Collage) */
        <div>
          {/* SINGLE PHOTO */}
          {allImages.length === 1 && (
            <div
              onClick={() => openLightbox(0)}
              className="group relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/10] max-h-[500px] rounded-2xl sm:rounded-3xl overflow-hidden bg-gray-950 shadow-sm hover:shadow-md transition-all border border-gray-200/80 cursor-pointer"
            >
              <img
                src={allImages[0]}
                alt={articleTitle}
                loading="lazy"
                className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
                onError={(e) => {
                  e.target.src =
                    'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop';
                }}
              />
              <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 px-3 py-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 text-xs font-semibold shadow-lg">
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Perbesar Foto</span>
              </div>
            </div>
          )}

          {/* 2 PHOTOS */}
          {allImages.length === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {allImages.map((img, idx) => (
                <div
                  key={`col-2-${idx}`}
                  onClick={() => openLightbox(idx)}
                  className="group relative aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-gray-950 shadow-xs hover:shadow-md transition-all cursor-pointer border border-gray-200/80"
                >
                  <img
                    src={img}
                    alt={`${articleTitle} - Foto ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                      <Maximize2 className="w-5 h-5 drop-shadow" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 3 PHOTOS: 1 Lead Top (16:10) + 2 Companion Below (16:10 / 4:3) */}
          {allImages.length === 3 && (
            <div className="space-y-3.5">
              <div
                onClick={() => openLightbox(0)}
                className="group relative aspect-[16/10] sm:aspect-[16/9] max-h-[440px] rounded-2xl sm:rounded-3xl overflow-hidden bg-gray-950 shadow-xs hover:shadow-md transition-all cursor-pointer border border-gray-200/80"
              >
                <img
                  src={allImages[0]}
                  alt={`${articleTitle} - Foto Utama`}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/60 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 text-xs font-semibold shadow-md">
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Foto Utama</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                {allImages.slice(1, 3).map((img, idx) => (
                  <div
                    key={`col-3-${idx}`}
                    onClick={() => openLightbox(idx + 1)}
                    className="group relative aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden bg-gray-950 shadow-xs hover:shadow-md transition-all cursor-pointer border border-gray-200/80"
                  >
                    <img
                      src={img}
                      alt={`${articleTitle} - Foto ${idx + 2}`}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                      <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                        <Maximize2 className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4 PHOTOS: 1 Lead Top (16:10) + 3 Companion Below (4:3) */}
          {allImages.length === 4 && (
            <div className="space-y-3.5">
              <div
                onClick={() => openLightbox(0)}
                className="group relative aspect-[16/10] sm:aspect-[16/9] max-h-[420px] rounded-2xl sm:rounded-3xl overflow-hidden bg-gray-950 shadow-xs hover:shadow-md transition-all cursor-pointer border border-gray-200/80"
              >
                <img
                  src={allImages[0]}
                  alt={`${articleTitle} - Foto Utama`}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/60 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 text-xs font-semibold shadow-md">
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Foto Utama</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-3.5">
                {allImages.slice(1, 4).map((img, idx) => (
                  <div
                    key={`col-4-${idx}`}
                    onClick={() => openLightbox(idx + 1)}
                    className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-gray-950 shadow-xs hover:shadow-md transition-all cursor-pointer border border-gray-200/80"
                  >
                    <img
                      src={img}
                      alt={`${articleTitle} - Foto ${idx + 2}`}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                        <Maximize2 className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5+ PHOTOS: 1 Proportional Lead Hero + 4 Harmonious Thumbnails Strip */}
          {allImages.length >= 5 && (
            <div className="space-y-3.5">
              {/* Main Hero Photo */}
              <div
                onClick={() => openLightbox(0)}
                className="group relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/10] max-h-[480px] rounded-2xl sm:rounded-3xl overflow-hidden bg-gray-950 shadow-sm hover:shadow-md transition-all cursor-pointer border border-gray-200/80"
              >
                <img
                  src={allImages[0]}
                  alt={`${articleTitle} - Foto Utama`}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
                  onError={(e) => {
                    e.target.src =
                      'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
                  <span className="text-white text-xs font-bold drop-shadow">
                    Foto Utama Dokumentasi
                  </span>
                  <div className="px-3 py-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md flex items-center gap-1.5 text-xs font-semibold shadow-lg">
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Perbesar</span>
                  </div>
                </div>
              </div>

              {/* 4 Companion Thumbnails */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-3.5 pt-0.5">
                {allImages.slice(1, 5).map((img, idx) => {
                  const isLastItem = idx === 3;
                  const remainingCount = allImages.length - 5;
                  const hasMore = isLastItem && remainingCount > 0;

                  return (
                    <div
                      key={`col-5-${idx}`}
                      onClick={() => {
                        if (hasMore) {
                          setShowAllPhotos(true);
                        } else {
                          openLightbox(idx + 1);
                        }
                      }}
                      className={`group relative aspect-[4/3] rounded-2xl overflow-hidden bg-gray-950 shadow-xs hover:shadow-md transition-all cursor-pointer border ${
                        hasMore ? 'border-red-300 ring-2 ring-red-400/20' : 'border-gray-200/80'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${articleTitle} - Foto ${idx + 2}`}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />

                      {hasMore ? (
                        /* Modern Translucent Glassmorphic Badge */
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-gray-950/65 to-gray-950/35 backdrop-blur-2xs flex flex-col items-center justify-center text-white transition-all group-hover:from-red-950/90 group-hover:via-black/75 p-2 text-center">
                          <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center mb-1 text-white shadow-md group-hover:scale-110 transition-transform">
                            <Images className="w-4 h-4" />
                          </div>
                          <span className="text-xs sm:text-sm font-black text-white">
                            +{remainingCount + 1} Foto
                          </span>
                          <span className="text-[10px] text-red-200 font-medium mt-0.5">
                            Buka Galeri Lengkap
                          </span>
                        </div>
                      ) : (
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                          <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                            <Maximize2 className="w-4 h-4" />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= LIGHTBOX MODAL ================= */}
      {lightboxIndex !== null && (
        <div
          onClick={closeLightbox}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200 select-none"
        >
          {/* Lightbox Header */}
          <div className="flex items-center justify-between text-white z-20 pb-3 border-b border-white/10">
            <div className="min-w-0 pr-4">
              <p className="text-xs sm:text-sm font-bold truncate max-w-md sm:max-w-xl text-white">
                {articleTitle}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] font-bold text-red-400">
                  Foto {lightboxIndex + 1} dari {allImages.length}
                </span>
                <span className="text-[10px] text-gray-400 hidden sm:inline">
                  (Gunakan tombol panah keyboard ← → untuk beralih foto)
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={allImages[lightboxIndex]}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Buka Foto Asli di Tab Baru"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={closeLightbox}
                className="p-2 rounded-full bg-white/10 hover:bg-red-600 text-white transition-colors cursor-pointer"
                title="Tutup (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Lightbox Center Image */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex-1 flex items-center justify-center my-2 sm:my-4 overflow-hidden"
          >
            <img
              src={allImages[lightboxIndex]}
              alt={`${articleTitle} - ${lightboxIndex + 1}`}
              className="max-h-[75vh] max-w-[94vw] object-contain rounded-2xl shadow-2xl transition-all duration-300"
            />

            {/* Prev / Next controls */}
            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevLightbox}
                  className="absolute left-2 sm:left-4 p-3 rounded-full bg-black/60 hover:bg-red-600 text-white backdrop-blur-md border border-white/20 transition-all cursor-pointer shadow-xl"
                  title="Foto Sebelumnya (←)"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={nextLightbox}
                  className="absolute right-2 sm:right-4 p-3 rounded-full bg-black/60 hover:bg-red-600 text-white backdrop-blur-md border border-white/20 transition-all cursor-pointer shadow-xl"
                  title="Foto Berikutnya (→)"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {/* Bottom Thumbnails Strip */}
          {allImages.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto py-2 z-20 max-w-full no-scrollbar"
            >
              {allImages.map((img, idx) => (
                <button
                  type="button"
                  key={`lb-thumb-${idx}`}
                  onClick={() => setLightboxIndex(idx)}
                  className={`w-14 h-11 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    idx === lightboxIndex
                      ? 'border-red-500 scale-105 shadow-md opacity-100 ring-2 ring-red-500/40'
                      : 'border-transparent opacity-45 hover:opacity-90'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
