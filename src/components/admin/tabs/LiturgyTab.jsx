import React, { useState } from 'react';
import { Calendar, Plus, Edit2, Trash2, RotateCcw, Clock, MapPin, Sparkles, Check, AlertCircle, CalendarPlus } from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';

export default function LiturgyTab({ showToast }) {
  const {
    buddhistEvents = [],
    addBuddhistEvent,
    updateBuddhistEvent,
    deleteBuddhistEvent,
    resetBuddhistEvents
  } = useAdmin();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    category: 'Hari Raya',
    beYear: '2570 BE',
    date: '2026-05-31',
    displayDate: 'Minggu, 31 Mei 2026',
    time: '08.00 - 14.00 WIB',
    location: 'Candi Agung Borobudur, Magelang',
    significance: '',
    theme: '',
    isMajor: true
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({
      title: '',
      category: 'Hari Raya',
      beYear: '2570 BE',
      date: '2026-05-31',
      displayDate: 'Minggu, 31 Mei 2026',
      time: '08.00 - 14.00 WIB',
      location: 'Candi Agung Borobudur, Magelang',
      significance: '',
      theme: '',
      isMajor: true
    });
    setIsEditorOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      category: item.category || 'Hari Raya',
      beYear: item.beYear || '2570 BE',
      date: item.date || '',
      displayDate: item.displayDate || '',
      time: item.time || '',
      location: item.location || '',
      significance: item.significance || '',
      theme: item.theme || '',
      isMajor: Boolean(item.isMajor)
    });
    setIsEditorOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title || !form.date) {
      alert('Mohon isi Judul Hari Raya dan Tanggal.');
      return;
    }

    if (editingId) {
      updateBuddhistEvent(editingId, form);
      if (showToast) showToast('Jadwal Liturgis berhasil diperbarui!');
    } else {
      addBuddhistEvent(form);
      if (showToast) showToast('Hari Raya baru berhasil ditambahkan ke kalender liturgis!');
    }
    setIsEditorOpen(false);
    setEditingId(null);
  };

  const handleDelete = (id, title) => {
    if (window.confirm(`Yakin ingin menghapus jadwal "${title}" dari kalender liturgis?`)) {
      deleteBuddhistEvent(id);
      if (showToast) showToast('Jadwal berhasil dihapus dari kalender liturgis.');
    }
  };

  const handleReset = () => {
    if (window.confirm('Kembalikan Kalender Liturgis ke jadwal standar resmi WALUBI 2570 BE / 2026?')) {
      resetBuddhistEvents();
      if (showToast) showToast('Kalender Liturgis berhasil direset ke standar resmi WALUBI!');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-200">
              Penanggalan Buddhis 2570 BE
            </span>
            <span className="text-xs text-gray-500 font-semibold">Total {buddhistEvents.length} Jadwal Perayaan</span>
          </div>
          <h3 className="text-xl font-black text-gray-900 mt-1">
            Pengaturan Kalender Liturgis Resmi WALUBI
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola hari raya besar (Waisak, Asadha, Kathina, Magha Puja) dan hari Uposatha yang tersinkron ke Google Calendar & file .ICS umat.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={openAdd}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Hari Raya</span>
          </button>
          <button
            onClick={handleReset}
            className="px-3 py-2 rounded-xl border border-gray-300 hover:bg-gray-100 text-gray-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Reset ke Standar Liturgis Resmi WALUBI"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Standar</span>
          </button>
        </div>
      </div>

      {/* Editor Modal / Drawer */}
      {isEditorOpen && (
        <form onSubmit={handleSave} className="bg-amber-50/60 p-5 rounded-2xl border border-amber-200 space-y-4 animate-in fade-in">
          <h4 className="font-bold text-sm text-amber-950 flex items-center gap-2">
            <CalendarPlus className="w-4 h-4 text-amber-600" />
            <span>{editingId ? 'Edit Jadwal Perayaan' : 'Tambah Jadwal Hari Raya / Uposatha Baru'}</span>
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="md:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">Nama Hari Raya / Peringatan *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Contoh: Hari Raya Trisuci Waisak 2570 BE / 2026"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Kategori</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-semibold"
              >
                <option value="Hari Raya">Hari Raya Besar</option>
                <option value="Uposatha">Uposatha (Ce It / Cap Go)</option>
                <option value="Peringatan">Peringatan Bodhisattva / Suci</option>
                <option value="Kegiatan Nasional">Kegiatan Nasional</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Tahun Buddhis Era (BE)</label>
              <input
                type="text"
                value={form.beYear}
                onChange={(e) => setForm({ ...form, beYear: e.target.value })}
                placeholder="2570 BE"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Tanggal ISO (YYYY-MM-DD) *</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Teks Tampilan Tanggal</label>
              <input
                type="text"
                value={form.displayDate}
                onChange={(e) => setForm({ ...form, displayDate: e.target.value })}
                placeholder="Minggu, 31 Mei 2026"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Waktu / Jam</label>
              <input
                type="text"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                placeholder="08.00 - 14.00 WIB"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">Lokasi Pusat / Vihara Utama</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Candi Agung Borobudur / Vihara se-Indonesia"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block font-bold text-gray-700 mb-1">Makna Spiritual / Deskripsi Singkat</label>
              <textarea
                rows={2}
                value={form.significance}
                onChange={(e) => setForm({ ...form, significance: e.target.value })}
                placeholder="Memperingati Tiga Peristiwa Suci: Kelahiran, Penerangan Sempurna, dan Parinibbana Buddha..."
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="isMajorCheck"
                checked={form.isMajor}
                onChange={(e) => setForm({ ...form, isMajor: e.target.checked })}
                className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
              />
              <label htmlFor="isMajorCheck" className="text-xs font-bold text-gray-800 cursor-pointer">
                Tandai sebagai Hari Raya Utama (Diberi Badge Spesial)
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsEditorOpen(false)}
              className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold transition-colors cursor-pointer"
            >
              Simpan Jadwal
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="grid grid-cols-1 gap-3">
        {buddhistEvents.map((ev) => (
          <div
            key={ev.id}
            className="p-4 rounded-xl border border-gray-200 hover:border-amber-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-900 font-black flex flex-col items-center justify-center shrink-0 border border-amber-200 shadow-2xs">
                <span className="text-[10px] uppercase font-bold text-amber-700">
                  {ev.date ? new Date(ev.date).toLocaleString('id-ID', { month: 'short' }) : 'BLN'}
                </span>
                <span className="text-base leading-none font-black">
                  {ev.date ? new Date(ev.date).getDate() : '--'}
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                    {ev.category || 'Hari Raya'}
                  </span>
                  {ev.beYear && (
                    <span className="text-[10px] font-bold text-amber-800">
                      {ev.beYear}
                    </span>
                  )}
                  {ev.isMajor && (
                    <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-red-100 text-red-800">
                      ★ UTAMA
                    </span>
                  )}
                </div>

                <h4 className="font-bold text-sm text-gray-900 mt-1">{ev.title}</h4>
                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1">
                  <span>📅 {ev.displayDate || ev.date}</span>
                  {ev.time && <span>• ⏰ {ev.time}</span>}
                  {ev.location && <span>• 📍 {ev.location}</span>}
                </div>
                {ev.significance && (
                  <p className="text-xs text-gray-600 mt-1 line-clamp-1 italic">
                    "{ev.significance}"
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 self-end md:self-center shrink-0">
              <button
                onClick={() => openEdit(ev)}
                className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-amber-50 hover:text-amber-800 hover:border-amber-300 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => handleDelete(ev.id, ev.title)}
                className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50/50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}