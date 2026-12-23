import React, { useState, useId, useEffect } from 'react';
import {
  X,
  Upload,
  Image as ImageIcon,
  Sparkles,
  Hash,
  Clock,
  Plus,
  Trash2,
  CheckCircle2,
  Quote,
  Zap,
  Tag,
  MapPin,
  Users,
  ShieldCheck,
  Lock
} from 'lucide-react';
import { useAdmin, calculateReadTime, extractSmartQuote, parseHashtags, generateSmartExcerpt, generate5SmartHashtags } from '../../context/AdminContext';
import CaptchaBox from '../common/CaptchaBox';
import { formatGoogleDriveDirectImageUrl } from '../../utils/googleDrive';
import { formatArticleDatePayload, getTodayDateInputValue } from '../../utils/articleDate';
import GoogleDriveIcon from '../common/GoogleDriveIcon';
import ArticleDatePickerField from '../common/ArticleDatePickerField';
import { formatArticleParagraphs } from '../../utils/formatArticleContent';
import { DEFAULT_ARTICLE_IMAGE } from '../../utils/defaultImages';
import RichTextEditor from '../common/RichTextEditor';

export default function QuickArticleModal({
  isOpen,
  onClose,
  onSuccess,
  initialCategory = null,
  initialDpd = null,
  initialMajelis = null
}) {
  const { currentUser, addArticle, dpdList, majelisList } = useAdmin();
  const titleId = useId();

  const isDpdUser = currentUser?.role === 'Pengurus DPD';
  const isMajelisUser = currentUser?.role === 'Pengurus Majelis';
  const isKcbiUser = currentUser?.username === 'kcbi' || currentUser?.role === 'Pengurus KCBI';

  const defaultCategory = isKcbiUser
    ? 'KCBI'
    : isDpdUser
    ? 'Warta DPD Walubi'
    : isMajelisUser
    ? 'Warta Majelis'
    : initialCategory || 'Warta Walubi';

  const defaultDpd = isDpdUser
    ? (currentUser?.dpdProvince || '')
    : (initialDpd || '');

  const defaultMajelis = isMajelisUser
    ? (currentUser?.majelisCode || currentUser?.majelisName || '')
    : (initialMajelis || '');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [selectedDpd, setSelectedDpd] = useState(defaultDpd);
  const [selectedMajelis, setSelectedMajelis] = useState(defaultMajelis);
  const [author, setAuthor] = useState(
    isKcbiUser
      ? 'DPP KCBI (Keluarga Cendekiawan Buddhis Indonesia)'
      : (currentUser?.name || 'Kontributor Berita WALUBI')
  );
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [images, setImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [hashtags, setHashtags] = useState(['#Walubi', '#WartaTerkini']);
  const [tagInput, setTagInput] = useState('');
  const [customQuote, setCustomQuote] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const [captchaError, setCaptchaError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [autoNotice, setAutoNotice] = useState('');
  const [publishDate, setPublishDate] = useState(getTodayDateInputValue);

  // Sync initial props and role restrictions when modal opens
  useEffect(() => {
    if (isOpen) {
      setPublishDate(getTodayDateInputValue());
    }
    if (isKcbiUser) {
      setCategory('KCBI');
      setSelectedDpd('');
      setSelectedMajelis('');
      setAuthor('DPP KCBI (Keluarga Cendekiawan Buddhis Indonesia)');
      setHashtags(['#KCBI', '#Walubi', '#CendekiawanBuddhis', '#Dharma', '#Buddhisme']);
    } else if (isDpdUser) {
      setCategory('Warta DPD Walubi');
      setSelectedDpd(currentUser?.dpdProvince || '');
      setAuthor(currentUser?.name || 'Pengurus DPD WALUBI');
      setHashtags(generate5SmartHashtags('', '', 'Warta DPD Walubi', currentUser?.dpdProvince || '', ''));
    } else if (isMajelisUser) {
      setCategory('Warta Majelis');
      const majName = currentUser?.majelisCode || currentUser?.majelisName || '';
      setSelectedMajelis(majName);
      setAuthor(currentUser?.name || 'Pengurus Majelis');
      setHashtags(generate5SmartHashtags('', '', 'Warta Majelis', '', majName));
    } else {
      if (initialCategory) setCategory(initialCategory);
      if (initialDpd) setSelectedDpd(initialDpd);
      if (initialMajelis) setSelectedMajelis(initialMajelis);

      if (initialCategory === 'Warta DPD Walubi' && initialDpd) {
        setHashtags(generate5SmartHashtags('', '', 'Warta DPD Walubi', initialDpd, ''));
      } else if (initialCategory === 'Warta Majelis' && initialMajelis) {
        setHashtags(generate5SmartHashtags('', '', 'Warta Majelis', '', initialMajelis));
      }
    }
  }, [initialCategory, initialDpd, initialMajelis, isOpen, isDpdUser, isMajelisUser, currentUser]);

  // Requirement: Saat Isi Konten Berita Lengkap ditempel, otomatis buat Ringkasan & 5 Hashtag
  const handlePastedTextMetadata = (pastedText) => {
    if (pastedText && pastedText.trim().length > 30) {
      // 1. Otomatis ambil Intisari Berita (Excerpt)
      const smartExcerpt = generateSmartExcerpt(pastedText, title, category);
      setExcerpt(smartExcerpt);

      // 2. Otomatis buat 5 buah Hashtag
      const smartTags = generate5SmartHashtags(pastedText, title, category, selectedDpd, selectedMajelis);
      setHashtags(smartTags);

      setAutoNotice('✨ Paragraf otomatis dirapikan, Intisari Berita & 5 Hashtag dibuat dari naskah yang Anda tempel!');
      setTimeout(() => setAutoNotice(''), 4500);
    }
  };

  const triggerAutoGenerate = () => {
    if (!content.trim()) return;
    const smartExcerpt = generateSmartExcerpt(content, title, category);
    setExcerpt(smartExcerpt);
    const smartTags = generate5SmartHashtags(content, title, category, selectedDpd, selectedMajelis);
    setHashtags(smartTags);
    setAutoNotice('✨ Intisari Berita dan 5 Hashtag berhasil di-generate secara otomatis!');
    setTimeout(() => setAutoNotice(''), 4500);
  };

  if (!isOpen) return null;

  // Live Auto Reading Time
  const combinedText = `${content} ${excerpt}`;
  const liveReadTime = calculateReadTime(combinedText);
  const wordCount = combinedText.replace(/<[^>]*>?/gm, ' ').trim().split(/\s+/).filter(Boolean).length;

  // Auto Quote preview
  const liveQuote = customQuote || extractSmartQuote(content, excerpt);

  // Handle Image File Upload (converts to base64 DataURL for localStorage persistence)
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result;
        if (result) {
          setImages((prev) => [...prev, result]);
        }
      };
      reader.readAsDataURL(file);
    });
    // Reset file input
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    if (imageUrlInput.trim()) {
      const formatted = formatGoogleDriveDirectImageUrl(imageUrlInput.trim());
      setImages((prev) => [...prev, formatted]);
      setImageUrlInput('');
    }
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Handle Hashtags
  const handleAddTag = (e) => {
    e?.preventDefault();
    if (!tagInput.trim()) return;
    const cleanTag = tagInput.trim().startsWith('#') ? tagInput.trim() : `#${tagInput.trim()}`;
    if (!hashtags.includes(cleanTag)) {
      setHashtags((prev) => [...prev, cleanTag]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tag) => {
    setHashtags((prev) => prev.filter((t) => t !== tag));
  };

  const popularTags = ['#Waisak2026', '#BaktiSosial', '#Dharma', '#DPDWalubi', '#Toleransi', '#Kemanusiaan'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Security Captcha validation
    if (!captchaInput.trim()) {
      setCaptchaError('Mohon ketikkan kode verifikasi captcha.');
      return;
    }

    if (!isCaptchaValid) {
      setCaptchaError('Kode verifikasi captcha tidak cocok. Silakan ulangi.');
      return;
    }

    setCaptchaError('');
    setIsSubmitting(true);

    const primaryImage = images[0] || DEFAULT_ARTICLE_IMAGE;

    const formattedContent = formatArticleParagraphs(content, excerpt);

    const { date: formattedDate, isoDate: resolvedIsoDate } = formatArticleDatePayload(publishDate);

    const newArt = addArticle({
      title: title.trim(),
      category,
      dpd: category === 'Warta DPD Walubi' ? selectedDpd : (selectedDpd || ''),
      majelis: category === 'Warta Majelis' ? selectedMajelis : (selectedMajelis || ''),
      author: author.trim() || (currentUser?.name || 'Kontributor WALUBI'),
      date: formattedDate,
      isoDate: resolvedIsoDate,
      excerpt: excerpt.trim() || generateSmartExcerpt(content, title.trim(), category),
      content: formattedContent,
      image: primaryImage,
      images: images.length > 0 ? images : [primaryImage],
      hashtags,
      quote: customQuote.trim() || extractSmartQuote(content, excerpt),
      readTime: liveReadTime
    });

    setIsSubmitting(false);
    if (onSuccess) {
      onSuccess(newArt);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-4 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-red-600 via-red-700 to-[#163a83] text-white sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Zap className="w-4 h-4 text-amber-300 fill-current" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
                <span>Tambah Berita Instan</span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                  {currentUser?.role || 'Penulis Aktif'}
                </span>
              </h3>
              <p className="text-[11px] text-red-100">
                Terbitkan warta baru langsung ke website dengan waktu baca & kolase otomatis
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-7 space-y-5">
          
          {/* Role Status Banners */}
          {isDpdUser && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-bold text-red-800 flex items-center justify-between shadow-2xs">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                <span>Kewenangan Unggah: Pengurus Resmi DPD WALUBI {currentUser?.dpdProvince}</span>
              </div>
              <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded-md uppercase font-mono tracking-wide">
                DPD Terverifikasi
              </span>
            </div>
          )}

          {isMajelisUser && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900 flex items-center justify-between shadow-2xs">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Kewenangan Unggah: Pengurus Resmi Majelis {currentUser?.majelisCode || currentUser?.majelisName}</span>
              </div>
              <span className="text-[10px] bg-amber-600 text-white px-2 py-0.5 rounded-md uppercase font-mono tracking-wide">
                Majelis Terverifikasi
              </span>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label htmlFor={titleId} className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Judul Berita (Wajib)
            </label>
            <input
              id={titleId}
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: WALUBI Salurkan Bantuan Kemanusiaan dan Pengobatan Gratis di..."
              className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-bold"
            />
          </div>

          {/* Category & Date & Author & Read Time Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center justify-between">
                <span>Kategori Berita</span>
                {(isDpdUser || isMajelisUser) && (
                  <span className="text-[10px] text-red-600 font-extrabold flex items-center gap-0.5">
                    <Lock className="w-3 h-3" />
                    <span>Terkunci</span>
                  </span>
                )}
              </label>
              <select
                value={category}
                disabled={isDpdUser || isMajelisUser}
                onChange={(e) => {
                  const newCat = e.target.value;
                  setCategory(newCat);
                  setHashtags(generate5SmartHashtags(content, title, newCat, selectedDpd, selectedMajelis));
                }}
                className={`w-full px-3 py-2 text-xs border rounded-xl font-semibold transition-all ${
                  isDpdUser || isMajelisUser
                    ? 'bg-gray-100 text-gray-700 border-gray-300 cursor-not-allowed'
                    : 'bg-gray-50 border-gray-200 focus:bg-white focus:outline-hidden focus:border-red-600'
                }`}
              >
                <option value="Warta Walubi">Warta Walubi (Utama)</option>
                <option value="Warta DPD Walubi">Warta DPD WALUBI</option>
                <option value="Warta Majelis">Warta Majelis Agama Buddha</option>
                <option value="Artikel Dharma">Artikel Dharma & Edukasi</option>
                <option value="Kilas Kegiatan">Kilas Kegiatan</option>
                <option value="Bakti Sosial">Bakti Sosial Kemanusiaan</option>
              </select>
            </div>

            <ArticleDatePickerField
              id="quick-art-publish-date"
              name="publishDate"
              value={publishDate}
              onChange={setPublishDate}
              label="Tanggal Berita"
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Nama Penulis / Kontributor
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Nama Anda / Media WALUBI"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-medium"
              />
            </div>

            {/* Live Automatic Reading Time Display */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Estimasi Waktu Baca (Otomatis)
              </label>
              <div className="px-3 py-2 text-xs bg-red-50 border border-red-200 rounded-xl font-bold text-red-700 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-red-600" />
                  <span>{liveReadTime}</span>
                </span>
                <span className="text-[10px] text-gray-500 font-normal">~{wordCount} kata</span>
              </div>
            </div>
          </div>

          {/* Conditional Dedicated Entity Selector for DPD or Majelis */}
          {category === 'Warta DPD Walubi' && (
            <div className="p-4 bg-red-50/80 border border-red-200 rounded-2xl space-y-2 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-red-900 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-red-600" />
                  <span>Pilih Wilayah DPD WALUBI (Kategori Khusus DPD)</span>
                </label>
                <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                  Kategori: Warta DPD
                </span>
              </div>
              <p className="text-[11px] text-red-800">
                Warta ini akan otomatis dikaitkan dengan DPD provinsi pilihan dan ditampilkan pada direktori DPD bersangkutan.
              </p>
              <select
                value={selectedDpd}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedDpd(val);
                  setHashtags(generate5SmartHashtags(content, title, 'Warta DPD Walubi', val, selectedMajelis));
                }}
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-red-300 rounded-xl font-semibold text-gray-900 shadow-2xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                required
              >
                <option value="">-- Pilih Provinsi DPD WALUBI --</option>
                {dpdList.map((dpd) => (
                  <option key={dpd.id || dpd.province} value={dpd.province}>
                    {dpd.province} {dpd.leader ? `— Ketua: ${dpd.leader}` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {category === 'Warta Majelis' && (
            <div className="p-4 bg-amber-50/85 border border-amber-200 rounded-2xl space-y-2 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-amber-700" />
                  <span>Pilih Majelis Agama Buddha (Kategori Khusus Majelis)</span>
                </label>
                <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                  Kategori: Warta Majelis
                </span>
              </div>
              <p className="text-[11px] text-amber-900">
                Warta ini akan otomatis dikaitkan dengan Majelis bersangkutan dan ditampilkan pada laman profil majelis tersebut.
              </p>
              <select
                value={selectedMajelis}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedMajelis(val);
                  setHashtags(generate5SmartHashtags(content, title, 'Warta Majelis', selectedDpd, val));
                }}
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-amber-300 rounded-xl font-semibold text-gray-900 shadow-2xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                required
              >
                <option value="">-- Pilih Majelis Agama Buddha WALUBI --</option>
                {majelisList.map((m) => (
                  <option key={m.id || m.code} value={m.name}>
                    {m.name} ({m.code})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Requirement: Upload Gambar & Kolase Otomatis */}
          <div className="space-y-2.5 p-4 rounded-2xl bg-gray-50 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-red-600" />
                  <span>Upload Foto Dokumentasi (Mendukung Multi-Foto Kolase)</span>
                </label>
                <p className="text-[11px] text-gray-500">
                  Jika mengunggah 2 foto atau lebih, sistem otomatis menyusunnya menjadi <strong>kolase galeri estetis</strong>.
                </p>
              </div>
              <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                {images.length} Foto Siap
              </span>
            </div>

            {/* File Upload Dropzone */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <label className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer shrink-0">
                <Upload className="w-4 h-4" />
                <span>Pilih Foto dari Perangkat</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {/* Paste URL or Google Drive Option */}
              <div className="flex items-center gap-2 flex-1 w-full">
                <input
                  type="url"
                  placeholder="Tempel tautan Google Drive (https://drive.google.com/...) atau URL gambar"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold shrink-0 cursor-pointer flex items-center gap-1.5 border border-blue-200 transition-colors shadow-2xs"
                  title="Tambahkan foto dari tautan Google Drive atau direct URL"
                >
                  <GoogleDriveIcon className="w-3.5 h-3.5" />
                  <span>Tambah Foto</span>
                </button>
              </div>
            </div>

            {/* Uploaded Images Preview Strip */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5 pt-2">
                {images.map((img, idx) => (
                  <div key={`prev-${idx}`} className="group relative aspect-4/3 rounded-xl overflow-hidden bg-gray-900 border border-gray-200 shadow-2xs">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-black/70 text-white">
                      {idx === 0 ? 'Utama' : `#${idx + 1}`}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1 right-1 p-1 rounded-full bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-sm"
                      title="Hapus foto ini"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Requirement: Kolom Hashtag */}
          <div className="space-y-2 p-4 rounded-2xl bg-gray-50 border border-gray-200">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <Hash className="w-4 h-4 text-red-600" />
                <span>Kolom Hashtag & Topik Berita</span>
              </label>
              <span className="text-[11px] text-gray-400">Tekan Enter atau klik tombol tambah</span>
            </div>

            {/* Input Tag */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Ketik hashtag baru (contoh: #Waisak, #BaktiKesehatan)..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  className="w-full pl-3.5 pr-3 py-2 text-xs bg-white border border-gray-200 rounded-xl"
                />
              </div>
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3.5 py-2 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
              >
                + Tag
              </button>
            </div>

            {/* Active Tags */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {hashtags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-xs font-bold text-gray-700 shadow-2xs"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-gray-400 hover:text-red-600 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            {/* Popular suggestions */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-gray-500">
              <span className="font-semibold text-gray-400">Saran Cepat:</span>
              {popularTags.map((tag) => (
                <button
                  key={`sug-${tag}`}
                  type="button"
                  onClick={() => {
                    if (!hashtags.includes(tag)) setHashtags((prev) => [...prev, tag]);
                  }}
                  className="px-2 py-0.5 rounded-md bg-gray-200/80 hover:bg-red-50 hover:text-red-600 text-gray-700 transition-colors cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Excerpt disembunyikan dan di-generate otomatis di latar belakang */}
          <input type="hidden" name="excerpt" value={excerpt} />

          {/* Auto generation feedback notification */}
          {autoNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold flex items-center gap-2 animate-in fade-in duration-200">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{autoNotice}</span>
            </div>
          )}

          {/* Full Content */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Isi Berita Lengkap
              </label>
              <button
                type="button"
                onClick={triggerAutoGenerate}
                className="text-[11px] font-bold text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer bg-red-50 hover:bg-red-100 px-2.5 py-0.5 rounded-lg border border-red-200 transition-colors"
                title="Generate otomatis ringkasan dan 5 hashtag dari konten yang sudah diketik"
              >
                <Sparkles className="w-3 h-3 text-red-600" />
                <span>Otomatis Buat Ringkasan & 5 Hashtag</span>
              </button>
            </div>
            <RichTextEditor
              value={content}
              onChange={setContent}
              onPasteText={handlePastedTextMetadata}
              minHeight="220px"
              placeholder="Tempel atau ketikkan naskah berita lengkap di sini... Tekan Enter untuk paragraf baru; teks yang ditempel otomatis tertata per paragraf."
            />
          </div>

          {/* Auto Smart Quote Preview */}
          {liveQuote && (
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 text-xs space-y-1">
              <span className="font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                <Quote className="w-3.5 h-3.5" />
                <span>Intisari Quote yang Dihasilkan Otomatis</span>
              </span>
              <p className="italic text-gray-800 font-medium">"{liveQuote}"</p>
            </div>
          )}

          {/* Keamanan Captcha Sederhana Anti-Spam */}
          <CaptchaBox
            userInput={captchaInput}
            onChange={(val) => {
              setCaptchaInput(val);
              if (captchaError) setCaptchaError('');
            }}
            onValidate={(isValid) => setIsCaptchaValid(isValid)}
            error={captchaError}
          />

          {/* Submit Action Bar */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-600 hover:text-gray-900 cursor-pointer"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              <span>Terbitkan Berita Sekarang</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
