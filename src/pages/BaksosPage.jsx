import React, { useState, useEffect } from 'react';
import {
  HeartHandshake,
  Stethoscope,
  Activity,
  Users,
  Home,
  ChevronRight,
  CheckCircle2,
  Edit3,
  Plus,
  Sparkles,
  Lock,
  CreditCard,
  Phone,
  Copy,
  ExternalLink,
  ShieldCheck,
  Building2,
  MapPin,
  Calendar,
  Eye,
  Award,
  Info
} from 'lucide-react';

const ID_NUMBER_FORMATTER = new Intl.NumberFormat('id-ID');
import { useAdmin } from '../context/AdminContext';
import { DEFAULT_BAKSOS_CONTENT } from '../data/defaultSiteContent';
import BaksosEditorModal from '../components/admin/BaksosEditorModal';
import BaksosChartsSection from '../components/baksos/BaksosChartsSection';
import { BAKSOS_HIGHLIGHT_MISSIONS, BAKSOS_SUMMARY_METRICS } from '../data/baksosData';
import ScrollReveal from '../components/common/ScrollReveal';

export default function BaksosPage({ onNavigate }) {
  const { baksosContent, currentUser, isAuthenticated, updateBaksosContent } = useAdmin();
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [copiedAccount, setCopiedAccount] = useState(false);

  const content = baksosContent || DEFAULT_BAKSOS_CONTENT;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isAdmin = Boolean(isAuthenticated && (currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator'));

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleCopyAccount = () => {
    if (content.donation?.accountNo) {
      navigator.clipboard?.writeText(content.donation.accountNo.replace(/-/g, ''));
      setCopiedAccount(true);
      showToast('Nomor rekening berhasil disalin!');
      setTimeout(() => setCopiedAccount(false), 2500);
    }
  };

  const pillarIcons = [Stethoscope, Activity, Users];

  const partnersList = [
    { name: "Pusat Kesehatan TNI (Puskes TNI)", category: "Medis Militer", icon: ShieldCheck },
    { name: "Pusdokkes POLRI", category: "Medis Kepolisian", icon: ShieldCheck },
    { name: "Kementerian Kesehatan RI", category: "Regulator Kesehatan", icon: Building2 },
    { name: "Kementerian Agama RI", category: "Pembina Keagamaan", icon: Building2 },
    { name: "PERDAMI (Spesialis Mata)", category: "Operasi Katarak", icon: Eye },
    { name: "PDGI (Persatuan Dokter Gigi)", category: "Kesehatan Gigi & Mulut", icon: Stethoscope },
    { name: "Palang Merah Indonesia (PMI)", category: "Donor Darah", icon: HeartHandshake },
    { name: "Smile Train Indonesia", category: "Bibir Sumbing", icon: Award }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-in fade-in duration-200">
      
      {/* 1. Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
        <button
          onClick={() => onNavigate('home')}
          className="hover:text-red-600 flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Beranda</span>
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-gray-700 font-bold">Bakti Sosial Kemanusiaan</span>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 animate-in slide-in-from-top-2 duration-200 shadow-sm">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 2. Hero Banner (Hanya Tampil pada Mode Admin, Disembunyikan untuk Pengunjung) */}
      {isAdmin && (
        <ScrollReveal direction="up" delay={40}>
          <div className="bg-gradient-to-r from-[#18181b] via-[#232328] to-[#27272a] text-white p-8 sm:p-10 md:p-12 rounded-3xl space-y-4 shadow-xl border border-gray-800 relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-red-600/15 to-transparent pointer-events-none" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
              <div className="space-y-3 max-w-2xl">
                <span className="px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-gradient-to-r from-amber-400 to-amber-500 text-gray-950 inline-flex items-center gap-1.5 shadow-sm">
                  <HeartHandshake className="w-3.5 h-3.5" />
                  Misi Kemanusiaan Lintas Agama & Suku
                </span>
                <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
                  {content.title || 'Bakti Sosial Kemanusiaan WALUBI'}
                </h1>
                <p className="text-xs sm:text-sm text-gray-300 font-normal leading-relaxed">
                  {content.subtitle || 'Pengabdian tulus berlandaskan cinta kasih (Metta) dan welas asih (Karuna) tanpa membedakan suku, agama, dan golongan di seluruh pelosok nusantara.'}
                </p>
              </div>

              {/* Admin edit button */}
              <div className="shrink-0 flex items-center gap-2">
                <button
                  onClick={() => setIsEditorOpen(true)}
                  className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                  title="Edit konten bakti sosial"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Materi Baksos</span>
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* 3. Three Main Pillars */}
      <ScrollReveal direction="up" delay={60}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {content.pillars?.map((pil, idx) => {
            const Icon = pillarIcons[idx % pillarIcons.length];
            const colors = [
              { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
              { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-100' },
              { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' }
            ][idx % 3];

            return (
              <div key={pil.id || idx} className={`p-6 rounded-3xl bg-white border ${colors.border} space-y-3 shadow-xs hover:shadow-md transition-shadow`}>
                <div className={`w-12 h-12 rounded-2xl ${colors.bg} ${colors.text} flex items-center justify-center shadow-xs`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="font-extrabold text-gray-900 text-base">{pil.title}</h2>
                <p className="text-xs text-gray-600 leading-relaxed font-normal">
                  {pil.desc}
                </p>
              </div>
            );
          })}
        </div>
      </ScrollReveal>

      {/* 4. VISUALISASI DATA RESMI HISTORIS XLSX (5 MODEL GRAFIK INTERAKTIF) */}
      <ScrollReveal direction="up" delay={60}>
        <BaksosChartsSection />
      </ScrollReveal>

      {/* 5. Rekam Jejak Misi Kemanusiaan Terkini & Unggulan */}
      <ScrollReveal direction="up" delay={60}>
        <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-10 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900">
              Dokumentasi & Rekam Jejak Misi Lapangan
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Sorotan aksi pengobatan massal Waisak, penanganan bencana nasional, dan bakti sosial kerukunan terkini
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={() => setIsEditorOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Misi Baksos</span>
            </button>
          )}
        </div>

        {/* Combined Activities Cards: Highlight Missions + Admin Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BAKSOS_HIGHLIGHT_MISSIONS.map((mission) => (
            <div
              key={mission.id}
              className="p-5 rounded-2xl bg-gray-50/90 border border-gray-200 hover:border-gray-300 hover:bg-white transition-all space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    mission.badgeColor === 'blue'
                      ? 'text-blue-700 bg-blue-100'
                      : mission.badgeColor === 'emerald'
                      ? 'text-emerald-800 bg-emerald-100'
                      : mission.badgeColor === 'amber'
                      ? 'text-amber-800 bg-amber-100'
                      : 'text-red-700 bg-red-100'
                  }`}>
                    {mission.badge}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-gray-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-gray-400" />
                    <span>{mission.date}</span>
                  </span>
                </div>

                <h3 className="font-extrabold text-base text-gray-900 leading-snug">
                  {mission.title}
                </h3>

                <div className="flex items-center gap-1 text-[11px] text-gray-500 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span className="line-clamp-1">{mission.location}</span>
                </div>

                <p className="text-xs text-gray-600 font-normal leading-relaxed">
                  {mission.desc}
                </p>
              </div>

              {/* Service Badges */}
              <div className="pt-2 border-t border-gray-200/60 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap gap-1">
                  {mission.services?.slice(0, 3).map((srv, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-700 text-[10px] font-semibold">
                      {srv}
                    </span>
                  ))}
                </div>
                {mission.patients && (
                  <span className="font-mono font-black text-red-600 text-xs">
                    {ID_NUMBER_FORMATTER.format(mission.patients)} Pasien
                  </span>
                )}
              </div>
            </div>
          ))}

          {/* Additional Admin-added Activities */}
          {content.activities?.map((act, idx) => (
            <div
              key={act.id || `custom-${idx}`}
              className="p-5 rounded-2xl bg-gray-50/90 border border-gray-200 hover:border-gray-300 hover:bg-white transition-all space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block ${
                  act.badgeColor === 'blue'
                    ? 'text-blue-700 bg-blue-100'
                    : act.badgeColor === 'emerald'
                    ? 'text-emerald-800 bg-emerald-100'
                    : act.badgeColor === 'amber'
                    ? 'text-amber-800 bg-amber-100'
                    : 'text-red-700 bg-red-100'
                }`}>
                  {act.badge}
                </span>
                <h3 className="font-extrabold text-base text-gray-900">
                  {act.title}
                </h3>
                <p className="text-xs text-gray-600 font-normal leading-relaxed">
                  {act.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Mitra Kolaborasi Kemanusiaan */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="space-y-1 text-center max-w-xl mx-auto">
          <span className="text-[11px] font-black uppercase tracking-wider text-red-600">
            Sinergi & Kemitraan
          </span>
          <h3 className="text-lg sm:text-xl font-black text-gray-900">
            Mitra Kolaborator Pelayanan Medis & Kemanusiaan
          </h3>
          <p className="text-xs text-gray-500">
            Aksi kemanusiaan WALUBI terselenggara atas kerja sama erat bersama instansi pemerintah, TNI, POLRI, dan organisasi profesi medis.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {partnersList.map((partner, idx) => {
            const Icon = partner.icon;
            return (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80 flex items-center gap-3 hover:bg-white hover:shadow-xs transition"
              >
                <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-gray-900 truncate">{partner.name}</h4>
                  <span className="text-[10px] text-gray-500 block truncate">{partner.category}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      </ScrollReveal>

      {/* 7. Rekening Donasi WALUBI Peduli & Tombol Konfirmasi WhatsApp (Dapat diaktifkan/dinonaktifkan) */}
      <ScrollReveal direction="up" delay={60}>
      {content.donation && content.donation.enabled !== false ? (
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 space-y-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shrink-0">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                  Partisipasi & Gotong Royong
                </span>
                <h3 className="text-lg sm:text-xl font-black text-gray-900">
                  Salurkan Kepedulian Anda Bersama WALUBI Peduli
                </h3>
                <p className="text-xs text-amber-900/80 mt-0.5">
                  Setiap donasi disalurkan 100% untuk biaya operasi katarak, bibir sumbing, obat generik, dan logistik bencana.
                </p>
              </div>
            </div>

            {/* Quick WhatsApp Confirmation */}
            <a
              href="https://wa.me/6281299887766?text=Halo%20Sekretariat%20WALUBI%20Peduli,%20saya%20ingin%20konfirmasi%20donasi%20Bakti%20Sosial%20Kemanusiaan."
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition hover:scale-105 active:scale-95 shrink-0"
            >
              <Phone className="w-4 h-4" />
              <span>Konfirmasi via WhatsApp</span>
            </a>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-amber-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs items-center">
            <div>
              <span className="text-gray-400 font-bold block text-[10px] uppercase">Bank Penerima</span>
              <span className="font-black text-gray-900 text-sm sm:text-base">{content.donation.bankName}</span>
            </div>
            
            <div className="flex items-center justify-between sm:justify-start gap-3">
              <div>
                <span className="text-gray-400 font-bold block text-[10px] uppercase">Nomor Rekening</span>
                <span className="font-mono font-black text-red-600 text-base sm:text-lg tracking-wider">
                  {content.donation.accountNo}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyAccount}
                className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition cursor-pointer"
                title="Salin Nomor Rekening"
              >
                {copiedAccount ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <div>
              <span className="text-gray-400 font-bold block text-[10px] uppercase">Atas Nama</span>
              <span className="font-black text-gray-900 text-sm sm:text-base">{content.donation.accountName}</span>
            </div>
          </div>

          {content.donation.note && (
            <p className="text-xs text-amber-900 font-medium flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-700 shrink-0" />
              <span>{content.donation.note}</span>
            </p>
          )}
        </div>
      ) : (
        /* Status Banner Khusus Administrator saat Nomor Rekening OFF */
        isAdmin && (
          <div className="p-5 sm:p-6 rounded-3xl bg-amber-50/70 border border-dashed border-amber-300 space-y-3 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-gray-900 text-sm">
                      Partisipasi & Gotong Royong (Nomor Rekening)
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-gray-200 text-gray-700 border border-gray-300">
                      Status: Nonaktif (OFF)
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Seksi nomor rekening donasi saat ini dinonaktifkan (OFF) dan disembunyikan dari pengunjung publik.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    updateBaksosContent({
                      donation: { ...(content.donation || {}), enabled: true }
                    });
                    showToast('Seksi Rekening Donasi berhasil diaktifkan kembali (ON)!');
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition hover:scale-102 active:scale-95 cursor-pointer"
                >
                  Aktifkan Rekening (ON)
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-50 transition cursor-pointer"
                >
                  Buka Pengaturan
                </button>
              </div>
            </div>
          </div>
        )
      )}
      </ScrollReveal>

      {/* Editor Modal */}
      <BaksosEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

    </div>
  );
}
