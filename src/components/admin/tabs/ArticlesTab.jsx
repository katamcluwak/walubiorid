import React, { useState } from 'react';
import {
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Star,
  Check,
  X,
  Edit3,
  Trash2,
  Lock,
  Eye,
  CheckSquare,
  AlertTriangle,
  Layers
} from 'lucide-react';
import ArticlePreviewModal from '../ArticlePreviewModal';

export default function ArticlesTab({
  articles,
  filteredArticles,
  featuredArticleId,
  currentUser,
  isAdmin,
  isPengurusMajelis,
  isPengurusDpd,
  articleStatusFilter,
  setArticleStatusFilter,
  publishedArticlesCount,
  pendingArticlesCount,
  rejectedArticlesCount,
  articleSearch,
  setArticleSearch,
  articleCategoryFilter,
  setArticleCategoryFilter,
  categoriesList,
  openArticleModal,
  validateArticle,
  setHeroSpotlight,
  handleDeleteArticle,
  handleBulkDeleteArticles,
  showToast
}) {
  const [previewArticle, setPreviewArticle] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [displayLimit, setDisplayLimit] = useState(50);

  // Helper izin penghapusan per pengguna
  const canUserDelete = (art) => {
    if (!art) return false;
    if (isAdmin) return true;
    if (isPengurusMajelis) {
      return (
        art.majelis === currentUser?.majelisName ||
        art.majelis === currentUser?.majelisCode ||
        (art.author && (art.author.includes(currentUser?.majelisName) || art.author.includes(currentUser?.majelisCode)))
      );
    }
    if (isPengurusDpd) {
      return art.dpd === currentUser?.dpdProvince;
    }
    return false;
  };

  // Batasi daftar artikel yang tampil sesuai displayLimit
  const displayedArticles = displayLimit === 'Semua'
    ? filteredArticles
    : filteredArticles.slice(0, Number(displayLimit));

  // Logika centang cepat / bulk selection
  const selectableInView = displayedArticles.filter(canUserDelete);
  const isAllInViewSelected = selectableInView.length > 0 && selectableInView.every(a => selectedIds.includes(a.id));
  const isSomeInViewSelected = selectedIds.length > 0 && !isAllInViewSelected;

  const toggleSelectAllInView = () => {
    if (isAllInViewSelected) {
      const inViewIds = new Set(selectableInView.map(a => a.id));
      setSelectedIds(prev => prev.filter(id => !inViewIds.has(id)));
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev);
        selectableInView.forEach(a => next.add(a.id));
        return Array.from(next);
      });
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const selectAllFiltered = () => {
    const allSelectable = filteredArticles.filter(canUserDelete);
    setSelectedIds(allSelectable.map(a => a.id));
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  // Daftar objek artikel terpilih untuk pratinjau modal konfirmasi
  const selectedArticlesList = articles.filter(a => selectedIds.includes(a.id));

  // Eksekusi penghapusan simultan
  const handleConfirmBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setIsDeleting(true);
    try {
      if (handleBulkDeleteArticles) {
        handleBulkDeleteArticles(selectedIds);
      } else if (handleDeleteArticle) {
        selectedIds.forEach(id => {
          const art = articles.find(a => String(a.id) === String(id));
          if (art) handleDeleteArticle(art);
        });
      }
      setSelectedIds([]);
      setIsBulkDeleteModalOpen(false);
    } catch (err) {
      console.error(err);
      showToast?.('Gagal menghapus beberapa berita.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
            <span>Manajemen Berita & Warta WALUBI</span>
            {selectedIds.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-black bg-red-100 text-red-700 animate-pulse">
                {selectedIds.length} Terpilih
              </span>
            )}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola {articles.length} artikel, centang cepat untuk hapus simultan, tentukan hero spotlight, atau tambah warta baru
          </p>
        </div>

        <button
          onClick={() => openArticleModal()}
          className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Berita Baru</span>
        </button>
      </div>

      {/* Rule Notice for DPD & Majelis Contributors */}
      {(isPengurusMajelis || isPengurusDpd) && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Aturan Publikasi:</strong> Setiap artikel yang dikirim oleh Pengurus DPD dan Majelis akan melewati proses validasi oleh Administrator sebelum dipublikasikan ke portal publik.
          </span>
        </div>
      )}

      {/* Status Tabs & Filters */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-b border-gray-100 pb-3">
        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mr-1">Status:</span>
        <button
          type="button"
          onClick={() => setArticleStatusFilter('Semua')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            articleStatusFilter === 'Semua'
              ? 'bg-gray-900 text-white shadow-xs'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Semua ({articles.length})
        </button>
        <button
          type="button"
          onClick={() => setArticleStatusFilter('published')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            articleStatusFilter === 'published'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Terbit ({publishedArticlesCount})</span>
        </button>
        <button
          type="button"
          onClick={() => setArticleStatusFilter('pending')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            articleStatusFilter === 'pending'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Menunggu Validasi ({pendingArticlesCount})</span>
          {pendingArticlesCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setArticleStatusFilter('rejected')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            articleStatusFilter === 'rejected'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
          }`}
        >
          <XCircle className="w-3.5 h-3.5" />
          <span>Ditolak / Revisi ({rejectedArticlesCount})</span>
        </button>
      </div>

      {/* Filters, Search & Limit */}
      <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Cari judul berita atau penulis..."
            value={articleSearch}
            onChange={(e) => setArticleSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
          />
        </div>

        <select
          value={articleCategoryFilter}
          onChange={(e) => setArticleCategoryFilter(e.target.value)}
          className="w-full sm:w-52 py-2 px-3 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
        >
          <option value="Semua">Semua Kategori ({articles.length})</option>
          {categoriesList.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-bold text-gray-500 whitespace-nowrap">Tampil:</label>
          <select
            value={displayLimit}
            onChange={(e) => setDisplayLimit(e.target.value === 'Semua' ? 'Semua' : Number(e.target.value))}
            className="w-full sm:w-auto py-2 px-3 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-bold"
          >
            <option value={25}>25 Berita</option>
            <option value={50}>50 Berita</option>
            <option value={100}>100 Berita</option>
            <option value={200}>200 Berita</option>
            <option value="Semua">Semua ({filteredArticles.length})</option>
          </select>
        </div>
      </div>

      {/* ── BAR CENTANG CEPAT / BULK ACTION TOOLBAR (MUNCUL KETIKA ADA ITEM YANG DICENTANG) ── */}
      {selectedIds.length > 0 && (
        <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0 shadow-inner">
              <CheckSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-black text-sm sm:text-base leading-tight">
                {selectedIds.length} Berita Dicentang
              </p>
              <p className="text-[11px] text-white/90">
                Pilih aksi simultan untuk menghapus atau mengelola warta terpilih
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={selectAllFiltered}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors cursor-pointer border border-white/25 flex items-center gap-1.5"
              title="Pilih semua artikel hasil filter"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Centang Semua Filter ({filteredArticles.filter(canUserDelete).length})</span>
            </button>

            <button
              type="button"
              onClick={clearSelection}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors cursor-pointer border border-white/25 flex items-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" />
              <span>Batal</span>
            </button>

            <button
              type="button"
              onClick={() => setIsBulkDeleteModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-white text-red-700 hover:bg-red-50 font-black text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
              <span>Hapus Simultan ({selectedIds.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Articles Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-gray-50 font-bold text-gray-700 border-b border-gray-200 select-none">
            <tr>
              {/* Kolom Centang Cepat */}
              <th className="py-3 px-3 w-10 text-center">
                <input
                  type="checkbox"
                  checked={isAllInViewSelected}
                  ref={el => { if (el) el.indeterminate = isSomeInViewSelected; }}
                  onChange={toggleSelectAllInView}
                  disabled={selectableInView.length === 0}
                  className="w-4 h-4 rounded text-red-600 focus:ring-red-500 border-gray-300 cursor-pointer disabled:opacity-40"
                  title={isAllInViewSelected ? "Batalkan pilihan semua" : "Centang semua berita di halaman ini"}
                />
              </th>
              <th className="py-3 px-3 w-16">Foto</th>
              <th className="py-3 px-3">Judul Berita</th>
              <th className="py-3 px-3 w-28">Kategori</th>
              <th className="py-3 px-3 w-28">Tanggal</th>
              <th className="py-3 px-3 w-28 text-center">Status Validasi</th>
              <th className="py-3 px-3 w-20 text-center">Hero</th>
              <th className="py-3 px-3 w-36 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {displayedArticles.map((art, idx) => {
              const isSelected = selectedIds.includes(art.id);
              const isHero = String(art.id) === String(featuredArticleId) || (!featuredArticleId && idx === 0);
              const isOwnMajelisArticle = isPengurusMajelis && (
                art.majelis === currentUser?.majelisName ||
                art.majelis === currentUser?.majelisCode ||
                (art.author && (art.author.includes(currentUser?.majelisName) || art.author.includes(currentUser?.majelisCode)))
              );
              const isOwnDpdArticle = isPengurusDpd && art.dpd === currentUser?.dpdProvince;
              const canEditOrDelete = isAdmin || isOwnMajelisArticle || isOwnDpdArticle;
              const artStatus = art.status || 'published';

              return (
                <tr
                  key={`manage-${art.id}`}
                  className={`transition-colors ${
                    isSelected
                      ? 'bg-red-50/90 hover:bg-red-100/80 ring-1 ring-inset ring-red-300/80'
                      : artStatus === 'pending'
                      ? 'bg-amber-50/30 hover:bg-amber-100/40'
                      : isOwnMajelisArticle
                      ? 'bg-emerald-50/20 hover:bg-emerald-100/30'
                      : isOwnDpdArticle
                      ? 'bg-red-50/20 hover:bg-red-100/30'
                      : 'hover:bg-gray-50/80'
                  }`}
                >
                  {/* Kolom Centang Cepat */}
                  <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectOne(art.id)}
                      disabled={!canEditOrDelete}
                      className="w-4 h-4 rounded text-red-600 focus:ring-red-500 border-gray-300 cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed"
                      title={canEditOrDelete ? (isSelected ? "Batalkan centang" : "Centang berita ini untuk hapus simultan") : "Akses dibatasi (Hanya pemilik atau admin)"}
                    />
                  </td>

                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => setPreviewArticle(art)}
                      className="w-12 h-10 rounded-lg overflow-hidden bg-gray-100 block cursor-pointer hover:opacity-85 hover:ring-2 hover:ring-blue-500 transition-all text-left group relative"
                      title="Klik untuk pratinjau artikel lengkap"
                    >
                      <img src={art.image} alt={art.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Eye className="w-3.5 h-3.5 text-white" />
                      </div>
                    </button>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setPreviewArticle(art)}
                        className="text-left font-bold text-gray-900 hover:text-blue-600 transition-colors line-clamp-1 leading-snug cursor-pointer group inline-flex items-center gap-1"
                        title="Klik untuk pratinjau berita lengkap sebelum disetujui"
                      >
                        <span>{art.title}</span>
                        <Eye className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-600 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                      {isOwnMajelisArticle && (
                        <span className="shrink-0 px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                          Milik Anda
                        </span>
                      )}
                      {isOwnDpdArticle && (
                        <span className="shrink-0 px-1.5 py-0.2 rounded text-[9px] font-bold bg-red-100 text-red-800">
                          Milik Anda
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-400 mt-0.5">{art.author} • {art.views} views</p>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700">
                      {art.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-gray-500 whitespace-nowrap">
                    {art.date}
                  </td>

                  {/* Status Validasi Badge */}
                  <td className="py-2.5 px-3 text-center">
                    {artStatus === 'pending' ? (
                      <button
                        type="button"
                        onClick={() => setPreviewArticle(art)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 transition-colors cursor-pointer"
                        title="Klik untuk meninjau artikel sebelum disetujui"
                      >
                        <Clock className="w-3 h-3 text-amber-600" />
                        <span>Menunggu</span>
                      </button>
                    ) : artStatus === 'rejected' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-900 border border-rose-300">
                        <XCircle className="w-3 h-3 text-rose-600" />
                        <span>Ditolak</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Terbit</span>
                      </span>
                    )}
                  </td>

                  {/* Status Hero */}
                  <td className="py-2.5 px-3 text-center">
                    {isAdmin ? (
                      <button
                        onClick={() => {
                          setHeroSpotlight(art.id);
                          showToast(`"${art.title.slice(0, 30)}..." dijadikan Hero Spotlight!`);
                        }}
                        className={`p-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          isHero
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'text-gray-400 hover:text-amber-600 hover:bg-gray-100'
                        }`}
                        title={isHero ? "Sedang tayang di Hero Utama" : "Jadikan Sorotan Utama Beranda"}
                      >
                        <Star className={`w-4 h-4 ${isHero ? 'fill-current text-amber-500' : ''}`} />
                      </button>
                    ) : (
                      <span className="p-1.5 inline-block text-gray-300" title={isHero ? "Tayang di Hero Spotlight Beranda" : "Pengaturan Hero Spotlight dibatasi khusus Administrator"}>
                        <Star className={`w-4 h-4 ${isHero ? 'fill-current text-amber-500' : 'text-gray-200'}`} />
                      </span>
                    )}
                  </td>

                  {/* Actions Column with Admin Moderation Controls & Preview */}
                  <td className="py-2.5 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5 flex-wrap">
                      {/* Tombol Preview Khusus untuk Artikel Pending (Sebelum Disetujui) */}
                      {artStatus === 'pending' && (
                        <button
                          type="button"
                          onClick={() => setPreviewArticle(art)}
                          className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-[10px] flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                          title="Pratinjau lengkap artikel kontributor sebelum disetujui"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Preview</span>
                        </button>
                      )}

                      {/* Admin Approval Buttons for Pending Articles */}
                      {isAdmin && artStatus === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              validateArticle(art.id, 'published');
                              showToast(`Artikel "${art.title.slice(0, 25)}..." disetujui & dipublikasikan!`);
                            }}
                            className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[10px] flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                            title="Setujui artikel agar tayang ke publik"
                          >
                            <Check className="w-3 h-3" />
                            <span>Setujui</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              validateArticle(art.id, 'rejected');
                              showToast(`Artikel ditolak / diminta revisi.`);
                            }}
                            className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-[10px] flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                            title="Tolak artikel atau minta revisi ke pengurus"
                          >
                            <X className="w-3 h-3" />
                            <span>Tolak</span>
                          </button>
                        </>
                      )}

                      {/* Tombol Preview untuk artikel non-pending */}
                      {artStatus !== 'pending' && (
                        <button
                          type="button"
                          onClick={() => setPreviewArticle(art)}
                          className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Pratinjau Berita"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      )}

                      {canEditOrDelete ? (
                        <>
                          <button
                            onClick={() => openArticleModal(art)}
                            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Edit Berita"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteArticle(art)}
                            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Berita"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <span className="p-1.5 text-gray-300 flex items-center justify-center" title="Hanya baca (Milik Majelis/DPP Lain)">
                          <Lock className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer Info */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-2 pt-2 border-t border-gray-100">
        <p>
          Menampilkan <span className="font-bold text-gray-900">{displayedArticles.length}</span> dari total <span className="font-bold text-gray-900">{filteredArticles.length}</span> berita hasil filter.
        </p>
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={clearSelection}
              className="text-red-600 hover:text-red-700 font-bold underline cursor-pointer"
            >
              Batalkan {selectedIds.length} pilihan
            </button>
          )}
          <span className="text-gray-300">|</span>
          <span className="text-[11px] text-gray-400">Centang kotak untuk menghapus simultan</span>
        </div>
      </div>

      {/* ── MODAL KONFIRMASI HAPUS SIMULTAN ── */}
      {isBulkDeleteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-black text-gray-900 leading-tight">
                  Konfirmasi Hapus Simultan
                </h4>
                <p className="text-xs text-gray-500 mt-1">
                  Anda akan menghapus <span className="font-bold text-red-600">{selectedIds.length} berita</span> sekaligus secara permanen.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>
                <strong>Perhatian:</strong> Tindakan ini tidak dapat dibatalkan. Artikel terpilih akan dihapus dari portal berita publik, sorotan beranda, dan basis data server.
              </p>
            </div>

            {/* Daftar Pratinjau Judul yang akan dihapus */}
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                Daftar Berita yang Akan Dihapus:
              </p>
              {selectedArticlesList.slice(0, 5).map((a) => (
                <div key={a.id} className="p-2 rounded-xl bg-gray-50 border border-gray-200 text-xs flex items-center justify-between gap-2">
                  <span className="font-bold text-gray-800 line-clamp-1">{a.title}</span>
                  <span className="shrink-0 px-2 py-0.5 rounded text-[10px] font-bold bg-gray-200 text-gray-700">
                    {a.category}
                  </span>
                </div>
              ))}
              {selectedArticlesList.length > 5 && (
                <p className="text-[11px] text-gray-400 text-center italic pt-1">
                  +{selectedArticlesList.length - 5} berita lainnya...
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsBulkDeleteModalOpen(false)}
                disabled={isDeleting}
                className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-bold text-xs hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmBulkDelete}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs transition-colors shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>{isDeleting ? 'Menghapus...' : `Ya, Hapus (${selectedIds.length}) Berita`}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL PREVIEW ARTIKEL KONTRIBUTOR DPD / MAJELIS ── */}
      <ArticlePreviewModal
        isOpen={Boolean(previewArticle)}
        article={previewArticle}
        onClose={() => setPreviewArticle(null)}
        onApprove={(id) => {
          validateArticle(id, 'published');
          showToast(`Artikel "${(previewArticle?.title || '').slice(0, 25)}..." berhasil disetujui & dipublikasikan!`);
        }}
        onReject={(id, note) => {
          validateArticle(id, 'rejected', note);
          showToast(`Artikel "${(previewArticle?.title || '').slice(0, 25)}..." ditolak / diminta revisi.`);
        }}
        onEdit={(art) => {
          openArticleModal(art);
        }}
        isAdmin={isAdmin}
      />
    </div>
  );
}
