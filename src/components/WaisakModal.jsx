import React, { useState } from 'react';
import {
  X,
  Sparkles,
  MapPin,
  Calendar,
  Clock,
  Video,
  BookOpen,
  AlertCircle,
  FileText,
  FileSpreadsheet,
  Download,
  Paperclip,
  Eye,
  EyeOff,
  Maximize2,
  ExternalLink
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { DEFAULT_WAISAK_CONTENT } from '../data/defaultSiteContent';
import { parseGoogleDriveUrl } from '../utils/googleDrive';

// ── Komponen PDF Viewer Inline ────────────────────────────────────────────────
function PdfViewer({ url, title, onClose }) {
  return (
    <div className="fixed inset-0 z-[99999] bg-black/90 backdrop-blur-sm flex flex-col animate-in fade-in duration-200">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-950 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-red-600/20 border border-red-500/30 flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 text-red-400" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-white truncate max-w-[280px] sm:max-w-lg">{title}</p>
            <p className="text-[10px] text-gray-400 font-medium">Tampilan Langsung (Live Preview)</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={url}
            download={title}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Unduh</span>
          </a>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-red-600/80 text-white transition-colors cursor-pointer"
            title="Tutup Tampilan PDF"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      {/* PDF Embed */}
      <div className="flex-1 overflow-hidden">
        <iframe
          src={url}
          title={title}
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-downloads"
          className="w-full h-full border-0"
          style={{ minHeight: '100%' }}
        />
      </div>
    </div>
  );
}

// ── Kartu Dokumen dengan Preview Inline ───────────────────────────────────────
function DocCard({ doc }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [inlineExpanded, setInlineExpanded] = useState(false);

  const isPdf =
    doc.fileType === 'pdf' ||
    (doc.fileName && doc.fileName.toLowerCase().endsWith('.pdf'));

  return (
    <>
      {/* Fullscreen PDF Viewer (portal-like overlay) */}
      {previewOpen && isPdf && (
        <PdfViewer
          url={doc.url}
          title={doc.title || doc.fileName || 'Dokumen PDF'}
          onClose={() => setPreviewOpen(false)}
        />
      )}

      <div
        className={`rounded-xl border bg-white shadow-xs flex flex-col gap-0 transition-all overflow-hidden ${
          isPdf ? 'border-red-200 hover:border-red-300' : 'border-emerald-200 hover:border-emerald-300'
        }`}
      >
        {/* Card Header */}
        <div className="p-3.5 flex items-start gap-2.5">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              isPdf ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
            }`}
          >
            {isPdf ? <FileText className="w-5 h-5" /> : <FileSpreadsheet className="w-5 h-5" />}
          </div>
          <div className="min-w-0 flex-1">
            <span
              className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                isPdf ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {isPdf ? 'PDF' : 'EXCEL'}
            </span>
            <h5 className="font-bold text-xs text-gray-900 mt-1 leading-snug line-clamp-2">
              {doc.title}
            </h5>
            {doc.fileSize && (
              <p className="text-[10px] text-gray-400 mt-0.5">{doc.fileSize}</p>
            )}
          </div>
        </div>

        {/* Inline PDF Preview (collapsed/expanded) */}
        {isPdf && inlineExpanded && (
          <div className="border-t border-red-100 bg-gray-50" style={{ height: '480px' }}>
            <iframe
              src={doc.url}
              title={doc.title}
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-downloads"
              className="w-full h-full border-0"
            />
          </div>
        )}

        {/* Action Footer */}
        <div className="px-3.5 py-2.5 border-t border-gray-100 flex items-center justify-between gap-2 bg-gray-50/60">
          {isPdf ? (
            <div className="flex items-center gap-1.5">
              {/* Tombol Preview Inline */}
              <button
                type="button"
                onClick={() => setInlineExpanded((v) => !v)}
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors cursor-pointer"
                title={inlineExpanded ? 'Sembunyikan tampilan' : 'Tampilkan PDF langsung di sini'}
              >
                {inlineExpanded ? (
                  <><EyeOff className="w-3 h-3" /><span>Sembunyikan</span></>
                ) : (
                  <><Eye className="w-3 h-3" /><span>Tampilkan</span></>
                )}
              </button>
              {/* Tombol Fullscreen */}
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200 transition-colors cursor-pointer"
                title="Buka tampilan layar penuh"
              >
                <Maximize2 className="w-3 h-3" />
                <span className="hidden sm:inline">Layar Penuh</span>
              </button>
            </div>
          ) : (
            <div />
          )}

          <a
            href={doc.url}
            download={doc.fileName || doc.title}
            target="_blank"
            rel="noopener noreferrer"
            className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              isPdf
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh</span>
          </a>
        </div>
      </div>
    </>
  );
}

export default function WaisakModal({ isOpen, onClose }) {
  const { waisakContent, menuTitles } = useAdmin();
  const [activeTab, setActiveTab] = useState('tema');

  const content = waisakContent || DEFAULT_WAISAK_CONTENT;

  const handleDownloadPdf = async (e, targetDoc) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!targetDoc?.url) return;

    const drive = parseGoogleDriveUrl(targetDoc.url);
    const rawName = targetDoc.fileName || targetDoc.title || 'Rundown_Waisak_2026.pdf';
    const cleanFileName = rawName.toLowerCase().endsWith('.pdf') ? rawName : `${rawName}.pdf`;

    if (drive.isGoogleDrive) {
      const gdriveDl = drive.downloadUrl || `https://drive.google.com/uc?export=download&id=${drive.fileId}`;
      window.open(gdriveDl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (targetDoc.url.startsWith('data:') || targetDoc.url.startsWith('blob:')) {
      const link = document.createElement('a');
      link.href = targetDoc.url;
      link.download = cleanFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    try {
      const response = await fetch(targetDoc.url);
      if (!response.ok) throw new Error('Gagal');
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = cleanFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 15000);
    } catch {
      const link = document.createElement('a');
      link.href = targetDoc.url;
      link.download = cleanFileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Banner Header with Borobudur theme */}
        <div className="relative bg-gradient-to-r from-[#991b1b] to-[#7f1d1d] text-white p-6 sm:p-8">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-gray-950 text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 fill-current" />
              <span>Pusat Kegiatan Nasional</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Tri Suci Waisak Nasional 2568 BE / 2026
            </h2>
            <p className="text-xs sm:text-sm text-red-100 font-medium">
              Rangkaian Prosesi Suci Candi Mendut, Candi Pawon, dan Candi Agung Borobudur, Magelang, Jawa Tengah
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="px-6 bg-gray-50 border-b border-gray-200 flex items-center gap-2 overflow-x-auto py-2.5">
          <button
            onClick={() => setActiveTab('tema')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'tema'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-gray-600 hover:bg-white hover:text-gray-900'
            }`}
          >
            {content.tabTitles?.tema || menuTitles?.waisakTabTema || 'Tema & Makna Waisak'}
          </button>
          <button
            onClick={() => setActiveTab('prosesi')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'prosesi'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-gray-600 hover:bg-white hover:text-gray-900'
            }`}
          >
            {content.tabTitles?.prosesi || menuTitles?.waisakTabProsesi || 'Rundown Acara'}
          </button>
          <button
            onClick={() => setActiveTab('streaming')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'streaming'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-gray-600 hover:bg-white hover:text-gray-900'
            }`}
          >
            {content.tabTitles?.streaming || menuTitles?.waisakTabStreaming || 'Live Streaming'}
          </button>

          {/* Sub-Menu Tambahan Kustom */}
          {Array.isArray(content.customTabs) &&
            content.customTabs
              .filter(ct => ct.id !== 'tab-karya-bakti' && ct.id !== 'tab-lampion' && ct.title !== 'Karya Bakti' && ct.title !== 'Festival Lampion')
              .map((ct) => (
              <button
                key={ct.id}
                onClick={() => setActiveTab(ct.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  activeTab === ct.id
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-gray-700 bg-white hover:bg-gray-100 hover:text-gray-900 border border-gray-200'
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

        {/* Content */}
        <div className="overflow-y-auto p-6 sm:p-8 flex-1 space-y-6 text-sm text-gray-700">
          
          {/* TAB 1: Rundown Acara (Hanya Berisi File PDF yang Ditampilkan Langsung) */}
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
              <div className="space-y-4 animate-in fade-in duration-200">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-red-900 via-rose-900 to-amber-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-amber-300" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-gray-950">
                          Dokumen PDF Resmi
                        </span>
                        {activeRundownPdf?.fileSize && (
                          <span className="text-[11px] text-amber-100 font-medium">
                            {activeRundownPdf.fileSize}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-xs sm:text-sm text-white truncate max-w-xs sm:max-w-md mt-0.5">
                        {activeRundownPdf?.title || 'Rundown Acara Waisak Nasional'}
                      </h4>
                    </div>
                  </div>

                  {activeRundownPdf?.url && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => handleDownloadPdf(e, activeRundownPdf)}
                        className="px-3 py-1.5 rounded-xl bg-white text-red-800 hover:bg-red-50 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer active:scale-95"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh PDF</span>
                      </button>
                      <a
                        href={pdfViewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                        title="Buka di Tab Baru (Layar Penuh)"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                </div>

                {activeRundownPdf?.url ? (
                  <div className="w-full h-[520px] sm:h-[620px] rounded-2xl overflow-hidden bg-slate-900 border border-gray-200 shadow-inner">
                    <iframe
                      src={pdfEmbedUrl}
                      title={activeRundownPdf.title || 'Rundown Acara Waisak'}
                      sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-downloads"
                      className="w-full h-full border-0"
                      allow="autoplay; fullscreen"
                    />
                  </div>
                ) : (
                  <div className="py-12 text-center border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50 p-6">
                    <p className="text-xs font-bold text-gray-500">Belum ada berkas PDF Rundown Acara yang diunggah.</p>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 2: Live Streaming */}
          {activeTab === 'streaming' && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-gray-900 text-base">
                Siaran Langsung Detik-Detik Waisak Nasional
              </h3>
              
              <div className="aspect-16/9 rounded-2xl overflow-hidden bg-black shadow-lg">
                <iframe
                  src="https://www.youtube.com/embed/Hy-5ZIqyXOA?rel=0"
                  title="Waisak Nasional Live Streaming"
                  sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>

              <p className="text-xs text-gray-500 text-center font-medium">
                Disiarkan langsung melalui saluran resmi YouTube Media WALUBI dan TVRI Nasional.
              </p>
            </div>
          )}

          {/* TAB 3: Tema Waisak */}
          {activeTab === 'tema' && (
            <div className="space-y-4">
              <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-2">
                <span className="text-xs font-black uppercase tracking-wider text-amber-800">Tema Resmi</span>
                <h4 className="text-xl sm:text-2xl font-black text-gray-900">
                  "{content.theme?.title || "Untuk Hidup Bahagia Sebagai Makhluk dan Manusia, Marilah Kita Meningkatkan Kesadaran yang Diajarkan oleh Sang Buddha"}"
                </h4>
                <p className="text-base sm:text-xl font-bold text-gray-800 max-w-3xl mx-auto pt-2 sm:pt-3 leading-relaxed">
                  Sub-Tema: "{content.theme?.subTheme || "Hindarilah Akibat Keserakahan Duniawi, Kebodohan, Kemarahan, dan Kebencian."}"
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-gray-200 space-y-3">
                <h4 className="font-bold text-gray-900 text-sm">Makna Filosofis</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Perayaan Tri Suci Waisak memperingati tiga peristiwa luhur dalam kehidupan Buddha Gautama: Kelahiran Pangeran Siddharta, Pencapaian Pencerahan Agung menjadi Buddha di bawah Pohon Bodhi, dan Parinibbana (wafatnya Sang Buddha). WALUBI mengajak seluruh umat untuk mempraktikkan ajaran cinta kasih tanpa batas (Metta) dan welas asih (Karuna).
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
              <div className="space-y-5">
                <div>
                  <h3 className="font-extrabold text-gray-900 text-base">
                    {activeCustomTab.contentTitle || activeCustomTab.title}
                  </h3>
                  {activeCustomTab.subtitle && (
                    <p className="text-xs text-gray-500 mt-1">
                      {activeCustomTab.subtitle}
                    </p>
                  )}
                </div>

                {/* Uraian Teks Materi */}
                {activeCustomTab.content && (
                  <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200 space-y-2.5 text-xs text-gray-700 leading-relaxed">
                    {activeCustomTab.content.split('\n\n').map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}
                  </div>
                )}

                {/* Berkas Dokumen PDF & XLS/XLSX — dengan Live Preview */}
                {Array.isArray(activeCustomTab.documents) && activeCustomTab.documents.length > 0 && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-50/70 via-red-50/30 to-slate-50 border border-amber-200 shadow-xs space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-gray-900">
                        <Paperclip className="w-4 h-4 text-red-600" />
                        <h4 className="font-black text-xs uppercase tracking-wider">
                          Berkas Dokumen ({activeCustomTab.title})
                        </h4>
                      </div>
                      <span className="text-[10px] text-red-600 font-bold bg-red-50 border border-red-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Eye className="w-3 h-3" /> Live Preview
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeCustomTab.documents.map((doc, idx) => (
                        <DocCard key={doc.id || idx} doc={doc} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

        </div>

      </div>
    </div>
  );
}
