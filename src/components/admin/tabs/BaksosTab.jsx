import React from 'react';
import { HeartHandshake, Edit3, Trash2 } from 'lucide-react';

export default function BaksosTab({
  baksosContent,
  setIsBaksosModalOpen,
  deleteBaksosActivity,
  showToast
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-red-500" />
            <span>Manajemen Materi Bakti Sosial Kemanusiaan</span>
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola rekam jejak misi kesehatan, bantuan bencana, pangan, dan rekening donasi WALUBI Peduli
          </p>
        </div>

        <button
          onClick={() => setIsBaksosModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
        >
          <Edit3 className="w-4 h-4" />
          <span>Edit Konten & Misi Baksos</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        {baksosContent?.pillars?.map((pil, i) => (
          <div key={pil.id || i} className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-1">
            <span className="font-bold text-red-600 uppercase text-[10px]">Pilar {i + 1}</span>
            <h4 className="font-bold text-gray-900">{pil.title}</h4>
            <p className="text-gray-500 leading-relaxed font-normal">{pil.desc}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <span className="font-bold text-gray-900 text-xs uppercase tracking-wider block">
          Daftar Rekam Jejak Misi Kemanusiaan ({baksosContent?.activities?.length || 0})
        </span>
        <div className="space-y-2">
          {baksosContent?.activities?.map((act, i) => (
            <div key={act.id || i} className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-bold text-red-600 text-[10px]">{act.badge}</span>
                <h5 className="font-bold text-gray-900 mt-0.5">{act.title}</h5>
                <p className="text-gray-500 mt-0.5 line-clamp-1">{act.desc}</p>
              </div>
              <button
                onClick={() => {
                  if (confirm(`Hapus misi "${act.title}"?`)) {
                    deleteBaksosActivity(act.id);
                    showToast('Misi berhasil dihapus.');
                  }
                }}
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {baksosContent?.donation && (
        <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200 text-xs flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-amber-800 uppercase text-[10px]">Partisipasi & Nomor Rekening</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                baksosContent.donation.enabled !== false
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-gray-200 text-gray-700 border border-gray-300'
              }`}>
                {baksosContent.donation.enabled !== false ? 'Aktif (ON)' : 'Nonaktif (OFF)'}
              </span>
            </div>
            <p className="font-bold text-gray-900 mt-1">
              {baksosContent.donation.bankName} - {baksosContent.donation.accountNo} ({baksosContent.donation.accountName})
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsBaksosModalOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-50 transition cursor-pointer shrink-0"
          >
            Ubah Status
          </button>
        </div>
      )}
    </div>
  );
}
