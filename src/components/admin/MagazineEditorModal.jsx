import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  BookOpen,
  Upload,
  Globe,
  FileText,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Copy,
  Image as ImageIcon,
  Trash2,
  RefreshCw,
  FileImage,
  Loader2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import CaptchaBox from '../common/CaptchaBox';
import { parseGoogleDriveUrl, formatGoogleDriveDirectImageUrl } from '../../utils/googleDrive';
import { extractPdfCover, persistExtractedCoverToServer } from '../../utils/pdfCoverHelper';
import GoogleDriveIcon from '../common/GoogleDriveIcon';

export default function MagazineEditorModal({
  isOpen,
  onClose,
  initialData = null,
  onSuccess
}) {
  const { addMagazine, updateMagazine } = useAdmin();

  const [title, setTitle] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('2026');
  const [edition, setEdition] = useState('');
  const [cover, setCover] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [platform, setPlatform] = useState('Google Drive');
  const [pages, setPages] = useState(48);
  const [badge, setBadge] = useState('Resmi');
  const [description, setDescription] = useState('');
  const [buttonText, setButtonText] = useState('Baca Edisi Ini');

  // Auto PDF Cover Extraction state
  const [isExtractingCover, setIsExtractingCover] = useState(false);
  const [extractedInfo, setExtractedInfo] = useState(null);
  const [showCustomUpload, setShowCustomUpload] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Cover upload state (optional manual override)
  const fileInputRef = useRef(null);
  const [coverMode, setCoverMode] = useState('upload'); // 'upload' | 'drive' | 'url'
  const [driveCoverUrl, setDriveCoverUrl] = useState('');
  const [coverFileName, setCoverFileName] = useState('');
  const [coverFileSize, setCoverFileSize] = useState('');
  const [autoFillMessage, setAutoFillMessage] = useState('');

  // Captcha state (default true for authenticated admin)
  const [isCaptchaValid, setIsCaptchaValid] = useState(true);
  const [captchaError, setCaptchaError] = useState('');

  // Fungsi Ekstraksi Sampul Otomatis dari Lembar 1 Dokumen PDF & Auto-Fill
  const handleAutoExtractCover = async (targetPdfUrl, force = false, triggerAutoFill = false, isActive = () => true) => {
    if (!targetPdfUrl || (!targetPdfUrl.startsWith('http://') && !targetPdfUrl.startsWith('https://') && !targetPdfUrl.startsWith('/uploads/'))) {
      return;
    }
    setIsExtractingCover(true);
    try {
      const res = await extractPdfCover(targetPdfUrl, { maxWidth: 640 });
      if (!isActive()) return;
      if (res && res.success) {
        if (res.coverDataUrl) {
          setCover(res.coverDataUrl);
        }
        setExtractedInfo({
          success: true,
          numPages: res.numPages
        });
        if (res.numPages) {
          setPages(res.numPages);
        }

        // Auto-fill dari PDF
        if (triggerAutoFill && res.autoFillData) {
          const d = res.autoFillData;
          if (d.magazineTitle) setTitle(d.magazineTitle);
          if (d.magazineEdition) setEdition(d.magazineEdition);
          if (d.year) setYear(d.year);
          if (d.month) setMonth(d.month);
          if (d.pages) setPages(d.pages);
          setAutoFillMessage(`✨ Berhasil mengisi otomatis field majalah (${d.pages} Halaman, Tahun ${d.year}) dari dokumen PDF.`);
        }
      }
    } catch (err) {
      console.warn('Gagal ekstrak sampul otomatis majalah:', err);
    } finally {
      if (isActive()) {
        setIsExtractingCover(false);
      }
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    const isActive = () => isMounted;

    if (initialData) {
      setTitle(initialData.title || '');
      setMonth(initialData.month || '');
      setYear(initialData.year || '2026');
      setEdition(initialData.edition || '');
      setCover(initialData.cover || '');
      setPdfUrl(initialData.pdfUrl || '');
      setPlatform(initialData.platform || 'Google Drive');
      setPages(initialData.pages || 48);
      setBadge(initialData.badge || 'Resmi');
      setDescription(initialData.description || '');
      setButtonText(initialData.buttonText || 'Baca Edisi Ini');

      // Detect if cover is base64 or URL
      if (initialData.cover?.startsWith('data:image/')) {
        setCoverMode('upload');
        setCoverFileName('gambar-sampul-terunggah.png');
      } else {
        setCoverMode('url');
      }

      // Jika ada pdfUrl, otomatis ekstrak sampul real dari lembar 1 PDF
      if (initialData.pdfUrl) {
        handleAutoExtractCover(initialData.pdfUrl, false, false, isActive);
      }
    } else {
      setTitle('');
      setMonth('Oktober 2026');
      setYear('2026');
      setEdition('Edisi Baru • 2026');
      setCover('');
      const defaultPdf = 'https://drive.google.com/file/d/12dXQUjGOHY3Lqo3VpZ_YTopVAzgL1kIV/view';
      setPdfUrl(defaultPdf);
      setPlatform('Google Drive');
      setPages(48);
      setBadge('Edisi Terbaru');
      setDescription('');
      setButtonText('Baca Edisi Ini');
      setCoverMode('upload');
      setCoverFileName('');
      setCoverFileSize('');
      handleAutoExtractCover(defaultPdf, false, false, isActive);
    }
    setIsCaptchaValid(true);
    setCaptchaError('');

    return () => {
      isMounted = false;
    };
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  // Handle Cover File Upload via FileReader
  const handleCoverFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Mohon pilih berkas gambar (JPG, PNG, atau WebP).');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      alert('Ukuran berkas gambar maksimal 8MB.');
      return;
    }

    setCoverFileName(file.name);
    setCoverFileSize(`${(file.size / 1024).toFixed(1)} KB`);

    const reader = new FileReader();
    reader.onload = (event) => {
      setCover(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const getPayload = () => ({
    title: title.trim(),
    month: month.trim(),
    year: String(year),
    edition: edition.trim() || `${title} • ${month}`,
    cover: cover.trim() || '/images/warta-xxv.png',
    localCover: '/images/warta-xxv.png',
    pdfUrl: pdfUrl.trim(),
    platform,
    pages: Number(pages) || 36,
    badge: badge.trim() || 'Resmi',
    description: description.trim(),
    buttonText: buttonText.trim() || 'Baca Edisi Ini'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isCaptchaValid) {
      setCaptchaError('Mohon selesaikan verifikasi captcha keamanan sebelum menyimpan.');
      return;
    }

    if (!title.trim()) {
      alert('Judul Majalah / Tabloid wajib diisi');
      return;
    }

    if (!pdfUrl.trim()) {
      alert('URL Dokumen PDF / Cloud Storage wajib diisi');
      return;
    }

    setIsSaving(true);
    let finalCover = cover ? cover.trim() : '';
    if (finalCover && finalCover.startsWith('data:image/')) {
      try {
        finalCover = await persistExtractedCoverToServer(finalCover, title || 'sampul_majalah');
      } catch (e) {
        console.warn('Persist magazine cover error:', e);
      }
    }

    const payload = {
      title: title.trim(),
      month: month.trim(),
      year: String(year),
      edition: edition.trim() || `${title} • ${month}`,
      cover: finalCover || '/images/warta-xxv.png',
      localCover: '/images/warta-xxv.png',
      pdfUrl: pdfUrl.trim(),
      platform,
      pages: Number(pages) || 36,
      badge: badge.trim() || 'Resmi',
      description: description.trim(),
      buttonText: buttonText.trim() || 'Baca Edisi Ini'
    };

    if (initialData?.id) {
      updateMagazine(initialData.id, payload);
      if (onSuccess) onSuccess(`Edisi "${payload.title}" berhasil diperbarui!`);
    } else {
      addMagazine(payload);
      if (onSuccess) onSuccess(`Edisi baru "${payload.title}" berhasil diterbitkan!`);
    }

    setIsSaving(false);
    onClose();
  };

  // Handle Duplicate directly from inside Modal
  const handleDuplicateFromModal = (e) => {
    e.preventDefault();

    if (!isCaptchaValid) {
      setCaptchaError('Mohon selesaikan verifikasi captcha keamanan sebelum menduplikasi.');
      return;
    }

    const payload = getPayload();
    const duplicatedPayload = {
      ...payload,
      title: `${payload.title} (Duplikat)`,
      edition: `${payload.edition || payload.title} (Salinan)`,
      badge: payload.badge ? `${payload.badge}` : 'Salinan'
    };

    addMagazine(duplicatedPayload);
    if (onSuccess) onSuccess(`Edisi "${payload.title}" berhasil diduplikasi sebagai edisi baru!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-slate-900 to-[#163a83] text-white sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight">
                {initialData?.id ? 'Edit Materi Majalah & Tabloid' : 'Tambah Edisi Majalah & Tabloid Digital'}
              </h3>
              <p className="text-[11px] text-blue-200">
                Pengelolaan publikasi berkala resmi DPP WALUBI
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-300 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5 text-xs text-gray-700">
          
          {/* Judul & Edisi */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Judul Publikasi <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: WARTA WALUBI Edisi XXVI"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Bulan & Tahun Rilis <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                placeholder="Contoh: Oktober 2026"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Kategori Tahun / Jenis
              </label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-semibold"
              >
                <option value="2026">Tahun 2026</option>
                <option value="2025">Tahun 2025</option>
                <option value="2024">Tahun 2024</option>
                <option value="2023">Tahun 2023</option>
                <option value="Tabloid">Tabloid Mingguan</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Jumlah Halaman
              </label>
              <input
                type="number"
                min="1"
                max="500"
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                placeholder="Contoh: 52"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-semibold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Badge Label
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="Contoh: Edisi Terbaru, Resmi"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-semibold"
              />
            </div>
          </div>

          {/* URL Dokumen PDF & Platform */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Tautan Materi Media / Dokumen <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  {isExtractingCover && (
                    <span className="text-[10px] text-amber-600 font-bold flex items-center gap-1 animate-pulse">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Memindai sampul...</span>
                    </span>
                  )}
                  {parseGoogleDriveUrl(pdfUrl).isGoogleDrive && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>Google Drive Terdeteksi</span>
                    </span>
                  )}
                </div>
              </div>
              <input
                type="url"
                required
                value={pdfUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  setPdfUrl(val);
                  const drive = parseGoogleDriveUrl(val);
                  if (drive.isGoogleDrive) {
                    setPlatform('Google Drive');
                  }
                  if (val.trim()) {
                    handleAutoExtractCover(val.trim(), false, true);
                  }
                }}
                onPaste={(e) => {
                  const pasted = e.clipboardData?.getData('text') || '';
                  if (pasted.trim()) {
                    setPdfUrl(pasted.trim());
                    const drive = parseGoogleDriveUrl(pasted.trim());
                    if (drive.isGoogleDrive) {
                      setPlatform('Google Drive');
                    }
                    handleAutoExtractCover(pasted.trim(), false, true);
                  }
                }}
                placeholder="https://drive.google.com/file/d/... atau https://1drv.ms/..."
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-mono text-[11px]"
              />

              {autoFillMessage && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center justify-between gap-2 animate-in slide-in-from-top-1">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{autoFillMessage}</span>
                  </div>
                  <span className="text-[9px] text-emerald-600 font-semibold px-2 py-0.5 rounded-full bg-emerald-100">
                    Auto-Filled
                  </span>
                </div>
              )}
              <p className="text-[10px] text-gray-500 leading-normal">
                {parseGoogleDriveUrl(pdfUrl).isGoogleDrive ? (
                  <span className="text-emerald-700 font-medium">
                    ✓ ID Google Drive: <code className="bg-emerald-100 px-1 py-0.5 rounded text-[10px]">{parseGoogleDriveUrl(pdfUrl).fileId}</code> (Siap dipratinjau langsung di Flipbook & Viewer Resmi).
                  </span>
                ) : (
                  <span>
                    Mendukung link Google Drive (Sharing), direct PDF URL, atau OneDrive. Pastikan akses Google Drive diatur ke <em>"Siapa saja yang memiliki link"</em>.
                  </span>
                )}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Platform Penyimpanan
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-semibold"
              >
                <option value="Google Drive">Google Drive (Utama)</option>
                <option value="OneDrive">Microsoft OneDrive</option>
                <option value="Direct PDF">Direct PDF URL</option>
              </select>
            </div>
          </div>

          {/* ================= PRATINJAU SAMPUL REAL DOKUMEN PDF (OTOMATIS) ================= */}
          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="font-black text-gray-900 text-xs flex items-center gap-1.5 uppercase tracking-wide">
                  <ImageIcon className="w-4 h-4 text-amber-600" />
                  <span>Pratinjau Sampul Terpasang</span>
                </h4>
                <p className="text-[11px] text-gray-600 mt-0.5">
                  Sampul diambil langsung secara otomatis dari halaman pertama berkas PDF dokumen asli.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => handleAutoExtractCover(pdfUrl, true)}
                  disabled={isExtractingCover || !pdfUrl}
                  className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                  title="Ekstrak ulang sampul halaman 1 dari berkas PDF"
                >
                  {isExtractingCover ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>Segarkan dari PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCustomUpload(!showCustomUpload)}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Ganti Kustom</span>
                  {showCustomUpload ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Box Pratinjau Sampul Aktif */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-3 bg-white rounded-xl border border-amber-200 shadow-2xs">
              {/* 3D Magazine Cover View */}
              <div className="relative w-24 sm:w-28 h-32 sm:h-38 rounded-xl overflow-hidden border-2 border-white shadow-lg bg-gray-100 shrink-0 flex items-center justify-center">
                <div className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/40 via-white/20 to-transparent z-10 pointer-events-none" />
                {cover ? (
                  <img
                    src={cover}
                    alt="Sampul Majalah Real"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "/images/warta-xxv.png";
                    }}
                  />
                ) : (
                  <div className="text-center p-2 text-gray-400">
                    {isExtractingCover ? (
                      <Loader2 className="w-6 h-6 text-amber-500 animate-spin mx-auto mb-1" />
                    ) : (
                      <FileImage className="w-6 h-6 text-gray-300 mx-auto mb-1" />
                    )}
                    <span className="text-[10px] font-bold block">
                      {isExtractingCover ? 'Memindai PDF...' : 'Belum Ada Sampul'}
                    </span>
                  </div>
                )}
              </div>

              {/* Deskripsi Status Sampul */}
              <div className="text-xs space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>Sampul siap ditampilkan pada showcase & rak majalah</span>
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  Sistem otomatis membaca halaman 1 dari tautan PDF Anda sebagai sampul resmi. Tidak perlu lagi mengunggah gambar sampul secara terpisah.
                </p>
                {pages > 0 && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-extrabold mt-1">
                    <span>📄 Terdeteksi: {pages} Halaman Dokumen</span>
                  </div>
                )}
              </div>
            </div>

            {/* Panel Opsional: Ganti Gambar Sampul Kustom */}
            {showCustomUpload && (
              <div className="mt-3 p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-3 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800">
                    Opsi Gambar Sampul Pengganti (Manual)
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setCoverMode('upload')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        coverMode === 'upload' ? 'bg-amber-500 text-white' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      Unggah Berkas
                    </button>
                    <button
                      type="button"
                      onClick={() => setCoverMode('drive')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer flex items-center gap-1 ${
                        coverMode === 'drive' ? 'bg-amber-500 text-white' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      <GoogleDriveIcon className="w-3 h-3" />
                      <span>Google Drive</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCoverMode('url')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        coverMode === 'url' ? 'bg-amber-500 text-white' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      URL Gambar
                    </button>
                  </div>
                </div>

                {coverMode === 'upload' && (
                  <div className="space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/jpg"
                      onChange={handleCoverFileUpload}
                      className="hidden"
                    />

                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="p-4 rounded-xl border-2 border-dashed border-amber-300 hover:border-amber-500 bg-white hover:bg-amber-50/30 transition-all cursor-pointer text-center space-y-1"
                    >
                      <Upload className="w-5 h-5 text-amber-600 mx-auto" />
                      <span className="font-bold text-xs text-gray-900 block">
                        Klik untuk Unggah Berkas Sampul Kustom
                      </span>
                      <span className="text-[10px] text-gray-500 block">
                        Mendukung format PNG, JPG, JPEG, atau WebP (maks. 8MB)
                      </span>
                    </div>

                    {coverFileName && (
                      <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-gray-200 text-[11px]">
                        <div className="flex items-center gap-1.5 truncate">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="font-bold text-gray-800 truncate">{coverFileName}</span>
                          {Boolean(coverFileSize) && (
                            <span className="text-[10px] text-gray-400 font-mono">({coverFileSize})</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setCover('');
                            setCoverFileName('');
                            setCoverFileSize('');
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          className="p-1 text-gray-400 hover:text-red-600 rounded"
                          title="Hapus sampul ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {coverMode === 'drive' && (
                  <div className="space-y-2">
                    <input
                      type="url"
                      placeholder="Tempelkan tautan gambar Google Drive (https://drive.google.com/file/d/...)"
                      value={driveCoverUrl}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setDriveCoverUrl(raw);
                        const direct = formatGoogleDriveDirectImageUrl(raw);
                        if (direct) {
                          setCover(direct);
                          setCoverFileName('google-drive-image.jpg');
                        }
                      }}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-amber-500 font-mono text-[11px]"
                    />
                    <p className="text-[10px] text-gray-500">
                      Pastikan izin file Google Drive diatur ke: <strong>&quot;Siapa saja yang memiliki link&quot;</strong>.
                    </p>
                  </div>
                )}

                {coverMode === 'url' && (
                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={cover}
                        onChange={(e) => {
                          const direct = formatGoogleDriveDirectImageUrl(e.target.value);
                          setCover(direct);
                        }}
                        placeholder="https://walubi.or.id/wp-content/uploads/... atau /images/..."
                        className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-amber-500 font-mono text-[11px]"
                      />
                      {cover && (
                        <button
                          type="button"
                          onClick={() => setCover('')}
                          className="px-2.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-bold text-xs"
                          title="Kosongkan URL"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 block">
                      Rekomendasi rasio gambar: 3:4 atau format standar A4 (vertikal).
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Deskripsi & Intisari Edisi */}
          <div className="space-y-1.5">
            <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
              Ringkasan Rubrik & Liputan Utama Edisi Ini
            </label>
            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Uraikan liputan utama, wawancara khusus, dan artikel unggulan pada edisi ini..."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 leading-relaxed"
            />
          </div>

          {/* Keamanan Captcha */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-slate-800 font-bold">
              <Sparkles className="w-4 h-4 text-red-600" />
              <span>Verifikasi Keamanan Administrator (Anti-Bot)</span>
            </div>
            <CaptchaBox
              onVerify={(status) => {
                setIsCaptchaValid(status);
                if (status) setCaptchaError('');
              }}
              inputClassName="py-2 text-xs"
            />
            {captchaError && (
              <p className="text-[11px] text-red-600 font-bold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{captchaError}</span>
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3 sticky bottom-0 bg-white py-2">
            <div>
              {initialData?.id && (
                <button
                  type="button"
                  onClick={handleDuplicateFromModal}
                  disabled={!isCaptchaValid}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    isCaptchaValid
                      ? 'bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                  title="Simpan data saat ini sebagai edisi baru terpisah"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Duplikat sbg Edisi Baru</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={!isCaptchaValid || isSaving}
                className={`px-5 py-2.5 rounded-xl font-black text-xs text-white shadow-md transition-all flex items-center gap-2 ${
                  isCaptchaValid && !isSaving
                    ? 'bg-red-600 hover:bg-red-700 cursor-pointer'
                    : 'bg-gray-400 cursor-not-allowed opacity-60'
                }`}
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>
                  {isSaving
                    ? 'Menyimpan...'
                    : initialData?.id
                    ? 'Simpan Perubahan Edisi'
                    : 'Terbitkan Edisi Baru'}
                </span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
}
