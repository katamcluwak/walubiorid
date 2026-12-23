import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Sliders,
  ToggleLeft,
  ToggleRight,
  CheckCircle2,
  XCircle,
  Edit3,
  RotateCcw,
  Search,
  ShieldCheck,
  Check,
  Layers,
  Sparkles
} from 'lucide-react';
import { useAdmin, normalizeSiteModules, DEFAULT_SITE_MODULES } from '../../context/AdminContext';
import GlobalMaintenanceControlCard from './GlobalMaintenanceControlCard';

export default function SiteModulesModal({
  isOpen,
  onClose,
  onOpenEditor,
  onOpenMenuTitles,
  onSuccess
}) {
  const {
    siteModules,
    toggleSiteModule,
    enableAllModules,
    disableAllModules,
    resetSiteModules
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'active' | 'inactive'
  const [toastMsg, setToastMsg] = useState('');

  const triggerToast = (msg) => {
    setToastMsg(msg);
    if (onSuccess) onSuccess(msg);
    setTimeout(() => setToastMsg(''), 2500);
  };

  const normalizedModules = useMemo(() => {
    const map = normalizeSiteModules(siteModules);
    return Object.values(map);
  }, [siteModules]);

  const activeCount = useMemo(() => {
    return normalizedModules.filter(m => m.enabled).length;
  }, [normalizedModules]);

  const filteredModules = useMemo(() => {
    return normalizedModules.filter(m => {
      const matchSearch =
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.id.toLowerCase().includes(search.toLowerCase()) ||
        (m.category && m.category.toLowerCase().includes(search.toLowerCase())) ||
        (m.description && m.description.toLowerCase().includes(search.toLowerCase()));

      if (!matchSearch) return false;
      if (filterStatus === 'active') return m.enabled === true;
      if (filterStatus === 'inactive') return m.enabled === false;
      return true;
    });
  }, [normalizedModules, search, filterStatus]);

  useEffect(() => {
    if (!isOpen) return;
    const origOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = origOverflow || '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[99999] overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-gray-100 bg-white sticky top-0 z-20 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
              <Sliders className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 tracking-wide">
                  Admin Control Panel
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700">
                  {activeCount} dari {normalizedModules.length} Modul Aktif
                </span>
              </div>
              <h3 className="text-xl font-black text-gray-900 mt-1 flex items-center gap-2">
                <span>Kontrol Status Modul Website (On / Off)</span>
              </h3>
              <p className="text-xs text-gray-500 font-medium mt-0.5 leading-relaxed max-w-2xl">
                Aktifkan atau nonaktifkan modul publik secara fleksibel. Modul yang dimatikan (Off) otomatis disembunyikan dari navigasi portal dan terlindungi dari akses umum.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors cursor-pointer shrink-0"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Local Toast Alert */}
        {toastMsg && (
          <div className="mx-6 mt-4 p-3 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-lg animate-in slide-in-from-top-2 duration-150">
            <Check className="w-4 h-4 text-emerald-200 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Toolbar & Filters */}
        <div className="px-6 py-3.5 bg-gray-50/80 border-b border-gray-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari modul (cth: berita, majalah, waisak, dpd)..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all font-medium"
            />
          </div>

          {/* Status Filter Tabs & Bulk Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center p-1 bg-white rounded-xl border border-gray-200 text-xs">
              <button
                type="button"
                onClick={() => setFilterStatus('all')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  filterStatus === 'all'
                    ? 'bg-gray-900 text-white shadow-2xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Semua ({normalizedModules.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus('active')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  filterStatus === 'active'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-emerald-700 hover:text-emerald-900'
                }`}
              >
                Aktif ({activeCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus('inactive')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  filterStatus === 'inactive'
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'text-rose-700 hover:text-rose-900'
                }`}
              >
                Off ({normalizedModules.length - activeCount})
              </button>
            </div>

            {/* Bulk Buttons */}
            <button
              type="button"
              onClick={() => {
                enableAllModules();
                triggerToast(`Semua ${normalizedModules.length} modul website berhasil diaktifkan (Online)!`);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer shadow-2xs"
            >
              Aktifkan Semua
            </button>
            <button
              type="button"
              onClick={() => {
                disableAllModules();
                triggerToast(`Semua ${normalizedModules.length} modul telah dinonaktifkan (Offline).`);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700 transition-colors cursor-pointer"
            >
              Nonaktifkan Semua
            </button>
            <button
              type="button"
              onClick={() => {
                resetSiteModules();
                triggerToast('Status seluruh modul dipulihkan ke setelan bawaan default.');
              }}
              className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-white border border-transparent hover:border-gray-200 rounded-xl transition-colors cursor-pointer"
              title="Pulihkan Pengaturan Awal Default"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modules Grid List */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* Global Website Maintenance Mode Control */}
          <GlobalMaintenanceControlCard onShowToast={triggerToast} compact={true} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredModules.map((mod) => {
              const isEnabled = mod.enabled;
              return (
                <div
                  key={mod.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                    isEnabled
                      ? 'border-emerald-200 bg-white hover:border-emerald-300 hover:shadow-md'
                      : 'border-gray-200 bg-gray-50/80 opacity-80'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-extrabold uppercase">
                          {mod.id}
                        </span>
                        <span className="text-[10px] font-bold text-gray-500">
                          • {mod.category}
                        </span>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase flex items-center gap-1.5 shadow-2xs ${
                          isEnabled
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-rose-100 text-rose-800 border border-rose-200'
                        }`}
                      >
                        {isEnabled ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Online</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 text-rose-600" />
                            <span>Offline</span>
                          </>
                        )}
                      </span>
                    </div>

                    <h4 className="font-black text-base text-gray-900 leading-snug">
                      {mod.name}
                    </h4>

                    <p className="text-xs text-gray-600 leading-relaxed font-normal">
                      {mod.description}
                    </p>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                    {onOpenEditor && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenEditor(mod.id);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-colors cursor-pointer"
                        title={`Buka Editor Modul ${mod.name}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Buka Editor</span>
                      </button>
                    )}

                    {/* Toggle Button */}
                    <button
                      type="button"
                      onClick={() => {
                        toggleSiteModule(mod.id);
                        triggerToast(`Modul "${mod.name}" berhasil diubah menjadi ${!isEnabled ? 'AKTIF (ONLINE)' : 'NONAKTIF (OFFLINE)'}!`);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer shadow-xs ${
                        isEnabled
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                      }`}
                    >
                      {isEnabled ? (
                        <>
                          <ToggleRight className="w-4 h-4 text-emerald-200" />
                          <span>ON</span>
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="w-4 h-4 text-gray-500" />
                          <span>OFF</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredModules.length === 0 && (
            <div className="py-12 text-center text-gray-400 space-y-2">
              <Layers className="w-10 h-10 mx-auto text-gray-300" />
              <p className="text-sm font-bold">Tidak ada modul yang cocok dengan pencarian.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilterStatus('all');
                }}
                className="text-xs text-emerald-600 font-bold hover:underline"
              >
                Reset Filter Pencarian
              </button>
            </div>
          )}

          {/* Security & Navigation notice */}
          <div className="p-4 rounded-2xl border border-blue-100 bg-blue-50/60 flex items-start justify-between gap-4 text-xs text-blue-950">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Sinkronisasi Instan & Keamanan Akses:</p>
                <p className="text-blue-900 font-medium leading-relaxed mt-0.5">
                  Perubahan status On/Off langsung diterapkan seketika ke Navbar, Drawer Seluler, Footer, serta routing halaman publik. Modul yang dimatikan tidak akan dapat diakses oleh publik sampai diaktifkan kembali oleh Admin.
                </p>
              </div>
            </div>

            {onOpenMenuTitles && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenMenuTitles();
                }}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Judul Menu</span>
              </button>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
          <span className="text-xs text-gray-500 font-medium">
            DPP WALUBI CMS • Modul Sistem Online
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-xl text-xs font-black bg-gray-900 text-white hover:bg-gray-800 transition-colors cursor-pointer shadow-sm"
          >
            Selesai & Tutup
          </button>
        </div>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
