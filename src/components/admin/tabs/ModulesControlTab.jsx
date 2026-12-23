import React from 'react';
import {
  ToggleLeft,
  ToggleRight,
  Sliders,
  Edit3,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ShieldCheck
} from 'lucide-react';
import { normalizeSiteModules } from '../../../context/AdminContext';
import GlobalMaintenanceControlCard from '../GlobalMaintenanceControlCard';

export default function ModulesControlTab({
  siteModules,
  setIsModulesModalOpen,
  setIsMenuTitlesModalOpen,
  enableAllModules,
  disableAllModules,
  resetSiteModules,
  handleOpenModuleEditor,
  toggleSiteModule,
  showToast
}) {
  const normalized = normalizeSiteModules(siteModules);
  const activeCount = Object.values(normalized).filter(m => m.enabled).length;
  const totalCount = Object.values(normalized).length;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase bg-emerald-100 text-emerald-800">
              Admin Only
            </span>
            <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
              <ToggleLeft className="w-5 h-5 text-emerald-600" />
              <span>Kontrol Status Modul Website (On / Off) & Editor Hub</span>
            </h3>
          </div>
          <p className="text-xs text-gray-500 mt-1 max-w-2xl">
            Aktifkan atau nonaktifkan modul website WALUBI secara fleksibel dan akses langsung seluruh editor konten modul. Modul yang dimatikan (Off) otomatis disembunyikan dari menu navigasi publik dan dilindungi dengan status pemeliharaan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              {activeCount} dari {totalCount} Modul Aktif
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsModulesModalOpen(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Buka Kontrol Status Modul dalam Tampilan Popup Modal"
          >
            <Sliders className="w-3.5 h-3.5 text-emerald-600" />
            <span>Buka Mode Modal</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMenuTitlesModalOpen(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Edit Semua Judul Menu & Submenu Website"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Judul Menu</span>
          </button>
        </div>
      </div>

      {/* Global Website Maintenance Mode Switch & Manager */}
      <GlobalMaintenanceControlCard onShowToast={showToast} />

      {/* Bulk Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-gray-50 rounded-xl border border-gray-200/80">
        <div className="text-xs font-bold text-gray-600 flex items-center gap-2">
          <Sliders className="w-4 h-4 text-emerald-600" />
          <span>Tindakan Massal Status Modul:</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              enableAllModules();
              showToast(`Semua ${totalCount} modul website berhasil diaktifkan (Online)!`);
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors cursor-pointer shadow-2xs"
          >
            Aktifkan Semua
          </button>
          <button
            type="button"
            onClick={() => {
              disableAllModules();
              showToast(`Semua ${totalCount} modul telah dinonaktifkan (Offline).`);
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors cursor-pointer"
          >
            Nonaktifkan Semua
          </button>
          <button
            type="button"
            onClick={() => {
              resetSiteModules();
              showToast('Status seluruh modul dipulihkan ke pengaturan awal default.');
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-bold text-gray-500 hover:text-gray-800 hover:bg-white transition-colors cursor-pointer flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Default</span>
          </button>
        </div>
      </div>

      {/* Modul Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.values(normalized).map((mod) => {
          const isEnabled = mod.enabled;
          return (
            <div
              key={mod.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                isEnabled
                  ? 'border-emerald-200 bg-white hover:border-emerald-300 shadow-2xs'
                  : 'border-gray-200 bg-gray-50/70 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-gray-100 text-gray-600 font-bold uppercase">
                      {mod.id}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase flex items-center gap-1 ${
                        isEnabled
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isEnabled ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Aktif (Online)</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3 text-rose-600" />
                          <span>Nonaktif (Off)</span>
                        </>
                      )}
                    </span>
                  </div>
                  <h4 className="font-black text-sm text-gray-900 mt-1">
                    {mod.name}
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed font-normal">
                    {mod.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenModuleEditor(mod.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-colors cursor-pointer"
                  title={`Buka Editor Modul ${mod.name}`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Buka Editor Modul</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleSiteModule(mod.id);
                    showToast(`Modul "${mod.name}" berhasil diubah menjadi ${!isEnabled ? 'AKTIF' : 'NONAKTIF'}!`);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer shadow-xs ${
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

      <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/60 flex items-start gap-3 text-xs text-blue-950">
        <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Keamanan & Hak Akses:</p>
          <p className="text-blue-900 font-medium leading-relaxed mt-0.5">
            Pengaturan On/Off modul dan pengeditan judul menu hanya dapat diakses dan diubah oleh akun Administrator / Super Administrator. Perubahan status modul langsung disimpan ke sistem dan diterapkan ke seluruh pengunjung situs seketika.
          </p>
        </div>
      </div>
    </div>
  );
}
