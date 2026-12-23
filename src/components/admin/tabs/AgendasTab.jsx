import React from 'react';
import { Plus, Trash2, Edit3 } from 'lucide-react';

export default function AgendasTab({
  agendas,
  setEditingAgenda,
  setIsAgendaModalOpen,
  deleteAgenda,
  showToast
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black text-gray-900">
            Manajemen Agenda Mendatang
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola jadwal agenda yang tampil di sidebar beranda dan kalender
          </p>
        </div>

        <button
          onClick={() => {
            setEditingAgenda({});
            setIsAgendaModalOpen(true);
          }}
          className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Agenda</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 pt-2">
        {(!agendas || agendas.length === 0) ? (
          <div className="p-8 text-center text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <p className="font-bold text-sm text-gray-600">Belum ada agenda kegiatan.</p>
            <p className="text-xs text-gray-400 mt-1">Klik tombol "Tambah Agenda" untuk membuat jadwal baru.</p>
          </div>
        ) : (
          agendas.map((ag) => (
          <div
            key={`ag-item-${ag.id}`}
            className="p-4 rounded-xl border border-gray-200 hover:border-red-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-700 font-black flex flex-col items-center justify-center shrink-0 border border-red-100">
                <span className="text-lg leading-none">{ag.day}</span>
                <span className="text-[10px] uppercase">{ag.month}</span>
              </div>
              <div>
                <h4 className="font-bold text-sm text-gray-900">{ag.title}</h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  {ag.location} • {ag.venue} • {ag.time}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <button
                onClick={() => {
                  setEditingAgenda(ag);
                  setIsAgendaModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => {
                  if (confirm(`Hapus agenda "${ag.title}"?`)) {
                    deleteAgenda(ag.id);
                    showToast('Agenda berhasil dihapus!');
                  }
                }}
                className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50/50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        )))}
      </div>
    </div>
  );
}
