import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Newspaper,
  Calendar,
  Video,
  BarChart3,
  MapPin,
  Settings,
  LogOut,
  Globe,
  Database,
  Key,
  ShieldCheck,
  HeartHandshake,
  MessageCircle,
  BookOpen,
  BookMarked,
  Building2,
  ToggleLeft,
  Edit3,
  FileSpreadsheet,
  Check,
  Users,
  Sparkles,
  CalendarPlus,
  Scroll
} from 'lucide-react';
import {
  useAdmin,
  calculateReadTime,
  extractSmartQuote,
  generateSmartExcerpt,
  normalizeSiteModules
} from '../../context/AdminContext';

// Tabs
import OverviewTab from './tabs/OverviewTab';
import ArticlesTab from './tabs/ArticlesTab';
import AgendasTab from './tabs/AgendasTab';
import MagazinesTab from './tabs/MagazinesTab';
import WaisakBooksTab from './tabs/WaisakBooksTab';
import OrganizationTab from './tabs/OrganizationTab';
import MajelisTab from './tabs/MajelisTab';
import WaisakTab from './tabs/WaisakTab';
import BaksosTab from './tabs/BaksosTab';
import VideoTab from './tabs/VideoTab';
import StatsTab from './tabs/StatsTab';
import DpdTab from './tabs/DpdTab';
import SettingsTab from './tabs/SettingsTab';
import ModulesControlTab from './tabs/ModulesControlTab';
import AspirationsTab from './tabs/AspirationsTab';
import WartaDuniaTab from './tabs/WartaDuniaTab';
import LiturgyTab from './tabs/LiturgyTab';
import ViharasTab from './tabs/ViharasTab';
import TipitakaTab from './tabs/TipitakaTab';

// Views & Managers
import WebsiteReportView from './WebsiteReportView';
import BackupRestoreView from './BackupRestoreView';
import DpdAccountManager from './DpdAccountManager';
import MajelisAccountManager from './MajelisAccountManager';

// Modals
import ArticleEditorModal from './ArticleEditorModal';
import AgendaEditorModal from './AgendaEditorModal';
import DpdEditorModal from './DpdEditorModal';
import DpdImportModal from './DpdImportModal';
import DpdSettingsModal from './DpdSettingsModal';
import MagazineEditorModal from './MagazineEditorModal';
import WaisakBookEditorModal from './WaisakBookEditorModal';
import OrganizationEditorModal from './OrganizationEditorModal';
import WaisakEditorModal from './WaisakEditorModal';
import BaksosEditorModal from './BaksosEditorModal';
import VideoEditorModal from './VideoEditorModal';
import MajelisEditorModal from './MajelisEditorModal';
import MenuTitlesEditorModal from './MenuTitlesEditorModal';
import SiteModulesModal from './SiteModulesModal';

export default function AdminDashboard({ onExitToWebsite, onNavigate }) {
  const {
    currentUser,
    logout,
    articles,
    featuredArticleId,
    setHeroSpotlight,
    addArticle,
    updateArticle,
    deleteArticle,
    deleteArticlesBulk,
    validateArticle,
    agendas,
    addAgenda,
    updateAgenda,
    deleteAgenda,
    featuredVideo,
    updateVideo,
    stats,
    updateStats,
    dpdList,
    addDpd,
    updateDpd,
    deleteDpd,
    majelisList,
    addMajelis,
    updateMajelis,
    deleteMajelis,
    majelisAccounts,
    magazinesList,
    duplicateMagazine,
    deleteMagazine,
    waisakBooksList,
    duplicateWaisakBook,
    deleteWaisakBook,
    organizationContent,
    siteModules,
    toggleSiteModule,
    enableAllModules,
    disableAllModules,
    resetSiteModules,
    waisakContent,
    baksosContent,
    deleteBaksosActivity,
    videosList,
    deleteVideoItem,
    setFeaturedVideoId,
    siteInfo,
    updateSiteInfo,
    resetToDefaults,
    dpdAccounts,
    aspirations,
    updateAspirationStatus,
    deleteAspiration,
    buddhistEvents = [],
    viharas = []
  } = useAdmin();

  // Role permissions
  const isSuperAdmin = currentUser?.role === 'Super Administrator';
  const isAdmin = currentUser?.role === 'Administrator' || isSuperAdmin;
  const isPengurusMajelis = currentUser?.role === 'Pengurus Majelis';
  const isPengurusDpd = currentUser?.role === 'Pengurus DPD';

  const [activeTab, setActiveTab] = useState(() => {
    try {
      const savedTab = localStorage.getItem('walubi_admin_active_tab');
      if (savedTab) {
        if (currentUser?.role === 'Pengurus Majelis') {
          const allowedMajelisTabs = ['overview', 'articles', 'majelis', 'viharas'];
          if (allowedMajelisTabs.includes(savedTab)) return savedTab;
        } else if (currentUser?.role === 'Pengurus DPD') {
          const allowedDpdTabs = ['overview', 'articles', 'dpd'];
          if (allowedDpdTabs.includes(savedTab)) return savedTab;
        } else {
          return savedTab;
        }
      }
    } catch {}
    if (currentUser?.role === 'Pengurus Majelis') return 'overview';
    if (currentUser?.role === 'Pengurus DPD') return 'overview';
    return 'articles';
  });

  // Persist activeTab di localStorage agar tidak ter-reset saat refresh atau remount
  useEffect(() => {
    if (activeTab) {
      try {
        localStorage.setItem('walubi_admin_active_tab', activeTab);
      } catch {}
    }
  }, [activeTab]);

  // Strict RBAC Tab Enforcement
  useEffect(() => {
    if (isPengurusMajelis) {
      const allowedMajelisTabs = ['overview', 'articles', 'majelis', 'viharas'];
      if (!allowedMajelisTabs.includes(activeTab)) {
        setActiveTab('overview');
      }
    } else if (isPengurusDpd) {
      const allowedDpdTabs = ['overview', 'articles', 'dpd'];
      if (!allowedDpdTabs.includes(activeTab)) {
        setActiveTab('overview');
      }
    }
  }, [currentUser?.role, isPengurusMajelis, isPengurusDpd, activeTab]);

  // Modal States
  const [isMagModalOpen, setIsMagModalOpen] = useState(false);
  const [editingMag, setEditingMag] = useState(null);
  const [magazineSearch, setMagazineSearch] = useState('');
  const [isWaisakBookModalOpen, setIsWaisakBookModalOpen] = useState(false);
  const [editingWaisakBook, setEditingWaisakBook] = useState(null);
  const [waisakBookSearch, setWaisakBookSearch] = useState('');
  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
  const [editingOrgSection, setEditingOrgSection] = useState('profil');
  const [isWaisakModalOpen, setIsWaisakModalOpen] = useState(false);
  const [isBaksosModalOpen, setIsBaksosModalOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [editingVideoItem, setEditingVideoItem] = useState(null);
  const [isMajelisModalOpen, setIsMajelisModalOpen] = useState(false);
  const [editingMajelisItem, setEditingMajelisItem] = useState(null);
  const [adminVideoSearch, setAdminVideoSearch] = useState('');
  const [adminVideoCategory, setAdminVideoCategory] = useState('Semua');
  const [adminVideoVisibleCount, setAdminVideoVisibleCount] = useState(18);

  // Aspirations Search & Filter State
  const [aspirationSearch, setAspirationSearch] = useState('');
  const [aspirationStatusFilter, setAspirationStatusFilter] = useState('Semua');
  const [aspirationTargetFilter, setAspirationTargetFilter] = useState('Semua');
  const unreadAspirationsCount = (aspirations || []).filter(a => a.status === 'unread').length;

  // Article State
  const [articleSearch, setArticleSearch] = useState('');
  const [articleCategoryFilter, setArticleCategoryFilter] = useState('Semua');
  const [editingArticle, setEditingArticle] = useState(null);
  const [isArticleModalOpen, setIsArticleModalOpen] = useState(false);
  const [articleCategory, setArticleCategory] = useState('Warta Walubi');
  const [articleDpd, setArticleDpd] = useState('');
  const [articleMajelis, setArticleMajelis] = useState('');
  const [articleImages, setArticleImages] = useState([]);
  const [articleHashtags, setArticleHashtags] = useState([]);
  const [articleTagInput, setArticleTagInput] = useState('');
  const [articleContent, setArticleContent] = useState('');
  const [articleExcerpt, setArticleExcerpt] = useState('');

  const openArticleModal = (art = null) => {
    if (art && art.id) {
      if (isPengurusMajelis) {
        const isOwn = art.majelis === currentUser?.majelisName ||
                      art.majelis === currentUser?.majelisCode ||
                      (art.author && (art.author.includes(currentUser?.majelisName) || art.author.includes(currentUser?.majelisCode)));
        if (!isOwn) {
          alert(`Akses Ditolak: Anda hanya memiliki hak edit atas warta ${currentUser?.majelisName || 'majelis sendiri'}.`);
          return;
        }
      } else if (isPengurusDpd) {
        const isOwn = art.dpd === currentUser?.dpdProvince;
        if (!isOwn) {
          alert(`Akses Ditolak: Anda hanya memiliki hak edit atas warta DPD WALUBI ${currentUser?.dpdProvince}.`);
          return;
        }
      }
    }

    setEditingArticle(art || {});
    if (isPengurusMajelis) {
      setArticleCategory('Warta Majelis');
      setArticleMajelis(currentUser?.majelisName || currentUser?.majelisCode || '');
      setArticleDpd('');
    } else if (isPengurusDpd) {
      setArticleCategory('Warta DPD Walubi');
      setArticleDpd(currentUser?.dpdProvince || '');
      setArticleMajelis('');
    } else {
      setArticleCategory(art?.category || 'Warta Walubi');
      setArticleDpd(art?.dpd || '');
      setArticleMajelis(art?.majelis || '');
    }
    const imgs = art ? (art.images || (art.image ? [art.image] : [])) : [];
    setArticleImages(imgs);
    setArticleHashtags(art?.hashtags || ['#Walubi', '#WartaTerkini']);
    setArticleContent(art?.content || '');
    setArticleExcerpt(art?.excerpt || '');
    setArticleTagInput('');
    setIsArticleModalOpen(true);
  };

  const handleDeleteArticle = (art) => {
    if (isPengurusMajelis) {
      const isOwn = art.majelis === currentUser?.majelisName ||
                    art.majelis === currentUser?.majelisCode ||
                    (art.author && (art.author.includes(currentUser?.majelisName) || art.author.includes(currentUser?.majelisCode)));
      if (!isOwn) {
        alert('Akses Ditolak: Anda tidak diizinkan menghapus warta milik majelis lain atau DPP.');
        return;
      }
    } else if (isPengurusDpd) {
      const isOwn = art.dpd === currentUser?.dpdProvince;
      if (!isOwn) {
        alert('Akses Ditolak: Anda tidak diizinkan menghapus warta milik DPD lain atau DPP.');
        return;
      }
    }
    if (confirm(`Yakin ingin menghapus berita "${art.title}"?`)) {
      deleteArticle(art.id);
      showToast('Berita berhasil dihapus!');
    }
  };

  const handleBulkDeleteArticles = (ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return;

    let allowedIds = ids;
    if (isPengurusMajelis || isPengurusDpd) {
      allowedIds = ids.filter(id => {
        const art = articles.find(a => String(a.id) === String(id));
        if (!art) return false;
        if (isPengurusMajelis) {
          return art.majelis === currentUser?.majelisName ||
                 art.majelis === currentUser?.majelisCode ||
                 (art.author && (art.author.includes(currentUser?.majelisName) || art.author.includes(currentUser?.majelisCode)));
        }
        if (isPengurusDpd) {
          return art.dpd === currentUser?.dpdProvince;
        }
        return false;
      });

      if (allowedIds.length === 0) {
        alert('Akses Ditolak: Anda tidak memiliki izin untuk menghapus artikel yang dipilih.');
        return;
      }
    }

    deleteArticlesBulk(allowedIds);
    showToast(`Berhasil menghapus ${allowedIds.length} berita secara simultan!`);
  };

  // Agenda State
  const [editingAgenda, setEditingAgenda] = useState(null);
  const [isAgendaModalOpen, setIsAgendaModalOpen] = useState(false);

  // Video State
  const [videoForm, setVideoForm] = useState({ ...featuredVideo });

  // Stats State
  const [statsForm, setStatsForm] = useState([...stats]);

  // DPD State
  const [editingDpd, setEditingDpd] = useState(null);
  const [isDpdModalOpen, setIsDpdModalOpen] = useState(false);
  const [isDpdImportOpen, setIsDpdImportOpen] = useState(false);
  const [isDpdSettingsModalOpen, setIsDpdSettingsModalOpen] = useState(false);

  // Settings State
  const [settingsForm, setSettingsForm] = useState(() => ({
    ...siteInfo,
    socials: {
      facebook: siteInfo?.socials?.facebook || 'https://facebook.com/walubi',
      youtube: siteInfo?.socials?.youtube || 'https://youtube.com/@walubiofficial',
      instagram: siteInfo?.socials?.instagram || 'https://www.instagram.com/dppwalubi_pusat/'
    }
  }));

  useEffect(() => {
    if (siteInfo) {
      setSettingsForm(prev => ({
        ...siteInfo,
        socials: {
          facebook: siteInfo?.socials?.facebook || prev?.socials?.facebook || 'https://facebook.com/walubi',
          youtube: siteInfo?.socials?.youtube || prev?.socials?.youtube || 'https://youtube.com/@walubiofficial',
          instagram: siteInfo?.socials?.instagram || prev?.socials?.instagram || 'https://www.instagram.com/dppwalubi_pusat/'
        }
      }));
    }
  }, [siteInfo]);

  // Notification State
  const [toastMessage, setToastMessage] = useState('');
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Site Modules & Menu Titles Modal States
  const [isMenuTitlesModalOpen, setIsMenuTitlesModalOpen] = useState(false);
  const [isModulesModalOpen, setIsModulesModalOpen] = useState(false);

  const handleOpenModuleEditor = (moduleId) => {
    switch (moduleId) {
      case 'berita':
        setEditingArticle(null);
        setIsArticleModalOpen(true);
        break;
      case 'majalah':
        setEditingMag(null);
        setIsMagModalOpen(true);
        break;
      case 'dpd':
        setIsDpdSettingsModalOpen(true);
        break;
      case 'majelis':
        setEditingMajelisItem(null);
        setIsMajelisModalOpen(true);
        break;
      case 'organisasi':
        setEditingOrgSection('profil');
        setIsOrgModalOpen(true);
        break;
      case 'waisak':
        setIsWaisakModalOpen(true);
        break;
      case 'baksos':
        setIsBaksosModalOpen(true);
        break;
      case 'video':
        setEditingVideoItem(null);
        setIsVideoModalOpen(true);
        break;
      case 'agenda':
        setEditingAgenda(null);
        setIsAgendaModalOpen(true);
        break;
      case 'aspirasi':
        setActiveTab('aspirations');
        break;
      case 'tipitaka':
        setActiveTab('tipitaka');
        break;
      default:
        break;
    }
  };

  const categoriesList = [
    "Warta Walubi",
    "Warta DPD Walubi",
    "Warta Majelis",
    "Artikel Dharma",
    "KCBI",
    "Waisak",
    "Wacana"
  ];

  const [articleStatusFilter, setArticleStatusFilter] = useState('Semua');
  const pendingArticlesCount = articles.filter(a => a.status === 'pending').length;
  const publishedArticlesCount = articles.filter(a => a.status === 'published' || !a.status).length;
  const rejectedArticlesCount = articles.filter(a => a.status === 'rejected').length;

  const filteredArticles = articles.filter(art => {
    const matchCat = articleCategoryFilter === 'Semua' || art.category === articleCategoryFilter;
    const matchQuery = !articleSearch ||
      art.title.toLowerCase().includes(articleSearch.toLowerCase()) ||
      art.author.toLowerCase().includes(articleSearch.toLowerCase());
    const artStatus = art.status || 'published';
    const matchStatus = articleStatusFilter === 'Semua' || artStatus === articleStatusFilter;
    return matchCat && matchQuery && matchStatus;
  });

  const handleArticleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const primaryImg = articleImages[0] || formData.get('image') || 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop';
    const autoRead = calculateReadTime(`${articleContent || formData.get('content')} ${articleExcerpt || formData.get('excerpt')}`);

    let selectedCategory = formData.get('category');
    let selectedDpd = selectedCategory === 'Warta DPD Walubi' ? (formData.get('dpd') || articleDpd) : '';
    let selectedMajelis = selectedCategory === 'Warta Majelis' ? (formData.get('majelis') || articleMajelis) : '';
    let selectedAuthor = formData.get('author');

    if (isPengurusMajelis) {
      selectedCategory = 'Warta Majelis';
      selectedMajelis = currentUser?.majelisName || currentUser?.majelisCode;
      selectedDpd = '';
      if (!selectedAuthor || selectedAuthor === 'walubi_4dm1n') {
        selectedAuthor = `${currentUser?.leader || currentUser?.name} (${currentUser?.majelisName || currentUser?.majelisCode})`;
      }
    } else if (isPengurusDpd) {
      selectedCategory = 'Warta DPD Walubi';
      selectedDpd = currentUser?.dpdProvince;
      selectedMajelis = '';
      if (!selectedAuthor || selectedAuthor === 'walubi_4dm1n') {
        selectedAuthor = `${currentUser?.leader || 'Pengurus'} (DPD WALUBI ${currentUser?.dpdProvince})`;
      }
    }

    const data = {
      title: formData.get('title'),
      category: selectedCategory,
      dpd: selectedDpd,
      majelis: selectedMajelis,
      author: selectedAuthor || currentUser?.name || 'Administrator WALUBI',
      image: primaryImg,
      images: articleImages.length > 0 ? articleImages : [primaryImg],
      excerpt: (articleExcerpt || formData.get('excerpt') || '').trim() || generateSmartExcerpt(articleContent || formData.get('content'), formData.get('title'), selectedCategory),
      content: articleContent || formData.get('content'),
      hashtags: articleHashtags,
      quote: extractSmartQuote(articleContent, articleExcerpt),
      readTime: autoRead
    };

    if (editingArticle && editingArticle.id) {
      if (isPengurusMajelis) {
        const isOwn = editingArticle.majelis === currentUser?.majelisName ||
                      editingArticle.majelis === currentUser?.majelisCode ||
                      (editingArticle.author && (editingArticle.author.includes(currentUser?.majelisName) || editingArticle.author.includes(currentUser?.majelisCode)));
        if (!isOwn) {
          alert('Akses Ditolak: Anda hanya diizinkan memperbarui warta majelis milik Anda sendiri.');
          return;
        }
      } else if (isPengurusDpd) {
        const isOwn = editingArticle.dpd === currentUser?.dpdProvince;
        if (!isOwn) {
          alert('Akses Ditolak: Anda hanya diizinkan memperbarui warta DPD milik provinsi Anda sendiri.');
          return;
        }
      }
      updateArticle(editingArticle.id, data);
      showToast('Berita berhasil diperbarui!');
    } else {
      addArticle(data);
      showToast('Berita baru berhasil ditambahkan!');
    }
    setIsArticleModalOpen(false);
    setEditingArticle(null);
  };

  const handleAgendaSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      day: formData.get('day'),
      month: formData.get('month').toUpperCase(),
      title: formData.get('title'),
      location: formData.get('location'),
      venue: formData.get('venue'),
      time: formData.get('time'),
      description: formData.get('description')
    };

    if (editingAgenda && editingAgenda.id) {
      updateAgenda(editingAgenda.id, data);
      showToast('Agenda berhasil diperbarui!');
    } else {
      addAgenda(data);
      showToast('Agenda baru berhasil ditambahkan!');
    }
    setIsAgendaModalOpen(false);
    setEditingAgenda(null);
  };

  const handleVideoSave = (e) => {
    e.preventDefault();
    updateVideo(videoForm);
    showToast('Data video dokumentasi berhasil diperbarui!');
  };

  const handleStatsSave = (e) => {
    e.preventDefault();
    updateStats(statsForm);
    showToast('Statistik capaian berhasil diperbarui!');
  };

  const handleDpdSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const rawIg = formData.get('instagram');
    const igFormatted = rawIg ? (rawIg.startsWith('@') ? rawIg : `@${rawIg}`) : '';
    const leaderPhoto = (formData.get('leaderPhoto') || '').trim() || (editingDpd?.data?.leaderPhoto || editingDpd?.data?.photo || '');

    const data = {
      province: formData.get('province'),
      location: formData.get('location'),
      leader: formData.get('leader'),
      leaderPhoto: leaderPhoto,
      photo: leaderPhoto,
      instagram: igFormatted,
      address: formData.get('address'),
      status: formData.get('status')
    };

    if (editingDpd && editingDpd.index !== undefined) {
      updateDpd(editingDpd.index, data);
      showToast('Data DPD berhasil diperbarui!');
    } else {
      addDpd(data);
      showToast('DPD baru berhasil ditambahkan!');
    }
    setIsDpdModalOpen(false);
    setEditingDpd(null);
  };

  const handleSettingsSave = (e) => {
    e.preventDefault();
    updateSiteInfo(settingsForm);
    showToast('Pengaturan website berhasil disimpan!');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-gray-700 animate-in slide-in-from-bottom duration-200">
          <Check className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center p-1.5 shadow-sm">
              <img src="/logos/walubi-icon.png" alt="WALUBI" className="w-full h-full object-contain filter brightness-0 invert" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black text-gray-900">Panel Administrator</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 uppercase">
                  CMS WALUBI
                </span>
              </div>
              <p className="text-[11px] text-gray-500 font-medium">
                Pusat Manajemen Seluruh Konten & Informasi Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('modules');
                  setIsModulesModalOpen(true);
                }}
                className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-emerald-200/70 shadow-2xs"
                title="Kontrol Status Modul Website (On / Off)"
              >
                <ToggleLeft className="w-4 h-4 text-emerald-600" />
                <span className="hidden sm:inline">Status Modul</span>
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => setActiveTab('backup')}
                className="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-indigo-200/60"
                title="Pusat Backup & Pemulihan Data"
              >
                <Database className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden sm:inline">Backup Data</span>
              </button>
            )}

            <button
              onClick={onExitToWebsite}
              className="px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Globe className="w-4 h-4 text-blue-600" />
              <span className="hidden sm:inline">Lihat Website</span>
            </button>

            <div className="hidden md:flex items-center gap-2.5 pl-3 border-l border-gray-200 text-xs">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-red-600 to-amber-500 text-white flex items-center justify-center font-black text-xs shadow-xs overflow-hidden">
                {currentUser?.avatar ? (
                  <img src={currentUser.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span>{(currentUser?.name || 'AD').substring(0, 2).toUpperCase()}</span>
                )}
              </div>
              <div className="text-left">
                <p className="font-bold text-gray-900 leading-tight truncate max-w-[170px]" title={currentUser?.name}>
                  {currentUser?.name || 'Admin WALUBI'}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                    isPengurusMajelis
                      ? 'bg-emerald-100 text-emerald-800'
                      : isPengurusDpd
                      ? 'bg-blue-100 text-blue-800'
                      : isSuperAdmin
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {currentUser?.role || 'Administrator'}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                logout();
                onExitToWebsite();
              }}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
              title="Keluar dari Admin"
              aria-label="Keluar dari Admin"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Container */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Sidebar Menu (3 cols) */}
          <aside className="lg:col-span-3">
            <nav className="bg-white rounded-2xl border border-gray-200 p-3 space-y-1 shadow-xs sticky top-22">
              {isPengurusMajelis ? (
                <>
                  <div className="pt-1 pb-1 px-3 text-[10px] font-black uppercase tracking-wider text-emerald-600">
                    Menu Majelis Anggota
                  </div>

                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-3 transition-colors cursor-pointer ${
                      activeTab === 'overview'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Beranda & Profil</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('articles')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'articles'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Newspaper className="w-4 h-4" />
                      <span>Warta Kegiatan Majelis</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'articles' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-900'}`}>
                      {articles.filter(a => a.majelis === currentUser?.majelisName || a.majelis === currentUser?.majelisCode || (a.author && (a.author.includes(currentUser?.majelisName) || a.author.includes(currentUser?.majelisCode)))).length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('majelis')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'majelis'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Users className="w-4 h-4 text-emerald-600" />
                      <span>Direktori & Profil Majelis</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'majelis' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'}`}>
                      14
                    </span>
                  </button>
                </>
              ) : isPengurusDpd ? (
                <>
                  <div className="pt-1 pb-1 px-3 text-[10px] font-black uppercase tracking-wider text-red-600">
                    Menu Pengurus Daerah
                  </div>

                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-3 transition-colors cursor-pointer ${
                      activeTab === 'overview'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Beranda & Profil DPD</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('articles')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'articles'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Newspaper className="w-4 h-4" />
                      <span>Warta Kegiatan DPD</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'articles' ? 'bg-white/20 text-white' : 'bg-red-100 text-red-900'}`}>
                      {articles.filter(a => a.dpd === currentUser?.dpdProvince).length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('dpd')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'dpd'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4" />
                      <span>Direktori DPD Provinsi</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'dpd' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'}`}>
                      {dpdList.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('aspirations')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'aspirations'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-rose-50/70 hover:text-rose-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <MessageCircle className="w-4 h-4 text-rose-500" />
                      <span>Aspirasi & Pesan Umat</span>
                    </div>
                    {unreadAspirationsCount > 0 ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-600 text-white shadow-xs animate-pulse">
                        {unreadAspirationsCount} Baru
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-400 font-semibold">
                        {aspirations?.length || 0}
                      </span>
                    )}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-3 transition-colors cursor-pointer ${
                      activeTab === 'overview'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Ringkasan & Statistik</span>
                  </button>

                  {/* MEDIA & KONTEN */}
                  <div className="pt-2 pb-1 px-3 text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Media & Konten Publikasi
                  </div>

                  <button
                    onClick={() => setActiveTab('articles')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'articles'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Newspaper className="w-4 h-4" />
                      <span>Kelola Berita & Warta</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'articles' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'}`}>
                      {articles.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('magazines')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'magazines'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-4 h-4 text-amber-500" />
                      <span>Majalah & Tabloid</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'magazines' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-900'}`}>
                      {magazinesList?.length || 15}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('waisak-books')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'waisak-books'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <BookMarked className="w-4 h-4 text-amber-500" />
                      <span>Buku Acara Waisak</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'waisak-books' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-900'}`}>
                      {waisakBooksList?.length || 5}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('video')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'video'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Video className="w-4 h-4 text-red-500" />
                      <span>Video Dokumentasi</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'video' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'}`}>
                      {videosList?.length || 3}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('agendas')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'agendas'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4" />
                      <span>Kelola Agenda</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'agendas' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'}`}>
                      {agendas.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('liturgy')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'liturgy'
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-amber-50/70 hover:text-amber-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <CalendarPlus className="w-4 h-4 text-amber-500" />
                      <span>Kalender Liturgis</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      activeTab === 'liturgy' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-900'
                    }`}>
                      {buddhistEvents.length}
                    </span>
                  </button>

                  {isAdmin && (
                    <button
                      onClick={() => setActiveTab('tipitaka')}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                        activeTab === 'tipitaka'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'text-gray-700 hover:bg-amber-50/70 hover:text-amber-900'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Scroll className={`w-4 h-4 ${activeTab === 'tipitaka' ? 'text-white' : 'text-amber-500'}`} />
                        <span>Kitab Suci Tipiṭaka</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        activeTab === 'tipitaka' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-900'
                      }`}>
                        3 Piṭaka
                      </span>
                    </button>
                  )}

                  {/* ORGANISASI & WILAYAH */}
                  <div className="pt-2 pb-1 px-3 text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Organisasi & Wilayah
                  </div>

                  <button
                    onClick={() => setActiveTab('organization')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-3 transition-colors cursor-pointer ${
                      activeTab === 'organization'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-blue-600" />
                    <span>Tentang Kami (Organisasi)</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('majelis')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'majelis'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Users className="w-4 h-4 text-emerald-600" />
                      <span>14 Majelis Anggota</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'majelis' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'}`}>
                      {majelisList?.length || 14}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('viharas')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'viharas'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-blue-50/70 hover:text-blue-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Building2 className={`w-4 h-4 ${activeTab === 'viharas' ? 'text-white' : 'text-blue-600'}`} />
                      <span>Direktori Vihara Majelis</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      activeTab === 'viharas' ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-900'
                    }`}>
                      {viharas.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('dpd')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'dpd'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4" />
                      <span>Direktori DPD Provinsi</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'dpd' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'}`}>
                      {dpdList.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('dpd-accounts')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'dpd-accounts'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-amber-50/70 hover:text-amber-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Key className="w-4 h-4 text-amber-500" />
                      <span>Kelola Akun {dpdAccounts?.length || 21} DPD</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      activeTab === 'dpd-accounts' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-900'
                    }`}>
                      {dpdAccounts?.length || 21} Akun
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('majelis-accounts')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'majelis-accounts'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-emerald-50/70 hover:text-emerald-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Kelola Akun 14 Majelis</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      activeTab === 'majelis-accounts' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-900'
                    }`}>
                      {majelisAccounts?.length || 14} Akun
                    </span>
                  </button>

                  {/* PROGRAM NASIONAL & UMAT */}
                  <div className="pt-2 pb-1 px-3 text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Program Nasional & Umat
                  </div>

                  <button
                    onClick={() => setActiveTab('waisak')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-3 transition-colors cursor-pointer ${
                      activeTab === 'waisak'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-amber-500 fill-current" />
                    <span>Waisak Nasional 2026</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('baksos')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-3 transition-colors cursor-pointer ${
                      activeTab === 'baksos'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <HeartHandshake className="w-4 h-4 text-red-500" />
                    <span>Bakti Sosial Kemanusiaan</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('aspirations')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'aspirations'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-rose-50/70 hover:text-rose-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <MessageCircle className="w-4 h-4 text-rose-500" />
                      <span>Aspirasi & Pesan Umat</span>
                    </div>
                    {unreadAspirationsCount > 0 ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-600 text-white shadow-xs animate-pulse">
                        {unreadAspirationsCount} Baru
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-400 font-semibold">
                        {aspirations?.length || 0}
                      </span>
                    )}
                  </button>

                  {/* PENGATURAN SISTEM */}
                  <div className="pt-2 pb-1 px-3 text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Pengaturan Sistem
                  </div>

                  <button
                    onClick={() => setActiveTab('stats')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-3 transition-colors cursor-pointer ${
                      activeTab === 'stats'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <BarChart3 className="w-4 h-4" />
                    <span>Angka Capaian & Statistik</span>
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('modules');
                        setIsModulesModalOpen(true);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                        activeTab === 'modules'
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <ToggleLeft className={`w-4 h-4 ${activeTab === 'modules' ? 'text-white' : 'text-emerald-500'}`} />
                        <span>Status Modul On/Off</span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        activeTab === 'modules' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-900'
                      }`}>
                        Admin
                      </span>
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('warta-dunia')}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                        activeTab === 'warta-dunia'
                          ? 'bg-blue-700 text-white shadow-xs'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen className={`w-4 h-4 ${activeTab === 'warta-dunia' ? 'text-white' : 'text-blue-500'}`} />
                        <span>Artikel Buddhis</span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        activeTab === 'warta-dunia' ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-900'
                      }`}>
                        RSS
                      </span>
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      onClick={() => setIsMenuTitlesModalOpen(true)}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <Edit3 className="w-4 h-4 text-blue-600" />
                        <span>Edit Judul Menu</span>
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-900">
                        Admin
                      </span>
                    </button>
                  )}

                  {isSuperAdmin && (
                    <button
                      onClick={() => setActiveTab('reports')}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                        activeTab === 'reports'
                          ? 'bg-red-600 text-white shadow-xs'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                        <span>Laporan Berkala</span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        activeTab === 'reports' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-900'
                      }`}>
                        Super Admin
                      </span>
                    </button>
                  )}

                  <button
                    onClick={() => setActiveTab('backup')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'backup'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-indigo-50/70 hover:text-indigo-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Database className="w-4 h-4 text-indigo-500" />
                      <span>Backup & Pemulihan Data</span>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      activeTab === 'backup' ? 'bg-white/20 text-white' : 'bg-indigo-100 text-indigo-900'
                    }`}>
                      Aman
                    </span>
                  </button>

                  <div className="pt-2 border-t border-gray-200 mt-2">
                    <button
                      onClick={() => setActiveTab('settings')}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-3 transition-colors cursor-pointer ${
                        activeTab === 'settings'
                          ? 'bg-red-600 text-white shadow-xs'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Settings className="w-4 h-4" />
                      <span>Pengaturan Kontak Situs</span>
                    </button>
                  </div>
                </>
              )}
            </nav>
          </aside>

          {/* Main Content Area (9 cols) */}
          <main className="lg:col-span-9 space-y-6">
            {activeTab === 'overview' && (
              <OverviewTab
                currentUser={currentUser}
                isPengurusMajelis={isPengurusMajelis}
                isPengurusDpd={isPengurusDpd}
                articles={articles}
                agendas={agendas}
                dpdList={dpdList}
                aspirations={aspirations}
                openArticleModal={openArticleModal}
                setActiveTab={setActiveTab}
                setIsAgendaModalOpen={setIsAgendaModalOpen}
                setEditingAgenda={setEditingAgenda}
              />
            )}

            {activeTab === 'articles' && (
              <ArticlesTab
                articles={articles}
                filteredArticles={filteredArticles}
                featuredArticleId={featuredArticleId}
                currentUser={currentUser}
                isAdmin={isAdmin}
                isPengurusMajelis={isPengurusMajelis}
                isPengurusDpd={isPengurusDpd}
                articleStatusFilter={articleStatusFilter}
                setArticleStatusFilter={setArticleStatusFilter}
                publishedArticlesCount={publishedArticlesCount}
                pendingArticlesCount={pendingArticlesCount}
                rejectedArticlesCount={rejectedArticlesCount}
                articleSearch={articleSearch}
                setArticleSearch={setArticleSearch}
                articleCategoryFilter={articleCategoryFilter}
                setArticleCategoryFilter={setArticleCategoryFilter}
                categoriesList={categoriesList}
                openArticleModal={openArticleModal}
                validateArticle={validateArticle}
                setHeroSpotlight={setHeroSpotlight}
                handleDeleteArticle={handleDeleteArticle}
                handleBulkDeleteArticles={handleBulkDeleteArticles}
                showToast={showToast}
              />
            )}

            {activeTab === 'agendas' && (
              <AgendasTab
                agendas={agendas}
                setEditingAgenda={setEditingAgenda}
                setIsAgendaModalOpen={setIsAgendaModalOpen}
                deleteAgenda={deleteAgenda}
                showToast={showToast}
              />
            )}

            {activeTab === 'liturgy' && (
              <LiturgyTab showToast={showToast} />
            )}

            {activeTab === 'magazines' && (
              <MagazinesTab
                magazinesList={magazinesList}
                magazineSearch={magazineSearch}
                setMagazineSearch={setMagazineSearch}
                setEditingMag={setEditingMag}
                setIsMagModalOpen={setIsMagModalOpen}
                duplicateMagazine={duplicateMagazine}
                deleteMagazine={deleteMagazine}
                showToast={showToast}
              />
            )}

            {activeTab === 'waisak-books' && (
              <WaisakBooksTab
                waisakBooksList={waisakBooksList}
                waisakBookSearch={waisakBookSearch}
                setWaisakBookSearch={setWaisakBookSearch}
                setEditingBook={setEditingWaisakBook}
                setIsBookModalOpen={setIsWaisakBookModalOpen}
                duplicateWaisakBook={duplicateWaisakBook}
                deleteWaisakBook={deleteWaisakBook}
                showToast={showToast}
              />
            )}

            {activeTab === 'organization' && (
              <OrganizationTab
                organizationContent={organizationContent}
                editingOrgSection={editingOrgSection}
                setEditingOrgSection={setEditingOrgSection}
                setIsOrgModalOpen={setIsOrgModalOpen}
              />
            )}

            {activeTab === 'majelis' && (
              <MajelisTab
                majelisList={majelisList}
                currentUser={currentUser}
                isAdmin={isAdmin}
                isPengurusMajelis={isPengurusMajelis}
                setActiveTab={setActiveTab}
                setEditingMajelisItem={setEditingMajelisItem}
                setIsMajelisModalOpen={setIsMajelisModalOpen}
                deleteMajelis={deleteMajelis}
                showToast={showToast}
              />
            )}

            {activeTab === 'viharas' && (
              <ViharasTab showToast={showToast} />
            )}

            {activeTab === 'waisak' && (
              <WaisakTab
                waisakContent={waisakContent}
                setIsWaisakModalOpen={setIsWaisakModalOpen}
              />
            )}

            {activeTab === 'baksos' && (
              <BaksosTab
                baksosContent={baksosContent}
                setIsBaksosModalOpen={setIsBaksosModalOpen}
                deleteBaksosActivity={deleteBaksosActivity}
                showToast={showToast}
              />
            )}

            {activeTab === 'video' && (
              <VideoTab
                videoForm={videoForm}
                setVideoForm={setVideoForm}
                handleVideoSave={handleVideoSave}
                videosList={videosList}
                featuredVideo={featuredVideo}
                setFeaturedVideoId={setFeaturedVideoId}
                adminVideoSearch={adminVideoSearch}
                setAdminVideoSearch={setAdminVideoSearch}
                adminVideoCategory={adminVideoCategory}
                setAdminVideoCategory={setAdminVideoCategory}
                adminVideoVisibleCount={adminVideoVisibleCount}
                setAdminVideoVisibleCount={setAdminVideoVisibleCount}
                setEditingVideoItem={setEditingVideoItem}
                setIsVideoModalOpen={setIsVideoModalOpen}
                deleteVideoItem={deleteVideoItem}
                showToast={showToast}
              />
            )}

            {activeTab === 'stats' && (
              <StatsTab
                statsForm={statsForm}
                setStatsForm={setStatsForm}
                handleStatsSave={handleStatsSave}
              />
            )}

            {activeTab === 'dpd' && (
              <DpdTab
                dpdList={dpdList}
                setActiveTab={setActiveTab}
                setIsDpdImportOpen={setIsDpdImportOpen}
                setIsDpdSettingsModalOpen={setIsDpdSettingsModalOpen}
                setEditingDpd={setEditingDpd}
                setIsDpdModalOpen={setIsDpdModalOpen}
                deleteDpd={deleteDpd}
                showToast={showToast}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsTab
                settingsForm={settingsForm}
                setSettingsForm={setSettingsForm}
                handleSettingsSave={handleSettingsSave}
                resetToDefaults={resetToDefaults}
                showToast={showToast}
              />
            )}

            {activeTab === 'reports' && currentUser?.role === 'Super Administrator' && (
              <WebsiteReportView />
            )}

            {activeTab === 'backup' && (
              <BackupRestoreView />
            )}

            {activeTab === 'dpd-accounts' && (
              <DpdAccountManager />
            )}

            {activeTab === 'majelis-accounts' && (
              <MajelisAccountManager />
            )}

            {activeTab === 'modules' && isAdmin && (
              <ModulesControlTab
                siteModules={siteModules}
                setIsModulesModalOpen={setIsModulesModalOpen}
                setIsMenuTitlesModalOpen={setIsMenuTitlesModalOpen}
                enableAllModules={enableAllModules}
                disableAllModules={disableAllModules}
                resetSiteModules={resetSiteModules}
                handleOpenModuleEditor={handleOpenModuleEditor}
                toggleSiteModule={toggleSiteModule}
                showToast={showToast}
              />
            )}

            {activeTab === 'aspirations' && (
              <AspirationsTab
                unreadAspirationsCount={unreadAspirationsCount}
                aspirationSearch={aspirationSearch}
                setAspirationSearch={setAspirationSearch}
                aspirationStatusFilter={aspirationStatusFilter}
                setAspirationStatusFilter={setAspirationStatusFilter}
                aspirationTargetFilter={aspirationTargetFilter}
                setAspirationTargetFilter={setAspirationTargetFilter}
                dpdAccounts={dpdAccounts}
                majelisAccounts={majelisAccounts}
                aspirations={aspirations}
                updateAspirationStatus={updateAspirationStatus}
                deleteAspiration={deleteAspiration}
              />
            )}

            {activeTab === 'warta-dunia' && isAdmin && (
              <WartaDuniaTab currentUser={currentUser} />
            )}

            {activeTab === 'tipitaka' && isAdmin && (
              <TipitakaTab
                currentUser={currentUser}
                onNavigate={onNavigate || onExitToWebsite}
              />
            )}
          </main>
        </div>
      </div>

      {/* MODALS */}
      <ArticleEditorModal
        isOpen={isArticleModalOpen}
        onClose={() => {
          setIsArticleModalOpen(false);
          setEditingArticle(null);
        }}
        editingArticle={editingArticle}
        currentUser={currentUser}
        isPengurusMajelis={isPengurusMajelis}
        isPengurusDpd={isPengurusDpd}
        categoriesList={categoriesList}
        articleCategory={articleCategory}
        setArticleCategory={setArticleCategory}
        articleDpd={articleDpd}
        setArticleDpd={setArticleDpd}
        articleMajelis={articleMajelis}
        setArticleMajelis={setArticleMajelis}
        dpdList={dpdList}
        majelisList={majelisList}
        articleImages={articleImages}
        setArticleImages={setArticleImages}
        articleHashtags={articleHashtags}
        setArticleHashtags={setArticleHashtags}
        articleTagInput={articleTagInput}
        setArticleTagInput={setArticleTagInput}
        articleExcerpt={articleExcerpt}
        setArticleExcerpt={setArticleExcerpt}
        articleContent={articleContent}
        setArticleContent={setArticleContent}
        handleArticleSubmit={handleArticleSubmit}
        showToast={showToast}
      />

      <AgendaEditorModal
        isOpen={isAgendaModalOpen}
        onClose={() => {
          setIsAgendaModalOpen(false);
          setEditingAgenda(null);
        }}
        editingAgenda={editingAgenda}
        handleAgendaSubmit={handleAgendaSubmit}
      />

      <DpdEditorModal
        isOpen={isDpdModalOpen}
        onClose={() => {
          setIsDpdModalOpen(false);
          setEditingDpd(null);
        }}
        editingDpd={editingDpd}
        handleDpdSubmit={handleDpdSubmit}
      />

      <DpdImportModal
        isOpen={isDpdImportOpen}
        onClose={() => setIsDpdImportOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      <DpdSettingsModal
        isOpen={isDpdSettingsModalOpen}
        onClose={() => setIsDpdSettingsModalOpen(false)}
        onDpdChange={(dpd) => showToast(`Direktori DPD WALUBI ${dpd?.province || ''} berhasil diperbarui!`)}
      />

      <MagazineEditorModal
        isOpen={isMagModalOpen}
        onClose={() => setIsMagModalOpen(false)}
        initialData={editingMag}
        onSuccess={(msg) => showToast(msg)}
      />

      <WaisakBookEditorModal
        isOpen={isWaisakBookModalOpen}
        onClose={() => {
          setIsWaisakBookModalOpen(false);
          setEditingWaisakBook(null);
        }}
        initialData={editingWaisakBook}
        onSuccess={(msg) => showToast(msg)}
      />

      <OrganizationEditorModal
        isOpen={isOrgModalOpen}
        onClose={() => setIsOrgModalOpen(false)}
        initialSection={editingOrgSection}
        onSuccess={(msg) => showToast(msg)}
      />

      <WaisakEditorModal
        isOpen={isWaisakModalOpen}
        onClose={() => setIsWaisakModalOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      <BaksosEditorModal
        isOpen={isBaksosModalOpen}
        onClose={() => setIsBaksosModalOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      <VideoEditorModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        initialData={editingVideoItem}
        onSuccess={(msg) => showToast(msg)}
      />

      <MajelisEditorModal
        isOpen={isMajelisModalOpen}
        onClose={() => setIsMajelisModalOpen(false)}
        initialData={editingMajelisItem}
        onSuccess={(msg) => showToast(msg)}
      />

      <MenuTitlesEditorModal
        isOpen={isMenuTitlesModalOpen}
        onClose={() => setIsMenuTitlesModalOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      <SiteModulesModal
        isOpen={isModulesModalOpen}
        onClose={() => setIsModulesModalOpen(false)}
        onOpenEditor={handleOpenModuleEditor}
        onOpenMenuTitles={() => setIsMenuTitlesModalOpen(true)}
        onSuccess={(msg) => showToast(msg)}
      />
    </div>
  );
}
