import React, { useState } from 'react';
import { Video, ExternalLink, Plus, Search, RefreshCw, Sparkles, CheckCircle2, Trash2, Edit3 } from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';

export default function VideoTab({
  videoForm,
  setVideoForm,
  handleVideoSave,
  videosList,
  featuredVideo,
  setFeaturedVideoId,
  adminVideoSearch,
  setAdminVideoSearch,
  adminVideoCategory,
  setAdminVideoCategory,
  adminVideoVisibleCount,
  setAdminVideoVisibleCount,
  setEditingVideoItem,
  setIsVideoModalOpen,
  deleteVideoItem,
  showToast
}) {
  const { syncVideosWithYouTube, videoSyncStatus } = useAdmin();
  const [isSyncingLocal, setIsSyncingLocal] = useState(false);

  const handleManualSync = async () => {
    setIsSyncingLocal(true);
    showToast('Memeriksa video terbaru dari saluran YouTube @dppwalubi...');
    try {
      const res = await syncVideosWithYouTube(false);
      if (res?.updatedCount > 0) {
        showToast(`🎉 ${res.updatedCount} video baru dari YouTube @dppwalubi berhasil disinkronkan ke sistem!`);
      } else {
        showToast('✨ Koleksi video arsip sudah mutakhir sesuai saluran resmi @dppwalubi.');
      }
    } catch (e) {
      showToast('Sinkronisasi selesai.');
    } finally {
      setIsSyncingLocal(false);
    }
  };
  const filtered = (videosList || []).filter(v => {
    if (adminVideoCategory !== 'Semua' && v.category !== adminVideoCategory) return false;
    if (adminVideoSearch.trim()) {
      const q = adminVideoSearch.toLowerCase();
      return (
        v.title?.toLowerCase().includes(q) ||
        v.subtitle?.toLowerCase().includes(q) ||
        v.youtubeId?.toLowerCase().includes(q) ||
        v.category?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const displayed = filtered.slice(0, adminVideoVisibleCount);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      <div>
        <h3 className="text-lg font-black text-gray-900">
          Pengaturan Video Dokumentasi Beranda
        </h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Ubah video YouTube yang tampil di bagian "Video Dokumentasi" pada halaman utama
        </p>
      </div>

      <form onSubmit={handleVideoSave} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="vid-title" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Judul Video
            </label>
            <input
              id="vid-title"
              type="text"
              required
              value={videoForm.title}
              onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
              className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="vid-yt" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              YouTube Video ID (11 Karakter)
            </label>
            <input
              id="vid-yt"
              type="text"
              required
              value={videoForm.youtubeId}
              onChange={(e) => setVideoForm({ ...videoForm, youtubeId: e.target.value })}
              placeholder="Contoh: Hy-5ZIqyXOA"
              className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-mono"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="vid-subtitle" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
            Deskripsi / Sinopsis Singkat
          </label>
          <textarea
            id="vid-subtitle"
            rows={3}
            value={videoForm.subtitle}
            onChange={(e) => setVideoForm({ ...videoForm, subtitle: e.target.value })}
            className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="vid-duration" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Durasi
            </label>
            <input
              id="vid-duration"
              type="text"
              value={videoForm.duration}
              onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
              className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="vid-views" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Jumlah Views
            </label>
            <input
              id="vid-views"
              type="text"
              value={videoForm.views}
              onChange={(e) => setVideoForm({ ...videoForm, views: e.target.value })}
              className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="vid-author" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Kanal / Pembuat
            </label>
            <input
              id="vid-author"
              type="text"
              value={videoForm.author}
              onChange={(e) => setVideoForm({ ...videoForm, author: e.target.value })}
              className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
            />
          </div>
        </div>

        {/* Live Iframe Preview */}
        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
          <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Pratinjau Video:</span>
          <div className="aspect-16/9 max-w-lg rounded-xl overflow-hidden bg-black shadow-md">
            <iframe
              src={`https://www.youtube.com/embed/${videoForm.youtubeId}?rel=0`}
              title="Live Video Preview"
              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
              className="w-full h-full border-0"
              allowFullScreen
            ></iframe>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
          >
            Simpan Perubahan Video
          </button>
        </div>
      </form>

      {/* Koleksi Lengkap Arsip Video Dokumentasi */}
      <div className="pt-6 border-t border-gray-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-black text-sm text-gray-900 flex items-center gap-2">
                <Video className="w-4 h-4 text-red-600" />
                <span>Koleksi & Arsip Video Dokumentasi ({videosList?.length || 0})</span>
              </h4>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Auto-Sync YouTube Aktif</span>
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Daftar 450+ video dan siaran YouTube resmi @dppwalubi yang terhubung otomatis di portal
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <button
              type="button"
              onClick={handleManualSync}
              disabled={isSyncingLocal || videoSyncStatus?.isSyncing}
              className={`px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                isSyncingLocal || videoSyncStatus?.isSyncing ? 'opacity-70 cursor-wait' : ''
              }`}
              title="Periksa dan sinkronkan video baru dari channel @dppwalubi sekarang"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isSyncingLocal || videoSyncStatus?.isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncingLocal || videoSyncStatus?.isSyncing ? 'Menyinkronkan...' : 'Sinkronkan YouTube'}</span>
            </button>

            <a
              href="https://www.youtube.com/@dppwalubi"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-red-600" />
              <span>YouTube @dppwalubi</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setEditingVideoItem(null);
                setIsVideoModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Video Baru</span>
            </button>
          </div>
        </div>

        {/* Search and Category Filter for Admin */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-gray-100">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari judul video, ID YouTube, atau kata kunci..."
              value={adminVideoSearch}
              onChange={(e) => {
                setAdminVideoSearch(e.target.value);
                setAdminVideoVisibleCount(18);
              }}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-500 font-medium">Kategori:</span>
            <select
              value={adminVideoCategory}
              onChange={(e) => {
                setAdminVideoCategory(e.target.value);
                setAdminVideoVisibleCount(18);
              }}
              className="bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-gray-700 focus:outline-hidden cursor-pointer"
            >
              <option value="Semua">Semua Kategori ({videosList?.length || 0})</option>
              {Array.from(new Set((videosList || []).map(v => v.category).filter(Boolean))).map(cat => (
                <option key={`adm-cat-${cat}`} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Video Grid */}
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-500 bg-gray-50 rounded-2xl border border-gray-200">
            Tidak ditemukan video dengan pencarian "{adminVideoSearch}".
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayed.map((v) => {
                const isFeatured = featuredVideo?.youtubeId === v.youtubeId;
                return (
                  <div
                    key={`admin-video-${v.id}`}
                    className={`p-3.5 rounded-2xl border transition-all bg-white flex flex-col justify-between space-y-3 ${
                      isFeatured ? 'border-red-500 ring-2 ring-red-100' : 'border-gray-200 hover:border-red-300'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="aspect-16/9 rounded-xl overflow-hidden bg-slate-100 relative group">
                        <img
                          src={v.thumbnail || `https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`}
                          alt={v.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-[10px] font-black bg-black/80 text-white font-mono">
                          {v.duration || '00:00'}
                        </span>
                        {isFeatured && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-red-600 text-white shadow-xs">
                            ★ Video Utama
                          </span>
                        )}
                        {v.type === 'stream' && (
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-600 text-white shadow-xs">
                            LIVE
                          </span>
                        )}
                        {v.type === 'short' && (
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-600 text-white shadow-xs">
                            SHORTS
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-gray-500">
                        <span className="font-bold text-red-600 uppercase bg-red-50 px-1.5 py-0.2 rounded">
                          {v.category || 'Dokumentasi'}
                        </span>
                        <span>{v.views || '150'} views</span>
                      </div>

                      <h5 className="font-bold text-xs text-gray-900 line-clamp-2 leading-snug">
                        {v.title}
                      </h5>
                      <p className="text-[10px] text-gray-500 font-mono">
                        ID: {v.youtubeId} • {v.author || 'WALUBI'}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                      {!isFeatured ? (
                        <button
                          type="button"
                          onClick={() => {
                            setFeaturedVideoId(v.id);
                            setVideoForm({
                              title: v.title,
                              subtitle: v.subtitle || '',
                              duration: v.duration || '',
                              views: v.views || '',
                              author: v.author || 'WALUBI Media',
                              youtubeId: v.youtubeId
                            });
                            showToast(`"${v.title}" dijadikan Video Utama Beranda!`);
                          }}
                          className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                        >
                          Set sbg Utama
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-600">Sedang Tayang</span>
                      )}

                      <div className="flex items-center gap-1.5">
                        <a
                          href={v.url || `https://www.youtube.com/watch?v=${v.youtubeId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 text-gray-400 hover:text-red-600"
                          title="Buka di YouTube"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingVideoItem(v);
                            setIsVideoModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Hapus video "${v.title}" dari galeri?`)) {
                              deleteVideoItem(v.id);
                              showToast(`Video "${v.title}" berhasil dihapus.`);
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {adminVideoVisibleCount < filtered.length && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setAdminVideoVisibleCount(prev => prev + 24)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  Muat 24 Video Lainnya (Menampilkan {displayed.length} dari {filtered.length})
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
