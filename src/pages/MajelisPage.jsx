import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  ShieldCheck,
  Home,
  ChevronRight,
  PlusCircle,
  Newspaper,
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Lock,
  Building2,
  Edit3,
  Trash2,
  Settings,
  Plus,
  Phone,
  UserCheck,
  CheckCircle2,
  FileText,
  Search,
  Download
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import QuickArticleModal from '../components/admin/QuickArticleModal';
import AdminLoginModal from '../components/admin/AdminLoginModal';
import MajelisEditorModal from '../components/admin/MajelisEditorModal';
import ScrollReveal from '../components/common/ScrollReveal';

function InstagramIcon({ className = "w-3.5 h-3.5 fill-current" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  );
}

export default function MajelisPage({ initialMajelisId = null, onNavigate }) {
  const { majelisList, articles, currentUser, isAuthenticated, deleteMajelis } = useAdmin();
  const isAdmin = Boolean(
    isAuthenticated && (
      currentUser?.role === 'Super Administrator' ||
      currentUser?.role === 'Administrator' ||
      currentUser?.role === 'Pengurus Majelis'
    )
  );

  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [tableSearch, setTableSearch] = useState('');

  const [selectedMajelisKey, setSelectedMajelisKey] = useState(initialMajelisId);
  const [prevInitialMajelisId, setPrevInitialMajelisId] = useState(initialMajelisId);

  if (initialMajelisId !== prevInitialMajelisId) {
    setPrevInitialMajelisId(initialMajelisId);
    setSelectedMajelisKey(initialMajelisId);
  }

  const selectedMajelis = useMemo(() => {
    if (!majelisList?.length) return null;
    if (selectedMajelisKey !== null && selectedMajelisKey !== undefined && selectedMajelisKey !== '') {
      const found = majelisList.find(
        (m) => String(m.id) === String(selectedMajelisKey) || m.code === selectedMajelisKey
      );
      if (found) return found;
    }
    return majelisList[0];
  }, [majelisList, selectedMajelisKey]);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingMajelis, setEditingMajelis] = useState(null);
  const [authNotice, setAuthNotice] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedMajelis?.id]);

  // Filter articles specific to the selected Majelis or all majelis news
  const relatedArticles = articles.filter((art) => {
    if (!selectedMajelis) return false;
    const isMajelisCategory = art.category === 'Warta Majelis';
    const codeLower = (selectedMajelis.code || '').toLowerCase();
    const cleanCodeLower = codeLower.replace(/[^a-z0-9]/g, '');
    const matchesMajelisName = Boolean(
      art.majelis && (
        art.majelis === selectedMajelis.name ||
        (selectedMajelis.code && art.majelis.includes(selectedMajelis.code))
      )
    );
    const mentionsMajelis = Boolean(
      codeLower && (
        art.title?.toLowerCase().includes(codeLower) ||
        art.excerpt?.toLowerCase().includes(codeLower) ||
        (cleanCodeLower && art.hashtags?.some((h) => h.toLowerCase().includes(cleanCodeLower)))
      )
    );
    return matchesMajelisName || (isMajelisCategory && mentionsMajelis);
  });

  // General majelis news for the bottom section
  const allMajelisNews = articles.filter(art =>
    art.category === 'Warta Majelis' ||
    (art.majelis && art.majelis.trim() !== '') ||
    art.hashtags?.some(h => h.toLowerCase().includes('#majelis'))
  );

  // Requirement: Tombol upload berita Majelis hanya dapat dilakukan oleh Majelis yang bersangkutan setelah melakukan login
  const handleOpenUpload = (target = null) => {
    // 1. Harus login terlebih dahulu
    if (!currentUser) {
      setAuthNotice({
        targetMajelis: target || selectedMajelis,
        title: 'Login Pengurus Majelis Diperlukan',
        message: 'Tombol upload berita Majelis hanya dapat dilakukan oleh Pengurus Majelis yang bersangkutan atau Administrator setelah melakukan login resmi.'
      });
      return;
    }

    const isSuperAdmin = currentUser.role === 'Super Administrator';
    const isMajelisUser = currentUser.role === 'Pengurus Majelis';

    // 2. Izin khusus Pengurus Majelis atau Super Administrator
    if (!isSuperAdmin && !isMajelisUser) {
      setToastMessage(`Akses Ditolak: Anda saat ini login sebagai "${currentUser.role}". Hanya Pengurus Majelis resmi atau Super Admin yang berwenang mengunggah Berita Majelis.`);
      setTimeout(() => setToastMessage(''), 6000);
      return;
    }

    // 3. Pengurus Majelis hanya dapat mengunggah berita untuk Majelisnya sendiri
    if (isMajelisUser && target && currentUser.majelisCode && target.code && target.code.toLowerCase() !== currentUser.majelisCode.toLowerCase()) {
      setToastMessage(`Akses Terbatas: Anda login sebagai Pengurus Majelis ${currentUser.majelisCode}. Anda hanya memiliki hak akses untuk mengunggah berita untuk Majelis ${currentUser.majelisCode}.`);
      setTimeout(() => setToastMessage(''), 7000);
      return;
    }

    setUploadModalOpen(true);
  };

  const handleUploadSuccess = (newArt) => {
    setToastMessage(`Berhasil menerbitkan warta Majelis: "${newArt.title}"!`);
    setTimeout(() => setToastMessage(''), 5000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      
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
        <span className="text-gray-700 font-bold">Majelis-Majelis Anggota</span>
        {selectedMajelis && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-red-600 font-bold">{selectedMajelis.code}</span>
          </>
        )}
      </nav>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 animate-in slide-in-from-top-2 duration-200 shadow-sm">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 2. Banner Header (Hanya Tampil pada Mode Admin, Disembunyikan untuk Pengunjung) */}
      {isAdmin && (
        <ScrollReveal direction="up" delay={40}>
          <div className="bg-gradient-to-r from-[#163a83] via-[#1b4396] to-[#0f2352] text-white p-8 sm:p-10 rounded-3xl space-y-4 shadow-lg relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-red-600 text-white inline-block">
                  Wadah Kebersamaan
                </span>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                  {majelisList.length} Majelis Agama Buddha Anggota WALUBI
                </h1>
                <p className="text-xs sm:text-sm text-blue-100 font-normal leading-relaxed">
                  Menghimpun seluruh silsilah dan tradisi luhur Buddha Dharma di Indonesia (Theravada, Mahayana, Tantrayana, Kasogatan, Tridharma, Maitreya, dan Nichiren Shoshu) dalam satu wadah persatuan nasional.
                </p>
              </div>

              <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                {isAuthenticated && (currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator') && (
                  <button
                    onClick={() => {
                      setEditingMajelis(null);
                      setIsEditorOpen(true);
                    }}
                    className="px-4 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-black text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer transform hover:-translate-y-0.5"
                    title="Tambah majelis anggota baru"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Majelis</span>
                  </button>
                )}

                <button
                  onClick={() => handleOpenUpload(null)}
                  className="px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>+ Upload Berita Majelis</span>
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* View Switcher: Kartu vs Tabel Resmi */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              viewMode === 'cards'
                ? 'bg-[#163a83] text-white shadow-xs'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>📋 Tampilan Kartu & Profil</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              viewMode === 'table'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>📄 Tabel Resmi SK DPP WALUBI (14 Majelis)</span>
          </button>
        </div>

        <div className="text-[11px] text-gray-500 font-semibold px-2">
          Update Data Resmi: <span className="font-bold text-gray-900">23 Oktober 2026</span>
        </div>
      </div>

      {/* 3. CONDITIONAL VIEW: CARDS VIEW OR OFFICIAL TABLE VIEW */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Majelis Cards Grid (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-200 flex-wrap gap-2">
              <h2 className="font-extrabold text-base text-gray-900">
                Daftar Majelis Anggota Penuh ({majelisList.length})
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onNavigate) onNavigate('vihara');
                    else {
                      window.history.pushState({}, '', '/vihara');
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                  title="Buka direktori Vihara & Candi se-Indonesia binaan 14 Majelis"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Direktori Vihara & Candi</span>
                </button>
                <span className="text-xs text-gray-500 font-medium hidden sm:inline">• Klik untuk profil & warta</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {majelisList.map((maj, index) => {
                const isSelected = selectedMajelis?.id === maj.id || selectedMajelis?.code === maj.code;
                return (
                  <div
                    key={`maj-page-card-${maj.id || maj.code}`}
                    onClick={() => setSelectedMajelisKey(maj.id ?? maj.code)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 flex items-start gap-3.5 ${
                      isSelected
                        ? 'border-red-600 bg-red-50/50 shadow-md ring-1 ring-red-600'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-white p-1 border border-gray-200 shrink-0 flex items-center justify-center shadow-2xs">
                      <img src={maj.logo} alt={maj.code} className="w-full h-full object-contain" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold text-red-600 uppercase bg-red-100/60 px-2 py-0.5 rounded">
                          {maj.tradition}
                        </span>
                        <span className="text-[10px] font-mono text-gray-400 font-semibold">
                          #{maj.id || index + 1}
                        </span>
                      </div>
                      <h3 className="font-black text-sm text-gray-900 mt-1 truncate">
                        {maj.code}
                      </h3>
                      <p className="text-xs text-gray-500 line-clamp-1 mt-0.5 font-medium">
                        {maj.name}
                      </p>

                      {/* Ketua Umum */}
                      {maj.leader && (
                        <div className="mt-1.5 pt-1.5 border-t border-gray-100 text-[11px] text-gray-700 font-semibold flex items-center gap-1.5 truncate">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">{maj.leader}</span>
                        </div>
                      )}

                      {maj.instagram && (
                        <span className="text-[11px] font-semibold text-pink-600 mt-1 inline-flex items-center gap-1">
                          <InstagramIcon className="w-3 h-3" />
                          <span>{maj.instagram}</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Featured Majelis Detail View (lg:col-span-5) */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-6 shadow-xs sticky top-20 lg:top-28">
              {selectedMajelis ? (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-white p-2 border-2 border-red-100 shadow-md flex items-center justify-center shrink-0">
                      <img
                        src={selectedMajelis.logo}
                        alt={selectedMajelis.code}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-red-100 text-red-700 uppercase tracking-wider">
                        Tradisi: {selectedMajelis.tradition}
                      </span>
                      <h3 className="text-2xl font-black text-gray-900 mt-1">
                        {selectedMajelis.code}
                      </h3>
                      <p className="text-xs font-semibold text-gray-500 mt-0.5">
                        {selectedMajelis.name}
                      </p>

                      {/* Admin Action Buttons */}
                      {isAuthenticated && (currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator') && (
                        <div className="flex items-center gap-2 pt-2">
                          <button
                            onClick={() => {
                              setEditingMajelis(selectedMajelis);
                              setIsEditorOpen(true);
                            }}
                            className="px-3 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                            <span>Edit Data Majelis</span>
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Hapus data majelis ${selectedMajelis.code}?`)) {
                                deleteMajelis(selectedMajelis.id);
                                setToastMessage(`Majelis ${selectedMajelis.code} berhasil dihapus.`);
                                setTimeout(() => setToastMessage(''), 4000);
                              }
                            }}
                            className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                            title="Hapus majelis"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Ketua Umum & Kontak Resmi Highlight Box */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-1">
                      <span className="text-emerald-800 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Ketua Umum</span>
                      </span>
                      <p className="font-extrabold text-xs text-gray-900 leading-snug">
                        {selectedMajelis.leader || 'Pimpinan Majelis'}
                      </p>
                    </div>

                    <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-2xl space-y-1">
                      <span className="text-blue-800 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>Tradisi & Aliran</span>
                      </span>
                      <p className="font-bold text-xs text-gray-900 leading-snug">
                        {selectedMajelis.tradition || 'Lintas Tradisi Buddhis'}
                      </p>
                    </div>
                  </div>

                  {/* Instagram Profile Link */}
                  {selectedMajelis.instagram && (
                    <div className="p-3.5 rounded-2xl bg-gradient-to-r from-pink-50 via-purple-50 to-orange-50 border border-pink-200/80 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white flex items-center justify-center shadow-xs">
                          <InstagramIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-pink-700">Akun Resmi Instagram</span>
                          <div className="text-xs font-black text-gray-900">{selectedMajelis.instagram}</div>
                        </div>
                      </div>

                      <a
                        href={`https://instagram.com/${selectedMajelis.instagram.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs transition-colors"
                      >
                        <span>Ikuti</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}

                  <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
                    <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                      Tentang Tradisi & Nilai Ajaran
                    </h4>
                    <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-normal text-justify">
                      {selectedMajelis.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-xl space-y-1">
                      <span className="text-gray-400 font-semibold">Keanggotaan</span>
                      <p className="font-bold text-gray-900">Majelis Penuh DPP</p>
                    </div>
                    <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-xl space-y-1">
                      <span className="text-gray-400 font-semibold">Cakupan Wilayah</span>
                      <p className="font-bold text-gray-900">Nasional (Seluruh DPD)</p>
                    </div>
                  </div>

                  {/* Upload action button for this specific Majelis */}
                  <button
                    type="button"
                    onClick={() => handleOpenUpload(selectedMajelis)}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 to-[#163a83] hover:from-red-700 hover:to-[#12316e] text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer transform hover:-translate-y-0.5"
                  >
                    <PlusCircle className="w-4 h-4 text-amber-300" />
                    <span>+ Upload Berita untuk {selectedMajelis.code}</span>
                  </button>

                  {/* News articles specific to this majelis */}
                  {relatedArticles.length > 0 && (
                    <div className="space-y-3 pt-3 border-t border-gray-100">
                      <h5 className="font-extrabold text-xs text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                        <Newspaper className="w-3.5 h-3.5 text-red-600" />
                        <span>Warta Terkini {selectedMajelis.code} ({relatedArticles.length})</span>
                      </h5>
                      <div className="space-y-2">
                        {relatedArticles.slice(0, 3).map((art) => (
                          <div
                            key={`rel-art-${art.id}`}
                            onClick={() => onNavigate('detail', art.id)}
                            className="p-3 rounded-xl border border-gray-100 bg-gray-50/70 hover:bg-red-50/50 hover:border-red-200 cursor-pointer transition-all flex items-center gap-3 group"
                          >
                            <img
                              src={art.image}
                              alt=""
                              className="w-12 h-12 rounded-lg object-cover shrink-0 shadow-2xs"
                            />
                            <div className="min-w-0 flex-1">
                              <h6 className="font-bold text-xs text-gray-900 group-hover:text-red-600 transition-colors line-clamp-1">
                                {art.title}
                              </h6>
                              <span className="text-[10px] text-gray-400 flex items-center gap-2 mt-0.5">
                                <span>{art.date}</span>
                                {art.readTime && <span>• {art.readTime}</span>}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="p-4 rounded-xl border border-red-100 bg-red-50/50 flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-red-600 shrink-0" />
                    <p className="text-xs text-red-950 font-medium leading-relaxed">
                      Setiap Majelis anggota memiliki otonomi internal dalam tata ibadah tradisi, namun bersatu padu di bawah naungan DPP WALUBI dalam bingkai kebhinnekaan nusantara.
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

        </div>
      ) : (
        /* ================= 📄 OFFICIAL TABLE VIEW (LAMPIRAN SK DPP WALUBI) ================= */
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-6 shadow-xs animate-in fade-in duration-200">
          
          {/* Header Kop Surat DPP WALUBI */}
          <div className="border-b-2 border-[#163a83] pb-6 space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white border border-gray-200 p-2 shadow-sm flex items-center justify-center shrink-0">
                  <img src="/logos/walubi-logo.png" alt="WALUBI" className="w-full h-full object-contain" />
                </div>
                <div>
                  <span className="text-xs font-black tracking-widest text-[#163a83] uppercase">
                    DEWAN PENGURUS PUSAT
                  </span>
                  <h2 className="text-lg sm:text-2xl font-black text-gray-900 tracking-tight">
                    PERWAKILAN UMAT BUDDHA INDONESIA
                  </h2>
                  <p className="text-[11px] text-gray-600 leading-tight">
                    Jl. Abdul Muis 62, Gedung Berca Lt. 2, Jakarta Pusat - 10160 | Telp. (021) 351 8801 | Fax. (021) 3522240
                  </p>
                  <p className="text-[10px] text-gray-400 font-mono">
                    www.walubi.or.id • email: dpp@walubi.or.id
                  </p>
                </div>
              </div>

              <div className="text-right sm:text-right">
                <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900 border border-emerald-300 inline-block">
                  Update: 10/23/2026
                </span>
                <p className="text-[11px] text-gray-500 font-semibold mt-1">Lampiran Resmi Daftar Majelis</p>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <h3 className="text-base font-black text-gray-900 uppercase tracking-wide">
                DAFTAR 14 MAJELIS ANGGOTA WALUBI
              </h3>
              
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari majelis, ketua umum, atau tradisi..."
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
                />
              </div>
            </div>
          </div>

          {/* Official Document Table */}
          <div className="overflow-x-auto border border-gray-200 rounded-2xl shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#163a83] text-white font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4 w-12 text-center">No</th>
                  <th className="py-3.5 px-4">Majelis & Kepanjangan</th>
                  <th className="py-3.5 px-4">Ketua Umum</th>
                  <th className="py-3.5 px-4">Tradisi / Aliran</th>
                  <th className="py-3.5 px-4 w-28 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 font-medium">
                {majelisList
                  .filter((m, i) => {
                    if (!tableSearch.trim()) return true;
                    const q = tableSearch.toLowerCase();
                    return (
                      m.code?.toLowerCase().includes(q) ||
                      m.name?.toLowerCase().includes(q) ||
                      m.leader?.toLowerCase().includes(q) ||
                      m.tradition?.toLowerCase().includes(q)
                    );
                  })
                  .map((maj, idx) => (
                    <tr
                      key={`table-maj-${maj.id || idx}`}
                      className="hover:bg-blue-50/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-center font-bold text-gray-500">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white p-1 border border-gray-200 shrink-0 flex items-center justify-center">
                            <img src={maj.logo} alt={maj.code} className="w-full h-full object-contain" />
                          </div>
                          <div>
                            <span className="font-black text-sm text-gray-900 block">
                              {maj.code}
                            </span>
                            <span className="text-xs text-gray-600 block">
                              ({maj.name})
                            </span>
                            <span className="text-[10px] font-semibold text-red-600 bg-red-50 px-1.5 py-0.2 rounded inline-block mt-0.5">
                              {maj.tradition}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-gray-900">
                        <div className="flex items-center gap-1.5">
                          <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{maj.leader || '-'}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold text-blue-900 bg-blue-50 border border-blue-200/80 inline-block">
                          {maj.tradition || '-'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMajelisKey(maj.id ?? maj.code);
                            setViewMode('cards');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-[#163a83] hover:text-white font-bold text-[11px] transition-colors cursor-pointer"
                        >
                          Lihat Profil
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Official Footnote */}
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-xs text-gray-600 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                Data majelis di atas merupakan daftar resmi 14 Majelis Agama Buddha Anggota Penuh DPP WALUBI berdasarkan SK Kepengurusan Resmi Update: 23 Oktober 2026.
              </span>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Cetak / Simpan PDF</span>
            </button>
          </div>

        </div>
      )}

      {/* 4. Dedicated Warta Khusus Majelis Section */}
      <ScrollReveal direction="up" delay={60}>
      <div className="pt-8 border-t border-gray-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase bg-amber-100 text-amber-800">
                Kategori Khusus
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-red-600" />
                <span>Warta & Kegiatan Majelis Agama Buddha</span>
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Kabar kegiatan keagamaan, dharmasanti, pembinaan umat, dan bakti sosial dari majelis-majelis anggota WALUBI.
            </p>
          </div>

          <button
            onClick={() => handleOpenUpload(null)}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Kirim Berita Majelis</span>
          </button>
        </div>

        {allMajelisNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allMajelisNews.slice(0, 6).map((art) => (
              <div
                key={`maj-art-${art.id}`}
                onClick={() => onNavigate('detail', art.id)}
                className="group bg-white rounded-2xl border border-gray-200 overflow-hidden hover:border-red-300 hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-16/9 overflow-hidden bg-gray-100">
                    <img
                      src={art.image}
                      alt={art.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 rounded-t-2xl shadow-xs"
                      loading="lazy"
                    />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-amber-500 text-white shadow-xs">
                        {art.category}
                      </span>
                      {art.majelis && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-blue-900 text-white shadow-xs">
                          {art.majelis}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center gap-3 text-[11px] text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{art.date}</span>
                      </span>
                      {art.readTime && (
                        <span className="flex items-center gap-1 text-red-600 font-medium">
                          <Clock className="w-3 h-3" />
                          <span>{art.readTime}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-extrabold text-sm text-gray-900 group-hover:text-red-600 transition-colors line-clamp-2">
                      {art.title}
                    </h3>

                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed text-justify">
                      {art.excerpt}
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-0 flex items-center justify-between text-xs font-bold text-red-600 group-hover:translate-x-1 transition-transform">
                  <span>Baca Warta Lengkap</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-300 p-6 space-y-3">
            <Newspaper className="w-10 h-10 text-gray-300 mx-auto" />
            <h4 className="font-bold text-gray-700 text-sm">Belum Ada Warta Khusus Majelis</h4>
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              Publikasikan warta, kegiatan kebaktian, dan program sosial dari majelis agama Buddha Anda sekarang.
            </p>
            <button
              onClick={() => handleOpenUpload(null)}
              className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors cursor-pointer"
            >
              + Terbitkan Berita Majelis Sekarang
            </button>
          </div>
        )}
      </div>
      </ScrollReveal>

      {/* Quick Article Modal for Majelis */}
      <QuickArticleModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        initialCategory="Warta Majelis"
        initialMajelis={currentUser?.role === 'Pengurus Majelis' ? (currentUser.majelisCode || currentUser.majelisName) : (selectedMajelis?.name || '')}
        onSuccess={handleUploadSuccess}
      />

      {/* Auth Restriction Notice Modal for Majelis */}
      {authNotice && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-gray-100 space-y-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-gray-900">
                {authNotice.title}
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                {authNotice.message}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-left text-[11px] text-amber-900 space-y-1">
              <span className="font-bold flex items-center gap-1 text-amber-950">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Petunjuk Login Pengurus Majelis:</span>
              </span>
              <p>
                Pilih tab <strong>14 Majelis</strong> pada jendela login, atau masukkan username majelis Anda (contoh: <code className="bg-white px-1 py-0.5 rounded text-amber-800 font-bold">majubuthi</code> dengan password default <code className="bg-white px-1 py-0.5 rounded text-amber-800 font-bold">majelis2026</code>).
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setAuthNotice(null)}
                className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl border border-gray-300 text-gray-700 font-bold text-xs hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthNotice(null);
                  setLoginModalOpen(true);
                }}
                className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Login Pengurus Majelis</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin / Majelis Login Modal */}
      <AdminLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={() => {
          setLoginModalOpen(false);
          setToastMessage('Berhasil masuk! Silakan klik kembali tombol upload berita Majelis Anda.');
          setTimeout(() => setToastMessage(''), 5000);
        }}
      />

      {/* Majelis Editor Modal for Adding / Editing Majelis */}
      <MajelisEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        initialData={editingMajelis}
        onSuccess={(msg) => {
          setToastMessage(msg);
          setTimeout(() => setToastMessage(''), 5000);
        }}
      />

    </div>
  );
}