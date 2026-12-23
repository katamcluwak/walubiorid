import React, { useState } from 'react';
import { Search, Menu, X, ChevronDown, BookOpen, Users, Compass, Globe, Sparkles, ShieldCheck, Newspaper, Video, HeartHandshake, Edit3, Sliders, Calendar, Building2 } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import MenuTitlesEditorModal from './admin/MenuTitlesEditorModal';
import SiteModulesModal from './admin/SiteModulesModal';

export default function Navbar({
  currentView,
  setCurrentView,
  onNavigate,
  onOpenSearch,
  onOpenOrgModal,
  onOpenMajelisModal,
  onOpenDpdModal,
  onOpenWaisakModal,
  onOpenNewsArchive,
  onOpenMagazineModal,
  onOpenVideoModal,
  onOpenBaksosModal,
  onOpenAspirationModal,
  onOpenLiturgyModal,
  onOpenViharaModal,
  onOpenAdminLogin,
  onOpenAdminDashboard
}) {
  const { isAuthenticated, currentUser, isModuleEnabled, menuTitles } = useAdmin();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tentangDropdown, setTentangDropdown] = useState(false);
  const [mediaDropdown, setMediaDropdown] = useState(false);
  const [majelisDropdown, setMajelisDropdown] = useState(false);
  const [agendaDropdown, setAgendaDropdown] = useState(false);
  const [layananDropdown, setLayananDropdown] = useState(false);
  const [adminQuickDropdown, setAdminQuickDropdown] = useState(false);
  const [isMenuEditorOpen, setIsMenuEditorOpen] = useState(false);
  const [isModulesModalOpen, setIsModulesModalOpen] = useState(false);
  const isAdmin = Boolean(isAuthenticated && (currentUser?.role === 'Administrator' || currentUser?.role === 'Super Administrator'));

  const handleNavClick = (view, section = null) => {
    setMobileMenuOpen(false);
    setTentangDropdown(false);
    setMediaDropdown(false);
    setMajelisDropdown(false);
    setAgendaDropdown(false);
    setLayananDropdown(false);
    setAdminQuickDropdown(false);

    if (onNavigate) {
      if (view === 'organization' || section) {
        onNavigate('organization', { section: section || 'profil' });
      } else {
        onNavigate(view);
      }
    } else {
      if (setCurrentView) setCurrentView(view);
      if (section && onOpenOrgModal) {
        onOpenOrgModal(section);
      }
    }
  };

  const navTo = (page, params = {}) => {
    setMobileMenuOpen(false);
    setTentangDropdown(false);
    setMediaDropdown(false);
    setMajelisDropdown(false);
    setAgendaDropdown(false);
    setLayananDropdown(false);
    setAdminQuickDropdown(false);
    if (onNavigate) {
      onNavigate(page, params);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-xs transition-all">
      {/* Row 1: Brand Identity & Utility Actions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 h-14 sm:h-[60px]">
          
          {/* Brand Logo */}
          <button
            onClick={() => handleNavClick('home')}
            className="min-h-[40px] flex items-center gap-2.5 sm:gap-3 group text-left cursor-pointer focus:outline-hidden shrink-0"
          >
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center shrink-0">
              <img
                src="/logos/walubi-icon.png"
                alt="Logo WALUBI"
                className="w-9 h-9 sm:w-10 sm:h-10 object-contain group-hover:scale-105 transition-transform drop-shadow-xs"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight leading-none text-[#163a83] group-hover:text-red-600 transition-colors">
                  WALUBI
                </span>
              </div>
              <p className="text-[9.5px] sm:text-[10px] font-semibold text-gray-500 uppercase tracking-[0.06em] whitespace-nowrap mt-0.5 hidden sm:block">
                Perwakilan Umat Buddha Indonesia
              </p>
            </div>
          </button>

          {/* Action Tools */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Layanan Umat Unified Menu */}
            <div
              className="relative group/layanan hidden lg:block"
              onMouseEnter={() => setLayananDropdown(true)}
              onMouseLeave={() => setLayananDropdown(false)}
            >
              <button
                type="button"
                onClick={() => setLayananDropdown((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase transition-all duration-200 cursor-pointer shadow-2xs whitespace-nowrap active:scale-95 ${
                  layananDropdown
                    ? 'bg-red-50 text-red-700 border border-red-300 ring-2 ring-red-100'
                    : 'bg-gradient-to-r from-red-50/90 via-amber-50/70 to-blue-50/80 hover:from-red-100 hover:to-amber-100 text-gray-800 border border-gray-200/90 hover:border-red-200'
                }`}
                title="Layanan & Fitur Interaktif Umat (Kalender Liturgis, Direktori Vihara, Form Aspirasi)"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Layanan Umat</span>
                <ChevronDown
                  className={`w-3 h-3 text-gray-500 transition-transform duration-300 ease-out ${
                    layananDropdown ? 'rotate-180 text-red-600' : ''
                  }`}
                />
              </button>

              <div className={`navbar-dropdown-wrapper right-align ${layananDropdown ? 'is-open' : 'is-closed'}`}>
                <div className="w-80 bg-white/98 backdrop-blur-xl rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.18),0_0_1px_1px_rgba(0,0,0,0.06)] border border-gray-100/90 p-2 ring-1 ring-black/5 space-y-1">
                  {/* Item 1: Kalender Liturgis */}
                  {(!isModuleEnabled || isModuleEnabled('liturgi')) && (
                    <button
                      onClick={() => {
                        setLayananDropdown(false);
                        if (onOpenLiturgyModal) onOpenLiturgyModal();
                      }}
                      className="dropdown-menu-item w-full text-left p-2.5 rounded-xl hover:bg-amber-50/80 transition-all duration-200 flex items-start gap-3 group/item cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 group-hover/item:scale-105 transition-transform shadow-xs">
                        <Calendar className="w-4 h-4 text-amber-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-900 group-hover/item:text-amber-800">Kalender Liturgis</span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-200/70 text-amber-900">.ICS / Google</span>
                        </div>
                        <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">Jadwal hari raya 2570 BE / 2026 & Uposatha</p>
                      </div>
                    </button>
                  )}

                  {/* Item 2: Direktori Vihara */}
                  {(!isModuleEnabled || isModuleEnabled('vihara')) && (
                    <button
                      onClick={() => {
                        setLayananDropdown(false);
                        if (onNavigate) onNavigate('vihara');
                        else if (onOpenViharaModal) onOpenViharaModal();
                      }}
                      className="dropdown-menu-item w-full text-left p-2.5 rounded-xl hover:bg-blue-50/80 transition-all duration-200 flex items-start gap-3 group/item cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 group-hover/item:scale-105 transition-transform shadow-xs">
                        <Building2 className="w-4 h-4 text-blue-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-900 group-hover/item:text-blue-800">Cari Vihara Terdekat</span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-blue-200/70 text-blue-900">GPS Maps</span>
                        </div>
                        <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">Rumah ibadah 14 Majelis se-Indonesia</p>
                      </div>
                    </button>
                  )}

                  {/* Item 3: Kitab Suci Tipitaka */}
                  {(!isModuleEnabled || isModuleEnabled('tipitaka')) && (
                    <button
                      onClick={() => {
                        setLayananDropdown(false);
                        if (onNavigate) onNavigate('tipitaka');
                      }}
                      className="dropdown-menu-item w-full text-left p-2.5 rounded-xl hover:bg-amber-50/80 transition-all duration-200 flex items-start gap-3 group/item cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 text-white flex items-center justify-center shrink-0 group-hover/item:scale-105 transition-transform shadow-xs">
                        <BookOpen className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-900 group-hover/item:text-amber-800">Kitab Suci Tipiṭaka</span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-200/70 text-amber-900">Pāḷi - ID</span>
                        </div>
                        <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">Format antar-baris (interlinear) 3 Piṭaka</p>
                      </div>
                    </button>
                  )}

                  {/* Item 4: Layanan Aspirasi Umat */}
                  {isModuleEnabled('aspirasi') && (
                    <button
                      onClick={() => {
                        setLayananDropdown(false);
                        if (onOpenAspirationModal) onOpenAspirationModal();
                      }}
                      className="dropdown-menu-item w-full text-left p-2.5 rounded-xl hover:bg-rose-50/80 transition-all duration-200 flex items-start gap-3 group/item cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 group-hover/item:scale-105 transition-transform shadow-xs">
                        <HeartHandshake className="w-4 h-4 text-rose-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-900 group-hover/item:text-rose-800">Layanan Aspirasi Umat</span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-rose-200/70 text-rose-900">DPP WALUBI</span>
                        </div>
                        <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">Kirim pesan & aspirasi langsung ke pengurus</p>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Search Trigger */}
            {(!isModuleEnabled || isModuleEnabled('search')) && (
              <button
                onClick={() => {
                  if (onNavigate) onNavigate('search');
                  else if (onOpenSearch) onOpenSearch();
                }}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center p-2 rounded-xl text-gray-600 hover:text-red-600 hover:bg-red-50/60 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                title="Cari Berita & Data (Cmd+K)"
                aria-label="Cari Berita & Data"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            {/* Admin Unified Split Menu (Displayed when authenticated; public login hidden from header) */}
            {isAuthenticated && (
              <div
                className="relative shrink-0"
                onMouseLeave={() => setAdminQuickDropdown(false)}
              >
                <div className="inline-flex items-center rounded-xl bg-red-50 border border-red-200 shadow-2xs overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setAdminQuickDropdown(false);
                      if (onNavigate) onNavigate('admin');
                      else if (onOpenAdminDashboard) onOpenAdminDashboard();
                    }}
                    className="min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 px-2.5 sm:px-3 py-1.5 hover:bg-red-100/80 text-red-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    title="Buka Dashboard Administrator"
                  >
                    <ShieldCheck className="w-4 h-4 text-red-600 shrink-0" />
                    <span className="hidden sm:inline">Panel Admin</span>
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setAdminQuickDropdown((prev) => !prev)}
                      className="min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 px-1.5 py-1.5 border-l border-red-200 hover:bg-red-100/80 text-red-700 flex items-center justify-center transition-colors cursor-pointer"
                      title="Menu Cepat Admin (Status Modul & Judul Menu)"
                      aria-label="Menu Cepat Admin"
                    >
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${adminQuickDropdown ? 'rotate-180' : ''}`} />
                    </button>
                  )}
                </div>

                {isAdmin && adminQuickDropdown && (
                  <div className="absolute right-0 top-full pt-1.5 z-50">
                    <div className="w-56 bg-white/98 backdrop-blur-xl rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.18),0_0_1px_1px_rgba(0,0,0,0.06)] border border-gray-100 p-1.5 ring-1 ring-black/5 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAdminQuickDropdown(false);
                          if (onNavigate) onNavigate('admin');
                          else if (onOpenAdminDashboard) onOpenAdminDashboard();
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-red-700 hover:bg-red-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 text-red-600 shrink-0" />
                        <span>Buka Panel Admin</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAdminQuickDropdown(false);
                          setIsModulesModalOpen(true);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-emerald-800 hover:bg-emerald-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Sliders className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Status Modul On/Off</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAdminQuickDropdown(false);
                          setIsMenuEditorOpen(true);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-amber-800 hover:bg-amber-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Edit Judul Menu</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center p-2 rounded-lg text-gray-700 hover:text-red-600 hover:bg-gray-100 transition-colors cursor-pointer"
              aria-label="Buka Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Dedicated Desktop Navigation Bar */}
      <div className="hidden lg:block border-t border-gray-100/90 bg-slate-50/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-center gap-1 xl:gap-2.5 h-11 uppercase">
            {/* BERANDA */}
            <button
              onClick={() => handleNavClick('home')}
              className={`group relative px-2 xl:px-2.5 py-2 rounded-xl text-[11.5px] xl:text-[13px] font-bold tracking-tight uppercase transition-all duration-200 ease-out flex items-center cursor-pointer whitespace-nowrap active:scale-95 ${
                currentView === 'home'
                  ? 'text-red-600 font-black'
                  : 'text-gray-700 hover:text-red-600 hover:bg-red-50/60'
              }`}
            >
              <span className="transition-transform duration-200 group-hover:-translate-y-0.5">
                {menuTitles?.home || 'Beranda'}
              </span>
              <span
                className={`absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-red-600 transition-all duration-300 ease-out origin-center ${
                  currentView === 'home'
                    ? 'scale-x-100 opacity-100 shadow-[0_1px_6px_rgba(220,38,38,0.5)]'
                    : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-75'
                }`}
              />
            </button>

            {/* Tentang Kami Dropdown */}
            {(isModuleEnabled('organisasi') || isModuleEnabled('dpd')) && (
              <div
                className="relative group/menu"
                onMouseEnter={() => setTentangDropdown(true)}
                onMouseLeave={() => setTentangDropdown(false)}
              >
                <button
                  className={`group relative px-2 xl:px-2.5 py-2 rounded-xl text-[11.5px] xl:text-[13px] font-bold tracking-tight uppercase transition-all duration-200 ease-out flex items-center gap-1 cursor-pointer whitespace-nowrap active:scale-95 ${
                    currentView === 'organization' || tentangDropdown
                      ? 'text-red-600 font-black bg-red-50/40'
                      : 'text-gray-700 hover:text-red-600 hover:bg-red-50/60'
                  }`}
                  onClick={() => {
                    if (onNavigate) onNavigate('organization', { section: 'profil' });
                    else if (onOpenOrgModal) onOpenOrgModal('profil');
                  }}
                >
                  <span className="transition-transform duration-200 group-hover:-translate-y-0.5">
                    {menuTitles?.about || 'Tentang Kami'}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ease-out ${
                      tentangDropdown ? 'rotate-180 text-red-600' : 'text-gray-400 group-hover:text-red-500'
                    }`}
                  />
                  <span
                    className={`absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-red-600 transition-all duration-300 ease-out origin-center ${
                      currentView === 'organization'
                        ? 'scale-x-100 opacity-100 shadow-[0_1px_6px_rgba(220,38,38,0.5)]'
                        : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-75'
                    }`}
                  />
                </button>

                <div className={`navbar-dropdown-wrapper ${tentangDropdown ? 'is-open' : 'is-closed'}`}>
                  <div className="w-64 bg-white/98 backdrop-blur-xl rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.18),0_0_1px_1px_rgba(0,0,0,0.06)] border border-gray-100/90 py-2.5 px-1.5 ring-1 ring-black/5">
                    {isModuleEnabled('organisasi') && (
                      <>
                        <button
                          style={{ animationDelay: '20ms' }}
                          onClick={() => handleNavClick('organization', 'profil')}
                          className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-red-600 transition-all duration-200 shrink-0"></span>
                          <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.profil || 'Profil & Sejarah WALUBI'}</span>
                        </button>
                        <button
                          style={{ animationDelay: '40ms' }}
                          onClick={() => handleNavClick('organization', 'adart')}
                          className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-red-600 transition-all duration-200 shrink-0"></span>
                          <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.adart || 'Anggaran Dasar & ART (AD/ART)'}</span>
                        </button>
                        <button
                          style={{ animationDelay: '60ms' }}
                          onClick={() => handleNavClick('organization', 'struktur')}
                          className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-red-600 transition-all duration-200 shrink-0"></span>
                          <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.struktur || 'Struktur Organisasi & Pimpinan'}</span>
                        </button>
                        <button
                          style={{ animationDelay: '80ms' }}
                          onClick={() => handleNavClick('organization', 'dewan')}
                          className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-red-600 transition-all duration-200 shrink-0"></span>
                          <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.dewan || 'Vidyaka Sabha'}</span>
                        </button>
                      </>
                    )}
                    {isModuleEnabled('dpd') && (
                      <button
                        style={{ animationDelay: '100ms' }}
                        onClick={() => {
                          setTentangDropdown(false);
                          if (onNavigate) onNavigate('dpd');
                          else if (onOpenDpdModal) onOpenDpdModal();
                        }}
                        className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-red-600 transition-all duration-200 shrink-0"></span>
                        <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.dpd || 'Direktori DPD WALUBI se-Indonesia'}</span>
                      </button>
                    )}
                    {isModuleEnabled('organisasi') && (
                      <button
                        style={{ animationDelay: '120ms' }}
                        onClick={() => handleNavClick('organization', 'himne')}
                        className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-red-600 transition-all duration-200 shrink-0"></span>
                        <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.himne || 'Himne Resmi WALUBI'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Majelis Dropdown */}
            {isModuleEnabled('majelis') && (
              <div
                className="relative group/menu"
                onMouseEnter={() => setMajelisDropdown(true)}
                onMouseLeave={() => setMajelisDropdown(false)}
              >
                <button
                  className={`group relative px-2 xl:px-2.5 py-2 rounded-xl text-[11.5px] xl:text-[13px] font-bold tracking-tight uppercase transition-all duration-200 ease-out flex items-center gap-1 cursor-pointer whitespace-nowrap active:scale-95 ${
                    currentView === 'majelis' || majelisDropdown
                      ? 'text-red-600 font-black bg-red-50/40'
                      : 'text-gray-700 hover:text-red-600 hover:bg-red-50/60'
                  }`}
                  onClick={() => {
                    if (onNavigate) onNavigate('majelis');
                    else if (onOpenMajelisModal) onOpenMajelisModal();
                  }}
                >
                  <span className="transition-transform duration-200 group-hover:-translate-y-0.5">
                    {menuTitles?.majelis || 'Majelis'}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ease-out ${
                      majelisDropdown ? 'rotate-180 text-red-600' : 'text-gray-400 group-hover:text-red-500'
                    }`}
                  />
                  <span
                    className={`absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-red-600 transition-all duration-300 ease-out origin-center ${
                      currentView === 'majelis'
                        ? 'scale-x-100 opacity-100 shadow-[0_1px_6px_rgba(220,38,38,0.5)]'
                        : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-75'
                    }`}
                  />
                </button>

                <div className={`navbar-dropdown-wrapper ${majelisDropdown ? 'is-open' : 'is-closed'}`}>
                  <div className="w-64 bg-white/98 backdrop-blur-xl rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.18),0_0_1px_1px_rgba(0,0,0,0.06)] border border-gray-100/90 py-2 px-1.5 ring-1 ring-black/5">
                    <button
                      onClick={() => {
                        setMajelisDropdown(false);
                        if (onNavigate) onNavigate('majelis');
                        else if (onOpenMajelisModal) onOpenMajelisModal();
                      }}
                      className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-red-600 transition-all duration-200 shrink-0"></span>
                      <span className="group-hover/item:translate-x-1 transition-transform duration-200">14 Majelis Anggota WALUBI</span>
                    </button>
                    {(!isModuleEnabled || isModuleEnabled('vihara')) && (
                      <button
                        onClick={() => {
                          setMajelisDropdown(false);
                          if (onNavigate) onNavigate('vihara');
                          else if (onOpenViharaModal) onOpenViharaModal();
                        }}
                        className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-blue-700 hover:bg-blue-50/80 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-blue-600 transition-all duration-200 shrink-0"></span>
                        <span className="group-hover/item:translate-x-1 transition-transform duration-200">Direktori Vihara (GPS Terdekat)</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Media Dropdown */}
            {(isModuleEnabled('berita') || isModuleEnabled('majalah') || isModuleEnabled('video')) && (
              <div
                className="relative group/menu"
                onMouseEnter={() => setMediaDropdown(true)}
                onMouseLeave={() => setMediaDropdown(false)}
              >
                <button
                  className={`group relative px-2 xl:px-2.5 py-2 rounded-xl text-[11.5px] xl:text-[13px] font-bold tracking-tight uppercase transition-all duration-200 ease-out flex items-center gap-1 cursor-pointer whitespace-nowrap active:scale-95 ${
                    currentView === 'news' || currentView === 'article' || currentView === 'magazine' || currentView === 'buku-acara-waisak' || currentView === 'waisak-book' || currentView === 'video' || mediaDropdown
                      ? 'text-red-600 font-black bg-red-50/40'
                      : 'text-gray-700 hover:text-red-600 hover:bg-red-50/60'
                  }`}
                  onClick={() => {
                    if (onNavigate) onNavigate('news');
                    else if (onOpenNewsArchive) onOpenNewsArchive();
                  }}
                >
                  <span className="transition-transform duration-200 group-hover:-translate-y-0.5">
                    {menuTitles?.media || 'Media'}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ease-out ${
                      mediaDropdown ? 'rotate-180 text-red-600' : 'text-gray-400 group-hover:text-red-500'
                    }`}
                  />
                  <span
                    className={`absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-red-600 transition-all duration-300 ease-out origin-center ${
                      currentView === 'news' || currentView === 'article' || currentView === 'magazine' || currentView === 'buku-acara-waisak' || currentView === 'waisak-book' || currentView === 'video'
                        ? 'scale-x-100 opacity-100 shadow-[0_1px_6px_rgba(220,38,38,0.5)]'
                        : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-75'
                    }`}
                  />
                </button>

                <div className={`navbar-dropdown-wrapper ${mediaDropdown ? 'is-open' : 'is-closed'}`}>
                  <div className="w-64 bg-white/98 backdrop-blur-xl rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.18),0_0_1px_1px_rgba(0,0,0,0.06)] border border-gray-100/90 py-2.5 px-1.5 ring-1 ring-black/5">
                    {isModuleEnabled('berita') && (
                      <>
                        <button
                          style={{ animationDelay: '20ms' }}
                          onClick={() => {
                            setMediaDropdown(false);
                            if (onNavigate) onNavigate('news', { category: 'Semua' });
                            else if (onOpenNewsArchive) onOpenNewsArchive('Semua');
                          }}
                          className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50/80 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                        >
                          <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse group-hover/item:scale-125 transition-transform duration-200 shrink-0"></span>
                          <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.beritaTerbaru || 'Berita Terbaru (Update Terkini)'}</span>
                        </button>
                        <div className="h-px bg-gray-100 my-1"></div>
                        <button
                          style={{ animationDelay: '40ms' }}
                          onClick={() => {
                            setMediaDropdown(false);
                            if (onNavigate) onNavigate('news', { category: 'Warta Walubi' });
                            else if (onOpenNewsArchive) onOpenNewsArchive('Warta Walubi');
                          }}
                          className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-blue-600 transition-all duration-200 shrink-0"></span>
                          <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.wartaWalubi || 'Warta Walubi (Berita Utama)'}</span>
                        </button>
                        <button
                          style={{ animationDelay: '60ms' }}
                          onClick={() => {
                            setMediaDropdown(false);
                            if (onNavigate) onNavigate('news', { category: 'Warta DPD Walubi' });
                            else if (onOpenNewsArchive) onOpenNewsArchive('Warta DPD Walubi');
                          }}
                          className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-emerald-600 transition-all duration-200 shrink-0"></span>
                          <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.wartaDpd || 'Warta DPD WALUBI'}</span>
                        </button>
                        <button
                          style={{ animationDelay: '80ms' }}
                          onClick={() => {
                            setMediaDropdown(false);
                            if (onNavigate) onNavigate('news', { category: 'Artikel Dharma' });
                            else if (onOpenNewsArchive) onOpenNewsArchive('Artikel Dharma');
                          }}
                          className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-500 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-purple-600 transition-all duration-200 shrink-0"></span>
                          <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.artikelDharma || 'Artikel Dharma & Edukasi'}</span>
                        </button>
                        <div className="h-px bg-gray-100 my-1"></div>
                      </>
                    )}
                    {isModuleEnabled('majalah') && (
                      <button
                        style={{ animationDelay: '100ms' }}
                        onClick={() => {
                          setMediaDropdown(false);
                          if (onNavigate) onNavigate('magazine');
                          else if (onOpenMagazineModal) onOpenMagazineModal();
                        }}
                        className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-indigo-600 transition-all duration-200 shrink-0"></span>
                        <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.majalah || 'Majalah & Tabloid Digital'}</span>
                      </button>
                    )}
                    {isModuleEnabled('bukuWaisak') && (
                      <button
                        style={{ animationDelay: '110ms' }}
                        onClick={() => {
                          setMediaDropdown(false);
                          if (onNavigate) onNavigate('waisak', { tab: 'buku' });
                        }}
                        className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-amber-600 transition-all duration-200 shrink-0"></span>
                        <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.bukuWaisak || 'Buku Acara Waisak'}</span>
                      </button>
                    )}
                    {isModuleEnabled('video') && (
                      <button
                        style={{ animationDelay: '120ms' }}
                        onClick={() => {
                          setMediaDropdown(false);
                          if (onNavigate) onNavigate('video');
                          else if (onOpenVideoModal) onOpenVideoModal();
                        }}
                        className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-rose-600 transition-all duration-200 shrink-0"></span>
                        <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.video || 'Video Dokumentasi'}</span>
                      </button>
                    )}
                    {(!isModuleEnabled || isModuleEnabled('tipitaka')) && (
                      <button
                        style={{ animationDelay: '130ms' }}
                        onClick={() => {
                          setMediaDropdown(false);
                          if (onNavigate) onNavigate('tipitaka');
                        }}
                        className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold text-amber-800 hover:bg-amber-50/80 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-600 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-amber-700 transition-all duration-200 shrink-0"></span>
                        <span className="group-hover/item:translate-x-1 transition-transform duration-200">Kitab Suci Tipiṭaka (Pāḷi - ID)</span>
                      </button>
                    )}
                    {isModuleEnabled('berita') && (
                      <>
                        <div className="h-px bg-gray-100 my-1"></div>
                        <button
                          style={{ animationDelay: '140ms' }}
                          onClick={() => {
                            setMediaDropdown(false);
                            if (onNavigate) onNavigate('news', { category: 'Semua' });
                            else if (onOpenNewsArchive) onOpenNewsArchive('Semua');
                          }}
                          className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-amber-600 transition-all duration-200 shrink-0"></span>
                          <span className="group-hover/item:translate-x-1 transition-transform duration-200">{menuTitles?.arsipBerita || 'Seluruh Arsip Berita'}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Agenda Dropdown */}
            {isModuleEnabled('agenda') && (
              <div
                className="relative group/menu"
                onMouseEnter={() => setAgendaDropdown(true)}
                onMouseLeave={() => setAgendaDropdown(false)}
              >
                <button
                  className={`group relative px-2 xl:px-2.5 py-2 rounded-xl text-[11.5px] xl:text-[13px] font-bold tracking-tight uppercase transition-all duration-200 ease-out flex items-center gap-1 cursor-pointer whitespace-nowrap active:scale-95 ${
                    currentView === 'agenda' || agendaDropdown
                      ? 'text-red-600 font-black bg-red-50/40'
                      : 'text-gray-700 hover:text-red-600 hover:bg-red-50/60'
                  }`}
                  onClick={() => {
                    if (onNavigate) onNavigate('agenda');
                    else if (onOpenAgendaModal) onOpenAgendaModal();
                  }}
                >
                  <span className="transition-transform duration-200 group-hover:-translate-y-0.5">
                    {menuTitles?.agenda || 'Agenda'}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ease-out ${
                      agendaDropdown ? 'rotate-180 text-red-600' : 'text-gray-400 group-hover:text-red-500'
                    }`}
                  />
                  <span
                    className={`absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-red-600 transition-all duration-300 ease-out origin-center ${
                      currentView === 'agenda'
                        ? 'scale-x-100 opacity-100 shadow-[0_1px_6px_rgba(220,38,38,0.5)]'
                        : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-75'
                    }`}
                  />
                </button>

                <div className={`navbar-dropdown-wrapper ${agendaDropdown ? 'is-open' : 'is-closed'}`}>
                  <div className="w-64 bg-white/98 backdrop-blur-xl rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.18),0_0_1px_1px_rgba(0,0,0,0.06)] border border-gray-100/90 py-2 px-1.5 ring-1 ring-black/5">
                    <button
                      onClick={() => {
                        setAgendaDropdown(false);
                        if (onNavigate) onNavigate('agenda');
                        else if (onOpenAgendaModal) onOpenAgendaModal();
                      }}
                      className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-red-50/80 hover:text-red-600 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-red-600 transition-all duration-200 shrink-0"></span>
                      <span className="group-hover/item:translate-x-1 transition-transform duration-200">Agenda & Jadwal Kegiatan</span>
                    </button>
                    <button
                      onClick={() => {
                        setAgendaDropdown(false);
                        if (onOpenLiturgyModal) onOpenLiturgyModal();
                      }}
                      className="dropdown-menu-item w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-amber-800 hover:bg-amber-50/80 flex items-center gap-2.5 transition-all duration-200 cursor-pointer group/item hover:pl-4"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 group-hover/item:w-2 group-hover/item:h-2 group-hover/item:bg-amber-600 transition-all duration-200 shrink-0"></span>
                      <span className="group-hover/item:translate-x-1 transition-transform duration-200">Kalender Liturgis Buddhis (.ics)</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Bakti Sosial */}
            {isModuleEnabled('baksos') && (
              <button
                onClick={() => {
                  if (onNavigate) onNavigate('baksos');
                  else if (onOpenBaksosModal) onOpenBaksosModal();
                }}
                className={`group relative px-2 xl:px-2.5 py-2 rounded-xl text-[11.5px] xl:text-[13px] font-bold tracking-tight uppercase transition-all duration-200 ease-out flex items-center cursor-pointer whitespace-nowrap active:scale-95 ${
                  currentView === 'baksos'
                    ? 'text-red-600 font-black'
                    : 'text-gray-700 hover:text-red-600 hover:bg-red-50/60'
                }`}
              >
                <span className="transition-transform duration-200 group-hover:-translate-y-0.5">
                  {menuTitles?.baksos || 'Bakti Sosial'}
                </span>
                <span
                  className={`absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-red-600 transition-all duration-300 ease-out origin-center ${
                    currentView === 'baksos'
                      ? 'scale-x-100 opacity-100 shadow-[0_1px_6px_rgba(220,38,38,0.5)]'
                      : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-75'
                  }`}
                />
              </button>
            )}

            {/* TIPIṬAKA (KITAB SUCI DWI-BAHASA) */}
            {(!isModuleEnabled || isModuleEnabled('tipitaka')) && (
              <button
                onClick={() => handleNavClick('tipitaka')}
                className={`group relative px-2 xl:px-2.5 py-2 rounded-xl text-[11.5px] xl:text-[13px] font-bold tracking-tight uppercase transition-all duration-200 ease-out flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
                  currentView === 'tipitaka'
                    ? 'text-amber-800 bg-amber-50/90 font-black shadow-2xs ring-1 ring-amber-300'
                    : 'text-gray-700 hover:text-amber-700 hover:bg-amber-50/60'
                }`}
                title="Kitab Suci Tipiṭaka (Pāḷi - Indonesia Interlinear)"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 group-hover:scale-125 transition-transform" />
                <span className="transition-transform duration-200 group-hover:-translate-y-0.5">
                  {menuTitles?.tipitaka || 'Tipiṭaka'}
                </span>
                <span
                  className={`absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-amber-600 transition-all duration-300 ease-out origin-center ${
                    currentView === 'tipitaka'
                      ? 'scale-x-100 opacity-100 shadow-[0_1px_6px_rgba(217,119,6,0.5)]'
                      : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-75'
                  }`}
                />
              </button>
            )}

            {/* WAISAK 2026 */}
            {isModuleEnabled('waisak') && (
              <button
                onClick={() => {
                  if (onNavigate) onNavigate('waisak');
                  else if (onOpenWaisakModal) onOpenWaisakModal();
                }}
                className={`group relative px-2 xl:px-2.5 py-2 rounded-xl text-[11.5px] xl:text-[13px] font-black tracking-wide uppercase transition-all duration-200 ease-out flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
                  currentView === 'waisak'
                    ? 'text-red-700 bg-red-50/80 shadow-2xs ring-1 ring-red-200'
                    : 'text-red-600 hover:text-red-700 hover:bg-red-50/60'
                }`}
              >
                <span className="transition-transform duration-200 group-hover:-translate-y-0.5">
                  {menuTitles?.waisak || 'WAISAK 2026'}
                </span>
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
                </span>
                <span
                  className={`absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-red-600 transition-all duration-300 ease-out origin-center ${
                    currentView === 'waisak'
                      ? 'scale-x-100 opacity-100 shadow-[0_1px_6px_rgba(220,38,38,0.5)]'
                      : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-75'
                  }`}
                />
              </button>
            )}
          </nav>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 pt-3 pb-6 space-y-2 shadow-lg animate-mobile-drawer">
          <button
            onClick={() => handleNavClick('home')}
            className="w-full text-left px-3 py-2.5 rounded-lg font-bold text-red-600 bg-red-50 flex items-center justify-between"
          >
            <span>{menuTitles?.home?.toUpperCase() || 'BERANDA'}</span>
          </button>

          {(!isModuleEnabled || isModuleEnabled('tipitaka')) && (
            <button
              onClick={() => handleNavClick('tipitaka')}
              className="w-full text-left px-3 py-2.5 rounded-xl font-black text-amber-900 bg-gradient-to-r from-amber-50 to-amber-100/60 border border-amber-300 flex items-center justify-between shadow-2xs"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-700" />
                <span>TIPIṬAKA (KITAB SUCI PĀḶI - ID)</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-600 text-white font-bold">Dwi-Bahasa</span>
            </button>
          )}
          
          <div className="pt-2 pb-1 border-t border-gray-100">
            <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
              {menuTitles?.about || 'Tentang Organisasi'}
            </p>
            <button
              onClick={() => handleNavClick('organization', 'profil')}
              className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-gray-50 rounded"
            >
              {menuTitles?.profil || 'Profil & Sejarah WALUBI'}
            </button>
            <button
              onClick={() => handleNavClick('organization', 'adart')}
              className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-gray-50 rounded"
            >
              {menuTitles?.adart || 'AD / ART WALUBI'}
            </button>
            <button
              onClick={() => handleNavClick('organization', 'struktur')}
              className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-gray-50 rounded"
            >
              {menuTitles?.struktur || 'Struktur Organisasi'}
            </button>
            {isModuleEnabled('dpd') && (
              <button
                onClick={() => navTo('dpd')}
                className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-gray-50 rounded"
              >
                {menuTitles?.dpd || 'Direktori DPD WALUBI se-Indonesia'}
              </button>
            )}
          </div>

          <div className="pt-2 pb-1 border-t border-gray-100">
            <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Layanan & Media
            </p>
            {isModuleEnabled('majelis') && (
              <button
                onClick={() => navTo('majelis')}
                className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-gray-50 rounded"
              >
                {menuTitles?.majelis || 'Majelis'}
              </button>
            )}
            {isModuleEnabled('berita') && (
              <>
                <button
                  onClick={() => navTo('news', { category: 'Semua' })}
                  className="w-full text-left px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded flex items-center justify-between"
                >
                  <span>{menuTitles?.beritaTerbaru || 'Berita Terbaru'}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-600 text-white font-extrabold">TERKINI</span>
                </button>
                <button
                  onClick={() => navTo('news')}
                  className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-gray-50 rounded"
                >
                  {menuTitles?.wartaWalubi || 'Warta & Berita WALUBI'}
                </button>
              </>
            )}
            {isModuleEnabled('agenda') && (
              <button
                onClick={() => navTo('agenda')}
                className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-gray-50 rounded"
              >
                {menuTitles?.agenda || 'Agenda'}
              </button>
            )}
            {isModuleEnabled('majalah') && (
              <button
                onClick={() => navTo('magazine')}
                className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-gray-50 rounded"
              >
                {menuTitles?.majalah || 'Majalah & Tabloid Digital'}
              </button>
            )}
            {isModuleEnabled('bukuWaisak') && (
              <button
                onClick={() => navTo('waisak', { tab: 'buku' })}
                className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-gray-50 rounded"
              >
                {menuTitles?.bukuWaisak || 'Buku Acara Waisak'}
              </button>
            )}
            {isModuleEnabled('video') && (
              <button
                onClick={() => navTo('video')}
                className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-gray-50 rounded"
              >
                {menuTitles?.video || 'Video Dokumentasi'}
              </button>
            )}
            {isModuleEnabled('baksos') && (
              <button
                onClick={() => navTo('baksos')}
                className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-gray-50 rounded"
              >
                {menuTitles?.baksos || 'Bakti Sosial'}
              </button>
            )}
            {isModuleEnabled('waisak') && (
              <button
                onClick={() => navTo('waisak')}
                className="w-full text-left px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded flex items-center justify-between"
              >
                <span>{menuTitles?.waisak || 'WAISAK 2026'}</span>
                <span className="w-2 h-2 rounded-full bg-red-600"></span>
              </button>
            )}
            {isModuleEnabled('aspirasi') && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenAspirationModal) onOpenAspirationModal();
                }}
                className="w-full text-left px-3 py-2 text-sm font-bold text-rose-700 bg-rose-50 rounded flex items-center justify-between"
              >
                <span>{menuTitles?.aspirasi?.toUpperCase() || 'LAYANAN ASPIRASI UMAT'}</span>
                <HeartHandshake className="w-4 h-4 text-rose-600" />
              </button>
            )}

            {/* Mobile: Kalender Liturgis */}
            {(!isModuleEnabled || isModuleEnabled('liturgi')) && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenLiturgyModal) onOpenLiturgyModal();
                }}
                className="w-full text-left px-3 py-2 text-sm font-bold text-amber-800 bg-amber-50 rounded flex items-center justify-between"
              >
                <span>KALENDER LITURGIS BUDDHIS (.ICS)</span>
                <Calendar className="w-4 h-4 text-amber-600" />
              </button>
            )}

            {/* Mobile: Direktori Vihara */}
            {(!isModuleEnabled || isModuleEnabled('vihara')) && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onNavigate) onNavigate('vihara');
                  else if (onOpenViharaModal) onOpenViharaModal();
                }}
                className="w-full text-left px-3 py-2 text-sm font-bold text-blue-800 bg-blue-50 rounded flex items-center justify-between"
              >
                <span>DIREKTORI VIHARA (GPS TERDEKAT)</span>
                <Building2 className="w-4 h-4 text-blue-600" />
              </button>
            )}
          </div>

          {/* Mobile Admin Link (Displayed when authenticated; public login hidden from header) */}
          {isAuthenticated && (
            <div className="pt-2 pb-1 border-t border-gray-100 space-y-1.5">
              <button
                onClick={() => navTo('admin')}
                className="w-full text-left px-3 py-2 text-sm font-bold text-emerald-700 bg-emerald-50 rounded flex items-center justify-between"
              >
                <span>PANEL ADMINISTRATOR (AKTIF)</span>
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </button>
              {isAdmin && (
                <>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsModulesModalOpen(true);
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-emerald-950 bg-emerald-50 rounded flex items-center justify-between"
                  >
                    <span>STATUS MODUL ON/OFF</span>
                    <Sliders className="w-3.5 h-3.5 text-emerald-700" />
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsMenuEditorOpen(true);
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-amber-900 bg-amber-50 rounded flex items-center justify-between"
                  >
                    <span>EDIT SEMUA JUDUL MENU</span>
                    <Edit3 className="w-3.5 h-3.5 text-amber-700" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modal Editor Judul Menu Navigasi */}
      <MenuTitlesEditorModal
        isOpen={isMenuEditorOpen}
        onClose={() => setIsMenuEditorOpen(false)}
      />

      {/* Modal Status Modul On/Off */}
      <SiteModulesModal
        isOpen={isModulesModalOpen}
        onClose={() => setIsModulesModalOpen(false)}
        onOpenMenuTitles={() => setIsMenuEditorOpen(true)}
      />
    </header>
  );
}