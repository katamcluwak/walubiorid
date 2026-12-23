import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  User,
  Clock,
  Eye,
  Share2,
  Bookmark,
  Check,
  ArrowLeft,
  ChevronRight,
  Edit3,
  Printer,
  Sparkles,
  Home,
  Quote,
  Hash,
  Images,
  Bot,
  Globe,
  ExternalLink,
  Type,
  Sun,
  Moon,
  Volume2,
  Play,
  Pause,
  Square
} from 'lucide-react';
import { useAdmin, calculateReadTime, extractSmartQuote, parseHashtags, isBoilerplateText } from '../context/AdminContext';
import ArticlePhotoCollage from '../components/common/ArticlePhotoCollage';
import ShareBar from '../components/common/ShareBar';
import ScrollReveal from '../components/common/ScrollReveal';
import { updatePageSEO } from '../utils/seo';
import { sanitizeArticleHtml } from '../utils/sanitizeHtml';
import { formatArticleParagraphs } from '../utils/formatArticleContent';
import { loadArticleFullContent } from '../utils/articleContentLoader';

export default function ArticlePage({
  article,
  onNavigate,
  onSelectArticle,
  allArticles = []
}) {
  const { isAuthenticated } = useAdmin();
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [showOriginalText, setShowOriginalText] = useState(false);

  // Resolusi konten penuh secara on-demand agar initial bundle & halaman baca tetap ultra-ringan
  const [asyncContent, setAsyncContent] = useState(() => article?.content || '');

  useEffect(() => {
    let isMounted = true;
    if (article?.content) {
      setAsyncContent(article.content);
      return () => { isMounted = false; };
    }
    if (!article?.id) {
      setAsyncContent('');
      return () => { isMounted = false; };
    }

    setAsyncContent('');
    loadArticleFullContent(article.id).then((loaded) => {
      if (!isMounted) return;
      if (loaded) {
        setAsyncContent(loaded);
      } else {
        fetch(`/api/articles/${article.id}`)
          .then(res => (res.ok ? res.json() : null))
          .then(res => {
            if (isMounted && res?.data?.content) {
              setAsyncContent(res.data.content);
            }
          })
          .catch(() => {});
      }
    });

    return () => {
      isMounted = false;
    };
  }, [article?.id, article?.content]);

  const effectiveContent = asyncContent || article?.content || '';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (article) {
      updatePageSEO({
        title: article.title,
        description: article.excerpt || article.quote,
        image: article.image,
        url: `${window.location.origin}/berita/${encodeURIComponent(article.id)}`,
        type: 'article'
      });
    }
  }, [article?.id, article]);

  // Compute automatic reading time
  const dynamicReadTime = useMemo(() => {
    if (!article) return '3 min read';
    return calculateReadTime(`${effectiveContent || ''} ${article.excerpt || ''}`);
  }, [article, effectiveContent]);

  // Compute or extract smart pull quote (mengambil intisari sejati dari artikel yang bersangkutan)
  const smartQuote = useMemo(() => {
    if (!article) return null;
    const q = extractSmartQuote(effectiveContent, article.excerpt, article.quote, article.title);
    if (!q || isBoilerplateText(q)) return null;
    return q;
  }, [article, effectiveContent]);

  // Clean and filter excerpt (buang boilerplate jika ada)
  const cleanExcerpt = useMemo(() => {
    if (!article?.excerpt) return null;
    if (isBoilerplateText(article.excerpt)) return null;
    return article.excerpt.trim();
  }, [article?.excerpt]);

  // Reading mode customization: font size & theme (persisted in localStorage)
  const [fontSize, setFontSize] = useState(() => {
    try {
      return localStorage.getItem('walubi_article_font_size') || 'normal';
    } catch {
      return 'normal';
    }
  });

  const [readerTheme, setReaderTheme] = useState(() => {
    try {
      return localStorage.getItem('walubi_article_theme') || 'default';
    } catch {
      return 'default';
    }
  });

  const handleFontSizeChange = (size) => {
    setFontSize(size);
    try { localStorage.setItem('walubi_article_font_size', size); } catch {}
  };

  const handleReaderThemeChange = (theme) => {
    setReaderTheme(theme);
    try { localStorage.setItem('walubi_article_theme', theme); } catch {}
  };

  // Text-To-Speech (TTS) Narasi Suara Berita
  const [ttsState, setTtsState] = useState('idle'); // 'idle' | 'playing' | 'paused'
  const isTtsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const handleToggleTts = () => {
    if (!isTtsSupported) {
      alert('Perangkat atau peramban Anda belum mendukung fitur audio Text-to-Speech.');
      return;
    }

    if (ttsState === 'playing') {
      window.speechSynthesis.pause();
      setTtsState('paused');
      return;
    }

    if (ttsState === 'paused') {
      window.speechSynthesis.resume();
      setTtsState('playing');
      return;
    }

    window.speechSynthesis.cancel();

    // Ekstrak teks bersih tanpa tag HTML
    const cleanBodyText = (cleanContentHtml || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const textToRead = `${article.title}. ` + (cleanExcerpt ? `${cleanExcerpt}. ` : '') + cleanBodyText;

    const utterance = new SpeechSynthesisUtterance(textToRead.slice(0, 4000));
    utterance.lang = 'id-ID';
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find(v => v.lang.includes('id') || v.lang.includes('ID'));
    if (idVoice) utterance.voice = idVoice;

    utterance.onend = () => setTtsState('idle');
    utterance.onerror = () => setTtsState('idle');

    window.speechSynthesis.speak(utterance);
    setTtsState('playing');
  };

  const handleStopTts = () => {
    if (isTtsSupported) {
      window.speechSynthesis.cancel();
    }
    setTtsState('idle');
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [article?.id]);

  // Clean content HTML (format paragraf + sanitasi XSS ketat dengan DOMPurify)
  const cleanContentHtml = useMemo(() => {
    if (!article) return '';
    let html = formatArticleParagraphs(effectiveContent, cleanExcerpt);
    if (isBoilerplateText(html)) {
      html = html.replace(/<p[^>]*>.*?dalam pemberitaan resmi yang dilansir oleh media buddhis.*?<\/p>/gis, '');
      html = html.replace(/<p[^>]*>.*?warta keagamaan buddha internasional.*?<\/p>/gis, '');
      html = html.replace(/<div[^>]*>.*?diterjemahkan mesin otomatis.*?<\/div>/gis, '');
    }
    return sanitizeArticleHtml(html);
  }, [article, effectiveContent, cleanExcerpt]);

  // Extract hashtags
  const hashtagsList = useMemo(() => {
    if (!article) return [];
    return parseHashtags(article.hashtags);
  }, [article]);

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-black text-gray-900">Artikel tidak ditemukan</h2>
        <p className="text-gray-500 text-sm">Artikel yang Anda cari mungkin telah dipindahkan atau dihapus.</p>
        <button
          onClick={() => onNavigate('home')}
          className="px-6 py-2.5 bg-red-600 text-white font-bold text-xs rounded-xl hover:bg-red-700 transition-colors cursor-pointer"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  // Related articles from same category
  const related = allArticles
    .filter(a => a.id !== article.id && (a.category === article.category || Math.random() > 0.4))
    .slice(0, 3);

  // Clean canonical URL for rich Open Graph preview cards on WhatsApp, Facebook, etc.
  const canonicalUrl = `${window.location.origin}/berita/${article.id}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(canonicalUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = (platform) => {
    const text = encodeURIComponent(`${article.title} - WALUBI`);
    const url = encodeURIComponent(canonicalUrl);
    if (platform === 'wa') window.open(`https://api.whatsapp.com/send?text=${text}%20${url}`, '_blank');
    if (platform === 'fb') window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
    if (platform === 'tw') window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
  };

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-page-enter">
      
      {/* 1. Breadcrumbs & Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 font-medium overflow-x-auto">
          <button
            onClick={() => onNavigate('home')}
            className="hover:text-red-600 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <button
            onClick={() => onNavigate('news', { category: article.category || 'Semua' })}
            className="hover:text-red-600 cursor-pointer transition-colors font-bold text-gray-700"
          >
            {article.category || 'Warta Walubi'}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400 hidden sm:inline" />
          <span className="text-gray-400 truncate max-w-xs hidden sm:inline">{article.title}</span>
        </nav>

        <button
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-red-600 bg-white hover:bg-gray-50 px-3.5 py-1.5 rounded-xl border border-gray-200 transition-colors shadow-2xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>
      </div>

      {/* 2. Article Header */}
      <header className="space-y-4">
        {/* Category & Badge */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`px-3.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider shadow-xs ${
              article.isWorldNews
                ? 'bg-gradient-to-r from-blue-900 to-indigo-900 text-amber-300 border border-amber-400/40'
                : 'bg-red-600 text-white'
            }`}
          >
            {article.isWorldNews
              ? `📚 Artikel Buddhis • ${article.source || article.shortSource || 'Media Internasional'}`
              : (article.category || 'Warta Walubi')}
          </span>
          <span className="text-xs text-gray-500 font-semibold flex items-center gap-1 bg-gray-100 px-2.5 py-1 rounded-md">
            <Clock className="w-3.5 h-3.5 text-red-500" />
            <span>{dynamicReadTime}</span>
          </span>
          <span className="text-xs text-gray-500 font-semibold flex items-center gap-1 bg-gray-100 px-2.5 py-1 rounded-md">
            <Eye className="w-3.5 h-3.5 text-blue-500" />
            <span>{article.views || 128} pembaca</span>
          </span>
        </div>

        {/* World Buddhist News Badge Banner */}
        {article.isWorldNews && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0a1931] via-[#102a5c] to-[#0a1931] text-white shadow-md border border-blue-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-gray-950 flex items-center justify-center shrink-0 shadow-sm font-black">
                <Globe className="w-5 h-5 animate-spin duration-[25000ms]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 fill-current" />
                    <span>Artikel & Warta Buddhis Dunia</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-400 text-gray-950">
                    Artikel Terjemahan
                  </span>
                </div>
                <p className="text-xs text-blue-200 mt-0.5 leading-relaxed">
                  📚 Artikel Buddhis • Sumber Asli: <strong className="text-amber-300 font-bold">{article.source || 'Media Internasional'}</strong> {article.country ? `(${article.country})` : ''} • Dialihbahasakan ke Bahasa Indonesia Baku EYD
                </p>
              </div>
            </div>

            {article.sourceUrl && (
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors shrink-0 self-start sm:self-center border border-white/10"
              >
                <span>Kunjungi Sumber Asli</span>
                <ExternalLink className="w-3 h-3 text-amber-400" />
              </a>
            )}
          </div>
        )}

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-black text-gray-900 leading-tight tracking-tight">
          {article.title}
        </h1>

        {/* Author & Published Info Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-gray-100 text-xs sm:text-sm text-gray-600">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              W
            </div>
            <div>
              <p className="font-bold text-gray-900 leading-tight">Oleh: {article.author}</p>
              <p className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-gray-400" />
                <span>{article.date}</span>
              </p>
            </div>
          </div>

          {/* Social Share & Action Toolbar */}
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                onClick={() => onNavigate('admin', { editArticle: article })}
                className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Edit berita ini di Panel Admin"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Artikel</span>
              </button>
            )}

            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => handleShare('wa')}
                className="px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-white rounded-lg transition-colors cursor-pointer"
                title="Bagikan ke WhatsApp"
              >
                WA
              </button>
              <button
                onClick={() => handleShare('fb')}
                className="px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-white rounded-lg transition-colors cursor-pointer"
                title="Bagikan ke Facebook"
              >
                FB
              </button>
              <button
                onClick={handleCopyLink}
                className="px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-white rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Salin Tautan"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>

            <button
              onClick={() => setBookmarked(!bookmarked)}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
              title="Simpan Berita"
            >
              <Bookmark className={`w-5 h-5 ${bookmarked ? 'fill-red-600 text-red-600' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* 3. Requirement: Susunan Kolase Foto Otomatis jika terdapat beberapa foto */}
      <ScrollReveal direction="up" delay={50} className="w-full">
        <ArticlePhotoCollage
          primaryImage={article.image}
          extraImages={article.images}
          htmlContent={effectiveContent}
          articleTitle={article.title}
        />
      </ScrollReveal>

      {/* 5. Requirement: Quote Otomatis yang Disusun Rapi */}
      {smartQuote && (
        <ScrollReveal direction="up" delay={60}>
          <figure className="relative my-8 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-red-50/80 via-amber-50/50 to-white border border-red-200/70 shadow-xs overflow-hidden">
            <div className="absolute top-3 right-4 text-red-200/60 pointer-events-none">
              <Quote className="w-20 h-20 rotate-180 opacity-40" />
            </div>
            <div className="relative z-10 flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                <Quote className="w-5 h-5 rotate-180" />
              </div>
              <div className="space-y-2">
                <blockquote className="text-base sm:text-lg lg:text-xl font-extrabold text-gray-900 italic leading-relaxed text-justify">
                  "{smartQuote}"
                </blockquote>
              </div>
            </div>
          </figure>
        </ScrollReveal>
      )}

      {/* 5b. Reading Mode Toolbar (Font Resizer & Eye Comfort Theme) */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-gray-50/90 rounded-2xl border border-gray-200/80 text-xs shadow-2xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-700 flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-red-600" />
            <span>Ukuran Teks:</span>
          </span>
          <div className="inline-flex rounded-xl bg-white p-1 border border-gray-200 shadow-2xs">
            <button
              onClick={() => handleFontSizeChange('normal')}
              className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${fontSize === 'normal' ? 'bg-red-600 text-white shadow-2xs' : 'text-gray-700 hover:bg-gray-100'}`}
              title="Ukuran teks standar"
            >
              A
            </button>
            <button
              onClick={() => handleFontSizeChange('large')}
              className={`px-2.5 py-1 rounded-lg font-bold text-sm transition-colors cursor-pointer ${fontSize === 'large' ? 'bg-red-600 text-white shadow-2xs' : 'text-gray-700 hover:bg-gray-100'}`}
              title="Ukuran teks lebih besar"
            >
              A+
            </button>
            <button
              onClick={() => handleFontSizeChange('xlarge')}
              className={`px-2.5 py-1 rounded-lg font-bold text-base transition-colors cursor-pointer ${fontSize === 'xlarge' ? 'bg-red-600 text-white shadow-2xs' : 'text-gray-700 hover:bg-gray-100'}`}
              title="Ukuran teks ekstra besar"
            >
              A++
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-700">Mode Baca:</span>
          <div className="inline-flex rounded-xl bg-white p-1 border border-gray-200 shadow-2xs">
            <button
              onClick={() => handleReaderThemeChange('default')}
              className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer flex items-center gap-1 ${readerTheme === 'default' ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
              title="Latar putih standar"
            >
              <Sun className="w-3 h-3 text-amber-500" />
              <span>Terang</span>
            </button>
            <button
              onClick={() => handleReaderThemeChange('sepia')}
              className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer flex items-center gap-1 ${readerTheme === 'sepia' ? 'bg-[#78350f] text-white' : 'text-[#78350f] hover:bg-amber-100/60'}`}
              title="Latar hangat sepia nyaman di mata"
            >
              <span>Sepia</span>
            </button>
            <button
              onClick={() => handleReaderThemeChange('dark')}
              className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer flex items-center gap-1 ${readerTheme === 'dark' ? 'bg-indigo-950 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
              title="Latar gelap kontras"
            >
              <Moon className="w-3 h-3 text-indigo-400" />
              <span>Malam</span>
            </button>
          </div>
        </div>

        {/* Audio Narator (Text-to-Speech) */}
        {isTtsSupported && (
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-gray-700 hidden sm:inline">Audio Warta:</span>
            <div className="inline-flex items-center rounded-xl bg-white p-1 border border-gray-200 shadow-2xs gap-1">
              <button
                type="button"
                onClick={handleToggleTts}
                className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer ${
                  ttsState === 'playing'
                    ? 'bg-emerald-600 text-white animate-pulse'
                    : ttsState === 'paused'
                    ? 'bg-amber-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                title={
                  ttsState === 'playing'
                    ? 'Jeda pembacaan audio'
                    : ttsState === 'paused'
                    ? 'Lanjutkan pembacaan audio'
                    : 'Dengarkan narasi suara artikel'
                }
              >
                {ttsState === 'playing' ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>Jeda</span>
                  </>
                ) : ttsState === 'paused' ? (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Lanjut</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Dengarkan</span>
                  </>
                )}
              </button>

              {ttsState !== 'idle' && (
                <button
                  type="button"
                  onClick={handleStopTts}
                  className="p-1 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  title="Hentikan audio"
                >
                  <Square className="w-3 h-3 fill-current" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 6. Main Body Text (Requirement: Buat seluruh artikel justify & Gambar Proporsional) */}
      <ScrollReveal direction="up" delay={70}>
        <div
          className={`p-6 sm:p-8 rounded-3xl transition-colors duration-300 ${
            readerTheme === 'sepia'
              ? 'bg-[#fbf7ee] text-[#3d2e1e] border border-[#e8dbc5] shadow-xs'
              : readerTheme === 'dark'
              ? 'bg-slate-900 text-slate-100 border border-slate-800 shadow-md'
              : 'bg-white text-gray-800'
          }`}
        >
          <div
            className={`article-content article-body prose prose-slate max-w-none font-normal space-y-5 text-justify ${
              fontSize === 'xlarge'
                ? 'text-xl sm:text-2xl leading-loose'
                : fontSize === 'large'
                ? 'text-lg sm:text-xl leading-relaxed'
                : 'text-base sm:text-lg leading-relaxed'
            }`}
            onClick={(e) => {
              const img = e.target.closest('img');
              if (img && img.src) {
                window.dispatchEvent(
                  new CustomEvent('open-article-photo-lightbox', { detail: { src: img.src } })
                );
              }
            }}
            dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(cleanContentHtml) }}
          />
        </div>
      </ScrollReveal>

      {/* 6b. Kotak Naskah Asli Ter-embed (Dwibahasa / Referensi Sumber Internasional) */}
      {(article.isWorldNews || article.originalContent || article.originalTitle) && (
        <ScrollReveal direction="up" delay={75}>
          <div className="my-8 rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50/60 via-indigo-50/30 to-white overflow-hidden shadow-xs">
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-blue-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-700 text-white flex items-center justify-center font-black shrink-0 shadow-sm">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black uppercase tracking-wider text-blue-900">
                      Naskah Asli Ter-embed (Original Source Material)
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-blue-100 text-blue-800 border border-blue-200">
                      Tersimpan di Proyek
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Materi asal: <strong>{article.source || 'Media Internasional'}</strong> • {article.country ? `${article.country} • ` : ''}"{article.originalTitle || article.title}"
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => setShowOriginalText(v => !v)}
                  className="px-4 py-2 rounded-xl bg-white hover:bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200 shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5 text-blue-600" />
                  <span>{showOriginalText ? 'Tutup Teks Asli' : 'Buka Naskah Asli Bahasa Inggris'}</span>
                </button>
                {article.sourceUrl && (
                  <a
                    href={article.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 transition-colors shadow-2xs inline-flex items-center gap-1 text-xs font-bold"
                    title="Buka URL asli di tab baru"
                  >
                    <span>Situs Asli</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {showOriginalText && (
              <div className="p-6 bg-white/90 space-y-3 animate-in fade-in duration-200 border-t border-blue-100">
                <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
                  <span>Bahasa Sumber: Bahasa Inggris (English)</span>
                  <span>Penerbit: {article.source}</span>
                </div>
                <h4 className="font-bold text-gray-900 text-base leading-snug">
                  {article.originalTitle || article.title}
                </h4>
                <div className="text-sm text-gray-700 leading-relaxed space-y-3 font-serif bg-gray-50 p-4 rounded-2xl border border-gray-200/80">
                  {article.originalContent ? (
                    article.originalContent.split('\n\n').map((para, pIdx) => (
                      <p key={pIdx} className="text-justify leading-relaxed">{para}</p>
                    ))
                  ) : (
                    <p className="italic text-gray-600 leading-relaxed">
                      Naskah asli warta dari <strong>{article.source}</strong> ({article.originalTitle || article.title}) telah di-embed dan disintesis secara utuh ke dalam Bahasa Indonesia baku EYD pada narasi berita di atas. Tautan rujukan resmi tersedia pada tombol "Situs Asli".
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </ScrollReveal>
      )}

      {/* 7. Hashtags Bar */}
      {hashtagsList.length > 0 && (
        <ScrollReveal direction="up" delay={50}>
          <div className="pt-6 pb-2 border-t border-gray-100 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
              <Hash className="w-3.5 h-3.5 text-red-600" />
              <span>Topik & Hashtag Terkait</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {hashtagsList.map((tag, idx) => (
                <button
                  key={`tag-${idx}`}
                  onClick={() => onNavigate('search', { query: tag.replace('#', '') })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-700 text-xs font-bold transition-all border border-gray-200 hover:border-red-200 cursor-pointer shadow-2xs"
                >
                  <span>{tag}</span>
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* 7b. WhatsApp & Social Media Share Bar */}
      <ScrollReveal direction="up" delay={60}>
        <ShareBar
          title={article.title}
          excerpt={article.excerpt || article.quote}
          url={window.location.href}
        />
      </ScrollReveal>

      {/* 8. Author Bio Card */}
      <ScrollReveal direction="up" delay={60}>
        <div className="p-6 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-red-600 text-white flex items-center justify-center font-black text-xl shrink-0 shadow-sm">
            W
          </div>
          <div className="text-center sm:text-left space-y-1">
            <h4 className="font-bold text-gray-900 text-base">Tim Media & Humas DPP WALUBI</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Dikelola secara resmi oleh Departemen Media & Komunikasi Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (WALUBI). Menyajikan warta keagamaan, kemanusiaan, dan toleransi kebangsaan di seluruh pelosok nusantara.
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* 9. Related Articles Section */}
      {related.length > 0 && (
        <ScrollReveal direction="up" delay={60}>
          <section className="pt-8 mt-12 border-t border-gray-200 space-y-5">
            <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
              <span>Berita & Informasi Terkait Lainnya</span>
              <span className="w-2 h-2 rounded-full bg-red-600"></span>
            </h3>
            <button
              onClick={() => onNavigate('news', { category: article.category })}
              className="text-xs font-bold text-red-600 hover:text-red-700 cursor-pointer"
            >
              Lihat Semua Warta →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {related.map((rel) => (
              <div
                key={`rel-page-${rel.id}`}
                onClick={() => {
                  onSelectArticle(rel);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group cursor-pointer bg-white rounded-2xl border border-gray-200 hover:border-red-300 hover:shadow-lg p-3.5 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-16/10 rounded-xl overflow-hidden bg-gray-100 mb-3 shadow-2xs">
                    <img
                      src={rel.image}
                      alt={rel.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <span className="text-[10px] font-bold text-red-600 uppercase bg-red-50 px-2 py-0.5 rounded">
                    {rel.category}
                  </span>
                  <h4 className="text-sm font-bold text-gray-900 group-hover:text-red-600 line-clamp-2 leading-snug mt-1.5">
                    {rel.title}
                  </h4>
                </div>
                <div className="text-[11px] text-gray-400 font-medium pt-3 mt-3 border-t border-gray-100 flex items-center justify-between">
                  <span>{rel.date}</span>
                  <span className="text-red-600 font-semibold group-hover:translate-x-1 transition-transform">Baca →</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>
      )}

      {/* Bottom Back Button */}
      <ScrollReveal direction="up" delay={80}>
        <div className="pt-6 text-center">
          <button
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-bold text-xs tracking-wider transition-colors shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>KEMBALI KE BERANDA UTAMA</span>
          </button>
        </div>
      </ScrollReveal>

    </article>
  );
}
