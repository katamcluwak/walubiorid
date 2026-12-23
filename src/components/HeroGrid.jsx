import React, { useState, useEffect, useMemo } from 'react';
import { ChevronRight, Calendar, MapPin, Heart, ArrowUpRight, Flame, Sparkles, Clock, ArrowRight, BookOpen, Radio, Bot, Globe } from 'lucide-react';
import { AGENDAS_DATA, MAGAZINES_DATA, ARTICLES_DATA } from '../data/walubiData';
import { useAdmin } from '../context/AdminContext';
import LatestNewsSlider from './LatestNewsSlider';
import SocialMediaSidebarWidget from './common/SocialMediaSidebarWidget';
import SidebarBannerWidget from './common/SidebarBannerWidget';
import WorldBuddhistNewsModal from './WorldBuddhistNewsModal';
import ScrollReveal from './common/ScrollReveal';
import { DEFAULT_ARTICLE_IMAGE } from '../utils/defaultImages';

const FALLBACK_NEWS_IMAGE = DEFAULT_ARTICLE_IMAGE;

function NewsCategoryBadge({ item, variant = 'secondary' }) {
  const isFeatured = variant === 'featured';
  const label = item.isWorldNews
    ? `📚 Artikel Buddhis • ${item.shortSource || item.source?.split('&')[0]?.trim() || 'Media Internasional'}`
    : (item.category || 'Warta Walubi');
  const title = item.isWorldNews
    ? `📚 Artikel Buddhis • Sumber Asli: ${item.source || item.shortSource}`
    : (item.category || 'Warta Walubi');

  return (
    <div
      className={`absolute max-w-[82%] rounded-md flex items-center shadow-xs ${
        isFeatured
          ? 'top-3 left-3 px-3 py-1 text-xs font-bold gap-1.5'
          : 'top-2.5 left-2.5 px-2.5 py-1 text-[11px] font-semibold gap-1 backdrop-blur-xs'
      } ${
        item.isWorldNews
          ? 'bg-blue-950/90 text-amber-300 border border-amber-400/40 backdrop-blur-xs'
          : isFeatured
            ? 'bg-red-700 text-white'
            : 'bg-slate-900/75 text-white'
      }`}
      title={title}
    >
      {item.isWorldNews && (
        <Sparkles className={`${isFeatured ? 'w-3 h-3' : 'w-2.5 h-2.5'} text-amber-400 fill-current shrink-0`} />
      )}
      <span className="truncate">{label}</span>
    </div>
  );
}

const EMPTY_ARTICLES = [];

export default function HeroGrid({
  articles = EMPTY_ARTICLES,
  featuredArticleId = null,
  agendas = null,
  onSelectArticle,
  onOpenNewsArchive,
  onOpenWaisakModal,
  onOpenDpdModal,
  onOpenMagazineModal,
  onOpenAgendaModal,
  onNavigate
}) {
  const { frontpageSettings, dpdList, isModuleEnabled } = useAdmin();
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [isWorldNewsModalOpen, setIsWorldNewsModalOpen] = useState(false);

  const isBeritaEnabled = !isModuleEnabled || isModuleEnabled('berita');
  const isDpdEnabled = !isModuleEnabled || isModuleEnabled('dpd');
  const isAgendaEnabled = !isModuleEnabled || isModuleEnabled('agenda');
  const isMajalahEnabled = !isModuleEnabled || isModuleEnabled('majalah');

  const dpdCount = dpdList?.length || 21;

  const dpdTitle = frontpageSettings?.dpdTitle || "Direktori DPD WALUBI se-Indonesia";
  const dpdSubtitle = frontpageSettings?.dpdSubtitle || "Informasi alamat kantor sekretariat, pimpinan majelis daerah, dan layanan umat di seluruh provinsi.";

  // Safe articles with fallback (only published articles should ever appear on the frontpage)
  const safeArticles = useMemo(() => {
    const rawList = (Array.isArray(articles) && articles.length > 0) ? articles : ARTICLES_DATA;
    return rawList.filter(a => a.status === 'published' || !a.status);
  }, [articles]);

  // Khusus Artikel Buddhis di beranda depan: tampilkan cukup 2 berita saja secara random
  const [randomWorldArticles, setRandomWorldArticles] = useState([]);

  useEffect(() => {
    const rawList = (Array.isArray(articles) && articles.length > 0) ? articles : ARTICLES_DATA;
    const published = rawList.filter(a => a.status === 'published' || !a.status);
    const worldList = published.filter(art => {
      const cat = (art.category || '').toLowerCase();
      const cats = Array.isArray(art.categories) ? art.categories.map(c => c.toLowerCase()) : [];
      return art.isWorldNews || cat.includes('dunia') || cat.includes('artikel buddhis') || cats.some(c => c.includes('dunia') || c.includes('artikel buddhis'));
    });

    if (worldList.length > 0) {
      // Ambil tepat 2 berita saja secara acak/random
      const shuffled = [...worldList].sort(() => 0.5 - Math.random());
      setRandomWorldArticles(shuffled.slice(0, 2));
    } else {
      setRandomWorldArticles([]);
    }
  }, [articles]);

  // Beranda Depan: kombinasikan berita reguler dengan cukup 2 berita random Artikel Buddhis
  const frontpageArticles = useMemo(() => {
    const rawList = (Array.isArray(articles) && articles.length > 0) ? articles : ARTICLES_DATA;
    const published = rawList.filter(a => a.status === 'published' || !a.status);

    // Berita reguler (non Artikel Buddhis)
    const regular = published.filter(art => {
      const cat = (art.category || '').toLowerCase();
      const cats = Array.isArray(art.categories) ? art.categories.map(c => c.toLowerCase()) : [];
      const isWorld = art.isWorldNews || cat.includes('dunia') || cat.includes('artikel buddhis') || cats.some(c => c.includes('dunia') || c.includes('artikel buddhis'));
      return !isWorld;
    });

    // Sisipkan 2 berita random Artikel Buddhis ke feed beranda depan secara berimbang
    if (randomWorldArticles.length > 0) {
      const combined = [...regular];
      if (randomWorldArticles[0]) combined.splice(1, 0, randomWorldArticles[0]);
      if (randomWorldArticles[1]) combined.splice(3, 0, randomWorldArticles[1]);
      return combined;
    }
    return regular;
  }, [articles, randomWorldArticles]);

  // Category filter tabs (menggunakan Artikel Buddhis)
  const categories = ['Semua', 'Warta Walubi', 'Artikel Buddhis', 'Bakti Sosial', 'Warta DPD Walubi', 'Artikel Dharma'];

  // Filter latest articles
  const filteredArticles = useMemo(() => {
    if (activeCategory === 'Semua') return frontpageArticles;
    const target = activeCategory.toLowerCase();
    
    // Tab Artikel Buddhis: tampilkan cukup 2 berita saja secara random
    if (target.includes('artikel buddhis') || target.includes('dunia')) {
      return randomWorldArticles;
    }

    return frontpageArticles.filter(art => {
      const cat = (art.category || '').toLowerCase();
      const cats = Array.isArray(art.categories) ? art.categories.map(c => c.toLowerCase()) : [];
      return cat.includes(target) || cats.some(c => c.includes(target));
    });
  }, [activeCategory, frontpageArticles, randomWorldArticles]);

  // Display latest articles (1 featured horizontal + 4 cards in balanced 2x2 grid)
  const latestNews = useMemo(() => {
    if (activeCategory.toLowerCase().includes('artikel buddhis') || activeCategory.toLowerCase().includes('dunia')) {
      return randomWorldArticles.slice(0, 2);
    }
    return filteredArticles.slice(0, 5);
  }, [filteredArticles, activeCategory, randomWorldArticles]);

  const featuredNews = latestNews[0] || null;
  const secondaryNews = latestNews.slice(1);

  // Active agendas list
  const activeAgendas = agendas || AGENDAS_DATA;

  // Magazine data
  const mainMagazine = MAGAZINES_DATA[0];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mb-4 pb-3 border-b border-gray-200/80 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-base sm:text-xl font-black tracking-tight text-slate-900">
          Portal Resmi DPP WALUBI — Perwakilan Umat Buddha Indonesia
        </h1>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-100 text-[11px] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
          <span>Informasi &amp; Warta Dharma Nasional</span>
        </span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        
        {/* ================= LEFT COLUMN (~65% width) ================= */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Requirement: Slider 5 Berita Terakhir yang telah diposting */}
          <LatestNewsSlider
            articles={frontpageArticles}
            onSelectArticle={onSelectArticle}
          />

          {/* Dedicated Section: BERITA TERBARU (Animasi Muncul Saat Layar Digulung / Scroll) */}
          {isBeritaEnabled && (
            <ScrollReveal direction="up" delay={60}>
              <div className="bg-white rounded-3xl p-5 sm:p-7 border border-gray-100 shadow-sm">
            {/* Header with Title, Live Badge, and Archive Link */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center border border-red-100 shadow-xs">
                  <Flame className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight text-gray-900">
                      Berita Terbaru
                    </h2>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-red-600 text-white animate-pulse">
                      UPDATE
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 font-medium">
                    Warta dan kegiatan WALUBI terkini dari seluruh nusantara
                  </p>
                </div>
              </div>

              <button
                onClick={() => onOpenNewsArchive && onOpenNewsArchive()}
                className="min-h-[40px] sm:min-h-0 text-xs sm:text-sm font-bold text-red-600 hover:text-red-700 inline-flex items-center gap-1.5 group transition-colors cursor-pointer self-start sm:self-center"
              >
                <span>Lihat Seluruh Arsip ({safeArticles.length}+)</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:overflow-x-auto py-3 scrollbar-none border-b border-gray-100">
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={`cat-${cat}`}
                    onClick={() => setActiveCategory(cat)}
                    className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-red-600 text-white shadow-xs scale-102'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-900'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Berita Terbaru: Featured Horizontal Card + 2-Column Editorial Grid */}
            {featuredNews ? (
              <div className="pt-5 space-y-5">
                {/* Featured Lead Card */}
                <article
                  onClick={() => onSelectArticle && onSelectArticle(featuredNews)}
                  className="group cursor-pointer bg-white rounded-2xl border border-gray-200/90 hover:border-red-200 shadow-xs hover:shadow-md transition-shadow duration-300 p-4 sm:p-5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                    {/* Left Featured Thumbnail */}
                    <div className="md:col-span-6 aspect-[16/10] md:aspect-[16/11] w-full rounded-xl overflow-hidden bg-gray-100 relative shadow-2xs">
                      <img
                        src={featuredNews.image}
                        alt={featuredNews.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.target.src = FALLBACK_NEWS_IMAGE;
                        }}
                      />
                      <NewsCategoryBadge item={featuredNews} variant="featured" />
                    </div>

                    {/* Right Featured Editorial Content */}
                    <div className="md:col-span-6 flex flex-col justify-between py-0.5">
                      <div>
                        <div className="text-xs font-medium text-gray-500 mb-2 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`font-bold ${
                              featuredNews.isWorldNews ? 'text-blue-700' : 'text-red-700'
                            }`}
                          >
                            {featuredNews.author || 'Administrator DPP WALUBI'}
                          </span>
                          <span className="text-gray-400">•</span>
                          <span>{featuredNews.date}</span>
                        </div>

                        <h3
                          className={`font-extrabold text-base sm:text-xl text-slate-900 leading-snug line-clamp-2 transition-colors ${
                            featuredNews.isWorldNews ? 'group-hover:text-blue-700' : 'group-hover:text-red-700'
                          }`}
                        >
                          {featuredNews.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-gray-600 line-clamp-3 leading-relaxed mt-2.5 text-justify">
                          {featuredNews.excerpt}
                        </p>
                      </div>

                      <div className="pt-3.5 mt-4 border-t border-gray-100 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 text-gray-500 font-medium">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          <span>{featuredNews.readTime || '4 min read'}</span>
                        </span>
                        <span
                          className={`font-bold group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1 ${
                            featuredNews.isWorldNews ? 'text-blue-700' : 'text-red-700'
                          }`}
                        >
                          <span>Baca Selengkapnya</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </article>

                {/* 2-Column Editorial Grid */}
                {secondaryNews.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {secondaryNews.map((item, idx) => (
                      <article
                        key={`latest-${item.id || idx}`}
                        onClick={() => onSelectArticle && onSelectArticle(item)}
                        className="group flex flex-col justify-between cursor-pointer bg-white rounded-2xl p-4 transition-shadow duration-300 border border-gray-200/90 hover:border-red-200 shadow-xs hover:shadow-md"
                      >
                        <div>
                          {/* Thumbnail */}
                          <div className="aspect-[16/10] rounded-xl overflow-hidden bg-gray-100 relative mb-3.5 shadow-2xs">
                            <img
                              src={item.image}
                              alt={item.title}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                              onError={(e) => {
                                e.target.src = FALLBACK_NEWS_IMAGE;
                              }}
                            />
                            <NewsCategoryBadge item={item} variant="secondary" />
                          </div>

                          {/* Metadata line */}
                          <div className="text-xs text-gray-500 font-medium mb-1.5 flex items-center gap-1.5">
                            <span
                              className={`truncate max-w-[140px] font-bold ${
                                item.isWorldNews ? 'text-blue-700' : 'text-slate-700'
                              }`}
                            >
                              {item.author || 'Admin'}
                            </span>
                            <span className="text-gray-400">•</span>
                            <span className="truncate">{item.date}</span>
                          </div>

                          {/* Title */}
                          <h3
                            className={`font-extrabold text-sm sm:text-[15px] text-slate-900 leading-snug line-clamp-2 transition-colors mb-2 ${
                              item.isWorldNews ? 'group-hover:text-blue-700' : 'group-hover:text-red-700'
                            }`}
                          >
                            {item.title}
                          </h3>

                          {/* Excerpt */}
                          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed text-justify">
                            {item.excerpt}
                          </p>
                        </div>

                        {/* Footer */}
                        <div className="text-xs font-medium text-gray-500 pt-3 mt-4 border-t border-gray-100 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-gray-500">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            <span>{item.readTime || '4 min read'}</span>
                          </span>
                          <span
                            className={`font-bold group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1 ${
                              item.isWorldNews ? 'text-blue-700' : 'text-red-700'
                            }`}
                          >
                            <span>Baca</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="py-10 text-center text-sm text-gray-500">
                Belum ada berita pada kategori ini.
              </div>
            )}

            {/* Bottom Archive Banner */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left bg-gray-50/80 rounded-2xl p-4">
              <div>
                <p className="text-xs font-bold text-gray-900">
                  Ingin membaca warta & kegiatan WALUBI lainnya?
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Tersedia lebih dari {safeArticles.length} artikel warta nasional, daerah, dan artikel Dharma.
                </p>
              </div>
              <button
                onClick={() => onOpenNewsArchive && onOpenNewsArchive()}
                className="min-h-[40px] sm:min-h-0 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors shadow-xs shrink-0 cursor-pointer"
              >
                Buka Seluruh Arsip Berita
              </button>
            </div>
          </div>
          </ScrollReveal>
          )}



        </div>

        {/* ================= RIGHT COLUMN (~35% width) ================= */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* 1. Dynamic Top Sidebar Banner (Dapat diubah materinya sewaktu-waktu) */}
          <SidebarBannerWidget />

          {/* 2. Upcoming Agendas Card (Mini Calendar) */}
          {isAgendaEnabled && (
            <ScrollReveal direction="up" delay={80}>
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
                  <h3 className="font-extrabold text-sm sm:text-base text-gray-900 flex items-center gap-2">
                    <span>Agenda Mendatang</span>
                    <span className="w-2 h-2 rounded-full bg-red-600"></span>
                  </h3>
                  <button
                    onClick={onOpenAgendaModal}
                    className="min-h-[40px] sm:min-h-0 inline-flex items-center px-1 text-xs font-bold text-red-600 hover:text-red-700 cursor-pointer"
                  >
                    Lihat Semua
                  </button>
                </div>

                <div className="space-y-3 flex-1">
                  {activeAgendas.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      onClick={onOpenAgendaModal}
                      className="group/item flex items-center gap-3.5 p-2 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 border border-red-100 flex flex-col items-center justify-center shrink-0">
                        <span className="text-base font-black leading-none">{item.day}</span>
                        <span className="text-[9px] font-extrabold uppercase tracking-tight">{item.month}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-xs text-gray-900 group-hover/item:text-red-600 truncate transition-colors">
                          {item.title}
                        </h4>
                        <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                          <span className="truncate">{item.location}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          )}

          {/* 4. Tabloid / Magazine Digital Card (3D Ultra-Modern) */}
          {isMajalahEnabled && (
            <ScrollReveal direction="up" delay={120}>
              <div
                onClick={onOpenMagazineModal}
                className="group cursor-pointer rounded-2xl bg-white border border-gray-200 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col"
              >
                {/* Header Judul Blok: Majalah Digital */}
                <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-gray-100">
                  <h3 className="font-extrabold text-sm sm:text-base text-gray-900 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-red-600" />
                    <span>Majalah Digital</span>
                    <span className="w-2 h-2 rounded-full bg-red-600"></span>
                  </h3>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenMagazineModal();
                    }}
                    className="min-h-[40px] sm:min-h-0 px-1 text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>Semua Edisi</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Konten Majalah */}
                <div className="flex items-center gap-4">
                  <div className="relative w-20 h-28 rounded-xl overflow-hidden bg-gray-100 shadow-sm shrink-0 border border-gray-200 group-hover:scale-105 transition-transform duration-300">
                    {/* 3D Spine */}
                    <div className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/40 via-white/20 to-transparent z-10 pointer-events-none"></div>
                    <img
                      src={mainMagazine.cover}
                      alt={mainMagazine.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = "/images/warta-xxv.webp";
                      }}
                    />
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[8px] font-black bg-black/75 text-white">
                      52p
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded text-[9px] font-black bg-amber-100 text-amber-800 uppercase tracking-wider">
                        Edisi XXV Terbaru
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600">
                        Resmi
                      </span>
                    </div>
                    <h4 className="font-extrabold text-sm text-gray-900 group-hover:text-red-600 transition-colors mt-1 truncate">
                      {mainMagazine.title}
                    </h4>
                    <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">
                      {mainMagazine.edition} • Warta inspirasi umat Buddha Indonesia
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 group-hover:underline">
                        <span>Baca Flipbook</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-[11px] text-gray-400">• 15 Edisi</span>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          )}

          {/* 5. Media Sosial & Portal Resmi DPP WALUBI (Tombol Medsos Animasi Modern) */}
          <ScrollReveal direction="up" delay={150}>
            <SocialMediaSidebarWidget />
          </ScrollReveal>

        </div>

      </div>

      {/* Modal Interaktif Warta & Berita Buddhis Dunia Terkini (AI Curated) */}
      <WorldBuddhistNewsModal
        isOpen={isWorldNewsModalOpen}
        onClose={() => setIsWorldNewsModalOpen(false)}
      />
    </section>
  );
}
