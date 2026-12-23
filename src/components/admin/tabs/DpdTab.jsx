import React from 'react';
import { Key, FileSpreadsheet, Settings, Plus, User, Trash2, Edit3 } from 'lucide-react';
import { getLeaderInitials } from '../../../utils/leaderInitials';

export default function DpdTab({
  dpdList,
  setActiveTab,
  setIsDpdImportOpen,
  setIsDpdSettingsModalOpen,
  setEditingDpd,
  setIsDpdModalOpen,
  deleteDpd,
  showToast
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black text-gray-900">
            Manajemen Direktori DPD WALUBI se-Indonesia
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola kontak dan kepengurusan Dewan Pengurus Daerah tingkat provinsi
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Shortcut to DPD Accounts Management */}
          <button
            onClick={() => setActiveTab('dpd-accounts')}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            title={`Kelola Kredensial Username & Password Akun Login ${dpdList?.length || 21} DPD`}
          >
            <Key className="w-4 h-4" />
            <span>Kelola Akun Login DPD</span>
          </button>

          {/* Import DPD dari file xlsx */}
          <button
            onClick={() => setIsDpdImportOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            title="Upload file spreadsheet Excel data DPD"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Import Excel (.xlsx)</span>
          </button>

          {/* Pengaturan Direktori DPD */}
          <button
            onClick={() => setIsDpdSettingsModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            title="Pengaturan Direktori DPD & Tambah Lokasi DPD Tertentu (34 Provinsi & Captcha)"
          >
            <Settings className="w-4 h-4 text-purple-200" />
            <span>Pengaturan Lokasi DPD</span>
          </button>

          <button
            onClick={() => {
              setEditingDpd({});
              setIsDpdModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah DPD</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
        {dpdList.map((dpd, idx) => (
          <div
            key={`dpd-item-${idx}`}
            className="p-4 rounded-2xl border border-gray-200 hover:border-red-300 hover:shadow-xs transition-all space-y-2.5 flex flex-col justify-between bg-white"
          >
            <div className="flex items-start gap-3">
              {/* Kolom Foto Ketua DPD (Sebelah Kiri) */}
              <div className="w-14 h-18 rounded-xl overflow-hidden border border-red-200/80 bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center shrink-0 shadow-2xs">
                {(dpd.leaderPhoto || dpd.photo) ? (
                  <img
                    src={dpd.leaderPhoto || dpd.photo}
                    alt={dpd.leader}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center font-black text-[11px] text-gray-800 shadow-2xs border border-gray-200">
                    {getLeaderInitials(dpd.leader, 'DPD')}
                  </div>
                )}
              </div>

              {/* Kolom Info DPD (Sebelah Kanan) */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-1">
                  <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                    {dpd.location}
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    {dpd.status || 'Aktif'}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-gray-900 mt-1">
                  DPD WALUBI {dpd.province}
                </h4>
                <p className="text-xs text-gray-500 line-clamp-1 mt-0.5 font-normal">
                  {dpd.address}
                </p>
                <p className="text-xs text-gray-700 font-semibold mt-1 truncate">
                  Ketua: {dpd.leader} • IG: {dpd.instagram || '-'}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  setEditingDpd({ index: idx, data: dpd });
                  setIsDpdModalOpen(true);
                }}
                className="px-2.5 py-1 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded cursor-pointer flex items-center gap-1"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => {
                  if (confirm(`Hapus data DPD ${dpd.province}?`)) {
                    deleteDpd(dpd.id || idx);
                    showToast('Data DPD berhasil dihapus!');
                  }
                }}
                className="px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-50 rounded cursor-pointer flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
