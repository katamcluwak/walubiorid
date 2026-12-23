import React, { useState, useEffect, useCallback, useMemo, Suspense, lazy } from 'react';
import { Sparkles, Lock, FileText, Search, Home } from 'lucide-react';
import { AdminProvider, useAdmin } from './context/AdminContext';

// Common & Utility Components (Eagerly loaded for fast initial layout)
import LoadingBar from './components/common/LoadingBar';
import InitialSplashLoader from './components/common/InitialSplashLoader';
import ErrorBoundary from './components/common/ErrorBoundary';

// Layout & Core Components (Eagerly loaded for instant homepage view)
import TopTicker from './components/TopTicker';
import Navbar from './components/Navbar';
import HeroGrid from './components/HeroGrid';
import LowerSection from './components/LowerSection';
import StatsBar from './components/StatsBar';
import MajelisLogos from './components/MajelisLogos';
import Footer from './components/Footer';
import AdminBar from './components/admin/AdminBar';
import ScrollReveal from './components/common/ScrollReveal';
import OfflineBanner from './components/common/OfflineBanner';
import { isAdminSubdomain } from './utils/domain';

// Lazy-loaded Admin Dashboards & Modals (Code Splitting)
const AdminLoginModal = lazy(() => import('./components/admin/AdminLoginModal'));
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'));
const DpdUserDashboard = lazy(() => import('./components/admin/DpdUserDashboard'));
const LiveFrontpageCustomizer = lazy(() => import('./components/admin/LiveFrontpageCustomizer'));
const AspirationModal = lazy(() => import('./components/AspirationModal'));
const BuddhistLiturgyModal = lazy(() => import('./components/common/BuddhistLiturgyModal'));
const ViharaDirectoryModal = lazy(() => import('./components/common/ViharaDirectoryModal'));
const PwaInstallPrompt = lazy(() => import('./components/common/PwaInstallPrompt'));

// Lazy-loaded Dedicated Sub-Pages (Code Splitting)
const ArticlePage = lazy(() => import('./pages/ArticlePage'));
const NewsArchivePage = lazy(() => import('./pages/NewsArchivePage'));
const OrganizationPage = lazy(() => import('./pages/OrganizationPage'));
const DpdPage = lazy(() => import('./pages/DpdPage'));
const MajelisPage = lazy(() => import('./pages/MajelisPage'));
const WaisakPage = lazy(() => import('./pages/WaisakPage'));
const AgendaPage = lazy(() => import('./pages/AgendaPage'));
const BaksosPage = lazy(() => import('./pages/BaksosPage'));
const MagazinePage = lazy(() => import('./pages/MagazinePage'));
const WaisakBookPage = lazy(() => import('./pages/WaisakBookPage'));
const VideoPage = lazy(() => import('./pages/VideoPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const TipitakaPage = lazy(() => import('./pages/TipitakaPage'));
const MaintenancePage = lazy(() => import('./pages/MaintenancePage'));

// Lightweight Page Loading with WALUBI Logo Floating on Horizontal Water Waves
function PageLoader() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 space-y-4 animate-in fade-in duration-200">
      <div className="relative w-48 h-24 flex items-center justify-center">
        {/* Shimmering cyan reflection glow under logo */}
        <div className="water-pool-cyan-glow !w-36 !h-16 !opacity-70" />
        
        {/* Transparent floating WALUBI logo without white box */}
        <div className="water-float-logo relative z-10 w-16 h-16 flex items-center justify-center">
          <img
            src="/logos/walubi-icon.png"
            alt="WALUBI"
            className="w-full h-full object-contain drop-shadow-[0_8px_20px_rgba(0,240,255,0.6)] drop-shadow-[0_2px_8px_rgba(251,191,36,0.35)] select-none pointer-events-none"
            onError={(e) => { e.target.src = '/logos/walubi-logo.png'; }}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
        <span className="text-xs font-bold text-gray-500 tracking-wider uppercase">Memuat Halaman...</span>
      </div>
    </div>
  );
}

// Hash parsing helper
function parseHash(hash) {
  const clean = (hash || '').replace(/^#\/?/, '').trim();
  if (!clean) {
    return { page: 'home', params: {} };
  }

  const [pathPart, queryPart] = clean.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const searchParams = new URLSearchParams(queryPart || '');

  // #admin or #login
  if (segments[0] === 'admin' || segments[0] === 'login' || segments[0] === 'masuk') {
    return { page: 'admin', params: {} };
  }

  // #berita/:id or #artikel/:id
  if (segments[0] === 'berita' || segments[0] === 'artikel') {
    return { page: 'article', params: { id: segments[1] || null } };
  }

  // #media or #arsip-berita
  if (segments[0] === 'media' || segments[0] === 'arsip' || segments[0] === 'berita-semua') {
    return {
      page: 'news',
      params: { category: searchParams.get('kategori') || searchParams.get('category') || 'Semua' }
    };
  }

  // #tentang/:section or #organisasi/:section
  if (
    segments[0] === 'tentang' ||
    segments[0] === 'organisasi' ||
    segments[0] === 'profil' ||
    segments[0] === 'adart' ||
    segments[0] === 'struktur' ||
    segments[0] === 'dewan' ||
    segments[0] === 'himne' ||
    segments[0] === 'sekretariat'
  ) {
    const sec =
      segments[0] === 'tentang' || segments[0] === 'organisasi'
        ? segments[1] || 'profil'
        : segments[0];
    return { page: 'organization', params: { section: sec } };
  }

  // #majelis or #majelis/:id
  if (segments[0] === 'majelis') {
    return { page: 'majelis', params: { id: segments[1] || null } };
  }

  // #dpd
  if (segments[0] === 'dpd') {
    return { page: 'dpd', params: {} };
  }

  // #waisak
  if (segments[0] === 'waisak') {
    return { page: 'waisak', params: {} };
  }

  // #agenda
  if (segments[0] === 'agenda') {
    return { page: 'agenda', params: {} };
  }

  // #bakti-sosial or #baksos
  if (segments[0] === 'bakti-sosial' || segments[0] === 'baksos') {
    return { page: 'baksos', params: {} };
  }

  // #majalah or #tabloid
  if (segments[0] === 'majalah' || segments[0] === 'tabloid') {
    return { page: 'magazine', params: {} };
  }

  // #buku-acara-waisak or #buku-waisak
  if (segments[0] === 'buku-acara-waisak' || segments[0] === 'buku-waisak') {
    return { page: 'buku-acara-waisak', params: {} };
  }

  // #video
  if (segments[0] === 'video') {
    return { page: 'video', params: {} };
  }

  // #tipitaka or #tripitaka or #kitab-suci
  if (segments[0] === 'tipitaka' || segments[0] === 'tripitaka' || segments[0] === 'kitab-suci') {
    return {
      page: 'tipitaka',
      params: {
        pitaka: searchParams.get('pitaka') || segments[1] || 'sutta',
        book: searchParams.get('book') || segments[2] || 'kn-dhp',
        chapter: searchParams.get('chapter') || searchParams.get('vagga') || segments[3] || 'dhp-v1',
        verse: searchParams.get('verse') || null
      }
    };
  }

  // #cari or #search
  if (segments[0] === 'cari' || segments[0] === 'search') {
    return { page: 'search', params: { query: searchParams.get('q') || '' } };
  }

  return { page: 'home', params: {} };
}

function ModuleDisabledNotice({ moduleName, onBack }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4 animate-in fade-in duration-200">
      <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-600 mx-auto flex items-center justify-center shadow-inner">
        <Sparkles className="w-8 h-8" />
      </div>
      <h2 className="text-xl sm:text-2xl font-black text-gray-900">
        Modul {moduleName} Sedang Dinonaktifkan
      </h2>
      <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
        Fitur ini sedang dalam penyesuaian operasional atau dinonaktifkan sementara oleh Administrator DPP WALUBI.
      </p>
      <div className="pt-2">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
        >
          Kembali ke Beranda
        </button>
      </div>
    </div>
  );
}

function MainApp() {
  const {
    isAuthenticated,
    currentUser,
    articles,
    featuredArticleId,
    agendas,
    featuredVideo,
    stats,
    siteInfo,
    isModuleEnabled,
    maintenanceSettings,
    toggleMaintenanceMode
  } = useAdmin();

  const isAdminUser = isAuthenticated && (currentUser?.role === 'Administrator' || currentUser?.role === 'Super Administrator');

  // Filter public articles so pending/unvalidated articles are ALWAYS hidden from public views (hero, latest, archive)
  const publicArticles = useMemo(() => {
    return (articles || []).filter(a => a.status === 'published' || !a.status);
  }, [articles]);

  // Route State synchronized with URL hash (jika diakses via subdomain admin, default ke halaman admin)
  const [route, setRoute] = useState(() => {
    if (isAdminSubdomain() && (!window.location.hash || window.location.hash === '#/')) {
      return { page: 'admin', params: {} };
    }
    return parseHash(window.location.hash);
  });
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(() => {
    const initial = parseHash(window.location.hash);
    return initial.page === 'admin' || (isAdminSubdomain() && !isAuthenticated);
  });
  const [isAspirationModalOpen, setIsAspirationModalOpen] = useState(false);
  const [isLiturgyModalOpen, setIsLiturgyModalOpen] = useState(false);
  const [isViharaModalOpen, setIsViharaModalOpen] = useState(false);
  const [adminBypassMaintenance, setAdminBypassMaintenance] = useState(false);

  // Central Navigation Handler
  const navigate = useCallback((page, params = {}) => {
    let hash = '';
    switch (page) {
      case 'home':
        hash = '';
        break;
      case 'article':
        hash = `#/berita/${params.id || (typeof params === 'object' ? '' : params)}`;
        break;
      case 'news':
        hash =
          params.category && params.category !== 'Semua'
            ? `#/media?kategori=${encodeURIComponent(params.category)}`
            : '#/media';
        break;
      case 'organization':
        hash = params.section ? `#/tentang/${params.section}` : '#/tentang/profil';
        break;
      case 'majelis':
        hash = params.id ? `#/majelis/${params.id}` : '#/majelis';
        break;
      case 'dpd':
        hash = '#/dpd';
        break;
      case 'waisak':
        hash = '#/waisak';
        break;
      case 'agenda':
        hash = '#/agenda';
        break;
      case 'baksos':
        hash = '#/bakti-sosial';
        break;
      case 'magazine':
        hash = '#/majalah';
        break;
      case 'buku-acara-waisak':
      case 'waisak-book':
        hash = '#/buku-acara-waisak';
        break;
      case 'video':
        hash = '#/video';
        break;
      case 'tipitaka':
      case 'tripitaka':
        {
          const sp = new URLSearchParams();
          if (params.pitaka) sp.set('pitaka', params.pitaka);
          if (params.book) sp.set('book', params.book);
          if (params.chapter) sp.set('chapter', params.chapter);
          if (params.verse) sp.set('verse', params.verse);
          const qs = sp.toString();
          hash = qs ? `#/tipitaka?${qs}` : '#/tipitaka';
        }
        break;
      case 'search':
        hash = params.query ? `#/cari?q=${encodeURIComponent(params.query)}` : '#/cari';
        break;
      case 'admin':
        hash = '#/admin';
        break;
      default:
        hash = '';
    }

    if (window.location.hash === hash) {
      setRoute(parseHash(hash));
    } else {
      window.location.hash = hash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Listen to browser hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHash(window.location.hash);
      setRoute(parsed);
      if (parsed.page === 'admin' && !isAuthenticated) {
        setIsAdminLoginOpen(true);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isAuthenticated]);

  // Keyboard shortcut: Cmd+K / Ctrl+K opens full in-page search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        navigate('search');
      }
      // Pintu Rahasia Admin: Ctrl+Shift+A atau Ctrl+Shift+L membuka login panel admin
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'l')) {
        e.preventDefault();
        if (isAuthenticated) {
          navigate('admin');
        } else {
          setIsAdminLoginOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, isAuthenticated]);

  // Update dynamic document title based on active page
  useEffect(() => {
    switch (route.page) {
      case 'article': {
        const art = articles.find((a) => String(a.id) === String(route.params?.id));
        document.title = art ? `${art.title} - WALUBI` : 'Berita - WALUBI';
        break;
      }
      case 'news':
        document.title = 'Warta & Berita WALUBI - Arsip Lengkap';
        break;
      case 'organization':
        document.title = 'Tentang WALUBI - Organisasi & AD/ART';
        break;
      case 'majelis':
        document.title = '14 Majelis Anggota - WALUBI';
        break;
      case 'dpd':
        document.title = 'Direktori DPD WALUBI se-Indonesia';
        break;
      case 'waisak':
        document.title = 'Waisak Nasional 2568 BE / 2026 Borobudur - WALUBI';
        break;
      case 'agenda':
        document.title = 'Kalender Agenda & Kegiatan - WALUBI';
        break;
      case 'baksos':
        document.title = 'Bakti Sosial Kemanusiaan - WALUBI';
        break;
      case 'magazine':
        document.title = 'Majalah & Tabloid Digital - WALUBI';
        break;
      case 'buku-acara-waisak':
      case 'waisak-book':
        document.title = 'Buku Acara Waisak Nasional - WALUBI';
        break;
      case 'video':
        document.title = 'Video Dokumentasi - WALUBI';
        break;
      case 'tipitaka':
      case 'tripitaka':
        document.title = 'Kitab Suci Tipiṭaka (Pāḷi - Indonesia) - WALUBI';
        break;
      case 'search':
        document.title = 'Pencarian Berita & Data - WALUBI';
        break;
      case 'admin':
        document.title = 'Panel Administrator (CMS) - WALUBI';
        break;
      default:
        document.title = 'DPP WALUBI - Perwakilan Umat Buddha Indonesia';
    }
  }, [route, articles]);

  // If in Admin Dashboard view, render the CMS full-screen
  if (route.page === 'admin') {
    if (!isAuthenticated) {
      return (
        <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4 text-white">
          <InitialSplashLoader />
          <div className="max-w-md w-full text-center space-y-4 bg-gray-900 border border-gray-800 p-8 rounded-3xl shadow-2xl">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-white">Akses Panel Administrator</h2>
            <p className="text-xs text-gray-400 leading-relaxed">
              Silakan login dengan akun Administrator, Pengurus DPD, atau Pengurus Majelis untuk mengakses dashboard.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => setIsAdminLoginOpen(true)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-colors cursor-pointer"
              >
                Masuk / Login Sekarang
              </button>
              <button
                onClick={() => navigate('home')}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-xs transition-colors cursor-pointer"
              >
                Kembali ke Beranda
              </button>
            </div>
          </div>

          <Suspense fallback={null}>
            {isAdminLoginOpen && (
              <AdminLoginModal
                isOpen={isAdminLoginOpen}
                onClose={() => {
                  setIsAdminLoginOpen(false);
                  navigate('home');
                }}
                onLoginSuccess={() => {
                  setIsAdminLoginOpen(false);
                  navigate('admin');
                }}
              />
            )}
          </Suspense>
        </div>
      );
    }

    return (
      <ErrorBoundary onReset={() => navigate('home')}>
        <Suspense fallback={
          <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center space-y-3 text-white">
            <div className="w-12 h-12 border-3 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Memuat Panel Administrator...</p>
          </div>
        }>
          {currentUser?.role === 'Pengurus DPD' ? (
            <DpdUserDashboard onExitToWebsite={() => navigate('home')} />
          ) : (
            <AdminDashboard onExitToWebsite={() => navigate('home')} onNavigate={navigate} />
          )}
        </Suspense>
      </ErrorBoundary>
    );
  }

  // If Website Maintenance Mode is active (Pengunjung umum melihat tampilan maintenance; Admin dapat bypass atau kembali ke tampilan pengunjung)
  if (maintenanceSettings?.enabled && (!isAuthenticated || !adminBypassMaintenance)) {
    return (
      <ErrorBoundary onReset={() => window.location.reload()}>
        <Suspense fallback={<PageLoader />}>
          {/* Top Admin Sticky Toolbar when viewing Maintenance Page as Authenticated Administrator */}
          {isAuthenticated && (
            <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-gray-950 px-3 sm:px-6 py-2.5 text-xs font-black sticky top-0 z-[100] shadow-md border-b border-amber-600 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
                <span className="uppercase tracking-wide font-extrabold">MODE PEMELIHARAAN AKTIF (TAMPILAN PENGUNJUNG)</span>
                <span className="hidden md:inline font-semibold text-gray-900">
                  — Anda mengakses sebagai {currentUser?.role || 'Administrator'}. Ini adalah tampilan yang sedang dilihat pengunjung umum.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="px-3 py-1 rounded-lg bg-gray-900 hover:bg-gray-800 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs"
                >
                  Buka Panel CMS
                </button>
                <button
                  type="button"
                  onClick={() => setAdminBypassMaintenance(true)}
                  className="px-3 py-1 rounded-lg bg-white/50 hover:bg-white/80 text-gray-950 font-extrabold text-xs transition-colors cursor-pointer"
                  title="Masuk ke tampilan website normal untuk inspeksi"
                >
                  Bypass (Lihat Isi Website)
                </button>
                <button
                  type="button"
                  onClick={toggleMaintenanceMode}
                  className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs transition-colors cursor-pointer shadow-xs"
                  title="Matikan maintenance dan kembalikan website online"
                >
                  Matikan Maintenance (Go Live)
                </button>
              </div>
            </div>
          )}

          <MaintenancePage onOpenAdminLogin={() => setIsAdminLoginOpen(true)} />

          {isAdminLoginOpen && (
            <AdminLoginModal
              isOpen={isAdminLoginOpen}
              onClose={() => setIsAdminLoginOpen(false)}
              onLoginSuccess={() => {
                setIsAdminLoginOpen(false);
              }}
            />
          )}
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Active article for ArticlePage
  const currentArticle =
    route.page === 'article'
      ? articles.find((a) => String(a.id) === String(route.params?.id)) || articles[0]
      : null;

  return (
    <div className="min-h-screen bg-[#fafbfc] flex flex-col selection:bg-red-500 selection:text-white relative overflow-x-hidden w-full max-w-full">
      {/* Animasi Loading dengan Logo WALUBI saat Akses Pertama Kali */}
      <InitialSplashLoader />

      {/* Dynamic Top Progress Loading Bar */}
      <LoadingBar triggerKey={route.page + (route.params?.id || route.params?.section || route.params?.category || route.params?.query || '')} />

      {/* Top Banner Alert when Global Maintenance Mode is Active (Logged-in Admins & Pengurus Only) */}
      {maintenanceSettings?.enabled && (
        <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-gray-950 px-3 sm:px-4 py-2 text-xs font-black sticky top-0 z-[45] shadow-md border-b border-amber-600 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
            <span className="uppercase tracking-wide font-extrabold">⚠️ Mode Pemeliharaan Seluruh Website Sedang AKTIF</span>
            <span className="hidden md:inline font-semibold text-gray-900">
              — Anda sedang mengakses via Bypass sebagai {currentUser?.role || 'Administrator'}. Pengunjung umum melihat halaman maintenance.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAdminBypassMaintenance(false)}
              className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-950 text-white font-bold text-[11px] transition-colors cursor-pointer shadow-xs"
              title="Kembali ke tampilan pemeliharaan yang dilihat pengunjung"
            >
              Lihat Tampilan Pengunjung
            </button>
            <button
              type="button"
              onClick={toggleMaintenanceMode}
              className="px-3 py-1 rounded-lg bg-gray-950 hover:bg-gray-800 text-amber-300 font-extrabold text-[11px] transition-colors cursor-pointer shadow-xs"
              title="Matikan mode pemeliharaan dan kembalikan website online untuk seluruh pengunjung"
            >
              Matikan Maintenance (Go Live)
            </button>
          </div>
        </div>
      )}

      {/* 0. Top Floating Admin Banner & Live Frontpage Editor */}
      <AdminBar
        onOpenDashboard={() => navigate('admin')}
        onNavigateToArticle={(id) => navigate('article', { id })}
      />
      {isAdminUser && (
        <Suspense fallback={null}>
          <LiveFrontpageCustomizer />
        </Suspense>
      )}

      {/* 1. Top Ticker (Kilas Berita & Tanggal Digital) */}
      <TopTicker
        latestArticles={publicArticles}
        onSelectArticle={(art) => navigate('article', { id: art.id })}
        onOpenLiturgyModal={() => setIsLiturgyModalOpen(true)}
      />

      {/* 2. Main Navigation Bar */}
      <Navbar
        currentView={route.page}
        onNavigate={navigate}
        onOpenSearch={() => navigate('search')}
        onOpenOrgModal={(sec) => navigate('organization', { section: sec })}
        onOpenMajelisModal={() => navigate('majelis')}
        onOpenDpdModal={() => navigate('dpd')}
        onOpenWaisakModal={() => navigate('waisak')}
        onOpenNewsArchive={(cat) => navigate('news', { category: cat })}
        onOpenMagazineModal={() => navigate('magazine')}
        onOpenVideoModal={() => navigate('video')}
        onOpenBaksosModal={() => navigate('baksos')}
        onOpenAspirationModal={() => setIsAspirationModalOpen(true)}
        onOpenLiturgyModal={() => setIsLiturgyModalOpen(true)}
        onOpenViharaModal={() => setIsViharaModalOpen(true)}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onOpenAdminDashboard={() => navigate('admin')}
      />

      {/* 3. Main Dedicated Page View (Full Body, Never Popup) */}
      <main id="main-content" tabIndex="-1" className="flex-1 animate-page-enter outline-none">
        {/* BERANDA (HOMEPAGE) */}
        {route.page === 'home' && (
          <>
            <HeroGrid
              articles={publicArticles}
              featuredArticleId={featuredArticleId}
              agendas={agendas}
              onSelectArticle={(art) => navigate('article', { id: art.id })}
              onOpenNewsArchive={(cat) => navigate('news', { category: cat })}
              onOpenWaisakModal={() => navigate('waisak')}
              onOpenDpdModal={() => navigate('dpd')}
              onOpenMagazineModal={() => navigate('magazine')}
              onOpenAgendaModal={() => navigate('agenda')}
              onNavigate={navigate}
            />

            <ScrollReveal direction="up" delay={60}>
              <LowerSection
                articles={publicArticles}
                video={featuredVideo}
                onSelectArticle={(art) => navigate('article', { id: art.id })}
                onOpenVideoModal={() => navigate('video')}
                onOpenNewsArchive={(cat) => navigate('news', { category: cat })}
              />
            </ScrollReveal>

            <ScrollReveal direction="up" delay={60}>
              <StatsBar
                stats={stats}
                onOpenDpdModal={() => navigate('dpd')}
              />
            </ScrollReveal>

            {isModuleEnabled && isModuleEnabled('majelis') && (
              <ScrollReveal direction="up" delay={60}>
                <MajelisLogos
                  onSelectMajelis={(maj) => navigate('majelis', { id: maj?.id })}
                />
              </ScrollReveal>
            )}
          </>
        )}

        <Suspense fallback={<PageLoader />}>
          {/* DEDICATED ARTICLE PAGE */}
          {route.page === 'article' && currentArticle && (
            <ArticlePage
              article={currentArticle}
              allArticles={publicArticles}
              onNavigate={navigate}
              onSelectArticle={(art) => navigate('article', { id: art.id })}
            />
          )}

          {/* DEDICATED ARTICLE NOT FOUND NOTICE */}
          {route.page === 'article' && !currentArticle && (
            <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6 animate-in fade-in duration-300">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-100/80 border border-amber-200 text-amber-700 flex items-center justify-center shadow-sm">
                <FileText className="w-9 h-9" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Warta Tidak Ditemukan</h2>
                <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                  Artikel warta yang Anda cari mungkin telah diperbarui, dipindahkan, atau telah diarsipkan oleh redaksi WALUBI.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => navigate('news')}
                  className="px-5 py-2.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>Jelajahi Warta & Berita</span>
                </button>
                <button
                  onClick={() => navigate('home')}
                  className="px-5 py-2.5 rounded-2xl bg-white hover:bg-gray-100 text-gray-700 font-bold text-xs border border-gray-200 shadow-2xs transition-all cursor-pointer flex items-center gap-2"
                >
                  <Home className="w-4 h-4" />
                  <span>Kembali ke Beranda</span>
                </button>
              </div>
            </div>
          )}

          {/* DEDICATED NEWS ARCHIVE PAGE (140+ Articles) */}
          {route.page === 'news' && (
            (!isModuleEnabled || isModuleEnabled('berita')) ? (
              <NewsArchivePage
                articles={publicArticles}
                initialCategory={route.params?.category || 'Semua'}
                onSelectArticle={(art) => navigate('article', { id: art.id })}
                onNavigate={navigate}
              />
            ) : (
              <ModuleDisabledNotice moduleName="Warta & Berita" onBack={() => navigate('home')} />
            )
          )}

          {/* DEDICATED ORGANIZATION PAGE (Profil, AD/ART, Struktur, Dewan, Himne, Sekretariat) */}
          {route.page === 'organization' && (
            (!isModuleEnabled || isModuleEnabled('organisasi')) ? (
              <OrganizationPage
                initialSection={route.params?.section || 'profil'}
                onNavigate={navigate}
              />
            ) : (
              <ModuleDisabledNotice moduleName="Struktur Organisasi" onBack={() => navigate('home')} />
            )
          )}

          {/* DEDICATED 14 MAJELIS DIRECTORY PAGE */}
          {route.page === 'majelis' && (
            (!isModuleEnabled || isModuleEnabled('majelis')) ? (
              <MajelisPage
                initialMajelisId={route.params?.id}
                onNavigate={navigate}
              />
            ) : (
              <ModuleDisabledNotice moduleName="Direktori Majelis" onBack={() => navigate('home')} />
            )
          )}

          {/* DEDICATED DPD DIRECTORY PAGE */}
          {route.page === 'dpd' && (
            (!isModuleEnabled || isModuleEnabled('dpd')) ? (
              <DpdPage onNavigate={navigate} />
            ) : (
              <ModuleDisabledNotice moduleName="Direktori DPD" onBack={() => navigate('home')} />
            )
          )}

          {/* DEDICATED WAISAK 2026 BOROBUDUR PAGE */}
          {route.page === 'waisak' && (
            (!isModuleEnabled || isModuleEnabled('waisak')) ? (
              <WaisakPage onNavigate={navigate} />
            ) : (
              <ModuleDisabledNotice moduleName="Waisak Borobudur" onBack={() => navigate('home')} />
            )
          )}

          {/* DEDICATED AGENDA PAGE */}
          {route.page === 'agenda' && (
            (!isModuleEnabled || isModuleEnabled('agenda')) ? (
              <AgendaPage onNavigate={navigate} />
            ) : (
              <ModuleDisabledNotice moduleName="Agenda & Kegiatan" onBack={() => navigate('home')} />
            )
          )}

          {/* DEDICATED BAKTI SOSIAL PAGE */}
          {route.page === 'baksos' && (
            (!isModuleEnabled || isModuleEnabled('baksos')) ? (
              <ErrorBoundary onReset={() => navigate('home')}>
                <BaksosPage onNavigate={navigate} />
              </ErrorBoundary>
            ) : (
              <ModuleDisabledNotice moduleName="Bakti Sosial" onBack={() => navigate('home')} />
            )
          )}

          {/* DEDICATED MAGAZINE & TABLOID PAGE */}
          {route.page === 'magazine' && (
            (!isModuleEnabled || isModuleEnabled('majalah')) ? (
              <MagazinePage onNavigate={navigate} />
            ) : (
              <ModuleDisabledNotice moduleName="Majalah & Tabloid" onBack={() => navigate('home')} />
            )
          )}

          {/* DEDICATED BUKU ACARA WAISAK PAGE */}
          {(route.page === 'buku-acara-waisak' || route.page === 'waisak-book') && (
            (!isModuleEnabled || isModuleEnabled('bukuWaisak')) ? (
              <WaisakBookPage onNavigate={navigate} />
            ) : (
              <ModuleDisabledNotice moduleName="Buku Acara Waisak" onBack={() => navigate('home')} />
            )
          )}

          {/* DEDICATED VIDEO PAGE */}
          {route.page === 'video' && (
            (!isModuleEnabled || isModuleEnabled('video')) ? (
              <VideoPage onNavigate={navigate} />
            ) : (
              <ModuleDisabledNotice moduleName="Video Dokumentasi" onBack={() => navigate('home')} />
            )
          )}

          {/* DEDICATED SEARCH PAGE */}
          {route.page === 'search' && (
            <SearchPage
              initialQuery={route.params?.query || ''}
              onSelectArticle={(art) => navigate('article', { id: art.id })}
              onNavigate={navigate}
            />
          )}

          {/* DEDICATED TIPITAKA BILINGUAL READER PAGE */}
          {(route.page === 'tipitaka' || route.page === 'tripitaka') && (
            (!isModuleEnabled || isModuleEnabled('tipitaka') || isAuthenticated) ? (
              <TipitakaPage
                onNavigate={navigate}
                params={route.params}
              />
            ) : (
              <ModuleDisabledNotice moduleName="Kitab Suci Tipiṭaka (Pāḷi - Indonesia)" onBack={() => navigate('home')} />
            )
          )}
        </Suspense>
      </main>

      {/* 4. Modern Site Footer */}
      <Footer
        onNavigate={navigate}
        onOpenOrgModal={(sec) => navigate('organization', { section: sec })}
        onOpenDpdModal={() => navigate('dpd')}
        onOpenNewsArchive={(cat) => navigate('news', { category: cat })}
        onOpenMagazineModal={() => navigate('magazine')}
        onOpenVideoModal={() => navigate('video')}
        onOpenBaksosModal={() => navigate('baksos')}
        onOpenAspirationModal={() => setIsAspirationModalOpen(true)}
        onOpenLiturgyModal={() => setIsLiturgyModalOpen(true)}
        onOpenViharaModal={() => setIsViharaModalOpen(true)}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onOpenAdminDashboard={() => navigate('admin')}
      />

      {/* PWA Floating Install Prompt & Offline Status Banner */}
      <OfflineBanner />
      <Suspense fallback={null}>
        <PwaInstallPrompt />
      </Suspense>

      {/* Lazy Modals: Aspirasi Umat, Kalender Liturgis, Direktori Vihara & Admin Login */}
      <Suspense fallback={null}>
        {isAspirationModalOpen && (
          <AspirationModal
            isOpen={isAspirationModalOpen}
            onClose={() => setIsAspirationModalOpen(false)}
          />
        )}

        {isLiturgyModalOpen && (
          <BuddhistLiturgyModal
            isOpen={isLiturgyModalOpen}
            onClose={() => setIsLiturgyModalOpen(false)}
          />
        )}

        {isViharaModalOpen && (
          <ViharaDirectoryModal
            isOpen={isViharaModalOpen}
            onClose={() => setIsViharaModalOpen(false)}
          />
        )}

        {isAdminLoginOpen && (
          <AdminLoginModal
            isOpen={isAdminLoginOpen}
            onClose={() => {
              setIsAdminLoginOpen(false);
              if (route.page === 'admin') navigate('home');
            }}
            onLoginSuccess={() => {
              setIsAdminLoginOpen(false);
              navigate('admin');
            }}
          />
        )}
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <AdminProvider>
      <MainApp />
    </AdminProvider>
  );
}
