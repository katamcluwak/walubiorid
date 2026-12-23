import React from 'react';
import { Sparkles, Edit3 } from 'lucide-react';

export default function WaisakTab({
  waisakContent,
  setIsWaisakModalOpen
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500 fill-current" />
            <span>Manajemen Acara & Materi Waisak Nasional Borobudur</span>
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola rundown acara, berkas PDF, live streaming, dan tema resmi nasional
          </p>
        </div>

        <button
          onClick={() => setIsWaisakModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
        >
          <Edit3 className="w-4 h-4" />
          <span>Edit Materi & Jadwal Waisak</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2">
          <span className="font-bold text-amber-800 uppercase text-[10px]">Tema Resmi Waisak</span>
          <h4 className="font-black text-sm text-gray-900 leading-snug">"{waisakContent?.theme?.title}"</h4>
          <p className="text-xs font-semibold text-gray-700">Sub-Tema: "{waisakContent?.theme?.subTheme}"</p>
        </div>

        <div className="p-5 rounded-2xl bg-red-50/60 border border-red-200 space-y-2">
          <span className="font-bold text-red-600 uppercase text-[10px]">Live Streaming YouTube</span>
          <h4 className="font-bold text-gray-900">{waisakContent?.liveStream?.title}</h4>
          <p className="font-mono text-gray-600">ID: {waisakContent?.liveStream?.youtubeId}</p>
        </div>
      </div>

      <div className="space-y-3">
        <span className="font-bold text-gray-900 text-xs uppercase tracking-wider block">
          Jadwal Rangkaian Prosesi Candi Borobudur ({waisakContent?.processions?.length || 0})
        </span>
        <div className="space-y-2">
          {waisakContent?.processions?.map((p, i) => (
            <div key={p.id || i} className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-red-600">{p.dayLabel}</span>
                  <span className="text-gray-500">• {p.venue}</span>
                </div>
                <p className="font-bold text-gray-900 mt-0.5">{p.title}</p>
              </div>
              {p.isPeak && (
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-600 text-white shrink-0">
                  Malam Puncak
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
