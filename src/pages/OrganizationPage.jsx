import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Building2,
  BookOpen,
  Users,
  Award,
  Music,
  Phone,
  Home,
  ChevronRight,
  Settings,
  Sparkles,
  Lock,
  Edit3,
  Search,
  Filter,
  CheckCircle2,
  UserCheck,
  ChevronDown,
  ChevronUp,
  Layers,
  Shield,
  HeartHandshake,
  Download,
  Upload,
  Printer,
  Network,
  LayoutGrid,
  FileJson,
  X,
  AlertCircle,
  RefreshCw,
  User,
  Camera,
  Loader2,
  Trash2,
  Mail,
  MapPin,
  Clock,
  Check
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { DEFAULT_ORGANIZATION_CONTENT } from '../data/defaultSiteContent';
import { uploadFile, readFileAsDataUrl } from '../utils/fileUploadHelper';
import { exportBaganHierarchyPdf } from '../utils/baganPdfExport';
import OrganizationEditorModal from '../components/admin/OrganizationEditorModal';
import BaganPersonaliaEditorModal from '../components/admin/BaganPersonaliaEditorModal';
import CaptchaBox from '../components/common/CaptchaBox';
import ScrollReveal from '../components/common/ScrollReveal';
import { getLeaderInitials } from '../utils/leaderInitials';

// Helper for Majelis colored badges
export function getMajelisBadgeClass(majelis = '') {
  const m = String(majelis).toUpperCase();
  if (m.includes('PALPUNG')) return 'bg-purple-100 text-purple-800 border-purple-200';
  if (m.includes('MAJUBUTHI')) return 'bg-amber-100 text-amber-900 border-amber-300';
  if (m.includes('MAJABUMI') || m.includes('TS')) return 'bg-blue-100 text-blue-800 border-blue-200';
  if (m.includes('MAJUBUMI')) return 'bg-sky-100 text-sky-800 border-sky-200';
  if (m.includes('MAHABUDHI')) return 'bg-emerald-100 text-emerald-900 border-emerald-300';
  if (m.includes('MAPANBUMI')) return 'bg-orange-100 text-orange-900 border-orange-200';
  if (m.includes('MBMI')) return 'bg-rose-100 text-rose-800 border-rose-200';
  if (m.includes('MABGI')) return 'bg-teal-100 text-teal-800 border-teal-200';
  if (m.includes('LKBI')) return 'bg-indigo-100 text-indigo-800 border-indigo-200';
  if (m.includes('MUNI')) return 'bg-yellow-100 text-yellow-900 border-yellow-300';
  if (m.includes('MARTRISIA') || m.includes('MATRISIA') || m.includes('TRIDHARMA')) return 'bg-cyan-100 text-cyan-900 border-cyan-200';
  if (m.includes('MADHATANTRI')) return 'bg-violet-100 text-violet-800 border-violet-200';
  if (m.includes('ZFZ') || m.includes('KASOGATAN')) return 'bg-red-100 text-red-800 border-red-200';
  if (m.includes('PBDNSI')) return 'bg-blue-100 text-blue-900 border-blue-300';
  if (m.includes('FO GUAN SAN')) return 'bg-amber-100 text-amber-900 border-amber-300';
  return 'bg-gray-100 text-gray-700 border-gray-200';
}

export const AVATAR_GRADIENTS = [
  'from-blue-600 to-indigo-700',
  'from-emerald-600 to-teal-700',
  'from-purple-600 to-pink-700',
  'from-amber-600 to-orange-700',
  'from-rose-600 to-red-700',
  'from-cyan-600 to-blue-700',
  'from-indigo-600 to-violet-700',
  'from-teal-600 to-emerald-700'
];

// Komponen Kolom Foto Pengurus dengan Sudut Curve Elegan (rounded-2xl / rounded-3xl)
export function LeaderPhoto({
  src,
  name = '',
  role = '',
  theme = 'red',
  size = 'xl',
  curve,
  fit,
  className = '',
  canUpload = false,
  onUpload,
  isUploading = false,
  showInitials = true
}) {
  const [imgError, setImgError] = useState(false);
  const initials = getLeaderInitials(name);

  // Reset flag error jika src gambar diperbarui
  useEffect(() => {
    setImgError(false);
  }, [src]);

  // Ukuran presisi
  const sizeClasses = {
    xl: 'w-24 h-32 sm:w-32 sm:h-40 md:w-36 md:h-44',
    lg: 'w-20 h-28 sm:w-28 sm:h-36',
    md: 'w-16 h-22 sm:w-20 sm:h-28',
    sm: 'w-12 h-14 sm:w-14 sm:h-16',
    xs: 'w-10 h-11'
  }[size] || 'w-20 h-28';

  // Sudut curve default jika tidak disetel khusus via editor
  const defaultCurve = {
    xl: 'rounded-2xl sm:rounded-3xl',
    lg: 'rounded-2xl sm:rounded-3xl',
    md: 'rounded-2xl',
    sm: 'rounded-xl',
    xs: 'rounded-xl'
  }[size] || 'rounded-2xl';

  const curveClass = curve || defaultCurve;
  const fitClass = fit || 'object-cover object-top';

  const themeClasses = {
    red: {
      border: 'border-red-200/90 hover:border-red-400 shadow-sm',
      bg: 'bg-gradient-to-br from-amber-100/90 via-orange-50 to-red-100/90',
      text: 'text-red-700'
    },
    blue: {
      border: 'border-blue-200/90 hover:border-blue-400 shadow-sm',
      bg: 'bg-gradient-to-br from-blue-100/90 via-indigo-50 to-sky-100/90',
      text: 'text-blue-700'
    },
    amber: {
      border: 'border-amber-300/90 hover:border-amber-400 shadow-sm',
      bg: 'bg-gradient-to-br from-amber-100/90 via-yellow-50 to-orange-100/90',
      text: 'text-amber-800'
    },
    teal: {
      border: 'border-teal-200/90 hover:border-teal-400 shadow-sm',
      bg: 'bg-gradient-to-br from-teal-100/90 via-emerald-50 to-cyan-100/90',
      text: 'text-teal-800'
    },
    indigo: {
      border: 'border-indigo-200/90 hover:border-indigo-400 shadow-sm',
      bg: 'bg-gradient-to-br from-indigo-100/90 via-purple-50 to-blue-100/90',
      text: 'text-indigo-800'
    },
    emerald: {
      border: 'border-emerald-200/90 hover:border-emerald-400 shadow-sm',
      bg: 'bg-gradient-to-br from-emerald-100/90 via-teal-50 to-green-100/90',
      text: 'text-emerald-800'
    },
    sky: {
      border: 'border-sky-200/90 hover:border-sky-400 shadow-sm',
      bg: 'bg-gradient-to-br from-sky-100/90 via-blue-50 to-cyan-100/90',
      text: 'text-sky-800'
    },
    gray: {
      border: 'border-gray-200 hover:border-gray-300 shadow-2xs',
      bg: 'bg-gradient-to-br from-gray-100 via-gray-50 to-slate-100',
      text: 'text-gray-700'
    }
  }[theme] || {
    border: 'border-gray-200 shadow-sm',
    bg: 'bg-gray-50',
    text: 'text-gray-700'
  };

  const hasPhoto = Boolean(src && !imgError);

  return (
    <div
      className={`relative shrink-0 overflow-hidden border-2 ${themeClasses.border} ${themeClasses.bg} ${sizeClasses} ${curveClass} flex items-center justify-center transition-all group shadow-sm ${className}`}
      title={name}
    >
      {hasPhoto ? (
        <img
          src={src}
          alt={name}
          onError={() => setImgError(true)}
          className={`w-full h-full ${fitClass} transition-transform duration-500 group-hover:scale-105`}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-1 sm:p-2 text-center select-none relative">
          {showInitials && size !== 'xs' ? (
            <>
              <div className={`${size === 'sm' ? 'w-6 h-6 text-[10px]' : 'w-9 h-9 sm:w-11 sm:h-11 text-xs sm:text-sm'} rounded-full bg-white/95 shadow-2xs flex items-center justify-center font-black text-gray-800 border border-white/80 shrink-0`}>
                {initials}
              </div>
              <div className="flex items-center justify-center opacity-40 mt-1">
                <User className="w-3.5 h-3.5 text-gray-700" />
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center w-full h-full text-gray-600">
              <User className={`${size === 'xs' || size === 'sm' ? 'w-5 h-5' : 'w-7 h-7'} text-gray-500/90 stroke-[1.8]`} />
            </div>
          )}
          {(size === 'xl' || size === 'lg') && showInitials && (
            <span className="absolute bottom-1 sm:bottom-1.5 inset-x-1.5 text-[8px] sm:text-[9px] font-black uppercase text-center tracking-wider py-0.5 rounded-md bg-white/90 backdrop-blur-xs text-gray-700 shadow-2xs border border-white/70 truncate">
              DPP WALUBI
            </span>
          )}
        </div>
      )}

      {/* Upload Kontrol & Input untuk Administrator */}
      {canUpload && (
        <>
          {/* File Input Asli Menutupi Seluruh Avatar - Bekerja 100% di semua Browser (Safari, Chrome, Firefox, Mobile) */}
          <input
            type="file"
            accept="image/*"
            disabled={isUploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && onUpload) {
                onUpload(file);
              }
              e.target.value = '';
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-30 disabled:cursor-not-allowed"
            title={`Klik untuk mengunggah / mengganti foto ${name || role}`}
          />

          {/* Overlay Visual Interaktif saat Hover */}
          <div
            className={`absolute inset-0 bg-black/60 backdrop-blur-2xs opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity z-20 p-2 text-center pointer-events-none ${
              isUploading ? '!opacity-100' : ''
            }`}
          >
            {isUploading ? (
              <div className="flex flex-col items-center gap-1.5">
                <Loader2 className="w-6 h-6 animate-spin text-amber-300" />
                <span className="text-[10px] font-black text-amber-200 leading-tight">Mengunggah...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1">
                <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center shadow-md">
                  <Camera className="w-4 h-4 text-white" />
                </div>
                <span className="text-[10px] font-black text-white leading-tight">Ganti Foto</span>
                <span className="text-[8px] text-amber-200">Klik di sini</span>
              </div>
            )}
          </div>

          {/* Badge Ikon Kamera Penanda Admin (Selalu Tampak Jelas di Sudut Kanan Atas) */}
          {!isUploading && (
            <div className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white text-red-600 shadow-md flex items-center justify-center pointer-events-none z-20 border border-gray-200">
              <Camera className="w-3.5 h-3.5 text-red-600" />
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function OrganizationPage({ initialSection = 'profil', onNavigate }) {
  const {
    organizationContent,
    updateOrganizationSection,
    importOrganizationContent,
    currentUser,
    isAuthenticated
  } = useAdmin();
  const [activeTab, setActiveTab] = useState(initialSection);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isBaganEditorOpen, setIsBaganEditorOpen] = useState(false);
  const [baganEditorInitialTab, setBaganEditorInitialTab] = useState('pimpinan');
  const [toast, setToast] = useState('');
  const [uploadingLeaderId, setUploadingLeaderId] = useState(null);
  const [uploadingStaffIndex, setUploadingStaffIndex] = useState(null);
  const staffFileInputRefs = useRef({});

  const handleOpenBaganEditor = (tab = 'pimpinan') => {
    setBaganEditorInitialTab(tab);
    setIsBaganEditorOpen(true);
  };

  const handleSaveBaganPersonalia = (updatedStruktur) => {
    if (updateOrganizationSection) {
      updateOrganizationSection('struktur', updatedStruktur);
    }
    showToast('Personalia Hierarki Bagan Struktur Organisasi berhasil diperbarui!');
  };

  // View Mode: 'cards' or 'bagan' (Bagan Hierarki sebagai tampilan resmi default)
  const [viewMode, setViewMode] = useState('bagan');

  // Filtering states for Struktur Organisasi
  const [bidangFilter, setBidangFilter] = useState('all');
  const [bidangSearch, setBidangSearch] = useState('');
  const [bidangMajelis, setBidangMajelis] = useState('all');
  const [wasekjenSearch, setWasekjenSearch] = useState('');

  // Subtab for Dewan
  const [dewanSubTab, setDewanSubTab] = useState('all');

  // Bagan expanded branches state (which bidang branches are open)
  const [expandedBranches, setExpandedBranches] = useState({});

  // PDF Exporting State
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // Deskripsi ringkas resmi untuk pimpinan inti
  const SHORT_LEADER_DESCRIPTIONS = {
    'ketum': 'Memimpin kebijakan organisasi, kemitraan pemerintah, dan hubungan internasional.',
    'waketum': 'Mengkoordinasikan program strategis dan transformasi keumatan.',
    'pelaksana-harian': 'Operasional harian kepengurusan dan pembinaan keagamaan.',
    'wakil-pelaksana-harian': 'Koordinasi operasional harian dan kerja lintas bidang.',
    'sekjen': 'Tata kelola kesekretariatan dan administrasi organisasi.',
    'bendum': 'Pengelolaan anggaran dan perbendaharaan organisasi.',
    'wabendum-1': 'Pencatatan dan tata kelola perbendaharaan.',
    'wabendum-2': 'Administrasi perbendaharaan program keumatan.'
  };

  const getLeaderDescription = (leader, defaultKey) => {
    const raw = (leader?.description || '').trim();
    const fallback = SHORT_LEADER_DESCRIPTIONS[defaultKey] || '';
    if (!raw) return fallback;
    const oldKeywords = [
      'Memimpin dan mengkoordinasikan',
      'transformasi digital keumatan',
      'roda operasional harian',
      'Mendampingi Pelaksana Harian',
      'kesekretariatan jenderal',
      'perbendaharaan, anggaran keuangan'
    ];
    if (defaultKey.startsWith('wabendum') || oldKeywords.some((k) => raw.includes(k))) {
      return fallback;
    }
    return raw;
  };

  // Import Modal State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importFileError, setImportFileError] = useState('');
  const [importPreview, setImportPreview] = useState(null);
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const [captchaError, setCaptchaError] = useState('');
  const fileInputRef = useRef(null);

  const content = organizationContent || DEFAULT_ORGANIZATION_CONTENT;

  const isAdmin = Boolean(isAuthenticated && (currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator'));

  useEffect(() => {
    setActiveTab(initialSection || 'profil');
  }, [initialSection]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const tabs = [
    { id: 'profil', label: 'Profil & Sejarah', icon: Building2 },
    { id: 'adart', label: 'AD / ART', icon: BookOpen },
    { id: 'struktur', label: 'Struktur Organisasi (2025-2030)', icon: Users },
    { id: 'dewan', label: 'Vidyaka Sabha', icon: Award },
    { id: 'himne', label: 'Himne WALUBI', icon: Music },
    { id: 'sekretariat', label: 'Tim Sekretariat', icon: Phone }
  ];

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleQuickLeaderPhotoUpload = async (leaderId, file) => {
    if (!file) return;
    try {
      setUploadingLeaderId(leaderId);
      showToast('Sedang memproses dan mengunggah foto pengurus...');
      const res = await uploadFile(file, 'leaders');

      // Helper pencocokan pimpinan yang akurat berdasarkan id, role, atau nama
      const matchLeader = (l, targetId) => {
        if (!l) return false;
        if (l.id && l.id === targetId) return true;
        const role = (l.role || '').toLowerCase();
        const name = (l.name || '').toLowerCase();
        if (targetId === 'ketum') return role.includes('ketua umum') && !role.includes('wakil');
        if (targetId === 'waketum') return role.includes('wakil ketua') || name.includes('karuna');
        if (targetId === 'pelaksana-harian') return role.includes('pelaksana harian') && !role.includes('wakil');
        if (targetId === 'wakil-pelaksana-harian') return role.includes('wakil pelaksana') || name.includes('jeanne');
        if (targetId === 'sekjen') return role.includes('sekretaris jenderal') || name.includes('kamsai');
        if (targetId === 'bendum') return (role.includes('bendahara umum') && !role.includes('wakil')) || name.includes('kenneth');
        if (targetId === 'wabendum-1' || targetId === 'wabendum-basli') return role.includes('wakil bendahara') && name.includes('basli');
        if (targetId === 'wabendum-2' || targetId === 'wabendum-mellyana') return role.includes('wakil bendahara') && name.includes('mellyana');
        return false;
      };

      const defaultLeaders = DEFAULT_ORGANIZATION_CONTENT.struktur.leaders || [];
      const currentStruktur = content.struktur || DEFAULT_ORGANIZATION_CONTENT.struktur;
      const rawLeaders = Array.isArray(currentStruktur.leaders) && currentStruktur.leaders.length > 0
        ? [...currentStruktur.leaders]
        : [...defaultLeaders];

      // Sinkronkan seluruh default leaders dengan data yang tersimpan
      const currentLeaders = defaultLeaders.map((dl) => {
        const found = rawLeaders.find((cl) => matchLeader(cl, dl.id));
        return found ? { ...dl, ...found, id: dl.id } : dl;
      });

      // Tambahkan anggota kustom jika ada
      rawLeaders.forEach((rl) => {
        if (!currentLeaders.some((cl) => cl.id === rl.id || (cl.role && rl.role && cl.role.toLowerCase() === rl.role.toLowerCase()))) {
          currentLeaders.push(rl);
        }
      });

      // Cari indeks pimpinan yang sedang diunggah
      const idx = currentLeaders.findIndex((l) => matchLeader(l, leaderId));
      if (idx !== -1) {
        currentLeaders[idx] = {
          ...currentLeaders[idx],
          id: leaderId,
          photo: res.url
        };
      } else {
        const dl = defaultLeaders.find((l) => l.id === leaderId) || { id: leaderId };
        currentLeaders.push({
          ...dl,
          photo: res.url
        });
      }

      if (updateOrganizationSection) {
        updateOrganizationSection('struktur', {
          ...currentStruktur,
          leaders: currentLeaders
        });
      }

      showToast('Foto pengurus berhasil diperbarui!');
    } catch (err) {
      console.error('Gagal memperbarui foto pimpinan:', err);
      showToast(`Gagal mengunggah foto: ${err.message || 'Terjadi kesalahan'}`);
    } finally {
      setUploadingLeaderId(null);
    }
  };

  // Upload Foto Staf Sekretariat (langsung klik ruang foto)
  const handleUploadStaffPhoto = async (staffIndex, file) => {
    if (!file) return;
    try {
      setUploadingStaffIndex(staffIndex);
      showToast('Sedang memproses dan mengunggah foto...');

      // 1. Baca sebagai dataUrl persisten
      const dataUrl = await readFileAsDataUrl(file);

      // 2. Coba unggah ke backend /api/upload
      let finalPhotoUrl = dataUrl;
      try {
        const res = await uploadFile(file, 'staff');
        if (res && res.url && res.isServerStored) {
          finalPhotoUrl = res.url;
        }
      } catch (uploadErr) {
        console.warn('Gagal unggah ke server, menggunakan dataUrl lokal:', uploadErr);
      }

      // 3. Update data sekretariat
      const currentSek = content.sekretariat || DEFAULT_ORGANIZATION_CONTENT.sekretariat;
      let rawStaff = Array.isArray(currentSek.staff) && currentSek.staff.length > 0
        ? [...currentSek.staff]
        : [...DEFAULT_ORGANIZATION_CONTENT.sekretariat.staff];

      const hasYoga = rawStaff.some(s => (s?.name || '').toLowerCase().includes('yoga sunjaya'));
      if (!hasYoga) {
        rawStaff.push({ no: rawStaff.length + 1, name: "Yoga Sunjaya", role: "Sekretariat", photo: "" });
      }

      const mansyurItem = rawStaff.find(s => (s?.name || '').toLowerCase().includes('mansyur'));
      if (mansyurItem) {
        rawStaff = rawStaff.filter(s => !((s?.name || '').toLowerCase().includes('mansyur')));
        rawStaff.push(mansyurItem);
      }

      const updatedStaff = rawStaff
        .filter(stf => !((stf?.name || '').toLowerCase().includes('sim hoat')))
        .map((stf, idx) => ({ ...stf, no: idx + 1 }));

      if (updatedStaff[staffIndex]) {
        updatedStaff[staffIndex] = {
          ...updatedStaff[staffIndex],
          photo: finalPhotoUrl
        };
      }

      const updatedSekretariat = {
        ...currentSek,
        staff: updatedStaff
      };

      updateOrganizationSection('sekretariat', updatedSekretariat);
      showToast(`Foto ${updatedStaff[staffIndex]?.name || 'Staf'} berhasil diperbarui!`);
    } catch (err) {
      console.error('Error uploading staff photo:', err);
      alert('Gagal mengunggah foto: ' + err.message);
    } finally {
      setUploadingStaffIndex(null);
    }
  };

  // Hapus foto staf sekretariat
  const handleRemoveStaffPhoto = (staffIndex) => {
    const currentSek = content.sekretariat || DEFAULT_ORGANIZATION_CONTENT.sekretariat;
    let rawStaff = Array.isArray(currentSek.staff) && currentSek.staff.length > 0
      ? [...currentSek.staff]
      : [...DEFAULT_ORGANIZATION_CONTENT.sekretariat.staff];

    const hasYoga = rawStaff.some(s => (s?.name || '').toLowerCase().includes('yoga sunjaya'));
    if (!hasYoga) {
      rawStaff.push({ no: rawStaff.length + 1, name: "Yoga Sunjaya", role: "Sekretariat", photo: "" });
    }

    const mansyurItem = rawStaff.find(s => (s?.name || '').toLowerCase().includes('mansyur'));
    if (mansyurItem) {
      rawStaff = rawStaff.filter(s => !((s?.name || '').toLowerCase().includes('mansyur')));
      rawStaff.push(mansyurItem);
    }

    const updatedStaff = rawStaff
      .filter(stf => !((stf?.name || '').toLowerCase().includes('sim hoat')))
      .map((stf, idx) => ({ ...stf, no: idx + 1 }));

    if (!updatedStaff[staffIndex]) return;

    if (window.confirm(`Hapus foto profil untuk ${updatedStaff[staffIndex].name}?`)) {
      updatedStaff[staffIndex] = {
        ...updatedStaff[staffIndex],
        photo: ''
      };

      updateOrganizationSection('sekretariat', {
        ...currentSek,
        staff: updatedStaff
      });
      showToast(`Foto ${updatedStaff[staffIndex].name} berhasil dihapus.`);
    }
  };

  // Reset Tim Sekretariat ke Data Standar Resmi
  const handleResetSekretariat = () => {
    if (window.confirm('Kembalikan susunan Tim Sekretariat Jenderal DPP WALUBI ke data standar resmi?')) {
      updateOrganizationSection('sekretariat', DEFAULT_ORGANIZATION_CONTENT.sekretariat);
      showToast('Tim Sekretariat berhasil dikembalikan ke standar resmi.');
    }
  };

  const handleQuickWasekjenPhotoUpload = async (wasekjenNo, file) => {
    if (!file) return;
    const targetKey = `wasekjen-${wasekjenNo}`;
    try {
      setUploadingLeaderId(targetKey);
      showToast(`Sedang mengunggah foto Wasekjen No. ${wasekjenNo}...`);
      const res = await uploadFile(file, 'leaders');

      const defaultWasekjen = DEFAULT_ORGANIZATION_CONTENT.struktur.wasekjen || [];
      const currentStruktur = content.struktur || DEFAULT_ORGANIZATION_CONTENT.struktur;
      const rawWasekjen = Array.isArray(currentStruktur.wasekjen) && currentStruktur.wasekjen.length > 0
        ? currentStruktur.wasekjen
        : defaultWasekjen;

      const mergedWasekjen = defaultWasekjen.map((dw, idx) => {
        const found = rawWasekjen.find(rw => (rw.no || (idx + 1)) === (dw.no || (idx + 1)));
        const base = found ? { ...dw, ...found } : { ...dw };
        if ((base.no || (idx + 1)) === wasekjenNo) {
          return { ...base, photo: res.url };
        }
        return base;
      });

      if (updateOrganizationSection) {
        updateOrganizationSection('struktur', {
          ...currentStruktur,
          wasekjen: mergedWasekjen
        });
      }

      showToast(`Foto Wasekjen No. ${wasekjenNo} berhasil diperbarui!`);
    } catch (err) {
      console.error('Gagal memperbarui foto wasekjen:', err);
      showToast(`Gagal mengunggah foto: ${err.message || 'Terjadi kesalahan'}`);
    } finally {
      setUploadingLeaderId(null);
    }
  };

  // Safe data extraction with fallbacks to 2025-2030 structure
  const strukturData = content.struktur || DEFAULT_ORGANIZATION_CONTENT.struktur;
  const dewanData = content.dewan || DEFAULT_ORGANIZATION_CONTENT.dewan;

  const leaders = strukturData.leaders?.length ? strukturData.leaders : DEFAULT_ORGANIZATION_CONTENT.struktur.leaders;
  const wasekjenList = strukturData.wasekjen?.length ? strukturData.wasekjen : DEFAULT_ORGANIZATION_CONTENT.struktur.wasekjen;
  const bidangList = strukturData.bidang?.length ? strukturData.bidang : DEFAULT_ORGANIZATION_CONTENT.struktur.bidang;

  // Resolusi pimpinan inti terstruktur
  const ketum = leaders.find(l => l.id === 'ketum' || ((l.role || '').toLowerCase().includes('ketua umum') && !(l.role || '').toLowerCase().includes('wakil'))) || leaders[0] || {};
  const waketum = leaders.find(l => l.id === 'waketum' || (l.role || '').toLowerCase().includes('wakil ketua')) || leaders[1] || {};
  const pelaksanaHarian = leaders.find(l => l.id === 'pelaksana-harian' || ((l.role || '').toLowerCase().includes('pelaksana harian') && !(l.role || '').toLowerCase().includes('wakil'))) || leaders[2] || {};
  const wakilPelaksanaHarian = leaders.find(l => l.id === 'wakil-pelaksana-harian' || (l.role || '').toLowerCase().includes('wakil pelaksana')) || leaders[3] || {};
  const sekjen = leaders.find(l => l.id === 'sekjen' || (l.role || '').toLowerCase().includes('sekretaris jenderal')) || leaders[4] || {};
  const bendum = leaders.find(l => l.id === 'bendum' || ((l.role || '').toLowerCase().includes('bendahara umum') && !(l.role || '').toLowerCase().includes('wakil'))) || leaders[5] || {};
  const defaultWabendumBasli = DEFAULT_ORGANIZATION_CONTENT.struktur.leaders.find(l => (l.name || '').toLowerCase().includes('basli')) || {
    id: 'wabendum-1',
    role: 'Wakil Bendahara Umum',
    name: 'Basli Khoo, S.E. (PALPUNG)',
    description: 'Pencatatan dan tata kelola perbendaharaan.'
  };
  const defaultWabendumMellyana = DEFAULT_ORGANIZATION_CONTENT.struktur.leaders.find(l => (l.name || '').toLowerCase().includes('mellyana')) || {
    id: 'wabendum-2',
    role: 'Wakil Bendahara Umum',
    name: 'Mellyana Handoko (PALPUNG)',
    description: 'Administrasi perbendaharaan program keumatan.'
  };

  const wabendum1 = leaders.find(l => (l.name || '').toLowerCase().includes('basli')) || defaultWabendumBasli;
  const wabendum2 = leaders.find(l => (l.name || '').toLowerCase().includes('mellyana')) || defaultWabendumMellyana;

  const vidyakaSabhaList = dewanData.vidyakaSabha?.length ? dewanData.vidyakaSabha : DEFAULT_ORGANIZATION_CONTENT.dewan.vidyakaSabha;
  const kehormatanList = dewanData.kehormatan?.length ? dewanData.kehormatan : DEFAULT_ORGANIZATION_CONTENT.dewan.kehormatan;
  const pengawasList = dewanData.pengawas?.length ? dewanData.pengawas : DEFAULT_ORGANIZATION_CONTENT.dewan.pengawas;
  const penyantunList = dewanData.penyantun?.length ? dewanData.penyantun : DEFAULT_ORGANIZATION_CONTENT.dewan.penyantun;

  // Flattened bidang members
  const allBidangMembers = useMemo(() => {
    const list = [];
    (bidangList || []).forEach((b) => {
      (b.members || []).forEach((m) => {
        list.push({
          ...m,
          bidangId: b.id,
          bidangNumber: b.number,
          bidangTitle: b.title,
          bidangShortName: b.shortName
        });
      });
    });
    return list;
  }, [bidangList]);

  // Unique Majelis list from bidang members & wasekjen
  const availableMajelisList = useMemo(() => {
    const set = new Set();
    allBidangMembers.forEach((m) => {
      if (m.majelis) set.add(m.majelis.trim());
    });
    wasekjenList.forEach((w) => {
      if (w.majelis) set.add(w.majelis.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allBidangMembers, wasekjenList]);

  // Daftar resmi 14 Wakil Sekretaris Jenderal berdasarkan lampiran Struktur Organisasi DPP WALUBI
  const OFFICIAL_WASEKJEN_LEFT = [
    { name: 'Yandi, S.Ag., M.L.AP., M.Sos.', majelis: 'Mapanbumi' },
    { name: 'Rusidi, S.Ag., M.Pd.', majelis: 'Majubuthi' },
    { name: 'Lili Djayadi', majelis: 'Majubumi' },
    { name: 'Willy Wibowo', majelis: 'Majabumi TS' },
    { name: 'Budiharto Hasbun, S.E., M.M.', majelis: 'Mahabudhi' },
    { name: 'Lama Rama Santoso', majelis: 'MUNI' },
    { name: 'Gunawan Putra Wirawan', majelis: 'Martrisia Agung' }
  ];

  const OFFICIAL_WASEKJEN_RIGHT = [
    { name: 'Agus Jaya', majelis: 'MBMI' },
    { name: 'Herry, S.E.', majelis: 'MABGI' },
    { name: 'Suprionoto Wijaya, S.H., M.Kn.', majelis: 'LKBI' },
    { name: 'Yusuf Sumartha', majelis: 'ZFZ Kasogatan' },
    { name: 'Lama Konchok', majelis: 'Palpung' },
    { name: 'Mulyadi, S.Pd.', majelis: 'Madhatantri' },
    { name: 'Arya Prasetya', majelis: 'PBDNSI' }
  ];

  // Judul resmi 12 Koordinator Bidang sesuai bagan
  const BIDANG_OFFICIAL_TITLES = {
    'I': 'Pendidikan Agama Buddha & Pelatihan Tenaga Guru',
    'II': 'Pengamalan Agama Buddha',
    'III': 'Publikasi Agama Buddha',
    'IV': 'Sosial Budaya & Hukum',
    'V': 'Organisasi Pusat & Daerah',
    'VI': 'Penelitian & Pengembangan',
    'VII': 'Kepedulian Sosial, Kerja Nyata & Kesehatan',
    'VIII': 'Moral & Generasi Muda',
    'IX': 'Wanita Buddhis WALUBI',
    'X': 'Urusan Luar Negeri',
    'XI': 'Seni Budaya',
    'XII': 'Upacara Keagamaan Buddha'
  };

  // Wasekjen 2-column split matching hierarchical bagan structure (Fully dynamic from wasekjenList)
  const wasekjenCol1 = useMemo(() => {
    if (Array.isArray(wasekjenList) && wasekjenList.length > 0) {
      const half = Math.ceil(wasekjenList.length / 2);
      return wasekjenList.slice(0, half);
    }
    return OFFICIAL_WASEKJEN_LEFT;
  }, [wasekjenList]);

  const wasekjenCol2 = useMemo(() => {
    if (Array.isArray(wasekjenList) && wasekjenList.length > 0) {
      const half = Math.ceil(wasekjenList.length / 2);
      return wasekjenList.slice(half);
    }
    return OFFICIAL_WASEKJEN_RIGHT;
  }, [wasekjenList]);

  // Daftar Wakil Bendahara Umum (Dinamis dari strukturData.wabendum)
  const wabendumList = useMemo(() => {
    if (Array.isArray(strukturData.wabendum) && strukturData.wabendum.length > 0) {
      return strukturData.wabendum;
    }
    return [
      { id: 'wabendum-1', name: wabendum1?.name || 'Basli Kho, S.E. (PALPUNG)', majelis: 'PALPUNG' },
      { id: 'wabendum-2', name: wabendum2?.name || 'Mellyana Handoko (PALPUNG)', majelis: 'PALPUNG' }
    ];
  }, [strukturData.wabendum, wabendum1, wabendum2]);

  // Perangkat Organisasi (4 Dewan Puncak)
  const perangkatOrganisasi = useMemo(() => {
    const def = {
      vidyakaSabha: { title: 'VIDYAKA SABHA', subtitle: 'Dewan Rohaniwan', desc: 'Unsur Pembinaan Spritual' },
      kehormatan: { title: 'DEWAN KEHORMATAN', subtitle: 'Pertimbangan Etika', desc: 'Penasihat Kebijakan' },
      pengawas: { title: 'DEWAN PENGAWAS', subtitle: 'Pemeriksaan Organisasi', desc: 'Pengawasan Kinerja' },
      penyantun: { title: 'DEWAN PENYANTUN', subtitle: 'Dukungan & Pelindung', desc: 'Dukungan Moral & Material' }
    };
    return { ...def, ...(strukturData.perangkat || {}) };
  }, [strukturData.perangkat]);

  const remainingWasekjen = useMemo(() => {
    return wasekjenList.filter(
      (w) => !wasekjenCol1.some((c) => (c.name || '').toLowerCase() === (w.name || '').toLowerCase()) &&
             !wasekjenCol2.some((c) => (c.name || '').toLowerCase() === (w.name || '').toLowerCase())
    );
  }, [wasekjenList, wasekjenCol1, wasekjenCol2]);

  // Filtered bidang members
  const filteredBidangMembers = useMemo(() => {
    return allBidangMembers.filter((item) => {
      if (bidangFilter !== 'all' && item.bidangId !== bidangFilter) {
        return false;
      }
      if (bidangMajelis !== 'all' && item.majelis?.toLowerCase() !== bidangMajelis.toLowerCase()) {
        return false;
      }
      if (bidangSearch.trim()) {
        const q = bidangSearch.toLowerCase().trim();
        const matchName = item.name?.toLowerCase().includes(q);
        const matchMajelis = item.majelis?.toLowerCase().includes(q);
        const matchBidang = item.bidangTitle?.toLowerCase().includes(q);
        if (!matchName && !matchMajelis && !matchBidang) return false;
      }
      return true;
    });
  }, [allBidangMembers, bidangFilter, bidangMajelis, bidangSearch]);

  // Filtered wasekjen list
  const filteredWasekjen = useMemo(() => {
    if (!wasekjenSearch.trim()) return wasekjenList;
    const q = wasekjenSearch.toLowerCase().trim();
    return wasekjenList.filter((w) =>
      w.name?.toLowerCase().includes(q) || w.majelis?.toLowerCase().includes(q)
    );
  }, [wasekjenList, wasekjenSearch]);

  // Toggle single branch in Bagan
  const toggleBranch = (id) => {
    setExpandedBranches(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Expand or collapse all branches in Bagan
  const toggleAllBranches = (expand) => {
    const next = {};
    bidangList.forEach(b => {
      next[b.id] = expand;
    });
    setExpandedBranches(next);
  };

  // Export JSON Handler
  const handleExportJson = () => {
    try {
      const exportPayload = {
        metadata: {
          organization: 'Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (WALUBI)',
          period: 'Masa Bakti 2025 - 2030',
          exportedAt: new Date().toISOString(),
          exportedBy: currentUser?.name || 'Administrator',
          version: '2025-2030-v2'
        },
        struktur: strukturData,
        dewan: dewanData,
        profil: content.profil,
        adart: content.adart,
        himne: content.himne,
        sekretariat: content.sekretariat
      };

      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `struktur_organisasi_walubi_2025_2030_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      showToast('Struktur Organisasi WALUBI 2025-2030 berhasil diekspor ke file JSON!');
    } catch (e) {
      alert('Gagal mengekspor data: ' + e.message);
    }
  };

  // File Upload Handler for Import
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportFileError('');
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Format JSON tidak valid.');
        }

        setImportJsonText(JSON.stringify(parsed, null, 2));
        setImportPreview({
          leadersCount: parsed.struktur?.leaders?.length || 0,
          wasekjenCount: parsed.struktur?.wasekjen?.length || 0,
          bidangCount: parsed.struktur?.bidang?.length || 0,
          vidyakaCount: parsed.dewan?.vidyakaSabha?.length || 0,
          period: parsed.metadata?.period || parsed.struktur?.subtitle || '2025 - 2030'
        });
      } catch (err) {
        setImportFileError('Gagal memproses berkas JSON: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  // Execute Import
  const handleExecuteImport = (e) => {
    e.preventDefault();
    if (!isAdmin) {
      alert('Akses ditolak: Menu impor hanya dapat diakses oleh Administrator.');
      return;
    }

    if (!isCaptchaValid) {
      setCaptchaError('Mohon selesaikan verifikasi captcha keamanan sebelum mengimpor.');
      return;
    }

    try {
      const parsedData = JSON.parse(importJsonText);
      importOrganizationContent(parsedData);
      showToast('Struktur Organisasi berhasil diperbarui melalui berkas impor!');
      setIsImportModalOpen(false);
      setImportJsonText('');
      setImportPreview(null);
    } catch (err) {
      setImportFileError('Gagal menerapkan data impor: ' + err.message);
    }
  };

  // Cetak khusus bidang Hierarki Bagan Struktur Organisasi DPP WALUBI
  const handlePrintBagan = () => {
    const element = document.getElementById('hierarki-bagan-print-area');
    if (!element) {
      window.print();
      return;
    }

    const printFrame = document.createElement('iframe');
    printFrame.name = 'printFrame';
    printFrame.style.position = 'fixed';
    printFrame.style.top = '-9999px';
    printFrame.style.left = '-9999px';
    printFrame.style.width = '1200px';
    printFrame.style.height = '900px';
    document.body.appendChild(printFrame);

    const frameDoc = printFrame.contentWindow.document;
    frameDoc.open();
    frameDoc.write('<!DOCTYPE html><html><head><title>Hierarki Bagan Struktur Organisasi DPP WALUBI 2025-2030</title>');

    document.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
      frameDoc.write(node.outerHTML);
    });

    frameDoc.write(`
      <style>
        @page {
          size: landscape;
          margin: 8mm;
        }
        * {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        body {
          background: #ffffff !important;
          margin: 0 !important;
          padding: 10px !important;
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        #hierarki-bagan-print-area {
          border: none !important;
          box-shadow: none !important;
          background: transparent !important;
          width: 100% !important;
          max-width: 100% !important;
          margin: 0 auto !important;
          overflow: visible !important;
          padding: 0 !important;
        }
      </style>
    `);
    frameDoc.write('</head><body>');
    frameDoc.write(element.outerHTML);
    frameDoc.write('</body></html>');
    frameDoc.close();

    setTimeout(() => {
      try {
        printFrame.contentWindow.focus();
        printFrame.contentWindow.print();
      } catch (err) {
        console.warn('Iframe print error, falling back to window.print():', err);
        window.print();
      } finally {
        setTimeout(() => {
          if (document.body.contains(printFrame)) {
            document.body.removeChild(printFrame);
          }
        }, 3000);
      }
    }, 400);
  };

  // Unduh Hierarki Bagan Struktur Organisasi DPP WALUBI dalam bentuk PDF
  const handleDownloadPdf = async () => {
    const candidates = Array.from(document.querySelectorAll('#hierarki-bagan-print-area'));
    const element = candidates.find((el) => el.offsetParent !== null) || document.getElementById('hierarki-bagan-print-area');
    if (!element) {
      alert('Elemen bagan tidak ditemukan.');
      return;
    }

    setIsExportingPdf(true);
    showToast('Sedang memproses dokumen PDF Hierarki Bagan...');
    try {
      await exportBaganHierarchyPdf(
        element,
        'Hierarki_Bagan_Struktur_Organisasi_DPP_WALUBI_2025-2030.pdf'
      );
      showToast('Berkas PDF Hierarki Bagan berhasil diunduh!');
    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('Gagal mengunduh PDF secara otomatis. Silakan gunakan tombol "Cetak Bagan" dan pilih tujuan "Simpan sebagai PDF".');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      
      {/* 1. Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 font-medium no-print">
        <button
          onClick={() => onNavigate('home')}
          className="hover:text-red-600 flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Beranda</span>
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-gray-700 font-bold">Tentang Organisasi</span>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-red-600 font-bold uppercase">{activeTab}</span>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 animate-in slide-in-from-top-2 duration-200 shadow-sm">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 2. Page Header Banner (Hanya Tampil pada Mode Admin, Disembunyikan untuk Pengunjung) */}
      {isAdmin && (
        <ScrollReveal direction="up" delay={40}>
          <div className="bg-gradient-to-r from-[#163a83] to-[#0f2352] text-white p-8 sm:p-10 rounded-3xl shadow-md space-y-4 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-red-600 text-white inline-block">
                    DPP WALUBI
                  </span>
                  <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-amber-400 text-gray-950 inline-block shadow-xs">
                    Masa Bakti 2025 - 2030
                  </span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                  Perwakilan Umat Buddha Indonesia
                </h1>
                <p className="text-xs sm:text-sm text-blue-100 max-w-2xl font-normal leading-relaxed">
                  Wadah kebersamaan organisasi umat Buddha Indonesia yang berlandaskan Pancasila, UUD 1945, dan Kitab Suci Tipitaka Sang Buddha.
                </p>
              </div>

              {/* Action Toolbar */}
              <div className="shrink-0 flex flex-wrap items-center gap-2">
                {/* Export JSON Button */}
                <button
                  onClick={handleExportJson}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                  title="Ekspor seluruh struktur organisasi ke berkas JSON"
                >
                  <Download className="w-3.5 h-3.5 text-amber-300" />
                  <span>Ekspor JSON</span>
                </button>

                {/* Import JSON Button */}
                <button
                  onClick={() => setIsImportModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold border border-emerald-500 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                  title="Impor struktur organisasi dari berkas JSON"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Impor JSON</span>
                </button>

                {/* Admin edit button */}
                <button
                  onClick={() => setIsEditorOpen(true)}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                  title="Edit materi organisasi"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Materi</span>
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* 3. Section Tabs */}
      <ScrollReveal direction="up" delay={50}>
        <div className="bg-white p-2 rounded-2xl border border-gray-200 shadow-2xs flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 sm:overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </ScrollReveal>

      {/* 4. Section Content */}
      <ScrollReveal direction="up" delay={60}>
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-10 shadow-xs space-y-8 text-gray-700 leading-relaxed text-sm">
        
        {/* SECTION: PROFIL & SEJARAH */}
        {activeTab === 'profil' && (
          <div className="space-y-8">

            {/* ── Hero Intro ── */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 space-y-3">
              <span className="text-xs font-bold text-red-600 uppercase tracking-wider">
                {content.profil?.tagline || 'Profil & Sejarah WALUBI'}
              </span>
              <h2 className="text-2xl font-black text-gray-900">
                {content.profil?.title || 'Perwakilan Umat Buddha Indonesia (WALUBI)'}
              </h2>
              <p className="text-gray-700 leading-relaxed font-normal">
                {content.profil?.overview}
              </p>
              {content.profil?.identity?.founded && (
                <div className="flex flex-wrap gap-4 pt-1 text-xs text-red-700 font-bold">
                  <span>📅 Didirikan: {content.profil.identity.founded}</span>
                  {content.profil?.identity?.period && <span>🗓️ {content.profil.identity.period}</span>}
                </div>
              )}
            </div>

            {/* ── Identitas Resmi ── */}
            <div className="p-6 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
              <h3 className="font-bold text-gray-900">Identitas Resmi Organisasi</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                <div><strong className="text-gray-900">Nama Organisasi:</strong> {content.profil?.identity?.name}</div>
                <div><strong className="text-gray-900">Sifat:</strong> {content.profil?.identity?.nature}</div>
                <div><strong className="text-gray-900">Landasan:</strong> {content.profil?.identity?.basis}</div>
                <div><strong className="text-gray-900">Sekretariat:</strong> {content.profil?.identity?.secretariat}</div>
                {content.profil?.identity?.founded && <div><strong className="text-gray-900">Didirikan:</strong> {content.profil.identity.founded}</div>}
                {content.profil?.identity?.period && <div><strong className="text-gray-900">Masa Bakti:</strong> {content.profil.identity.period}</div>}
              </div>
            </div>

            {/* ── Sections: Materi Lengkap ── */}
            {(content.profil?.sections || []).map((sec) => (
              <div key={sec.id} className="rounded-2xl border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-red-600 to-red-700">
                  <h3 className="font-extrabold text-white text-base">{sec.title}</h3>
                </div>
                <div className="p-6 space-y-4 text-sm text-gray-700 leading-relaxed">

                  {/* Konten teks utama */}
                  {sec.content && sec.content.split('\n\n').map((para, i) => (
                    <p key={i} className="font-normal">{para}</p>
                  ))}

                  {/* Nilai-nilai (landasan) */}
                  {sec.values && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      {sec.values.map((v, i) => (
                        <div key={i} className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                          <p className="font-extrabold text-amber-900 text-xs mb-1">{v.term}</p>
                          <p className="text-xs text-amber-800 font-normal leading-relaxed">{v.desc}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Bentuk, Sifat, Fungsi */}
                  {sec.bentuk && <div className="p-4 rounded-xl bg-blue-50 border border-blue-200"><p className="text-xs font-black text-blue-800 mb-1">Bentuk Organisasi</p><p className="text-xs text-blue-900 font-normal">{sec.bentuk}</p></div>}
                  {sec.sifat && <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200"><p className="text-xs font-black text-emerald-800 mb-1">Sifat Organisasi</p><p className="text-xs text-emerald-900 font-normal">{sec.sifat}</p></div>}
                  {sec.functions && (
                    <ol className="space-y-3 list-none">
                      {sec.functions.map((f) => (
                        <li key={f.no} className="flex gap-3">
                          <span className="shrink-0 w-6 h-6 rounded-full bg-red-600 text-white text-xs font-black flex items-center justify-center">{f.no}</span>
                          <div><p className="font-bold text-gray-900 text-xs">{f.title}</p><p className="text-xs text-gray-600 font-normal">{f.desc}</p></div>
                        </li>
                      ))}
                    </ol>
                  )}

                  {/* Tujuan */}
                  {sec.goals && (
                    <div className="space-y-2">
                      <p className="text-xs font-black text-gray-800">Arah Utama:</p>
                      <ul className="space-y-1.5 pl-4 list-disc text-xs text-gray-700">
                        {sec.goals.map((g, i) => <li key={i} className="font-normal">{g}</li>)}
                      </ul>
                    </div>
                  )}
                  {sec.efforts && (
                    <div className="space-y-2">
                      <p className="text-xs font-black text-gray-800">Upaya yang Difasilitasi:</p>
                      <ul className="space-y-1.5 pl-4 list-disc text-xs text-gray-700">
                        {sec.efforts.map((e, i) => <li key={i} className="font-normal">{e}</li>)}
                      </ul>
                    </div>
                  )}

                  {/* Keanggotaan */}
                  {sec.requirements && (
                    <div className="space-y-2">
                      <p className="text-xs font-black text-gray-800">Persyaratan Keanggotaan Majelis Agama Buddha:</p>
                      <ul className="space-y-1.5 pl-4 list-disc text-xs text-gray-700">
                        {sec.requirements.map((r, i) => <li key={i} className="font-normal">{r}</li>)}
                      </ul>
                    </div>
                  )}
                  {sec.rights && <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-xs text-green-900"><strong>Hak Anggota:</strong> {sec.rights}</div>}
                  {sec.obligations && <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-xs text-orange-900"><strong>Kewajiban Anggota:</strong> {sec.obligations}</div>}

                  {/* Jenjang Organisasi */}
                  {sec.levels && (
                    <div className="space-y-2">
                      {sec.levels.map((l, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200">
                          <span className="shrink-0 w-6 h-6 rounded-full bg-red-100 text-red-700 text-[10px] font-black flex items-center justify-center">{i + 1}</span>
                          <div><p className="text-xs font-black text-gray-900">{l.level}</p><p className="text-[11px] text-gray-500 font-normal">{l.desc}</p></div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Perangkat Organisasi */}
                  {sec.devices && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border-collapse">
                        <thead>
                          <tr className="bg-red-600 text-white">
                            <th className="text-left px-4 py-2.5 font-black w-1/3">Unsur Organisasi</th>
                            <th className="text-left px-4 py-2.5 font-black">Peran berdasarkan AD/ART</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sec.devices.map((d, i) => (
                            <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                              <td className="px-4 py-3 font-bold text-gray-900 align-top border-b border-gray-100">{d.name}</td>
                              <td className="px-4 py-3 text-gray-700 font-normal leading-relaxed align-top border-b border-gray-100">{d.role}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Non-intervensi */}
                  {sec.commitments && (
                    <div className="space-y-2">
                      <p className="text-xs font-black text-gray-800">Setiap anggota WALUBI diharapkan:</p>
                      <ul className="space-y-1.5 pl-4 list-disc text-xs text-gray-700">
                        {sec.commitments.map((c, i) => <li key={i} className="font-normal">{c}</li>)}
                      </ul>
                    </div>
                  )}

                  {/* Dharma */}
                  {sec.dharmaAgama && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                        <p className="text-xs font-black text-amber-800 mb-1.5">☸ Dharma Agama</p>
                        <p className="text-xs text-amber-900 font-normal leading-relaxed">{sec.dharmaAgama}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                        <p className="text-xs font-black text-blue-800 mb-1.5">🏛️ Dharma Negara</p>
                        <p className="text-xs text-blue-900 font-normal leading-relaxed">{sec.dharmaNegara}</p>
                      </div>
                    </div>
                  )}

                  {/* Catatan / note */}
                  {sec.note && (
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 font-normal italic">
                      {sec.note}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* ── Visi & Misi (tetap ditampilkan) ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
                <h3 className="font-extrabold text-base text-red-600">Visi WALUBI</h3>
                <p className="text-gray-600 leading-relaxed font-normal">
                  {content.profil?.vision}
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
                <h3 className="font-extrabold text-base text-red-600">Misi WALUBI</h3>
                <ul className="space-y-2 text-gray-600 text-xs sm:text-sm list-disc pl-4 font-normal">
                  {content.profil?.mission?.map((m, idx) => (
                    <li key={idx}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* ── Penutup ── */}
            {content.profil?.closing && (
              <div className="p-6 rounded-2xl bg-gradient-to-br from-gray-900 to-red-950 text-white space-y-2">
                <p className="text-xs font-black uppercase tracking-wider text-red-300">Penutup</p>
                <p className="text-sm leading-relaxed font-normal text-gray-200">{content.profil.closing}</p>
                <p className="text-[10px] text-gray-400 pt-2">Mengacu AD/ART WALUBI Masa Bakti 2025–2030</p>
              </div>
            )}

          </div>
        )}

        {/* SECTION: AD / ART */}
        {activeTab === 'adart' && (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-extrabold text-gray-900">
                {content.adart?.title || 'Pokok-Pokok Anggaran Dasar & Anggaran Rumah Tangga (AD/ART)'}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {content.adart?.subtitle || 'Ketetapan Musyawarah Nasional DPP WALUBI'}
              </p>
            </div>

            <div className="space-y-4">
              {content.adart?.chapters?.map((ch, idx) => (
                <div key={ch.id || idx} className="p-5 rounded-2xl border border-gray-200 bg-gray-50/50">
                  <h3 className="font-bold text-red-600 text-base mb-1">{ch.chapter}</h3>
                  <p className="text-xs text-gray-600 font-normal leading-relaxed">
                    {ch.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION: STRUKTUR ORGANISASI (MASA BAKTI 2025 - 2030) */}
        {activeTab === 'struktur' && (
          <div className="space-y-8">
            {/* Header, Subtitle & View Switcher */}
            <div className="border-b border-gray-200 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    Resmi Masa Bakti 2025 - 2030
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                    DPP WALUBI
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                  {strukturData.title || 'Pengurus Pusat Perwakilan Umat Buddha Indonesia (WALUBI)'}
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium">
                  {strukturData.subtitle || 'Masa Bakti Tahun 2025 - 2030'}
                </p>
              </div>

              {/* View Switcher: Card View vs Bagan View */}
              <div className="flex items-center gap-2 bg-gray-100 p-1.5 rounded-2xl shrink-0">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewMode === 'cards'
                      ? 'bg-white text-gray-900 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-red-600" />
                  <span>Tampilan Kartu</span>
                </button>
                <button
                  onClick={() => setViewMode('bagan')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewMode === 'bagan'
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Network className="w-3.5 h-3.5" />
                  <span>Tampilan Bagan (Org Chart)</span>
                </button>
              </div>
            </div>

            {/* ============================================================== */}
            {/* VIEW MODE 1: BAGAN ORGANISASI INTERAKTIF (ORG CHART VIEW)     */}
            {/* ============================================================== */}
            {viewMode === 'bagan' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                {/* Bagan Controls Bar */}
                <div id="bagan-controls-bar" className="p-4 bg-gray-50 rounded-2xl border border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs no-print">
                  <div className="flex items-center gap-2 text-gray-700 font-bold">
                    <Network className="w-4 h-4 text-red-600" />
                    <span>Hierarki Bagan Struktur Organisasi DPP WALUBI</span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {isAdmin && (
                      <button
                        onClick={() => handleOpenBaganEditor('pimpinan')}
                        className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-all active:scale-95"
                        title="Edit personalia seluruh bagian dalam Hierarki Bagan Struktur Organisasi DPP WALUBI"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Personalia Bagan</span>
                      </button>
                    )}
                    <button
                      onClick={() => toggleAllBranches(true)}
                      aria-label="Buka semua 12 bidang kepengurusan"
                      className="px-3 py-1.5 bg-white hover:bg-gray-100 border border-gray-200 rounded-xl font-bold text-gray-700 cursor-pointer shadow-2xs transition-all active:scale-95"
                    >
                      + Buka Semua 12 Bidang
                    </button>
                    <button
                      onClick={() => toggleAllBranches(false)}
                      aria-label="Tutup semua bidang kepengurusan"
                      className="px-3 py-1.5 bg-white hover:bg-gray-100 border border-gray-200 rounded-xl font-bold text-gray-700 cursor-pointer shadow-2xs transition-all active:scale-95"
                    >
                      - Tutup Semua Bidang
                    </button>
                    <button
                      onClick={handlePrintBagan}
                      aria-label="Cetak khusus bidang Hierarki Bagan Struktur Organisasi DPP WALUBI"
                      className="px-3 py-1.5 bg-white hover:bg-gray-100 border border-gray-200 rounded-xl font-bold text-gray-700 flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all active:scale-95"
                      title="Cetak khusus bidang Hierarki Bagan Struktur Organisasi DPP WALUBI"
                    >
                      <Printer className="w-3.5 h-3.5 text-gray-600" />
                      <span>Cetak Bagan</span>
                    </button>
                    <button
                      onClick={handleDownloadPdf}
                      disabled={isExportingPdf}
                      aria-label="Unduh Hierarki Bagan Struktur Organisasi DPP WALUBI dalam bentuk PDF"
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all active:scale-95 disabled:opacity-60 disabled:cursor-wait"
                      title="Unduh Hierarki Bagan Struktur Organisasi DPP WALUBI dalam bentuk PDF"
                    >
                      {isExportingPdf ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Menyiapkan PDF...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          <span>Unduh PDF</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Tree Diagram Container - Tampil Penuh 100% Tanpa Perlu Geser Kiri-Kanan */}
                <div id="hierarki-bagan-print-area" className="w-full p-3 sm:p-6 lg:p-8 bg-gradient-to-b from-slate-50/90 via-white to-slate-50/60 rounded-3xl border border-gray-200/90 shadow-sm print:overflow-visible print:border-none print:shadow-none print:p-0 print:bg-white">
                  <div className="w-full max-w-6xl mx-auto flex flex-col items-center space-y-6">

                    {/* Official Diagram Header Banner */}
                    <div className="text-center space-y-2 pb-1 w-full">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-[11px] font-black uppercase tracking-wider shadow-2xs">
                        <Sparkles className="w-3.5 h-3.5 text-red-600 shrink-0" />
                        <span>Bagan Hirarki Kepengurusan Resmi DPP WALUBI</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-blue-950 tracking-wide uppercase">
                        STRUKTUR ORGANISASI DPP WALUBI
                      </h3>
                      <p className="text-xs sm:text-sm font-bold text-gray-600 uppercase tracking-wider">
                        MASA BAKTI 2025–2030 <span className="font-normal text-gray-300">|</span> Berdasarkan AD/ART & Ketetapan Munas DPP WALUBI
                      </p>

                      {/* Legenda Garis Struktur & Garis Komando Resmi */}
                      <div className="pt-2 w-full max-w-3xl mx-auto">
                        <div className="bg-white/95 rounded-2xl border border-gray-200/90 shadow-2xs p-2.5 sm:p-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] text-gray-700 font-semibold no-print">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-1 bg-gradient-to-r from-red-600 to-blue-600 rounded-full inline-block shadow-2xs"></span>
                            <span className="font-black text-gray-900">Garis Komando / Instruksi</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-0.5 border-t-2 border-dashed border-purple-500 inline-block"></span>
                            <span className="font-black text-purple-900">Garis Pembinaan & Pertimbangan</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-1 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full inline-block shadow-2xs"></span>
                            <span className="font-black text-emerald-900">Garis Koordinasi Pelaksana</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* ======================================================== */}
                    {/* BAGIAN 1: PERANGKAT ORGANISASI WALUBI (4 KOTAK)           */}
                    {/* ======================================================== */}
                    <div className="w-full space-y-2.5">
                      <div className="text-center">
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200 text-[10px] font-black uppercase tracking-wider inline-block">
                          Unsur Pembinaan, Pertimbangan & Pengawasan
                        </span>
                        <div className="flex items-center justify-center gap-2 mt-1">
                          <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-blue-950">
                            PERANGKAT ORGANISASI WALUBI
                          </h4>
                          {isAdmin && (
                            <button
                              onClick={() => handleOpenBaganEditor('perangkat')}
                              className="px-2 py-0.5 rounded-md bg-purple-100 hover:bg-purple-200 text-purple-800 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                              title="Edit Perangkat Organisasi"
                            >
                              <Edit3 className="w-2.5 h-2.5" />
                              <span>Edit</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 4 Kotak Perangkat Organisasi (Grid 2 kolom di mobile, 4 kolom di layar sedang/besar) */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3.5 w-full">
                        {/* 1. Vidyaka Sabha (Gold/Amber) */}
                        <div className="p-3 sm:p-4 bg-gradient-to-b from-amber-50/60 to-white rounded-2xl border-2 border-amber-400 text-center shadow-xs hover:border-amber-500 transition-all flex flex-col items-center justify-center">
                          <span className="text-[10px] text-amber-700 font-bold uppercase tracking-widest block">
                            {perangkatOrganisasi.vidyakaSabha.subtitle || 'Dewan Rohaniwan'}
                          </span>
                          <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-amber-900 block mt-0.5">
                            {perangkatOrganisasi.vidyakaSabha.title || 'VIDYAKA SABHA'}
                          </span>
                        </div>

                        {/* 2. Dewan Kehormatan (Purple) */}
                        <div className="p-3 sm:p-4 bg-gradient-to-b from-purple-50/60 to-white rounded-2xl border-2 border-purple-400 text-center shadow-xs hover:border-purple-500 transition-all flex flex-col items-center justify-center">
                          <span className="text-[10px] text-purple-700 font-bold uppercase tracking-widest block">
                            {perangkatOrganisasi.kehormatan.subtitle || 'Pertimbangan Etika'}
                          </span>
                          <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-purple-900 block mt-0.5">
                            {perangkatOrganisasi.kehormatan.title || 'DEWAN KEHORMATAN'}
                          </span>
                        </div>

                        {/* 3. Dewan Pengawas (Sky Blue) */}
                        <div className="p-3 sm:p-4 bg-gradient-to-b from-sky-50/60 to-white rounded-2xl border-2 border-sky-400 text-center shadow-xs hover:border-sky-500 transition-all flex flex-col items-center justify-center">
                          <span className="text-[10px] text-sky-700 font-bold uppercase tracking-widest block">
                            {perangkatOrganisasi.pengawas.subtitle || 'Pemeriksaan Organisasi'}
                          </span>
                          <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-sky-900 block mt-0.5">
                            {perangkatOrganisasi.pengawas.title || 'DEWAN PENGAWAS'}
                          </span>
                        </div>

                        {/* 4. Dewan Penyantun (Rose/Pink) */}
                        <div className="p-3 sm:p-4 bg-gradient-to-b from-rose-50/60 to-white rounded-2xl border-2 border-rose-400 text-center shadow-xs hover:border-rose-500 transition-all flex flex-col items-center justify-center">
                          <span className="text-[10px] text-rose-700 font-bold uppercase tracking-widest block">
                            {perangkatOrganisasi.penyantun.subtitle || 'Dukungan & Pelindung'}
                          </span>
                          <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-rose-900 block mt-0.5">
                            {perangkatOrganisasi.penyantun.title || 'DEWAN PENYANTUN'}
                          </span>
                        </div>
                      </div>

                      {/* Garis Pembinaan & Pertimbangan (Dashed Tree Connector menuju Ketua Umum) */}
                      {/* Desktop Tree Connector */}
                      <div className="hidden md:block relative w-full h-10 mt-1">
                        {/* Horizontal distribution dashed bar across 4 boxes */}
                        <div className="absolute top-0 left-[12.5%] right-[12.5%] h-0.5 border-t-2 border-dashed border-purple-400"></div>

                        {/* Junction nodes on the 4 boxes */}
                        <div className="absolute -top-1 left-[12.5%] -translate-x-1/2 w-2 h-2 rounded-full bg-amber-500 border border-white shadow-2xs"></div>
                        <div className="absolute -top-1 left-[37.5%] -translate-x-1/2 w-2 h-2 rounded-full bg-purple-500 border border-white shadow-2xs"></div>
                        <div className="absolute -top-1 left-[62.5%] -translate-x-1/2 w-2 h-2 rounded-full bg-sky-500 border border-white shadow-2xs"></div>
                        <div className="absolute -top-1 right-[12.5%] translate-x-1/2 w-2 h-2 rounded-full bg-rose-500 border border-white shadow-2xs"></div>

                        {/* Center drop with label and arrow */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center">
                          <div className="w-0.5 h-2.5 border-l-2 border-dashed border-purple-500"></div>
                          <div className="px-2.5 py-0.5 bg-purple-50 border border-purple-300 rounded-full text-[9px] font-black text-purple-800 uppercase tracking-wider shadow-2xs whitespace-nowrap">
                            ✦ Garis Pembinaan & Pertimbangan
                          </div>
                          <div className="w-0.5 h-2.5 border-l-2 border-dashed border-purple-500"></div>
                          <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-purple-600"></div>
                        </div>
                      </div>

                      {/* Mobile Fallback Connector */}
                      <div className="flex md:hidden flex-col items-center my-1">
                        <div className="w-0.5 h-2.5 border-l-2 border-dashed border-purple-500"></div>
                        <div className="px-2 py-0.5 bg-purple-50 border border-purple-300 rounded-full text-[9px] font-black text-purple-800 uppercase tracking-wider shadow-2xs">
                          ✦ Garis Pembinaan & Pertimbangan
                        </div>
                        <div className="w-0.5 h-2.5 border-l-2 border-dashed border-purple-500"></div>
                        <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-purple-600"></div>
                      </div>
                    </div>

                    {/* ======================================================== */}
                    {/* BAGIAN 2: DEWAN PENGURUS PUSAT (DPP) WALUBI               */}
                    {/* ======================================================== */}
                    <div className="w-full space-y-2">
                      <div className="text-center">
                        <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[10px] font-black uppercase tracking-wider inline-block">
                          Pimpinan Tertinggi & Pelaksana Organisasi
                        </span>
                        <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-red-600 mt-1">
                          DEWAN PENGURUS PUSAT (DPP) WALUBI
                        </h4>
                      </div>

                      {/* Ketua Umum (Solid Red Gradient Card dengan Aksen Resmi) */}
                      <div className="w-full max-w-2xl mx-auto p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-red-700 via-[#d91d24] to-red-700 text-white text-center shadow-lg border border-red-500/50 space-y-1 relative group">
                        {isAdmin && (
                          <button
                            onClick={() => handleOpenBaganEditor('pimpinan')}
                            className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/20 hover:bg-black/40 text-white/90 hover:text-white transition-all cursor-pointer"
                            title="Edit Personalia Pimpinan"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-amber-200 block drop-shadow-xs">
                          ★ KETUA UMUM DPP WALUBI ★
                        </span>
                        <h4 className="font-black text-lg sm:text-2xl text-white tracking-tight drop-shadow-sm">
                          {ketum.name || 'Dr. (H.C.) Dra. S. Hartati Murdaya'}
                        </h4>
                        <p className="text-[10px] sm:text-[11px] text-red-100 font-medium">
                          Masa Bakti 2025–2030 • Pimpinan Tertinggi Organisasi
                        </p>
                      </div>

                      {/* Garis Komando Utama antara Ketum dan Waketum */}
                      <div className="flex flex-col items-center my-0.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-white border-2 border-red-600 shadow-2xs -mb-0.5 z-10"></div>
                        <div className="w-1 h-5 bg-gradient-to-b from-red-600 to-blue-600 rounded-full"></div>
                        <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-blue-600 -mt-0.5"></div>
                      </div>

                      {/* Wakil Ketua Umum (Solid Blue Gradient Card) */}
                      <div className="w-full max-w-xl mx-auto p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-blue-700 via-[#2563eb] to-blue-700 text-white text-center shadow-md border border-blue-400/50 space-y-1 relative group">
                        {isAdmin && (
                          <button
                            onClick={() => handleOpenBaganEditor('pimpinan')}
                            className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/20 hover:bg-black/40 text-white/90 hover:text-white transition-all cursor-pointer"
                            title="Edit Personalia Pimpinan"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-blue-100 block drop-shadow-xs">
                          WAKIL KETUA UMUM DPP WALUBI
                        </span>
                        <h4 className="font-black text-sm sm:text-base text-white tracking-tight drop-shadow-sm">
                          {waketum.name || 'Karuna Murdaya, B.Sc., M.C.P.'}
                        </h4>
                        <p className="text-[10px] sm:text-[11px] text-blue-100 font-medium">
                          Koordinator Bidang Strategis & Pengembangan Organisasi
                        </p>
                      </div>
                    </div>

                    {/* ======================================================== */}
                    {/* BAGIAN 3: 3 PILAR PELAKSANA (PELAKSANA HARIAN, SEKJEN, BENDUM) */}
                    {/* ======================================================== */}
                    <div className="w-full relative">
                      {/* Desktop Command Tree Bar (Layar Besar lg) */}
                      <div className="hidden lg:block w-full mb-2">
                        {/* Center drop from Waketum */}
                        <div className="flex flex-col items-center">
                          <div className="w-1 h-3.5 bg-blue-600"></div>
                          <div className="px-3 py-1 bg-blue-50 border border-blue-300 rounded-full text-[10px] font-black text-blue-900 uppercase tracking-wider shadow-2xs flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                            <span>Garis Komando & Koordinasi Pelaksana</span>
                          </div>
                          <div className="w-1 h-3 bg-blue-600"></div>
                        </div>

                        {/* Horizontal Command Crossbar connecting 3 pillars precisely (12.5% to 87.5%) */}
                        <div className="relative w-full h-7">
                          {/* Horizontal Solid Beam */}
                          <div className="absolute top-0 left-[12.5%] right-[12.5%] h-1 bg-gradient-to-r from-amber-500 via-blue-600 to-emerald-500 rounded-full shadow-xs"></div>

                          {/* Drop into Pilar 1 (Pelaksana Harian at center 12.5%) */}
                          <div className="absolute top-0 left-[12.5%] -translate-x-1/2 flex flex-col items-center">
                            <div className="w-2.5 h-2.5 rounded-full bg-white border-2 border-amber-500 shadow-2xs -mt-1"></div>
                            <div className="w-0.5 h-4 bg-amber-500"></div>
                            <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-amber-500"></div>
                          </div>

                          {/* Drop into Pilar 2 (Sekretaris Jenderal at center 50%) */}
                          <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center">
                            <div className="w-2.5 h-2.5 rounded-full bg-white border-2 border-blue-600 shadow-2xs -mt-1"></div>
                            <div className="w-0.5 h-4 bg-blue-600"></div>
                            <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-blue-600"></div>
                          </div>

                          {/* Drop into Pilar 3 (Bendahara Umum at center 87.5%) */}
                          <div className="absolute top-0 right-[12.5%] translate-x-1/2 flex flex-col items-center">
                            <div className="w-2.5 h-2.5 rounded-full bg-white border-2 border-emerald-500 shadow-2xs -mt-1"></div>
                            <div className="w-0.5 h-4 bg-emerald-500"></div>
                            <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-emerald-500"></div>
                          </div>
                        </div>
                      </div>

                      {/* Mobile / Tablet Connector */}
                      <div className="flex lg:hidden flex-col items-center my-2">
                        <div className="w-1 h-3.5 bg-blue-600"></div>
                        <div className="px-3 py-1 bg-blue-50 border border-blue-300 rounded-full text-[10px] font-black text-blue-900 uppercase tracking-wider shadow-2xs">
                          ✦ Garis Komando & Koordinasi Pelaksana
                        </div>
                        <div className="w-1 h-3 bg-blue-600"></div>
                        <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-blue-600"></div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 w-full pt-1 items-stretch">

                        {/* ────────────────────────────────────────────────────── */}
                        {/* PILAR 1 (KIRI, col-span-3): PELAKSANA HARIAN           */}
                        {/* ────────────────────────────────────────────────────── */}
                        <div className="lg:col-span-3 flex flex-col">
                          <div className="bg-white rounded-2xl border-2 border-amber-300 p-4 sm:p-5 text-center shadow-xs flex flex-col justify-between h-full space-y-4 hover:border-amber-400 hover:shadow-md transition-all relative">
                            {isAdmin && (
                              <button
                                onClick={() => handleOpenBaganEditor('pimpinan')}
                                className="absolute top-2.5 right-2.5 p-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-700 transition-all cursor-pointer"
                                title="Edit Pelaksana Harian"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                            )}
                            <div>
                              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider inline-block mx-auto border border-amber-300 shadow-2xs">
                                PELAKSANA HARIAN
                              </span>
                              <h4 className="font-black text-xs sm:text-sm text-gray-900 mt-3 leading-snug">
                                {pelaksanaHarian.name || 'Bhikkhu Srivisarn Mitgnam Mahathera'}
                              </h4>
                            </div>

                            <div className="pt-3 border-t border-amber-100 space-y-1">
                              <span className="text-emerald-700 text-[10px] font-black uppercase tracking-wider block">
                                WAKIL PELAKSANA HARIAN
                              </span>
                              <h5 className="font-black text-xs text-gray-900 leading-snug">
                                {wakilPelaksanaHarian.name || 'Jeanne Widjaja'}
                              </h5>
                              <p className="text-[10px] text-gray-500 font-medium">
                                Koordinasi lintas bidang & program kerja
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* ────────────────────────────────────────────────────── */}
                        {/* PILAR 2 (TENGAH, col-span-6): SEKRETARIS JENDERAL      */}
                        {/* ────────────────────────────────────────────────────── */}
                        <div className="lg:col-span-6 flex flex-col">
                          <div className="bg-white rounded-2xl border-2 border-blue-400 p-4 sm:p-5 text-center shadow-xs h-full flex flex-col justify-between hover:border-blue-500 hover:shadow-md transition-all relative">
                            {isAdmin && (
                              <button
                                onClick={() => handleOpenBaganEditor('wasekjen')}
                                className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                                title="Edit Wasekjen & Sekjen"
                              >
                                <Edit3 className="w-2.5 h-2.5" />
                                <span>Edit Wasekjen</span>
                              </button>
                            )}
                            <div>
                              <span className="px-3.5 py-1 rounded-full bg-blue-100 text-blue-900 text-[10px] font-black uppercase tracking-wider inline-block mx-auto border border-blue-300 shadow-2xs">
                                SEKRETARIS JENDERAL
                              </span>
                              <h4 className="font-black text-xs sm:text-sm text-gray-900 mt-2.5 mb-1.5 leading-snug">
                                {sekjen.name || 'YM. Bhikkhu Kamsai Sumano Mahathera'}
                              </h4>
                              <p className="text-[10px] text-gray-500 font-medium">
                                Poros Administrasi, Tata Usaha & Komunikasi Kelembagaan
                              </p>
                            </div>

                            <div className="border-b border-blue-100 my-2.5"></div>

                            <div>
                              <span className="text-blue-700 text-[10px] font-black uppercase tracking-wider block mb-2.5">
                                14 WAKIL SEKRETARIS JENDERAL (PERWAKILAN MAJELIS)
                              </span>

                              {/* 2 Sub-Kolom Daftar Wasekjen dengan Tampilan Rapi & Anti-Overflow */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-left">
                                {/* Sub-Kolom 1 (Kiri 7 Nama) */}
                                <div className="space-y-1.5">
                                  {wasekjenCol1.map((w, idx) => (
                                    <div key={`w-col1-${idx}`} className="flex items-start gap-1.5 text-[10px] sm:text-[11px] leading-tight">
                                      <span className="text-blue-600 font-black shrink-0">•</span>
                                      <div className="min-w-0">
                                        <span className="font-bold text-gray-900">{w.name}</span>
                                        <span className="text-gray-500 font-normal"> — {w.majelis}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                {/* Sub-Kolom 2 (Kanan 7 Nama) */}
                                <div className="space-y-1.5">
                                  {wasekjenCol2.map((w, idx) => (
                                    <div key={`w-col2-${idx}`} className="flex items-start gap-1.5 text-[10px] sm:text-[11px] leading-tight">
                                      <span className="text-blue-600 font-black shrink-0">•</span>
                                      <div className="min-w-0">
                                        <span className="font-bold text-gray-900">{w.name}</span>
                                        <span className="text-gray-500 font-normal"> — {w.majelis}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* ────────────────────────────────────────────────────── */}
                        {/* PILAR 3 (KANAN, col-span-3): BENDAHARA UMUM            */}
                        {/* ────────────────────────────────────────────────────── */}
                        <div className="lg:col-span-3 flex flex-col">
                          <div className="bg-white rounded-2xl border-2 border-emerald-300 p-4 sm:p-5 text-center shadow-xs flex flex-col justify-between h-full space-y-4 hover:border-emerald-400 hover:shadow-md transition-all relative">
                            {isAdmin && (
                              <button
                                onClick={() => handleOpenBaganEditor('wabendum')}
                                className="absolute top-2.5 right-2.5 p-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-all cursor-pointer"
                                title="Edit Bendahara Umum & Wakil Bendahara"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                            )}
                            <div>
                              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase tracking-wider inline-block mx-auto border border-emerald-300 shadow-2xs">
                                BENDAHARA UMUM
                              </span>
                              <h4 className="font-black text-xs sm:text-sm text-gray-900 mt-2.5 leading-snug">
                                {bendum.name || 'Kenneth Suhadi Purnama, S.E., M.M.'}
                              </h4>
                              {bendum.majelis ? (
                                <span className="text-[10px] font-bold text-emerald-800 block mt-0.5">
                                  ({bendum.majelis})
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-emerald-800 block mt-0.5">
                                  (MAJUBUTHI)
                                </span>
                              )}
                            </div>

                            <div className="pt-3 border-t border-emerald-100 space-y-1.5">
                              <span className="text-emerald-700 text-[10px] font-black uppercase tracking-wider block">
                                WAKIL BENDAHARA UMUM
                              </span>
                              <div className="space-y-1">
                                {wabendumList.map((wb, idx) => (
                                  <div key={wb.id || `wb-${idx}`} className="font-bold text-[11px] text-gray-900 leading-tight">
                                    {wb.name} {wb.majelis && !wb.name.includes(wb.majelis) ? `(${wb.majelis})` : ''}
                                  </div>
                                ))}
                              </div>
                              <p className="text-[10px] text-gray-500 font-medium pt-0.5">
                                Pengelolaan Keuangan & Anggaran
                              </p>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Connector Line down to 12 Koordinator Bidang (Garis Instruksi & Delegasi) */}
                    <div className="w-full flex flex-col items-center my-1">
                      <div className="w-2.5 h-2.5 rounded-full bg-white border-2 border-blue-600 shadow-2xs -mb-0.5 z-10"></div>
                      <div className="w-1 h-4 bg-gradient-to-b from-blue-600 to-emerald-600"></div>
                      <div className="px-3.5 py-1 bg-emerald-50 border border-emerald-300 rounded-full text-[10px] font-black text-emerald-800 uppercase tracking-wider shadow-2xs flex items-center gap-1.5 my-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                        <span>Garis Instruksi & Delegasi Program Kerja Bidang</span>
                      </div>
                      <div className="w-1 h-3.5 bg-emerald-600"></div>
                      <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] border-t-emerald-600"></div>
                    </div>

                    {/* ======================================================== */}
                    {/* BAGIAN 4: KOORDINATOR BIDANG DPP WALUBI (4x3 GRID)      */}
                    {/* ======================================================== */}
                    <div className="w-full space-y-3 pt-1">
                      <div className="text-center">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-black uppercase tracking-wider inline-block">
                          Pelaksana Teknis & Program Kerja Organisasi
                        </span>
                        <div className="flex items-center justify-center gap-2 mt-1">
                          <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-emerald-800">
                            KOORDINATOR BIDANG DPP WALUBI
                          </h4>
                          {isAdmin && (
                            <button
                              onClick={() => handleOpenBaganEditor('bidang')}
                              className="px-2 py-0.5 rounded-md bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                              title="Edit Koordinator & Anggota 12 Bidang"
                            >
                              <Edit3 className="w-2.5 h-2.5" />
                              <span>Edit 12 Bidang</span>
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 font-medium">
                          12 bidang pelaksana program kerja DPP WALUBI
                        </p>
                      </div>

                      {/* 12 Bidang dalam Kisi 4 Kolom x 3 Baris Sesuai Bagan Resmi */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 w-full">
                        {bidangList.map((b) => {
                          const isOpen = Boolean(expandedBranches[b.id]);
                          const displayTitle = BIDANG_OFFICIAL_TITLES[b.number] || b.shortName || b.title;
                          return (
                            <div
                              key={b.id}
                              className={`rounded-xl border transition-all ${
                                isOpen
                                  ? 'bg-emerald-50/50 border-emerald-500 shadow-sm ring-1 ring-emerald-400'
                                  : 'bg-white border-emerald-300 hover:border-emerald-500 shadow-2xs hover:shadow-xs'
                              }`}
                            >
                              <div
                                onClick={() => toggleBranch(b.id)}
                                className="p-2.5 sm:p-3 flex items-center justify-between cursor-pointer select-none gap-2 min-h-[56px]"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="text-[10px] sm:text-[11px] font-black text-emerald-700 uppercase shrink-0">
                                    BIDANG {b.number}
                                  </span>
                                  <span className="text-[10px] sm:text-[11px] font-medium text-gray-800 leading-tight line-clamp-2" title={displayTitle}>
                                    {displayTitle}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  className="p-1 rounded bg-gray-50 text-gray-400 hover:bg-emerald-100 hover:text-emerald-700 transition-colors shrink-0"
                                  aria-label={`Toggle Bidang ${b.number}`}
                                >
                                  {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                </button>
                              </div>

                              {/* Expanded Branch: Personil Anggota Bidang */}
                              {isOpen && (
                                <div className="px-3 pb-3 pt-1 border-t border-emerald-100 space-y-1.5 animate-in fade-in duration-200">
                                  <div className="flex items-center justify-between text-[10px] text-gray-500 font-semibold mb-1">
                                    <span>{b.members?.length || 0} Personil</span>
                                    <span className="italic truncate pl-2">{b.title}</span>
                                  </div>
                                  <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
                                    {b.members?.map((m, mi) => (
                                      <div
                                        key={mi}
                                        className="p-1.5 rounded-lg bg-white border border-gray-100 flex items-center justify-between text-xs"
                                      >
                                        <div className="truncate pr-2">
                                          <span className="text-[10px] text-gray-400 font-bold mr-1">#{m.no || mi + 1}</span>
                                          <span className="font-bold text-gray-900 text-[11px]">{m.name}</span>
                                        </div>
                                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border shrink-0 ${getMajelisBadgeClass(m.majelis)}`}>
                                          {m.majelis}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* VIEW MODE 2: TAMPILAN KARTU LENGKAP (CARD VIEW)               */}
            {/* ============================================================== */}
            {viewMode === 'cards' && (
              <div className="space-y-10 animate-in fade-in duration-200">
                {/* Statistics Counters */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-gray-50 p-4 rounded-2xl border border-gray-200">
                  <div className="flex items-center gap-4">
                    <div className="border-r border-gray-200 pr-4">
                      <div className="font-black text-lg text-red-600">{leaders.length}</div>
                      <div className="text-[10px] text-gray-500 font-semibold uppercase">Pimpinan Inti</div>
                    </div>
                    <div className="border-r border-gray-200 pr-4">
                      <div className="font-black text-lg text-blue-600">{wasekjenList.length}</div>
                      <div className="text-[10px] text-gray-500 font-semibold uppercase">Wasekjen</div>
                    </div>
                    <div>
                      <div className="font-black text-lg text-emerald-600">{allBidangMembers.length}</div>
                      <div className="text-[10px] text-gray-500 font-semibold uppercase">{bidangList.length} Bidang Kerja</div>
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleExportJson}
                        className="px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-100 rounded-xl text-xs font-bold text-gray-700 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        title="Unduh seluruh struktur organisasi ke berkas JSON"
                      >
                        <Download className="w-3.5 h-3.5 text-amber-600" />
                        <span>Unduh JSON</span>
                      </button>
                      <button
                        onClick={() => setIsImportModalOpen(true)}
                        className="px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-100 rounded-xl text-xs font-bold text-emerald-700 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        title="Impor struktur organisasi dari berkas JSON"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Impor JSON</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* 1. Pimpinan Pusat DPP WALUBI */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-red-600" />
                    <h3 className="text-lg font-black text-gray-900 tracking-tight">
                      Pimpinan Pusat DPP WALUBI (Masa Bakti 2025 - 2030)
                    </h3>
                  </div>

                  {/* Ketua Umum & Wakil Ketua Umum */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Ketua Umum */}
                    <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-red-50 via-orange-50 to-amber-50 border-2 border-red-200 shadow-sm relative overflow-hidden flex items-start gap-4 sm:gap-5">
                      <LeaderPhoto
                        src={ketum.photo || '/images/leaders/hartati-murdaya.png'}
                        name={ketum.name || 'Dr. (H.C.) Dra. S. Hartati Murdaya'}
                        role={ketum.role || 'Ketua Umum'}
                        theme="red"
                        size="xl"
                        curve={ketum.photoCurve}
                        fit={ketum.photoFit}
                        canUpload={isAdmin}
                        isUploading={uploadingLeaderId === (ketum.id || 'ketum')}
                        onUpload={(file) => handleQuickLeaderPhotoUpload(ketum.id || 'ketum', file)}
                      />
                      <div className="space-y-2 flex-1 min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-red-600 text-white border border-red-700 shadow-2xs inline-block">
                          {ketum.role || 'Ketua Umum'}
                        </span>
                        <h4 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight">
                          {ketum.name || 'Dr. (H.C.) Dra. S. Hartati Murdaya'}
                        </h4>
                        <p className="text-xs text-gray-600 leading-relaxed font-normal">
                          {getLeaderDescription(ketum, 'ketum')}
                        </p>
                      </div>
                    </div>

                    {/* Wakil Ketua Umum */}
                    <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 shadow-sm relative overflow-hidden flex items-start gap-4 sm:gap-5">
                      <LeaderPhoto
                        src={waketum.photo || '/images/leaders/karuna-murdaya.jpg'}
                        name={waketum.name || 'Karuna Murdaya, B.Sc., M.C.P.'}
                        role={waketum.role || 'Wakil Ketua Umum'}
                        theme="blue"
                        size="xl"
                        curve={waketum.photoCurve}
                        fit={waketum.photoFit}
                        canUpload={isAdmin}
                        isUploading={uploadingLeaderId === (waketum.id || 'waketum')}
                        onUpload={(file) => handleQuickLeaderPhotoUpload(waketum.id || 'waketum', file)}
                      />
                      <div className="space-y-2 flex-1 min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-blue-600 text-white border border-blue-700 shadow-2xs inline-block">
                          {waketum.role || 'Wakil Ketua Umum'}
                        </span>
                        <h4 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight">
                          {waketum.name || 'Karuna Murdaya, B.Sc., M.C.P.'}
                        </h4>
                        <p className="text-xs text-gray-600 leading-relaxed font-normal">
                          {getLeaderDescription(waketum, 'waketum')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Pelaksana Harian DPP WALUBI (Blok Khusus) */}
                <div className="space-y-4 pt-2">
                  <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-amber-50/90 via-orange-50/40 to-amber-100/50 border-2 border-amber-300/90 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-200/70 pb-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-2xl bg-amber-500 text-gray-950 flex items-center justify-center font-black shadow-xs">
                          <Award className="w-5 h-5 text-gray-950" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight">
                              Pelaksana Harian DPP WALUBI
                            </h3>
                            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-400 text-gray-950 border border-amber-500 shadow-2xs">
                              Operasional Harian
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 font-medium mt-0.5">
                            Penanggung jawab operasional harian dan koordinasi antar majelis
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Pelaksana Harian */}
                      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-amber-200 shadow-xs hover:border-amber-400 transition-all flex items-start gap-3.5 sm:gap-4">
                        <LeaderPhoto
                          src={pelaksanaHarian.photo}
                          name={pelaksanaHarian.name || 'Bhikkhu Srivisarn Mitgnam Mahathera'}
                          role={pelaksanaHarian.role || 'Pelaksana Harian'}
                          theme="amber"
                          size="lg"
                          curve={pelaksanaHarian.photoCurve}
                          fit={pelaksanaHarian.photoFit}
                          canUpload={isAdmin}
                          isUploading={uploadingLeaderId === (pelaksanaHarian.id || 'pelaksana-harian')}
                          onUpload={(file) => handleQuickLeaderPhotoUpload(pelaksanaHarian.id || 'pelaksana-harian', file)}
                        />
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-amber-500 text-gray-950 border border-amber-600 shadow-2xs">
                              {pelaksanaHarian.role || 'Pelaksana Harian'}
                            </span>
                            <span className="text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                              Pimpinan Operasional
                            </span>
                          </div>
                          <h4 className="text-base sm:text-lg font-black text-gray-900 leading-snug">
                            {pelaksanaHarian.name || 'Bhikkhu Srivisarn Mitgnam Mahathera'}
                          </h4>
                          <p className="text-xs text-gray-600 leading-relaxed font-normal">
                            {getLeaderDescription(pelaksanaHarian, 'pelaksana-harian')}
                          </p>
                        </div>
                      </div>

                      {/* Wakil Pelaksana Harian */}
                      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-teal-200 shadow-xs hover:border-teal-400 transition-all flex items-start gap-3.5 sm:gap-4">
                        <LeaderPhoto
                          src={wakilPelaksanaHarian.photo}
                          name={wakilPelaksanaHarian.name || 'Jeanne Widjaja'}
                          role={wakilPelaksanaHarian.role || 'Wakil Pelaksana Harian'}
                          theme="teal"
                          size="lg"
                          curve={wakilPelaksanaHarian.photoCurve}
                          fit={wakilPelaksanaHarian.photoFit}
                          canUpload={isAdmin}
                          isUploading={uploadingLeaderId === (wakilPelaksanaHarian.id || 'wakil-pelaksana-harian')}
                          onUpload={(file) => handleQuickLeaderPhotoUpload(wakilPelaksanaHarian.id || 'wakil-pelaksana-harian', file)}
                        />
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-teal-600 text-white border border-teal-700 shadow-2xs">
                              {wakilPelaksanaHarian.role || 'Wakil Pelaksana Harian'}
                            </span>
                            <span className="text-[10px] font-bold text-teal-900 bg-teal-100 px-2 py-0.5 rounded-full border border-teal-200">
                              Pimpinan Operasional
                            </span>
                          </div>
                          <h4 className="text-base sm:text-lg font-black text-gray-900 leading-snug">
                            {wakilPelaksanaHarian.name || 'Jeanne Widjaja'}
                          </h4>
                          <p className="text-xs text-gray-600 leading-relaxed font-normal">
                            {getLeaderDescription(wakilPelaksanaHarian, 'wakil-pelaksana-harian')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Kesekretariatan Jenderal & Kebendaharaan */}
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-lg font-black text-gray-900 tracking-tight">
                      Sekretariat Jenderal & Kebendaharaan DPP WALUBI
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* 1. Sekjen - Indigo */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 shadow-xs flex items-start gap-3">
                      <LeaderPhoto
                        src={sekjen.photo}
                        name={sekjen.name || 'YM. Bhikkhu Kamsai Sumano Mahathera'}
                        role={sekjen.role || 'Sekretaris Jenderal'}
                        theme="indigo"
                        size="md"
                        curve={sekjen.photoCurve}
                        fit={sekjen.photoFit}
                        canUpload={isAdmin}
                        isUploading={uploadingLeaderId === (sekjen.id || 'sekjen')}
                        onUpload={(file) => handleQuickLeaderPhotoUpload(sekjen.id || 'sekjen', file)}
                      />
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-indigo-600 text-white border border-indigo-700 inline-block">
                          {sekjen.role || 'Sekretaris Jenderal'}
                        </span>
                        <h4 className="font-black text-gray-900 text-sm sm:text-base leading-snug">
                          {sekjen.name || 'YM. Bhikkhu Kamsai Sumano Mahathera'}
                        </h4>
                        <p className="text-xs text-gray-600 leading-relaxed font-normal">
                          {getLeaderDescription(sekjen, 'sekjen')}
                        </p>
                      </div>
                    </div>

                    {/* 2. Bendum - Emerald */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 shadow-xs flex items-start gap-3">
                      <LeaderPhoto
                        src={bendum.photo}
                        name={bendum.name || 'Kenneth Suhadi Purnama, S.E., M.M.'}
                        role={bendum.role || 'Bendahara Umum'}
                        theme="emerald"
                        size="md"
                        curve={bendum.photoCurve}
                        fit={bendum.photoFit}
                        canUpload={isAdmin}
                        isUploading={uploadingLeaderId === (bendum.id || 'bendum')}
                        onUpload={(file) => handleQuickLeaderPhotoUpload(bendum.id || 'bendum', file)}
                      />
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-emerald-600 text-white border border-emerald-700 inline-block">
                          {bendum.role || 'Bendahara Umum'}
                        </span>
                        <h4 className="font-black text-gray-900 text-sm sm:text-base leading-snug">
                          {bendum.name || 'Kenneth Suhadi Purnama, S.E., M.M.'}
                        </h4>
                        <p className="text-xs text-gray-600 leading-relaxed font-normal">
                          {getLeaderDescription(bendum, 'bendum')}
                        </p>
                      </div>
                    </div>

                    {/* 3. Wabendum 1 (Basli Khoo, S.E.) - Amber */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200 shadow-xs flex items-start gap-3">
                      <LeaderPhoto
                        src={wabendum1.photo}
                        name={wabendum1.name || 'Basli Khoo, S.E.'}
                        role={wabendum1.role || 'Wakil Bendahara Umum'}
                        theme="amber"
                        size="md"
                        curve={wabendum1.photoCurve}
                        fit={wabendum1.photoFit}
                        canUpload={isAdmin}
                        isUploading={uploadingLeaderId === (wabendum1.id || 'wabendum-1')}
                        onUpload={(file) => handleQuickLeaderPhotoUpload(wabendum1.id || 'wabendum-1', file)}
                      />
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-amber-600 text-white border border-amber-700 inline-block">
                          {wabendum1.role || 'Wakil Bendahara Umum'}
                        </span>
                        <h4 className="font-black text-gray-900 text-sm sm:text-base leading-snug">
                          {wabendum1.name || 'Basli Khoo, S.E.'}
                        </h4>
                        <p className="text-xs text-gray-600 leading-relaxed font-normal">
                          {getLeaderDescription(wabendum1, 'wabendum-1')}
                        </p>
                      </div>
                    </div>

                    {/* 4. Wabendum 2 (Mellyana Handoko) - Sky */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-sky-50/70 border border-sky-200 shadow-xs flex items-start gap-3">
                      <LeaderPhoto
                        src={wabendum2.photo}
                        name={wabendum2.name || 'Mellyana Handoko'}
                        role={wabendum2.role || 'Wakil Bendahara Umum'}
                        theme="sky"
                        size="md"
                        curve={wabendum2.photoCurve}
                        fit={wabendum2.photoFit}
                        canUpload={isAdmin}
                        isUploading={uploadingLeaderId === (wabendum2.id || 'wabendum-2')}
                        onUpload={(file) => handleQuickLeaderPhotoUpload(wabendum2.id || 'wabendum-2', file)}
                      />
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-sky-600 text-white border border-sky-700 inline-block">
                          {wabendum2.role || 'Wakil Bendahara Umum'}
                        </span>
                        <h4 className="font-black text-gray-900 text-sm sm:text-base leading-snug">
                          {wabendum2.name || 'Mellyana Handoko'}
                        </h4>
                        <p className="text-xs text-gray-600 leading-relaxed font-normal">
                          {getLeaderDescription(wabendum2, 'wabendum-2')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. 14 Wakil Sekretaris Jenderal (Wasekjen) DPP WALUBI */}
                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-5 h-5 text-blue-600" />
                        <h3 className="text-lg font-black text-gray-900 tracking-tight">
                          14 Wakil Sekretaris Jenderal (Wasekjen) DPP WALUBI
                        </h3>
                      </div>
                      <p className="text-xs text-gray-500 font-medium mt-0.5">
                        Perwakilan 14 Majelis Agama Buddha WALUBI
                      </p>
                    </div>

                    {/* Quick Search Wasekjen */}
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Cari nama atau majelis wasekjen..."
                        value={wasekjenSearch}
                        onChange={(e) => setWasekjenSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                    {filteredWasekjen.map((w, idx) => {
                      const wasekjenNumber = w.no || idx + 1;
                      const isUploadingThis = uploadingLeaderId === `wasekjen-${wasekjenNumber}`;

                      return (
                        <div
                          key={idx}
                          className="p-4 sm:p-5 bg-white rounded-2xl sm:rounded-3xl border border-gray-200/90 shadow-2xs hover:border-blue-300 hover:shadow-md transition-all flex items-center gap-4 sm:gap-5 relative group"
                        >
                          <div className="relative shrink-0">
                            <LeaderPhoto
                              src={w.photo}
                              name={w.name}
                              role="Wakil Sekretaris Jenderal"
                              theme="blue"
                              size="md"
                              canUpload={isAdmin}
                              isUploading={isUploadingThis}
                              onUpload={(file) => handleQuickWasekjenPhotoUpload(wasekjenNumber, file)}
                            />
                          </div>

                          <div className="space-y-1.5 flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-800 text-[11px] font-black border border-blue-100 shrink-0">
                                No. {String(wasekjenNumber).padStart(2, '0')}
                              </span>
                              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border shadow-2xs ${getMajelisBadgeClass(w.majelis)}`}>
                                {w.majelis}
                              </span>
                            </div>

                            <div className="font-black text-gray-900 text-sm sm:text-base leading-snug" title={w.name}>
                              {w.name}
                            </div>

                            <div className="text-xs text-blue-700/80 font-semibold">
                              Wakil Sekretaris Jenderal
                            </div>

                            {/* Tombol Upload Foto Mudah Sekali Klik untuk Admin */}
                            {isAdmin && (
                              <div className="pt-0.5">
                                <label
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer border transition-all shadow-2xs hover:shadow-xs active:scale-95 w-fit ${
                                    isUploadingThis
                                      ? 'bg-blue-100 text-blue-800 border-blue-300 cursor-wait'
                                      : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200/90'
                                  }`}
                                  title={`Klik untuk mengunggah / mengganti foto ${w.name}`}
                                >
                                  {isUploadingThis ? (
                                    <>
                                      <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                                      <span>Mengunggah...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Camera className="w-3.5 h-3.5 text-blue-600" />
                                      <span>{w.photo ? 'Ganti Foto' : 'Upload Foto'}</span>
                                    </>
                                  )}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    disabled={isUploadingThis}
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) handleQuickWasekjenPhotoUpload(wasekjenNumber, file);
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 5. 12 Bidang Kerja DPP WALUBI */}
                <div className="space-y-5 pt-4 border-t border-gray-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Layers className="w-5 h-5 text-emerald-600" />
                        <h3 className="text-lg font-black text-gray-900 tracking-tight">
                          {bidangList.length} Bidang Kerja DPP WALUBI (Masa Bakti 2025 - 2030)
                        </h3>
                      </div>
                      <p className="text-xs text-gray-500 font-medium mt-0.5">
                        {allBidangMembers.length} pengurus dari seluruh majelis anggota
                      </p>
                    </div>

                    {/* Search & Filter Toolbar */}
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Majelis Filter */}
                      <div className="relative">
                        <select
                          value={bidangMajelis}
                          onChange={(e) => setBidangMajelis(e.target.value)}
                          className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 focus:bg-white focus:outline-none cursor-pointer"
                        >
                          <option value="all">Semua Majelis ({availableMajelisList.length})</option>
                          {availableMajelisList.map((m) => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </div>

                      {/* Live Search */}
                      <div className="relative w-full sm:w-56">
                        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Cari pengurus bidang..."
                          value={bidangSearch}
                          onChange={(e) => setBidangSearch(e.target.value)}
                          className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bidang Selector Tabs */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                    <button
                      onClick={() => setBidangFilter('all')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                        bidangFilter === 'all'
                          ? 'bg-gray-900 text-white shadow-xs'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      Semua Bidang ({allBidangMembers.length})
                    </button>
                    {bidangList.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => setBidangFilter(b.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                          bidangFilter === b.id
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        Bidang {b.number}: {b.shortName || b.title} ({b.members?.length || 0})
                      </button>
                    ))}
                  </div>

                  {/* Members Grid / Table */}
                  <div className="bg-gray-50/50 rounded-2xl border border-gray-200 overflow-hidden">
                    <div className="p-3.5 bg-gray-100/80 border-b border-gray-200 flex items-center justify-between text-xs font-bold text-gray-700">
                      <span>
                        Menampilkan {filteredBidangMembers.length} Personil Pengurus
                        {bidangFilter !== 'all' && ` • ${bidangList.find(b => b.id === bidangFilter)?.title}`}
                        {bidangMajelis !== 'all' && ` • Majelis ${bidangMajelis}`}
                      </span>
                      {(bidangFilter !== 'all' || bidangMajelis !== 'all' || bidangSearch) && (
                        <button
                          onClick={() => {
                            setBidangFilter('all');
                            setBidangMajelis('all');
                            setBidangSearch('');
                          }}
                          className="text-[11px] text-red-600 hover:underline font-bold cursor-pointer"
                        >
                          Reset Filter
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:gap-2 p-3">
                      {filteredBidangMembers.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-white rounded-xl border border-gray-200/80 hover:border-emerald-300 hover:shadow-xs transition-all space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[10px] font-bold text-gray-400">
                              #{item.no || idx + 1}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border truncate max-w-[150px] ${getMajelisBadgeClass(item.majelis)}`}>
                              {item.majelis}
                            </span>
                          </div>
                          <div className="font-bold text-gray-900 text-xs sm:text-sm truncate" title={item.name}>
                            {item.name}
                          </div>
                          <div className="text-[10px] text-gray-500 font-medium truncate">
                            Bidang {item.bidangNumber}: {item.bidangShortName || item.bidangTitle}
                          </div>
                        </div>
                      ))}

                      {filteredBidangMembers.length === 0 && (
                        <div className="col-span-full py-12 text-center text-gray-400 text-xs font-medium">
                          Tidak ada anggota yang cocok dengan kriteria pencarian / filter Anda.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECTION: DEWAN WALUBI (VIDYAKA SABHA, KEHORMATAN, PENGAWAS, PENYANTUN) */}
        {activeTab === 'dewan' && (
          <div className="space-y-10">
            {/* Header & Subtabs */}
            <div className="border-b border-gray-200 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    Masa Bakti 2025 - 2030
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                    Vidyaka Sabha
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                  {dewanData.title || 'Vidyaka Sabha, Dewan Kehormatan, Dewan Pengawas & Dewan Penyantun'}
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium">
                  {dewanData.subtitle || 'Masa Bakti Tahun 2025 - 2030'}
                </p>
              </div>

              {/* Subtabs for Dewan */}
              <div className="flex items-center gap-1.5 bg-gray-100 p-1.5 rounded-2xl shrink-0 overflow-x-auto">
                {[
                  { id: 'all', label: 'Semua' },
                  { id: 'vidyaka', label: `Vidyaka Sabha (${vidyakaSabhaList.length})` },
                  { id: 'kehormatan', label: `Kehormatan (${kehormatanList.length})` },
                  { id: 'pengawas', label: `Pengawas (${pengawasList.length})` },
                  { id: 'penyantun', label: `Penyantun (${penyantunList.length})` }
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setDewanSubTab(st.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      dewanSubTab === st.id
                        ? 'bg-white text-gray-900 shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 1. Vidyaka Sabha */}
            {(dewanSubTab === 'all' || dewanSubTab === 'vidyaka') && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 space-y-1">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-700" />
                    <h3 className="text-lg font-black text-gray-900">
                      Vidyaka Sabha DPP WALUBI ({vidyakaSabhaList.length} Tokoh Rohaniwan)
                    </h3>
                  </div>
                  <p className="text-xs text-gray-600 font-normal">
                    Badan musyawarah dan pertimbangan rohaniwan luhur yang terdiri dari para Mahathera, Thera, Maha Bhiksu, Mahasthavira, Bhiksuni, dan Lama mewakili berbagai tradisi Sangha Buddhis di Indonesia.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {vidyakaSabhaList.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white rounded-2xl border border-gray-200 shadow-2xs hover:border-amber-300 hover:shadow-xs transition-all flex items-center gap-3"
                    >
                      <LeaderPhoto
                        src={m.photo}
                        name={m.name}
                        role={m.title || 'Rohaniwan'}
                        theme="amber"
                        size="xs"
                        showInitials={false}
                      />
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black flex items-center justify-center shrink-0">
                            {m.no || idx + 1}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 truncate max-w-[120px]">
                            {m.title || 'Rohaniwan'}
                          </span>
                        </div>
                        <div className="font-bold text-gray-900 text-xs sm:text-sm truncate" title={m.name}>
                          {m.name}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2. Dewan Kehormatan */}
            {(dewanSubTab === 'all' || dewanSubTab === 'kehormatan') && (
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-600" />
                  <h3 className="text-lg font-black text-gray-900">
                    Dewan Kehormatan DPP WALUBI ({kehormatanList.length} Tokoh)
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {kehormatanList.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 hover:shadow-xs transition-all flex items-center gap-3"
                    >
                      <LeaderPhoto
                        src={item.photo}
                        name={item.name}
                        role={item.majelis || 'Kehormatan'}
                        theme="indigo"
                        size="xs"
                        showInitials={false}
                      />
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-900 text-[10px] font-black flex items-center justify-center shrink-0">
                            {item.no || idx + 1}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border truncate max-w-[120px] ${getMajelisBadgeClass(item.majelis)}`}>
                            {item.majelis}
                          </span>
                        </div>
                        <div className="font-bold text-gray-900 text-xs sm:text-sm truncate" title={item.name}>
                          {item.name}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Dewan Pengawas */}
            {(dewanSubTab === 'all' || dewanSubTab === 'pengawas') && (
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-black text-gray-900">
                    Dewan Pengawas DPP WALUBI ({pengawasList.length} Tokoh)
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {pengawasList.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white rounded-2xl border border-gray-200 shadow-2xs hover:border-blue-300 hover:shadow-xs transition-all flex items-center gap-3"
                    >
                      <LeaderPhoto
                        src={item.photo}
                        name={item.name}
                        role={item.majelis || 'Pengawas'}
                        theme="blue"
                        size="xs"
                        showInitials={false}
                      />
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-900 text-[10px] font-black flex items-center justify-center shrink-0">
                            {item.no || idx + 1}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border truncate max-w-[120px] ${getMajelisBadgeClass(item.majelis)}`}>
                            {item.majelis}
                          </span>
                        </div>
                        <div className="font-bold text-gray-900 text-xs sm:text-sm truncate" title={item.name}>
                          {item.name}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Dewan Penyantun */}
            {(dewanSubTab === 'all' || dewanSubTab === 'penyantun') && (
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <HeartHandshake className="w-5 h-5 text-rose-600" />
                  <h3 className="text-lg font-black text-gray-900">
                    Dewan Penyantun DPP WALUBI ({penyantunList.length} Ketua Umum DPP Majelis Anggota)
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {penyantunList.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white rounded-2xl border border-gray-200 shadow-2xs hover:border-rose-300 hover:shadow-xs transition-all flex items-center gap-3"
                    >
                      <LeaderPhoto
                        src={item.photo}
                        name={item.title}
                        role={item.majelis || 'Penyantun'}
                        theme="red"
                        size="xs"
                        showInitials={false}
                      />
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-900 text-[10px] font-black flex items-center justify-center shrink-0">
                            {item.no || idx + 1}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border truncate max-w-[120px] ${getMajelisBadgeClass(item.majelis)}`}>
                            {item.majelis}
                          </span>
                        </div>
                        <div className="font-bold text-gray-900 text-xs sm:text-sm truncate" title={item.title}>
                          {item.title}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECTION: HIMNE WALUBI */}
        {activeTab === 'himne' && (
          <div className="space-y-6">
            <div className="p-8 rounded-3xl bg-gradient-to-br from-amber-50 to-red-50 border border-amber-200 text-center space-y-4">
              <span className="text-xs font-black uppercase tracking-widest text-red-600">
                {content.himne?.label || 'Lirik Resmi'}
              </span>
              <h2 className="text-3xl font-black text-gray-900">
                {content.himne?.title || 'HIMNE WALUBI'}
              </h2>
              <p className="text-xs text-gray-500 font-medium">
                {content.himne?.composer || 'Karya Resmi DPP WALUBI'}
              </p>

              {/* PEMUTAR AUDIO HIMNE WALUBI */}
              {content.himne?.audioUrl && (
                <div className="max-w-md mx-auto my-4 p-4 rounded-2xl bg-white/90 backdrop-blur-sm border border-amber-200 shadow-sm space-y-2.5 text-left">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-700 px-1">
                    <span className="flex items-center gap-1.5 text-red-600">
                      <Music className="w-4 h-4 animate-bounce" />
                      <span>Dengarkan Rekaman Audio Resmi</span>
                    </span>
                    <a
                      href={content.himne.audioUrl}
                      download="Himne-WALUBI.mp3"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-amber-700 hover:text-red-700 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <Download className="w-3.5 h-3.5" /> Unduh MP3
                    </a>
                  </div>
                  <audio
                    controls
                    src={content.himne.audioUrl}
                    className="w-full h-10 rounded-xl"
                  />
                </div>
              )}
              
              <div className="max-w-xl mx-auto space-y-6 text-base font-semibold text-gray-800 leading-relaxed pt-2">
                {content.himne?.stanzas?.map((stanza, idx) => (
                  <p key={idx} className="whitespace-pre-line border-b border-amber-200/50 pb-4 last:border-0">
                    {stanza}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SECTION: TIM SEKRETARIAT */}
        {activeTab === 'sekretariat' && (() => {
          const rawStaff = Array.isArray(content.sekretariat?.staff) && content.sekretariat.staff.length > 0
            ? content.sekretariat.staff
            : DEFAULT_ORGANIZATION_CONTENT.sekretariat.staff;

          // Filter out The Sim Hoat, ensure Yoga Sunjaya is present, and place Mansyur at #9
          let rawList = Array.isArray(rawStaff) && rawStaff.length > 0 ? [...rawStaff] : [...DEFAULT_ORGANIZATION_CONTENT.sekretariat.staff];
          const hasYoga = rawList.some(s => (s?.name || '').toLowerCase().includes('yoga sunjaya'));
          if (!hasYoga) {
            rawList.push({ no: rawList.length + 1, name: "Yoga Sunjaya", role: "Sekretariat", photo: "" });
          }

          const mansyurItem = rawList.find(s => (s?.name || '').toLowerCase().includes('mansyur'));
          if (mansyurItem) {
            rawList = rawList.filter(s => !((s?.name || '').toLowerCase().includes('mansyur')));
            rawList.push(mansyurItem);
          }

          const cleanedStaff = rawList
            .filter(stf => !((stf?.name || '').toLowerCase().includes('sim hoat')))
            .map((stf, idx) => ({
              ...stf,
              no: idx + 1,
              photo: stf.photo || (stf.name?.toLowerCase().includes('rusidi') ? '/images/staff/rusidi.webp' : '')
            }));

          const kepala = cleanedStaff.find(stf =>
            (stf.role || '').toLowerCase().includes('kepala') || (stf.name || '').toLowerCase().includes('hendra harjadi')
          ) || cleanedStaff[0] || { no: 1, name: 'Hendra Harjadi', role: 'Kepala Sekretariat', photo: '' };

          const kepalaIdx = cleanedStaff.findIndex(s => s === kepala || s.name === kepala.name);
          const anggota = cleanedStaff.filter((_, i) => i !== (kepalaIdx >= 0 ? kepalaIdx : 0));

          return (
            <div className="space-y-8 animate-fadeIn">
              {/* 1. Modern Hero Banner (Khusus Tampilan Admin, disembunyikan untuk Antarmuka Pengguna UI) */}
              {isAdmin && (
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-red-950 to-slate-900 text-white p-6 sm:p-8 md:p-10 shadow-2xl border border-red-900/40">
                  <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-amber-600/15 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-3 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/30 text-xs font-bold uppercase tracking-wider">
                          <Shield className="w-3.5 h-3.5 text-red-400" />
                          Kesekretariatan Jenderal
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold">
                          <Award className="w-3.5 h-3.5 text-amber-400" />
                          DPP WALUBI 2025–2030
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-semibold">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                          Pelayanan Aktif
                        </span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight">
                        {content.sekretariat?.title || 'Tim Sekretariat Jenderal DPP WALUBI'}
                      </h2>

                      <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-gray-300 font-medium">
                        <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
                          <Users className="w-4 h-4 text-amber-400" />
                          <span><strong>{cleanedStaff.length}</strong> Personel Tim</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
                          <Camera className="w-4 h-4 text-sky-400" />
                          <span>Klik foto untuk upload & perbarui gambar</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setIsEditorOpen(true)}
                        className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg hover:shadow-red-600/30 transition-all cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                        <span>Kelola Tim Sekretariat</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleResetSekretariat}
                        className="px-4 py-2 bg-white/10 hover:bg-white/20 text-gray-200 rounded-xl font-medium text-xs flex items-center justify-center gap-2 border border-white/20 transition-all cursor-pointer"
                        title="Kembalikan susunan tim ke standar default resmi"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Reset ke Default</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. Featured Leadership Card: Kepala Sekretariat */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500/10 via-white to-red-500/10 border-2 border-amber-400/80 p-6 sm:p-8 shadow-lg">
                <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6 sm:gap-8">
                  {/* Avatar Slot with Click-to-Upload: 4x6 cm Portrait */}
                  <div className="relative group shrink-0">
                    <input
                      type="file"
                      ref={(el) => (staffFileInputRefs.current[kepalaIdx >= 0 ? kepalaIdx : 0] = el)}
                      onChange={(e) => handleUploadStaffPhoto(kepalaIdx >= 0 ? kepalaIdx : 0, e.target.files?.[0])}
                      accept="image/*"
                      className="hidden"
                    />
                    <div
                      onClick={() => isAdmin && staffFileInputRefs.current[kepalaIdx >= 0 ? kepalaIdx : 0]?.click()}
                      className={`w-40 sm:w-48 aspect-[4/6] rounded-3xl overflow-hidden shadow-xl border-4 border-amber-400/80 bg-gradient-to-br from-amber-100 via-orange-50 to-red-100 relative flex items-center justify-center group/avatar transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${
                        isAdmin ? 'cursor-pointer' : ''
                      }`}
                      title={isAdmin ? "Klik untuk mengunggah atau mengganti foto Kepala Sekretariat (Ukuran 4x6 cm Portrait)" : kepala.name}
                    >
                      {kepala.photo ? (
                        <img
                          src={kepala.photo}
                          alt={kepala.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover/avatar:scale-105"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-amber-900/70 p-4 text-center">
                          <span className="text-4xl sm:text-5xl font-black tracking-wider text-amber-700/80 mb-2">
                            {getLeaderInitials(kepala.name)}
                          </span>
                          <User className="w-8 h-8 text-amber-600/60 mb-1" />
                          <span className="text-[10px] font-bold tracking-wider text-amber-700/70 uppercase">
                            Pasfoto 4x6
                          </span>
                        </div>
                      )}

                      {/* Subtle 4x6 badge indicator */}
                      <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/45 backdrop-blur-xs text-[10px] font-black text-amber-200 tracking-wider">
                        4x6 cm
                      </div>

                      {/* Hover Overlay */}
                      {isAdmin && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-200 p-2 text-center">
                          <Camera className="w-7 h-7 text-amber-300 mb-1" />
                          <span className="text-xs font-bold">Ganti Foto 4x6</span>
                          <span className="text-[10px] text-amber-200 mt-0.5">Klik untuk upload</span>
                        </div>
                      )}

                      {/* Loading Spinner */}
                      {uploadingStaffIndex === (kepalaIdx >= 0 ? kepalaIdx : 0) && (
                        <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center text-white z-20">
                          <Loader2 className="w-8 h-8 text-amber-400 animate-spin mb-1" />
                          <span className="text-xs font-bold">Mengunggah...</span>
                        </div>
                      )}
                    </div>

                    {/* Quick corner camera button */}
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          staffFileInputRefs.current[kepalaIdx >= 0 ? kepalaIdx : 0]?.click();
                        }}
                        className="absolute -bottom-2 -right-2 p-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl shadow-lg border-2 border-white cursor-pointer transition-transform hover:scale-110"
                        title="Klik untuk mengganti foto (Ukuran 4x6 cm)"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Leadership Info */}
                  <div className="flex-1 text-center lg:text-left space-y-3">
                    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                      <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-extrabold uppercase tracking-wide shadow-xs flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5" />
                        Pimpinan Kesekretariatan
                      </span>
                      <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-bold border border-red-200">
                        No. 01
                      </span>
                      <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                        DPP WALUBI Pusat
                      </span>
                    </div>

                    <div>
                      <h3 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                        {kepala.name}
                      </h3>
                      <p className="text-sm font-extrabold text-red-600 uppercase tracking-wide mt-1">
                        {kepala.role || 'Kepala Sekretariat'}
                      </p>
                    </div>

                    {isAdmin && (
                      <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                        <button
                          type="button"
                          onClick={() => staffFileInputRefs.current[kepalaIdx >= 0 ? kepalaIdx : 0]?.click()}
                          className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs rounded-xl border border-amber-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5 text-amber-700" />
                          <span>{kepala.photo ? 'Ganti Foto 4x6 cm' : 'Upload Foto 4x6 cm'}</span>
                        </button>
                        {kepala.photo && (
                          <button
                            type="button"
                            onClick={() => handleRemoveStaffPhoto(kepalaIdx >= 0 ? kepalaIdx : 0)}
                            className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 font-medium text-xs rounded-xl border border-red-200 flex items-center gap-1 transition-colors cursor-pointer"
                            title="Hapus foto saat ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus Foto</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 3. Grid: Anggota Tim Sekretariat (Format Pasfoto 4x6 Portrait) */}
              <div className="space-y-4 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-red-600" />
                    <h3 className="text-lg font-black text-gray-900 tracking-tight">
                      Anggota Tim Pelaksana Sekretariat ({anggota.length} Personel)
                    </h3>
                  </div>
                  {isAdmin && (
                    <span className="text-xs text-gray-500 flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-gray-400" />
                      Klik foto untuk mengunggah / mengganti pasfoto ukuran 4x6 cm portrait
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
                  {anggota.map((stf, idx) => {
                    const actualIdx = cleanedStaff.findIndex(s => s === stf || s.name === stf.name);
                    const gradientClass = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];

                    return (
                      <div
                        key={stf.name + idx}
                        className="group bg-white rounded-3xl p-5 border border-gray-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col items-center text-center relative overflow-hidden"
                      >
                        {/* Decorative top stripe */}
                        <div className={`absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r ${gradientClass}`} />

                        {/* Top Number & Role Badges */}
                        <div className="w-full flex items-center justify-between pt-1">
                          <span className="font-mono text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-lg border border-gray-200">
                            #0{stf.no || (idx + 2)}
                          </span>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
                            {stf.role || 'Sekretariat'}
                          </span>
                        </div>

                        {/* Interactive Photo Slot with Click-to-Upload: 4x6 cm Portrait */}
                        <div className="relative my-4 group/photo">
                          <input
                            type="file"
                            ref={(el) => (staffFileInputRefs.current[actualIdx] = el)}
                            onChange={(e) => handleUploadStaffPhoto(actualIdx, e.target.files?.[0])}
                            accept="image/*"
                            className="hidden"
                          />

                          <div
                            onClick={() => isAdmin && staffFileInputRefs.current[actualIdx]?.click()}
                            className={`w-32 sm:w-36 aspect-[4/6] rounded-2xl overflow-hidden shadow-md group-hover:shadow-xl border-2 border-gray-200 group-hover:border-red-400 bg-slate-50 relative flex items-center justify-center transition-all duration-300 group-hover:scale-105 ${
                              isAdmin ? 'cursor-pointer' : ''
                            }`}
                            title={isAdmin ? `Klik untuk mengunggah atau mengganti foto ${stf.name} (Ukuran 4x6 cm Portrait)` : stf.name}
                          >
                            {stf.photo ? (
                              <img
                                src={stf.photo}
                                alt={stf.name}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className={`w-full h-full bg-gradient-to-br ${gradientClass} flex flex-col items-center justify-center text-white p-3`}>
                                <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center mb-1.5">
                                  <User className="w-5 h-5 text-white" />
                                </div>
                                <span className="text-2xl font-black tracking-wider text-white drop-shadow-xs">
                                  {getLeaderInitials(stf.name)}
                                </span>
                                <span className="text-[10px] text-white/90 font-medium mt-1">Pasfoto 4x6</span>
                              </div>
                            )}

                            {/* Subtle 4x6 badge indicator */}
                            <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/40 backdrop-blur-xs text-[9px] font-bold text-white/90">
                              4x6
                            </div>

                            {/* Hover Overlay */}
                            {isAdmin && (
                              <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white opacity-0 group-hover/photo:opacity-100 transition-opacity duration-200 p-2">
                                <Camera className="w-6 h-6 text-amber-300 mb-1" />
                                <span className="text-[11px] font-bold">Ganti Foto 4x6</span>
                                <span className="text-[9px] text-gray-200">Klik di sini</span>
                              </div>
                            )}

                            {/* Loading Spinner */}
                            {uploadingStaffIndex === actualIdx && (
                              <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center text-white z-20">
                                <Loader2 className="w-6 h-6 text-red-500 animate-spin mb-1" />
                                <span className="text-[10px] font-bold">Mengunggah...</span>
                              </div>
                            )}
                          </div>

                          {/* Quick camera badge button */}
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                staffFileInputRefs.current[actualIdx]?.click();
                              }}
                              className="absolute -bottom-1 -right-1 p-1.5 bg-white hover:bg-red-50 text-gray-700 hover:text-red-600 rounded-xl shadow-md border border-gray-200 cursor-pointer transition-transform hover:scale-110"
                              title="Unggah / ganti foto 4x6"
                            >
                              <Camera className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Staf Info */}
                        <div className="space-y-1 w-full">
                          <h4 className="text-base font-extrabold text-gray-900 group-hover:text-red-700 transition-colors leading-snug line-clamp-2">
                            {stf.name}
                          </h4>
                          <p className="text-xs font-semibold text-gray-500">
                            {stf.role || 'Sekretariat'}
                          </p>
                        </div>

                        {/* Card Footer: Upload hint & remove */}
                        {isAdmin && (
                          <div className="w-full pt-3 mt-3 border-t border-gray-100 flex items-center justify-between text-[11px]">
                            <button
                              type="button"
                              onClick={() => staffFileInputRefs.current[actualIdx]?.click()}
                              className="text-gray-400 group-hover:text-red-600 font-medium flex items-center gap-1 hover:underline cursor-pointer"
                            >
                              <Upload className="w-3 h-3" />
                              <span>{stf.photo ? 'Ganti 4x6' : 'Upload 4x6'}</span>
                            </button>

                            {stf.photo && (
                              <button
                                type="button"
                                onClick={() => handleRemoveStaffPhoto(actualIdx)}
                                className="text-gray-400 hover:text-red-600 p-1 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                                title="Hapus foto staf ini"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. Kantor & Layanan Informasi Sekretariat */}
              <div className="rounded-3xl bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 border border-gray-200/90 p-6 sm:p-8 shadow-xs">
                <div className="max-w-4xl mx-auto">
                  <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200">
                    <Building2 className="w-5 h-5 text-red-600" />
                    <h3 className="text-base sm:text-lg font-black text-gray-900">
                      Informasi Pelayanan Kantor Sekretariat Jenderal DPP WALUBI
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-gray-600">
                    <div className="space-y-1.5 p-4 bg-white rounded-2xl border border-gray-200 shadow-xs">
                      <div className="flex items-center gap-2 text-red-700 font-bold text-xs uppercase tracking-wider">
                        <MapPin className="w-4 h-4" />
                        <span>Alamat Kantor Pusat</span>
                      </div>
                      <p className="font-semibold text-gray-900 leading-snug">
                        Gedung BERCA Lantai 2
                      </p>
                      <p className="text-gray-500 leading-relaxed">
                        Jl. Abdul Muis No.62 Jakarta Pusat - DKI Jakarta 10160
                      </p>
                    </div>

                    <div className="space-y-1.5 p-4 bg-white rounded-2xl border border-gray-200 shadow-xs">
                      <div className="flex items-center gap-2 text-blue-700 font-bold text-xs uppercase tracking-wider">
                        <Phone className="w-4 h-4" />
                        <span>Kontak Resmi & Surat</span>
                      </div>
                      <p className="font-semibold text-gray-900">
                        Telp: +62 21 - 3518801
                      </p>
                      <p className="text-gray-500">
                        Fax: +62 21 - 3522240
                      </p>
                      <p className="text-red-600 font-medium pt-0.5">
                        Email: dpp@walubi.or.id
                      </p>
                    </div>

                    <div className="space-y-1.5 p-4 bg-white rounded-2xl border border-gray-200 shadow-xs">
                      <div className="flex items-center gap-2 text-amber-700 font-bold text-xs uppercase tracking-wider">
                        <Clock className="w-4 h-4" />
                        <span>Jam Kerja Pelayanan</span>
                      </div>
                      <p className="font-semibold text-gray-900">
                        Senin – Jumat: 08.00 – 14.00 WIB
                      </p>
                      <p className="text-gray-500 leading-relaxed">
                        Sabtu, Minggu & Hari Libur Nasional: Tutup (Kecuali agenda khusus/kegiatan nasional WALUBI)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

      </div>
      </ScrollReveal>

      {/* Organization Content Editor Modal */}
      <OrganizationEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        initialSection={activeTab}
        onSuccess={(msg) => showToast(msg)}
      />

      {/* IMPORT STRUKTUR ORGANISASI MODAL */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden my-4 border border-gray-100 flex flex-col max-h-[92vh]">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#163a83] to-[#0f2352] text-white sticky top-0 z-20">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-amber-300">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base">Impor Struktur Organisasi</h3>
                  <p className="text-xs text-blue-200">Perbarui susunan kepengurusan melalui berkas JSON resmi</p>
                </div>
              </div>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleExecuteImport} className="p-6 overflow-y-auto space-y-5 text-xs text-gray-700">
              
              {/* File Upload Box */}
              <div className="p-5 border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50 text-center space-y-2">
                <FileJson className="w-8 h-8 text-blue-600 mx-auto" />
                <p className="font-bold text-gray-900 text-sm">
                  Pilih Berkas JSON Struktur Organisasi
                </p>
                <p className="text-gray-500 text-[11px] max-w-md mx-auto">
                  Unggah berkas cadangan struktur (*.json) yang telah diekspor sebelumnya untuk memperbarui seluruh susunan kepengurusan.
                </p>
                <input
                  type="file"
                  accept=".json,application/json"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer transition-colors shadow-xs inline-flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Jelajahi Berkas Komputer</span>
                </button>
              </div>

              {/* Error Notification */}
              {importFileError && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{importFileError}</span>
                </div>
              )}

              {/* Preview Box */}
              {importPreview && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 font-bold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Berkas JSON Valid dan Siap Diterapkan</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                    <div className="bg-white p-2.5 rounded-xl border border-emerald-200">
                      <span className="text-gray-500 block">Periode</span>
                      <strong className="text-gray-900">{importPreview.period}</strong>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-emerald-200">
                      <span className="text-gray-500 block">Pimpinan</span>
                      <strong className="text-gray-900">{importPreview.leadersCount} Pimpinan</strong>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-emerald-200">
                      <span className="text-gray-500 block">Wasekjen</span>
                      <strong className="text-gray-900">{importPreview.wasekjenCount} Tokoh</strong>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-emerald-200">
                      <span className="text-gray-500 block">Bidang</span>
                      <strong className="text-gray-900">{importPreview.bidangCount} Bidang</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Security Captcha */}
              <div className="space-y-1.5 pt-2 border-t border-gray-100">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Verifikasi Keamanan Administrator
                </label>
                <CaptchaBox
                  onValidate={(isValid) => {
                    setIsCaptchaValid(isValid);
                    if (isValid) setCaptchaError('');
                  }}
                />
                {captchaError && (
                  <p className="text-xs text-red-600 font-bold mt-1">{captchaError}</p>
                )}
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!importJsonText || !isCaptchaValid}
                  className={`px-5 py-2.5 rounded-xl font-bold text-white shadow-md flex items-center gap-2 cursor-pointer transition-all ${
                    importJsonText && isCaptchaValid
                      ? 'bg-emerald-600 hover:bg-emerald-500 cursor-pointer'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Terapkan Struktur Organisasi</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Bagan Personalia Editor Modal */}
      <BaganPersonaliaEditorModal
        isOpen={isBaganEditorOpen}
        onClose={() => setIsBaganEditorOpen(false)}
        organizationContent={content}
        onSave={handleSaveBaganPersonalia}
        initialTab={baganEditorInitialTab}
      />

    </div>
  );
}
