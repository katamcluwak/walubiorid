import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  RotateCcw,
  Users,
  Award,
  Crown,
  Briefcase,
  Layers,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Edit3
} from 'lucide-react';
import { DEFAULT_ORGANIZATION_CONTENT } from '../../data/defaultSiteContent';

export default function BaganPersonaliaEditorModal({
  isOpen,
  onClose,
  organizationContent,
  onSave,
  initialTab = 'pimpinan'
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [toast, setToast] = useState('');

  // 1. Pimpinan Inti (Ketum, Waketum, Pelaksana Harian, Sekjen, Bendum)
  const [leaders, setLeaders] = useState([]);
  // 2. Wasekjen (14 Majelis)
  const [wasekjen, setWasekjen] = useState([]);
  // 3. Wabendum
  const [wabendum, setWabendum] = useState([]);
  // 4. Perangkat Organisasi / Dewan
  const [perangkat, setPerangkat] = useState({
    vidyakaSabha: { title: 'VIDYAKA SABHA', subtitle: 'Dewan Rohaniwan', desc: 'Unsur Pembinaan Spritual' },
    kehormatan: { title: 'DEWAN KEHORMATAN', subtitle: 'Pertimbangan Etika', desc: 'Penasihat Kebijakan' },
    pengawas: { title: 'DEWAN PENGAWAS', subtitle: 'Pemeriksaan Organisasi', desc: 'Pengawasan Kinerja' },
    penyantun: { title: 'DEWAN PENYANTUN', subtitle: 'Dukungan & Pelindung', desc: 'Dukungan Moral & Material' }
  });
  // 5. 12 Bidang Koordinator
  const [bidang, setBidang] = useState([]);

  // Inisialisasi data saat modal dibuka
  useEffect(() => {
    if (!isOpen) return;

    const s = organizationContent?.struktur || {};
    const d = organizationContent?.dewan || {};

    const defLeaders = DEFAULT_ORGANIZATION_CONTENT.struktur.leaders || [];
    const rawLeaders = Array.isArray(s.leaders) && s.leaders.length > 0 ? s.leaders : defLeaders;

    // Merge leaders dengan default jika ada yang kurang
    const mergedLeaders = defLeaders.map((dl) => {
      const match = rawLeaders.find((rl) => rl.id === dl.id || (rl.role || '').toLowerCase() === (dl.role || '').toLowerCase());
      return match ? { ...dl, ...match } : { ...dl };
    });

    setLeaders(mergedLeaders);

    // Wasekjen list (14 nama)
    const defWasekjen = DEFAULT_ORGANIZATION_CONTENT.struktur.wasekjen || [];
    const currentWasekjen = Array.isArray(s.wasekjen) && s.wasekjen.length > 0 ? s.wasekjen : defWasekjen;
    setWasekjen(structuredClone(currentWasekjen));

    // Wabendum list
    const defWabendum = [
      { id: 'wabendum-1', name: 'Basli Kho, S.E. (PALPUNG)', majelis: 'PALPUNG' },
      { id: 'wabendum-2', name: 'Mellyana Handoko (PALPUNG)', majelis: 'PALPUNG' }
    ];
    const currentWabendum = Array.isArray(s.wabendum) && s.wabendum.length > 0 ? s.wabendum : defWabendum;
    setWabendum(structuredClone(currentWabendum));

    // Perangkat / Dewan
    if (s.perangkat) {
      setPerangkat((prev) => ({ ...prev, ...s.perangkat }));
    }

    // 12 Bidang
    const defBidang = DEFAULT_ORGANIZATION_CONTENT.struktur.bidang || [];
    const currentBidang = Array.isArray(s.bidang) && s.bidang.length > 0 ? s.bidang : defBidang;
    setBidang(structuredClone(currentBidang));

    setActiveTab(initialTab || 'pimpinan');
  }, [isOpen, organizationContent, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const showToastMsg = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // Helper untuk update pimpinan spesifik berdasarkan ID
  const updateLeaderField = (id, field, value) => {
    setLeaders((prev) =>
      prev.map((l) => (l.id === id ? { ...l, [field]: value } : l))
    );
  };

  // Helper untuk Wasekjen
  const updateWasekjen = (index, field, value) => {
    setWasekjen((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleAddWasekjen = () => {
    setWasekjen((prev) => [
      ...prev,
      { no: prev.length + 1, majelis: 'Majelis Anggota', name: 'Nama Personil Baru' }
    ]);
  };

  const handleRemoveWasekjen = (index) => {
    setWasekjen((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Helper untuk Wabendum
  const updateWabendum = (index, field, value) => {
    setWabendum((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleAddWabendum = () => {
    setWabendum((prev) => [
      ...prev,
      { id: `wabendum-${Date.now()}`, name: 'Nama Wakil Bendahara', majelis: 'PALPUNG' }
    ]);
  };

  const handleRemoveWabendum = (index) => {
    setWabendum((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Helper untuk 12 Bidang
  const updateBidangTitle = (bIdx, title) => {
    setBidang((prev) => {
      const copy = [...prev];
      copy[bIdx] = { ...copy[bIdx], title };
      return copy;
    });
  };

  const updateBidangMember = (bIdx, mIdx, field, val) => {
    setBidang((prev) => {
      const copy = [...prev];
      const mCopy = [...(copy[bIdx].members || [])];
      mCopy[mIdx] = { ...mCopy[mIdx], [field]: val };
      copy[bIdx] = { ...copy[bIdx], members: mCopy };
      return copy;
    });
  };

  const handleAddBidangMember = (bIdx) => {
    setBidang((prev) => {
      const copy = [...prev];
      const mCopy = [...(copy[bIdx].members || [])];
      mCopy.push({ no: mCopy.length + 1, majelis: 'Majelis', name: 'Nama Anggota Baru' });
      copy[bIdx] = { ...copy[bIdx], members: mCopy, total: mCopy.length };
      return copy;
    });
  };

  const handleRemoveBidangMember = (bIdx, mIdx) => {
    setBidang((prev) => {
      const copy = [...prev];
      const mCopy = copy[bIdx].members.filter((_, idx) => idx !== mIdx);
      copy[bIdx] = { ...copy[bIdx], members: mCopy, total: mCopy.length };
      return copy;
    });
  };

  // Simpan Seluruh Perubahan Personalia Bagan
  const handleSave = () => {
    const updatedStruktur = {
      ...(organizationContent?.struktur || {}),
      leaders,
      wasekjen,
      wabendum,
      perangkat,
      bidang
    };

    if (typeof onSave === 'function') {
      onSave(updatedStruktur);
    }

    showToastMsg('Personalia Bagan Struktur Organisasi berhasil diperbarui!');
    setTimeout(() => {
      onClose();
    }, 400);
  };

  // Reset ke Default
  const handleResetToDefault = () => {
    if (window.confirm('Apakah Anda yakin ingin mengembalikan seluruh nama personalia bagan ke SK resmi Munas 2025-2030?')) {
      setLeaders(DEFAULT_ORGANIZATION_CONTENT.struktur.leaders);
      setWasekjen(DEFAULT_ORGANIZATION_CONTENT.struktur.wasekjen);
      setWabendum([
        { id: 'wabendum-1', name: 'Basli Kho, S.E. (PALPUNG)', majelis: 'PALPUNG' },
        { id: 'wabendum-2', name: 'Mellyana Handoko (PALPUNG)', majelis: 'PALPUNG' }
      ]);
      setBidang(DEFAULT_ORGANIZATION_CONTENT.struktur.bidang);
      showToastMsg('Data personalia dikembalikan ke susunan resmi default.');
    }
  };

  // Pimpinan resolusi helper
  const ketum = leaders.find((l) => l.id === 'ketum') || leaders[0] || {};
  const waketum = leaders.find((l) => l.id === 'waketum') || leaders[1] || {};
  const pelaksanaHarian = leaders.find((l) => l.id === 'pelaksana-harian') || leaders[2] || {};
  const wakilPelaksanaHarian = leaders.find((l) => l.id === 'wakil-pelaksana-harian') || leaders[3] || {};
  const sekjen = leaders.find((l) => l.id === 'sekjen') || leaders[4] || {};
  const bendum = leaders.find((l) => l.id === 'bendum') || leaders[5] || {};

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bagan-editor-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-red-700 via-rose-700 to-amber-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <Edit3 className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                  Editor Personalia Bagan
                </span>
                <span className="text-[11px] text-amber-200 font-medium">Masa Bakti 2025–2030</span>
              </div>
              <h2 id="bagan-editor-title" className="text-base sm:text-lg font-black text-white mt-0.5">
                Kelola Personalia Hierarki Bagan Struktur Organisasi DPP WALUBI
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            title="Tutup Editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 p-2 bg-slate-100 border-b border-slate-200 overflow-x-auto scrollbar-none shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('pimpinan')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'pimpinan'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-white hover:text-slate-900'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Pimpinan Tertinggi & Pilar</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('wasekjen')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'wasekjen'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-white hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>14 Wasekjen ({wasekjen.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('wabendum')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'wabendum'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-white hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Wakil Bendahara ({wabendum.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('perangkat')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'perangkat'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-white hover:text-slate-900'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Perangkat Organisasi (Dewan)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bidang')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'bidang'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-white hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>12 Koordinator Bidang</span>
          </button>
        </div>

        {/* Toast Notifikasi */}
        {toast && (
          <div className="mx-5 mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Modal Body (Scrollable) */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          
          {/* TAB 1: PIMPINAN UTAMA & 3 PILAR */}
          {activeTab === 'pimpinan' && (
            <div className="space-y-6">
              
              {/* Ketua Umum */}
              <div className="p-4 rounded-2xl bg-red-50/70 border border-red-200 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                  <h3 className="font-black text-sm text-red-950 uppercase tracking-wide">
                    Ketua Umum DPP WALUBI
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Lengkap & Gelar</label>
                    <input
                      type="text"
                      value={ketum.name || ''}
                      onChange={(e) => updateLeaderField('ketum', 'name', e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-white rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-red-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Jabatan / Role</label>
                    <input
                      type="text"
                      value={ketum.role || 'Ketua Umum'}
                      onChange={(e) => updateLeaderField('ketum', 'role', e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-white rounded-xl border border-slate-300 font-semibold text-slate-700 focus:ring-2 focus:ring-red-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Wakil Ketua Umum */}
              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                  <h3 className="font-black text-sm text-blue-950 uppercase tracking-wide">
                    Wakil Ketua Umum DPP WALUBI
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Lengkap & Gelar</label>
                    <input
                      type="text"
                      value={waketum.name || ''}
                      onChange={(e) => updateLeaderField('waketum', 'name', e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-white rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Keterangan / Deskripsi Tugas</label>
                    <input
                      type="text"
                      value={waketum.description || ''}
                      onChange={(e) => updateLeaderField('waketum', 'description', e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-white rounded-xl border border-slate-300 font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Pilar 1: Pelaksana Harian & Wakil Pelaksana Harian */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <h3 className="font-black text-sm text-amber-950 uppercase tracking-wide">
                    Pilar 1: Pelaksana Harian & Wakil Pelaksana Harian
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Pelaksana Harian</label>
                    <input
                      type="text"
                      value={pelaksanaHarian.name || ''}
                      onChange={(e) => updateLeaderField('pelaksana-harian', 'name', e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-white rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Wakil Pelaksana Harian</label>
                    <input
                      type="text"
                      value={wakilPelaksanaHarian.name || ''}
                      onChange={(e) => updateLeaderField('wakil-pelaksana-harian', 'name', e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-white rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Pilar 2 & 3: Sekretaris Jenderal & Bendahara Umum */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Sekretaris Jenderal */}
                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
                  <h3 className="font-black text-sm text-blue-950 uppercase tracking-wide">
                    Sekretaris Jenderal
                  </h3>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Sekjen</label>
                    <input
                      type="text"
                      value={sekjen.name || ''}
                      onChange={(e) => updateLeaderField('sekjen', 'name', e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-white rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Bendahara Umum */}
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                  <h3 className="font-black text-sm text-emerald-950 uppercase tracking-wide">
                    Bendahara Umum
                  </h3>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Bendum & Majelis</label>
                    <input
                      type="text"
                      value={bendum.name || ''}
                      onChange={(e) => updateLeaderField('bendum', 'name', e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-white rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: 14 WAKIL SEKRETARIS JENDERAL */}
          {activeTab === 'wasekjen' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 pb-2 border-b border-slate-200">
                <div>
                  <h3 className="font-black text-sm text-slate-900">
                    Daftar 14 Wakil Sekretaris Jenderal (Perwakilan Majelis Anggota)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Nama personil Wasekjen yang tampil pada pilar tengah Bagan Struktur Organisasi
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddWasekjen}
                  className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Wasekjen</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {wasekjen.map((w, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-2 group hover:border-blue-300 transition-colors">
                    <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-800 font-black text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="flex-1 space-y-1.5">
                      <input
                        type="text"
                        placeholder="Nama Lengkap Wasekjen"
                        value={w.name || ''}
                        onChange={(e) => updateWasekjen(idx, 'name', e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white rounded-lg border border-slate-200 font-bold text-slate-900 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Majelis Anggota (Contoh: Mapanbumi, Majubuthi)"
                        value={w.majelis || ''}
                        onChange={(e) => updateWasekjen(idx, 'majelis', e.target.value)}
                        className="w-full px-2 py-1 bg-white rounded-lg border border-slate-200 font-medium text-slate-600 text-[11px] focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveWasekjen(idx)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                      title="Hapus baris ini"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: WAKIL BENDAHARA UMUM */}
          {activeTab === 'wabendum' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 pb-2 border-b border-slate-200">
                <div>
                  <h3 className="font-black text-sm text-slate-900">
                    Daftar Wakil Bendahara Umum DPP WALUBI
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Nama Wakil Bendahara Umum yang tampil di bawah Bendahara Umum pada Pilar 3
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddWabendum}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Wabendum</span>
                </button>
              </div>

              <div className="space-y-3">
                {wabendum.map((wb, idx) => (
                  <div key={wb.id || idx} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 font-black text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Lengkap & Gelar</label>
                        <input
                          type="text"
                          placeholder="Contoh: Basli Kho, S.E. (PALPUNG)"
                          value={wb.name || ''}
                          onChange={(e) => updateWabendum(idx, 'name', e.target.value)}
                          className="w-full mt-0.5 px-3 py-1.5 bg-white rounded-lg border border-slate-200 font-bold text-slate-900 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Majelis (Opsional)</label>
                        <input
                          type="text"
                          placeholder="Contoh: PALPUNG"
                          value={wb.majelis || ''}
                          onChange={(e) => updateWabendum(idx, 'majelis', e.target.value)}
                          className="w-full mt-0.5 px-3 py-1.5 bg-white rounded-lg border border-slate-200 font-semibold text-slate-700 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveWabendum(idx)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer shrink-0"
                      title="Hapus baris ini"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: PERANGKAT ORGANISASI (DEWAN) */}
          {activeTab === 'perangkat' && (
            <div className="space-y-4">
              <div className="pb-2 border-b border-slate-200">
                <h3 className="font-black text-sm text-slate-900">
                  Perangkat Organisasi WALUBI (4 Dewan Pembinaan, Pertimbangan & Pengawasan)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Judul dan subjudul dari 4 kotak puncak yang terhubung dengan garis putus-putus pembinaan
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. Vidyaka Sabha */}
                <div className="p-3.5 bg-amber-50/60 rounded-2xl border-2 border-amber-300 space-y-2">
                  <span className="text-[10px] font-black uppercase text-amber-800">1. Dewan Rohaniwan</span>
                  <input
                    type="text"
                    value={perangkat.vidyakaSabha?.title || 'VIDYAKA SABHA'}
                    onChange={(e) => setPerangkat({ ...perangkat, vidyakaSabha: { ...perangkat.vidyakaSabha, title: e.target.value } })}
                    className="w-full px-2.5 py-1.5 bg-white rounded-lg border border-slate-200 font-black text-amber-950 text-xs"
                  />
                  <input
                    type="text"
                    value={perangkat.vidyakaSabha?.subtitle || 'Dewan Rohaniwan'}
                    onChange={(e) => setPerangkat({ ...perangkat, vidyakaSabha: { ...perangkat.vidyakaSabha, subtitle: e.target.value } })}
                    className="w-full px-2 py-1 bg-white rounded-lg border border-slate-200 font-semibold text-slate-700 text-[11px]"
                  />
                </div>

                {/* 2. Dewan Kehormatan */}
                <div className="p-3.5 bg-purple-50/60 rounded-2xl border-2 border-purple-300 space-y-2">
                  <span className="text-[10px] font-black uppercase text-purple-800">2. Pertimbangan Etika</span>
                  <input
                    type="text"
                    value={perangkat.kehormatan?.title || 'DEWAN KEHORMATAN'}
                    onChange={(e) => setPerangkat({ ...perangkat, kehormatan: { ...perangkat.kehormatan, title: e.target.value } })}
                    className="w-full px-2.5 py-1.5 bg-white rounded-lg border border-slate-200 font-black text-purple-950 text-xs"
                  />
                  <input
                    type="text"
                    value={perangkat.kehormatan?.subtitle || 'Pertimbangan Etika'}
                    onChange={(e) => setPerangkat({ ...perangkat, kehormatan: { ...perangkat.kehormatan, subtitle: e.target.value } })}
                    className="w-full px-2 py-1 bg-white rounded-lg border border-slate-200 font-semibold text-slate-700 text-[11px]"
                  />
                </div>

                {/* 3. Dewan Pengawas */}
                <div className="p-3.5 bg-sky-50/60 rounded-2xl border-2 border-sky-300 space-y-2">
                  <span className="text-[10px] font-black uppercase text-sky-800">3. Pemeriksaan Organisasi</span>
                  <input
                    type="text"
                    value={perangkat.pengawas?.title || 'DEWAN PENGAWAS'}
                    onChange={(e) => setPerangkat({ ...perangkat, pengawas: { ...perangkat.pengawas, title: e.target.value } })}
                    className="w-full px-2.5 py-1.5 bg-white rounded-lg border border-slate-200 font-black text-sky-950 text-xs"
                  />
                  <input
                    type="text"
                    value={perangkat.pengawas?.subtitle || 'Pemeriksaan Organisasi'}
                    onChange={(e) => setPerangkat({ ...perangkat, pengawas: { ...perangkat.pengawas, subtitle: e.target.value } })}
                    className="w-full px-2 py-1 bg-white rounded-lg border border-slate-200 font-semibold text-slate-700 text-[11px]"
                  />
                </div>

                {/* 4. Dewan Penyantun */}
                <div className="p-3.5 bg-rose-50/60 rounded-2xl border-2 border-rose-300 space-y-2">
                  <span className="text-[10px] font-black uppercase text-rose-800">4. Dukungan & Pelindung</span>
                  <input
                    type="text"
                    value={perangkat.penyantun?.title || 'DEWAN PENYANTUN'}
                    onChange={(e) => setPerangkat({ ...perangkat, penyantun: { ...perangkat.penyantun, title: e.target.value } })}
                    className="w-full px-2.5 py-1.5 bg-white rounded-lg border border-slate-200 font-black text-rose-950 text-xs"
                  />
                  <input
                    type="text"
                    value={perangkat.penyantun?.subtitle || 'Dukungan & Pelindung'}
                    onChange={(e) => setPerangkat({ ...perangkat, penyantun: { ...perangkat.penyantun, subtitle: e.target.value } })}
                    className="w-full px-2 py-1 bg-white rounded-lg border border-slate-200 font-semibold text-slate-700 text-[11px]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: 12 KOORDINATOR BIDANG */}
          {activeTab === 'bidang' && (
            <div className="space-y-4">
              <div className="pb-2 border-b border-slate-200">
                <h3 className="font-black text-sm text-slate-900">
                  Personalia 12 Koordinator Bidang DPP WALUBI
                </h3>
                <p className="text-[11px] text-slate-500">
                  Nama personil anggota pengurus di bawah masing-masing bidang teknis organisasi
                </p>
              </div>

              <div className="space-y-4">
                {bidang.map((b, bIdx) => (
                  <div key={b.id || bIdx} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white font-black text-[10px]">
                          Bidang {b.number || bIdx + 1}
                        </span>
                        <input
                          type="text"
                          value={b.title || ''}
                          onChange={(e) => updateBidangTitle(bIdx, e.target.value)}
                          className="px-2.5 py-1 bg-white rounded-lg border border-slate-300 font-black text-slate-900 text-xs flex-1 min-w-[280px]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddBidangMember(bIdx)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] border border-emerald-300 flex items-center gap-1 cursor-pointer self-start sm:self-auto shrink-0"
                      >
                        <Plus className="w-3 h-3" />
                        <span>+ Tambah Anggota</span>
                      </button>
                    </div>

                    {/* Member rows */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {(b.members || []).map((m, mIdx) => (
                        <div key={mIdx} className="flex items-center gap-1.5 p-1.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[10px] text-slate-400 font-bold w-4 text-center shrink-0">
                            {mIdx + 1}
                          </span>
                          <input
                            type="text"
                            placeholder="Nama Anggota"
                            value={m.name || ''}
                            onChange={(e) => updateBidangMember(bIdx, mIdx, 'name', e.target.value)}
                            className="px-2 py-1 rounded border border-slate-200 text-xs font-semibold text-slate-800 flex-1 min-w-0"
                          />
                          <input
                            type="text"
                            placeholder="Majelis"
                            value={m.majelis || ''}
                            onChange={(e) => updateBidangMember(bIdx, mIdx, 'majelis', e.target.value)}
                            className="px-1.5 py-1 rounded border border-slate-200 text-[10px] text-slate-600 w-24 shrink-0"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveBidangMember(bIdx, mIdx)}
                            className="p-1 text-slate-300 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                            title="Hapus"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleResetToDefault}
            className="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Kembalikan semua personalia bagan ke SK resmi default"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset ke SK Resmi</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-300 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-black text-xs shadow-md flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan Bagan</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
