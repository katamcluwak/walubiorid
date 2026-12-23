import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sparkles,
  MapPin,
  Calendar,
  Clock,
  Video,
  BookOpen,
  AlertCircle,
  Home,
  ChevronRight,
  Play,
  Edit3,
  Settings,
  Lock,
  Eye,
  FileText,
  FileSpreadsheet,
  Download,
  Paperclip,
  Upload,
  ExternalLink,
  CheckCircle2,
  Share2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { DEFAULT_WAISAK_CONTENT } from '../data/defaultSiteContent';
import { WAISAK_BOOKS_DATA, sortWaisakBooksByYear } from '../data/waisakBooksData';
import WaisakEditorModal from '../components/admin/WaisakEditorModal';
import MagazineFlipbookModal from '../components/magazine/MagazineFlipbookModal';
import PdfCoverImage from '../components/common/PdfCoverImage';
import { parseGoogleDriveUrl } from '../utils/googleDrive';
import { uploadFile } from '../utils/fileUploadHelper';
import ScrollReveal from '../components/common/ScrollReveal';

export default function WaisakPage({ onNavigate, params = {} }) {
  const {
    waisakContent,
    updateWaisakContent,
    currentUser,
    isAuthenticated,
    menuTitles,
    waisakBooksList
  } = useAdmin();

  const normalizeWaisakTab = (tab) => {
    if (!tab || tab === 'panduan' || tab === 'tab-karya-bakti' || tab === 'tab-lampion') {
      return 'tema';
    }
    return tab;
  };

  const [activeTab, setActiveTab] = useState(() => normalizeWaisakTab(params.tab));
  const [prevParamTab, setPrevParamTab] = useState(params.tab);
  if (params.tab !== prevParamTab) {
    setPrevParamTab(params.tab);
    if (params.tab) {
      const nextTab = normalizeWaisakTab(params.tab);
      if (nextTab !== activeTab) setActiveTab(nextTab);
    }
  }
  const [editorInitialTab, setEditorInitialTab] = useState('tema');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [selectedPdfId, setSelectedPdfId] = useState(null);
  const [customTabSelectedPdfId, setCustomTabSelectedPdfId] = useState(null);
  const [isUploadingRundown, setIsUploadingRundown] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const rundownFileInputRef = useRef(null);

  // State untuk Buku Acara Waisak Tab (Selalu otomatis berurutan dari tahun terbaru)
  const rawActiveBooks = Array.isArray(waisakBooksList) && waisakBooksList.length > 0 ? waisakBooksList : WAISAK_BOOKS_DATA;
  const activeBooks = useMemo(() => sortWaisakBooksByYear(rawActiveBooks, 'year-desc'), [rawActiveBooks]);
  const [selectedBook, setSelectedBook] = useState(() => activeBooks[0]);
  const [isFlipbookOpen, setIsFlipbookOpen] = useState(false);
  const [flipbookPublication, setFlipbookPublication] = useState(null);
  const [bookCopied, setBookCopied] = useState(false);

  // Sync selectedBook jika data activeBooks diperbarui
  useEffect(() => {
    if (selectedBook) {
      const match = activeBooks.find((b) => b.id === selectedBook.id);
      if (match) setSelectedBook(match);
      else setSelectedBook(activeBooks[0]);
    } else {
      setSelectedBook(activeBooks[0]);
    }
  }, [activeBooks]);

  const handleOpenFlipbook = (book) => {
    setFlipbookPublication(book || selectedBook);
    setIsFlipbookOpen(true);
  };

  const selectedBookDrive = useMemo(
    () => parseGoogleDriveUrl(selectedBook?.pdfUrl),
    [selectedBook?.pdfUrl]
  );

  const content = waisakContent || DEFAULT_WAISAK_CONTENT;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const isAdmin = Boolean(isAuthenticated && (currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator'));

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleDownloadPdf = async (e, targetDoc) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!targetDoc?.url) return;

    const drive = parseGoogleDriveUrl(targetDoc.url);
    const rawName = targetDoc.fileName || targetDoc.title || 'Rundown_Waisak_2026.pdf';
    const cleanFileName = rawName.toLowerCase().endsWith('.pdf') ? rawName : `${rawName}.pdf`;

    // 1. Google Drive Link
    if (drive.isGoogleDrive) {
      const gdriveDl = drive.downloadUrl || `https://drive.google.com/uc?export=download&id=${drive.fileId}`;
      window.open(gdriveDl, '_blank', 'noopener,noreferrer');
      showToast('Membuka tautan unduhan Google Drive di tab baru...');
      return;
    }

    // 2. Data URL base64 atau Blob URL
    if (targetDoc.url.startsWith('data:') || targetDoc.url.startsWith('blob:')) {
      const link = document.createElement('a');
      link.href = targetDoc.url;
      link.download = cleanFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Berkas ${cleanFileName} berhasil diunduh!`);
      return;
    }

    // 3. File Server (/uploads/pdf/...) atau direct URL
    try {
      setIsDownloadingPdf(true);
      showToast('Sedang menyiapkan unduhan berkas PDF...');
      const response = await fetch(targetDoc.url);
      if (!response.ok) throw new Error('Gagal mengambil berkas dari server');
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = cleanFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 15000);
      showToast(`Berkas ${cleanFileName} berhasil diunduh ke perangkat Anda!`);
    } catch (err) {
      console.warn('Direct fetch download failed, fallback ke unduhan browser:', err);
      const link = document.createElement('a');
      link.href = targetDoc.url;
      link.download = cleanFileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleDirectRundownUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      alert('Harap pilih berkas dengan format PDF (.pdf).');
      return;
    }

    setIsUploadingRundown(true);
    showToast('Sedang memproses dan mengunggah berkas PDF Rundown...');

    try {
      const uploadResult = await uploadFile(file, 'pdf');
      const updatedPdf = {
        id: `doc-rundown-${Date.now()}`,
        title: file.name,
        fileName: uploadResult.fileName || file.name,
        fileType: 'pdf',
        fileSize: uploadResult.fileSize || 'Dokumen PDF',
        uploadedAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        url: uploadResult.url,
        description: 'Berkas resmi Rundown Acara Waisak Nasional terunggah.'
      };

      if (updateWaisakContent) {
        updateWaisakContent({
          ...content,
          rundownPdf: updatedPdf,
          documents: [
            updatedPdf,
            ...(Array.isArray(content.documents) ? content.documents.filter(d => d.id !== content.rundownPdf?.id && d.id !== 'doc-waisak-1') : [])
          ]
        });
        showToast('Berkas PDF Rundown Acara berhasil diperbarui dan ditampilkan langsung!');
      }
    } catch (err) {
      console.error(err);
      alert('Gagal mengunggah berkas PDF: ' + err.message);
    } finally {
      setIsUploadingRundown(false);
      if (rundownFileInputRef.current) {
        rundownFileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      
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
        <span className="text-gray-700 font-bold">Waisak Nasional 2568 BE</span>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 animate-in slide-in-from-top-2 duration-200 shadow-sm">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 2. Hero Banner (Hanya Tampil pada Mode Admin, Disembunyikan untuk Pengunjung) */}
      {isAdmin && (
        <ScrollReveal direction="up" delay={40}>
          <div className="relative bg-gradient-to-r from-[#991b1b] to-[#7f1d1d] text-white p-8 sm:p-12 rounded-3xl shadow-xl overflow-hidden space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400 text-gray-950 text-xs font-black uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 fill-current" />
                  <span>Pusat Kegiatan Nasional</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                  {content.title || 'Tri Suci Waisak Nasional 2568 BE / 2026'}
                </h1>
                <p className="text-xs sm:text-sm text-red-100 max-w-2xl font-normal leading-relaxed">
                  {content.subtitle || 'Rangkaian Prosesi Suci Candi Mendut, Candi Pawon, dan Candi Agung Borobudur, Magelang, Jawa Tengah.'}
                </p>
              </div>

              {/* Quick Actions */}
              {isAdmin && (
                <div className="shrink-0 flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setIsEditorOpen(true)}
                    className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                    title="Edit konten Waisak"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Materi Waisak</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* 3. Navigation Tabs */}
      <ScrollReveal direction="up" delay={50}>
        <div className="bg-white p-2 rounded-2xl border border-gray-200 shadow-2xs flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setActiveTab('tema')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'tema'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {content.tabTitles?.tema || menuTitles?.waisakTabTema || 'Tema & Makna Waisak'}
            </button>
            <button
              onClick={() => setActiveTab('prosesi')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'prosesi'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {content.tabTitles?.prosesi || menuTitles?.waisakTabProsesi || 'Rundown Acara'}
            </button>
            <button
              onClick={() => setActiveTab('streaming')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'streaming'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {content.tabTitles?.streaming || menuTitles?.waisakTabStreaming || 'Live Streaming'}
            </button>
            <button
              onClick={() => setActiveTab('buku')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'buku'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{content.tabTitles?.buku || menuTitles?.bukuWaisak || 'Buku Acara Waisak'}</span>
            </button>

            {/* Sub-Menu Tambahan Kustom */}
            {Array.isArray(content.customTabs) &&
              content.customTabs
                .filter(ct => ct.id !== 'tab-karya-bakti' && ct.id !== 'tab-lampion' && ct.title !== 'Karya Bakti' && ct.title !== 'Festival Lampion')
                .map((ct) => (
                <button
                  key={ct.id}
                  onClick={() => setActiveTab(ct.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                    activeTab === ct.id
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'text-gray-700 bg-gray-50/80 hover:bg-gray-100 hover:text-gray-900 border border-gray-200'
                  }`}
                >
                  <span>{ct.title}</span>
                  {Array.isArray(ct.documents) && ct.documents.length > 0 && (
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded-full font-black ${
                        activeTab === ct.id
                          ? 'bg-white/20 text-white'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {ct.documents.length}
                    </span>
                  )}
                </button>
              ))}
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setEditorInitialTab('judulTab');
                setIsEditorOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer shadow-2xs"
              title="Kustomisasi & tambah judul tab sub-menu Waisak"
            >
              <Edit3 className="w-3.5 h-3.5 text-amber-700" />
              <span>Ubah / Tambah Judul Tab</span>
            </button>
          )}
        </div>
      </ScrollReveal>

      {/* 4. Tab Content */}
      <ScrollReveal direction="up" delay={60}>
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-10 shadow-xs space-y-6 text-sm text-gray-700">
        
        {/* TAB 1: Rundown Acara */}
        {activeTab === 'prosesi' && (() => {
          const activeRundownPdf = content.rundownPdf || (Array.isArray(content.documents) ? content.documents.find(
            (d) =>
              d.fileType === 'pdf' ||
              (d.fileName && d.fileName.toLowerCase().endsWith('.pdf')) ||
              (d.title && d.title.toLowerCase().endsWith('.pdf'))
          ) : null) || {
            id: "doc-rundown-waisak-2026",
            title: "Rundown Resmi Rangkaian Acara Tri Suci Waisak 2568 BE / 2026.pdf",
            fileName: "Rundown_Waisak_Nasional_2026.pdf",
            fileType: "pdf",
            fileSize: "2.4 MB",
            uploadedAt: "Mei 2026",
            url: "https://drive.google.com/file/d/1LJOuvf2gbLVtk5YkRsgO9nBv-c_71c6p/preview",
            description: "Jadwal resmi dan susunan rangkaian acara Tri Suci Waisak Nasional Candi Borobudur."
          };

          const driveInfo = parseGoogleDriveUrl(activeRundownPdf?.url);
          const pdfEmbedUrl = driveInfo.isGoogleDrive
            ? driveInfo.previewUrl
            : activeRundownPdf?.url?.startsWith('data:application/pdf')
              ? activeRundownPdf.url
              : `${activeRundownPdf?.url}#toolbar=1&navpanes=0&view=FitH`;

          const pdfViewUrl = driveInfo.isGoogleDrive ? driveInfo.viewUrl : activeRundownPdf?.url;
          const pdfDownloadUrl = driveInfo.isGoogleDrive ? driveInfo.downloadUrl : activeRundownPdf?.url;

          return (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* Header Bar */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-red-900 via-rose-900 to-amber-900 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/20">
                    <FileText className="w-6 h-6 text-amber-300" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-400 text-gray-950 shadow-xs">
                        Dokumen Resmi PDF
                      </span>
                      {activeRundownPdf?.fileSize && (
                        <span className="text-[11px] text-amber-100 font-medium">
                          Ukuran: {activeRundownPdf.fileSize}
                        </span>
                      )}
                      {activeRundownPdf?.uploadedAt && (
                        <span className="text-[11px] text-amber-200/80">
                          • Diperbarui: {activeRundownPdf.uploadedAt}
                        </span>
                      )}
                    </div>
                    <h2 className="font-extrabold text-base sm:text-lg text-white leading-tight">
                      {activeRundownPdf?.title || 'Rundown Resmi Rangkaian Acara Tri Suci Waisak'}
                    </h2>
                    {activeRundownPdf?.description && (
                      <p className="text-xs text-rose-100/90 mt-0.5 line-clamp-1">
                        {activeRundownPdf.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Toolbar */}
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  {isAdmin && (
                    <>
                      <input
                        ref={rundownFileInputRef}
                        type="file"
                        accept=".pdf,application/pdf"
                        className="sr-only"
                        onChange={handleDirectRundownUpload}
                      />
                      <button
                        type="button"
                        disabled={isUploadingRundown}
                        onClick={() => rundownFileInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-gray-950 text-xs font-black flex items-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-60"
                        title="Unggah berkas PDF baru untuk mengganti Rundown Acara"
                      >
                        {isUploadingRundown ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-gray-950 border-t-transparent rounded-full animate-spin" />
                            <span>Mengunggah PDF...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" />
                            <span>+ Unggah / Ganti PDF</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditorInitialTab('prosesi');
                          setIsEditorOpen(true);
                        }}
                        className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                        title="Kelola Pengaturan Dokumen Rundown"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {activeRundownPdf?.url && (
                    <>
                      <button
                        type="button"
                        disabled={isDownloadingPdf}
                        onClick={(e) => handleDownloadPdf(e, activeRundownPdf)}
                        className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold flex items-center gap-1.5 border border-white/20 shadow-xs transition-colors cursor-pointer active:scale-95 disabled:opacity-60"
                        title="Unduh berkas PDF Rundown Acara ke komputer / perangkat Anda"
                      >
                        {isDownloadingPdf ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Mengunduh...</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5" />
                            <span>Unduh PDF</span>
                          </>
                        )}
                      </button>

                      <a
                        href={pdfViewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Buka Dokumen di Tab Baru (Layar Penuh)"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Layar Penuh</span>
                      </a>
                    </>
                  )}
                </div>
              </div>

              {/* Direct Embedded PDF Viewer */}
              {activeRundownPdf?.url ? (
                <div className="rounded-2xl sm:rounded-3xl border border-gray-200 overflow-hidden bg-slate-900 shadow-md">
                  <div className="w-full h-[750px] sm:h-[880px] lg:h-[960px] bg-slate-800 relative">
                    <iframe
                      src={pdfEmbedUrl}
                      title={activeRundownPdf.title || 'Rundown Acara Waisak'}
                      sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-downloads"
                      className="w-full h-full border-0"
                      allow="autoplay; fullscreen"
                    />
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center border-2 border-dashed border-gray-200 rounded-3xl bg-gray-50/70 p-8 space-y-3">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto" />
                  <h3 className="font-bold text-gray-700 text-base">Belum Ada Berkas PDF Rundown Acara</h3>
                  <p className="text-xs text-gray-500 max-w-md mx-auto">
                    Berkas PDF Rundown resmi perayaan Tri Suci Waisak belum diunggah oleh Administrator.
                  </p>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => rundownFileInputRef.current?.click()}
                      className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Unggah Berkas PDF Sekarang</span>
                    </button>
                  )}
                </div>
              )}

              {/* Discreet Bottom Note */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-gray-500 px-2 py-1 gap-2">
                <span>* Berkas resmi dari Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (WALUBI).</span>
                {activeRundownPdf?.url && (
                  <a
                    href={pdfViewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-red-600 hover:underline font-semibold flex items-center gap-1"
                  >
                    Kendala pratinjau? Buka dokumen langsung di sini <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          );
        })()}

        {/* TAB 2: Live Streaming */}
        {activeTab === 'streaming' && (
          <div className="space-y-4">
            <h2 className="font-extrabold text-xl text-gray-900">
              {content.liveStream?.title || 'Siaran Langsung Detik-Detik Waisak Nasional'}
            </h2>
            
            <div className="aspect-16/9 rounded-3xl overflow-hidden bg-black shadow-xl">
              <iframe
                src={`https://www.youtube.com/embed/${content.liveStream?.youtubeId || 'Hy-5ZIqyXOA'}?rel=0`}
                title="Waisak Nasional Live Streaming"
                sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>

            <p className="text-xs text-gray-500 text-center font-medium">
              {content.liveStream?.subtitle || 'Disiarkan langsung melalui saluran resmi YouTube Media WALUBI dan TVRI Nasional.'}
            </p>
          </div>
        )}

        {/* TAB 3: Tema Waisak */}
        {activeTab === 'tema' && (
          <div className="space-y-5">
            <div className="p-8 rounded-3xl bg-amber-50 border border-amber-200 text-center space-y-3">
              <span className="text-xs font-black uppercase tracking-wider text-amber-800">Tema Resmi</span>
              <h3 className="text-xl sm:text-3xl font-black text-gray-900 leading-snug">
                "{content.theme?.title}"
              </h3>
              {content.theme?.subTheme && (
                <p className="text-base sm:text-xl font-bold text-gray-800 max-w-3xl mx-auto pt-3 leading-relaxed">
                  Sub-Tema: "{content.theme?.subTheme}"
                </p>
              )}
            </div>

            <div className="p-6 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
              <h3 className="font-bold text-gray-900 text-base">Makna Filosofis</h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal">
                {content.theme?.meaning}
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: Buku Acara Waisak */}
        {activeTab === 'buku' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header Showcase Buku */}
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-950 via-[#78350f] to-[#451a03] text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-md text-[11px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 shadow-xs">
                    Publikasi Resmi Waisak Nasional
                  </span>
                  <span className="px-3 py-1 rounded-md text-[11px] font-bold bg-white/10 text-amber-200 backdrop-blur-md">
                    {activeBooks.length} Edisi Tersedia
                  </span>
                </div>
                <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight">
                  Buku Acara & Panduan Tri Suci Waisak
                </h2>
                <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed font-normal">
                  Buku panduan resmi DPP WALUBI yang memuat susunan prosesi Candi Mendut - Candi Borobudur, jadwal puja bakti, meditasi detik-detik Waisak, dan doa keselamatan bangsa.
                </p>
              </div>

              <div className="shrink-0 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('buku-acara-waisak')}
                  className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/30 backdrop-blur-md transition-all flex items-center gap-2 cursor-pointer shadow-md"
                  title="Buka halaman penuh Buku Acara Waisak"
                >
                  <ExternalLink className="w-4 h-4 text-amber-300" />
                  <span>Halaman Lengkap</span>
                </button>
              </div>
            </div>

            {/* Featured Book Showcase (3D Cover & Actions) */}
            {selectedBook && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-gradient-to-br from-amber-50/50 via-white to-orange-50/30 p-6 sm:p-8 rounded-3xl border border-amber-200/80 shadow-xs">
                {/* Cover 3D */}
                <div className="md:col-span-5 flex justify-center py-2">
                  <div
                    className="relative group cursor-pointer"
                    onClick={() => handleOpenFlipbook(selectedBook)}
                    title="Klik untuk membaca Flipbook 3D interaktif"
                  >
                    <div className="relative w-56 sm:w-64 rounded-2xl overflow-hidden shadow-2xl border-2 border-white bg-white group-hover:scale-105 transition-transform duration-300">
                      <PdfCoverImage
                        pdfUrl={selectedBook.pdfUrl}
                        fallbackCover={selectedBook.cover || selectedBook.localCover}
                        alt={selectedBook.title}
                        showSpine={true}
                        className="w-full h-full object-cover aspect-[3/4]"
                      />
                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white space-y-2 p-4 text-center z-20">
                        <div className="w-12 h-12 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg font-bold">
                          <BookOpen className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-black tracking-wide uppercase">Buka Flipbook 3D</span>
                        <span className="text-[10px] text-amber-200 font-medium">Buku interaktif digital</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="md:col-span-7 space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
                        {selectedBook.year ? `Tahun ${selectedBook.year}` : 'Edisi Khusus'}
                      </span>
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>{selectedBook.pages || 64} Halaman Lengkap</span>
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                      {selectedBook.title}
                    </h3>

                    <p className="text-xs sm:text-sm font-bold text-amber-800">
                      {selectedBook.edition} {selectedBook.month ? `• ${selectedBook.month}` : ''}
                    </p>

                    {selectedBook.location && (
                      <p className="text-xs text-slate-600 flex items-center gap-1.5 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{selectedBook.location}</span>
                      </p>
                    )}
                  </div>

                  {selectedBook.theme && (
                    <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-300/60 text-xs space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 block">Tema Waisak:</span>
                      <p className="font-semibold text-slate-800 italic leading-relaxed">
                        "{selectedBook.theme}"
                      </p>
                    </div>
                  )}

                  {selectedBook.description && (
                    <p className="text-xs text-slate-600 leading-relaxed font-normal">
                      {selectedBook.description}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleOpenFlipbook(selectedBook)}
                      className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5 active:scale-95"
                      title="Baca buku dalam bentuk flipbook interaktif 3D"
                    >
                      <BookOpen className="w-4 h-4 text-slate-950" />
                      <span>Buka Flipbook 3D</span>
                    </button>

                    <a
                      href={selectedBook.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-300 transition-colors flex items-center gap-2"
                      title="Buka dokumen PDF asli di tab baru"
                    >
                      <ExternalLink className="w-4 h-4 text-slate-600" />
                      <span>Buka PDF Asli</span>
                    </a>

                    {selectedBookDrive.isGoogleDrive && selectedBookDrive.downloadUrl && (
                      <a
                        href={selectedBookDrive.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-300 transition-colors flex items-center gap-2"
                        title="Unduh berkas PDF buku acara"
                      >
                        <Download className="w-4 h-4 text-slate-600" />
                        <span>Unduh PDF</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Arsip Edisi Buku Lainnya */}
            {activeBooks.length > 1 && (
              <div className="space-y-3 pt-2">
                <h4 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-red-600" />
                  <span>Koleksi Edisi Buku Acara Waisak Lainnya</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {activeBooks.map((book) => {
                    const isSelected = selectedBook?.id === book.id;
                    return (
                      <div
                        key={book.id}
                        onClick={() => setSelectedBook(book)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                          isSelected
                            ? 'bg-amber-50/80 border-amber-500 ring-2 ring-amber-400/30 shadow-md'
                            : 'bg-white hover:bg-slate-50 border-slate-200 shadow-2xs hover:shadow-xs'
                        }`}
                      >
                        <div className="relative aspect-[3/4] rounded-xl overflow-hidden shadow-xs bg-slate-100">
                          <PdfCoverImage
                            pdfUrl={book.pdfUrl}
                            fallbackCover={book.cover || book.localCover}
                            alt={book.title}
                            showSpine={false}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100/70 px-1.5 py-0.2 rounded">
                            {book.year ? `Tahun ${book.year}` : book.edition}
                          </span>
                          <p className="text-xs font-bold text-slate-900 line-clamp-1 leading-snug">
                            {book.title}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenFlipbook(book);
                          }}
                          className="w-full py-1.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-[11px] transition-colors flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Flipbook</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SUB-MENU / TAB TAMBAHAN KUSTOM */}
        {(() => {
          const activeCustomTab = Array.isArray(content.customTabs)
            ? content.customTabs
                .filter(t => t.id !== 'tab-karya-bakti' && t.id !== 'tab-lampion' && t.title !== 'Karya Bakti' && t.title !== 'Festival Lampion')
                .find((t) => t.id === activeTab)
            : null;
          if (!activeCustomTab) return null;

          return (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h2 className="font-extrabold text-xl text-gray-900">
                    {activeCustomTab.contentTitle || activeCustomTab.title}
                  </h2>
                  {activeCustomTab.subtitle && (
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">
                      {activeCustomTab.subtitle}
                    </p>
                  )}
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditorInitialTab(activeCustomTab.id);
                      setIsEditorOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition-colors cursor-pointer shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-amber-700" />
                    <span>Edit Tab Ini</span>
                  </button>
                )}
              </div>

              {/* Uraian Materi Teks */}
              {activeCustomTab.content && (
                <div className="p-6 rounded-2xl bg-gray-50/80 border border-gray-200 space-y-3 leading-relaxed text-gray-700 text-sm">
                  {activeCustomTab.content.split('\n\n').map((paragraph, pIdx) => (
                    <p key={pIdx} className="leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}

              {/* Seksi Berkas Dokumen PDF & XLS/XLSX */}
              {Array.isArray(activeCustomTab.documents) && activeCustomTab.documents.length > 0 && (() => {
                const customPdfDocs = activeCustomTab.documents.filter(
                  (d) => d.fileType === 'pdf' || (d.fileName && d.fileName.toLowerCase().endsWith('.pdf'))
                );
                const activeCustomPdf =
                  customPdfDocs.find((d) => d.id === customTabSelectedPdfId) || customPdfDocs[0] || null;

                return (
                  <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-amber-50/70 via-red-50/30 to-slate-50 border border-amber-200/80 shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-xs shrink-0">
                          <Paperclip className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-black text-sm sm:text-base text-gray-900">
                            Unduhan Dokumen {activeCustomTab.title}
                          </h3>
                          <p className="text-xs text-gray-600">
                            Berkas resmi terkait {activeCustomTab.title} dalam format PDF & Excel
                          </p>
                        </div>
                      </div>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditorInitialTab(activeCustomTab.id);
                            setIsEditorOpen(true);
                          }}
                          className="text-xs font-bold text-red-600 hover:text-red-800 flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Kelola Dokumen</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                      {activeCustomTab.documents.map((doc, idx) => {
                        const isPdf =
                          doc.fileType === 'pdf' ||
                          (doc.fileName && doc.fileName.toLowerCase().endsWith('.pdf'));
                        return (
                          <div
                            key={doc.id || idx}
                            className={`p-4 rounded-2xl border bg-white shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3 ${
                              isPdf
                                ? activeCustomPdf?.id === doc.id
                                  ? 'border-red-500 ring-2 ring-red-400/30 shadow-sm'
                                  : 'border-red-200/80 hover:border-red-400'
                                : 'border-emerald-200/80 hover:border-emerald-400'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                                  isPdf
                                    ? 'bg-red-50 text-red-600 border border-red-100'
                                    : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                }`}
                              >
                                {isPdf ? (
                                  <FileText className="w-6 h-6" />
                                ) : (
                                  <FileSpreadsheet className="w-6 h-6" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <span
                                    className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                                      isPdf
                                        ? 'bg-red-100 text-red-700'
                                        : 'bg-emerald-100 text-emerald-700'
                                    }`}
                                  >
                                    {isPdf ? 'DOKUMEN PDF' : 'EXCEL SPREADSHEET'}
                                  </span>
                                  {doc.fileSize && (
                                    <span className="text-[11px] text-gray-500 font-medium">
                                      {doc.fileSize}
                                    </span>
                                  )}
                                </div>
                                <h4 className="font-bold text-sm text-gray-900 leading-snug line-clamp-2">
                                  {doc.title}
                                </h4>
                                {doc.description && (
                                  <p className="text-xs text-gray-600 mt-1 line-clamp-2 leading-relaxed">
                                    {doc.description}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs gap-2">
                              <span className="text-[11px] text-gray-400 truncate">
                                {doc.uploadedAt ? `Diperbarui: ${doc.uploadedAt}` : 'Berkas Resmi WALUBI'}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {isPdf && (
                                  <button
                                    type="button"
                                    onClick={() => setCustomTabSelectedPdfId(doc.id)}
                                    className={`px-2.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition-all cursor-pointer ${
                                      activeCustomPdf?.id === doc.id
                                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                    }`}
                                    title="Tampilkan dokumen langsung di halaman ini"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>{activeCustomPdf?.id === doc.id ? 'Ditampilkan' : 'Tampilkan'}</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => handleDownloadPdf(e, doc)}
                                  className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                                    isPdf
                                      ? 'bg-red-600 hover:bg-red-700 text-white shadow-xs'
                                      : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                                  }`}
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>{isPdf ? 'Unduh PDF' : 'Unduh Excel'}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* PRATINJAU LANGSUNG FILE PDF CUSTOM TAB DI HALAMAN INI */}
                    {activeCustomPdf && activeCustomPdf.url && (
                      <div className="rounded-2xl sm:rounded-3xl border-2 border-red-300 overflow-hidden bg-white shadow-md space-y-0 mt-5 animate-in fade-in duration-200">
                        <div className="px-4 sm:px-6 py-3.5 bg-gradient-to-r from-[#991b1b] via-[#881337] to-[#7f1d1d] text-white flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                              <FileText className="w-4 h-4 text-amber-300" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-gray-950">
                                  Pratinjau Dokumen Langsung
                                </span>
                                <h4 className="font-bold text-xs sm:text-sm text-white truncate max-w-xs sm:max-w-md">
                                  {activeCustomPdf.title}
                                </h4>
                              </div>
                              <p className="text-[11px] text-red-200 mt-0.5 hidden sm:block">
                                Dokumen ditampilkan langsung. Anda dapat membaca, memperbesar (zoom), menggulir halaman, atau mencetak berkas ini.
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => handleDownloadPdf(e, activeCustomPdf)}
                              className="px-3.5 py-1.5 rounded-xl bg-white text-red-800 hover:bg-red-50 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer active:scale-95"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Unduh PDF</span>
                            </button>
                            <a
                              href={activeCustomPdf.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                              title="Buka Dokumen di Tab Baru (Layar Penuh)"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </div>
                        </div>

                        {/* Frame Penampil PDF Langsung */}
                        <div className="w-full h-[650px] sm:h-[820px] bg-slate-100 relative">
                          <iframe
                            src={`${activeCustomPdf.url}#toolbar=1&navpanes=0&view=FitH`}
                            title={activeCustomPdf.title}
                            sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-downloads"
                            className="w-full h-full border-0"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          );
        })()}

      </div>
      </ScrollReveal>

      {/* Waisak Editor Modal */}
      <WaisakEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        initialTab={editorInitialTab || activeTab}
        onSuccess={(msg) => showToast(msg)}
      />

      {/* Flipbook 3D Reader Modal */}
      {isFlipbookOpen && flipbookPublication && (
        <MagazineFlipbookModal
          isOpen={isFlipbookOpen}
          onClose={() => {
            setIsFlipbookOpen(false);
            setFlipbookPublication(null);
          }}
          magazine={flipbookPublication}
        />
      )}

    </div>
  );
}
