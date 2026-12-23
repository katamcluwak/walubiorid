import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  BookOpen,
  Download,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Share2,
  CheckCircle2,
  ChevronsLeft,
  ChevronsRight,
  FileText,
  Cloud,
  Hand,
  Loader2,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import HTMLFlipBook from 'react-pageflip';
import { parseGoogleDriveUrl, canEmbedInIframe, getMagazineEmbedUrl } from '../../utils/googleDrive';

if (typeof window !== 'undefined' && pdfjsLib?.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
}

// Synthesize authentic page-flip sound effect using Web Audio API (zero external assets needed)
function playPageFlipSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const bufferSize = Math.floor(ctx.sampleRate * 0.085); // 85ms crisp paper flutter
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(700, ctx.currentTime);
    filter.Q.setValueAtTime(1.5, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.085);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    whiteNoise.start();
  } catch (err) {
    // Audio autoplay restrictions or unsupported
  }
}

// Ekstraksi URL PDF yang optimal (menggunakan proxy backend untuk tautan Google Drive / remote URL agar terbebas dari kendala CORS)
function getPdfFetchUrl(magazine) {
  if (!magazine?.pdfUrl) return '';
  const clean = magazine.pdfUrl.trim();
  const drive = parseGoogleDriveUrl(clean);
  if (drive.isGoogleDrive && drive.fileId) {
    return `/api/pdf-proxy?id=${drive.fileId}`;
  }
  if (clean.startsWith('data:') || clean.startsWith('blob:')) {
    return clean;
  }
  if (clean.startsWith('http://') || clean.startsWith('https://')) {
    return `/api/pdf-proxy?url=${encodeURIComponent(clean)}`;
  }
  return clean;
}

// Komponen Halaman Tunggal untuk Flipbook 3D (harus forwardRef untuk react-pageflip)
const FlipPage = React.forwardRef(({ number, image, title, isCover }, ref) => {
  return (
    <div
      ref={ref}
      className="page w-full h-full bg-white relative overflow-hidden select-none flex flex-col justify-between"
      data-density={isCover ? 'hard' : 'soft'}
    >
      {/* Content image / Page render */}
      <div className="w-full flex-1 relative bg-white flex items-center justify-center overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={`Halaman ${number}`}
            className="w-full h-full object-contain pointer-events-none select-none bg-white transition-opacity duration-300"
            draggable={false}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400 p-6 text-center select-none">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-3 animate-pulse shadow-xs">
              <BookOpen className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-slate-700">Halaman {number}</span>
            <span className="text-[11px] text-slate-400 mt-1">Memuat lembaran majalah...</span>
          </div>
        )}
      </div>

      {/* Subtle bottom page number badge */}
      <div className="px-3 py-1 bg-white/90 backdrop-blur-xs border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 shrink-0 pointer-events-none select-none">
        <span className="truncate max-w-[150px] font-medium">{title}</span>
        <span className="font-bold text-red-600 ml-2">Hal. {number}</span>
      </div>
    </div>
  );
});
FlipPage.displayName = 'FlipPage';

export default function MagazineFlipbookModal({
  isOpen,
  magazine,
  onClose
}) {
  const [pageUrls, setPageUrls] = useState({});
  const [isPdfLoading, setIsPdfLoading] = useState(true);
  const [pdfLoadProgress, setPdfLoadProgress] = useState(0);
  const [pdfLoadError, setPdfLoadError] = useState(null);
  const [totalPages, setTotalPages] = useState(magazine?.pages || 48);

  const driveInfo = useMemo(() => parseGoogleDriveUrl(magazine?.pdfUrl), [magazine?.pdfUrl]);
  const isEmbeddable = useMemo(() => canEmbedInIframe(magazine?.pdfUrl), [magazine?.pdfUrl]);
  const embedUrl = useMemo(() => (magazine ? getMagazineEmbedUrl(magazine) : ''), [magazine]);

  // View state: 'flipbook3d' (default: Flipbook 3D interaktif animasi tekukan kertas nyata ala FlipHTML5) vs 'file' (Dokumen PDF asli)
  const [activeView, setActiveView] = useState('flipbook3d');
  const [currentPage, setCurrentPage] = useState(1); // 1-indexed
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [copied, setCopied] = useState(false);
  const [isSinglePageMobile, setIsSinglePageMobile] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  const containerRef = useRef(null);
  const flipBookRef = useRef(null);

  // Sync state whenever magazine changes
  useEffect(() => {
    setActiveView('flipbook3d');
    setCurrentPage(1);
    setIframeLoaded(false);
    setPageUrls({});
    setTotalPages(magazine?.pages || 48);
  }, [magazine?.id, magazine?.pages]);

  // Responsive single page vs spread detection
  useEffect(() => {
    const handleResize = () => {
      setIsSinglePageMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 1. Ekstraksi dan Render Lembaran Majalah Nyata dari File PDF Tautan (Progressive Streaming)
  useEffect(() => {
    if (!isOpen || !magazine) {
      setIsPdfLoading(false);
      return;
    }

    let isCancelled = false;
    let loadingTask = null;
    const objectUrlsToClean = [];

    const fetchUrl = getPdfFetchUrl(magazine);
    if (!fetchUrl) {
      setIsPdfLoading(false);
      return;
    }

    setIsPdfLoading(true);
    setPdfLoadProgress(10);
    setPdfLoadError(null);
    setPageUrls({});

    // Fast helper to render a single PDF page into an Object URL
    const renderSinglePage = async (doc, pageNum) => {
      try {
        const page = await doc.getPage(pageNum);
        const baseVp = page.getViewport({ scale: 1.0 });
        // Scale for crisp, sharp text
        const scale = Math.max(1.2, Math.min(1.8, 1000 / baseVp.width));
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');

        await page.render({ canvasContext: ctx, viewport }).promise;

        return await new Promise((resolve) => {
          canvas.toBlob((blob) => {
            if (!blob) {
              resolve(null);
              return;
            }
            const url = URL.createObjectURL(blob);
            objectUrlsToClean.push(url);
            resolve(url);
          }, 'image/jpeg', 0.88);
        });
      } catch (err) {
        console.warn(`Gagal render halaman ${pageNum}:`, err);
        return null;
      }
    };

    loadingTask = pdfjsLib.getDocument({
      url: fetchUrl,
      cMapUrl: 'https://unpkg.com/pdfjs-dist@legacy/cmaps/',
      cMapPacked: true
    });

    loadingTask.onProgress = ({ loaded, total }) => {
      if (total > 0 && !isCancelled) {
        const percent = Math.min(45, Math.round((loaded / total) * 45));
        setPdfLoadProgress(percent);
      }
    };

    loadingTask.promise
      .then(async (doc) => {
        if (isCancelled) return;
        const count = doc.numPages;
        setTotalPages(count);
        setPdfLoadProgress(50);

        // Inisialisasi cover instan
        const initialUrls = {};
        if (magazine.cover || magazine.localCover) {
          initialUrls[1] = magazine.cover || magazine.localCover;
        }

        // Render 4 lembar pertama secara instan agar Flipbook langsung muncul (<1.5 detik)
        const initialPagesCount = Math.min(4, count);
        for (let i = 1; i <= initialPagesCount; i++) {
          if (isCancelled) return;
          const url = await renderSinglePage(doc, i);
          if (url) {
            initialUrls[i] = url;
          }
          const p = 50 + Math.round((i / initialPagesCount) * 45);
          setPdfLoadProgress(p);
        }

        if (isCancelled) return;
        setPageUrls({ ...initialUrls });
        setPdfLoadProgress(100);
        setIsPdfLoading(false);

        // Background progressive stream untuk sisa lembaran tanpa mengganggu kelancaran animasi 3D
        (async () => {
          for (let i = initialPagesCount + 1; i <= count; i++) {
            if (isCancelled) return;
            await new Promise((r) => setTimeout(r, 60)); // yield ke main thread
            if (isCancelled) return;
            const url = await renderSinglePage(doc, i);
            if (url && !isCancelled) {
              setPageUrls((prev) => ({ ...prev, [i]: url }));
            }
          }
        })();
      })
      .catch((err) => {
        if (!isCancelled) {
          console.error('Gagal memuat PDF:', err);
          setPdfLoadError(err.message || 'Gagal memuat dokumen PDF');
          setIsPdfLoading(false);
        }
      });

    return () => {
      isCancelled = true;
      try {
        if (loadingTask) loadingTask.destroy();
      } catch (e) {}
      objectUrlsToClean.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [isOpen, magazine?.id, magazine?.pdfUrl]);

  // Turn page handlers with corner peel animation
  const goToNextPage = useCallback(() => {
    const pf = flipBookRef.current?.pageFlip?.();
    if (pf) {
      pf.flipNext('bottom');
    }
  }, []);

  const goToPrevPage = useCallback(() => {
    const pf = flipBookRef.current?.pageFlip?.();
    if (pf) {
      pf.flipPrev('bottom');
    }
  }, []);

  const goToPage = useCallback((pageNumber) => {
    const pf = flipBookRef.current?.pageFlip?.();
    if (pf) {
      const pageIndex = Math.max(0, Math.min(totalPages - 1, pageNumber - 1));
      pf.turnToPage(pageIndex);
      setCurrentPage(pageIndex + 1);
    }
  }, [totalPages]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (activeView === 'flipbook3d') {
        if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
          e.preventDefault();
          goToNextPage();
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault();
          goToPrevPage();
        } else if (e.key === 'Home') {
          e.preventDefault();
          goToPage(1);
        } else if (e.key === 'End') {
          e.preventDefault();
          goToPage(totalPages);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeView, totalPages, goToNextPage, goToPrevPage, goToPage, onClose]);

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleShare = () => {
    navigator.clipboard?.writeText(magazine.pdfUrl || window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen || !magazine) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[99999] overflow-y-auto bg-slate-950/95 backdrop-blur-lg flex flex-col justify-between text-white select-none animate-in fade-in duration-200"
    >
      {/* ALWAYS VISIBLE FLOATING CLOSE BUTTON (Top Right) */}
      <button
        type="button"
        onClick={onClose}
        className="fixed top-3 right-3 sm:top-4 sm:right-6 z-[100000] p-2.5 rounded-full bg-slate-900/95 hover:bg-red-600 text-white border border-white/20 shadow-2xl transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center gap-1.5 px-3.5 group"
        title="Tutup Flipbook (Esc)"
      >
        <X className="w-4 h-4 text-white group-hover:rotate-90 transition-transform" />
        <span className="text-xs font-bold hidden sm:inline">Tutup</span>
      </button>

      {/* 1. TOP TOOLBAR */}
      <header className="sticky top-0 z-40 px-3 sm:px-6 py-2.5 sm:py-3 bg-slate-900/95 border-b border-white/10 flex items-center justify-between gap-2.5 shrink-0 shadow-lg">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-16 sm:pr-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 text-white flex items-center justify-center shrink-0 shadow-md">
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${
                driveInfo.isGoogleDrive
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-amber-400 text-slate-950'
              }`}>
                {driveInfo.isGoogleDrive ? 'Google Drive' : (magazine.platform || 'Digital')}
              </span>
              <h2 className="font-bold text-xs sm:text-sm text-white truncate max-w-[160px] sm:max-w-xs md:max-w-md">
                {magazine.title}
              </h2>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block truncate">
              {magazine.edition || magazine.month} • {totalPages} Halaman Real PDF
            </p>
          </div>
        </div>

        {/* View Mode Switcher: Flipbook 3D Animasi (Default) vs Dokumen PDF Asli */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 pr-12 sm:pr-14">
          <div className="bg-white/10 p-1 rounded-xl flex items-center gap-1 border border-white/10">
            <button
              type="button"
              onClick={() => setActiveView('flipbook3d')}
              className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeView === 'flipbook3d'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
              title="Membuka Flipbook 3D dengan animasi tekukan kertas nyata ala FlipHTML5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Flipbook 3D Animasi</span>
              <span className="sm:hidden">Flipbook 3D</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('file')}
              className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeView === 'file'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
              title="Menampilkan berkas PDF asli dari tautan dokumen"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dokumen PDF Asli</span>
              <span className="sm:hidden">PDF</span>
            </button>
          </div>

          {/* Sound Toggle (in Flipbook 3D mode) */}
          {activeView === 'flipbook3d' && (
            <button
              type="button"
              onClick={() => setIsSoundEnabled(!isSoundEnabled)}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isSoundEnabled
                  ? 'bg-white/10 hover:bg-white/20 text-amber-300'
                  : 'bg-white/5 hover:bg-white/10 text-slate-500'
              }`}
              title={isSoundEnabled ? 'Suara Lembar Kertas: Aktif' : 'Suara Lembar Kertas: Hening'}
            >
              {isSoundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>
          )}

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer hidden md:flex"
            title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Direct Link to Google Drive / Cloud in New Tab */}
          <a
            href={driveInfo.isGoogleDrive ? driveInfo.viewUrl : magazine.pdfUrl}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs hidden sm:flex"
            title="Buka Dokumen Asli di Google Drive (Tab Baru)"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Google Drive</span>
          </a>
        </div>
      </header>

      {/* 2. MAIN READING ARENA */}
      <main className="flex-1 relative flex items-center justify-center p-2 sm:p-4 md:p-6 min-h-[580px] overflow-hidden">
        
        {/* ================= MODE 1: DOKUMEN PDF ASLI ================= */}
        {activeView === 'file' ? (
          <div className="w-full h-full max-w-6xl mx-auto flex flex-col justify-between rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 border border-white/15 shadow-2xl relative min-h-[75vh]">
            
            {/* Embedded Real PDF / Google Drive Viewer */}
            <div className="w-full flex-1 relative bg-slate-950 overflow-hidden min-h-[60vh] sm:min-h-[70vh]">
              {!iframeLoaded && (
                <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-6 text-center z-10 space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center animate-pulse">
                    <Cloud className="w-7 h-7 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Menghubungkan ke Berkas PDF Resmi...</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-md">
                      Memuat dokumen PDF resmi "{magazine.title}". Pastikan koneksi internet stabil.
                    </p>
                  </div>
                </div>
              )}

              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={`Dokumen PDF ${magazine.title}`}
                  sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-downloads"
                  className="w-full h-full border-0 absolute inset-0 min-h-[60vh] sm:min-h-[70vh]"
                  onLoad={() => setIframeLoaded(true)}
                  allow="autoplay; fullscreen"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-4">
                  <FileText className="w-16 h-16 text-slate-600" />
                  <p className="text-sm font-bold text-slate-300">Tautan berkas PDF belum disetel</p>
                </div>
              )}
            </div>

            {/* Bottom info & action bar */}
            <div className="px-4 py-3 bg-slate-900/95 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="text-slate-300 text-[11px] sm:text-xs">
                  {driveInfo.isGoogleDrive ? (
                    <>Membuka berkas PDF resmi <strong>{magazine.title}</strong> dari Google Drive.</>
                  ) : (
                    <>Menampilkan berkas PDF resmi <strong>{magazine.title}</strong>.</>
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveView('flipbook3d')}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Beralih ke Flipbook 3D Animasi Tekukan Kertas"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                  <span>Mode Flipbook 3D Animasi</span>
                </button>

                <a
                  href={driveInfo.isGoogleDrive ? driveInfo.viewUrl : magazine.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Buka PDF di tab baru"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Buka di Tab Baru</span>
                </a>

                <a
                  href={driveInfo.isGoogleDrive ? driveInfo.downloadUrl : magazine.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  title="Unduh Berkas PDF Resmi"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh PDF</span>
                </a>
              </div>
            </div>
          </div>
        ) : (
          /* ================= MODE 2: SIMULASI FLIPBOOK 3D NYATA (FLIPHTML5 / STPAGEFLIP ENGINE) ================= */
          isPdfLoading ? (
            /* Loading State Saat Mengekstrak & Menyiapkan Lembaran PDF Asli */
            <div className="w-full max-w-md mx-auto p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-white/15 text-center space-y-5 shadow-2xl backdrop-blur-md animate-in fade-in">
              <div className="relative w-28 h-40 mx-auto rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-slate-800">
                <img
                  src={magazine.cover || magazine.localCover}
                  alt={magazine.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
                </div>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-black text-base text-white">{magazine.title}</h3>
                <p className="text-xs text-amber-300 font-bold flex items-center justify-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Menyiapkan Lembaran PDF Asli... {pdfLoadProgress}%</span>
                </p>
                <p className="text-[11px] text-slate-400">
                  Membaca setiap halaman langsung dari berkas PDF tautan agar tampil nyata di Flipbook 3D
                </p>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-red-600 via-amber-500 to-emerald-400 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${pdfLoadProgress}%` }}
                />
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setActiveView('file')}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 mx-auto"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Buka Mode PDF Langsung</span>
                </button>
              </div>
            </div>
          ) : pdfLoadError ? (
            /* Error Fallback jika PDF upstream gagal */
            <div className="w-full max-w-md mx-auto p-6 rounded-3xl bg-red-950/80 border border-red-500/30 text-center space-y-4">
              <FileText className="w-12 h-12 text-red-400 mx-auto" />
              <div>
                <h3 className="font-bold text-white text-base">Gagal Membaca File PDF</h3>
                <p className="text-xs text-red-200 mt-1">{pdfLoadError}</p>
              </div>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveView('file')}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
                >
                  Buka di Viewer PDF Asli
                </button>
              </div>
            </div>
          ) : (
            /* Flipbook 3D Arena dengan Real 3D Corner Curl & Paper Peeling Engine */
            <div className="w-full h-full relative flex flex-col items-center justify-center select-none">
              
              {/* Gesture Hint Pill */}
              <div className="mb-2 sm:mb-3 z-20 px-3.5 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[11px] text-slate-200 flex items-center gap-2 shadow-lg">
                <Hand className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
                <span>
                  <strong>Tarik sudut halaman</strong> untuk melipat/membalik kertas 3D, atau klik panah navigasi
                </span>
              </div>

              {/* Navigation Arrow Left (Prev) */}
              <button
                type="button"
                onClick={goToPrevPage}
                disabled={currentPage <= 1}
                className={`absolute left-2 sm:left-6 z-30 p-3 sm:p-4 rounded-2xl backdrop-blur-md border border-white/15 transition-all shadow-2xl flex items-center justify-center ${
                  currentPage <= 1
                    ? 'opacity-20 cursor-not-allowed bg-black/20 text-white/40'
                    : 'opacity-85 hover:opacity-100 hover:scale-105 active:scale-95 bg-black/70 hover:bg-red-600 text-white cursor-pointer'
                }`}
                title="Halaman Sebelumnya (←)"
              >
                <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>

              {/* Navigation Arrow Right (Next) */}
              <button
                type="button"
                onClick={goToNextPage}
                disabled={currentPage >= totalPages}
                className={`absolute right-2 sm:right-6 z-30 p-3 sm:p-4 rounded-2xl backdrop-blur-md border border-white/15 transition-all shadow-2xl flex items-center justify-center ${
                  currentPage >= totalPages
                    ? 'opacity-20 cursor-not-allowed bg-black/20 text-white/40'
                    : 'opacity-85 hover:opacity-100 hover:scale-105 active:scale-95 bg-black/70 hover:bg-red-600 text-white cursor-pointer'
                }`}
                title="Halaman Berikutnya (→)"
              >
                <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>

              {/* 3D Flipbook Container with dynamic zoom */}
              <div
                style={{
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: 'center center',
                  transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
                className="w-full flex items-center justify-center my-auto py-2"
              >
                <HTMLFlipBook
                  ref={flipBookRef}
                  width={isSinglePageMobile ? 360 : 450}
                  height={isSinglePageMobile ? 520 : 640}
                  size="stretch"
                  minWidth={isSinglePageMobile ? 260 : 280}
                  maxWidth={isSinglePageMobile ? 480 : 540}
                  minHeight={isSinglePageMobile ? 370 : 400}
                  maxHeight={isSinglePageMobile ? 700 : 780}
                  maxShadowOpacity={0.6}
                  showCover={true}
                  mobileScrollSupport={false}
                  usePortrait={isSinglePageMobile}
                  flippingTime={650}
                  useMouseEvents={true}
                  swipeDistance={25}
                  showPageCorners={true}
                  drawShadow={true}
                  className="mx-auto shadow-2xl"
                  onFlip={(e) => {
                    setCurrentPage(e.data + 1);
                    if (isSoundEnabled) playPageFlipSound();
                  }}
                >
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    return (
                      <FlipPage
                        key={pageNum}
                        number={pageNum}
                        image={pageUrls[pageNum] || (pageNum === 1 ? (magazine.cover || magazine.localCover) : null)}
                        title={magazine.title}
                        isCover={pageNum === 1 || pageNum === totalPages}
                      />
                    );
                  })}
                </HTMLFlipBook>
              </div>
            </div>
          )
        )}
      </main>

      {/* 3. BOTTOM CONTROL BAR (in Flipbook 3D mode) */}
      {activeView === 'flipbook3d' && (
        <footer className="sticky bottom-0 z-40 px-3 sm:px-6 py-2.5 sm:py-3 bg-slate-900/95 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5 shrink-0 shadow-lg">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => goToPage(1)}
              disabled={currentPage <= 1}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              title="Ke Halaman Pertama (Home)"
            >
              <ChevronsLeft className="w-4 h-4 text-white" />
            </button>

            <button
              type="button"
              onClick={goToPrevPage}
              disabled={currentPage <= 1}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
              title="Halaman Sebelumnya (←)"
            >
              <ChevronLeft className="w-4 h-4 text-white" />
              <span className="hidden sm:inline">Sebelumnya</span>
            </button>
          </div>

          {/* Center: Interactive Page Slider & Page Number Badge */}
          <div className="flex items-center gap-2 sm:gap-3 flex-1 max-w-md mx-auto justify-center">
            <input
              type="range"
              min={1}
              max={totalPages}
              value={currentPage}
              onChange={(e) => goToPage(Number(e.target.value))}
              className="w-24 sm:w-44 md:w-60 h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-red-600"
              title={`Loncat ke Halaman (1 - ${totalPages})`}
            />

            <div className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/15 text-xs font-black text-amber-300 shrink-0 min-w-[95px] text-center shadow-xs">
              Hal. {currentPage} / {totalPages}
            </div>
          </div>

          {/* Right Controls: Next, Zoom, Share, Download */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={goToNextPage}
              disabled={currentPage >= totalPages}
              className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-30 disabled:cursor-not-allowed text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 shadow-xs"
              title="Halaman Berikutnya (→)"
            >
              <span className="hidden sm:inline">Berikutnya</span>
              <ChevronRight className="w-4 h-4 text-white" />
            </button>

            <button
              type="button"
              onClick={() => goToPage(totalPages)}
              disabled={currentPage >= totalPages}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              title="Ke Halaman Terakhir (End)"
            >
              <ChevronsRight className="w-4 h-4 text-white" />
            </button>

            {/* Zoom Controls */}
            <div className="hidden lg:flex items-center bg-white/10 p-0.5 rounded-xl border border-white/10 ml-1">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.1))}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white transition-colors cursor-pointer"
                title="Perkecil Tampilan"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="px-2 py-1 text-[11px] font-bold text-amber-300 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                title="Reset Zoom ke 100%"
              >
                {Math.round(zoomLevel * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(1.5, z + 0.1))}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white transition-colors cursor-pointer"
                title="Perbesar Tampilan"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Share / Copy Link */}
            <button
              type="button"
              onClick={handleShare}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title="Salin Tautan Majalah"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            </button>

            {/* Download PDF button */}
            <a
              href={driveInfo.isGoogleDrive ? driveInfo.downloadUrl : magazine.pdfUrl}
              target="_blank"
              rel="noreferrer"
              download
              className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer shadow-xs"
              title="Unduh Berkas PDF Resmi"
            >
              <Download className="w-4 h-4" />
            </a>
          </div>
        </footer>
      )}
    </div>
  );
}
