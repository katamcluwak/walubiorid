import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Video,
  Eye,
  MessageSquare,
  Heart,
  Home,
  ChevronRight,
  Play,
  Plus,
  Edit3,
  Trash2,
  Star,
  Sparkles,
  Lock,
  Search,
  Filter,
  ExternalLink,
  Share2,
  Check,
  Radio,
  Film,
  Zap,
  RotateCcw,
  SlidersHorizontal,
  RefreshCw
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { DEFAULT_ARTICLE_IMAGE, applyImageFallback } from '../utils/defaultImages';
import { YOUTUBE_WALUBI_VIDEOS as DEFAULT_VIDEOS_LIST, YOUTUBE_WALUBI_CHANNEL_URL } from '../data/youtubeVideosData';
import VideoEditorModal from '../components/admin/VideoEditorModal';
import ScrollReveal from '../components/common/ScrollReveal';

export default function VideoPage({ onNavigate }) {
  const {
    videosList,
    featuredVideo,
    updateVideo,
    deleteVideoItem,
    currentUser,
    isAuthenticated,
    syncVideosWithYouTube,
    videoSyncStatus
  } = useAdmin();

  const playerRef = useRef(null);
  const allVideos = Array.isArray(videosList) && videosList.length > 0 ? videosList : DEFAULT_VIDEOS_LIST;
  const [currentVideo, setCurrentVideo] = useState(() => featuredVideo || allVideos[0]);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [toast, setToast] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedType, setSelectedType] = useState('all'); // 'all' | 'video' | 'stream' | 'short'
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'views' | 'longest' | 'shortest'
  const [visibleCount, setVisibleCount] = useState(18);

  useEffect(() => {
    if (featuredVideo) {
      setCurrentVideo(featuredVideo);
    }
  }, [featuredVideo]);

  const isAdmin = Boolean(
    isAuthenticated && (
      currentUser?.role === 'Super Administrator' ||
      currentUser?.role === 'Administrator' ||
      currentUser?.role === 'Tim Media WALUBI'
    )
  );

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleOpenAdd = () => {
    setEditingVideo(null);
    setIsEditorOpen(true);
  };

  const handleManualSync = async () => {
    showToast('Memeriksa video terbaru dari saluran YouTube @dppwalubi...');
    try {
      const res = await syncVideosWithYouTube(false);
      if (res?.updatedCount > 0) {
        showToast(`🎉 ${res.updatedCount} video baru dari YouTube @dppwalubi berhasil disinkronkan ke galeri!`);
      } else {
        showToast('✨ Koleksi galeri video sudah mutakhir sesuai saluran resmi @dppwalubi.');
      }
    } catch (e) {
      showToast('Sinkronisasi selesai.');
    }
  };

  const handleOpenEdit = (vid) => {
    setEditingVideo(vid);
    setIsEditorOpen(true);
  };

  const handleDelete = (vid) => {
    if (window.confirm(`Hapus video "${vid.title}" dari galeri?`)) {
      deleteVideoItem(vid.id);
      showToast(`Video "${vid.title}" berhasil dihapus.`);
      if (currentVideo?.id === vid.id) {
        setCurrentVideo(allVideos[0]);
      }
    }
  };

  const handleSetFeatured = (vid) => {
    updateVideo({
      id: vid.id,
      title: vid.title,
      subtitle: vid.subtitle,
      author: vid.author,
      youtubeId: vid.youtubeId,
      timeAgo: vid.timeAgo,
      views: vid.views,
      comments: vid.comments,
      likes: vid.likes,
      category: vid.category
    });
    setCurrentVideo(vid);
    showToast(`Video "${vid.title}" dijadikan Video Utama terpilih!`);
  };

  const handleSelectVideo = (vid) => {
    setCurrentVideo(vid);
    if (playerRef.current) {
      playerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyLink = (vid) => {
    const url = vid.url || `https://www.youtube.com/watch?v=${vid.youtubeId}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedLink(true);
      showToast('Tautan video berhasil disalin ke clipboard!');
      setTimeout(() => setCopiedLink(false), 2500);
    }).catch(() => {
      showToast(`URL: ${url}`);
    });
  };

  // Categories with counts
  const categoryCounts = useMemo(() => {
    const counts = { Semua: allVideos.length };
    allVideos.forEach((v) => {
      const cat = v.category || 'Dokumentasi Kegiatan';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [allVideos]);

  const categories = useMemo(() => {
    const list = Object.keys(categoryCounts).filter(k => k !== 'Semua');
    return ['Semua', ...list];
  }, [categoryCounts]);

  // Types count
  const typeCounts = useMemo(() => {
    return {
      all: allVideos.length,
      video: allVideos.filter(v => v.type === 'video' || (!v.type && !v.isShort)).length,
      stream: allVideos.filter(v => v.type === 'stream').length,
      short: allVideos.filter(v => v.type === 'short' || v.isShort).length
    };
  }, [allVideos]);

  // Filtered & Sorted videos
  const filteredVideos = useMemo(() => {
    return allVideos.filter((vid) => {
      // Category filter
      if (selectedCategory !== 'Semua' && vid.category !== selectedCategory) {
        return false;
      }
      // Type filter
      if (selectedType === 'stream' && vid.type !== 'stream') return false;
      if (selectedType === 'short' && vid.type !== 'short' && !vid.isShort) return false;
      if (selectedType === 'video' && (vid.type === 'stream' || vid.type === 'short' || vid.isShort)) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = vid.title?.toLowerCase().includes(q);
        const matchesSubtitle = vid.subtitle?.toLowerCase().includes(q);
        const matchesCat = vid.category?.toLowerCase().includes(q);
        const matchesAuthor = vid.author?.toLowerCase().includes(q);
        const matchesId = vid.youtubeId?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesSubtitle && !matchesCat && !matchesAuthor && !matchesId) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'views') {
        const getV = (str) => {
          if (!str) return 0;
          if (str.includes('jt')) return parseFloat(str.replace('jt', '').replace(',', '.')) * 1000000;
          if (str.includes('rb')) return parseFloat(str.replace('rb', '').replace(',', '.')) * 1000;
          return parseInt(str.replace(/\D/g, ''), 10) || 0;
        };
        return getV(b.views) - getV(a.views);
      }
      if (sortBy === 'longest' || sortBy === 'shortest') {
        const getSeconds = (d) => {
          if (!d) return 0;
          const p = d.split(':').map(Number);
          if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2];
          if (p.length === 2) return p[0] * 60 + p[1];
          return p[0] || 0;
        };
        return sortBy === 'longest' ? getSeconds(b.duration) - getSeconds(a.duration) : getSeconds(a.duration) - getSeconds(b.duration);
      }
      return 0; // Default YouTube order
    });
  }, [allVideos, selectedCategory, selectedType, searchQuery, sortBy]);

  // Reset pagination when filter changes
  useEffect(() => {
    setVisibleCount(18);
  }, [selectedCategory, selectedType, searchQuery, sortBy]);

  const displayedVideos = filteredVideos.slice(0, visibleCount);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      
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
        <span className="text-gray-700 font-bold">Video Dokumentasi</span>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 animate-in slide-in-from-top-2 duration-200 shadow-sm">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 2. Hero Header with Official YouTube Channel Link (Khusus Admin / Disembunyikan pada Tampilan Publik) */}
      {isAdmin && (
        <ScrollReveal direction="up" delay={40}>
          <div className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white p-6 sm:p-10 rounded-3xl space-y-6 shadow-xl border border-gray-800 relative overflow-hidden">
            {/* Glow decoration */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-red-600 text-white flex items-center gap-1.5 shadow-sm">
                    <Play className="w-3 h-3 fill-current" />
                    <span>Saluran YouTube Resmi</span>
                  </span>
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/10 text-gray-200 border border-white/10">
                    {allVideos.length} Koleksi Lengkap
                  </span>
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1.5 shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>Auto-Sync YouTube Aktif</span>
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                  Galeri Video & Siaran Resmi DPP WALUBI
                </h1>

                <p className="text-xs sm:text-sm text-gray-300 font-normal leading-relaxed">
                  Arsip audio-visual terlengkap seluruh kegiatan resmi DPP WALUBI yang disinkronkan langsung dari saluran YouTube{' '}
                  <a
                    href={YOUTUBE_WALUBI_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-red-400 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    @dppwalubi <ExternalLink className="w-3 h-3" />
                  </a>
                  : mulai dari Peringatan Tri Suci Waisak Borobudur, Bakti Sosial Pengobatan Massal, Pasamuan Agung, hingga Pesan Tokoh Kebangsaan.
                </p>
              </div>

              <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  onClick={handleManualSync}
                  disabled={videoSyncStatus?.isSyncing}
                  className={`px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    videoSyncStatus?.isSyncing ? 'opacity-70 cursor-wait' : ''
                  }`}
                  title="Periksa dan sinkronkan video terbaru langsung dari saluran YouTube @dppwalubi"
                >
                  <RefreshCw className={`w-4 h-4 text-emerald-400 ${videoSyncStatus?.isSyncing ? 'animate-spin' : ''}`} />
                  <span>{videoSyncStatus?.isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Video'}</span>
                </button>

                <a
                  href={YOUTUBE_WALUBI_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5 border border-red-500"
                >
                  <Video className="w-4 h-4" />
                  <span>Buka YouTube @dppwalubi</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                {isAdmin && (
                  <button
                    onClick={handleOpenAdd}
                    className="px-4 py-3 rounded-2xl bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 font-bold text-xs border border-emerald-500/40 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-emerald-300" />
                    <span>Tambah Video</span>
                  </button>
                )}
              </div>
            </div>

            {/* Quick format filter pills on hero */}
            <div className="relative z-10 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-gray-400 font-medium mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Format:
              </span>
              <button
                type="button"
                onClick={() => setSelectedType('all')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  selectedType === 'all'
                    ? 'bg-white text-gray-900 shadow-xs'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                <span>Semua Format</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/20">{typeCounts.all}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedType('video')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  selectedType === 'video'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                <Film className="w-3 h-3" />
                <span>Video Liputan</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/20">{typeCounts.video}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedType('stream')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  selectedType === 'stream'
                    ? 'bg-rose-600 text-white shadow-xs ring-2 ring-rose-400/30'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                <Radio className="w-3 h-3 text-red-400" />
                <span>Siaran Langsung (Live)</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/20">{typeCounts.stream}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedType('short')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  selectedType === 'short'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                <Zap className="w-3 h-3 text-amber-300" />
                <span>Shorts</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/20">{typeCounts.short}</span>
              </button>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* 3. Main Active Video Player */}
      {currentVideo && (
        <ScrollReveal direction="up" delay={60}>
          <div ref={playerRef} className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-6 shadow-md relative scroll-mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></span>
              <span className="text-xs font-black uppercase tracking-wider text-red-600">
                Pemutar Video Aktif
              </span>
              {currentVideo.type === 'stream' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-rose-100 text-rose-800 border border-rose-200">
                  Siaran Langsung
                </span>
              )}
              {currentVideo.type === 'short' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-purple-100 text-purple-800 border border-purple-200">
                  Shorts Video
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyLink(currentVideo)}
                className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Salin tautan video"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5 text-gray-500" />}
                <span>{copiedLink ? 'Tersalin' : 'Bagikan'}</span>
              </button>

              <a
                href={currentVideo.url || `https://www.youtube.com/watch?v=${currentVideo.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-red-200"
              >
                <ExternalLink className="w-3.5 h-3.5 text-red-600" />
                <span>Buka di YouTube</span>
              </a>

              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => handleSetFeatured(currentVideo)}
                    className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Setel sebagai video utama di beranda depan"
                  >
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
                    <span>Jadikan Utama</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(currentVideo)}
                    className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-gray-600" />
                    <span>Edit</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* 16:9 Video Embed Player */}
          <div className="aspect-16/9 w-full rounded-2xl overflow-hidden bg-black shadow-2xl border border-gray-900">
            <iframe
              src={`https://www.youtube.com/embed/${currentVideo.youtubeId || "Hy-5ZIqyXOA"}?autoplay=1&rel=0`}
              title={currentVideo.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>

          {/* Video Metadata & Description */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500 pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                  W
                </div>
                <div>
                  <span className="font-bold text-gray-900 block leading-tight">{currentVideo.author || 'DPP WALUBI'}</span>
                  <span className="text-[10px] text-gray-500 font-mono">Saluran Resmi @dppwalubi</span>
                </div>
                <span>•</span>
                <span>{currentVideo.timeAgo || 'Terbaru'}</span>
                {currentVideo.category && (
                  <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 font-bold text-[10px]">
                    {currentVideo.category}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1">
                  <Eye className="w-4 h-4 text-gray-400" />
                  {currentVideo.views || '150'} x ditonton
                </span>
                <span className="flex items-center gap-1 font-mono text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
                  Durasi: {currentVideo.duration || '00:00'}
                </span>
                <span className="flex items-center gap-1 text-red-600">
                  <Heart className="w-4 h-4 fill-current" />
                  {currentVideo.likes || 12} suka
                </span>
              </div>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-gray-900 leading-snug">
              {currentVideo.title}
            </h2>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal bg-gray-50/70 p-4 rounded-2xl border border-gray-100">
              {currentVideo.subtitle || 'Dokumentasi audio-visual resmi Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (DPP WALUBI).'}
            </p>
          </div>
        </div>
      </ScrollReveal>
      )}

      {/* 4. Interactive Search, Category Tabs, & Filter Controls */}
      <ScrollReveal direction="up" delay={60}>
      <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-5 shadow-xs">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div>
            <h3 className="font-black text-xl text-gray-900 flex items-center gap-2">
              <Film className="w-5 h-5 text-red-600" />
              <span>Daftar Video Dokumentasi</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200">
                {filteredVideos.length} dari {allVideos.length}
              </span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Pilih video untuk langsung diputar di pemutar utama di atas
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari judul, waisak, tokoh, baksos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-2xl focus:bg-white focus:outline-hidden focus:border-red-600 focus:ring-2 focus:ring-red-100 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-700"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Category Pills Slider */}
        <div className="pt-2 border-t border-gray-100">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              const count = categoryCounts[cat] || 0;
              return (
                <button
                  key={`cat-pill-${cat}`}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-red-800 text-white' : 'bg-gray-200 text-gray-600'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sorting & Filter Summary Bar */}
        <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-gray-500">
            <SlidersHorizontal className="w-3.5 h-3.5 text-gray-400" />
            <span>Urutkan:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1 text-xs font-semibold text-gray-700 focus:outline-hidden cursor-pointer"
            >
              <option value="default">Terbaru (Standar Saluran)</option>
              <option value="views">Paling Banyak Ditonton</option>
              <option value="longest">Durasi Terpanjang</option>
              <option value="shortest">Durasi Terpendek</option>
            </select>
          </div>

          {(selectedCategory !== 'Semua' || selectedType !== 'all' || searchQuery.trim()) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Semua');
                setSelectedType('all');
                setSearchQuery('');
                setSortBy('default');
              }}
              className="text-red-600 hover:text-red-700 font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Semua Filter</span>
            </button>
          )}
        </div>
      </div>

      {/* 5. Video Gallery Grid */}
      {filteredVideos.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <Search className="w-8 h-8" />
          </div>
          <h4 className="text-lg font-black text-gray-900">
            Tidak ada video yang sesuai kriteria pencarian
          </h4>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Coba gunakan kata kunci pencarian yang berbeda atau reset filter kategori untuk melihat seluruh 450+ video.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('Semua');
              setSelectedType('all');
            }}
            className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-700 cursor-pointer shadow-xs inline-flex items-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Tampilkan Seluruh Video ({allVideos.length})</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedVideos.map((vid) => {
              const isPlaying = currentVideo?.id === vid.id || currentVideo?.youtubeId === vid.youtubeId;
              const isLive = vid.type === 'stream';
              const isShort = vid.type === 'short' || vid.isShort;

              return (
                <div
                  key={`card-${vid.id}`}
                  className={`bg-white rounded-2xl border overflow-hidden transition-all duration-200 flex flex-col justify-between hover:shadow-lg group ${
                    isPlaying
                      ? 'border-red-600 ring-2 ring-red-600/30 shadow-md'
                      : 'border-gray-200 hover:border-red-200'
                  }`}
                >
                  <div
                    onClick={() => handleSelectVideo(vid)}
                    className="cursor-pointer"
                  >
                    {/* Video Thumbnail with Badges */}
                    <div className="aspect-16/9 bg-slate-900 relative overflow-hidden flex items-center justify-center">
                      <img
                        src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`}
                        alt={vid.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-95"
                        onError={(e) => applyImageFallback(e, DEFAULT_ARTICLE_IMAGE)}
                      />
                      
                      {/* Play Button Overlay */}
                      <div className="absolute inset-0 bg-black/25 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xl group-hover:scale-115 transition-transform">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </div>
                      </div>

                      {/* Playing Status Pill */}
                      {isPlaying && (
                        <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white shadow-md flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                          <span>Diputar</span>
                        </span>
                      )}

                      {/* Format Badges */}
                      {isLive && !isPlaying && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-black uppercase bg-rose-600 text-white shadow-xs flex items-center gap-1">
                          <Radio className="w-3 h-3" />
                          <span>LIVE</span>
                        </span>
                      )}
                      {isShort && !isPlaying && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-black uppercase bg-purple-600 text-white shadow-xs flex items-center gap-1">
                          <Zap className="w-3 h-3 text-amber-300" />
                          <span>SHORTS</span>
                        </span>
                      )}

                      {/* Duration */}
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-black/80 text-white backdrop-blur-xs">
                        {vid.duration || '00:00'}
                      </span>
                    </div>

                    {/* Card Body */}
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-red-700 uppercase bg-red-50 px-2 py-0.5 rounded line-clamp-1">
                          {vid.category || 'Dokumentasi'}
                        </span>
                        <span className="text-[10px] text-gray-400 font-medium shrink-0">
                          {vid.timeAgo || 'Terbaru'}
                        </span>
                      </div>

                      <h4 className="font-black text-xs sm:text-sm text-gray-900 group-hover:text-red-600 transition-colors line-clamp-2 leading-snug">
                        {vid.title}
                      </h4>

                      <p className="text-[11px] text-gray-500 line-clamp-2 font-normal leading-relaxed">
                        {vid.subtitle || 'Dokumentasi kegiatan resmi DPP WALUBI.'}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer: Views & External Link */}
                  <div className="px-4 py-2.5 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500 bg-gray-50/50">
                    <span className="flex items-center gap-1 font-semibold">
                      <Eye className="w-3.5 h-3.5 text-gray-400" />
                      <span>{vid.views || '150'} views</span>
                    </span>

                    <div className="flex items-center gap-2">
                      <a
                        href={vid.url || `https://www.youtube.com/watch?v=${vid.youtubeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-gray-400 hover:text-red-600 transition-colors p-1"
                        title="Buka di YouTube"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      {/* Admin Controls */}
                      {isAdmin && (
                        <div className="flex items-center gap-1 pl-1 border-l border-gray-200">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSetFeatured(vid);
                            }}
                            className="p-1 text-amber-600 hover:bg-amber-50 rounded"
                            title="Jadikan Video Utama"
                          >
                            <Star className="w-3 h-3 fill-current" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEdit(vid);
                            }}
                            className="p-1 text-gray-600 hover:bg-gray-100 rounded"
                            title="Edit Video"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(vid);
                            }}
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus Video"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination / Load More Footer */}
          <div className="p-6 bg-white rounded-3xl border border-gray-200 text-center space-y-3 shadow-xs">
            <p className="text-xs text-gray-500 font-medium">
              Menampilkan <span className="font-bold text-gray-900">{displayedVideos.length}</span> dari{' '}
              <span className="font-bold text-gray-900">{filteredVideos.length}</span> video yang ditemukan
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {visibleCount < filteredVideos.length && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => Math.min(prev + 18, filteredVideos.length))}
                  className="px-6 py-2.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer transform hover:-translate-y-0.5"
                >
                  Muat 18 Video Lainnya ({filteredVideos.length - visibleCount} tersisa)
                </button>
              )}

              {visibleCount < filteredVideos.length && (
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredVideos.length)}
                  className="px-4 py-2.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  Tampilkan Seluruhnya ({filteredVideos.length})
                </button>
              )}

              {visibleCount >= filteredVideos.length && filteredVideos.length > 18 && (
                <button
                  type="button"
                  onClick={() => {
                    setVisibleCount(18);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Kembali ke Awal (18 Video)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      </ScrollReveal>

      {/* Official YouTube Channel CTA Banner */}
      <ScrollReveal direction="up" delay={60}>
        <div className="p-6 rounded-3xl bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-md shrink-0">
              <Video className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-gray-900">
                Ingin berlangganan update video terbaru WALUBI?
              </h4>
              <p className="text-xs text-gray-600">
                Kunjungi dan subscribe saluran YouTube resmi <strong>@dppwalubi</strong> untuk notifikasi siaran langsung dan dokumentasi kegiatan nasional.
              </p>
            </div>
          </div>

          <a
            href={YOUTUBE_WALUBI_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs shadow-md transition-all flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span>Kunjungi Saluran @dppwalubi</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </ScrollReveal>

      {/* Video Editor Modal for Admin */}
      <VideoEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        initialData={editingVideo}
        onSuccess={(msg) => showToast(msg)}
      />

    </div>
  );
}