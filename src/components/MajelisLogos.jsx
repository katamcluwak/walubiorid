import React from 'react';
import { MAJELIS_DATA } from '../data/walubiData';

export default function MajelisLogos({ onSelectMajelis }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-gray-100 shadow-xs">
        <div className="text-center mb-4">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Majelis-Majelis Agama Buddha Anggota WALUBI
          </p>
        </div>

        {/* Row of 14 Logos matching mockup */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 md:gap-6">
          {MAJELIS_DATA.map((maj) => (
            <div
              key={`logo-${maj.id}`}
              onClick={() => onSelectMajelis(maj)}
              className="group relative cursor-pointer flex flex-col items-center"
              title={`${maj.code} - ${maj.name}`}
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full p-1 bg-white hover:bg-gray-50 border border-gray-200/80 group-hover:border-red-500 shadow-2xs group-hover:scale-110 group-hover:shadow-md transition-all duration-200 flex items-center justify-center">
                <img
                  src={maj.logo}
                  alt={maj.code}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>

              {/* Tooltip on hover */}
              <div className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-lg whitespace-nowrap z-20">
                {maj.code}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
