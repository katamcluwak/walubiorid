import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  HeartHandshake,
  Stethoscope,
  Activity,
  Users,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles,
  CreditCard,
  Calendar,
  Edit2,
  RotateCcw,
  AlertCircle,
  Eye,
  EyeOff,
  ToggleLeft,
  ToggleRight,
  Search
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { BAKSOS_YEARLY_DATA } from '../../data/baksosData';
import CaptchaBox from '../common/CaptchaBox';

const ID_NUMBER_FORMATTER = new Intl.NumberFormat('id-ID');

export default function BaksosEditorModal({
  isOpen,
  onClose,
  initialData = null,
  onSuccess
}) {
  const {
    baksosContent,
    updateBaksosContent,
    addBaksosActivity,
    updateBaksosActivity,
    deleteBaksosActivity,
    resetBaksosContent,
    addBaksosYearlyRecord,
    updateBaksosYearlyRecord,
    deleteBaksosYearlyRecord,
    resetBaksosYearlyData
  } = useAdmin();

  const [activeTab, setActiveTab] = useState('activities'); // 'activities' | 'pillars' | 'donation' | 'history'

  // Header & General
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');

  // Activities list
  const [activities, setActivities] = useState([]);

  // Pillars list
  const [pillars, setPillars] = useState([]);

  // Donation info & Toggle ON/OFF
  const [donationEnabled, setDonationEnabled] = useState(true);
  const [bankName, setBankName] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [accountName, setAccountName] = useState('');
  const [donationNote, setDonationNote] = useState('');

  // History Baksos yearly inputs
  const [historyYear, setHistoryYear] = useState('');
  const [historyPatients, setHistoryPatients] = useState('');
  const [historyEvents, setHistoryEvents] = useState('1');
  const [historyHighlight, setHistoryHighlight] = useState('');
  const [editingYear, setEditingYear] = useState(null);
  const [historySearch, setHistorySearch] = useState('');
  const [historyMessage, setHistoryMessage] = useState('');

  // Captcha validation (default true for authenticated admin)
  const [isCaptchaValid, setIsCaptchaValid] = useState(true);
  const [captchaError, setCaptchaError] = useState('');

  useEffect(() => {
    if (baksosContent) {
      setTitle(baksosContent.title || 'Bakti Sosial Kemanusiaan WALUBI');
      setSubtitle(baksosContent.subtitle || '');
      setActivities(Array.isArray(baksosContent.activities) ? [...baksosContent.activities] : []);
      setPillars(Array.isArray(baksosContent.pillars) ? [...baksosContent.pillars] : []);
      setDonationEnabled(baksosContent.donation?.enabled !== false);
      setBankName(baksosContent.donation?.bankName || 'BCA (Bank Central Asia)');
      setAccountNo(baksosContent.donation?.accountNo || '001-388-9999');
      setAccountName(baksosContent.donation?.accountName || 'WALUBI Peduli Kemanusiaan');
      setDonationNote(baksosContent.donation?.note || '');
    }
  }, [baksosContent, isOpen]);

  // Current yearly data list
  const currentYearlyData = useMemo(() => {
    if (Array.isArray(baksosContent?.yearlyData) && baksosContent.yearlyData.length > 0) {
      return baksosContent.yearlyData;
    }
    return BAKSOS_YEARLY_DATA;
  }, [baksosContent?.yearlyData]);

  // Filtered list for search in history tab
  const filteredHistory = useMemo(() => {
    if (!historySearch.trim()) return currentYearlyData;
    const q = historySearch.toLowerCase();
    return currentYearlyData.filter(item =>
      item.year.toString().includes(q) ||
      (item.highlight && item.highlight.toLowerCase().includes(q)) ||
      item.patients.toString().includes(q)
    );
  }, [currentYearlyData, historySearch]);

  const handleEditYearlyItem = (item) => {
    setEditingYear(item.year);
    setHistoryYear(item.year.toString());
    setHistoryPatients(item.patients.toString());
    setHistoryEvents((item.events || 1).toString());
    setHistoryHighlight(item.highlight || '');
    setHistoryMessage(`Sedang mengedit data tahun ${item.year}`);
  };

  const handleCancelYearlyEdit = () => {
    setEditingYear(null);
    setHistoryYear('');
    setHistoryPatients('');
    setHistoryEvents('1');
    setHistoryHighlight('');
    setHistoryMessage('');
  };

  const handleSaveYearlyRecord = (e) => {
    e.preventDefault();
    const yNum = parseInt(historyYear, 10);
    const pNum = parseInt(historyPatients, 10);
    const eNum = parseInt(historyEvents, 10) || 1;

    if (!yNum || isNaN(yNum) || yNum < 1950 || yNum > 2100) {
      alert('Tahun tidak valid. Masukkan angka tahun antara 1950 - 2100.');
      return;
    }
    if (isNaN(pNum) || pNum < 0) {
      alert('Jumlah pasien harus berupa angka positif.');
      return;
    }

    const record = {
      year: yNum,
      patients: pNum,
      events: eNum,
      highlight: historyHighlight.trim() || `Baksos Kemanusiaan WALUBI Tahun ${yNum}`
    };

    if (editingYear) {
      updateBaksosYearlyRecord(editingYear, record);
      setHistoryMessage(`Data baksos tahun ${yNum} berhasil diperbarui.`);
    } else {
      addBaksosYearlyRecord(record);
      setHistoryMessage(`Data baksos tahun ${yNum} berhasil ditambahkan dan otomatis terintegrasi ke grafik.`);
    }

    handleCancelYearlyEdit();
    setTimeout(() => setHistoryMessage(''), 3500);
  };

  const handleDeleteYearlyRecord = (year) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data baksos tahun ${year}?`)) {
      deleteBaksosYearlyRecord(year);
      setHistoryMessage(`Data baksos tahun ${year} telah dihapus.`);
      setTimeout(() => setHistoryMessage(''), 3000);
    }
  };

  const handleResetYearlyData = () => {
    if (confirm('Kembalikan seluruh data historis baksos ke arsip standar dokumen XLSX resmi WALUBI (1999 - 2026)?')) {
      resetBaksosYearlyData();
      setHistoryMessage('Data baksos berhasil direset ke standar XLSX.');
      setTimeout(() => setHistoryMessage(''), 3000);
    }
  };

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();

    if (!isCaptchaValid) {
      setCaptchaError('Mohon selesaikan verifikasi captcha keamanan sebelum menyimpan.');
      return;
    }

    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim(),
      pillars,
      activities,
      donation: {
        enabled: donationEnabled,
        bankName: bankName.trim(),
        accountNo: accountNo.trim(),
        accountName: accountName.trim(),
        note: donationNote.trim()
      }
    };

    updateBaksosContent(payload);
    if (onSuccess) onSuccess('Konten dan pengaturan Bakti Sosial WALUBI berhasil disimpan!');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-zinc-900 to-zinc-800 text-white sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <HeartHandshake className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight">
                Pengaturan Materi & Data Bakti Sosial WALUBI
              </h3>
              <p className="text-[11px] text-zinc-300">
                Kelola rekam jejak misi kemanusiaan, 3 pilar layanan, data tahunan grafik, dan nomor rekening donasi
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-300 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Tabs inside modal */}
        <div className="bg-gray-100 p-2 border-b border-gray-200 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {[
            { id: 'activities', label: 'Rekam Jejak Misi' },
            { id: 'pillars', label: '3 Pilar Layanan' },
            { id: 'history', label: 'History Baksos per Tahun' },
            { id: 'donation', label: 'Partisipasi & Nomor Rekening' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              type="button"
              className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-5 text-xs text-gray-700">
          
          {/* TAB 1: ACTIVITIES */}
          {activeTab === 'activities' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                    Judul Halaman Baksos
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                    Uraian Semangat Kemanusiaan
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                  Daftar Kegiatan & Misi Kemanusiaan ({activities.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const newAct = {
                      id: `act-${Date.now()}`,
                      badge: 'Kota / Provinsi · Bulan 2026',
                      badgeColor: 'red',
                      title: 'Nama Kegiatan Bakti Sosial',
                      desc: 'Uraian pelaksanaan bantuan, jumlah penerima manfaat, dan dokter/relawan yang bertugas...'
                    };
                    setActivities([newAct, ...activities]);
                  }}
                  className="px-3 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Tambah Kegiatan Misi</span>
                </button>
              </div>

              <div className="space-y-3">
                {activities.map((act, idx) => (
                  <div key={act.id || idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={act.badge}
                        onChange={(e) => {
                          const copy = [...activities];
                          copy[idx].badge = e.target.value;
                          setActivities(copy);
                        }}
                        placeholder="Lokasi · Waktu"
                        className="font-bold text-red-600 bg-white px-2.5 py-1 rounded-lg border border-gray-200 text-xs flex-1"
                      />
                      <select
                        value={act.badgeColor || 'red'}
                        onChange={(e) => {
                          const copy = [...activities];
                          copy[idx].badgeColor = e.target.value;
                          setActivities(copy);
                        }}
                        className="bg-white px-2 py-1 rounded-lg border border-gray-200 text-xs font-semibold"
                      >
                        <option value="red">Merah</option>
                        <option value="blue">Biru</option>
                        <option value="emerald">Hijau</option>
                        <option value="amber">Kuning</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const copy = activities.filter((_, i) => i !== idx);
                          setActivities(copy);
                        }}
                        className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={act.title}
                      onChange={(e) => {
                        const copy = [...activities];
                        copy[idx].title = e.target.value;
                        setActivities(copy);
                      }}
                      placeholder="Judul kegiatan bakti sosial"
                      className="w-full bg-white px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-900"
                    />

                    <textarea
                      rows="2"
                      value={act.desc}
                      onChange={(e) => {
                        const copy = [...activities];
                        copy[idx].desc = e.target.value;
                        setActivities(copy);
                      }}
                      placeholder="Deskripsi kegiatan..."
                      className="w-full bg-white p-2 rounded-lg border border-gray-200 text-xs leading-relaxed"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: PILLARS */}
          {activeTab === 'pillars' && (
            <div className="space-y-4">
              <span className="font-bold text-gray-900 text-xs uppercase tracking-wider block">
                3 Pilar Utama Gerakan Sosial WALUBI
              </span>

              <div className="space-y-3">
                {pillars.map((pil, idx) => (
                  <div key={pil.id || idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-red-600 text-xs">Pilar {idx + 1}:</span>
                      <input
                        type="text"
                        value={pil.title}
                        onChange={(e) => {
                          const copy = [...pillars];
                          copy[idx].title = e.target.value;
                          setPillars(copy);
                        }}
                        className="flex-1 bg-white px-2.5 py-1 rounded-lg border border-gray-200 font-bold text-xs"
                      />
                    </div>
                    <textarea
                      rows="2"
                      value={pil.desc}
                      onChange={(e) => {
                        const copy = [...pillars];
                        copy[idx].desc = e.target.value;
                        setPillars(copy);
                      }}
                      className="w-full bg-white p-2 rounded-lg border border-gray-200 text-xs leading-relaxed"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: HISTORY BAKSOS PER TAHUN */}
          {activeTab === 'history' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200">
                <div>
                  <h4 className="font-black text-gray-900 text-sm sm:text-base flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-red-600" />
                    <span>Kelola History Baksos Tahunan (Terintegrasi ke Grafik)</span>
                  </h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Data baru yang ditambahkan di sini otomatis terhitung ke dalam akumulasi kumulatif dan ditampilkan ke 5 model grafik visualisasi.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleResetYearlyData}
                  className="px-3 py-1.5 rounded-xl border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                  title="Kembalikan ke data standar XLSX WALUBI"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
                  <span>Reset ke Standar XLSX</span>
                </button>
              </div>

              {/* Status Message */}
              {historyMessage && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{historyMessage}</span>
                </div>
              )}

              {/* Form Input Tambah / Edit Tahun */}
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                    {editingYear ? `✏️ Edit Data Baksos Tahun ${editingYear}` : '➕ Tambah Data Kegiatan Baksos Baru'}
                  </span>
                  {editingYear && (
                    <button
                      type="button"
                      onClick={handleCancelYearlyEdit}
                      className="text-xs text-red-600 hover:underline font-bold"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                      Tahun Kegiatan
                    </label>
                    <input
                      type="number"
                      placeholder="Contoh: 2027"
                      value={historyYear}
                      disabled={Boolean(editingYear)}
                      onChange={(e) => setHistoryYear(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-mono font-bold ${
                        editingYear ? 'bg-gray-200 text-gray-500 cursor-not-allowed border-gray-300' : 'bg-white border-gray-200'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                      Jumlah Pasien Terlayani
                    </label>
                    <input
                      type="number"
                      placeholder="Contoh: 15400"
                      value={historyPatients}
                      onChange={(e) => setHistoryPatients(e.target.value)}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-gray-200 text-xs font-mono font-bold text-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                      Jumlah Titik Aksi / Lokasi
                    </label>
                    <input
                      type="number"
                      min="1"
                      placeholder="Contoh: 3"
                      value={historyEvents}
                      onChange={(e) => setHistoryEvents(e.target.value)}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-gray-200 text-xs font-mono font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    Momen & Lokasi Aksi Baksos (Uraian Kegiatan)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Waisak 2571 Candi Borobudur (Katarak, Gigi Massal), RS SuciParamita, Jelajah Baksos NTT"
                    value={historyHighlight}
                    onChange={(e) => setHistoryHighlight(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-gray-200 text-xs"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleSaveYearlyRecord}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{editingYear ? 'Perbarui Data Tahun' : 'Simpan Data Baksos Baru'}</span>
                  </button>
                </div>
              </div>

              {/* Table of Records */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                    Daftar Riwayat Tahunan ({currentYearlyData.length} Tahun)
                  </span>

                  <div className="relative w-48 sm:w-64">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Filter tahun / lokasi..."
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1 text-xs rounded-lg border border-gray-200 bg-white"
                    />
                  </div>
                </div>

                <div className="border border-gray-200 rounded-2xl overflow-hidden max-h-64 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-100 text-gray-700 font-bold uppercase text-[10px] sticky top-0">
                      <tr>
                        <th className="px-3 py-2">Tahun</th>
                        <th className="px-3 py-2 text-right">Pasien</th>
                        <th className="px-3 py-2 text-right">Kumulatif</th>
                        <th className="px-3 py-2 text-center">Aksi</th>
                        <th className="px-3 py-2">Momen & Lokasi</th>
                        <th className="px-3 py-2 text-center">Kelola</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {filteredHistory.map((row) => (
                        <tr key={row.year} className="hover:bg-gray-50">
                          <td className="px-3 py-2 font-mono font-bold text-gray-900">{row.year}</td>
                          <td className="px-3 py-2 font-mono font-bold text-red-600 text-right">
                            {ID_NUMBER_FORMATTER.format(row.patients)}
                          </td>
                          <td className="px-3 py-2 font-mono text-gray-600 text-right">
                            {ID_NUMBER_FORMATTER.format(row.cumulative)}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[10px] font-bold">
                              {row.events}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-gray-600 max-w-xs truncate" title={row.highlight}>
                            {row.highlight}
                          </td>
                          <td className="px-3 py-2 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleEditYearlyItem(row)}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded-md cursor-pointer"
                                title="Edit data"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteYearlyRecord(row.year)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                                title="Hapus catatan tahun ini"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DONATION WITH ON/OFF SWITCH */}
          {activeTab === 'donation' && (
            <div className="space-y-5">
              
              {/* ON / OFF Switch Card */}
              <div className="p-4 sm:p-5 rounded-2xl border transition-all bg-gradient-to-r from-amber-50/70 via-orange-50/50 to-amber-50/70 border-amber-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-amber-600" />
                      <span className="font-extrabold text-gray-900 text-xs sm:text-sm">
                        Pengaturan Tampilan Rekening Partisipasi & Gotong Royong
                      </span>
                    </div>
                    <p className="text-gray-600 text-[11px] leading-relaxed">
                      Atur visibilitas seksi nomor rekening bank donasi kemanusiaan di halaman Bakti Sosial.
                    </p>
                  </div>

                  {/* Toggle Button */}
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${
                      donationEnabled
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-gray-200 text-gray-600 border border-gray-300'
                    }`}>
                      {donationEnabled ? 'Aktif (ON)' : 'Nonaktif (OFF)'}
                    </span>

                    <button
                      type="button"
                      onClick={() => setDonationEnabled(!donationEnabled)}
                      className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 ${
                        donationEnabled ? 'bg-emerald-600' : 'bg-gray-300'
                      }`}
                      role="switch"
                      aria-checked={donationEnabled}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                          donationEnabled ? 'translate-x-7' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {!donationEnabled && (
                  <div className="p-3 bg-white/80 rounded-xl border border-amber-300 text-[11px] text-amber-900 flex items-center gap-2">
                    <EyeOff className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>
                      Seksi rekening donasi saat ini berstatus <strong>NONAKTIF (OFF)</strong>. Kartu rekening donasi dan tombol WhatsApp akan disembunyikan sepenuhnya dari pengunjung publik.
                    </span>
                  </div>
                )}
                {donationEnabled && (
                  <div className="p-3 bg-white/80 rounded-xl border border-emerald-300 text-[11px] text-emerald-900 flex items-center gap-2">
                    <Eye className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      Seksi rekening donasi berstatus <strong>AKTIF (ON)</strong> dan ditampilkan kepada semua pengunjung website.
                    </span>
                  </div>
                )}
              </div>

              {/* Rincian Rekening Form */}
              <div className={`space-y-4 transition-opacity duration-200 ${donationEnabled ? 'opacity-100' : 'opacity-70'}`}>
                <span className="font-bold text-gray-900 text-xs uppercase tracking-wider block">
                  Informasi Rekening Resmi Donasi Kemanusiaan
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block font-bold text-gray-700 uppercase tracking-wider text-[11px]">
                      Nama Bank
                    </label>
                    <input
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="Contoh: BCA (Bank Central Asia)"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-gray-700 uppercase tracking-wider text-[11px]">
                      Nomor Rekening
                    </label>
                    <input
                      type="text"
                      value={accountNo}
                      onChange={(e) => setAccountNo(e.target.value)}
                      placeholder="Contoh: 001-388-9999"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-gray-700 uppercase tracking-wider text-[11px]">
                      Atas Nama Rekening
                    </label>
                    <input
                      type="text"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder="Contoh: WALUBI Peduli Kemanusiaan"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-gray-700 uppercase tracking-wider text-[11px]">
                      Kontak Konfirmasi Transfer
                    </label>
                    <input
                      type="text"
                      value={donationNote}
                      onChange={(e) => setDonationNote(e.target.value)}
                      placeholder="Contoh: WhatsApp Sekretariat: 0812-9988-7766"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Keamanan Captcha */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-slate-800 font-bold">
              <Sparkles className="w-4 h-4 text-red-600" />
              <span>Verifikasi Keamanan Administrator</span>
            </div>
            <CaptchaBox
              onVerify={(status) => {
                setIsCaptchaValid(status);
                if (status) setCaptchaError('');
              }}
              inputClassName="py-2 text-xs"
            />
            {captchaError && (
              <p className="text-[11px] text-red-600 font-bold">
                {captchaError}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-gray-200 flex items-center justify-end gap-3 sticky bottom-0 bg-white py-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!isCaptchaValid}
              className={`px-5 py-2.5 rounded-xl font-black text-xs text-white shadow-md transition-all flex items-center gap-2 ${
                isCaptchaValid
                  ? 'bg-red-600 hover:bg-red-700 cursor-pointer'
                  : 'bg-gray-400 cursor-not-allowed opacity-60'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan Perubahan Materi Baksos</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
