import React, { useState } from 'react';
import { Phone, Mail, MapPin, ExternalLink, Lock, ShieldCheck, Edit3 } from 'lucide-react';
import { WALUBI_INFO } from '../data/walubiData';
import { useAdmin } from '../context/AdminContext';
import SocialMediaEditorModal from './admin/SocialMediaEditorModal';

export default function Footer({
  onNavigate,
  onOpenOrgModal,
  onOpenDpdModal,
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
  const { isAuthenticated, currentUser, isModuleEnabled, menuTitles, siteInfo } = useAdmin();
  const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);
  const isAdmin = Boolean(isAuthenticated && (currentUser?.role === 'Administrator' || currentUser?.role === 'Super Administrator'));

  const socials = siteInfo?.socials || WALUBI_INFO.socials;

  const handleOrg = (sec) => {
    if (onNavigate) onNavigate('organization', { section: sec });
    else if (onOpenOrgModal) onOpenOrgModal(sec);
  };

  const handleNews = (cat) => {
    if (onNavigate) onNavigate('news', { category: cat });
    else if (onOpenNewsArchive) onOpenNewsArchive(cat);
  };

  const handleDpd = () => {
    if (onNavigate) onNavigate('dpd');
    else if (onOpenDpdModal) onOpenDpdModal();
  };

  const handleMagazine = () => {
    if (onNavigate) onNavigate('magazine');
    else if (onOpenMagazineModal) onOpenMagazineModal();
  };

  const handleWaisakBook = () => {
    if (onNavigate) onNavigate('buku-acara-waisak');
  };

  const handleVideo = () => {
    if (onNavigate) onNavigate('video');
    else if (onOpenVideoModal) onOpenVideoModal();
  };

  const handleBaksos = () => {
    if (onNavigate) onNavigate('baksos');
    else if (onOpenBaksosModal) onOpenBaksosModal();
  };

  const handleAdmin = () => {
    if (isAuthenticated) {
      if (onNavigate) onNavigate('admin');
      else if (onOpenAdminDashboard) onOpenAdminDashboard();
    } else {
      if (onOpenAdminLogin) onOpenAdminLogin();
      else if (onNavigate) onNavigate('admin');
    }
  };

  return (
    <footer className="bg-[#f0f2f5] border-t border-gray-200 mt-12 text-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          
          {/* Column 1: WALUBI Logo & Brand (lg:col-span-3) */}
          <div className="lg:col-span-3 flex flex-col items-center sm:items-start text-center sm:text-left space-y-4">
            <div className="w-40 flex items-center justify-center">
              <img
                src="/logos/walubi-logo.png"
                alt="WALUBI"
                className="w-full h-auto object-contain max-h-24"
                onError={(e) => {
                  e.target.src = "/logos/walubi-icon.png";
                }}
              />
            </div>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              Wadah kebersamaan organisasi umat Buddha Indonesia yang berlandaskan Pancasila, UUD 1945, dan Dharma luhur Sang Buddha.
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href={socials.facebook}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white border border-gray-200 hover:border-blue-600 hover:bg-blue-600 hover:text-white flex items-center justify-center text-gray-600 transition-all shadow-2xs hover:scale-105"
                title={`Facebook: ${socials.facebook}`}
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/>
                </svg>
              </a>
              <a
                href={socials.youtube}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white border border-gray-200 hover:border-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center text-gray-600 transition-all shadow-2xs hover:scale-105"
                title={`YouTube: ${socials.youtube}`}
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19C2 8.76 2 12 2 12s0 3.24.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.42-4.81zM10 15.5v-7l6 3.5-6 3.5z"/>
                </svg>
              </a>
              <a
                href={socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white border border-gray-200 hover:border-pink-600 hover:bg-pink-600 hover:text-white flex items-center justify-center text-gray-600 transition-all shadow-2xs hover:scale-105"
                title={`Instagram: ${socials.instagram}`}
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>

              {/* Edit Medsos Shortcut for Admin */}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setIsSocialModalOpen(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold transition-all shadow-2xs hover:scale-105 cursor-pointer ml-1"
                  title="Admin: Edit Tautan Facebook, YouTube, & Instagram"
                >
                  <Edit3 className="w-3 h-3 text-red-600" />
                  <span>Edit Medsos</span>
                </button>
              )}
            </div>
          </div>

          {/* Column 2: MAIN OFFICE (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 border-b border-gray-200 pb-2">
              Main Office
            </h4>
            <p className="text-xs text-gray-600 leading-relaxed font-medium">
              Gedung BERCA Lantai 2<br />
              Jl. Abdul Muis No.62 Jakarta Pusat - DKI Jakarta Indonesia 10160
            </p>
            <div className="space-y-2 pt-1 text-xs font-medium text-gray-600">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                <span>+62 21 3518 801</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                <span>dppwalubi@gmail.com</span>
              </div>
            </div>
          </div>

          {/* Column 3: ORGANISASI (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 border-b border-gray-200 pb-2">
              Organisasi
            </h4>
            <ul className="space-y-2 text-xs font-medium text-gray-600">
              {(!isModuleEnabled || isModuleEnabled('organisasi')) && (
                <>
                  <li>
                    <button
                      onClick={() => handleOrg('profil')}
                      className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                      <span>{menuTitles?.profil || 'Tentang Walubi'}</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => handleOrg('adart')}
                      className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                      <span>{menuTitles?.adart || 'AD/ART'}</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => handleOrg('struktur')}
                      className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                      <span>{menuTitles?.struktur || 'Struktur Organisasi'}</span>
                    </button>
                  </li>
                </>
              )}
              {(!isModuleEnabled || isModuleEnabled('dpd')) && (
                <li>
                  <button
                    onClick={handleDpd}
                    className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                    <span>{menuTitles?.dpd || 'DPD WALUBI'}</span>
                  </button>
                </li>
              )}
              {(!isModuleEnabled || isModuleEnabled('organisasi')) && (
                <li>
                  <button
                    onClick={() => handleOrg('dewan')}
                    className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                    <span>{menuTitles?.dewan || 'Dewan Walubi'}</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Column 4: INFORMASI WALUBI (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 border-b border-gray-200 pb-2">
              Informasi WALUBI
            </h4>
            <ul className="space-y-2 text-xs font-medium text-gray-600">
              {(!isModuleEnabled || isModuleEnabled('berita')) && (
                <li>
                  <button
                    onClick={() => handleNews('Warta Walubi')}
                    className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                    <span>{menuTitles?.wartaWalubi || 'Warta Walubi'}</span>
                  </button>
                </li>
              )}
              {(!isModuleEnabled || isModuleEnabled('agenda')) && (
                <>
                  <li>
                    <button
                      onClick={() => onNavigate ? onNavigate('agenda') : null}
                      className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                      <span>{menuTitles?.agenda || 'Agenda Kegiatan'}</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onOpenLiturgyModal && onOpenLiturgyModal()}
                      className="hover:text-amber-600 transition-colors flex items-center gap-2 cursor-pointer text-amber-900 font-semibold"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                      <span>Kalender Liturgis (.ics)</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onOpenViharaModal && onOpenViharaModal()}
                      className="hover:text-blue-600 transition-colors flex items-center gap-2 cursor-pointer text-blue-900 font-semibold"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                      <span>Direktori Vihara 14 Majelis</span>
                    </button>
                  </li>
                </>
              )}
              {(!isModuleEnabled || isModuleEnabled('waisak')) && (
                <li>
                  <button
                    onClick={() => onNavigate ? onNavigate('waisak') : null}
                    className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                    <span>{menuTitles?.waisak || 'Waisak Borobudur'}</span>
                  </button>
                </li>
              )}
              {(!isModuleEnabled || isModuleEnabled('majalah')) && (
                <li>
                  <button
                    onClick={handleMagazine}
                    className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                    <span>{menuTitles?.majalah || 'TABLOID WALUBI'}</span>
                  </button>
                </li>
              )}
              {(!isModuleEnabled || isModuleEnabled('bukuWaisak')) && (
                <li>
                  <button
                    onClick={handleWaisakBook}
                    className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                    <span>{menuTitles?.bukuWaisak || 'Buku Acara Waisak'}</span>
                  </button>
                </li>
              )}
              {(!isModuleEnabled || isModuleEnabled('video')) && (
                <li>
                  <button
                    onClick={handleVideo}
                    className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                    <span>{menuTitles?.video || 'Video'}</span>
                  </button>
                </li>
              )}
              {(!isModuleEnabled || isModuleEnabled('tipitaka')) && (
                <li>
                  <button
                    onClick={() => onNavigate && onNavigate('tipitaka')}
                    className="hover:text-amber-700 transition-colors flex items-center gap-2 cursor-pointer font-bold text-amber-900"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    <span>Kitab Suci Tipiṭaka (Pāḷi - ID)</span>
                  </button>
                </li>
              )}
              {(!isModuleEnabled || isModuleEnabled('baksos')) && (
                <li>
                  <button
                    onClick={handleBaksos}
                    className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                    <span>{menuTitles?.baksos || 'Bakti Sosial'}</span>
                  </button>
                </li>
              )}
              {(!isModuleEnabled || isModuleEnabled('organisasi')) && (
                <li>
                  <button
                    onClick={() => handleOrg('sekretariat')}
                    className="hover:text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                    <span>{menuTitles?.sekretariat || 'Tim Sekretariat'}</span>
                  </button>
                </li>
              )}
              {(!isModuleEnabled || isModuleEnabled('aspirasi')) && (
                <li>
                  <button
                    onClick={() => onOpenAspirationModal && onOpenAspirationModal()}
                    className="hover:text-red-600 font-bold text-red-600 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
                    <span>{menuTitles?.aspirasi || 'Layanan Aspirasi & Kontak'}</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

        </div>

        {/* Bottom Copyright & Admin Shortcut */}
        <div className="pt-8 mt-8 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-3">
          <p>© 2026 DPP WALUBI - Perwakilan Umat Buddha Indonesia. All Rights Reserved.</p>
          
          <div className="flex items-center gap-4">
            <span className="font-semibold text-gray-400 hidden md:inline">Data resmi dikloning dari https://walubi.or.id/</span>
            
            {/* Admin entry point - hanya tampil jika admin telah login */}
            {isAuthenticated && (
              <button
                onClick={handleAdmin}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg border border-red-200 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Panel Admin (CMS)</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modal Editor Link Medsos Khusus Administrator */}
      {isAdmin && (
        <SocialMediaEditorModal
          isOpen={isSocialModalOpen}
          onClose={() => setIsSocialModalOpen(false)}
        />
      )}
    </footer>
  );
}