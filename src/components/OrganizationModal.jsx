import React, { useState, useMemo } from 'react';
import {
  X,
  Building2,
  BookOpen,
  Users,
  Award,
  Music,
  Phone,
  Shield,
  UserCheck,
  HeartHandshake,
  Layers,
  Search,
  Download
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { DEFAULT_ORGANIZATION_CONTENT } from '../data/defaultSiteContent';
import { getMajelisBadgeClass } from '../pages/OrganizationPage';

export default function OrganizationModal({ isOpen, onClose, initialSection = 'profil' }) {
  const { organizationContent } = useAdmin();
  const [activeTab, setActiveTab] = useState(initialSection);

  // Filter states
  const [bidangFilter, setBidangFilter] = useState('all');
  const [bidangSearch, setBidangSearch] = useState('');
  const [bidangMajelis, setBidangMajelis] = useState('all');
  const [dewanSubTab, setDewanSubTab] = useState('all');

  const content = organizationContent || DEFAULT_ORGANIZATION_CONTENT;

  const tabs = [
    { id: 'profil', label: 'Profil & Sejarah', icon: Building2 },
    { id: 'adart', label: 'AD / ART', icon: BookOpen },
    { id: 'struktur', label: 'Struktur Organisasi (2025-2030)', icon: Users },
    { id: 'dewan', label: 'Vidyaka Sabha', icon: Award },
    { id: 'himne', label: 'Himne WALUBI', icon: Music },
    { id: 'sekretariat', label: 'Tim Sekretariat', icon: Phone }
  ];

  // Data helpers
  const strukturData = content.struktur || DEFAULT_ORGANIZATION_CONTENT.struktur;
  const dewanData = content.dewan || DEFAULT_ORGANIZATION_CONTENT.dewan;

  const leaders = strukturData.leaders?.length ? strukturData.leaders : DEFAULT_ORGANIZATION_CONTENT.struktur.leaders;
  const wasekjenList = strukturData.wasekjen?.length ? strukturData.wasekjen : DEFAULT_ORGANIZATION_CONTENT.struktur.wasekjen;
  const bidangList = strukturData.bidang?.length ? strukturData.bidang : DEFAULT_ORGANIZATION_CONTENT.struktur.bidang;

  const vidyakaSabhaList = dewanData.vidyakaSabha?.length ? dewanData.vidyakaSabha : DEFAULT_ORGANIZATION_CONTENT.dewan.vidyakaSabha;
  const kehormatanList = dewanData.kehormatan?.length ? dewanData.kehormatan : DEFAULT_ORGANIZATION_CONTENT.dewan.kehormatan;
  const pengawasList = dewanData.pengawas?.length ? dewanData.pengawas : DEFAULT_ORGANIZATION_CONTENT.dewan.pengawas;
  const penyantunList = dewanData.penyantun?.length ? dewanData.penyantun : DEFAULT_ORGANIZATION_CONTENT.dewan.penyantun;

  // Flattened bidang members
  const allBidangMembers = useMemo(() => {
    const list = [];
    (bidangList || []).forEach((b) => {
      (b.members || []).forEach((m) => {
        list.push({
          ...m,
          bidangId: b.id,
          bidangNumber: b.number,
          bidangTitle: b.title,
          bidangShortName: b.shortName
        });
      });
    });
    return list;
  }, [bidangList]);

  // Unique majelis list
  const availableMajelisList = useMemo(() => {
    const set = new Set();
    allBidangMembers.forEach((m) => {
      if (m.majelis) set.add(m.majelis.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allBidangMembers]);

  // Filtered members
  const filteredBidangMembers = useMemo(() => {
    return allBidangMembers.filter((item) => {
      if (bidangFilter !== 'all' && item.bidangId !== bidangFilter) return false;
      if (bidangMajelis !== 'all' && item.majelis?.toLowerCase() !== bidangMajelis.toLowerCase()) return false;
      if (bidangSearch.trim()) {
        const q = bidangSearch.toLowerCase().trim();
        const matchName = item.name?.toLowerCase().includes(q);
        const matchMajelis = item.majelis?.toLowerCase().includes(q);
        if (!matchName && !matchMajelis) return false;
      }
      return true;
    });
  }, [allBidangMembers, bidangFilter, bidangMajelis, bidangSearch]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-4 bg-white sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-gray-900">
                  Dewan Pengurus Pusat WALUBI
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                  2025 - 2030
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium">
                Wadah Perwakilan Umat Buddha Indonesia
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 bg-gray-50 border-b border-gray-200 flex items-center gap-2 overflow-x-auto scrollbar-none py-2.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-gray-600 hover:bg-white hover:text-gray-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto p-6 sm:p-10 flex-1 space-y-6 text-gray-700 leading-relaxed text-sm">
          
          {/* TAB 1: PROFIL & SEJARAH */}
          {activeTab === 'profil' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 space-y-3">
                <span className="text-xs font-bold text-red-600 uppercase tracking-wider">
                  {content.profil?.tagline || 'Sekilas Profil'}
                </span>
                <h3 className="text-2xl font-black text-gray-900">
                  {content.profil?.title || 'Perwakilan Umat Buddha Indonesia (WALUBI)'}
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  {content.profil?.overview}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-white border border-gray-200 space-y-3 shadow-2xs">
                  <h4 className="font-extrabold text-base text-red-600">Visi WALUBI</h4>
                  <p className="text-gray-600 leading-relaxed">
                    {content.profil?.vision}
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-gray-200 space-y-3 shadow-2xs">
                  <h4 className="font-extrabold text-base text-red-600">Misi WALUBI</h4>
                  <ul className="space-y-2 text-gray-600 text-xs sm:text-sm list-disc pl-4">
                    {content.profil?.mission?.map((m, idx) => (
                      <li key={idx}>{m}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
                <h4 className="font-bold text-gray-900">Identitas Resmi Organisasi</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                  <div><strong className="text-gray-900">Nama Organisasi:</strong> {content.profil?.identity?.name}</div>
                  <div><strong className="text-gray-900">Sifat:</strong> {content.profil?.identity?.nature}</div>
                  <div><strong className="text-gray-900">Landasan:</strong> {content.profil?.identity?.basis}</div>
                  <div><strong className="text-gray-900">Sekretariat:</strong> {content.profil?.identity?.secretariat}</div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: AD / ART */}
          {activeTab === 'adart' && (
            <div className="space-y-6">
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-xl font-extrabold text-gray-900">
                  {content.adart?.title || 'Pokok-Pokok Anggaran Dasar & Anggaran Rumah Tangga (AD/ART)'}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {content.adart?.subtitle || 'Ketetapan Musyawarah Nasional DPP WALUBI'}
                </p>
              </div>

              <div className="space-y-4">
                {content.adart?.chapters?.map((ch, idx) => (
                  <div key={ch.id || idx} className="p-4 rounded-xl border border-gray-200 bg-white">
                    <h4 className="font-bold text-red-600 text-sm mb-1">{ch.chapter}</h4>
                    <p className="text-xs text-gray-600 leading-relaxed font-normal">
                      {ch.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: STRUKTUR ORGANISASI (MASA BAKTI 2025 - 2030) */}
          {activeTab === 'struktur' && (
            <div className="space-y-8">
              <div className="border-b border-gray-200 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    Masa Bakti 2025 - 2030
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-gray-900">
                  {strukturData.title || 'Susunan Kepengurusan DPP WALUBI'}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {strukturData.subtitle || 'Masa Bakti Tahun 2025 - 2030'}
                </p>
              </div>

              {/* 1. Presidium Pimpinan Pusat */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-red-600" />
                  <h4 className="font-black text-gray-900 text-sm uppercase tracking-wide">
                    Pimpinan Pusat DPP WALUBI
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Ketum */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-red-50 to-orange-50 border border-red-200 space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-red-600 text-white inline-block">
                      Ketua Umum
                    </span>
                    <h5 className="font-black text-gray-900 text-base">
                      Dr. (H.C.) Dra. S. Hartati Murdaya
                    </h5>
                    <p className="text-xs text-gray-600">
                      Memimpin kebijakan organisasi, kemitraan pemerintah, dan hubungan internasional.
                    </p>
                  </div>

                  {/* Waketum */}
                  <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-blue-600 text-white inline-block">
                      Wakil Ketua Umum
                    </span>
                    <h5 className="font-black text-gray-900 text-base">
                      Karuna Murdaya, B.Sc., M.C.P.
                    </h5>
                    <p className="text-xs text-gray-600">
                      Mengkoordinasikan program strategis dan transformasi keumatan.
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Pelaksana Harian DPP WALUBI */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-800" />
                    <h4 className="font-black text-gray-900 text-sm tracking-tight">
                      Pelaksana Harian DPP WALUBI
                    </h4>
                  </div>
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-amber-400 text-gray-950 border border-amber-500">
                    Operasional Harian
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-white rounded-xl border border-amber-200 space-y-1">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-500 text-gray-950 inline-block">
                      Pelaksana Harian
                    </span>
                    <h5 className="font-bold text-gray-900 text-xs sm:text-sm">
                      Bhikkhu Srivisarn Mitgnam Mahathera
                    </h5>
                    <p className="text-[11px] text-gray-500">
                      Operasional harian kepengurusan dan pembinaan keagamaan.
                    </p>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-teal-200 space-y-1">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-teal-600 text-white inline-block">
                      Wakil Pelaksana Harian
                    </span>
                    <h5 className="font-bold text-gray-900 text-xs sm:text-sm">
                      Jeanne Widjaja
                    </h5>
                    <p className="text-[11px] text-gray-500">
                      Koordinasi operasional harian dan kerja lintas bidang.
                    </p>
                  </div>
                </div>
              </div>

              {/* 3. Kesekretariatan & Kebendaharaan */}
              <div className="space-y-3 pt-2">
                <h4 className="font-black text-gray-900 text-sm uppercase tracking-wide">
                  Sekretariat Jenderal & Perbendaharaan
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <div className="p-3 bg-indigo-50/70 rounded-xl border border-indigo-200 space-y-1">
                    <span className="text-[10px] font-bold text-indigo-700 uppercase">Sekretaris Jenderal</span>
                    <h5 className="font-bold text-gray-900 text-xs">YM. Bhikkhu Kamsai Sumano Mahathera</h5>
                  </div>
                  <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200 space-y-1">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase">Bendahara Umum</span>
                    <h5 className="font-bold text-gray-900 text-xs">Kenneth Suhadi Purnama, S.E., M.M.</h5>
                  </div>
                  <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200 space-y-1">
                    <span className="text-[10px] font-bold text-amber-700 uppercase">Wakil Bendahara Umum</span>
                    <h5 className="font-bold text-gray-900 text-xs">Basli Khoo, S.E.</h5>
                  </div>
                  <div className="p-3 bg-sky-50/70 rounded-xl border border-sky-200 space-y-1">
                    <span className="text-[10px] font-bold text-sky-700 uppercase">Wakil Bendahara Umum</span>
                    <h5 className="font-bold text-gray-900 text-xs">Mellyana Handoko</h5>
                  </div>
                </div>
              </div>

              {/* 14 Wasekjen */}
              <div className="space-y-3 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-blue-600" />
                  <h4 className="font-black text-gray-900 text-sm uppercase tracking-wide">
                    14 Wakil Sekretaris Jenderal (Perwakilan 14 Majelis)
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {wasekjenList.map((w, idx) => (
                    <div key={idx} className="p-3 sm:p-3.5 bg-white rounded-xl border border-gray-200 shadow-2xs flex items-center gap-3">
                      {w.photo ? (
                        <img
                          src={w.photo}
                          alt={w.name}
                          className="w-12 h-14 rounded-xl object-cover object-top border border-blue-200 shrink-0 shadow-2xs"
                        />
                      ) : (
                        <div className="w-12 h-14 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200 flex flex-col items-center justify-center font-black text-blue-800 text-xs shrink-0 shadow-2xs">
                          <span>#{(w.no || idx + 1)}</span>
                        </div>
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <span className="text-[10px] font-black text-blue-700 bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded-md">
                            No. {String(w.no || idx + 1).padStart(2, '0')}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shadow-2xs ${getMajelisBadgeClass(w.majelis)}`}>
                            {w.majelis}
                          </span>
                        </div>
                        <div className="font-bold text-gray-900 text-xs sm:text-sm leading-snug">
                          {w.name}
                        </div>
                        <div className="text-[10px] text-gray-500 font-medium">
                          Wakil Sekretaris Jenderal
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bidang Kerja */}
              <div className="space-y-4 pt-3 border-t border-gray-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-600" />
                    <h4 className="font-black text-gray-900 text-sm uppercase tracking-wide">
                      {bidangList.length} Bidang Kerja DPP WALUBI ({allBidangMembers.length} Anggota)
                    </h4>
                  </div>

                  {/* Filter Toolbar */}
                  <div className="flex items-center gap-2">
                    <select
                      value={bidangMajelis}
                      onChange={(e) => setBidangMajelis(e.target.value)}
                      className="px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold text-gray-700"
                    >
                      <option value="all">Semua Majelis</option>
                      {availableMajelisList.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                    <div className="relative w-36">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Cari nama..."
                        value={bidangSearch}
                        onChange={(e) => setBidangSearch(e.target.value)}
                        className="w-full pl-7 pr-2 py-1 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Bidang pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  <button
                    onClick={() => setBidangFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                      bidangFilter === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    Semua ({allBidangMembers.length})
                  </button>
                  {bidangList.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setBidangFilter(b.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                        bidangFilter === b.id ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      Bidang {b.number} ({b.members?.length || 0})
                    </button>
                  ))}
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-80 overflow-y-auto p-1">
                  {filteredBidangMembers.map((item, idx) => (
                    <div key={idx} className="p-2.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold text-gray-400">#{item.no || idx + 1}</span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border truncate max-w-[120px] ${getMajelisBadgeClass(item.majelis)}`}>
                          {item.majelis}
                        </span>
                      </div>
                      <div className="font-bold text-gray-900 text-xs">
                        {item.name}
                      </div>
                      <div className="text-[10px] text-gray-500 truncate">
                        Bidang {item.bidangNumber}: {item.bidangShortName}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DEWAN WALUBI */}
          {activeTab === 'dewan' && (
            <div className="space-y-8">
              <div className="border-b border-gray-200 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    Masa Bakti 2025 - 2030
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-gray-900">
                  {dewanData.title || 'Dewan Kehormatan, Pengawas, Penyantun & Vidyaka Sabha'}
                </h3>
              </div>

              {/* Subtabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {[
                  { id: 'all', label: 'Semua Dewan' },
                  { id: 'vidyaka', label: `Vidyaka Sabha (${vidyakaSabhaList.length})` },
                  { id: 'kehormatan', label: `Kehormatan (${kehormatanList.length})` },
                  { id: 'pengawas', label: `Pengawas (${pengawasList.length})` },
                  { id: 'penyantun', label: `Penyantun (${penyantunList.length})` }
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setDewanSubTab(st.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      dewanSubTab === st.id ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* Vidyaka Sabha */}
              {(dewanSubTab === 'all' || dewanSubTab === 'vidyaka') && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-700" />
                    <h4 className="font-bold text-gray-900 text-sm">
                      Vidyaka Sabha (20 Tokoh Rohaniwan Buddhis)
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {vidyakaSabhaList.map((m, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-xl border border-gray-200 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded">
                            #{m.no || idx + 1}
                          </span>
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                            {m.title}
                          </span>
                        </div>
                        <div className="font-bold text-gray-900 text-xs">{m.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Kehormatan */}
              {(dewanSubTab === 'all' || dewanSubTab === 'kehormatan') && (
                <div className="space-y-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-purple-700" />
                    <h4 className="font-bold text-gray-900 text-sm">
                      Dewan Kehormatan ({kehormatanList.length} Tokoh)
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {kehormatanList.map((item, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-xl border border-gray-200 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-purple-800 bg-purple-50 px-1.5 py-0.5 rounded">
                            #{item.no || idx + 1}
                          </span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getMajelisBadgeClass(item.majelis)}`}>
                            {item.majelis}
                          </span>
                        </div>
                        <div className="font-bold text-gray-900 text-xs">{item.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pengawas */}
              {(dewanSubTab === 'all' || dewanSubTab === 'pengawas') && (
                <div className="space-y-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-blue-700" />
                    <h4 className="font-bold text-gray-900 text-sm">
                      Dewan Pengawas ({pengawasList.length} Tokoh)
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {pengawasList.map((item, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-xl border border-gray-200 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-blue-800 bg-blue-50 px-1.5 py-0.5 rounded">
                            #{item.no || idx + 1}
                          </span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getMajelisBadgeClass(item.majelis)}`}>
                            {item.majelis}
                          </span>
                        </div>
                        <div className="font-bold text-gray-900 text-xs">{item.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Penyantun */}
              {(dewanSubTab === 'all' || dewanSubTab === 'penyantun') && (
                <div className="space-y-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <HeartHandshake className="w-4 h-4 text-rose-700" />
                    <h4 className="font-bold text-gray-900 text-sm">
                      Dewan Penyantun (Ketua Umum DPP 14 Majelis Anggota)
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {penyantunList.map((item, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-xl border border-gray-200 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-rose-800 bg-rose-50 px-1.5 py-0.5 rounded">
                            #{item.no || idx + 1}
                          </span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getMajelisBadgeClass(item.majelis)}`}>
                            {item.majelis}
                          </span>
                        </div>
                        <div className="font-bold text-gray-900 text-xs">{item.title}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: HIMNE WALUBI */}
          {activeTab === 'himne' && (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-50 to-red-50 border border-amber-200 text-center space-y-4">
                <span className="text-xs font-black uppercase tracking-widest text-red-600">
                  {content.himne?.label || 'Lirik Resmi'}
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-gray-900">
                  {content.himne?.title || 'HIMNE WALUBI'}
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  {content.himne?.composer || 'Karya Resmi DPP WALUBI'}
                </p>

                {/* PEMUTAR AUDIO HIMNE WALUBI */}
                {content.himne?.audioUrl && (
                  <div className="max-w-md mx-auto my-3 p-3.5 rounded-2xl bg-white/90 backdrop-blur-sm border border-amber-200 shadow-sm space-y-2 text-left">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-700 px-1">
                      <span className="flex items-center gap-1.5 text-red-600">
                        <Music className="w-4 h-4 animate-bounce" />
                        <span>Dengarkan Rekaman Audio Resmi</span>
                      </span>
                      <a
                        href={content.himne.audioUrl}
                        download="Himne-WALUBI.mp3"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-amber-700 hover:text-red-700 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <Download className="w-3 h-3" /> Unduh MP3
                      </a>
                    </div>
                    <audio
                      controls
                      src={content.himne.audioUrl}
                      className="w-full h-9 rounded-xl"
                    />
                  </div>
                )}
                
                <div className="max-w-lg mx-auto space-y-4 text-sm sm:text-base font-semibold text-gray-800 leading-relaxed pt-2">
                  {content.himne?.stanzas?.map((stanza, idx) => (
                    <p key={idx} className="whitespace-pre-line border-b border-amber-200/50 pb-3 last:border-0">
                      {stanza}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: TIM SEKRETARIAT */}
          {activeTab === 'sekretariat' && (
            <div className="space-y-6">
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-xl font-extrabold text-gray-900">
                  {content.sekretariat?.title || 'Tim Sekretariat Jenderal DPP WALUBI'}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {content.sekretariat?.subtitle || 'Pelaksana administrasi, pelayanan umat, dan koordinasi nasional'}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-gray-200 rounded-xl overflow-hidden">
                  <thead className="bg-gray-100 font-bold text-gray-800 border-b border-gray-200">
                    <tr>
                      <th className="py-3 px-4 w-16">No</th>
                      <th className="py-3 px-4">Nama</th>
                      <th className="py-3 px-4">Jabatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {content.sekretariat?.staff?.map((stf, idx) => (
                      <tr key={idx} className="hover:bg-red-50/40">
                        <td className="py-3 px-4 font-bold">{stf.no || idx + 1}</td>
                        <td className="py-3 px-4 font-bold text-gray-900">{stf.name}</td>
                        <td className="py-3 px-4 text-red-600 font-semibold">{stf.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1">
                <p className="font-bold text-gray-800">Kontak Sekretariat Pusat:</p>
                <p>Alamat: {content.profil?.identity?.secretariat || 'Gedung BERCA Lt. 2, Jl. Abdul Muis No. 62 Jakarta Pusat'}</p>
                <p>Telepon: +62 21 3518801 / Fax: +62 21 3518803</p>
                <p>Email: dppwalubi@gmail.com / dpp@walubi.or.id</p>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
