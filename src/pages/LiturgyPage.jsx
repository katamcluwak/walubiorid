import React, { useState, useMemo, useEffect } from 'react';
import {
  Calendar,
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
  AlertCircle,
  Home,
  ChevronRight,
  Filter,
  Check,
  X
} from 'lucide-react';
import {
  generateGoogleCalendarUrl,
  downloadIcsFile
} from '../data/buddhistLiturgyData';
import { useAdmin } from '../context/AdminContext';
import ScrollReveal from '../components/common/ScrollReveal';

export default function LiturgyPage({ onNavigate }) {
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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.title = 'Kalender Liturgis & Hari Raya Buddhis 2570 BE | DPP WALUBI';
  }, []);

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

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      {/* 1. Breadcrumb Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center gap-2 text-xs text-gray-500 font-medium">
          <button
            onClick={() => onNavigate && onNavigate('home')}
            className="hover:text-red-600 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </button>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <span className="text-gray-900 font-bold">Kalender Liturgis & Hari Raya Buddhis</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6 sm:space-y-8">
        
        {/* 2. Hero Header Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-700 via-amber-600 to-red-700 text-white p-6 sm:p-10 shadow-xl border border-amber-600/40">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-red-900/30 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-400 text-amber-950 shadow-xs">
                  Resmi DPP WALUBI
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20 text-white backdrop-blur-xs">
                  Tahun 2570 BE / 2026
                </span>
                {isAdmin && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/80 text-white backdrop-blur-xs">
                    Mode Pengaturan Admin
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                Kalender Liturgis & Hari Raya Buddhis
              </h1>
              <p className="text-sm sm:text-base text-amber-100/95 leading-relaxed">
                Sinkronkan jadwal hari suci ke ponsel Anda untuk pengingat ibadah otomatis (.ics & Google Calendar).
              </p>

              {(downloadSuccess || adminActionMsg) && (
                <div className="pt-2 flex flex-wrap gap-2">
                  {downloadSuccess && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-900/70 border border-emerald-400/40 text-emerald-200 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>{downloadSuccess}</span>
                    </div>
                  )}
                  {adminActionMsg && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-900/70 border border-blue-400/40 text-blue-200 text-xs font-bold">
                      <Sparkles className="w-4 h-4 text-blue-300" />
                      <span>{adminActionMsg}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleDownloadAll}
                className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-950/20 flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer"
                title="Unduh seluruh kalender dalam format .ics"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Seluruh Kalender (.ics)</span>
              </button>

              {isAdmin && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={openAddForm}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-white/20 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Jadwal</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-xs flex items-center justify-center gap-1 border border-white/20 transition-colors cursor-pointer"
                    title="Reset ke standar resmi"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. Admin Form Modal Drawer if open */}
        {isEditorOpen && (
          <div className="bg-white rounded-3xl border border-amber-300 p-6 shadow-xl animate-in slide-in-from-top-4">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
              <h3 className="text-base font-black text-gray-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-amber-600" />
                <span>{editingEventId ? 'Edit Jadwal Hari Raya / Liturgis' : 'Tambah Jadwal Hari Raya / Liturgis Baru'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="text-gray-400 hover:text-gray-700 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="md:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Judul Hari Raya / Peringatan *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Contoh: Hari Raya Trisuci Waisak 2570 BE / 2026"
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:bg-white focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Kategori Perayaan</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-medium"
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
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Tanggal Masehi (YYYY-MM-DD) *</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Label Tanggal Tampilan</label>
                <input
                  type="text"
                  value={formData.displayDate}
                  onChange={(e) => setFormData({ ...formData, displayDate: e.target.value })}
                  placeholder="Otomatis jika kosong (cth: Minggu, 31 Mei 2026)"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Waktu / Puncak Jam</label>
                <input
                  type="text"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  placeholder="Contoh: 08:45 WIB atau 19:00 WIB"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Lokasi Perayaan</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Candi Agung Borobudur / Vihara se-Indonesia"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Makna Spiritual / Keterangan</label>
                <textarea
                  rows="2"
                  value={formData.significance}
                  onChange={(e) => setFormData({ ...formData, significance: e.target.value })}
                  placeholder="Penjelasan makna upacara dan peringatan suci..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Tema Hari Raya (Opsional)</label>
                <input
                  type="text"
                  value={formData.theme}
                  onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                  placeholder="Tema keagamaan resmi..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="md:col-span-2 flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-800">
                  <input
                    type="checkbox"
                    checked={formData.isMajor}
                    onChange={(e) => setFormData({ ...formData, isMajor: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span>Tandai sebagai Hari Raya Utama (Trisuci Waisak, Asadha, Kathina, Magha Puja)</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditorOpen(false)}
                    className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center gap-1.5 shadow-md shadow-amber-600/20 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Jadwal</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* 4. Filter Tabs & Search Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[240px] sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari hari raya atau tanggal..."
              className="w-full pl-9 pr-8 py-2 bg-gray-50 hover:bg-white focus:bg-white border border-gray-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 5. Events List Grid */}
        <div className="space-y-4">
          {filteredEvents.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 shadow-xs space-y-3">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto" />
              <h3 className="text-base font-bold text-gray-800">Tidak ada jadwal hari raya ditemukan</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                Coba sesuaikan kata kunci pencarian atau pilih kategori perayaan lainnya.
              </p>
              <button
                onClick={() => {
                  setActiveCategory('Semua');
                  setSearchQuery('');
                }}
                className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs rounded-xl border border-amber-200"
              >
                Tampilkan Semua Jadwal
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {filteredEvents.map((event) => {
                const gCalUrl = generateGoogleCalendarUrl(event);
                const isUposatha = event.category?.includes('Uposatha');

                return (
                  <div
                    key={event.id}
                    className={`bg-white rounded-3xl p-5 sm:p-6 border transition-all duration-300 hover:shadow-lg relative flex flex-col justify-between group ${
                      event.isMajor
                        ? 'border-amber-300/90 shadow-xs hover:border-amber-400'
                        : 'border-gray-200 shadow-xs hover:border-gray-300'
                    }`}
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                            event.badgeColor || 'bg-amber-100 text-amber-900 border-amber-300'
                          }`}
                        >
                          {event.category || 'Hari Raya'}
                        </span>
                        {event.beYear && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                            {event.beYear}
                          </span>
                        )}
                        {event.isMajor && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                            Hari Raya Utama
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="text-base sm:text-lg font-black text-gray-900 group-hover:text-amber-800 transition-colors leading-snug">
                        {event.title}
                      </h3>

                      {/* Date & Time Badge */}
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                          <Calendar className="w-3.5 h-3.5 text-amber-600" />
                          <span>{event.displayDate}</span>
                        </div>
                        {event.time && (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-gray-100 text-gray-700 border border-gray-200">
                            <Clock className="w-3.5 h-3.5 text-gray-500" />
                            <span>{event.time}</span>
                          </div>
                        )}
                      </div>

                      {/* Location */}
                      {event.location && (
                        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="truncate">{event.location}</span>
                        </div>
                      )}

                      {/* Significance */}
                      {event.significance && (
                        <p className="mt-3 text-xs text-gray-600 leading-relaxed font-normal">
                          {event.significance}
                        </p>
                      )}

                      {/* Theme */}
                      {event.theme && (
                        <div className="mt-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs italic text-slate-700">
                          "{event.theme}"
                        </div>
                      )}
                    </div>

                    {/* Bottom Action Buttons */}
                    <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {/* Google Calendar Link */}
                        <a
                          href={gCalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs border border-blue-200 transition-colors cursor-pointer"
                          title="Tambahkan ke Google Calendar"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Google Cal</span>
                        </a>

                        {/* Download .ICS */}
                        <button
                          type="button"
                          onClick={() => handleDownloadSingle(event)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs border border-gray-200 transition-colors cursor-pointer"
                          title="Simpan file .ics ke perangkat"
                        >
                          <Download className="w-3.5 h-3.5 text-gray-600" />
                          <span>Simpan .ics</span>
                        </button>
                      </div>

                      {/* Admin Controls */}
                      {isAdmin && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditForm(event)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                            title="Edit jadwal"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(event.id, event.title)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Hapus jadwal"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 6. Information Card on Lunar Calendar */}
        <div className="rounded-2xl bg-amber-50/80 border border-amber-200/80 p-5 text-center text-xs text-amber-900 font-medium">
          <p>
            Penetapan Hari Raya didasarkan pada Kalender Chandra (Lunar) Buddhis resmi DPP WALUBI • Format .ics kompatibel dengan Apple iOS, Android, Google Calendar, dan Microsoft Outlook.
          </p>
        </div>

      </div>
    </div>
  );
}
