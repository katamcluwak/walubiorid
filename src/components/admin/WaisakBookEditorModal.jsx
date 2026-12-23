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
  MapPin,
  Loader2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import CaptchaBox from '../common/CaptchaBox';
import { parseGoogleDriveUrl, formatGoogleDriveDirectImageUrl } from '../../utils/googleDrive';
import { extractPdfCover, persistExtractedCoverToServer } from '../../utils/pdfCoverHelper';

export default function WaisakBookEditorModal({
  isOpen,
  onClose,
  initialData = null,
  onSuccess
}) {
  const { addWaisakBook, updateWaisakBook } = useAdmin();

  const [title, setTitle] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('2026');
  const [edition, setEdition] = useState('');
  const [cover, setCover] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [platform, setPlatform] = useState('Google Drive');
  const [pages, setPages] = useState(64);
  const [badge, setBadge] = useState('Resmi');
  const [location, setLocation] = useState('Candi Mendut & Candi Agung Borobudur, Magelang');
  const [theme, setTheme] = useState('');
  const [description, setDescription] = useState('');
  const [buttonText, setButtonText] = useState('Buka Buku Acara');

  // Auto PDF Cover & Metadata Auto-Fill state
  const [isExtractingCover, setIsExtractingCover] = useState(false);
  const [extractedInfo, setExtractedInfo] = useState(null);
  const [autoFillMessage, setAutoFillMessage] = useState('');
  const [showCustomUpload, setShowCustomUpload] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Cover upload state (for optional manual override)
  const fileInputRef = useRef(null);
  const [coverMode, setCoverMode] = useState('upload'); // 'upload' | 'drive' | 'url'
  const [driveCoverUrl, setDriveCoverUrl] = useState('');
  const [coverFileName, setCoverFileName] = useState('');
  const [coverFileSize, setCoverFileSize] = useState('');

  // Captcha state (default true for authenticated admin)
  const [isCaptchaValid, setIsCaptchaValid] = useState(true);
  const [captchaError, setCaptchaError] = useState('');

  // Fungsi Ekstraksi Sampul Otomatis & Auto-Fill Kolom dari Lembar 1 PDF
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

        // Otomatis mengisi semua kolom / field yang diperlukan dari hasil analisis dokumen PDF
        if (triggerAutoFill && res.autoFillData) {
          const d = res.autoFillData;
          if (d.title) setTitle(d.title);
          if (d.edition) setEdition(d.edition);
          if (d.year) setYear(d.year);
          if (d.month) setMonth(d.month);
          if (d.location) setLocation(d.location);
          if (d.pages) setPages(d.pages);
          if (d.badge) setBadge(d.badge);
          if (d.theme) setTheme(d.theme);
          setAutoFillMessage(`✨ Berhasil mengisi otomatis seluruh field (Judul, Edisi, Tahun, Bulan, Halaman, Tema & Lokasi) dari dokumen PDF.`);
        }
      }
    } catch (err) {
      console.warn('Gagal ekstrak sampul otomatis:', err);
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
      setPages(initialData.pages || 64);
      setBadge(initialData.badge || 'Resmi');
      setLocation(initialData.location || 'Candi Mendut & Candi Agung Borobudur, Magelang');
      setTheme(initialData.theme || '');
      setDescription(initialData.description || '');
      setButtonText(initialData.buttonText || 'Buka Buku Acara');

      if (initialData.cover?.startsWith('data:image/')) {
        setCoverMode('upload');
        setCoverFileName('sampul-buku-terunggah.png');
      } else {
        setCoverMode('url');
      }

      // Jika buku memiliki pdfUrl, otomatis ekstrak sampul real dari lembar 1 PDF
      if (initialData.pdfUrl) {
        handleAutoExtractCover(initialData.pdfUrl, false, false, isActive);
      }
    } else {
      setTitle('');
      setMonth('Mei 2026');
      setYear('2026');
      setEdition('Waisak 2570 BE • Candi Agung Borobudur');
      setCover('');
      const defaultPdf = 'https://walubi.or.id/wp-content/uploads/2023/05/BUKU-PANDUAN-WAISAK-2567-BE-TAHUN-2023.pdf';
      setPdfUrl(defaultPdf);
      setPlatform('Google Drive');
      setPages(68);
      setBadge('Edisi Terbaru');
      setLocation('Candi Mendut & Candi Agung Borobudur, Magelang');
      setTheme('Untuk Hidup Bahagia Sebagai Makhluk dan Manusia, Marilah Kita Meningkatkan Kesadaran yang Diajarkan oleh Sang Buddha');
      setDescription('');
      setButtonText('Buka Buku Acara');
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

  const handleCoverFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Format berkas tidak valid. Harap pilih gambar (JPG, PNG, atau WebP).');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      alert('Ukuran gambar terlalu besar (maksimal 8 MB).');
      return;
    }

    setCoverFileName(file.name);
    setCoverFileSize((file.size / 1024).toFixed(1) + ' KB');

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      setCover(uploadEvent.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleClearCoverUpload = () => {
    setCover('');
    setCoverFileName('');
    setCoverFileSize('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isCaptchaValid) {
      setCaptchaError('Mohon selesaikan verifikasi captcha keamanan terlebih dahulu.');
      return;
    }

    if (!title.trim()) {
      alert('Judul buku acara wajib diisi.');
      return;
    }

    if (!pdfUrl.trim()) {
      alert('Tautan PDF buku acara wajib diisi.');
      return;
    }

    setIsSaving(true);
    let finalCover = cover ? cover.trim() : '';
    if (finalCover && finalCover.startsWith('data:image/')) {
      try {
        finalCover = await persistExtractedCoverToServer(finalCover, title || 'sampul_waisak');
      } catch (e) {
        console.warn('Persist cover error:', e);
      }
    }

    const payload = {
      title: title.trim(),
      month: month.trim(),
      year: String(year).trim(),
      edition: edition.trim(),
      cover: finalCover,
      pdfUrl: pdfUrl.trim(),
      platform,
      pages: Number(pages) || 64,
      badge: '',
      location: location.trim(),
      theme: theme.trim(),
      description: description.trim(),
      buttonText: buttonText.trim() || 'Buka Buku Acara'
    };

    if (initialData?.id) {
      updateWaisakBook(initialData.id, payload);
    } else {
      addWaisakBook(payload);
    }

    setIsSaving(false);
    if (onSuccess) onSuccess(initialData?.id ? 'Buku acara berhasil diperbarui!' : 'Buku acara baru berhasil ditambahkan!');
    onClose();
  };

  const driveInfo = parseGoogleDriveUrl(pdfUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-gray-100 my-8 space-y-6 max-h-[92vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-black text-gray-900 tracking-tight">
                {initialData ? 'Edit Buku Acara Waisak' : 'Tambah Buku Acara Waisak'}
              </h3>
              <p className="text-xs text-gray-500 font-medium">
                Pengelolaan publikasi buku panduan dan rangkaian acara resmi Tri Suci Waisak WALUBI
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-6 text-xs font-semibold text-gray-700">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Judul Buku Acara */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-gray-900 font-bold">
                Judul Buku Acara <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Buku Acara & Panduan Tri Suci Waisak Nasional 2570 BE / 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-gray-50/50"
              />
            </div>

            {/* Edisi / Rangkaian */}
            <div className="space-y-1.5">
              <label className="block text-gray-900 font-bold">
                Edisi / Subtitle Rangkaian <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Waisak 2570 BE • Candi Agung Borobudur"
                value={edition}
                onChange={(e) => setEdition(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-gray-50/50"
              />
            </div>

            {/* Tahun Acara */}
            <div className="space-y-1.5">
              <label className="block text-gray-900 font-bold">
                Tahun Acara <span className="text-red-500">*</span>
              </label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-gray-50/50 font-bold text-gray-900"
              >
                {[2030, 2029, 2028, 2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015].map((y) => (
                  <option key={y} value={String(y)}>
                    {y} ({y + 544} BE)
                  </option>
                ))}
                <option value="Khusus">Edisi Khusus / Pedoman Doa</option>
                {year && !['2030', '2029', '2028', '2027', '2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016', '2015', 'Khusus'].includes(String(year)) && (
                  <option value={year}>{year}</option>
                )}
              </select>
            </div>

            {/* Bulan / Periode */}
            <div className="space-y-1.5">
              <label className="block text-gray-900 font-bold">
                Bulan / Periode Pelaksanaan
              </label>
              <input
                type="text"
                placeholder="Contoh: Mei 2026 atau 21 - 23 Mei 2026"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-gray-50/50"
              />
            </div>

            {/* Lokasi Acara */}
            <div className="space-y-1.5">
              <label className="block text-gray-900 font-bold">
                Lokasi Pelaksanaan
              </label>
              <input
                type="text"
                placeholder="Contoh: Candi Mendut & Candi Agung Borobudur, Magelang"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-gray-50/50"
              />
            </div>

            {/* Jumlah Halaman */}
            <div className="space-y-1.5">
              <label className="block text-gray-900 font-bold">
                Jumlah Halaman
              </label>
              <input
                type="number"
                min="4"
                max="500"
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-gray-50/50"
              />
            </div>

            {/* Tema Waisak */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-gray-900 font-bold">
                Tema Waisak Nasional
              </label>
              <input
                type="text"
                placeholder="Contoh: Untuk Hidup Bahagia Sebagai Makhluk dan Manusia..."
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-gray-50/50"
              />
            </div>

            {/* Tautan PDF Dokumen Resmi */}
            <div className="space-y-1.5 md:col-span-2">
              <div className="flex items-center justify-between">
                <label className="block text-gray-900 font-bold">
                  Tautan Dokumen PDF (Google Drive / Direct URL) <span className="text-red-500">*</span>
                </label>
                {isExtractingCover && (
                  <span className="text-[11px] text-amber-600 font-bold flex items-center gap-1 animate-pulse">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Mengekstrak sampul & membaca data PDF...</span>
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type="url"
                  required
                  placeholder="https://drive.google.com/file/d/.../view atau https://..."
                  value={pdfUrl}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPdfUrl(val);
                    if (val.trim()) {
                      handleAutoExtractCover(val.trim(), false, true);
                    }
                  }}
                  onPaste={(e) => {
                    const pasted = e.clipboardData?.getData('text') || '';
                    if (pasted.trim()) {
                      setPdfUrl(pasted.trim());
                      handleAutoExtractCover(pasted.trim(), false, true);
                    }
                  }}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-gray-50/50 font-mono"
                />
              </div>

              {/* Status Google Drive */}
              {driveInfo.isGoogleDrive && (
                <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between text-xs text-blue-900 font-medium">
                  <div className="flex items-center gap-2 truncate">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="truncate">Tautan Google Drive terdeteksi (File ID: <code className="font-mono">{driveInfo.fileId}</code>) — Siap Flipbook 3D.</span>
                  </div>
                  <a
                    href={driveInfo.viewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-blue-700 font-bold hover:text-blue-900 shrink-0 ml-2"
                  >
                    Uji Tautan
                  </a>
                </div>
              )}

              {/* Notifikasi Pengisian Otomatis dari Dokumen PDF */}
              {autoFillMessage && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between gap-2 animate-in slide-in-from-top-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{autoFillMessage}</span>
                  </div>
                  <span className="text-[10px] text-emerald-600 font-semibold px-2 py-0.5 rounded-full bg-emerald-100">
                    Auto-Filled
                  </span>
                </div>
              )}
            </div>

            {/* ================= PRATINJAU SAMPUL REAL DOKUMEN PDF (OTOMATIS) ================= */}
            <div className="space-y-3 md:col-span-2 p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-black text-gray-900 text-xs flex items-center gap-1.5 uppercase tracking-wide">
                    <ImageIcon className="w-4 h-4 text-amber-600" />
                    <span>Pratinjau Sampul Terpasang</span>
                  </h4>
                  <p className="text-[11px] text-gray-600 mt-0.5">
                    Sampul diambil langsung secara otomatis dari halaman pertama file PDF dokumen asli.
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleAutoExtractCover(pdfUrl, true, true)}
                    disabled={isExtractingCover || !pdfUrl}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
                    title="Ekstrak ulang sampul & isi otomatis semua kolom formulir dari berkas PDF"
                  >
                    {isExtractingCover ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>Segarkan & Isi Otomatis dari PDF</span>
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
                {/* 3D Book Cover View */}
                <div className="relative w-24 sm:w-28 h-32 sm:h-38 rounded-xl overflow-hidden border-2 border-white shadow-lg bg-gray-100 shrink-0 flex items-center justify-center">
                  <div className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/40 via-white/20 to-transparent z-10 pointer-events-none" />
                  {cover ? (
                    <img
                      src={cover}
                      alt="Sampul Buku Acara Real"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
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
                    <span>Sampul siap ditampilkan pada showcase & rak buku acara</span>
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

              {/* Panel Opsional: Ganti Gambar Sampul Kustom (Hanya jika diinginkan admin) */}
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
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleCoverFileUpload}
                        className="hidden"
                        id="waisak-cover-upload"
                      />
                      <label
                        htmlFor="waisak-cover-upload"
                        className="px-3.5 py-2 rounded-xl bg-white border border-gray-300 hover:border-amber-500 text-gray-700 font-bold text-xs flex items-center gap-2 cursor-pointer shadow-2xs hover:bg-amber-50/50 transition-colors w-fit"
                      >
                        <Upload className="w-4 h-4 text-amber-600" />
                        <span>Pilih Berkas Gambar dari Komputer</span>
                      </label>
                      {coverFileName && (
                        <div className="flex items-center gap-2 text-xs text-gray-600 bg-white px-3 py-1.5 rounded-xl border border-gray-200 w-fit">
                          <FileImage className="w-3.5 h-3.5 text-amber-500" />
                          <span className="font-semibold truncate max-w-xs">{coverFileName}</span>
                          <button
                            type="button"
                            onClick={handleClearCoverUpload}
                            className="text-red-500 hover:text-red-700 p-0.5 ml-1"
                            title="Hapus gambar kustom"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {coverMode === 'drive' && (
                    <div className="space-y-2">
                      <div className="relative">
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
                          className="w-full px-3.5 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500"
                        />
                      </div>
                      <p className="text-[10px] text-gray-500">
                        Pastikan izin file di Google Drive diatur ke: <strong>&quot;Siapa saja yang memiliki link&quot;</strong>.
                      </p>
                    </div>
                  )}

                  {coverMode === 'url' && (
                    <div className="space-y-1.5">
                      <input
                        type="url"
                        placeholder="https://example.com/sampul.jpg"
                        value={cover.startsWith('data:') ? '' : cover}
                        onChange={(e) => {
                          const direct = formatGoogleDriveDirectImageUrl(e.target.value);
                          setCover(direct);
                        }}
                        className="w-full px-3.5 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Deskripsi Rangkaian Acara */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-gray-900 font-bold">
                Ringkasan Rangkaian Acara & Deskripsi
              </label>
              <textarea
                rows={4}
                placeholder="Uraikan ikhtisar susunan prosesi, jadwal puja bakti, meditasi detik-detik Waisak, dan informasi penting lainnya..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-gray-50/50 leading-relaxed"
              ></textarea>
            </div>
          </div>

          {/* Captcha Security Check */}
          <div className="pt-2 border-t border-gray-100">
            <CaptchaBox
              onVerify={(isValid) => {
                setIsCaptchaValid(isValid);
                if (isValid) setCaptchaError('');
              }}
              error={captchaError}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 font-bold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer text-xs"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black transition-all cursor-pointer shadow-md text-xs hover:-translate-y-0.5 disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isSaving ? 'Menyimpan...' : (initialData ? 'Simpan Perubahan' : 'Terbitkan Buku Acara')}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
