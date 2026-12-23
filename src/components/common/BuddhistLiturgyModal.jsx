import React, { useState, useMemo } from 'react';
import {
  Calendar,
  X,
  Sparkles,
  Download,
  Share2,
  ExternalLink,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Moon,
  Sun,
  Plus,
  Edit2,
  Trash2,
  Settings,
  RotateCcw,
  Save,
  AlertCircle
} from 'lucide-react';
import {
  generateGoogleCalendarUrl,
  downloadIcsFile
} from '../../data/buddhistLiturgyData';
import { useAdmin } from '../../context/AdminContext';

export default function BuddhistLiturgyModal({ isOpen, onClose }) {
  const {
    isAuthenticated,
    currentUser,
    buddhistEvents = [],
    addBuddhistEvent,
    updateBuddhistEvent,
    deleteBuddhistEvent,
    resetBuddhistEvents
  } = useAdmin();

  const isAdmin = Boolean(
    isAuthenticated &&
      (currentUser?.role === 'Administrator' ||
        currentUser?.role === 'Super Administrator' ||
        currentUser?.role?.includes('Admin'))
  );

  const [activeCategory, setActiveCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadSuccess, setDownloadSuccess] = useState('');

  // Admin Editor States
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [adminActionMsg, setAdminActionMsg] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    category: 'Hari Raya Besar',
    beYear: '2570 BE',
    date: '',
    displayDate: '',
    time: '',
    location: '',
    significance: '',
    theme: '',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    isMajor: false
  });

  const categories = ['Semua', 'Hari Raya Besar', 'Uposatha (Purnama)', 'Uposatha (Bulan Baru)', 'Peringatan Khusus'];

  const filteredEvents = useMemo(() => {
    const list = Array.isArray(buddhistEvents) ? buddhistEvents : [];
    return list.filter((item) => {
      const matchCat =
        activeCategory === 'Semua' ||
        (activeCategory === 'Hari Raya Besar' && item.isMajor) ||
        (item.category && item.category.includes(activeCategory));

      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        (item.title && item.title.toLowerCase().includes(q)) ||
        (item.significance && item.significance.toLowerCase().includes(q)) ||
        (item.displayDate && item.displayDate.toLowerCase().includes(q)) ||
        (item.location && item.location.toLowerCase().includes(q));

      return matchCat && matchQuery;
    });
  }, [buddhistEvents, activeCategory, searchQuery]);

  const handleDownloadSingle = (event) => {
    downloadIcsFile(event, buddhistEvents);
    setDownloadSuccess(`Berkas kalender "${event.title}" berhasil diunduh!`);
    setTimeout(() => setDownloadSuccess(''), 4000);
  };

  const handleDownloadAll = () => {
    downloadIcsFile(null, buddhistEvents);
    setDownloadSuccess('Seluruh Kalender Liturgis Resmi WALUBI (.ics) berhasil diunduh!');
    setTimeout(() => setDownloadSuccess(''), 4500);
  };

  const openAddForm = () => {
    setEditingEventId(null);
    setFormData({
      title: '',
      category: 'Hari Raya Besar',
      beYear: '2570 BE',
      date: new Date().toISOString().split('T')[0],
      displayDate: '',
      time: '09:00 WIB',
      location: 'Seluruh Vihara & Cetiya Anggota WALUBI',
      significance: '',
      theme: '',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      isMajor: false
    });
    setIsEditorOpen(true);
  };

  const openEditForm = (event) => {
    setEditingEventId(event.id);
    setFormData({
      title: event.title || '',
      category: event.category || 'Hari Raya Besar',
      beYear: event.beYear || '2570 BE',
      date: event.date || '',
      displayDate: event.displayDate || '',
      time: event.time || '',
      location: event.location || '',
      significance: event.significance || '',
      theme: event.theme || '',
      badgeColor: event.badgeColor || 'bg-amber-100 text-amber-900 border-amber-300',
      isMajor: Boolean(event.isMajor)
    });
    setIsEditorOpen(true);
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.date) {
      alert('Mohon isi Judul Hari Raya dan Tanggal pelaksanaan.');
      return;
    }

    // Auto-generate displayDate if empty
    let dispDate = formData.displayDate;
    if (!dispDate && formData.date) {
      try {
        const d = new Date(formData.date);
        dispDate = d.toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });
      } catch (err) {
        dispDate = formData.date;
      }
    }

    const payload = {
      ...formData,
      displayDate: dispDate
    };

    if (editingEventId) {
      updateBuddhistEvent(editingEventId, payload);
      setAdminActionMsg('Jadwal hari raya berhasil diperbarui.');
    } else {
      addBuddhistEvent(payload);
      setAdminActionMsg('Jadwal hari raya baru berhasil ditambahkan.');
    }

    setIsEditorOpen(false);
    setEditingEventId(null);
    setTimeout(() => setAdminActionMsg(''), 4000);
  };

  const handleDelete = (id, title) => {
    if (window.confirm(`Yakin ingin menghapus jadwal "${title}" dari Kalender Liturgis?`)) {
      deleteBuddhistEvent(id);
      setAdminActionMsg(`Jadwal "${title}" telah dihapus.`);
      setTimeout(() => setAdminActionMsg(''), 4000);
    }
  };

  const handleReset = () => {
    if (window.confirm('Kembalikan seluruh Kalender Liturgis ke data jadwal resmi standar DPP WALUBI 2570 BE?')) {
      resetBuddhistEvents();
      setAdminActionMsg('Kalender Liturgis berhasil direset ke standar resmi.');
      setTimeout(() => setAdminActionMsg(''), 4000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-amber-200/60 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-amber-600 via-red-600 to-amber-700 text-white flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner">
              <Calendar className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-amber-950">
                  Resmi DPP WALUBI
                </span>
                <span className="text-amber-200 text-xs font-semibold">Tahun 2570 BE / 2026</span>
                {isAdmin && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white">
                    Mode Administrator
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight leading-snug">
                Kalender Liturgis & Hari Raya Buddhis
              </h2>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                onClick={openAddForm}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-extrabold text-xs transition-all shadow-sm active:scale-95 cursor-pointer"
                title="Tambah Hari Raya atau Perayaan Baru ke Kalender"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Hari Raya</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white cursor-pointer"
              title="Tutup Kalender"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Action Bar & Quick Sync */}
        <div className="px-6 py-3.5 bg-amber-50/80 border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-xs text-amber-950 font-medium">
              Sinkronkan jadwal hari suci ke ponsel Anda untuk pengingat ibadah otomatis (.ics & Google Calendar).
            </p>
            {downloadSuccess && (
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mt-1 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{downloadSuccess}</span>
              </div>
            )}
            {adminActionMsg && (
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700 mt-1 animate-in fade-in">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>{adminActionMsg}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {isAdmin && (
              <>
                <button
                  onClick={openAddForm}
                  className="sm:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-600 text-white font-bold text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah</span>
                </button>
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-xs transition-colors cursor-pointer"
                  title="Kembalikan ke Kalender Standar Resmi"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Reset Standar</span>
                </button>
              </>
            )}
            <button
              onClick={handleDownloadAll}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md shadow-amber-600/20 transition-all active:scale-95 shrink-0 cursor-pointer"
              title="Unduh seluruh kalender sekaligus dalam format .ics untuk Apple Calendar, Google Calendar, & Outlook"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Seluruh Kalender (.ics)</span>
            </button>
          </div>
        </div>

        {/* Admin Form Modal Drawer if open */}
        {isEditorOpen && (
          <div className="bg-amber-50/95 border-b border-amber-200 p-5 shrink-0 max-h-[50vh] overflow-y-auto animate-in slide-in-from-top-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black text-amber-950 flex items-center gap-2">
                <Settings className="w-4 h-4 text-amber-600" />
                <span>{editingEventId ? 'Edit Jadwal Hari Raya / Liturgis' : 'Tambah Jadwal Hari Raya / Liturgis Baru'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="text-gray-500 hover:text-gray-800 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="md:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Judul Hari Raya / Peringatan *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Contoh: Hari Raya Trisuci Waisak 2570 BE / 2026"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Kategori Perayaan</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                >
                  <option value="Hari Raya Besar">Hari Raya Besar</option>
                  <option value="Uposatha (Purnama)">Uposatha (Purnama / Cap Go)</option>
                  <option value="Uposatha (Bulan Baru)">Uposatha (Bulan Baru / Ce It)</option>
                  <option value="Peringatan Khusus">Peringatan Khusus Buddhis</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Tahun Buddhis (BE)</label>
                <input
                  type="text"
                  value={formData.beYear}
                  onChange={(e) => setFormData({ ...formData, beYear: e.target.value })}
                  placeholder="2570 BE"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Tanggal Masehi (YYYY-MM-DD) *</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Label Tanggal Tampilan</label>
                <input
                  type="text"
                  value={formData.displayDate}
                  onChange={(e) => setFormData({ ...formData, displayDate: e.target.value })}
                  placeholder="Otomatis jika kosong (cth: Minggu, 31 Mei 2026)"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Waktu / Puncak Jam</label>
                <input
                  type="text"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  placeholder="Contoh: 08:45 WIB atau 19:00 WIB"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Lokasi Perayaan</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Candi Agung Borobudur / Vihara se-Indonesia"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Makna Spiritual / Keterangan</label>
                <textarea
                  rows={2}
                  value={formData.significance}
                  onChange={(e) => setFormData({ ...formData, significance: e.target.value })}
                  placeholder="Tuliskan makna perayaan, paritta yang dibacakan, atau panduan upacara..."
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="md:col-span-2 flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isMajor}
                    onChange={(e) => setFormData({ ...formData, isMajor: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span className="font-bold text-gray-800">Tandai sebagai Hari Raya Besar Utama (Sorotan Khusus)</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditorOpen(false)}
                    className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-md transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingEventId ? 'Simpan Perubahan' : 'Tambahkan ke Kalender'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Filter & Search Toolbar */}
        <div className="px-6 py-3.5 bg-gray-50/80 border-b border-gray-200 flex flex-col md:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari hari raya atau tanggal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Scrollable Events List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5">
          {filteredEvents.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-sm font-bold">Tidak ada jadwal hari raya yang sesuai dengan pencarian Anda.</p>
              {isAdmin && (
                <button
                  onClick={openAddForm}
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Jadwal Baru</span>
                </button>
              )}
            </div>
          ) : (
            filteredEvents.map((event) => {
              const gcalUrl = generateGoogleCalendarUrl(event);

              return (
                <div
                  key={event.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all hover:shadow-md bg-white ${
                    event.isMajor
                      ? 'border-amber-300 ring-1 ring-amber-200/60 shadow-xs'
                      : 'border-gray-200/90'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border shadow-2xs ${event.badgeColor || 'bg-amber-100 text-amber-900 border-amber-300'}`}>
                          {event.category}
                        </span>
                        {event.beYear && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 border border-gray-200">
                            {event.beYear}
                          </span>
                        )}
                        {event.isMajor && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-red-100 text-red-700 border border-red-200">
                            Hari Raya Utama
                          </span>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight leading-snug">
                        {event.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600 font-medium pt-0.5">
                        <span className="inline-flex items-center gap-1.5 text-amber-800 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
                          <Calendar className="w-3.5 h-3.5 text-amber-600" />
                          {event.displayDate || event.date}
                        </span>
                        {event.time && (
                          <span className="inline-flex items-center gap-1 text-gray-500">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            {event.time}
                          </span>
                        )}
                        {event.location && (
                          <span className="inline-flex items-center gap-1 text-gray-500 truncate max-w-xs">
                            <MapPin className="w-3.5 h-3.5 text-gray-400" />
                            {event.location}
                          </span>
                        )}
                      </div>

                      {event.significance && (
                        <p className="text-xs text-gray-600 leading-relaxed pt-1 font-normal">
                          {event.significance}
                        </p>
                      )}

                      {event.theme && (
                        <p className="text-[11px] text-amber-800 font-semibold italic pt-0.5">
                          Tema: "{event.theme}"
                        </p>
                      )}
                    </div>

                    {/* Quick Sync & Admin Action Buttons */}
                    <div className="flex items-center sm:flex-col gap-2 shrink-0 pt-2 sm:pt-0">
                      <a
                        href={gcalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 transition-colors shadow-2xs"
                        title="Buka dan simpan ke Google Calendar Anda"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                        <span>Google Cal</span>
                      </a>

                      <button
                        onClick={() => handleDownloadSingle(event)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold border border-gray-200 transition-colors shadow-2xs cursor-pointer"
                        title="Unduh berkas .ics untuk Apple Calendar, Outlook, atau Android"
                      >
                        <Download className="w-3.5 h-3.5 text-gray-600" />
                        <span>Simpan .ics</span>
                      </button>

                      {isAdmin && (
                        <div className="flex items-center gap-1 pt-1 border-t border-gray-100 w-full justify-end sm:justify-center">
                          <button
                            onClick={() => openEditForm(event)}
                            className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 transition-colors cursor-pointer"
                            title="Edit Jadwal Ini"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(event.id, event.title)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                            title="Hapus Jadwal Ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Note */}
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-center text-[11px] text-gray-500 font-medium shrink-0">
          Penetapan Hari Raya didasarkan pada Kalender Chandra (Lunar) Buddhis resmi DPP WALUBI • Format .ics kompatibel dengan Apple iOS, Android, Google Calendar, dan Microsoft Outlook.
        </div>
      </div>
    </div>
  );
}
