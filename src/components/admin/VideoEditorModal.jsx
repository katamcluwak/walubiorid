import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Video,
  Play,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Star,
  ExternalLink,
  ShieldCheck,
  Check
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import CaptchaBox from '../common/CaptchaBox';

export default function VideoEditorModal({
  isOpen,
  onClose,
  initialData = null,
  onSuccess
}) {
  const { addVideoItem, updateVideoItem, updateVideo, currentUser } = useAdmin();

  const [title, setTitle] = useState('');
  const [youtubeId, setYoutubeId] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Dokumentasi');
  const [duration, setDuration] = useState('12:00');
  const [isFeatured, setIsFeatured] = useState(false);

  // Security & Captcha validation (Pre-validated for logged-in Administrator)
  const [isCaptchaValid, setIsCaptchaValid] = useState(true);
  const [captchaError, setCaptchaError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Lock body scroll and handle Escape key
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Load initialData when modal opens
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setYoutubeId(initialData.youtubeId || '');
      setSubtitle(initialData.subtitle || '');
      setAuthor(initialData.author || 'Tim Media WALUBI');
      setCategory(initialData.category || 'Dokumentasi');
      setDuration(initialData.duration || '12:00');
      setIsFeatured(Boolean(initialData.isFeatured));
    } else {
      setTitle('');
      setYoutubeId('Hy-5ZIqyXOA');
      setSubtitle('');
      setAuthor(currentUser?.name ? `Tim Media WALUBI (${currentUser.name})` : 'Tim Media WALUBI');
      setCategory('Dokumentasi');
      setDuration('10:00');
      setIsFeatured(false);
    }
    // Administrator status defaults to verified
    setIsCaptchaValid(true);
    setCaptchaError('');
  }, [initialData, isOpen, currentUser]);

  if (!isOpen) return null;

  // Extract clean 11-char YouTube ID from various URL formats
  const parseYouTubeId = (input) => {
    if (!input) return '';
    let clean = input.trim();
    if (clean.includes('watch?v=')) {
      clean = clean.split('watch?v=')[1].split('&')[0];
    } else if (clean.includes('youtu.be/')) {
      clean = clean.split('youtu.be/')[1].split('?')[0];
    } else if (clean.includes('/embed/')) {
      clean = clean.split('/embed/')[1].split('?')[0];
    } else if (clean.includes('/shorts/')) {
      clean = clean.split('/shorts/')[1].split('?')[0];
    }
    return clean;
  };

  const previewYtId = parseYouTubeId(youtubeId);

  const handleSubmit = (e) => {
    e.preventDefault();
    setCaptchaError('');

    if (!title.trim()) {
      alert('Judul video wajib diisi!');
      return;
    }

    const cleanYtId = parseYouTubeId(youtubeId);
    if (!cleanYtId) {
      alert('ID YouTube atau URL video wajib diisi!');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        ...(initialData || {}),
        title: title.trim(),
        youtubeId: cleanYtId,
        subtitle: subtitle.trim(),
        author: author.trim() || 'Tim Media WALUBI',
        category: category.trim() || 'Dokumentasi',
        duration: duration.trim() || initialData?.duration || '10:00',
        timeAgo: initialData?.timeAgo || 'Baru diperbarui',
        views: initialData?.views || '1',
        comments: initialData?.comments || 0,
        likes: initialData?.likes || 0,
        isFeatured
      };

      if (initialData?.id) {
        updateVideoItem(initialData.id, payload);
        if (isFeatured) {
          updateVideo(payload);
        }
        if (onSuccess) onSuccess(`Video "${payload.title}" berhasil diperbarui!`);
      } else {
        const created = addVideoItem(payload);
        if (isFeatured) {
          updateVideo(created || payload);
        }
        if (onSuccess) onSuccess(`Video baru "${payload.title}" berhasil ditambahkan ke galeri!`);
      }

      onClose();
    } catch (err) {
      console.error('Error saving video:', err);
      alert('Terjadi kendala saat menyimpan video. Silakan coba kembali.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[99999] overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-slate-900 to-slate-800 text-white sticky top-0 z-20 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400">
              <Video className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
                <span>{initialData?.id ? 'Edit Video Dokumentasi' : 'Tambah Video Dokumentasi Baru'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-bold">
                  Admin
                </span>
              </h3>
              <p className="text-[11px] text-gray-300">
                Kelola koleksi video liputan dan dokumentasi audio-visual WALUBI
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-300 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
            title="Tutup (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4 text-xs text-gray-700">
          
          {/* Judul Video */}
          <div className="space-y-1.5">
            <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
              Judul Video <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Dokumentasi Waisak Nasional Borobudur"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold text-xs text-gray-900 focus:bg-white focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all"
            />
          </div>

          {/* YouTube Video ID / URL */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                YouTube Video ID / URL Video <span className="text-red-500">*</span>
              </label>
              {previewYtId && (
                <a
                  href={`https://www.youtube.com/watch?v=${previewYtId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-red-600 hover:text-red-700 font-bold flex items-center gap-1"
                >
                  <span>Buka di YouTube</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <input
              type="text"
              required
              value={youtubeId}
              onChange={(e) => setYoutubeId(e.target.value)}
              placeholder="Contoh: Hy-5ZIqyXOA atau https://www.youtube.com/watch?v=..."
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs text-gray-900 focus:bg-white focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all"
            />
            <p className="text-[10px] text-gray-500">
              Mendukung format link YouTube lengkap (youtube.com/watch?v=...), link pendek (youtu.be/...), Shorts, atau 11 karakter kode ID.
            </p>
          </div>

          {/* Realtime YouTube Player Preview */}
          {previewYtId && (
            <div className="space-y-1.5">
              <span className="block font-bold text-gray-700 uppercase tracking-wider text-[10px]">
                Pratinjau Pemutar Video:
              </span>
              <div className="aspect-16/9 rounded-2xl overflow-hidden bg-black shadow-md border border-gray-200">
                <iframe
                  src={`https://www.youtube.com/embed/${previewYtId}?rel=0`}
                  title="Preview Video Dokumentasi"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          )}

          {/* Kategori & Pembuat */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Kategori Video
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl font-semibold text-xs text-gray-900 focus:bg-white focus:outline-none focus:border-red-600"
              >
                <option value="Dokumentasi">Dokumentasi</option>
                <option value="Bakti Sosial">Bakti Sosial</option>
                <option value="Waisak Nasional">Waisak Nasional</option>
                <option value="Organisasi">Organisasi & Rakernas</option>
                <option value="Dharma">Dharma & Pembinaan</option>
                <option value="Pesan Tokoh & Kebangsaan">Pesan Tokoh & Kebangsaan</option>
                <option value="Siaran Langsung (Live)">Siaran Langsung (Live)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Pembuat / Pengunggah
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Contoh: Tim Media WALUBI"
                className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:border-red-600"
              />
            </div>
          </div>

          {/* Durasi */}
          <div className="space-y-1.5">
            <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
              Estimasi Durasi Video (MM:SS)
            </label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Contoh: 12:45 atau 04:20"
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:border-red-600 font-mono"
            />
          </div>

          {/* Deskripsi Singkat */}
          <div className="space-y-1.5">
            <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
              Deskripsi Singkat / Ringkasan Video
            </label>
            <textarea
              rows="3"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Uraikan intisari liputan dalam video ini..."
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 leading-relaxed focus:bg-white focus:outline-none focus:border-red-600"
            />
          </div>

          {/* Checkbox Jadikan Video Utama */}
          <div className="p-3.5 bg-red-50/70 rounded-xl border border-red-200/80 hover:bg-red-50 transition-colors">
            <label className="flex items-center gap-2.5 cursor-pointer font-bold text-red-800 text-xs select-none">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded border-red-300 focus:ring-red-500 cursor-pointer"
              />
              <Star className={`w-4 h-4 ${isFeatured ? 'fill-current text-red-600' : 'text-red-400'}`} />
              <span>Jadikan Video Utama di Beranda Depan & Halaman Video</span>
            </label>
          </div>

          {/* Verifikasi Keamanan Administrator */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                <Sparkles className="w-4 h-4 text-red-600" />
                <span>Verifikasi Keamanan Administrator</span>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                <span>Sesi Admin Sah</span>
              </span>
            </div>

            <CaptchaBox
              onVerify={(status) => {
                setIsCaptchaValid(status);
                if (status) setCaptchaError('');
              }}
              onValidate={(status) => {
                setIsCaptchaValid(status);
                if (status) setCaptchaError('');
              }}
              inputClassName="py-2 text-xs"
              helperText="Status sesi administrator aktif. Anda dapat langsung menyimpan atau melakukan konfirmasi verifikasi."
            />

            {captchaError && (
              <p className="text-[11px] text-red-600 font-bold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{captchaError}</span>
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-gray-200 flex items-center justify-end gap-3 sticky bottom-0 bg-white py-2 z-10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl font-black text-xs text-white bg-red-600 hover:bg-red-700 shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Video'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>,
    document.body
  );
}
