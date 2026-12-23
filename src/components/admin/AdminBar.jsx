import React, { useState } from 'react';
import { ShieldCheck, LayoutDashboard, Plus, LogOut, Zap, Edit3, User, Sliders } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import QuickArticleModal from './QuickArticleModal';

export default function AdminBar({ onOpenDashboard, onNavigateToArticle }) {
  const {
    isAuthenticated,
    currentUser,
    logout,
    dbConnection,
    isLiveEditingFrontpage,
    setIsLiveEditingFrontpage
  } = useAdmin();
  const [isQuickOpen, setIsQuickOpen] = useState(false);

  if (!isAuthenticated) return null;

  const isContributor = currentUser?.role === 'Kontributor Berita';
  const isDpdUser = currentUser?.role === 'Pengurus DPD';
  const isKcbiUser = currentUser?.username === 'kcbi' || currentUser?.role === 'Pengurus KCBI';

  return (
    <>
      {/* Top Admin Toolbar */}
      <div className="bg-[#111827] text-white border-b border-red-600/50 px-3 sm:px-4 py-2 text-xs relative z-40 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          
          {/* Left: Role & Status */}
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="font-bold text-gray-200">
              {isKcbiUser
                ? 'Sesi DPP KCBI Aktif'
                : isDpdUser
                ? `Sesi Pengurus DPD ${currentUser?.dpdProvince || ''}`
                : isContributor
                ? 'Sesi Kontributor Aktif'
                : 'Mode Administrator Aktif'}
            </span>
            <span className="text-gray-500 hidden sm:inline">|</span>
            <span className="text-gray-400 hidden sm:inline-flex items-center gap-1 whitespace-nowrap">
              <User className="w-3 h-3 text-red-400 shrink-0" />
              <span>{currentUser?.name || 'Admin'}</span>
            </span>

            {/* Database & API Status Badge */}
            {dbConnection && (
              <span
                className={`hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  dbConnection.isMySQL
                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                    : dbConnection.status === 'connected'
                    ? 'bg-blue-950/80 text-blue-300 border border-blue-500/40'
                    : 'bg-amber-950/80 text-amber-300 border border-amber-500/40'
                }`}
                title={
                  dbConnection.isMySQL
                    ? 'Server API & Database MySQL Aktif'
                    : dbConnection.status === 'connected'
                    ? 'Server API & FileDB (Embedded JSON) Aktif'
                    : 'Penyimpanan Lokal Aktif (Data tersimpan di peramban)'
                }
              >
                <span className={`w-1.5 h-1.5 rounded-full ${
                  dbConnection.isMySQL
                    ? 'bg-emerald-400 animate-pulse'
                    : dbConnection.status === 'connected'
                    ? 'bg-blue-400 animate-pulse'
                    : 'bg-amber-400'
                }`}></span>
                <span>
                  {dbConnection.isMySQL
                    ? 'MySQL Terhubung'
                    : dbConnection.status === 'connected'
                    ? 'FileDB Aktif'
                    : 'Penyimpanan Lokal'}
                </span>
              </span>
            )}
          </div>

          {/* Right: Quick Controls */}
          <div className="flex items-center gap-2">
            {/* Requirement: Edit Frontpage Live Toggle (for admin) */}
            {!isDpdUser && !isKcbiUser && (
              <button
                onClick={() => setIsLiveEditingFrontpage(!isLiveEditingFrontpage)}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
                  isLiveEditingFrontpage
                    ? 'bg-amber-400 text-gray-950 font-black shadow-md animate-pulse ring-2 ring-amber-300'
                    : 'bg-gray-800 hover:bg-gray-700 text-amber-300 hover:text-white'
                }`}
                title="Edit teks & kartu frontpage beranda secara langsung di layar"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>{isLiveEditingFrontpage ? 'Tutup Edit Live' : 'Edit Frontpage Live'}</span>
              </button>
            )}

            {/* Quick Instant Article Button */}
            <button
              onClick={() => setIsQuickOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold flex items-center gap-1.5 transition-[colors,transform] shadow-xs hover:scale-102 cursor-pointer"
              title="Tambah berita baru secara instan"
            >
              <Zap className="w-3.5 h-3.5 text-amber-300 fill-current" />
              <span>+ Berita Instan</span>
            </button>

            {/* Open Full CMS panel / DPD Panel */}
            <button
              onClick={onOpenDashboard}
              className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title={isDpdUser ? "Buka Panel Pengurus DPD" : "Buka Panel Dashboard CMS Penuh"}
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-gray-400" />
              <span className="hidden sm:inline">{isDpdUser ? 'Panel DPD' : 'Panel CMS'}</span>
            </button>

            {/* Logout */}
            <button
              onClick={logout}
              className="px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-red-950 text-gray-400 hover:text-red-300 font-medium transition-colors cursor-pointer"
              title="Keluar dari sesi"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </div>

      {/* Floating Action Button on Bottom Left for Instant News Creation (avoids FloatingSpeedDial collision) */}
      <button
        onClick={() => setIsQuickOpen(true)}
        className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 min-h-[44px] px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-xs shadow-2xl hover:scale-105 transition-transform flex items-center gap-2 cursor-pointer border-2 border-white/20"
        title="Tulis Berita Baru Instan"
      >
        <Zap className="w-4 h-4 text-amber-300 fill-current" />
        <span className="hidden sm:inline">+ Berita Instan</span>
      </button>

      {/* Instant Article Modal */}
      <QuickArticleModal
        isOpen={isQuickOpen}
        onClose={() => setIsQuickOpen(false)}
        onSuccess={(newArticle) => {
          if (onNavigateToArticle) {
            onNavigateToArticle(newArticle.id);
          }
        }}
      />
    </>
  );
}
