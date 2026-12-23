import React, { useState, useEffect, useCallback, useMemo, Suspense } from 'react';
import { Sparkles, Lock, FileText, Search, Home } from 'lucide-react';
import { AdminProvider, useAdmin } from './context/AdminContext';

// Common & Utility Components (Eagerly loaded for fast initial layout)
import LoadingBar from './components/common/LoadingBar';
import InitialSplashLoader from './components/common/InitialSplashLoader';
import ErrorBoundary from './components/common/ErrorBoundary';
import lazyWithRetry from './utils/lazyWithRetry';

// Layout & Core Components (Eagerly loaded for instant homepage view)
import TopTicker from './components/TopTicker';
import Navbar from './components/Navbar';
import HeroGrid from './components/HeroGrid';
import AdminBar from './components/admin/AdminBar';
import ScrollReveal from './components/common/ScrollReveal';
import OfflineBanner from './components/common/OfflineBanner';
import FloatingSpeedDial from './components/common/FloatingSpeedDial';
import LazySection from './components/common/LazySection';
import { isAdminSubdomain } from './utils/domain';
import { updatePageSEO } from './utils/seo';

// Lazy-loaded Below-the-Fold Homepage & Global Components (Scroll-Triggered Viewport Mounting)
const DhammapadaQuoteWidget = lazyWithRetry(() => import('./components/DhammapadaQuoteWidget'));
const LowerSection = lazyWithRetry(() => import('./components/LowerSection'));
const StatsBar = lazyWithRetry(() => import('./components/StatsBar'));
const MajelisLogos = lazyWithRetry(() => import('./components/MajelisLogos'));
const Footer = lazyWithRetry(() => import('./components/Footer'));

// Lazy-loaded Admin Dashboards & Modals (Code Splitting)
const AdminLoginModal = lazyWithRetry(() => import('./components/admin/AdminLoginModal'));
const AdminDashboard = lazyWithRetry(() => import('./components/admin/AdminDashboard'));
const DpdUserDashboard = lazyWithRetry(() => import('./components/admin/DpdUserDashboard'));
const LiveFrontpageCustomizer = lazyWithRetry(() => import('./components/admin/LiveFrontpageCustomizer'));
const AspirationModal = lazyWithRetry(() => import('./components/AspirationModal'));
const BuddhistLiturgyModal = lazyWithRetry(() => import('./components/common/BuddhistLiturgyModal'));
const PwaInstallPrompt = lazyWithRetry(() => import('./components/common/PwaInstallPrompt'));

// Lazy-loaded Dedicated Sub-Pages (Code Splitting)
const ArticlePage = lazyWithRetry(() => import('./pages/ArticlePage'));
const NewsArchivePage = lazyWithRetry(() => import('./pages/NewsArchivePage'));
const OrganizationPage = lazyWithRetry(() => import('./pages/OrganizationPage'));
const DpdPage = lazyWithRetry(() => import('./pages/DpdPage'));
const MajelisPage = lazyWithRetry(() => import('./pages/MajelisPage'));
const WaisakPage = lazyWithRetry(() => import('./pages/WaisakPage'));
const AgendaPage = lazyWithRetry(() => import('./pages/AgendaPage'));
const BaksosPage = lazyWithRetry(() => import('./pages/BaksosPage'));
const MagazinePage = lazyWithRetry(() => import('./pages/MagazinePage'));
const WaisakBookPage = lazyWithRetry(() => import('./pages/WaisakBookPage'));
const VideoPage = lazyWithRetry(() => import('./pages/VideoPage'));
const SearchPage = lazyWithRetry(() => import('./pages/SearchPage'));
const TipitakaPage = lazyWithRetry(() => import('./pages/TipitakaPage'));
const ViharaPage = lazyWithRetry(() => import('./pages/ViharaPage'));
const LiturgyPage = lazyWithRetry(() => import('./pages/LiturgyPage'));
const AspirationPage = lazyWithRetry(() => import('./pages/AspirationPage'));
const MaintenancePage = lazyWithRetry(() => import('./pages/MaintenancePage'));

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

// Route parsing helper (supports clean History paths and legacy #/... hash URLs)
function parseRoutePath(rawPath) {
  const clean = (rawPath || '').replace(/^#?\/?/, '').trim();
  if (!clean) {
    return { page: 'home', params: {} };
  }

  const [pathPart, queryPart] = clean.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const searchParams = new URLSearchParams(queryPart || '');

  // /admin or /login
  if (segments[0] === 'admin' || segments[0] === 'login' || segments[0] === 'masuk') {
    return { page: 'admin', params: {} };
  }

  // /berita/:id, /warta/:id, /artikel/:id, or /share/berita/:id
  if (segments[0] === 'berita' || segments[0] === 'warta' || segments[0] === 'artikel') {
    return { page: 'article', params: { id: segments[1] ? decodeURIComponent(segments[1]) : null } };
  }
  if (segments[0] === 'share' && segments[1] === 'berita') {
    return { page: 'article', params: { id: segments[2] ? decodeURIComponent(segments[2]) : null } };
  }

  // /media or /arsip-berita
  if (segments[0] === 'media' || segments[0] === 'arsip' || segments[0] === 'berita-semua') {
    return {
      page: 'news',
      params: { category: searchParams.get('kategori') || searchParams.get('category') || 'Semua' }
    };
  }

  // /tentang/:section or /organisasi/:section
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

  // /majelis or /majelis/:id
  if (segments[0] === 'majelis') {
    return { page: 'majelis', params: { id: segments[1] ? decodeURIComponent(segments[1]) : null } };
  }

  // /dpd
  if (segments[0] === 'dpd') {
    return { page: 'dpd', params: {} };
  }

  // /waisak
  if (segments[0] === 'waisak') {
    return {
      page: 'waisak',
      params: { tab: searchParams.get('tab') || segments[1] || 'prosesi' }
    };
  }

  // /agenda
  if (segments[0] === 'agenda') {
    return { page: 'agenda', params: {} };
  }

  // /bakti-sosial or /baksos
  if (segments[0] === 'bakti-sosial' || segments[0] === 'baksos') {
    return { page: 'baksos', params: {} };
  }

  // /majalah or /tabloid
  if (segments[0] === 'majalah' || segments[0] === 'tabloid') {
    return { page: 'magazine', params: {} };
  }

  // /buku-acara-waisak or /buku-waisak
  if (segments[0] === 'buku-acara-waisak' || segments[0] === 'buku-waisak') {
    return { page: 'waisak', params: { tab: 'buku' } };
  }

  // /video
  if (segments[0] === 'video') {
    return { page: 'video', params: {} };
  }

  // /tipitaka or /tripitaka or /kitab-suci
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

  // /vihara or /direktori-vihara or /rumah-ibadah
  if (segments[0] === 'vihara' || segments[0] === 'direktori-vihara' || segments[0] === 'rumah-ibadah') {
    return {
      page: 'vihara',
      params: {
        majelis: searchParams.get('majelis') || segments[1] || 'Semua',
        area: searchParams.get('area') || 'Semua',
        q: searchParams.get('q') || ''
      }
    };
  }

  // /liturgi or /kalender-liturgis or /hari-raya
  if (segments[0] === 'liturgi' || segments[0] === 'kalender-liturgis' || segments[0] === 'hari-raya') {
    return { page: 'liturgi', params: {} };
  }

  // /aspirasi or /layanan-aspirasi or /kontak-aspirasi
  if (segments[0] === 'aspirasi' || segments[0] === 'layanan-aspirasi' || segments[0] === 'kontak-aspirasi') {
    return { page: 'aspirasi', params: {} };
  }

  // /cari or /search
  if (segments[0] === 'cari' || segments[0] === 'search') {
    return { page: 'search', params: { query: searchParams.get('q') || '' } };
  }

  return { page: 'home', params: {} };
}

function parseCurrentLocation({ upgradeLegacyHash = false } = {}) {
  if (typeof window === 'undefined') return { page: 'home', params: {} };
  const { pathname, search, hash } = window.location;
  if (hash && hash.startsWith('#/')) {
    const legacyClean = hash.slice(1); // '/media', '/berita/123', etc.
    if (upgradeLegacyHash && window.history?.replaceState) {
      window.history.replaceState(null, '', legacyClean || '/');
    }
    return parseRoutePath(legacyClean);
  }
  return parseRoutePath(`${pathname}${search}`);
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
  const [apiSyncError, setApiSyncError] = useState('');

  useEffect(() => {
    let timerId = null;
    const handleApiSyncError = (e) => {
      const msg = e?.detail?.message || 'Gagal menyinkronkan data dengan server.';
      setApiSyncError(msg);
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(() => setApiSyncError(''), 6000);
    };
    window.addEventListener('walubi-api-sync-error', handleApiSyncError);
    return () => {
      window.removeEventListener('walubi-api-sync-error', handleApiSyncError);
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  // Filter public articles so pending/unvalidated articles are ALWAYS hidden from public views (hero, latest, archive)
  const publicArticles = useMemo(() => {
    return (articles || []).filter(a => a.status === 'published' || !a.status);
  }, [articles]);

  // Route State synchronized with clean browser URL (auto-upgrades legacy #/... hash URLs)
  const [route, setRoute] = useState(() => {
    if (isAdminSubdomain() && (!window.location.pathname || window.location.pathname === '/') && (!window.location.hash || window.location.hash === '#/')) {
      return { page: 'admin', params: {} };
    }
    return parseCurrentLocation({ upgradeLegacyHash: true });
  });
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(() => {
    const initial = parseCurrentLocation();
    return initial.page === 'admin' || (isAdminSubdomain() && !isAuthenticated);
  });
  const [isAspirationModalOpen, setIsAspirationModalOpen] = useState(false);
  const [isLiturgyModalOpen, setIsLiturgyModalOpen] = useState(false);
  const [adminBypassMaintenance, setAdminBypassMaintenance] = useState(false);

  // Central Navigation Handler (Clean History API paths)
  const navigate = useCallback((page, params = {}) => {
    let targetPath = '/';
    switch (page) {
      case 'home':
        targetPath = '/';
        break;
      case 'article':
        targetPath = `/berita/${encodeURIComponent(params.id || (typeof params === 'object' ? '' : params))}`;
        break;
      case 'news':
        targetPath =
          params.category && params.category !== 'Semua'
            ? `/media?kategori=${encodeURIComponent(params.category)}`
            : '/media';
        break;
      case 'organization':
        targetPath = params.section ? `/tentang/${params.section}` : '/tentang/profil';
        break;
      case 'majelis':
        targetPath = params.id ? `/majelis/${encodeURIComponent(params.id)}` : '/majelis';
        break;
      case 'dpd':
        targetPath = '/dpd';
        break;
      case 'waisak':
        targetPath = '/waisak';
        break;
      case 'agenda':
        targetPath = '/agenda';
        break;
      case 'baksos':
        targetPath = '/bakti-sosial';
        break;
      case 'magazine':
        targetPath = '/majalah';
        break;
      case 'buku-acara-waisak':
      case 'waisak-book':
        targetPath = '/buku-acara-waisak';
        break;
      case 'video':
        targetPath = '/video';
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
          targetPath = qs ? `/tipitaka?${qs}` : '/tipitaka';
        }
        break;
      case 'vihara':
      case 'direktori-vihara':
      case 'rumah-ibadah':
        {
          const sp = new URLSearchParams();
          if (params.majelis && params.majelis !== 'Semua') sp.set('majelis', params.majelis);
          if (params.area && params.area !== 'Semua') sp.set('area', params.area);
          if (params.q) sp.set('q', params.q);
          const qs = sp.toString();
          targetPath = qs ? `/vihara?${qs}` : '/vihara';
        }
        break;
      case 'liturgi':
      case 'kalender-liturgis':
      case 'hari-raya':
        targetPath = '/liturgi';
        break;
      case 'aspirasi':
      case 'layanan-aspirasi':
      case 'kontak-aspirasi':
        targetPath = '/aspirasi';
        break;
      case 'search':
        targetPath = params.query ? `/cari?q=${encodeURIComponent(params.query)}` : '/cari';
        break;
      case 'admin':
        targetPath = '/admin';
        break;
      default:
        targetPath = '/';
    }

    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (currentFull !== targetPath || window.location.hash) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(parseRoutePath(targetPath));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Listen to browser history navigation and legacy hash changes
  useEffect(() => {
    const handleRouteChange = () => {
      const parsed = parseCurrentLocation({ upgradeLegacyHash: true });
      setRoute(parsed);
      if (parsed.page === 'admin' && !isAuthenticated) {
        setIsAdminLoginOpen(true);
      }
    };

    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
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

  // Update dynamic document title, meta description, OG tags & canonical per active route
  useEffect(() => {
    const origin = window.location.origin;
    switch (route.page) {
      case 'article': {
        const art = articles.find((a) => String(a.id) === String(route.params?.id));
        if (art) {
          updatePageSEO({
            title: art.title,
            description: art.excerpt || art.quote,
            image: art.image,
            url: `${origin}/berita/${encodeURIComponent(art.id)}`,
            type: 'article'
          });
        } else {
          updatePageSEO({
            title: 'Warta & Berita - WALUBI',
            url: `${origin}${window.location.pathname}`,
            type: 'article'
          });
        }
        break;
      }
      case 'news':
        updatePageSEO({
          title: 'Warta & Berita WALUBI - Arsip Lengkap',
          description: 'Arsip lengkap warta nasional, kegiatan keagamaan, bakti sosial, dan siaran pers resmi DPP WALUBI.',
          url: `${origin}/media`,
          type: 'website'
        });
        break;
      case 'organization':
        updatePageSEO({
          title: 'Tentang WALUBI - Organisasi & AD/ART',
          description: 'Profil organisasi, struktur kepengurusan DPP WALUBI, Dewan Pengawas, AD/ART, dan sekretariat resmi.',
          url: `${origin}${window.location.pathname || '/tentang/profil'}`,
          type: 'website'
        });
        break;
      case 'majelis':
        updatePageSEO({
          title: '14 Majelis Anggota - WALUBI',
          description: 'Daftar resmi 14 Majelis dan Lembaga Keagamaan Buddha yang tergabung dalam wadah kebersamaan WALUBI.',
          url: `${origin}${route.params?.id ? `/majelis/${encodeURIComponent(route.params.id)}` : '/majelis'}`,
          type: 'website'
        });
        break;
      case 'dpd':
        updatePageSEO({
          title: 'Direktori DPD WALUBI se-Indonesia',
          description: 'Direktori lengkap Dewan Pengurus Daerah (DPD) WALUBI di seluruh provinsi Indonesia.',
          url: `${origin}/dpd`,
          type: 'website'
        });
        break;
      case 'waisak':
        updatePageSEO({
          title: 'Waisak Nasional 2568 BE / 2026 Borobudur - WALUBI',
          description: 'Informasi resmi perayaan Tri Suci Waisak Nasional di Candi Agung Borobudur oleh DPP WALUBI.',
          url: `${origin}/waisak`,
          type: 'website'
        });
        break;
      case 'agenda':
        updatePageSEO({
          title: 'Kalender Agenda & Kegiatan - WALUBI',
          description: 'Jadwal resmi agenda keagamaan, musyawarah nasional, rapat kerja, dan kegiatan sosial DPP WALUBI.',
          url: `${origin}/agenda`,
          type: 'website'
        });
        break;
      case 'baksos':
        updatePageSEO({
          title: 'Bakti Sosial Kemanusiaan - WALUBI',
          description: 'Program bakti sosial pengobatan gratis dan aksi kemanusiaan DPP WALUBI untuk masyarakat Indonesia.',
          url: `${origin}/bakti-sosial`,
          type: 'website'
        });
        break;
      case 'magazine':
        updatePageSEO({
          title: 'Majalah & Tabloid Digital - WALUBI',
          description: 'Arsip majalah dan tabloid digital resmi DPP WALUBI yang dapat dibaca interaktif.',
          url: `${origin}/majalah`,
          type: 'website'
        });
        break;
      case 'buku-acara-waisak':
      case 'waisak-book':
        updatePageSEO({
          title: 'Buku Acara Waisak Nasional - WALUBI',
          description: 'Arsip digital dan flipbook interaktif Buku Acara Perayaan Tri Suci Waisak Nasional Borobudur.',
          url: `${origin}/buku-acara-waisak`,
          type: 'website'
        });
        break;
      case 'video':
        updatePageSEO({
          title: 'Video Dokumentasi - WALUBI',
          description: 'Galeri video dokumentasi kegiatan resmi, Waisak Nasional, dan bakti sosial DPP WALUBI.',
          url: `${origin}/video`,
          type: 'website'
        });
        break;
      case 'tipitaka':
      case 'tripitaka':
        updatePageSEO({
          title: 'Kitab Suci Tipiṭaka (Pāḷi - Indonesia) - WALUBI',
          description: 'Pembaca kitab suci Tipiṭaka interlinear bahasa Pāḷi dan terjemahan Indonesia oleh DPP WALUBI.',
          url: `${origin}/tipitaka`,
          type: 'website'
        });
        break;
      case 'vihara':
        updatePageSEO({
          title: 'Direktori Vihara & Rumah Ibadah Buddha - WALUBI',
          description: 'Direktori vihara dan cetiya binaan majelis anggota WALUBI di seluruh Indonesia.',
          url: `${origin}/vihara`,
          type: 'website'
        });
        break;
      case 'liturgi':
        updatePageSEO({
          title: 'Kalender Liturgis & Hari Raya Buddha - WALUBI',
          description: 'Kalender hari raya suci umat Buddha dan jadwal liturgis resmi sepanjang tahun.',
          url: `${origin}/liturgi`,
          type: 'website'
        });
        break;
      case 'aspirasi':
        updatePageSEO({
          title: 'Layanan Aspirasi & Kontak Umat - WALUBI',
          description: 'Kanal layanan aspirasi, saran, dan komunikasi resmi masyarakat dengan DPP WALUBI.',
          url: `${origin}/aspirasi`,
          type: 'website'
        });
        break;
      case 'search':
        updatePageSEO({
          title: 'Pencarian Berita & Data - WALUBI',
          description: 'Cari berita, direktori DPD, 14 Majelis, vihara, dan arsip kegiatan resmi DPP WALUBI.',
          url: `${origin}/cari`,
          type: 'website'
        });
        break;
      case 'admin':
        document.title = 'Panel Administrator (CMS) - WALUBI';
        break;
      default:
        updatePageSEO({
          title: 'WALUBI - Perwakilan Umat Buddha Indonesia',
          url: `${origin}/`,
          type: 'website'
        });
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

  // Active article for ArticlePage (Option 2: non-published / archived articles only viewable by authenticated CMS users)
  const viewableArticles = isAuthenticated ? articles : publicArticles;
  const currentArticle =
    route.page === 'article'
      ? viewableArticles.find((a) => String(a.id) === String(route.params?.id)) || publicArticles[0] || viewableArticles[0]
      : null;

  return (
    <div className="min-h-screen bg-[#fafbfc] flex flex-col selection:bg-red-500 selection:text-white relative overflow-x-clip w-full max-w-full">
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
      {(!isModuleEnabled || isModuleEnabled('topTicker')) && (
        <TopTicker
          latestArticles={publicArticles}
          onSelectArticle={(art) => navigate('article', { id: art.id })}
          onOpenLiturgyModal={() => navigate('liturgi')}
        />
      )}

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
        onOpenAspirationModal={() => navigate('aspirasi')}
        onOpenLiturgyModal={() => navigate('liturgi')}
        onOpenViharaModal={() => navigate('vihara')}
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



            {/* Blok Kutipan Suci Dhammapada (Tepat di Atas Video Dokumentasi) */}
            {(!isModuleEnabled || isModuleEnabled('dhammapadaQuote')) && (
              <LazySection minHeight="160px" rootMargin="300px 0px">
                <Suspense fallback={<div className="min-h-[160px] w-full" />}>
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-1">
                    <ScrollReveal direction="up" delay={40}>
                      <DhammapadaQuoteWidget onNavigate={navigate} />
                    </ScrollReveal>
                  </div>
                </Suspense>
              </LazySection>
            )}

            <LazySection minHeight="450px" rootMargin="350px 0px">
              <Suspense fallback={<div className="min-h-[450px] w-full" />}>
                <ScrollReveal direction="up" delay={60}>
                  <LowerSection
                    articles={publicArticles}
                    video={featuredVideo}
                    onSelectArticle={(art) => navigate('article', { id: art.id })}
                    onOpenVideoModal={() => navigate('video')}
                    onOpenNewsArchive={(cat) => navigate('news', { category: cat })}
                  />
                </ScrollReveal>
              </Suspense>
            </LazySection>

            <LazySection minHeight="220px" className="cv-auto-sm" rootMargin="300px 0px">
              <Suspense fallback={<div className="min-h-[220px] w-full" />}>
                <ScrollReveal direction="up" delay={60}>
                  <StatsBar
                    stats={stats}
                    onOpenDpdModal={() => navigate('dpd')}
                  />
                </ScrollReveal>
              </Suspense>
            </LazySection>

            {isModuleEnabled && isModuleEnabled('majelis') && (
              <LazySection minHeight="180px" className="cv-auto-sm" rootMargin="250px 0px">
                <Suspense fallback={<div className="min-h-[180px] w-full" />}>
                  <ScrollReveal direction="up" delay={60}>
                    <MajelisLogos
                      onSelectMajelis={(maj) => navigate('majelis', { id: maj?.id })}
                    />
                  </ScrollReveal>
                </Suspense>
              </LazySection>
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
              <WaisakPage onNavigate={navigate} params={route.params} />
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
            (!isModuleEnabled || isModuleEnabled('search') || isAuthenticated) ? (
              <SearchPage
                initialQuery={route.params?.query || ''}
                onSelectArticle={(art) => navigate('article', { id: art.id })}
                onNavigate={navigate}
              />
            ) : (
              <ModuleDisabledNotice moduleName="Pencarian Cerdas Global" onBack={() => navigate('home')} />
            )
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

          {/* DEDICATED DIREKTORI RUMAH IBADAH & VIHARA MAJELIS PAGE */}
          {(route.page === 'vihara' || route.page === 'direktori-vihara' || route.page === 'rumah-ibadah') && (
            (!isModuleEnabled || isModuleEnabled('vihara') || isAuthenticated) ? (
              <ViharaPage
                onNavigate={navigate}
                params={route.params}
              />
            ) : (
              <ModuleDisabledNotice moduleName="Direktori Rumah Ibadah & Vihara Majelis" onBack={() => navigate('home')} />
            )
          )}

          {/* DEDICATED KALENDER LITURGIS & HARI RAYA BUDDHIS PAGE */}
          {(route.page === 'liturgi' || route.page === 'kalender-liturgis' || route.page === 'hari-raya') && (
            (!isModuleEnabled || isModuleEnabled('agenda') || isAuthenticated) ? (
              <LiturgyPage onNavigate={navigate} />
            ) : (
              <ModuleDisabledNotice moduleName="Kalender Liturgis & Hari Raya Buddhis" onBack={() => navigate('home')} />
            )
          )}

          {/* DEDICATED LAYANAN ASPIRASI & PERTANYAAN UMAT PAGE */}
          {(route.page === 'aspirasi' || route.page === 'layanan-aspirasi' || route.page === 'kontak-aspirasi') && (
            (!isModuleEnabled || isModuleEnabled('kontak') || isAuthenticated) ? (
              <AspirationPage onNavigate={navigate} />
            ) : (
              <ModuleDisabledNotice moduleName="Layanan Aspirasi & Pertanyaan Umat" onBack={() => navigate('home')} />
            )
          )}
        </Suspense>
      </main>

      {/* 4. Modern Site Footer (Scroll-Triggered Viewport Mounting) */}
      <LazySection minHeight="380px" className="cv-auto-footer" rootMargin="450px 0px">
        <Suspense fallback={<div className="min-h-[380px] w-full bg-[#070b14]" />}>
          <Footer
            onNavigate={navigate}
            onOpenOrgModal={(sec) => navigate('organization', { section: sec })}
            onOpenDpdModal={() => navigate('dpd')}
            onOpenNewsArchive={(cat) => navigate('news', { category: cat })}
            onOpenMagazineModal={() => navigate('magazine')}
            onOpenVideoModal={() => navigate('video')}
            onOpenBaksosModal={() => navigate('baksos')}
            onOpenAspirationModal={() => navigate('aspirasi')}
            onOpenLiturgyModal={() => navigate('liturgi')}
            onOpenViharaModal={() => navigate('vihara')}
            onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
            onOpenAdminDashboard={() => navigate('admin')}
          />
        </Suspense>
      </LazySection>

      {/* Global API Sync Error Banner */}
      {apiSyncError && (
        <div
          role="alert"
          className="fixed top-20 right-4 z-[9998] max-w-sm bg-rose-950 text-white px-4 py-3 rounded-2xl shadow-2xl border border-rose-500/40 flex items-start gap-3 text-xs animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <span className="w-2 h-2 rounded-full bg-rose-400 mt-1.5 shrink-0" />
          <div className="flex-1 font-medium leading-relaxed">{apiSyncError}</div>
          <button
            type="button"
            onClick={() => setApiSyncError('')}
            className="text-rose-200 hover:text-white font-bold cursor-pointer"
            aria-label="Tutup peringatan sinkronisasi"
          >
            ✕
          </button>
        </div>
      )}

      {/* PWA Floating Install Prompt & Offline Status Banner */}
      <OfflineBanner />
      {(!isModuleEnabled || isModuleEnabled('pwaInstall')) && (
        <Suspense fallback={null}>
          <PwaInstallPrompt />
        </Suspense>
      )}

      {/* Floating Speed Dial: Hotline WhatsApp, Aspirasi Umat, & Scroll to Top */}
      <FloatingSpeedDial
        onOpenAspirationModal={() => setIsAspirationModalOpen(true)}
        onNavigate={navigate}
      />

      {/* Lazy Modals: Aspirasi Umat, Kalender Liturgis & Admin Login */}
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
