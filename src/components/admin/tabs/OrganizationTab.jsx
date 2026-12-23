import React from 'react';
import { Building2, Edit3 } from 'lucide-react';

export default function OrganizationTab({
  organizationContent,
  editingOrgSection,
  setEditingOrgSection,
  setIsOrgModalOpen
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <span>Manajemen Materi Organisasi (Tentang Kami)</span>
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola profil, AD/ART, susunan pengurus, dewan kehormatan, himne, dan sekretariat
          </p>
        </div>

        <button
          onClick={() => {
            setEditingOrgSection(editingOrgSection || 'profil');
            setIsOrgModalOpen(true);
          }}
          className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
        >
          <Edit3 className="w-4 h-4" />
          <span>Edit Materi Organisasi</span>
        </button>
      </div>

      {/* Subtabs selector */}
      <div className="bg-gray-100 p-1.5 rounded-xl flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        {[
          { id: 'profil', label: 'Profil & Sejarah' },
          { id: 'adart', label: 'AD / ART' },
          { id: 'struktur', label: 'Struktur Organisasi' },
          { id: 'dewan', label: 'Vidyaka Sabha' },
          { id: 'himne', label: 'Himne WALUBI' },
          { id: 'sekretariat', label: 'Tim Sekretariat' }
        ].map((sub) => (
          <button
            key={sub.id}
            onClick={() => setEditingOrgSection(sub.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-colors cursor-pointer ${
              editingOrgSection === sub.id
                ? 'bg-white text-red-600 shadow-xs'
                : 'text-gray-600 hover:bg-white/50'
            }`}
          >
            {sub.label}
          </button>
        ))}
      </div>

      {/* Subtab content preview */}
      <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200 text-xs space-y-4">
        {editingOrgSection === 'profil' && (
          <div className="space-y-3">
            <h4 className="font-black text-sm text-gray-900">{organizationContent?.profil?.title}</h4>
            <p className="text-gray-700 leading-relaxed font-normal">{organizationContent?.profil?.overview}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-3 bg-white rounded-xl border border-gray-200">
                <span className="font-bold text-red-600 uppercase text-[10px]">Visi</span>
                <p className="mt-1 text-gray-700">{organizationContent?.profil?.vision}</p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-gray-200">
                <span className="font-bold text-red-600 uppercase text-[10px]">Misi ({organizationContent?.profil?.mission?.length || 0})</span>
                <ul className="mt-1 list-disc pl-4 space-y-1 text-gray-700">
                  {organizationContent?.profil?.mission?.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {editingOrgSection === 'adart' && (
          <div className="space-y-3">
            <h4 className="font-black text-sm text-gray-900">{organizationContent?.adart?.title}</h4>
            <div className="space-y-2">
              {organizationContent?.adart?.chapters?.map((ch, i) => (
                <div key={i} className="p-3 bg-white rounded-xl border border-gray-200">
                  <span className="font-bold text-red-600 block">{ch.chapter}</span>
                  <p className="text-gray-600 mt-0.5">{ch.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {editingOrgSection === 'struktur' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-black text-sm text-gray-900">{organizationContent?.struktur?.title}</h4>
                <p className="text-xs text-gray-500">{organizationContent?.struktur?.subtitle}</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                Masa Bakti 2025 - 2030
              </span>
            </div>

            {/* Pimpinan Inti */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 block">Pimpinan Inti DPP WALUBI</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {organizationContent?.struktur?.leaders?.map((ldr, i) => (
                  <div key={i} className={`p-3 rounded-xl border ${i === 0 ? 'bg-red-50/70 border-red-200' : 'bg-white border-gray-200'}`}>
                    <span className="text-[10px] font-bold text-red-600 uppercase block">{ldr.role}</span>
                    <h5 className="font-bold text-gray-900 text-xs sm:text-sm mt-0.5">{ldr.name}</h5>
                    {ldr.description && <p className="text-[11px] text-gray-500 mt-1">{ldr.description}</p>}
                  </div>
                ))}
              </div>
            </div>

            {/* Pelaksana Harian Dedicated Block */}
            <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-300 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-amber-900 tracking-wider">
                  Pelaksana Harian DPP WALUBI (Masa Bakti 2025 - 2030)
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400 text-gray-950">
                  Operasional Harian
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 bg-white rounded-xl border border-amber-200">
                  <span className="text-[10px] font-bold text-amber-700 uppercase block">Pelaksana Harian</span>
                  <strong className="text-gray-900 text-sm">Bhikkhu Srivisarn Mitgnam Mahathera</strong>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-teal-200">
                  <span className="text-[10px] font-bold text-teal-700 uppercase block">Wakil Pelaksana Harian</span>
                  <strong className="text-gray-900 text-sm">Jeanne Widjaja</strong>
                </div>
              </div>
            </div>

            {/* 14 Wasekjen */}
            {organizationContent?.struktur?.wasekjen && organizationContent.struktur.wasekjen.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-gray-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
                  14 Wakil Sekretaris Jenderal (Perwakilan 14 Majelis)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {organizationContent.struktur.wasekjen.map((w, wi) => (
                    <div key={wi} className="p-2.5 bg-white rounded-xl border border-gray-200 text-xs flex items-center justify-between gap-1">
                      <div>
                        <span className="text-[10px] text-gray-400 font-bold mr-1.5">#{w.no || wi + 1}</span>
                        <strong className="text-gray-900">{w.name}</strong>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 shrink-0">
                        {w.majelis}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 12 Bidang */}
            {organizationContent?.struktur?.bidang && organizationContent.struktur.bidang.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-gray-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 block">
                  {organizationContent.struktur.bidang.length} Bidang Kerja DPP WALUBI ({organizationContent.struktur.bidang.reduce((sum, b) => sum + (b.members?.length || 0), 0)} Anggota)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {organizationContent.struktur.bidang.map((b, bi) => (
                    <div key={bi} className="p-2.5 bg-white rounded-xl border border-gray-200 text-xs space-y-1">
                      <div className="flex items-center justify-between font-bold text-gray-900">
                        <span>Bidang {b.number}: {b.shortName}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                          {b.members?.length || 0} org
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 line-clamp-1">{b.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {editingOrgSection === 'dewan' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-black text-sm text-gray-900">{organizationContent?.dewan?.title}</h4>
                <p className="text-xs text-gray-500">{organizationContent?.dewan?.subtitle || 'Masa Bakti 2025 - 2030'}</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-purple-300">
                Vidyaka Sabha
              </span>
            </div>

            {/* Vidyaka Sabha */}
            {organizationContent?.dewan?.vidyakaSabha && organizationContent.dewan.vidyakaSabha.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
                  Vidyaka Sabha ({organizationContent.dewan.vidyakaSabha.length} Tokoh Rohaniwan)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {organizationContent.dewan.vidyakaSabha.map((m, mi) => (
                    <div key={mi} className="p-2.5 bg-white rounded-xl border border-gray-200 text-xs flex items-center justify-between">
                      <div className="truncate pr-2">
                        <span className="text-[10px] text-gray-400 font-bold mr-1">#{m.no || mi + 1}</span>
                        <strong className="text-gray-900">{m.name}</strong>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 shrink-0">
                        {m.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Kehormatan */}
            {organizationContent?.dewan?.kehormatan && organizationContent.dewan.kehormatan.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-gray-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">
                  Dewan Kehormatan ({organizationContent.dewan.kehormatan.length} Tokoh)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {organizationContent.dewan.kehormatan.map((item, ki) => (
                    <div key={ki} className="p-2.5 bg-white rounded-xl border border-gray-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-gray-400 font-bold">#{item.no || ki + 1}</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-50 text-purple-800 border border-purple-200">
                          {item.majelis}
                        </span>
                      </div>
                      <div className="font-bold text-gray-900 truncate">{item.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pengawas */}
            {organizationContent?.dewan?.pengawas && organizationContent.dewan.pengawas.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-gray-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block">
                  Dewan Pengawas ({organizationContent.dewan.pengawas.length} Tokoh)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                  {organizationContent.dewan.pengawas.map((item, pi) => (
                    <div key={pi} className="p-2.5 bg-white rounded-xl border border-gray-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-gray-400 font-bold">#{item.no || pi + 1}</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                          {item.majelis}
                        </span>
                      </div>
                      <div className="font-bold text-gray-900 truncate">{item.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Penyantun */}
            {organizationContent?.dewan?.penyantun && organizationContent.dewan.penyantun.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-gray-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block">
                  Dewan Penyantun ({organizationContent.dewan.penyantun.length} Ketua Umum Majelis)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {organizationContent.dewan.penyantun.map((item, pyi) => (
                    <div key={pyi} className="p-2.5 bg-white rounded-xl border border-gray-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-gray-400 font-bold">#{item.no || pyi + 1}</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200">
                          {item.majelis}
                        </span>
                      </div>
                      <div className="font-bold text-gray-900 truncate">{item.title}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {editingOrgSection === 'himne' && (
          <div className="space-y-3 text-center">
            <h4 className="font-black text-base text-gray-900">{organizationContent?.himne?.title}</h4>
            <p className="text-xs text-gray-500">{organizationContent?.himne?.composer}</p>
            {organizationContent?.himne?.audioUrl && (
              <div className="max-w-md mx-auto my-3 p-3 bg-white rounded-xl border border-amber-200 shadow-2xs space-y-1.5 text-left">
                <span className="text-[10px] font-bold text-gray-600 uppercase flex items-center gap-1">
                  🎵 Rekaman Audio Himne:
                </span>
                <audio controls src={organizationContent.himne.audioUrl} className="w-full h-9 rounded-lg" />
              </div>
            )}
            <div className="max-w-md mx-auto space-y-3 pt-2">
              {organizationContent?.himne?.stanzas?.map((stz, i) => (
                <p key={i} className="whitespace-pre-line bg-white p-3 rounded-xl border border-gray-200">
                  {stz}
                </p>
              ))}
            </div>
          </div>
        )}

        {editingOrgSection === 'sekretariat' && (
          <div className="space-y-3">
            <h4 className="font-black text-sm text-gray-900">{organizationContent?.sekretariat?.title || 'Tim Sekretariat Jenderal DPP WALUBI'}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {(organizationContent?.sekretariat?.staff || [])
                .filter(stf => !((stf?.name || '').toLowerCase().includes('sim hoat')))
                .map((stf, i) => (
                  <div key={i} className="p-3 bg-white rounded-2xl border border-gray-200 flex items-center gap-3 shadow-2xs">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 border border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                      {stf.photo ? (
                        <img src={stf.photo} alt={stf.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs font-black text-gray-500">{stf.name?.slice(0, 2).toUpperCase() || 'ST'}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-gray-900 text-xs block truncate">{stf.name}</span>
                      <span className="text-[10px] font-semibold text-red-600 block">{stf.role}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
