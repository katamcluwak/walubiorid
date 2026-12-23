import React from 'react';

export default function StatsTab({
  statsForm,
  setStatsForm,
  handleStatsSave
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      <div>
        <h3 className="text-lg font-black text-gray-900">
          Pengaturan Angka Capaian & Statistik Nasional
        </h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Ubah 4 metrik capaian yang tampil di atas pita logo majelis pada halaman utama
        </p>
      </div>

      <form onSubmit={handleStatsSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {statsForm.map((st, idx) => (
            <div key={`stat-edit-${idx}`} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3">
              <span className="text-xs font-bold text-red-600 uppercase">Metrik #{idx + 1}</span>
              
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-600">Nilai / Angka Besar</label>
                <input
                  type="text"
                  required
                  value={st.value}
                  onChange={(e) => {
                    const copy = [...statsForm];
                    copy[idx].value = e.target.value;
                    setStatsForm(copy);
                  }}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg font-bold text-blue-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-600">Label Utama</label>
                <input
                  type="text"
                  required
                  value={st.label}
                  onChange={(e) => {
                    const copy = [...statsForm];
                    copy[idx].label = e.target.value;
                    setStatsForm(copy);
                  }}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-600">Keterangan Subteks</label>
                <input
                  type="text"
                  value={st.desc}
                  onChange={(e) => {
                    const copy = [...statsForm];
                    copy[idx].desc = e.target.value;
                    setStatsForm(copy);
                  }}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg text-gray-500"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
          >
            Simpan Angka Capaian
          </button>
        </div>
      </form>
    </div>
  );
}
