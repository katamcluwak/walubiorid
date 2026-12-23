import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Newspaper,
  Send,
  Upload,
  Eye,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Edit3,
  Plus,
  ArrowRight,
  ExternalLink,
  MapPin,
  User,
  ShieldCheck,
  Key,
  Copy,
  Share2,
  Sparkles,
  Radio,
  FileText,
  LogOut,
  ChevronRight,
  Search,
  Filter,
  Layers,
  ArrowUpRight,
  Globe
} from 'lucide-react';
import { useAdmin, generateSmartExcerpt, generate5SmartHashtags, calculateReadTime } from '../../context/AdminContext';
import { DPD_ACCOUNTS, DPD_DEFAULT_PASSWORD } from '../../data/dpdAccounts';
import ImageUploadInput from '../common/ImageUploadInput';
import RichTextEditor from '../common/RichTextEditor';
import CaptchaBox from '../common/CaptchaBox';

function InstagramIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  );
}

export default function DpdUserDashboard({ onExitToWebsite }) {
  const {
    currentUser,
    logout,
    articles,
    addArticle,
    updateArticle,
    deleteArticle,
    dpdBroadcasts,
    addDpdBroadcast,
    deleteDpdBroadcast,
    changeDpdSelfPassword,
    login
  } = useAdmin();

  // Active Tab
  const [activeTab, setActiveTab] = useState('instant-upload'); // 'instant-upload' | 'articles-history' | 'broadcasts-history' | 'change-password'

  // Change Password State
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [pwdNotice, setPwdNotice] = useState(null);
  const [pwdError, setPwdError] = useState(null);
  const [pwdCaptcha, setPwdCaptcha] = useState('');
  const [isPwdCaptchaValid, setIsPwdCaptchaValid] = useState(false);
  const [pwdCaptchaError, setPwdCaptchaError] = useState('');
  const [isChangingPwd, setIsChangingPwd] = useState(false);
  
  // Instant Upload Form State
  const [title, setTitle] = useState('');
  const [urgency, setUrgency] = useState('Info Kegiatan');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [imagePreview, setImagePreview] = useState('https://walubi.or.id/wp-content/uploads/2026/09/DSC05056.jpg');
  const [link, setLink] = useState('');
  const [instantCaptcha, setInstantCaptcha] = useState('');
  const [isInstantCaptchaValid, setIsInstantCaptchaValid] = useState(false);
  const [instantCaptchaError, setInstantCaptchaError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successNotice, setSuccessNotice] = useState(null);

  // Search & Filter for Articles History
  const [searchHistory, setSearchHistory] = useState('');
  
  // Quick Copy Feedback
  const [copiedText, setCopiedText] = useState('');

  // Active DPD Profile Information
  const dpdProvince = currentUser?.dpdProvince || 'Sumatera Utara';
  const dpdAccount = DPD_ACCOUNTS.find(d => d.province === dpdProvince) || DPD_ACCOUNTS[0];

  // Filter articles that belong to this DPD
  // Matches either explicit `article.dpd === dpdProvince`, OR author mentions province,
  // OR content/title mentions province / capital city name
  const dpdArticles = useMemo(() => {
    const provLower = dpdProvince.toLowerCase();
    const cityLower = (dpdAccount.location || '').toLowerCase();

    return articles.filter((art) => {
      if (art.dpd && art.dpd.toLowerCase() === provLower) return true;
      if (art.author && art.author.toLowerCase().includes(provLower)) return true;
      
      const titleLower = (art.title || '').toLowerCase();
      const contentLower = (art.content || '').toLowerCase();
      
      const matchesCity = cityLower.length > 3 && (titleLower.includes(cityLower) || contentLower.includes(cityLower));
      const matchesProvince = titleLower.includes(provLower) || contentLower.includes(provLower);

      return (art.category === 'Warta DPD Walubi' && (matchesCity || matchesProvince)) || matchesProvince;
    });
  }, [articles, dpdProvince, dpdAccount]);

  // Filtered history based on search
  const filteredHistory = useMemo(() => {
    if (!searchHistory.trim()) return dpdArticles;
    const q = searchHistory.toLowerCase();
    return dpdArticles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.excerpt && a.excerpt.toLowerCase().includes(q)) ||
        (a.content && a.content.toLowerCase().includes(q))
    );
  }, [dpdArticles, searchHistory]);

  // Filter broadcasts posted by this DPD
  const currentDpdBroadcasts = useMemo(() => {
    return (dpdBroadcasts || []).filter((bc) => bc.province === dpdProvince);
  }, [dpdBroadcasts, dpdProvince]);

  // Handle Photo File Upload
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Auto-generate excerpt when content changes
  const handleContentBlur = () => {
    if (!excerpt && content) {
      setExcerpt(generateSmartExcerpt(content, title, urgency));
    }
  };

  // Submit Instant Broadcast & Article
  const handleInstantPublish = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Silakan masukkan judul informasi!');
      return;
    }

    if (!instantCaptcha.trim()) {
      setInstantCaptchaError('Mohon isi kode verifikasi captcha.');
      return;
    }

    if (!isInstantCaptchaValid) {
      setInstantCaptchaError('Kode verifikasi captcha tidak sesuai. Silakan ulangi.');
      return;
    }

    setInstantCaptchaError('');
    setIsSubmitting(true);

    setTimeout(() => {
      const finalExcerpt = excerpt.trim() || generateSmartExcerpt(content || title, title, urgency);
      const finalContent = content.trim() || `<p>${finalExcerpt}</p>`;

      const result = addDpdBroadcast({
        title: title.trim(),
        excerpt: finalExcerpt,
        content: finalContent,
        province: dpdProvince,
        leader: dpdAccount.leader,
        urgency,
        image: imagePreview,
        link: link.trim()
      });

      setIsSubmitting(false);
      setSuccessNotice({
        title: title.trim(),
        broadcastId: result.broadcast.id,
        articleId: result.article.id
      });

      // Reset form fields
      setTitle('');
      setExcerpt('');
      setContent('');
      setLink('');

      // Auto clear notice after 6 seconds
      setTimeout(() => {
        setSuccessNotice(null);
      }, 6000);
    }, 600);
  };

  // Helper for quick copy
  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(''), 2000);
  };

  // Handle DPD Self-Service Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdNotice(null);
    setPwdError(null);
    setPwdCaptchaError('');

    if (newPwd !== confirmPwd) {
      setPwdError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
    if (newPwd.length < 6) {
      setPwdError('Kata sandi baru harus minimal 6 karakter.');
      return;
    }

    if (!pwdCaptcha.trim()) {
      setPwdCaptchaError('Mohon masukkan kode verifikasi captcha.');
      return;
    }

    if (!isPwdCaptchaValid) {
      setPwdCaptchaError('Kode verifikasi captcha tidak cocok. Silakan ulangi.');
      return;
    }

    try {
      setIsChangingPwd(true);
      await changeDpdSelfPassword(dpdAccount.id, currentPwd, newPwd);
      setPwdNotice('✅ Kata sandi berhasil diperbarui! Harap simpan kata sandi baru Anda dengan aman.');
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setPwdCaptcha('');
      setIsPwdCaptchaValid(false);
    } catch (err) {
      setPwdError(err.message || 'Gagal mengubah kata sandi');
    } finally {
      setIsChangingPwd(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      
      {/* 1. Top Admin Bar for DPD */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-amber-500 p-0.5 shadow-md">
            <div className="w-full h-full bg-slate-950 rounded-[10px] p-1.5 flex items-center justify-center">
              <img
                src="/logos/walubi-icon.png"
                alt="WALUBI"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-black text-sm sm:text-base text-white tracking-tight">
                Panel Pengurus DPD WALUBI {dpdProvince}
              </h1>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Terverifikasi
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">
              Sistem Publikasi Instan & Manajemen Warta Daerah
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onExitToWebsite}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-700 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Lihat Website</span>
          </button>

          <button
            onClick={() => {
              logout();
              if (onExitToWebsite) onExitToWebsite();
            }}
            className="px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-300 hover:text-red-200 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </header>

      {/* 2. DPD Identity Banner & Stats */}
      <div className="bg-slate-950 border-b border-slate-800 px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Province Profile Card */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 to-slate-900/60 p-5 rounded-2xl border border-slate-800">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white">
                  Wilayah DPD
                </span>
                <span className="text-xs font-bold text-amber-400">
                  {dpdAccount.status}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {dpdProvince}
              </h2>
              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>Ketua: <strong className="text-slate-200">{dpdAccount.leader}</strong></span>
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  <span>Kantor: <strong className="text-slate-200">{dpdAccount.location}</strong></span>
                </span>
                <a
                  href={`https://instagram.com/${dpdAccount.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-pink-400 hover:text-pink-300 font-semibold transition-colors"
                >
                  <InstagramIcon className="w-3.5 h-3.5" />
                  <span>{dpdAccount.instagram}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-[11px] text-slate-500 line-clamp-1">
                Alamat Sekretariat: {dpdAccount.address}
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveTab('instant-upload')}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Upload Warta Kilat</span>
              </button>
              <button
                onClick={() => setActiveTab('articles-history')}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Newspaper className="w-4 h-4 text-blue-400" />
                <span>Riwayat Warta ({dpdArticles.length})</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Warta DPD Terbit</p>
              <p className="text-xl sm:text-2xl font-black text-white mt-1">
                {dpdArticles.length}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">Tercatat di sistem berita</p>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Siaran Kilat Frontpage</p>
              <p className="text-xl sm:text-2xl font-black text-amber-400 mt-1">
                {currentDpdBroadcasts.length}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">Aktif di halaman depan</p>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Total Pembaca (Views)</p>
              <p className="text-xl sm:text-2xl font-black text-emerald-400 mt-1">
                {dpdArticles.reduce((acc, a) => acc + (a.views || 100), 0).toLocaleString()}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">Jangkauan pembaca nasional</p>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Status Otorisasi</p>
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-sm mt-1">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Publikasi Langsung</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">Tanpa menunggu persetujuan</p>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="bg-slate-950/60 border-b border-slate-800 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex items-center gap-2 overflow-x-auto py-2">
          <button
            onClick={() => setActiveTab('instant-upload')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeTab === 'instant-upload'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>⚡ Upload Informasi Instan DPD</span>
          </button>

          <button
            onClick={() => setActiveTab('articles-history')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeTab === 'articles-history'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Newspaper className="w-3.5 h-3.5" />
            <span>📰 Riwayat Warta ({dpdArticles.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('broadcasts-history')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeTab === 'broadcasts-history'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>📢 Siaran Kilat Frontpage ({currentDpdBroadcasts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('change-password')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeTab === 'change-password'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Key className="w-3.5 h-3.5 text-amber-400" />
            <span>🔒 Ganti Kata Sandi</span>
          </button>
        </div>
      </div>

      {/* 4. Tab Contents */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Success Alert Banner */}
        {successNotice && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950 to-slate-900 border border-emerald-500/40 text-emerald-200 flex items-start justify-between gap-3 shadow-lg animate-in slide-in-from-top-2">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-extrabold text-sm text-white">
                  Informasi Instan Berhasil Diposting!
                </h4>
                <p className="text-xs text-emerald-300/90 mt-0.5">
                  Warta <strong>"{successNotice.title}"</strong> langsung aktif secara live pada Halaman Depan website, Ticker Kilas Berita, dan Direktori Berita Nasional WALUBI.
                </p>
              </div>
            </div>
            <button
              onClick={() => onExitToWebsite()}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-black shadow-xs shrink-0 cursor-pointer transition-colors"
            >
              Lihat di Halaman Depan ↗
            </button>
          </div>
        )}

        {/* TAB 1: UPLOAD INFORMASI INSTAN DPD */}
        {activeTab === 'instant-upload' && (
          <div className="bg-slate-950 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-red-600/30 text-red-300 border border-red-500/40">
                  Warta Kilat Daerah
                </span>
                <span className="text-xs text-amber-400 font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Langsung Tayang di Halaman Depan</span>
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
                Upload Informasi Instan DPD WALUBI {dpdProvince}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Gunakan formulir ini untuk mempublikasikan pengumuman penting, bakti sosial, agenda daerah, atau siaran pers resmi secara langsung ke Halaman Depan website WALUBI.
              </p>
            </div>

            <form onSubmit={handleInstantPublish} className="space-y-6">
              
              {/* Row 1: Title & Urgency */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-8 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Judul Informasi / Headline Warta <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: DPD WALUBI Menggelar Pelayanan Pengobatan & Pembagian Sembako..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-hidden focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  />
                </div>

                <div className="md:col-span-4 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Kategori / Tingkat Urgensi
                  </label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-hidden focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  >
                    <option value="Info Kegiatan">Info Kegiatan & Baksos</option>
                    <option value="Himbauan Resmi">Himbauan Resmi</option>
                    <option value="Siaran Pers">Siaran Pers Resmi</option>
                    <option value="Peringatan Hari Besar">Peringatan Hari Besar</option>
                    <option value="Pengumuman Penting">Pengumuman Penting</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Photo / Image Upload & Preview with Auto-Compressor */}
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
                <ImageUploadInput
                  value={imagePreview}
                  onChange={setImagePreview}
                  label="Foto Dokumentasi / Brosur Kegiatan"
                  helpText="Foto otomatis dikompresi ke WebP/JPEG ringan sebelum diposting ke frontpage."
                  placeholder="https://walubi.or.id/wp-content/uploads/..."
                />
              </div>

              {/* Row 3: Ringkasan / Excerpt Singkat (muncul di frontpage banner & ticker) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Intisari Berita (Ringkasan yang tampil di Halaman Depan)
                  </label>
                  <button
                    type="button"
                    onClick={() => setExcerpt(generateSmartExcerpt(content || title, title, urgency))}
                    className="text-[11px] font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                  >
                    ✨ Ambil Intisari Berita Otomatis
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Ringkasan singkat 1-2 kalimat yang menarik dan jelas untuk pengunjung beranda..."
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs sm:text-sm bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-hidden focus:border-red-500"
                />
              </div>

              {/* Row 4: Isi Lengkap Warta / Artikel (WYSIWYG Rich Text Editor) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Isi Lengkap Warta / Penjelasan Kegiatan (Editor Visual) <span className="text-red-400">*</span>
                </label>
                <div className="text-slate-900">
                  <RichTextEditor
                    value={content}
                    onChange={setContent}
                    placeholder="Tuliskan berita lengkap, nama vihara, tokoh yang hadir, jumlah peserta, dan pesan Dharma..."
                    minHeight="220px"
                  />
                </div>
              </div>

              {/* Row 5: Link Terkait / Dokumen (Opsional) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Tautan Eksternal / PDF Brosur (Opsional)
                </label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/... atau tautan pendaftaran"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className="w-full px-4 py-2 text-xs bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-hidden focus:border-red-500"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-800">
                <div className="text-xs text-slate-400">
                  <p>Penulis: <strong>{dpdAccount.leader}</strong> ({dpdProvince})</p>
                  <p className="text-[11px] text-slate-500">Kategori: <strong>Warta DPD Walubi</strong> • Status: Terbit Otomatis</p>
                </div>

                {/* Captcha Security */}
                <div className="pt-2">
                  <CaptchaBox
                    userInput={instantCaptcha}
                    onChange={(val) => {
                      setInstantCaptcha(val);
                      if (instantCaptchaError) setInstantCaptchaError('');
                    }}
                    onValidate={(isValid) => setIsInstantCaptchaValid(isValid)}
                    error={instantCaptchaError}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:opacity-95 text-white font-extrabold text-sm shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Posting Instan ke Halaman Depan Sekarang!</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        )}

        {/* TAB 2: RIWAYAT WARTA & BERITA DPD */}
        {activeTab === 'articles-history' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <span>Riwayat Warta & Berita WALUBI {dpdProvince}</span>
                  <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-slate-800 text-slate-300">
                    {filteredHistory.length} Artikel
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Daftar seluruh artikel kegiatan, berita bakti sosial, dan siaran pers yang dimuat untuk wilayah ini
                </p>
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari di riwayat artikel..."
                  value={searchHistory}
                  onChange={(e) => setSearchHistory(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-hidden focus:border-red-500"
                />
              </div>
            </div>

            {/* Articles Table / Cards */}
            {filteredHistory.length === 0 ? (
              <div className="p-12 text-center bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                <Newspaper className="w-10 h-10 text-slate-600 mx-auto" />
                <h4 className="font-bold text-sm text-slate-300">Belum ada riwayat warta yang cocok</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Belum ada artikel ditemukan untuk pencarian ini. Gunakan tab <strong>Upload Informasi Instan</strong> untuk menerbitkan berita pertama Anda!
                </p>
                <button
                  onClick={() => setActiveTab('instant-upload')}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                >
                  Upload Warta Sekarang
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredHistory.map((art) => (
                  <div
                    key={`dpd-art-${art.id}`}
                    className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all flex gap-4 group"
                  >
                    {/* Thumbnail */}
                    <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 shrink-0">
                      <img
                        src={art.image || (art.images?.[0]) || '/logos/walubi-icon.png'}
                        alt={art.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        onError={(e) => {
                          e.target.src = '/logos/walubi-icon.png';
                        }}
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400">
                          <span className="text-amber-400 font-bold">{art.date}</span>
                          <span>•</span>
                          <span>{art.readTime || '2 min read'}</span>
                          <span>•</span>
                          <span className="text-emerald-400 font-semibold">{art.views || 120} views</span>
                        </div>
                        <h4 className="font-extrabold text-xs sm:text-sm text-white group-hover:text-red-400 transition-colors line-clamp-2 mt-1">
                          {art.title}
                        </h4>
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">
                          {art.excerpt}
                        </p>
                      </div>

                      <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-900">
                        <span className="text-[10px] font-mono text-slate-500 truncate max-w-[140px]">
                          ID: #{art.id}
                        </span>
                        <a
                          href={`#/berita/${art.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            window.location.hash = `#/berita/${art.id}`;
                            if (onExitToWebsite) onExitToWebsite();
                          }}
                          className="font-bold text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
                        >
                          <span>Buka Warta</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: RIWAYAT SIARAN KILAT FRONTPAGE */}
        {activeTab === 'broadcasts-history' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <span>Siaran Kilat Frontpage DPD {dpdProvince}</span>
                  <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-slate-800 text-slate-300">
                    {currentDpdBroadcasts.length} Siaran
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Daftar pengumuman instan yang aktif ditampilkan pada halaman depan dan kilas berita
                </p>
              </div>

              <button
                onClick={() => setActiveTab('instant-upload')}
                className="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Buat Siaran Baru</span>
              </button>
            </div>

            {currentDpdBroadcasts.length === 0 ? (
              <div className="p-12 text-center bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                <Radio className="w-10 h-10 text-slate-600 mx-auto" />
                <h4 className="font-bold text-sm text-slate-300">Belum ada siaran kilat aktif untuk DPD ini</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Semua informasi instan yang Anda posting akan muncul langsung di bagian atas beranda website nasional.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {currentDpdBroadcasts.map((bc) => (
                  <div
                    key={`bc-${bc.id}`}
                    className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 shrink-0">
                        <img
                          src={bc.image || '/logos/walubi-icon.png'}
                          alt={bc.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-[10px]">
                          <span className="px-2 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                            {bc.urgency}
                          </span>
                          <span className="text-slate-400">{bc.date}</span>
                          <span className="text-emerald-400 font-bold">• Live di Beranda</span>
                        </div>
                        <h4 className="font-extrabold text-sm text-white truncate mt-1">
                          {bc.title}
                        </h4>
                        <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                          {bc.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => deleteDpdBroadcast(bc.id)}
                        className="p-2 rounded-xl bg-slate-900 hover:bg-red-950 text-slate-400 hover:text-red-400 border border-slate-800 transition-colors cursor-pointer"
                        title="Hapus Siaran dari Beranda"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: GANTI KATA SANDI MANDIRI OLEH DPD */}
        {activeTab === 'change-password' && (
          <div className="max-w-2xl mx-auto bg-slate-950 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <Key className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white">
                  Ganti Kata Sandi Akun DPD
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Perbarui kata sandi resmi untuk akun <strong>{dpdAccount.username}</strong> ({dpdProvince}) demi keamanan akses publikasi daerah Anda.
                </p>
              </div>
            </div>

            {pwdNotice && (
              <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{pwdNotice}</span>
              </div>
            )}

            {pwdError && (
              <div className="p-4 rounded-xl bg-red-950/80 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{pwdError}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Kata Sandi Saat Ini <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                    placeholder="Masukkan kata sandi lama Anda..."
                    className="w-full px-4 py-2.5 text-xs bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-hidden focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Kata Sandi Baru <span className="text-red-400">*</span>
                  </label>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    placeholder="Minimal 6 karakter..."
                    className="w-full px-4 py-2.5 text-xs bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-hidden focus:border-red-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Ulangi Kata Sandi Baru <span className="text-red-400">*</span>
                  </label>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    placeholder="Ketik ulang kata sandi baru..."
                    className="w-full px-4 py-2.5 text-xs bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-hidden focus:border-red-500"
                  />
                </div>
              </div>

              {/* Password strength guidance */}
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1">
                <p className="font-semibold text-slate-300">Tips Keamanan Sandi:</p>
                <p>• Gunakan kombinasi huruf besar, huruf kecil, dan angka.</p>
                <p>• Jangan gunakan tanggal lahir atau kata sandi yang mudah ditebak.</p>
                <p>• Super Admin DPP WALUBI dapat melakukan reset jika pengurus daerah lupa kata sandi.</p>
              </div>

              {/* Captcha Security for Change Password */}
              <CaptchaBox
                userInput={pwdCaptcha}
                onChange={(val) => {
                  setPwdCaptcha(val);
                  if (pwdCaptchaError) setPwdCaptchaError('');
                }}
                onValidate={(isValid) => setIsPwdCaptchaValid(isValid)}
                error={pwdCaptchaError}
              />

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPwd('');
                    setNewPwd('');
                    setConfirmPwd('');
                    setPwdNotice(null);
                    setPwdError(null);
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
                >
                  Reset Form
                </button>
                {/* Captcha Security */}
                <div className="pt-2">
                  <CaptchaBox
                    userInput={instantCaptcha}
                    onChange={(val) => {
                      setInstantCaptcha(val);
                      if (instantCaptchaError) setInstantCaptchaError('');
                    }}
                    onValidate={(isValid) => setIsInstantCaptchaValid(isValid)}
                    error={instantCaptchaError}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isChangingPwd}
                  className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>{isChangingPwd ? 'Menyimpan...' : 'Perbarui Kata Sandi Saya'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

      </main>

      {/* 5. Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 py-4 px-6 text-center text-xs text-slate-500">
        <p>
          Portal Pengurus DPD WALUBI se-Indonesia • Terhubung langsung dengan Website Utama walubi.or.id
        </p>
      </footer>

    </div>
  );
}
