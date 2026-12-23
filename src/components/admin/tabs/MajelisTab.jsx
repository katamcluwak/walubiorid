import React from 'react';
import { Users, ShieldCheck, Plus, CheckCircle2, Edit3, Lock, Trash2 } from 'lucide-react';

export default function MajelisTab({
  majelisList,
  currentUser,
  isAdmin,
  isPengurusMajelis,
  setActiveTab,
  setEditingMajelisItem,
  setIsMajelisModalOpen,
  deleteMajelis,
  showToast
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            <span>Manajemen Direktori 14 Majelis Anggota WALUBI</span>
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola profil, logo, tradisi, kontak media sosial, dan pimpinan majelis anggota
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Shortcut to Majelis Accounts Management (for Admin & Super Admin) */}
          {isAdmin && (
            <button
              onClick={() => setActiveTab('majelis-accounts')}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              title="Kelola Kredensial Username & Password Akun Login 14 Majelis"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Kelola Akun Login Majelis</span>
            </button>
          )}

          {isAdmin && (
            <button
              onClick={() => {
                setEditingMajelisItem(null);
                setIsMajelisModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Majelis Baru</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(majelisList || []).map((maj) => {
          const isCurrentMajelisOwn = isPengurusMajelis && (
            currentUser?.majelisCode === maj.code ||
            currentUser?.majelisName === maj.name ||
            currentUser?.majelisId === maj.id
          );
          const canEditThisMajelis = isAdmin || isCurrentMajelisOwn;

          return (
            <div
              key={`admin-maj-${maj.id || maj.code}`}
              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                isCurrentMajelisOwn
                  ? 'border-2 border-emerald-500 shadow-md bg-emerald-50/20'
                  : 'border-gray-200 hover:border-emerald-300 bg-white shadow-2xs'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-white p-1 border border-gray-200 shrink-0 flex items-center justify-center">
                  <img src={maj.logo} alt={maj.code} className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded uppercase">
                      {maj.tradition}
                    </span>
                    {isCurrentMajelisOwn && (
                      <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded flex items-center gap-1 border border-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Akun Anda</span>
                      </span>
                    )}
                  </div>
                  <h4 className="font-black text-sm text-gray-900 mt-1 truncate">
                    {maj.code}
                  </h4>
                  <p className="text-xs text-gray-500 truncate mt-0.5 font-medium">
                    {maj.name}
                  </p>

                  {maj.leader && (
                    <p className="text-[11px] font-bold text-gray-800 mt-1 flex items-center gap-1 truncate">
                      <span className="text-gray-400 font-normal">Ketum:</span>
                      <span className="text-emerald-800 font-extrabold">{maj.leader}</span>
                    </p>
                  )}

                  {maj.tradition && (
                    <p className="text-[11px] font-semibold text-blue-700 mt-0.5">
                      {maj.tradition}
                    </p>
                  )}

                  {maj.instagram && (
                    <span className="text-[11px] font-semibold text-pink-600 mt-1 block">
                      {maj.instagram}
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2 text-xs">
                {canEditThisMajelis ? (
                  <button
                    onClick={() => {
                      setEditingMajelisItem(maj);
                      setIsMajelisModalOpen(true);
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer text-[11px] flex items-center gap-1 ${
                      isCurrentMajelisOwn
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                        : 'bg-amber-50 hover:bg-amber-100 text-amber-800'
                    }`}
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>{isCurrentMajelisOwn ? 'Edit Profil Majelis Saya' : 'Edit'}</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-gray-400 italic px-2 py-1 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-gray-300" />
                    <span>Hanya Baca</span>
                  </span>
                )}

                {isAdmin && (
                  <button
                    onClick={() => {
                      if (confirm(`Hapus data majelis ${maj.code}?`)) {
                        deleteMajelis(maj.id);
                        showToast(`Majelis ${maj.code} berhasil dihapus.`);
                      }
                    }}
                    className="px-3 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold transition-colors cursor-pointer text-[11px] flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
