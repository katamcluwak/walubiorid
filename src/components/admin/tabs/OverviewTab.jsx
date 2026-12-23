import React from 'react';
import {
  Sparkles,
  Plus,
  Users,
  Clock,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Key,
  Building2
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { matchesMajelis } from '../../../data/viharaDirectoryData';

export default function OverviewTab({
  currentUser,
  isPengurusMajelis,
  isPengurusDpd,
  articles,
  agendas,
  dpdList,
  aspirations,
  openArticleModal,
  setActiveTab,
  setIsAgendaModalOpen,
  setEditingAgenda
}) {
  const { viharas = [] } = useAdmin();
  const majelisCode = currentUser?.majelisCode || currentUser?.majelisName || '';
  const userViharasCount = viharas.filter(v => matchesMajelis(v.majelis, majelisCode)).length;
  return (
    <div className="space-y-6">
      {isPengurusMajelis ? (
        /* === OVERVIEW KHUSUS PENGURUS MAJELIS === */
        <div className="space-y-6">
          {/* Welcome Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-950 text-white shadow-xl relative overflow-hidden">
            <div className="absolute right-0 top-0 w-80 h-full bg-radial from-white/10 to-transparent pointer-events-none" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white p-2 shrink-0 shadow-md flex items-center justify-center">
                  <img
                    src={currentUser?.avatar || '/logos/walubi-icon.png'}
                    alt="Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-400/20 border border-emerald-300/30 text-emerald-200">
                      {currentUser?.tradition || 'Tradisi Buddhis'}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/20 text-white">
                      Akun Resmi Majelis
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black mt-1">
                    {currentUser?.majelisName || currentUser?.name}
                  </h2>
                  <p className="text-xs text-emerald-100/80 mt-0.5">
                    Ketua Umum: <span className="font-bold text-white">{currentUser?.leader || '-'}</span> • Sekretaris: <span className="font-bold text-white">{currentUser?.secretary || '-'}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => openArticleModal()}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-900 font-black text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-emerald-700" />
                  <span>Tulis Warta Baru</span>
                </button>
              </div>
            </div>

            {/* Rule Badges */}
            <div className="mt-5 pt-4 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div className="flex items-center gap-2 text-emerald-100">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Publikasi Warta Mandiri</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-100">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Edit Profil Direktori</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-100">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Layanan Aspirasi Umat</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-100">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Isolasi Data Terlindungi</span>
              </div>
            </div>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Warta Majelis Terbit</span>
              <div className="text-3xl font-black text-emerald-700">
                {articles.filter(a => a.majelis === currentUser?.majelisName || a.majelis === currentUser?.majelisCode || (a.author && (a.author.includes(currentUser?.majelisName) || a.author.includes(currentUser?.majelisCode)))).length}
              </div>
              <p className="text-[11px] text-emerald-600 font-semibold">Tersimpan di kategori Warta Majelis</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Vihara & Rumah Ibadah</span>
              <div className="text-3xl font-black text-blue-700">
                {userViharasCount}
              </div>
              <p className="text-[11px] text-blue-600 font-semibold">Naungan Majelis {majelisCode || 'Anda'}</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Menunggu Validasi</span>
              <div className="text-3xl font-black text-amber-600">
                {articles.filter(a => (a.majelis === currentUser?.majelisName || a.majelis === currentUser?.majelisCode || (a.author && (a.author.includes(currentUser?.majelisName) || a.author.includes(currentUser?.majelisCode)))) && a.status === 'pending').length}
              </div>
              <p className="text-[11px] text-gray-500 font-semibold">Proses kurasi Administrator</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Status Keanggotaan</span>
              <div className="text-2xl font-black text-emerald-600 flex items-center gap-1.5 mt-1">
                <CheckCircle2 className="w-6 h-6" />
                <span>Aktif & Terdaftar</span>
              </div>
              <p className="text-[11px] text-gray-500 font-semibold">14 Majelis Anggota DPP WALUBI</p>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 space-y-4">
            <h3 className="font-extrabold text-base text-gray-900">
              Aksi Pengelolaan Majelis
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <button
                onClick={() => openArticleModal()}
                className="p-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-left transition-colors cursor-pointer group"
              >
                <Plus className="w-5 h-5 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
                <p className="font-bold text-sm text-gray-900">Tambah Warta Baru</p>
                <p className="text-xs text-gray-500 mt-0.5">Unggah berita kegiatan majelis</p>
              </button>

              <button
                onClick={() => setActiveTab('viharas')}
                className="p-4 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-left transition-colors cursor-pointer group"
              >
                <Building2 className="w-5 h-5 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
                <p className="font-bold text-sm text-gray-900">Direktori Vihara Majelis</p>
                <p className="text-xs text-gray-500 mt-0.5">Kelola & tambah rumah ibadah</p>
              </button>

              <button
                onClick={() => setActiveTab('majelis')}
                className="p-4 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-left transition-colors cursor-pointer group"
              >
                <Users className="w-5 h-5 text-purple-600 mb-2 group-hover:scale-110 transition-transform" />
                <p className="font-bold text-sm text-gray-900">Perbarui Profil Majelis</p>
                <p className="text-xs text-gray-500 mt-0.5">Alamat sekretariat & kontak resmi</p>
              </button>

              <button
                onClick={() => setActiveTab('articles')}
                className="p-4 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-left transition-colors cursor-pointer group"
              >
                <Clock className="w-5 h-5 text-amber-600 mb-2 group-hover:scale-110 transition-transform" />
                <p className="font-bold text-sm text-gray-900">Status Validasi Berita</p>
                <p className="text-xs text-gray-500 mt-0.5">Tinjau persetujuan artikel Anda</p>
              </button>
            </div>
          </div>
        </div>
      ) : isPengurusDpd ? (
        /* === OVERVIEW KHUSUS PENGURUS DPD === */
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-gradient-to-r from-red-800 via-rose-800 to-red-950 text-white shadow-xl relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-400/20 border border-red-300/30 text-red-200">
                  Akun Resmi Daerah
                </span>
                <h2 className="text-xl sm:text-2xl font-black mt-1">
                  DPD WALUBI {currentUser?.dpdProvince}
                </h2>
                <p className="text-xs text-red-100/80 mt-0.5">
                  Ketua: <span className="font-bold text-white">{currentUser?.leader || '-'}</span>
                </p>
              </div>
              <button
                onClick={() => openArticleModal()}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-red-50 text-red-900 font-black text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4 text-red-700" />
                <span>Tulis Warta DPD</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Warta DPD Terbit</span>
              <div className="text-3xl font-black text-red-700">
                {articles.filter(a => a.dpd === currentUser?.dpdProvince).length}
              </div>
              <p className="text-[11px] text-gray-500 font-semibold">Berita kegiatan di wilayah</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Aspirasi Umat</span>
              <div className="text-3xl font-black text-rose-600">
                {currentUser?.dpdProvince
                  ? aspirations.filter(a => String(a.target || '').indexOf(currentUser.dpdProvince) !== -1).length
                  : 0}
              </div>
              <p className="text-[11px] text-gray-500 font-semibold">Pesan umat daerah</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Status DPD</span>
              <div className="text-2xl font-black text-emerald-600 flex items-center gap-1.5 mt-1">
                <CheckCircle2 className="w-6 h-6" />
                <span>Terdaftar Resmi</span>
              </div>
              <p className="text-[11px] text-gray-500 font-semibold">Dewan Pengurus Daerah WALUBI</p>
            </div>
          </div>
        </div>
      ) : (
        /* === OVERVIEW STANDARD SUPER ADMIN & ADMIN === */
        <>
          {/* Metric Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Warta Berita</span>
              <div className="text-3xl font-black text-gray-900">{articles.length}</div>
              <p className="text-[11px] text-emerald-600 font-semibold">Tersimpan dalam database</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Agenda Aktif</span>
              <div className="text-3xl font-black text-red-600">{agendas.length}</div>
              <p className="text-[11px] text-gray-500 font-semibold">Kegiatan terjadwal</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">DPD Terdata</span>
              <div className="text-3xl font-black text-blue-700">{dpdList.length}</div>
              <p className="text-[11px] text-gray-500 font-semibold">Provinsi di Indonesia</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Majelis Anggota</span>
              <div className="text-3xl font-black text-amber-600">14</div>
              <p className="text-[11px] text-gray-500 font-semibold">Tradisi & Silsilah</p>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 space-y-4">
            <h3 className="font-extrabold text-base text-gray-900">
              Aksi Cepat Pengelolaan
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <button
                onClick={() => openArticleModal()}
                className="p-4 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-left transition-colors cursor-pointer group"
              >
                <Plus className="w-5 h-5 text-red-600 mb-2 group-hover:scale-110 transition-transform" />
                <p className="font-bold text-sm text-gray-900">Tambah Berita Baru</p>
                <p className="text-xs text-gray-500 mt-0.5">Tulis dan terbitkan warta terkini</p>
              </button>

              <button
                onClick={() => setActiveTab('majelis-accounts')}
                className="p-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-left transition-colors cursor-pointer group"
              >
                <ShieldCheck className="w-5 h-5 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
                <p className="font-bold text-sm text-gray-900">Akun 14 Majelis</p>
                <p className="text-xs text-gray-500 mt-0.5">Kelola akses & reset kata sandi</p>
              </button>

              <button
                onClick={() => setActiveTab('dpd-accounts')}
                className="p-4 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-left transition-colors cursor-pointer group"
              >
                <Key className="w-5 h-5 text-amber-600 mb-2 group-hover:scale-110 transition-transform" />
                <p className="font-bold text-sm text-gray-900">Akun {dpdList?.length || 21} DPD</p>
                <p className="text-xs text-gray-500 mt-0.5">Kelola kredensial pengurus daerah</p>
              </button>

              <button
                onClick={() => {
                  setEditingAgenda({});
                  setIsAgendaModalOpen(true);
                }}
                className="p-4 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-left transition-colors cursor-pointer group"
              >
                <Calendar className="w-5 h-5 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
                <p className="font-bold text-sm text-gray-900">Tambah Agenda</p>
                <p className="text-xs text-gray-500 mt-0.5">Jadwalkan kegiatan keagamaan</p>
              </button>
            </div>
          </div>

          {/* Active Spotlight Banner Preview */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-red-600 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 fill-current" />
                <span>Berita yang Sedang Tayang di Hero Spotlight</span>
              </span>
              <button
                onClick={() => setActiveTab('articles')}
                className="text-xs font-bold text-gray-600 hover:text-red-600"
              >
                Ubah Sorotan →
              </button>
            </div>
            {articles[0] && (
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl bg-gray-50 border border-gray-200">
                <div className="w-full sm:w-36 h-24 rounded-lg overflow-hidden bg-gray-200 shrink-0">
                  <img src={articles[0].image} alt={articles[0].title} className="w-full h-full object-cover" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-red-600 uppercase bg-red-100 px-2 py-0.5 rounded">
                    {articles[0].category}
                  </span>
                  <h4 className="font-bold text-sm text-gray-900 leading-snug line-clamp-1">
                    {articles[0].title}
                  </h4>
                  <p className="text-xs text-gray-500 line-clamp-2">
                    {articles[0].excerpt}
                  </p>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
