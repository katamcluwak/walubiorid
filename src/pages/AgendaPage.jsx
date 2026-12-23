import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, Users, Home, ChevronRight, Download } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import ScrollReveal from '../components/common/ScrollReveal';
import BuddhistLiturgyModal from '../components/common/BuddhistLiturgyModal';

export default function AgendaPage({ onNavigate }) {
  const { agendas, currentUser, isAuthenticated } = useAdmin();
  const isAdmin = Boolean(isAuthenticated && (currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator'));
  const [isLiturgyModalOpen, setIsLiturgyModalOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      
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
        <span className="text-gray-700 font-bold">Kalender Agenda & Kegiatan</span>
      </nav>

      {/* 2. Banner Header (Hanya Tampil pada Mode Admin, Disembunyikan untuk Pengunjung) */}
      {isAdmin ? (
        <ScrollReveal direction="up" delay={50}>
          <div className="bg-gradient-to-r from-[#163a83] to-[#0f2352] text-white p-8 sm:p-10 rounded-3xl space-y-4 shadow-md">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-red-600 text-white">
                Jadwal Resmi
              </span>
              <button
                type="button"
                onClick={() => (onNavigate ? onNavigate('liturgi') : setIsLiturgyModalOpen(true))}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-black text-xs shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-amber-950" />
                <span>Kalender Liturgis & Hari Raya (.ics)</span>
              </button>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Kalender Agenda Kegiatan WALUBI
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 max-w-2xl font-normal leading-relaxed">
              Rangkaian jadwal upacara peribadatan keagamaan, musyawarah nasional, rapat kerja, dan aksi bakti sosial kemanusiaan sepanjang tahun.
            </p>
          </div>
        </ScrollReveal>
      ) : (
        <div className="flex items-center justify-between gap-3 flex-wrap pb-2 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-red-600" />
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-gray-900">
              Kalender Agenda Kegiatan
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setIsLiturgyModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-bold text-xs shadow-2xs transition-all active:scale-95 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-amber-950" />
            <span>Kalender Liturgis (.ics)</span>
          </button>
        </div>
      )}

      {/* 3. Agendas List (Animasi Muncul Saat Digulung / Scrolled) */}
      <div className="space-y-4">
        {agendas.map((agenda, idx) => (
          <ScrollReveal key={`agenda-page-${agenda.id}`} direction="up" delay={Math.min(idx * 70, 280)}>
            <div className="p-6 sm:p-8 rounded-3xl border border-gray-200 bg-white hover:border-red-300 hover:shadow-lg transition-all flex flex-col sm:flex-row items-start gap-6">
              {/* Date Badge */}
              <div className="flex sm:flex-col items-center justify-center w-full sm:w-24 p-4 rounded-2xl bg-red-50 text-red-700 shrink-0 border border-red-100 gap-2 sm:gap-0 shadow-2xs">
                <span className="text-3xl sm:text-4xl font-black leading-none">{agenda.day}</span>
                <span className="text-xs font-black uppercase tracking-wider mt-1">{agenda.month}</span>
              </div>

              {/* Event Info */}
              <div className="space-y-2 flex-1">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 leading-snug">
                  {agenda.title}
                </h2>
                
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal">
                  {agenda.description}
                </p>

                <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center gap-5 text-xs font-medium text-gray-500">
                  <div className="flex items-center gap-1.5 text-gray-700 font-semibold">
                    <MapPin className="w-4 h-4 text-red-600" />
                    <span>{agenda.location} ({agenda.venue})</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-500">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>{agenda.time}</span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        ))}
      </div>

      {/* Buddhist Liturgy Modal */}
      <BuddhistLiturgyModal
        isOpen={isLiturgyModalOpen}
        onClose={() => setIsLiturgyModalOpen(false)}
      />

    </div>
  );
}
