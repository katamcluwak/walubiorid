import React, { useState, useEffect, useRef } from 'react';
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
  ExternalLink
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { DEFAULT_WAISAK_CONTENT } from '../data/defaultSiteContent';
import WaisakEditorModal from '../components/admin/WaisakEditorModal';
import { parseGoogleDriveUrl } from '../utils/googleDrive';
import { uploadFile } from '../utils/fileUploadHelper';
import ScrollReveal from '../components/common/ScrollReveal';

export default function WaisakPage({ onNavigate }) {
  const { waisakContent, updateWaisakContent, currentUser, isAuthenticated, menuTitles } = useAdmin();
  const [activeTab, setActiveTab] = useState('prosesi');
  const [editorInitialTab, setEditorInitialTab] = useState('prosesi');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [selectedPdfId, setSelectedPdfId] = useState(null);
  const [customTabSelectedPdfId, setCustomTabSelectedPdfId] = useState(null);
  const [isUploadingRundown, setIsUploadingRundown] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const rundownFileInputRef = useRef(null);

  const content = waisakContent || DEFAULT_WAISAK_CONTENT;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (activeTab === 'panduan' || activeTab === 'tab-karya-bakti' || activeTab === 'tab-lampion') {
      setActiveTab('prosesi');
    }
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
              <div className="shrink-0 flex flex-wrap items-center gap-2">
                <button
                  onClick={() => onNavigate && onNavigate('buku-acara-waisak')}
                  className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-md font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                  title="Buka Buku Acara Waisak (Flipbook 3D & Arsip PDF)"
                >
                  <BookOpen className="w-4 h-4 text-amber-300" />
                  <span>Buku Acara Waisak</span>
                </button>

                <button
                  onClick={() => setIsEditorOpen(true)}
                  className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                  title="Edit konten Waisak"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Materi Waisak</span>
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* 3. Navigation Tabs */}
      <ScrollReveal direction="up" delay={50}>
        <div className="bg-white p-2 rounded-2xl border border-gray-200 shadow-2xs flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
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
              onClick={() => setActiveTab('tema')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'tema'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {content.tabTitles?.tema || menuTitles?.waisakTabTema || 'Tema & Makna Waisak'}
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

    </div>
  );
}
