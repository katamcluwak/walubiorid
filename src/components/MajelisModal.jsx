import React, { useState } from 'react';
import { X, Users, Compass, ExternalLink, ShieldCheck } from 'lucide-react';
import { MAJELIS_DATA } from '../data/walubiData';

export default function MajelisModal({ isOpen, onClose, selectedMajelis = null }) {
  const [activeMajelis, setActiveMajelis] = useState(selectedMajelis || MAJELIS_DATA[0]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between gap-4 bg-white sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900">
                14 Majelis Agama Buddha Anggota WALUBI
              </h2>
              <p className="text-xs text-gray-500 font-medium">
                Wadah persatuan berbagai silsilah dan tradisi Buddhis nusantara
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

        {/* Content: 2 Columns (List on left, Detail on right) */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12">
          
          {/* Left: Majelis Quick Selection List (5 cols) */}
          <div className="md:col-span-5 border-r border-gray-100 overflow-y-auto p-4 space-y-1.5 bg-gray-50/50 max-h-[70vh]">
            {MAJELIS_DATA.map((maj) => {
              const isSelected = activeMajelis?.id === maj.id;
              return (
                <button
                  key={`maj-btn-${maj.id}`}
                  onClick={() => setActiveMajelis(maj)}
                  className={`w-full text-left p-3 rounded-xl flex items-center gap-3 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white shadow-md border-l-4 border-red-600'
                      : 'hover:bg-white/80 text-gray-700'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-white p-1 border border-gray-200 shrink-0 flex items-center justify-center">
                    <img src={maj.logo} alt={maj.code} className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-bold leading-tight ${isSelected ? 'text-red-600' : 'text-gray-900'}`}>
                      {maj.code}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate mt-0.5">
                      {maj.name}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Majelis Full Detail (7 cols) */}
          <div className="md:col-span-7 p-6 sm:p-8 overflow-y-auto space-y-6">
            {activeMajelis && (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-white p-2 border-2 border-red-100 shadow-md flex items-center justify-center shrink-0">
                    <img
                      src={activeMajelis.logo}
                      alt={activeMajelis.code}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-red-100 text-red-700 uppercase tracking-wider">
                      Tradisi: {activeMajelis.tradition}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
                      {activeMajelis.code}
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-gray-600">
                      {activeMajelis.name}
                    </p>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
                  <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                    Tentang & Nilai Ajaran
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-normal">
                    {activeMajelis.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-4 bg-white border border-gray-200 rounded-xl space-y-1">
                    <span className="text-gray-400 font-semibold">Status Keanggotaan</span>
                    <p className="font-bold text-gray-900">Majelis Penuh DPP WALUBI</p>
                  </div>
                  <div className="p-4 bg-white border border-gray-200 rounded-xl space-y-1">
                    <span className="text-gray-400 font-semibold">Cakupan Wilayah</span>
                    <p className="font-bold text-gray-900">Nasional (Seluruh DPD)</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-red-100 bg-red-50/50 flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-red-600 shrink-0" />
                  <p className="text-xs text-red-950 font-medium leading-relaxed">
                    Setiap Majelis anggota memiliki otonomi internal dalam tata ibadah tradisi, namun bersatu padu di bawah naungan DPP WALUBI dalam bingkai kebhinnekaan nusantara.
                  </p>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
