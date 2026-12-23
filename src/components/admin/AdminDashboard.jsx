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
  Shield,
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
  Scroll,
  Share2,
  ChevronDown,
  Search
} from 'lucide-react';
import {
  useAdmin,
  calculateReadTime,
  extractSmartQuote,
  generateSmartExcerpt,
  normalizeSiteModules
} from '../../context/AdminContext';
import { formatGoogleDriveDirectImageUrl } from '../../utils/googleDrive';
import { formatArticleDatePayload } from '../../utils/articleDate';
import { loadArticleFullContent } from '../../utils/articleContentLoader';
import { resolveValidAdminTab } from './adminTabGuard';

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
import RoleManagerTab from './tabs/RoleManagerTab';
import CloudflareSettingsTab from './tabs/CloudflareSettingsTab';
import SocialShareTab from './tabs/SocialShareTab';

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
import { matchesMajelis } from '../../data/viharaDirectoryData';
import { formatArticleParagraphs } from '../../utils/formatArticleContent';
import { DEFAULT_ARTICLE_IMAGE } from '../../utils/defaultImages';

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
    archiveOldArticles,
    archiveSingleArticle,
    restoreArchivedArticle,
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
    viharas = [],
    changeSelfPassword
  } = useAdmin();

  // Role permissions
  const isSuperAdmin = currentUser?.role === 'Super Administrator';
  const isKcbi = currentUser?.username === 'kcbi' || currentUser?.role === 'Pengurus KCBI';
  const isAdmin = (currentUser?.role === 'Administrator' || isSuperAdmin) && !isKcbi;
  const isPengurusMajelis = currentUser?.role === 'Pengurus Majelis';
  const isPengurusDpd = currentUser?.role === 'Pengurus DPD';

  const [activeTab, setActiveTab] = useState(() => {
    let savedTab = null;
    try {
      savedTab = localStorage.getItem('walubi_admin_active_tab');
    } catch {}
    return resolveValidAdminTab(savedTab, currentUser);
  });
  const [roleSubTabIntent, setRoleSubTabIntent] = useState(null);

  const effectiveTab = resolveValidAdminTab(activeTab, currentUser);

  // Persist activeTab di localStorage agar tidak ter-reset saat refresh atau remount
  useEffect(() => {
    if (activeTab) {
      try {
        localStorage.setItem('walubi_admin_active_tab', activeTab);
      } catch {}
    }
  }, [activeTab]);

  // Strict RBAC & Valid Tab Enforcement
  useEffect(() => {
    if (effectiveTab !== activeTab) {
      setActiveTab(effectiveTab);
    }
  }, [effectiveTab, activeTab]);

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
      } else if (isKcbi) {
        const isOwn = art.createdBy === 'kcbi' ||
                      art.submittedBy === 'kcbi' ||
                      art.submittedByUsername === 'kcbi' ||
                      (art.author && art.author.toLowerCase().includes('kcbi')) ||
                      (art.category && art.category.toUpperCase() === 'KCBI');
        if (!isOwn) {
          alert('Akses Ditolak: Akun DPP KCBI tidak berwenang mengedit berita yang dikelola oleh pengguna lain.');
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
    } else if (isKcbi) {
      setArticleCategory('KCBI');
      setArticleDpd('');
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

    if (!art?.content && art?.id) {
      loadArticleFullContent(art.id).then((fullContent) => {
        if (fullContent) {
          setArticleContent((prev) => prev || fullContent);
        }
      });
    }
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
    } else if (isKcbi) {
      const isOwn = art.createdBy === 'kcbi' ||
                    art.submittedBy === 'kcbi' ||
                    art.submittedByUsername === 'kcbi' ||
                    (art.author && art.author.toLowerCase().includes('kcbi')) ||
                    (art.category && art.category.toUpperCase() === 'KCBI');
      if (!isOwn) {
        alert('Akses Ditolak: Akun DPP KCBI tidak diizinkan menghapus berita yang dikelola oleh pengguna lain.');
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
    if (isPengurusMajelis || isPengurusDpd || isKcbi) {
      allowedIds = ids.filter(id => {
        const art = articles.find(a => String(a.id) === String(id));
        if (!art) return false;
        if (isKcbi) {
          return art.createdBy === 'kcbi' ||
                 art.submittedBy === 'kcbi' ||
                 art.submittedByUsername === 'kcbi' ||
                 (art.author && art.author.toLowerCase().includes('kcbi')) ||
                 (art.category && art.category.toUpperCase() === 'KCBI');
        }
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

  // Self-service Change Password Modal state (berlaku untuk semua role login)
  const [isSelfPwdModalOpen, setIsSelfPwdModalOpen] = useState(false);
  const [selfPwdForm, setSelfPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [selfPwdError, setSelfPwdError] = useState('');
  const [isSelfPwdSaving, setIsSelfPwdSaving] = useState(false);

  const handleSelfPasswordSubmit = async (e) => {
    e.preventDefault();
    setSelfPwdError('');
    if (!selfPwdForm.currentPassword || !selfPwdForm.newPassword) {
      setSelfPwdError('Kata sandi lama dan baru wajib diisi.');
      return;
    }
    if (selfPwdForm.newPassword.trim().length < 6) {
      setSelfPwdError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (selfPwdForm.newPassword !== selfPwdForm.confirmPassword) {
      setSelfPwdError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
    setIsSelfPwdSaving(true);
    try {
      await changeSelfPassword(selfPwdForm.currentPassword, selfPwdForm.newPassword.trim());
      setIsSelfPwdModalOpen(false);
      setSelfPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Kata sandi akun berhasil diperbarui! Sesi perangkat lain otomatis dicabut.');
    } catch (err) {
      setSelfPwdError(err?.message || 'Gagal memperbarui kata sandi.');
    } finally {
      setIsSelfPwdSaving(false);
    }
  };

  // Site Modules & Menu Titles Modal States
  const [isMenuTitlesModalOpen, setIsMenuTitlesModalOpen] = useState(false);
  const [isModulesModalOpen, setIsModulesModalOpen] = useState(false);

  // Article Status Counters (must be declared before adminMenuGroups references pendingArticlesCount)
  const [articleStatusFilter, setArticleStatusFilter] = useState('Semua');
  const pendingArticlesCount = (articles || []).filter(a => a.status === 'pending').length;
  const publishedArticlesCount = (articles || []).filter(a => a.status === 'published' || !a.status).length;
  const rejectedArticlesCount = (articles || []).filter(a => a.status === 'rejected').length;
  const archivedArticlesCount = (articles || []).filter(a => a.status === 'archived').length;

  // Concise Sidebar Accordion & Quick Filter State
  const [adminMenuSearch, setAdminMenuSearch] = useState('');
  const [openMenuGroups, setOpenMenuGroups] = useState({
    konten: true,
    organisasi: false,
    program: false,
    sistem: false
  });

  const adminMenuGroups = [
    {
      id: 'konten',
      label: 'Konten & Media',
      alertBadge: pendingArticlesCount > 0 ? `${pendingArticlesCount} Pending` : null,
      items: [
        { id: 'articles', label: 'Berita & Warta', icon: Newspaper, badge: articles.length, activeClass: 'bg-red-600 text-white' },
        { id: 'warta-dunia', label: 'Artikel Buddhis', icon: BookOpen, iconClass: 'text-blue-500', badge: 'RSS', badgeClass: 'bg-blue-100 text-blue-900', activeClass: 'bg-blue-700 text-white', visible: isAdmin },
        { id: 'magazines', label: 'Majalah & Tabloid', icon: BookOpen, iconClass: 'text-amber-500', badge: magazinesList?.length || 15, badgeClass: 'bg-amber-100 text-amber-900', activeClass: 'bg-red-600 text-white' },
        { id: 'waisak-books', label: 'Buku Waisak', icon: BookMarked, iconClass: 'text-amber-500', badge: waisakBooksList?.length || 5, badgeClass: 'bg-amber-100 text-amber-900', activeClass: 'bg-red-600 text-white' },
        { id: 'video', label: 'Video', icon: Video, iconClass: 'text-red-500', badge: videosList?.length || 3, activeClass: 'bg-red-600 text-white' },
        { id: 'agendas', label: 'Agenda', icon: Calendar, badge: agendas.length, activeClass: 'bg-red-600 text-white' },
        { id: 'liturgy', label: 'Kalender Liturgis', icon: CalendarPlus, iconClass: 'text-amber-500', badge: buddhistEvents.length, badgeClass: 'bg-amber-100 text-amber-900', activeClass: 'bg-amber-600 text-white' },
        { id: 'tipitaka', label: 'Tipiṭaka', icon: Scroll, iconClass: 'text-amber-500', badge: '3 Piṭaka', badgeClass: 'bg-amber-100 text-amber-900', activeClass: 'bg-amber-600 text-white', visible: isAdmin }
      ]
    },
    {
      id: 'organisasi',
      label: 'Organisasi & Akun',
      items: [
        { id: 'organization', label: 'Profil Organisasi', icon: Building2, iconClass: 'text-blue-600', activeClass: 'bg-red-600 text-white' },
        { id: 'majelis', label: '14 Majelis', icon: Users, iconClass: 'text-emerald-600', badge: majelisList?.length || 14, activeClass: 'bg-red-600 text-white' },
        { id: 'viharas', label: 'Direktori Vihara', icon: Building2, iconClass: 'text-blue-600', badge: viharas.length, badgeClass: 'bg-blue-100 text-blue-900', activeClass: 'bg-blue-600 text-white' },
        { id: 'dpd', label: 'DPD Provinsi', icon: MapPin, badge: dpdList.length, activeClass: 'bg-red-600 text-white' },
        { id: 'dpd-accounts', label: 'Akun DPD', icon: Key, iconClass: 'text-amber-500', badge: dpdAccounts?.length || 21, badgeClass: 'bg-amber-100 text-amber-900', activeClass: 'bg-red-600 text-white', visible: isSuperAdmin },
        { id: 'majelis-accounts', label: 'Akun Majelis', icon: ShieldCheck, iconClass: 'text-emerald-600', badge: majelisAccounts?.length || 14, badgeClass: 'bg-emerald-100 text-emerald-900', activeClass: 'bg-red-600 text-white', visible: isSuperAdmin }
      ]
    },
    {
      id: 'program',
      label: 'Program & Umat',
      alertBadge: unreadAspirationsCount > 0 ? `${unreadAspirationsCount} Baru` : null,
      items: [
        { id: 'waisak', label: 'Waisak 2026', icon: Sparkles, iconClass: 'text-amber-500 fill-current', activeClass: 'bg-red-600 text-white' },
        { id: 'baksos', label: 'Bakti Sosial', icon: HeartHandshake, iconClass: 'text-red-500', activeClass: 'bg-red-600 text-white' },
        {
          id: 'aspirations',
          label: 'Aspirasi Umat',
          icon: MessageCircle,
          iconClass: 'text-rose-500',
          badge: unreadAspirationsCount > 0 ? `${unreadAspirationsCount} Baru` : (aspirations?.length || 0),
          badgeClass: unreadAspirationsCount > 0 ? 'bg-rose-600 text-white animate-pulse' : 'bg-gray-100 text-gray-500',
          activeClass: 'bg-red-600 text-white'
        },
        { id: 'social-share', label: 'Auto-Post Medsos', icon: Share2, iconClass: 'text-rose-600', badge: 'Bot', badgeClass: 'bg-rose-100 text-rose-900', activeClass: 'bg-rose-600 text-white', visible: isAdmin }
      ]
    },
    {
      id: 'sistem',
      label: 'Sistem & Keamanan',
      items: [
        { id: 'stats', label: 'Statistik Capaian', icon: BarChart3, activeClass: 'bg-red-600 text-white' },
        {
          id: 'modules',
          label: 'Modul On/Off',
          icon: ToggleLeft,
          iconClass: 'text-emerald-500',
          activeClass: 'bg-emerald-700 text-white',
          visible: isAdmin,
          onClick: () => {
            setActiveTab('modules');
            setIsModulesModalOpen(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        },
        {
          id: 'menu-titles-modal',
          label: 'Judul Menu',
          icon: Edit3,
          iconClass: 'text-blue-600',
          activeClass: 'bg-blue-600 text-white',
          visible: isAdmin,
          onClick: () => setIsMenuTitlesModalOpen(true)
        },
        { id: 'roles', label: 'Hak Akses & Reset Akun', icon: ShieldCheck, iconClass: 'text-purple-600', activeClass: 'bg-purple-700 text-white', visible: isSuperAdmin },
        { id: 'cloudflare', label: 'Cloudflare', icon: Shield, iconClass: 'text-orange-600', badge: 'Turnstile', badgeClass: 'bg-orange-100 text-orange-900', activeClass: 'bg-orange-600 text-white', visible: isSuperAdmin },
        { id: 'reports', label: 'Laporan Berkala', icon: FileSpreadsheet, iconClass: 'text-emerald-500', activeClass: 'bg-red-600 text-white', visible: isSuperAdmin },
        { id: 'backup', label: 'Backup Data', icon: Database, iconClass: 'text-indigo-500', activeClass: 'bg-red-600 text-white', visible: isSuperAdmin },
        { id: 'settings', label: 'Pengaturan Situs', icon: Settings, activeClass: 'bg-red-600 text-white', visible: isAdmin }
      ]
    }
  ];

  // Otomatis buka grup accordion yang berisi activeTab saat ini
  useEffect(() => {
    const matchedGroup = adminMenuGroups.find(g => g.items.some(item => item.id === activeTab));
    if (matchedGroup) {
      setOpenMenuGroups(prev => (prev[matchedGroup.id] ? prev : { ...prev, [matchedGroup.id]: true }));
    }
  }, [activeTab]);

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
      case 'vihara':
        setActiveTab('viharas');
        break;
      case 'liturgi':
        setActiveTab('liturgy');
        break;
      case 'bukuWaisak':
        setActiveTab('waisak-books');
        break;
      case 'wartaDunia':
        setActiveTab('warta-dunia');
        break;
      case 'dhammapadaQuote':
        setActiveTab('tipitaka');
        break;
      case 'pwaInstall':
        setActiveTab('settings');
        break;
      case 'topTicker':
        setActiveTab('overview');
        break;
      case 'search':
        if (onNavigate) onNavigate('search');
        else if (onExitToWebsite) onExitToWebsite();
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

  const filteredArticles = (articles || []).filter(art => {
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
    const rawImg = articleImages[0] || formData.get('image') || DEFAULT_ARTICLE_IMAGE;
    const primaryImg = formatGoogleDriveDirectImageUrl(rawImg);
    const rawContent = articleContent || formData.get('content');
    const formattedContent = formatArticleParagraphs(rawContent, articleExcerpt || formData.get('excerpt'));
    const autoRead = calculateReadTime(`${formattedContent} ${articleExcerpt || formData.get('excerpt')}`);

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

    const { date: formattedDate, isoDate: resolvedIsoDate } = formatArticleDatePayload(
      formData.get('publishDate') || editingArticle?.isoDate || editingArticle?.date
    );

    const data = {
      title: formData.get('title'),
      category: selectedCategory,
      dpd: selectedDpd,
      majelis: selectedMajelis,
      author: selectedAuthor || currentUser?.name || 'Administrator WALUBI',
      date: formattedDate,
      isoDate: resolvedIsoDate,
      image: primaryImg,
      images: (articleImages.length > 0 ? articleImages : [primaryImg]).map(formatGoogleDriveDirectImageUrl),
      excerpt: (articleExcerpt || formData.get('excerpt') || '').trim() || generateSmartExcerpt(formattedContent, formData.get('title'), selectedCategory),
      content: formattedContent,
      hashtags: articleHashtags,
      quote: extractSmartQuote(formattedContent, articleExcerpt),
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
            <div className="w-11 h-11 flex items-center justify-center shrink-0">
              <img
                src="/logos/walubi-icon.png"
                alt="Logo WALUBI"
                className="w-11 h-11 object-contain drop-shadow-xs"
              />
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

            {isSuperAdmin && (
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
              type="button"
              onClick={() => {
                setSelfPwdError('');
                setSelfPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                setIsSelfPwdModalOpen(true);
              }}
              className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-amber-200/70"
              title="Ubah kata sandi akun saya"
            >
              <Key className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden md:inline">Ubah Sandi</span>
            </button>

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
            <nav className="bg-white rounded-2xl border border-gray-200 p-3 space-y-1 shadow-xs sticky top-20 lg:top-28">
              {isKcbi ? (
                <>
                  <div className="pt-1 pb-1 px-3 text-[10px] font-black uppercase tracking-wider text-blue-600">
                    Menu Khusus DPP KCBI
                  </div>

                  <button
                    onClick={() => setActiveTab('articles')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'articles'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Newspaper className="w-4 h-4" />
                      <span>Warta & Berita KCBI</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'articles' ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-900'}`}>
                      {articles.filter(a => a.createdBy === 'kcbi' || a.submittedBy === 'kcbi' || a.submittedByUsername === 'kcbi' || (a.author && a.author.toLowerCase().includes('kcbi')) || (a.category && a.category.toUpperCase() === 'KCBI')).length}
                    </span>
                  </button>
                </>
              ) : isPengurusMajelis ? (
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

                  <button
                    onClick={() => setActiveTab('viharas')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      activeTab === 'viharas'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Building2 className={`w-4 h-4 ${activeTab === 'viharas' ? 'text-white' : 'text-emerald-600'}`} />
                      <span>Direktori Rumah Ibadah & Vihara Majelis</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'viharas' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-900'}`}>
                      {viharas.filter(v => matchesMajelis(v.majelis, currentUser?.majelisCode || currentUser?.majelisName)).length}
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
                  {/* Filter Cepat Menu */}
                  <div className="relative mb-2">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={adminMenuSearch}
                      onChange={(e) => setAdminMenuSearch(e.target.value)}
                      placeholder="Cari menu admin..."
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all"
                    />
                  </div>

                  {/* Ringkasan Utama */}
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`w-full text-left px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${
                      activeTab === 'overview'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4 shrink-0" />
                    <span>Ringkasan</span>
                  </button>

                  {/* Grup Menu Accordion Ringkas */}
                  <div className="space-y-1.5 pt-1">
                    {adminMenuGroups.map((group) => {
                      const q = adminMenuSearch.trim().toLowerCase();
                      const visibleItems = group.items.filter((item) => {
                        if (item.visible === false) return false;
                        if (!item.onClick && resolveValidAdminTab(item.id, currentUser) !== item.id) return false;
                        if (!q) return true;
                        return item.label.toLowerCase().includes(q) || group.label.toLowerCase().includes(q);
                      });

                      if (visibleItems.length === 0) return null;

                      const hasActive = visibleItems.some(i => i.id === activeTab);
                      const isExpanded = Boolean(q) || Boolean(openMenuGroups[group.id]);

                      return (
                        <div key={group.id} className="rounded-xl border border-gray-100 bg-gray-50/50 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setOpenMenuGroups(prev => ({ ...prev, [group.id]: !prev[group.id] }))}
                            className={`w-full px-3 py-2 flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                              hasActive
                                ? 'text-red-700 bg-red-50/70'
                                : 'text-gray-600 hover:bg-gray-100/80'
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <span>{group.label}</span>
                              {!isExpanded && group.alertBadge && (
                                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-rose-600 text-white normal-case tracking-normal">
                                  {group.alertBadge}
                                </span>
                              )}
                            </span>
                            <span className="flex items-center gap-1.5 shrink-0">
                              <span className="text-[10px] font-semibold text-gray-400">{visibleItems.length}</span>
                              <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                            </span>
                          </button>

                          {isExpanded && (
                            <div className="p-1 space-y-0.5 bg-white">
                              {visibleItems.map((item) => {
                                const IconComp = item.icon;
                                const isActive = activeTab === item.id;
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                      if (item.onClick) {
                                        item.onClick();
                                      } else {
                                        setActiveTab(item.id);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                      }
                                    }}
                                    className={`w-full text-left px-3 py-2 rounded-lg font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                                      isActive
                                        ? `${item.activeClass || 'bg-red-600 text-white'} shadow-xs`
                                        : 'text-gray-700 hover:bg-gray-100'
                                    }`}
                                  >
                                    <span className="flex items-center gap-2.5 min-w-0">
                                      <IconComp className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : (item.iconClass || 'text-gray-500')}`} />
                                      <span className="truncate">{item.label}</span>
                                    </span>
                                    {item.badge !== undefined && item.badge !== null && (
                                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                        isActive
                                          ? 'bg-white/20 text-white'
                                          : (item.badgeClass || 'bg-gray-200 text-gray-700')
                                      }`}>
                                        {item.badge}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </nav>
          </aside>

          {/* Main Content Area (9 cols) */}
          <main className="lg:col-span-9 space-y-6">
            {effectiveTab === 'overview' && (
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

            {effectiveTab === 'articles' && (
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
                archivedArticlesCount={archivedArticlesCount}
                articleSearch={articleSearch}
                setArticleSearch={setArticleSearch}
                articleCategoryFilter={articleCategoryFilter}
                setArticleCategoryFilter={setArticleCategoryFilter}
                categoriesList={categoriesList}
                openArticleModal={openArticleModal}
                validateArticle={validateArticle}
                archiveOldArticles={archiveOldArticles}
                archiveSingleArticle={archiveSingleArticle}
                restoreArchivedArticle={restoreArchivedArticle}
                setHeroSpotlight={setHeroSpotlight}
                handleDeleteArticle={handleDeleteArticle}
                handleBulkDeleteArticles={handleBulkDeleteArticles}
                showToast={showToast}
              />
            )}

            {effectiveTab === 'agendas' && (
              <AgendasTab
                agendas={agendas}
                setEditingAgenda={setEditingAgenda}
                setIsAgendaModalOpen={setIsAgendaModalOpen}
                deleteAgenda={deleteAgenda}
                showToast={showToast}
              />
            )}

            {effectiveTab === 'liturgy' && (
              <LiturgyTab showToast={showToast} />
            )}

            {effectiveTab === 'magazines' && (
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

            {effectiveTab === 'waisak-books' && (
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

            {effectiveTab === 'organization' && (
              <OrganizationTab
                organizationContent={organizationContent}
                editingOrgSection={editingOrgSection}
                setEditingOrgSection={setEditingOrgSection}
                setIsOrgModalOpen={setIsOrgModalOpen}
              />
            )}

            {effectiveTab === 'majelis' && (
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

            {effectiveTab === 'viharas' && (
              <ViharasTab
                showToast={showToast}
                isPengurusMajelis={isPengurusMajelis}
                currentUser={currentUser}
              />
            )}

            {effectiveTab === 'waisak' && (
              <WaisakTab
                waisakContent={waisakContent}
                setIsWaisakModalOpen={setIsWaisakModalOpen}
              />
            )}

            {effectiveTab === 'baksos' && (
              <BaksosTab
                baksosContent={baksosContent}
                setIsBaksosModalOpen={setIsBaksosModalOpen}
                deleteBaksosActivity={deleteBaksosActivity}
                showToast={showToast}
              />
            )}

            {effectiveTab === 'video' && (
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

            {effectiveTab === 'stats' && (
              <StatsTab
                statsForm={statsForm}
                setStatsForm={setStatsForm}
                handleStatsSave={handleStatsSave}
              />
            )}

            {effectiveTab === 'dpd' && (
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

            {effectiveTab === 'settings' && isAdmin && (
              <SettingsTab
                settingsForm={settingsForm}
                setSettingsForm={setSettingsForm}
                handleSettingsSave={handleSettingsSave}
                resetToDefaults={resetToDefaults}
                showToast={showToast}
                onOpenCloudflareSettings={() => {
                  setActiveTab('cloudflare');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenEmailRecoverySettings={
                  isSuperAdmin
                    ? () => {
                        setRoleSubTabIntent('email-recovery');
                        setActiveTab('roles');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    : null
                }
              />
            )}

            {effectiveTab === 'reports' && isSuperAdmin && (
              <WebsiteReportView />
            )}

            {effectiveTab === 'backup' && isSuperAdmin && (
              <BackupRestoreView />
            )}

            {effectiveTab === 'dpd-accounts' && isSuperAdmin && (
              <DpdAccountManager />
            )}

            {effectiveTab === 'majelis-accounts' && isSuperAdmin && (
              <MajelisAccountManager />
            )}

            {effectiveTab === 'modules' && isAdmin && (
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

            {effectiveTab === 'aspirations' && (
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

            {effectiveTab === 'warta-dunia' && isAdmin && (
              <WartaDuniaTab currentUser={currentUser} />
            )}

            {effectiveTab === 'tipitaka' && isAdmin && (
              <TipitakaTab
                currentUser={currentUser}
                onNavigate={onNavigate || onExitToWebsite}
              />
            )}

            {effectiveTab === 'roles' && isSuperAdmin && (
              <RoleManagerTab showToast={showToast} initialSubTab={roleSubTabIntent} />
            )}

            {effectiveTab === 'cloudflare' && isSuperAdmin && (
              <CloudflareSettingsTab showToast={showToast} />
            )}

            {effectiveTab === 'social-share' && isAdmin && (
              <SocialShareTab showToast={showToast} articles={articles} />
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

      {/* Self-Service Change Password Modal */}
      {isSelfPwdModalOpen && (
        <div className="fixed inset-0 z-[100000] overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-[#163a83] to-[#0f2352] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Key className="w-5 h-5 text-amber-300" />
                <div>
                  <h3 className="text-sm font-black">Ubah Kata Sandi Akun Saya</h3>
                  <p className="text-[11px] text-blue-200">
                    @{currentUser?.username} ({currentUser?.role})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSelfPwdModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/20 text-white cursor-pointer"
                aria-label="Tutup modal ubah sandi"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSelfPasswordSubmit} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">Kata Sandi Saat Ini *</label>
                <input
                  type="password"
                  required
                  value={selfPwdForm.currentPassword}
                  onChange={(e) => setSelfPwdForm((p) => ({ ...p, currentPassword: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-blue-600"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">Kata Sandi Baru (Min. 6 Karakter) *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={selfPwdForm.newPassword}
                  onChange={(e) => setSelfPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-blue-600"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">Konfirmasi Kata Sandi Baru *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={selfPwdForm.confirmPassword}
                  onChange={(e) => setSelfPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-blue-600"
                />
              </div>

              {selfPwdError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold">
                  {selfPwdError}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsSelfPwdModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSelfPwdSaving}
                  className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-black shadow-xs cursor-pointer"
                >
                  {isSelfPwdSaving ? 'Menyimpan...' : 'Simpan Sandi Baru'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
