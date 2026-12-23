import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  User,
  MapPin,
  Tag,
  Edit3,
  Check,
  Eye,
  AlertCircle,
  ExternalLink,
  Share2,
  Building2,
  ShieldCheck,
  Sparkles,
  Maximize2,
  MessageCircle
} from 'lucide-react';
import ArticlePhotoCollage from '../common/ArticlePhotoCollage';
import { isBoilerplateText } from '../../context/AdminContext';
import { sanitizeArticleHtml } from '../../utils/sanitizeHtml';
import { getArticleFullContent } from '../../data/articlesContentData';
import CuratorWhatsAppModal from './CuratorWhatsAppModal';

/**
 * ArticlePreviewModal
 * ─────────────────────────────────────────────────────────────────────────────
 * Modal Preview Artikel Kontributor DPD / Majelis / Warta WALUBI
 * Memungkinkan Administrator menginspeksi seluruh konten secara visual,
 * membaca foto, kutipan, dan teks berita sebelum menekan "Setujui" atau "Tolak".
 * ─────────────────────────────────────────────────────────────────────────────
 */
export default function ArticlePreviewModal({
  isOpen,
  onClose,
  article,
  onApprove,
  onReject,
  onEdit,
  isAdmin = true
}) {
  const [rejectNote, setRejectNote] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [isCuratorWaModalOpen, setIsCuratorWaModalOpen] = useState(false);

  if (!isOpen || !article) return null;

  const status = article.status || 'published';
  const isPending = status === 'pending';
  const isRejected = status === 'rejected';
  const isPublished = status === 'published';

  const isDpdArticle = article.category === 'Warta DPD Walubi' || Boolean(article.dpd);
  const isMajelisArticle = article.category === 'Warta Majelis' || Boolean(article.majelis);

  const imagesList = Array.isArray(article.images) && article.images.length > 0
    ? article.images
    : (article.image ? [article.image] : []);

  const effectiveContent = article.content || getArticleFullContent(article.id) || '';

  const handleApproveAction = () => {
    if (onApprove) {
      onApprove(article.id);
      onClose();
    }
  };

  const handleRejectAction = () => {
    if (onReject) {
      onReject(article.id, rejectNote);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-200 flex flex-col max-h-[92vh]">
        
        {/* ── STICKY TOPBAR ── */}
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-5 sm:px-6 py-3.5 border-b border-gray-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 border border-blue-200">
              <Eye className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black text-gray-900 truncate">
                  Pratinjau Artikel Kontributor
                </span>
                {isPending && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    Menunggu Validasi
                  </span>
                )}
                {isPublished && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Sudah Terbit
                  </span>
                )}
                {isRejected && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1">
                    <XCircle className="w-3 h-3 text-rose-600" />
                    Ditolak
                  </span>
                )}
              </div>
              <p className="text-[11px] text-gray-500 truncate mt-0.5">
                {article.category || 'Warta DPD Walubi'} • ID #{article.id}
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && isPending && (
              <>
                <button
                  type="button"
                  onClick={handleApproveAction}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  title="Setujui dan Publikasikan artikel ini sekarang"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Setujui</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowRejectInput(v => !v)}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  title="Tolak atau minta revisi"
                >
                  <X className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Tolak</span>
                </button>
              </>
            )}

            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(article);
                }}
                className="p-2 text-gray-600 hover:text-blue-700 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer"
                title="Edit data artikel ini"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
              title="Tutup Pratinjau"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── BANNER INFORMASI VALIDASI ── */}
        {isPending && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Perhatian:</strong> Artikel ini dikirim oleh kontributor dan <strong>belum tampil ke publik</strong>. Harap tinjau kebenaran isi, foto, dan etika penulisan sebelum menyetujui.
              </span>
            </div>
            {isDpdArticle && article.dpd && (
              <span className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 font-bold flex items-center gap-1">
                <MapPin className="w-3 h-3 text-red-600" />
                DPD WALUBI {article.dpd}
              </span>
            )}
          </div>
        )}

        {/* Form Alasan Penolakan (jika tombol tolak diklik) */}
        {showRejectInput && isPending && (
          <div className="bg-rose-50 border-b border-rose-200 px-6 py-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-900 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-600" />
                Tulis Alasan Penolakan / Catatan Revisi:
              </span>
              <button
                type="button"
                onClick={() => setShowRejectInput(false)}
                className="text-xs text-rose-600 hover:underline cursor-pointer"
              >
                Batal
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={rejectNote}
                onChange={e => setRejectNote(e.target.value)}
                placeholder="Contoh: Lampirkan foto dengan resolusi lebih jelas / perbaiki redaksi kalimat..."
                className="flex-1 px-3 py-1.5 text-xs bg-white border border-rose-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              />
              <button
                type="button"
                onClick={handleRejectAction}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs cursor-pointer shadow-xs"
              >
                Konfirmasi Tolak
              </button>
            </div>
          </div>
        )}

        {/* ── KONTEN ARTIKEL LENGKAP (SCROLLABLE BODY) ── */}
        <div className="overflow-y-auto px-6 sm:px-10 py-6 space-y-6 text-gray-800">

          {/* Kategori, Label DPD, & Tanggal */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-full font-black uppercase tracking-wider bg-red-100 text-red-700">
              {article.category || 'Warta DPD Walubi'}
            </span>

            {article.dpd && (
              <span className="px-3 py-1 rounded-full font-bold bg-blue-100 text-blue-800 flex items-center gap-1">
                <Building2 className="w-3 h-3" />
                DPD {article.dpd}
              </span>
            )}

            {article.majelis && (
              <span className="px-3 py-1 rounded-full font-bold bg-purple-100 text-purple-800 flex items-center gap-1">
                <Building2 className="w-3 h-3" />
                {article.majelis}
              </span>
            )}

            <span className="text-gray-400">•</span>
            <span className="text-gray-500 font-medium flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              {article.date || 'Hari ini'}
            </span>

            {article.readTime && (
              <>
                <span className="text-gray-400">•</span>
                <span className="text-gray-500 font-medium flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  {article.readTime}
                </span>
              </>
            )}
          </div>

          {/* Judul Artikel */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 leading-tight">
            {article.title}
          </h1>

          {/* Profil Kontributor / Penulis */}
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-600 to-red-700 text-white flex items-center justify-center font-black text-base shadow-sm shrink-0">
                {(article.author || 'W').charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
                  Kontributor / Penulis Berita
                </p>
                <p className="text-sm font-black text-gray-900">
                  {article.author || 'Kontributor WALUBI'}
                </p>
                {(article.dpd || article.majelis) && (
                  <p className="text-xs text-blue-700 font-medium">
                    {article.dpd ? `Pengurus DPD WALUBI Provinsi ${article.dpd}` : article.majelis}
                  </p>
                )}
              </div>
            </div>

            <div className="text-right text-xs text-gray-500">
              <p className="font-semibold">Status Saat Ini:</p>
              <p className={`font-black uppercase tracking-wider ${
                isPending ? 'text-amber-600' : isPublished ? 'text-emerald-600' : 'text-rose-600'
              }`}>
                {status}
              </p>
            </div>
          </div>

          {/* Featured Image & Photo Collage */}
          {imagesList.length > 0 && (
            <div className="space-y-3">
              <ArticlePhotoCollage
                primaryImage={article.image || imagesList[0]}
                extraImages={imagesList}
                htmlContent={effectiveContent}
                articleTitle={article.title}
              />
            </div>
          )}

          {/* Smart Quote (jika ada) */}
          {article.quote && !isBoilerplateText(article.quote) && (
            <blockquote className="p-4 rounded-2xl bg-blue-50/70 border-l-4 border-blue-600 text-blue-900 font-medium italic text-sm">
              <p className="font-bold text-xs uppercase tracking-wider text-blue-700 mb-1">
                Kutipan Sorotan
              </p>
              "{article.quote}"
            </blockquote>
          )}

          {/* Full Content Body */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-gray-400 border-b border-gray-100 pb-2">
              Isi Lengkap Artikel
            </h3>
            <div
              className="article-content article-body prose prose-sm sm:prose-base max-w-none text-gray-800 leading-relaxed font-normal space-y-4"
              dangerouslySetInnerHTML={{
                __html: sanitizeArticleHtml(
                  isBoilerplateText(effectiveContent)
                    ? effectiveContent.replace(/<p[^>]*>.*?dalam pemberitaan resmi yang dilansir oleh media buddhis.*?<\/p>/gis, '')
                    : (effectiveContent || `<p>${article.excerpt || 'Tidak ada teks isi berita.'}</p>`)
                )
              }}
            />
          </div>

          {/* Hashtags / Kata Kunci */}
          {Array.isArray(article.hashtags) && article.hashtags.length > 0 && (
            <div className="pt-4 border-t border-gray-100 flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5" /> Tagar:
              </span>
              {article.hashtags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700"
                >
                  {tag.startsWith('#') ? tag : `#${tag}`}
                </span>
              ))}
            </div>
          )}

        </div>

        {/* ── STICKY FOOTER ACTIONS ── */}
        <div className="sticky bottom-0 z-20 bg-gray-50 border-t border-gray-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <ShieldCheck className="w-4 h-4 text-gray-400" />
            <span>Panel Moderasi Administrator DPP WALUBI</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Tutup Pratinjau
            </button>

            {/* Tombol Kirim Pratayang ke WhatsApp Kurator (Rusidi, Yoga, Dwipo) */}
            <button
              type="button"
              onClick={() => setIsCuratorWaModalOpen(true)}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              title="Kirim pratayang ke WhatsApp Kurator (Rusidi, Yoga, Dwipo)"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Kirim Pratayang WA</span>
            </button>

            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(article);
                }}
                className="px-4 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Artikel</span>
              </button>
            )}

            {isAdmin && isPending && (
              <>
                <button
                  type="button"
                  onClick={() => setShowRejectInput(v => !v)}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Tolak Berita</span>
                </button>

                <button
                  type="button"
                  onClick={handleApproveAction}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Setujui & Publikasikan</span>
                </button>
              </>
            )}
          </div>
        </div>

      </div>

      {/* Modal Notifikasi & Pengaturan WhatsApp Kurator */}
      <CuratorWhatsAppModal
        isOpen={isCuratorWaModalOpen}
        onClose={() => setIsCuratorWaModalOpen(false)}
        article={article}
        initialTab="send"
      />
    </div>
  );
}
