import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  Shield,
  Brain,
  Search,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Copy,
  Check,
  Bookmark,
  Share2,
  ExternalLink,
  Sliders,
  Type,
  Sun,
  Moon,
  Coffee,
  ArrowLeft,
  Volume2,
  BookMarked,
  Filter,
  RefreshCw,
  Compass,
  AlertCircle,
  Layers,
  Home,
  Edit3
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import TipitakaLiveEditorModal from '../components/admin/TipitakaLiveEditorModal';
import {
  STRATA_LIST,
  COLLECTION_METADATA,
  PITAKA_LIST,
  TIPITAKA_BOOKS,
  POPULAR_RECOMMENDED_TEXTS
} from '../data/tipitakaCatalogData';
import { TIPITAKA_CORE_TEXTS } from '../data/tipitakaCoreTexts';
import { fetchTipitakaSettingsApi } from '../services/api';

const getCollectionIcon = (iconName) => {
  switch (iconName) {
    case 'Shield':
      return Shield;
    case 'BookOpen':
      return BookOpen;
    case 'Brain':
      return Brain;
    case 'Sparkles':
      return Sparkles;
    case 'Layers':
      return Layers;
    case 'BookMarked':
      return BookMarked;
    case 'Type':
      return Type;
    case 'Compass':
      return Compass;
    default:
      return BookOpen;
  }
};

export default function TipitakaPage({ onNavigate, params = {} }) {
  const { currentUser, isAuthenticated } = useAdmin();
  const isAdmin = Boolean(
    isAuthenticated && (
      currentUser?.role === 'Super Administrator' ||
      currentUser?.role === 'Administrator' ||
      currentUser?.role === 'Tim Media WALUBI'
    )
  );

  // Live Editor State
  const [isLiveEditorOpen, setIsLiveEditorOpen] = useState(false);
  const [editorTargetVerseIdx, setEditorTargetVerseIdx] = useState(null);
  const [customRevisionsMap, setCustomRevisionsMap] = useState({});

  // Navigation & Canon State
  // Strata Kanonika State: 'mula' | 'atta' | 'tika' | 'anya'
  const [activeStratum, setActiveStratum] = useState(() => {
    if (params.stratum) return params.stratum;
    if (params.pitaka) {
      if (['vinaya', 'sutta', 'abhidhamma', 'vp', 'sp', 'ap'].includes(params.pitaka)) return 'mula';
      if (params.pitaka.startsWith('atta-') || params.pitaka === 'atthakatha' || params.pitaka === 'atta') return 'atta';
      if (params.pitaka.startsWith('tika-') || params.pitaka.startsWith('tika2-') || params.pitaka === 'tika') return 'tika';
      if (params.pitaka.startsWith('anya-') || params.pitaka === 'anya') return 'anya';
    }
    return 'mula';
  });

  const [activePitaka, setActivePitaka] = useState(params.pitaka || 'sp');
  const [selectedBookId, setSelectedBookId] = useState(params.book || 'kn-dhp');
  const [selectedChapterId, setSelectedChapterId] = useState(params.chapter || 'dhp-v1');
  
  // Reader Customization State
  // Display Mode: 'interlinear' (Pali + Indonesia) | 'indo' (Indonesia Saja) | 'pali' (Pali Saja)
  const [displayMode, setDisplayMode] = useState(() => {
    return localStorage.getItem('tipitaka_display_mode') || 'interlinear';
  });
  
  // Font Size: 'sm' (14px) | 'base' (16px) | 'lg' (18px) | 'xl' (21px)
  const [fontSize, setFontSize] = useState(() => {
    return localStorage.getItem('tipitaka_font_size') || 'base';
  });

  // Theme: 'sepia' (Kuno/Perkamen) | 'light' (Terang Bersih) | 'dark' (Malam Gelap)
  const [readerTheme, setReaderTheme] = useState(() => {
    return localStorage.getItem('tipitaka_reader_theme') || 'sepia';
  });

  // In-text Search & Filter
  const [verseSearch, setVerseSearch] = useState('');
  const [bookFilterQuery, setBookFilterQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Bookmarks & Toast State
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tipitaka_bookmarks') || '[]');
    } catch {
      return [];
    }
  });
  const [copiedId, setCopiedId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Remote / On-Demand Sutta Central State
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteError, setRemoteError] = useState(null);
  const [remoteSuttaData, setRemoteSuttaData] = useState(null);

  // Admin Tipitaka Settings
  const [adminSettings, setAdminSettings] = useState(null);

  useEffect(() => {
    fetchTipitakaSettingsApi().then((data) => {
      if (data) {
        setAdminSettings(data);
        if (!localStorage.getItem('tipitaka_display_mode') && data.defaultDisplayMode) {
          setDisplayMode(data.defaultDisplayMode);
        }
        if (!localStorage.getItem('tipitaka_font_size') && data.defaultFontSize) {
          setFontSize(data.defaultFontSize);
        }
        if (!localStorage.getItem('tipitaka_reader_theme') && data.defaultTheme) {
          setReaderTheme(data.defaultTheme);
        }
      }
    });
  }, []);

  // Sync state with localStorage
  useEffect(() => {
    localStorage.setItem('tipitaka_display_mode', displayMode);
  }, [displayMode]);

  useEffect(() => {
    localStorage.setItem('tipitaka_font_size', fontSize);
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem('tipitaka_reader_theme', readerTheme);
  }, [readerTheme]);

  useEffect(() => {
    localStorage.setItem('tipitaka_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Handle URL params updates
  useEffect(() => {
    if (params.stratum && params.stratum !== activeStratum) {
      setActiveStratum(params.stratum);
    }
    if (params.pitaka && params.pitaka !== activePitaka) {
      setActivePitaka(params.pitaka);
      if (['vinaya', 'sutta', 'abhidhamma', 'vp', 'sp', 'ap'].includes(params.pitaka)) {
        setActiveStratum('mula');
      } else if (params.pitaka.startsWith('atta-') || params.pitaka === 'atthakatha' || params.pitaka === 'atta') {
        setActiveStratum('atta');
      } else if (params.pitaka.startsWith('tika-') || params.pitaka.startsWith('tika2-') || params.pitaka === 'tika') {
        setActiveStratum('tika');
      } else if (params.pitaka.startsWith('anya-') || params.pitaka === 'anya') {
        setActiveStratum('anya');
      }
    }
    if (params.book && params.book !== selectedBookId) {
      setSelectedBookId(params.book);
    }
    if (params.chapter && params.chapter !== selectedChapterId) {
      setSelectedChapterId(params.chapter);
    }
  }, [params]);

  // Auto-scroll ke verse spesifik jika diarahkan dari Kutipan atau Tautan Langsung
  useEffect(() => {
    if (params.verse) {
      const timer = setTimeout(() => {
        const verseEl =
          document.getElementById(`verse-${params.verse}`) ||
          document.getElementById(`verse-dhp${params.verse}`);
        if (verseEl) {
          verseEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          verseEl.classList.add('ring-4', 'ring-amber-500/80', 'ring-offset-2');
          setTimeout(() => {
            verseEl.classList.remove('ring-4', 'ring-amber-500/80', 'ring-offset-2');
          }, 3500);
        }
      }, 450);
      return () => clearTimeout(timer);
    }
  }, [params.verse, selectedChapterId]);

  // Current active stratum metadata
  const currentStratumMeta = useMemo(() => {
    return STRATA_LIST.find((s) => s.id === activeStratum) || STRATA_LIST[0];
  }, [activeStratum]);

  // Collections for current active stratum
  const activeStratumCollections = useMemo(() => {
    const stratum = STRATA_LIST.find((s) => s.id === activeStratum) || STRATA_LIST[0];
    return stratum.collections
      .map((colId) => COLLECTION_METADATA[colId])
      .filter(Boolean);
  }, [activeStratum]);

  // Current active pitaka metadata
  const currentPitakaMeta = useMemo(() => {
    if (COLLECTION_METADATA[activePitaka]) {
      return COLLECTION_METADATA[activePitaka];
    }
    const foundOld = PITAKA_LIST.find((p) => p.id === activePitaka);
    if (foundOld) return foundOld;
    return {
      id: activePitaka,
      name: activePitaka,
      paliName: activePitaka,
      badge: 'Koleksi Kanon',
      desc: '',
      icon: 'BookOpen'
    };
  }, [activePitaka]);

  // Stratum & Collection switch handlers
  const handleStratumChange = (stratumId) => {
    setActiveStratum(stratumId);
    const stratum = STRATA_LIST.find((s) => s.id === stratumId);
    if (!stratum) return;

    // Deteksi rumpun pitaka saat ini (Vinaya, Sutta, atau Abhidhamma)
    let family = 'sp';
    if (activePitaka.includes('ap')) family = 'ap';
    else if (activePitaka.includes('vp')) family = 'vp';
    else if (activePitaka.includes('sp')) family = 'sp';

    let targetColId = null;
    if (stratumId === 'mula') {
      targetColId = family === 'ap' ? 'ap' : family === 'vp' ? 'vp' : 'sp';
    } else if (stratumId === 'atta') {
      targetColId = family === 'ap' ? 'atta-ap' : family === 'vp' ? 'atta-vp' : 'atta-sp';
    } else if (stratumId === 'tika') {
      targetColId = family === 'ap' ? 'tika-ap' : family === 'vp' ? 'tika-vp' : 'tika-sp';
    } else if (stratumId === 'anya') {
      targetColId = activePitaka.startsWith('anya-') ? activePitaka : 'anya-visuddhimagga';
    }

    if (!targetColId || !stratum.collections.includes(targetColId)) {
      targetColId = stratum.defaultPitaka || stratum.collections[0];
    }

    handleCollectionChange(targetColId);
  };

  const handleCollectionChange = (colId) => {
    setActivePitaka(colId);
    const books = TIPITAKA_BOOKS[colId] || [];
    if (books.length > 0) {
      const firstBook = books[0];
      setSelectedBookId(firstBook.id);
      if (firstBook.sections && firstBook.sections.length > 0) {
        setSelectedChapterId(firstBook.sections[0].id);
      } else if (firstBook.sampleSuttas && firstBook.sampleSuttas.length > 0) {
        setSelectedChapterId(firstBook.sampleSuttas[0].uid);
      }
    }
  };

  // Books list for current pitaka
  const availableBooks = useMemo(() => {
    let list = TIPITAKA_BOOKS[activePitaka];
    if (!list || list.length === 0) {
      for (const k of Object.keys(TIPITAKA_BOOKS)) {
        const found = TIPITAKA_BOOKS[k]?.find((b) => b.id === activePitaka);
        if (found) {
          list = [found];
          break;
        }
      }
    }
    if (!list) list = [];
    if (!bookFilterQuery.trim()) return list;
    const q = bookFilterQuery.toLowerCase();
    return list.filter(
      (b) =>
        b.titlePali.toLowerCase().includes(q) ||
        b.titleId.toLowerCase().includes(q) ||
        b.desc.toLowerCase().includes(q) ||
        (b.nikaya && b.nikaya.toLowerCase().includes(q))
    );
  }, [activePitaka, bookFilterQuery]);

  // Current selected book
  const currentBook = useMemo(() => {
    let list = TIPITAKA_BOOKS[activePitaka];
    if (!list || list.length === 0) {
      for (const k of Object.keys(TIPITAKA_BOOKS)) {
        const found = TIPITAKA_BOOKS[k]?.find((b) => b.id === activePitaka);
        if (found) {
          list = [found];
          break;
        }
      }
    }
    if (!list) list = [];
    const found = list.find((b) => b.id === selectedBookId);
    return found || list[0] || null;
  }, [activePitaka, selectedBookId]);

  // Auto-select first chapter when book changes if not set
  useEffect(() => {
    if (currentBook) {
      if (currentBook.sections && currentBook.sections.length > 0) {
        const hasChapter = currentBook.sections.some((s) => s.id === selectedChapterId);
        if (!hasChapter) {
          setSelectedChapterId(currentBook.sections[0].id);
        }
      } else if (currentBook.sampleSuttas && currentBook.sampleSuttas.length > 0) {
        const hasSample = currentBook.sampleSuttas.some((s) => s.uid === selectedChapterId);
        if (!hasSample) {
          setSelectedChapterId(currentBook.sampleSuttas[0].uid);
        }
      }
    }
  }, [currentBook]);

  // Active chapter metadata
  const currentChapterMeta = useMemo(() => {
    if (!currentBook) return null;
    if (currentBook.sections) {
      return currentBook.sections.find((s) => s.id === selectedChapterId) || currentBook.sections[0];
    }
    if (currentBook.sampleSuttas) {
      return currentBook.sampleSuttas.find((s) => s.uid === selectedChapterId) || currentBook.sampleSuttas[0];
    }
    return null;
  }, [currentBook, selectedChapterId]);

  // Fetch remote text & server custom revisions
  useEffect(() => {
    let isMounted = true;
    const uidToFetch = currentChapterMeta?.uid || selectedChapterId;
    if (!uidToFetch) return;

    // Jika sudah ada revisi kustom lokal di memori, pakai langsung
    if (customRevisionsMap[uidToFetch] || customRevisionsMap[selectedChapterId]) {
      setRemoteLoading(false);
      setRemoteError(null);
      return;
    }

    const isLocal = TIPITAKA_CORE_TEXTS && TIPITAKA_CORE_TEXTS[selectedChapterId];

    // Selalu periksa apakah ada revisi kustom tersimpan dari administrator di server
    fetch(`/api/tipitaka/sutta/${encodeURIComponent(uidToFetch)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        if (data && data.segments) {
          if (data.isCustomRevision) {
            setCustomRevisionsMap((prev) => ({
              ...prev,
              [uidToFetch]: data,
              [selectedChapterId]: data
            }));
          } else if (!isLocal) {
            setRemoteSuttaData(data);
          }
        }
        setRemoteLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        if (!isLocal) {
          console.warn('Could not load remote Sutta segments:', err);
          setRemoteError(
            'Teks lengkap untuk bab ini belum dimuat ke cache offline. Silakan pilih salah satu dari 26 Vagga Dhammapada atau Sutta Paritta Utama yang telah tersedia lengkap secara instan.'
          );
        }
        setRemoteLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedChapterId, currentChapterMeta, customRevisionsMap]);

  // Active Chapter Verses (Prioritaskan revisi kustom live administrator)
  const activeChapterData = useMemo(() => {
    const uid = currentChapterMeta?.uid || selectedChapterId;
    if (customRevisionsMap[uid]) {
      return customRevisionsMap[uid];
    }
    if (customRevisionsMap[selectedChapterId]) {
      return customRevisionsMap[selectedChapterId];
    }
    if (TIPITAKA_CORE_TEXTS && TIPITAKA_CORE_TEXTS[selectedChapterId]) {
      return TIPITAKA_CORE_TEXTS[selectedChapterId];
    }
    if (remoteSuttaData && remoteSuttaData.segments) {
      return remoteSuttaData;
    }
    return null;
  }, [selectedChapterId, currentChapterMeta, customRevisionsMap, remoteSuttaData]);

  // Filtered Verses by search query
  const displayedVerses = useMemo(() => {
    if (!activeChapterData || !activeChapterData.segments) return [];
    if (!verseSearch.trim()) return activeChapterData.segments;
    const q = verseSearch.toLowerCase();
    return activeChapterData.segments.filter(
      (seg) =>
        (seg.pali && seg.pali.toLowerCase().includes(q)) ||
        (seg.indo && seg.indo.toLowerCase().includes(q)) ||
        (seg.citation && seg.citation.toLowerCase().includes(q)) ||
        String(seg.verseNumber).includes(q)
    );
  }, [activeChapterData, verseSearch]);

  // Copy Verse Function
  const handleCopyVerse = (seg) => {
    let copyText = '';
    if (displayMode === 'interlinear') {
      copyText = `[Pāḷi] ${seg.pali}\n\n[Terjemahan Indonesia] ${seg.indo}\n\n— ${seg.citation || 'Kanon Tipitaka'}`;
    } else if (displayMode === 'indo') {
      copyText = `${seg.indo}\n\n— ${seg.citation || 'Kanon Tipitaka'}`;
    } else {
      copyText = `${seg.pali}\n\n— ${seg.citation || 'Kanon Tipitaka'}`;
    }

    navigator.clipboard.writeText(copyText).then(() => {
      setCopiedId(seg.id);
      showToast('Bait berhasil disalin ke papan klip');
      setTimeout(() => setCopiedId(null), 2200);
    });
  };

  // Toggle Bookmark
  const handleToggleBookmark = (seg) => {
    const isBookmarked = bookmarks.some((b) => b.id === seg.id);
    let updated;
    if (isBookmarked) {
      updated = bookmarks.filter((b) => b.id !== seg.id);
      showToast('Tanda baca dihapus');
    } else {
      updated = [
        ...bookmarks,
        {
          id: seg.id,
          citation: seg.citation,
          pali: seg.pali.slice(0, 100),
          indo: seg.indo.slice(0, 100),
          chapterId: selectedChapterId,
          bookId: selectedBookId,
          pitakaId: activePitaka,
          createdAt: new Date().toISOString()
        }
      ];
      showToast('Bait ditambahkan ke Penanda Baca');
    }
    setBookmarks(updated);
  };

  // Share Verse
  const handleShareVerse = (seg) => {
    const shareUrl = `${window.location.origin}/#tipitaka?pitaka=${activePitaka}&book=${selectedBookId}&chapter=${selectedChapterId}&verse=${seg.id}`;
    if (navigator.share) {
      navigator.share({
        title: `${seg.citation || 'Kitab Suci Tipitaka'} - WALUBI`,
        text: `"${seg.indo.slice(0, 140)}..."\n\nBaca lengkap di Tipitaka Online DPP WALUBI:`,
        url: shareUrl
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareUrl).then(() => {
        showToast('Tautan langsung ke bait disalin ke papan klip');
      });
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Jump directly to recommended item
  const handleSelectRecommended = (rec) => {
    if (['vinaya', 'sutta', 'abhidhamma'].includes(rec.pitakaId)) {
      setActiveStratum('mula');
    } else if (rec.pitakaId.startsWith('atta-') || rec.pitakaId === 'atthakatha') {
      setActiveStratum('atthakatha');
    } else if (rec.pitakaId.startsWith('tika-')) {
      setActiveStratum('tika');
    } else if (rec.pitakaId.startsWith('anya-') || rec.pitakaId === 'tika-anya') {
      setActiveStratum('anya');
    }
    setActivePitaka(rec.pitakaId);
    setSelectedBookId(rec.bookId);
    setSelectedChapterId(rec.chapterId);
    window.scrollTo({ top: 380, behavior: 'smooth' });
  };

  // Styling helper based on Reader Theme
  const themeStyles = useMemo(() => {
    switch (readerTheme) {
      case 'sepia':
        return {
          wrapper: 'bg-[#faf6ed] text-[#342416]',
          card: 'bg-[#fffdf7] border-[#ede4d3] shadow-xs text-[#2e1d0f]',
          paliText: 'text-[#693d14] font-serif',
          indoText: 'text-[#382618]',
          badge: 'bg-[#f4ebe0] text-[#78471c] border-[#e6d8c4]',
          accentBorder: 'border-l-amber-600',
          toolbarBg: 'bg-[#f4efe4] border-[#e6ded0] text-[#3c2a1e]'
        };
      case 'dark':
        return {
          wrapper: 'bg-[#18181b] text-gray-100',
          card: 'bg-[#27272a] border-gray-700 shadow-xs text-gray-100',
          paliText: 'text-amber-300 font-serif',
          indoText: 'text-gray-200',
          badge: 'bg-zinc-800 text-amber-300 border-zinc-700',
          accentBorder: 'border-l-amber-500',
          toolbarBg: 'bg-[#222225] border-zinc-700 text-gray-200'
        };
      case 'light':
      default:
        return {
          wrapper: 'bg-gray-50 text-gray-900',
          card: 'bg-white border-gray-200 shadow-xs text-gray-900',
          paliText: 'text-amber-900 font-serif',
          indoText: 'text-gray-700',
          badge: 'bg-amber-50 text-amber-800 border-amber-200',
          accentBorder: 'border-l-amber-600',
          toolbarBg: 'bg-white border-gray-200 text-gray-800'
        };
    }
  }, [readerTheme]);

  // Typography sizing helper
  const fontStyles = useMemo(() => {
    switch (fontSize) {
      case 'sm':
        return {
          pali: 'text-sm sm:text-base leading-relaxed',
          indo: 'text-xs sm:text-sm leading-relaxed'
        };
      case 'lg':
        return {
          pali: 'text-lg sm:text-xl leading-relaxed',
          indo: 'text-base sm:text-lg leading-relaxed'
        };
      case 'xl':
        return {
          pali: 'text-xl sm:text-2xl leading-loose',
          indo: 'text-lg sm:text-xl leading-relaxed'
        };
      case 'base':
      default:
        return {
          pali: 'text-base sm:text-lg leading-relaxed',
          indo: 'text-sm sm:text-base leading-relaxed'
        };
    }
  }, [fontSize]);

  return (
    <div className={`min-h-screen transition-colors duration-200 ${themeStyles.wrapper}`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="bg-gray-950/90 backdrop-blur-md text-white px-4 py-3 rounded-2xl shadow-2xl border border-gray-800 flex items-center gap-3 text-xs sm:text-sm font-semibold">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* ADMIN ANNOUNCEMENT BANNER */}
      {adminSettings?.announcementEnabled && adminSettings?.announcementText && (
        <div className="bg-gradient-to-r from-amber-500/15 via-amber-400/20 to-amber-500/15 border-b border-amber-500/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium text-amber-950 dark:text-amber-100">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{adminSettings.announcementText}</span>
            </div>
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-900 dark:text-amber-200">
              Pengumuman Kanon
            </span>
          </div>
        </div>
      )}

      {/* 1. STRATA KANONIKA LEVEL 1 NAVBAR (Matching tipitaka.app - Mūla, Aṭṭhakathā, Ṭīkā, Añña) */}
      <div className="bg-[#fcfaf7] dark:bg-zinc-900 border-b border-stone-200/90 dark:border-zinc-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-2 overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('home')}
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-200/60 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1.5 mr-1 shrink-0 cursor-pointer"
                title="Kembali ke Beranda"
              >
                <Home className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Beranda</span>
              </button>
              <div className="h-4 w-[1px] bg-stone-300 dark:bg-zinc-700 mr-1 shrink-0" />

              {STRATA_LIST.map((stratum) => {
                const isActive = activeStratum === stratum.id;
                return (
                  <button
                    key={stratum.id}
                    onClick={() => handleStratumChange(stratum.id)}
                    className={`px-3.5 py-1.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                      isActive
                        ? 'bg-[#f1ece1] text-[#2c2219] dark:bg-zinc-800 dark:text-amber-200 shadow-2xs font-bold border border-stone-300/60 dark:border-zinc-700'
                        : 'text-[#584e44] hover:text-[#211a13] dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-stone-100/60 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
                      style={{ backgroundColor: stratum.dotColor }}
                    />
                    <span className="tracking-wide font-serif sm:font-sans">{stratum.name}</span>
                  </button>
                );
              })}
              {/* Divider from tipitaka.app */}
              <div className="h-5 w-[1px] bg-stone-300 dark:bg-zinc-700 mx-1.5 sm:mx-2 shrink-0" />
            </div>

            {/* Quick Stratum description indicator */}
            <div className="hidden md:flex items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
              <span className="font-bold text-stone-700 dark:text-zinc-300">{currentStratumMeta.name}:</span>
              <span className="truncate max-w-sm">{currentStratumMeta.desc}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. PIṬAKA / KOLEKSI LEVEL 2 PILLS BAR (Matching Abhidhamma Piṭaka Pill) */}
      <div className="sticky top-20 z-30 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-gray-200 dark:border-zinc-800 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between overflow-x-auto py-2.5 gap-2 scrollbar-none">
            <div className="flex items-center gap-2">
              {activeStratumCollections.map((col) => {
                const isActive = activePitaka === col.id;
                const IconComponent = getCollectionIcon(col.icon);
                return (
                  <button
                    key={col.id}
                    onClick={() => handleCollectionChange(col.id)}
                    className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-base font-black transition-all flex items-center gap-2.5 whitespace-nowrap cursor-pointer active:scale-95 ${
                      isActive
                        ? 'bg-[#edf2f6] text-[#1c2938] dark:bg-zinc-800 dark:text-white shadow-xs border border-slate-300/80 dark:border-zinc-600 ring-2 ring-slate-400/20'
                        : 'bg-white hover:bg-slate-100/80 text-slate-600 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-400 border border-slate-200/80 dark:border-zinc-700'
                    }`}
                  >
                    <IconComponent
                      className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
                        isActive
                          ? 'text-[#24374e] dark:text-amber-300'
                          : 'text-slate-500 dark:text-zinc-400'
                      }`}
                    />
                    <span>{col.name}</span>
                    <span
                      className={`text-[11px] sm:text-xs font-semibold px-2.5 py-0.5 rounded-full transition-colors ${
                        isActive
                          ? 'bg-[#cbd5e1] text-[#334155] dark:bg-zinc-700 dark:text-zinc-200'
                          : 'bg-slate-200/70 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      {col.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Mobile Sidebar Toggle */}
            <button
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className="lg:hidden px-3.5 py-2 rounded-full bg-amber-100 text-amber-900 text-xs font-bold flex items-center gap-1.5 shrink-0"
            >
              <Filter className="w-3.5 h-3.5 text-amber-700" />
              <span>Pilih Kitab</span>
            </button>
          </div>
        </div>
      </div>

      {/* MAIN CONTAINER: SIDEBAR + READER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDEBAR: BOOK & CHAPTER EXPLORER */}
          <aside
            className={`lg:col-span-4 space-y-5 lg:sticky lg:top-36 ${
              isSidebarOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Search Books Box */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bookFilterQuery}
                onChange={(e) => setBookFilterQuery(e.target.value)}
                placeholder="Cari nama kitab / nikāya..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-amber-500 shadow-2xs"
              />
            </div>

            {/* Book & Chapter Navigation Accordion */}
            <div className="bg-white dark:bg-zinc-800 rounded-3xl border border-gray-200 dark:border-zinc-700 shadow-xs p-3 space-y-2">
              <div className="px-3 py-2 border-b border-gray-100 dark:border-zinc-700 flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Daftar Kitab {currentPitakaMeta.name}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-300">
                  {availableBooks.length} Kitab
                </span>
              </div>

              <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
                {availableBooks.map((book) => {
                  const isBookSelected = selectedBookId === book.id;
                  const sections = book.sections || [];
                  const sampleSuttas = book.sampleSuttas || [];

                  return (
                    <div
                      key={book.id}
                      className={`rounded-2xl transition-all border ${
                        isBookSelected
                          ? 'border-amber-400/80 bg-amber-50/40 dark:bg-amber-950/20 shadow-2xs'
                          : 'border-transparent hover:bg-gray-50 dark:hover:bg-zinc-700/50'
                      }`}
                    >
                      {/* Book Header Button */}
                      <button
                        onClick={() => {
                          setSelectedBookId(book.id);
                          if (sections.length > 0) {
                            setSelectedChapterId(sections[0].id);
                          } else if (sampleSuttas.length > 0) {
                            setSelectedChapterId(sampleSuttas[0].uid);
                          }
                        }}
                        className="w-full text-left p-3 flex items-start justify-between gap-3 cursor-pointer"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-black text-gray-900 dark:text-gray-100">
                              {book.titlePali}
                            </span>
                            {book.isAvailableLocally && (
                              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
                                Offline
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-1">
                            {book.titleId}
                          </p>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-gray-400 transition-transform duration-200 shrink-0 ${
                            isBookSelected ? 'rotate-180 text-amber-600' : ''
                          }`}
                        />
                      </button>

                      {/* Chapters / Sections List inside selected book */}
                      {isBookSelected && (
                        <div className="px-2 pb-2.5 pt-0.5 space-y-1 border-t border-amber-200/50 dark:border-zinc-700/60 mt-1">
                          {sections.map((sec) => {
                            const isChapterActive = selectedChapterId === sec.id;
                            return (
                              <button
                                key={sec.id}
                                onClick={() => {
                                  setSelectedChapterId(sec.id);
                                  setIsSidebarOpen(false);
                                }}
                                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                                  isChapterActive
                                    ? 'bg-amber-600 text-white shadow-2xs font-bold'
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-amber-100/60 dark:hover:bg-zinc-700'
                                }`}
                              >
                                <div className="min-w-0 truncate">
                                  <div className="truncate">{sec.titlePali}</div>
                                  <div
                                    className={`text-[10px] truncate ${
                                      isChapterActive ? 'text-amber-100' : 'text-gray-400'
                                    }`}
                                  >
                                    {sec.titleId}
                                  </div>
                                </div>
                                {sec.verses && (
                                  <span
                                    className={`text-[9px] px-1.5 py-0.5 rounded-full shrink-0 ${
                                      isChapterActive
                                        ? 'bg-amber-800/60 text-amber-100'
                                        : 'bg-gray-100 dark:bg-zinc-700 text-gray-500 dark:text-gray-300'
                                    }`}
                                  >
                                    {sec.verses}
                                  </span>
                                )}
                              </button>
                            );
                          })}

                          {/* Sample Suttas (For Nikayas) */}
                          {sampleSuttas.map((sut) => {
                            const isSutActive = selectedChapterId === sut.uid;
                            return (
                              <button
                                key={sut.uid}
                                onClick={() => {
                                  setSelectedChapterId(sut.uid);
                                  setIsSidebarOpen(false);
                                }}
                                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                                  isSutActive
                                    ? 'bg-amber-600 text-white shadow-2xs font-bold'
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-amber-100/60 dark:hover:bg-zinc-700'
                                }`}
                              >
                                <div className="min-w-0 truncate">
                                  <div className="truncate">{sut.titlePali}</div>
                                  <div
                                    className={`text-[10px] truncate ${
                                      isSutActive ? 'text-amber-100' : 'text-gray-400'
                                    }`}
                                  >
                                    {sut.titleId}
                                  </div>
                                </div>
                                <span className="text-[10px] uppercase font-bold text-amber-500">
                                  {sut.uid}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bookmarks Counter Widget */}
            {bookmarks.length > 0 && (
              <div className="bg-white dark:bg-zinc-800 rounded-3xl border border-gray-200 dark:border-zinc-700 p-4 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-900 dark:text-gray-100">
                    <Bookmark className="w-4 h-4 text-amber-600 fill-amber-600" />
                    <span>Penanda Baca Tersimpan ({bookmarks.length})</span>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm('Hapus seluruh penanda baca yang tersimpan?')) {
                        setBookmarks([]);
                        showToast('Seluruh penanda baca dibersihkan');
                      }
                    }}
                    className="text-[10px] font-semibold text-red-600 hover:underline cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {bookmarks.slice(-3).reverse().map((b) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        setActivePitaka(b.pitakaId);
                        setSelectedBookId(b.bookId);
                        setSelectedChapterId(b.chapterId);
                      }}
                      className="w-full text-left p-2 rounded-xl bg-gray-50 dark:bg-zinc-700/50 hover:bg-amber-50 dark:hover:bg-zinc-700 text-xs text-gray-700 dark:text-gray-300 transition-colors"
                    >
                      <div className="font-bold text-amber-700 dark:text-amber-400">{b.citation}</div>
                      <div className="text-[11px] text-gray-500 truncate">{b.indo}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* RIGHT AREA: INTERLINEAR BILINGUAL READER */}
          <main className="lg:col-span-8 space-y-6">
            
            {/* READER CONTROLS & TOOLBAR */}
            <div className={`p-4 rounded-3xl border shadow-xs space-y-4 ${themeStyles.toolbarBg}`}>
              
              {/* Row 1: Chapter Heading & Summary */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200/60 dark:border-zinc-700 pb-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      {currentBook?.titlePali}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                      {currentChapterMeta?.titlePali || selectedChapterId}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-black tracking-tight text-gray-900 dark:text-gray-100">
                    {currentChapterMeta?.titleId || currentBook?.titleId}
                  </h2>
                </div>

                {/* Sutta / Chapter Badge & Admin Live Edit Button */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                    {displayedVerses.length} Bait / Segmen
                  </span>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditorTargetVerseIdx(null);
                        setIsLiveEditorOpen(true);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer transform hover:-translate-y-0.5"
                      title="Edit materi naskah Pāḷi dan terjemahan Indonesia bab ini secara langsung (Live)"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Materi (Live)</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Row 2: Reading Mode, Font Size, & Theme Switchers */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
                
                {/* 1. Display Mode Switcher (Interlinear / Indo / Pali) */}
                <div className="flex items-center gap-1 bg-black/5 dark:bg-white/10 p-1 rounded-2xl">
                  <button
                    onClick={() => setDisplayMode('interlinear')}
                    className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                      displayMode === 'interlinear'
                        ? 'bg-amber-600 text-white shadow-2xs font-black'
                        : 'text-gray-700 dark:text-gray-300 hover:text-amber-600'
                    }`}
                    title="Tampilkan Teks Pāḷi di atas & Terjemahan Indonesia di bawah (Dwi-Bahasa)"
                  >
                    Dwi-Bahasa (Pāḷi + ID)
                  </button>
                  <button
                    onClick={() => setDisplayMode('indo')}
                    className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                      displayMode === 'indo'
                        ? 'bg-amber-600 text-white shadow-2xs font-black'
                        : 'text-gray-700 dark:text-gray-300 hover:text-amber-600'
                    }`}
                    title="Hanya Bahasa Indonesia"
                  >
                    Hanya Indonesia
                  </button>
                  <button
                    onClick={() => setDisplayMode('pali')}
                    className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                      displayMode === 'pali'
                        ? 'bg-amber-600 text-white shadow-2xs font-black'
                        : 'text-gray-700 dark:text-gray-300 hover:text-amber-600'
                    }`}
                    title="Hanya Bahasa Pāḷi Romanized"
                  >
                    Hanya Pāḷi
                  </button>
                </div>

                {/* 2. Font Size Controls & 3. Themes */}
                <div className="flex items-center gap-3">
                  
                  {/* Font Size Stepper */}
                  <div className="flex items-center gap-1 bg-black/5 dark:bg-white/10 p-1 rounded-2xl">
                    <span className="px-2 text-[10px] font-black uppercase text-gray-500">Huruf:</span>
                    <button
                      onClick={() => setFontSize('sm')}
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs ${
                        fontSize === 'sm' ? 'bg-amber-600 text-white' : 'text-gray-600 dark:text-gray-300'
                      }`}
                      title="Ukuran Kecil"
                    >
                      A-
                    </button>
                    <button
                      onClick={() => setFontSize('base')}
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs ${
                        fontSize === 'base' ? 'bg-amber-600 text-white' : 'text-gray-600 dark:text-gray-300'
                      }`}
                      title="Ukuran Standar"
                    >
                      A
                    </button>
                    <button
                      onClick={() => setFontSize('lg')}
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-sm ${
                        fontSize === 'lg' ? 'bg-amber-600 text-white' : 'text-gray-600 dark:text-gray-300'
                      }`}
                      title="Ukuran Besar"
                    >
                      A+
                    </button>
                    <button
                      onClick={() => setFontSize('xl')}
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-base ${
                        fontSize === 'xl' ? 'bg-amber-600 text-white' : 'text-gray-600 dark:text-gray-300'
                      }`}
                      title="Ukuran Ekstra Besar"
                    >
                      A++
                    </button>
                  </div>

                  {/* Theme Switcher */}
                  <div className="flex items-center gap-1 bg-black/5 dark:bg-white/10 p-1 rounded-2xl">
                    <button
                      onClick={() => setReaderTheme('sepia')}
                      className={`p-1.5 rounded-xl transition-all ${
                        readerTheme === 'sepia'
                          ? 'bg-[#e2d5bd] text-[#55361b] shadow-2xs'
                          : 'text-gray-500 hover:text-amber-700'
                      }`}
                      title="Tema Sepia Kuno (Ramah Mata & Bernuansa Klasik)"
                    >
                      <Coffee className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setReaderTheme('light')}
                      className={`p-1.5 rounded-xl transition-all ${
                        readerTheme === 'light'
                          ? 'bg-white text-gray-900 shadow-2xs'
                          : 'text-gray-500 hover:text-gray-800'
                      }`}
                      title="Tema Terang Bersih"
                    >
                      <Sun className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setReaderTheme('dark')}
                      className={`p-1.5 rounded-xl transition-all ${
                        readerTheme === 'dark'
                          ? 'bg-zinc-800 text-amber-300 shadow-2xs'
                          : 'text-gray-500 hover:text-gray-300'
                      }`}
                      title="Tema Malam / Gelap"
                    >
                      <Moon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Row 3: In-Chapter Keyword Search */}
              <div className="relative pt-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 translate-y-[-20%]" />
                <input
                  type="text"
                  value={verseSearch}
                  onChange={(e) => setVerseSearch(e.target.value)}
                  placeholder="Cari kata kunci dalam bab ini (kata Pāḷi atau Indonesia)..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl text-xs border border-gray-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/80 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
                {verseSearch && (
                  <button
                    onClick={() => setVerseSearch('')}
                    className="absolute right-3 top-1/2 translate-y-[-20%] text-xs text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* REMOTE LOADING SKELETON */}
            {remoteLoading && (
              <div className="py-16 text-center space-y-4">
                <div className="w-12 h-12 rounded-full border-4 border-amber-500 border-t-transparent animate-spin mx-auto" />
                <p className="text-sm font-bold text-gray-600 dark:text-gray-300">
                  Mengambil teks kanonika dari repositori SuttaCentral...
                </p>
                <p className="text-xs text-gray-400">
                  Menyusun format interlinear dwi-bahasa (Pāḷi Romanized & Indonesia)...
                </p>
              </div>
            )}

            {/* REMOTE ERROR NOTICE WITH QUICK FALLBACK */}
            {remoteError && !remoteLoading && (
              <div className="p-6 rounded-3xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/50 space-y-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-200 text-amber-800 mx-auto flex items-center justify-center">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-amber-900 dark:text-amber-200">
                  Informasi Ketersediaan Teks
                </h3>
                <p className="text-xs text-amber-800/90 dark:text-amber-300/90 max-w-lg mx-auto leading-relaxed">
                  {remoteError}
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedBookId('kn-dhp');
                      setSelectedChapterId('dhp-v1');
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md cursor-pointer transition-all active:scale-95"
                  >
                    Buka Dhammapada (Bait 1–20)
                  </button>
                  <button
                    onClick={() => {
                      setSelectedBookId('kn-paritta');
                      setSelectedChapterId('paritta-manggala');
                    }}
                    className="px-4 py-2 rounded-xl bg-white dark:bg-zinc-800 text-amber-900 dark:text-amber-200 font-bold text-xs border border-amber-300 dark:border-amber-700 shadow-xs cursor-pointer transition-all active:scale-95"
                  >
                    Buka Maṅgala Sutta
                  </button>
                </div>
              </div>
            )}

            {/* LIST OF INTERLINEAR VERSE CARDS */}
            {!remoteLoading && (
              <div className="space-y-4">
                {displayedVerses.length === 0 ? (
                  <div className="py-16 text-center space-y-2">
                    <BookOpen className="w-8 h-8 text-gray-400 mx-auto" />
                    <p className="text-sm font-bold text-gray-500">
                      Tidak ditemukan bait dengan kata kunci "{verseSearch}".
                    </p>
                  </div>
                ) : (
                  displayedVerses.map((seg, idx) => {
                    const isBookmarked = bookmarks.some((b) => b.id === seg.id);
                    const isCopied = copiedId === seg.id;

                    return (
                      <article
                        key={seg.id || idx}
                        id={`verse-${seg.id}`}
                        className={`p-5 sm:p-6 rounded-3xl border transition-all duration-200 relative group ${themeStyles.card} ${themeStyles.accentBorder} border-l-4 hover:shadow-md`}
                      >
                        {/* Header: Verse Badge & Quick Actions */}
                        <div className="flex items-center justify-between gap-3 mb-3 border-b border-gray-100/80 dark:border-zinc-700/60 pb-2.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${themeStyles.badge}`}
                            >
                              {seg.citation || `Bait ${seg.verseNumber || idx + 1}`}
                            </span>
                          </div>

                          {/* Quick Verse Actions */}
                          <div className="flex items-center gap-1.5">
                            {/* Copy Verse */}
                            <button
                              onClick={() => handleCopyVerse(seg)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                              title="Salin Bait Ini"
                            >
                              {isCopied ? (
                                <Check className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>

                            {/* Bookmark Verse */}
                            <button
                              onClick={() => handleToggleBookmark(seg)}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                isBookmarked
                                  ? 'text-amber-600 hover:text-amber-700'
                                  : 'text-gray-400 hover:text-amber-600 hover:bg-black/5 dark:hover:bg-white/10'
                              }`}
                              title={isBookmarked ? 'Hapus Tanda Baca' : 'Tandai Bait Ini'}
                            >
                              <Bookmark
                                className={`w-4 h-4 ${isBookmarked ? 'fill-amber-600 text-amber-600' : ''}`}
                              />
                            </button>

                            {/* Share Verse */}
                            <button
                              onClick={() => handleShareVerse(seg)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                              title="Bagikan Bait Ini"
                            >
                              <Share2 className="w-4 h-4" />
                            </button>

                            {/* Admin Live Edit Verse */}
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditorTargetVerseIdx(idx);
                                  setIsLiveEditorOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-amber-700 hover:text-amber-950 hover:bg-amber-100/80 dark:text-amber-400 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                                title="Edit materi bait ini secara live"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* CONTENT: INTERLINEAR BILINGUAL PRESENTATION */}
                        <div className="space-y-4">
                          
                          {/* 1. Upper Block: Pāḷi Romanized Text */}
                          {(displayMode === 'interlinear' || displayMode === 'pali') && seg.pali && (
                            <div className="space-y-1">
                              {displayMode === 'interlinear' && (
                                <div className="text-[10px] font-black uppercase tracking-widest text-amber-700/70 dark:text-amber-400/70">
                                  Pāḷi Romanized
                                </div>
                              )}
                              <p className={`font-semibold tracking-wide ${fontStyles.pali} ${themeStyles.paliText}`}>
                                {seg.pali}
                              </p>
                            </div>
                          )}

                          {/* Subtle Interlinear Decorative Divider */}
                          {displayMode === 'interlinear' && seg.pali && seg.indo && (
                            <div className="relative py-1 flex items-center">
                              <div className="flex-1 border-t border-dashed border-gray-200 dark:border-zinc-700" />
                              <span className="px-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                ☸ Terjemahan Indonesia
                              </span>
                              <div className="flex-1 border-t border-dashed border-gray-200 dark:border-zinc-700" />
                            </div>
                          )}

                          {/* 2. Lower Block: Indonesian Translation */}
                          {(displayMode === 'interlinear' || displayMode === 'indo') && seg.indo && (
                            <div className="space-y-1">
                              {displayMode === 'indo' && (
                                <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                                  Bahasa Indonesia
                                </div>
                              )}
                              <p className={`font-medium ${fontStyles.indo} ${themeStyles.indoText}`}>
                                {seg.indo}
                              </p>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            )}

            {/* BOTTOM CHAPTER NAVIGATION BAR */}
            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-200 dark:border-zinc-800">
              <div className="text-xs text-gray-500 font-medium">
                Kitab Suci Tipiṭaka • Disajikan oleh Dewan Pimpinan Pusat WALUBI
              </div>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-2xs"
              >
                <span>Kembali ke Atas</span>
                <ChevronRight className="w-3.5 h-3.5 -rotate-90" />
              </button>
            </div>
          </main>
        </div>
      </div>

      {/* MODAL EDIT MATERI SECARA LIVE OLEH ADMINISTRATOR */}
      <TipitakaLiveEditorModal
        isOpen={isLiveEditorOpen}
        onClose={() => setIsLiveEditorOpen(false)}
        sectionUid={currentChapterMeta?.uid || selectedChapterId}
        initialData={activeChapterData}
        targetVerseIdx={editorTargetVerseIdx}
        onSaveSuccess={(updatedData) => {
          const uid = currentChapterMeta?.uid || selectedChapterId;
          setCustomRevisionsMap((prev) => ({
            ...prev,
            [selectedChapterId]: updatedData,
            [uid]: updatedData
          }));
          setToastMessage('Materi Tipiṭaka berhasil diperbarui dan dipublikasikan secara live!');
        }}
        onResetSuccess={() => {
          const uid = currentChapterMeta?.uid || selectedChapterId;
          setCustomRevisionsMap((prev) => {
            const next = { ...prev };
            delete next[selectedChapterId];
            if (uid) delete next[uid];
            return next;
          });
          setToastMessage('Naskah berhasil di-reset ke versi kanon standar.');
        }}
      />
    </div>
  );
}
