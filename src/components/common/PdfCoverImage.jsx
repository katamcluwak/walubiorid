import React, { useState, useEffect } from 'react';
import { BookOpen, Loader2 } from 'lucide-react';
import { extractPdfCover, resolvePdfFetchUrl } from '../../utils/pdfCoverHelper';

export default function PdfCoverImage({
  pdfUrl,
  fallbackCover,
  alt = 'Sampul Dokumen',
  className = 'w-full h-full object-cover',
  aspect = 'aspect-[3/4]',
  showSpine = false,
  containerClassName = ''
}) {
  const [coverUrl, setCoverUrl] = useState(fallbackCover || '');
  const [isExtracting, setIsExtracting] = useState(false);
  const [hasExtracted, setHasExtracted] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    // Reset if pdfUrl changes
    if (!pdfUrl) {
      setCoverUrl(fallbackCover || '');
      return;
    }

    // Jika cover saat ini adalah data URL sampul hasil ekstrak, pertahankan
    if (fallbackCover && fallbackCover.startsWith('data:image/')) {
      setCoverUrl(fallbackCover);
      return;
    }

    // Panggil ekstraksi sampul real lembar 1 PDF
    setIsExtracting(true);
    extractPdfCover(pdfUrl, { maxWidth: 640 })
      .then((res) => {
        if (!isCancelled && res && res.success && res.coverDataUrl) {
          setCoverUrl(res.coverDataUrl);
          setHasExtracted(true);
        }
      })
      .catch((err) => {
        console.warn('Gagal ekstrak sampul otomatis:', err);
      })
      .finally(() => {
        if (!isCancelled) {
          setIsExtracting(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [pdfUrl, fallbackCover]);

  return (
    <div className={`relative overflow-hidden ${aspect} bg-slate-100 ${containerClassName}`}>
      {/* Efek 3D Book Spine jika diaktifkan */}
      {showSpine && (
        <div className="absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/40 via-white/20 to-transparent z-10 pointer-events-none" />
      )}

      {coverUrl ? (
        <img
          src={coverUrl}
          alt={alt}
          className={`${className} transition-opacity duration-500 ${hasExtracted ? 'opacity-100' : 'opacity-95'}`}
          onError={(e) => {
            if (fallbackCover && e.target.src !== fallbackCover) {
              e.target.src = fallbackCover;
            } else {
              // Jangan timpa dengan sampul majalah jika ini adalah buku acara / dokumen lain
              e.target.style.display = 'none';
            }
          }}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-slate-100 text-slate-400 text-center">
          {isExtracting ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-7 h-7 text-amber-500 animate-spin" />
              <span className="text-[10px] font-bold text-slate-600">Mengekstrak Sampul Real...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <BookOpen className="w-8 h-8 text-slate-300" />
              <span className="text-[11px] font-bold text-slate-500">{alt}</span>
            </div>
          )}
        </div>
      )}

      {/* Indikator Halus Saat Sedang Mengekstrak Sampul Asli */}
      {isExtracting && !hasExtracted && coverUrl && (
        <div className="absolute top-2 right-2 z-20 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-[9px] font-extrabold text-amber-300 flex items-center gap-1 shadow-xs pointer-events-none">
          <Loader2 className="w-2.5 h-2.5 animate-spin" />
          <span>Memindai Halaman 1...</span>
        </div>
      )}
    </div>
  );
}
