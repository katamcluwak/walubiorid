import React from 'react';
import { X, Calendar, MapPin, Clock, Users, Sparkles } from 'lucide-react';
import { AGENDAS_DATA } from '../data/walubiData';

export default function AgendaModal({ isOpen, onClose, agendas = null }) {
  if (!isOpen) return null;

  const activeAgendas = agendas || AGENDAS_DATA;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between gap-4 bg-white sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900">
                Kalender Agenda & Kegiatan WALUBI
              </h2>
              <p className="text-xs text-gray-500 font-medium">
                Jadwal upacara keagamaan, musyawarah nasional, dan karya bakti sosial
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Agendas List */}
        <div className="overflow-y-auto p-6 sm:p-8 flex-1 space-y-4">
          {activeAgendas.map((agenda) => (
            <div
              key={`agenda-full-${agenda.id}`}
              className="p-5 sm:p-6 rounded-2xl border border-gray-200 bg-white hover:border-red-300 hover:shadow-md transition-all flex flex-col sm:flex-row items-start gap-5"
            >
              {/* Date Box */}
              <div className="flex sm:flex-col items-center justify-center w-full sm:w-20 p-3 rounded-2xl bg-red-50 text-red-700 shrink-0 border border-red-100 gap-2 sm:gap-0">
                <span className="text-2xl sm:text-3xl font-black leading-none">{agenda.day}</span>
                <span className="text-xs font-black uppercase tracking-wider">{agenda.month}</span>
              </div>

              {/* Detail info */}
              <div className="space-y-2 flex-1">
                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  {agenda.title}
                </h3>
                
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal">
                  {agenda.description}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-gray-500">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-red-600" />
                    <span>{agenda.location} ({agenda.venue})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    <span>{agenda.time}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
