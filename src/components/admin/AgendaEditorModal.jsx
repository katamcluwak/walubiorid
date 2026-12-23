import React from 'react';
import { X } from 'lucide-react';

export default function AgendaEditorModal({
  isOpen,
  onClose,
  editingAgenda,
  handleAgendaSubmit
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-20">
          <h3 className="text-lg font-black text-gray-900">
            {editingAgenda?.id ? 'Edit Agenda' : 'Tambah Agenda Baru'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-900 rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleAgendaSubmit} className="overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="ag-day" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Tanggal (2 Digit)
              </label>
              <input
                id="ag-day"
                name="day"
                type="text"
                required
                maxLength={2}
                defaultValue={editingAgenda?.day || '28'}
                placeholder="Contoh: 28"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ag-month" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Bulan (3 Huruf)
              </label>
              <input
                id="ag-month"
                name="month"
                type="text"
                required
                maxLength={3}
                defaultValue={editingAgenda?.month || 'OKT'}
                placeholder="Contoh: OKT"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-bold uppercase"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ag-title" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Nama Kegiatan / Agenda
            </label>
            <input
              id="ag-title"
              name="title"
              type="text"
              required
              defaultValue={editingAgenda?.title || ''}
              placeholder="Contoh: Sarasehan Sumpah Pemuda Buddhis..."
              className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="ag-loc" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Kota / Wilayah
              </label>
              <input
                id="ag-loc"
                name="location"
                type="text"
                required
                defaultValue={editingAgenda?.location || 'Jakarta Pusat'}
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ag-venue" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Tempat / Lembaga
              </label>
              <input
                id="ag-venue"
                name="venue"
                type="text"
                required
                defaultValue={editingAgenda?.venue || 'Gedung WALUBI'}
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ag-time" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Waktu / Jam
            </label>
            <input
              id="ag-time"
              name="time"
              type="text"
              defaultValue={editingAgenda?.time || '09:00 - 15:00 WIB'}
              className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ag-desc" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Deskripsi Kegiatan
            </label>
            <textarea
              id="ag-desc"
              name="description"
              rows={3}
              defaultValue={editingAgenda?.description || ''}
              className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
            />
          </div>

          <div className="pt-3 border-t border-gray-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              {editingAgenda?.id ? 'Simpan Agenda' : 'Tambah Agenda'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
