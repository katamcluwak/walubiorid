import React from 'react';
import {
  HeartHandshake,
  Search,
  Phone,
  Mail,
  MessageCircle,
  Trash2
} from 'lucide-react';

export default function AspirationsTab({
  unreadAspirationsCount,
  aspirationSearch,
  setAspirationSearch,
  aspirationStatusFilter,
  setAspirationStatusFilter,
  aspirationTargetFilter,
  setAspirationTargetFilter,
  dpdAccounts,
  majelisAccounts,
  aspirations,
  updateAspirationStatus,
  deleteAspiration
}) {
  const filtered = (aspirations || []).filter(item => {
    if (!item) return false;
    const q = (aspirationSearch || '').trim().toLowerCase();
    const matchQuery = !q ||
      (item.name || '').toLowerCase().includes(q) ||
      (item.phone || '').toLowerCase().includes(q) ||
      (item.email || '').toLowerCase().includes(q) ||
      (item.message || '').toLowerCase().includes(q) ||
      (item.category || '').toLowerCase().includes(q);
    const matchStatus = aspirationStatusFilter === 'Semua' || item.status === aspirationStatusFilter;
    const matchTarget = aspirationTargetFilter === 'Semua' || item.target === aspirationTargetFilter;
    return matchQuery && matchStatus && matchTarget;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white rounded-3xl border border-gray-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase bg-red-100 text-red-800">
              Pusat Pelayanan Umat
            </span>
            <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-red-600" />
              <span>Kotak Masuk Aspirasi & Pesan Umat</span>
            </h3>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Daftar pertanyaan, permohonan baksos, informasi vihara, dan aspirasi umat se-Indonesia yang masuk melalui formulir resmi website.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold text-xs flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse"></span>
            <span>{unreadAspirationsCount} Belum Dibaca</span>
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 bg-white rounded-2xl border border-gray-200 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama, no. HP, atau kata kunci pesan..."
              value={aspirationSearch}
              onChange={(e) => setAspirationSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={aspirationStatusFilter}
              onChange={(e) => setAspirationStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-semibold"
            >
              <option value="Semua">Semua Status</option>
              <option value="unread">Belum Dibaca</option>
              <option value="in-progress">Sedang Diproses</option>
              <option value="resolved">Selesai Ditindaklanjuti</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={aspirationTargetFilter}
              onChange={(e) => setAspirationTargetFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-semibold"
            >
              <option value="Semua">Semua Tujuan</option>
              <option value="DPP WALUBI Pusat">DPP WALUBI Pusat (Nasional)</option>
              <optgroup label="DPD Provinsi">
                {dpdAccounts?.map(d => (
                  <option key={d.id} value={`DPD WALUBI ${d.province}`}>{d.province}</option>
                ))}
              </optgroup>
              <optgroup label="14 Majelis Agama Buddha">
                {(majelisAccounts && majelisAccounts.length > 0 ? majelisAccounts : []).map(m => (
                  <option key={m.id} value={m.name}>{m.code} - {m.name}</option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>
      </div>

      {/* Aspirations List */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-200 space-y-3">
          <HeartHandshake className="w-10 h-10 text-gray-300 mx-auto" />
          <h4 className="font-bold text-sm text-gray-700">Tidak ada pesan yang sesuai filter</h4>
          <p className="text-xs text-gray-400">Pesan baru dari umat akan otomatis muncul di halaman ini.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const cleanPhone = (item.phone || '').replace(/[^0-9]/g, '');
            const waFormattedPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone;
            const waReplyLink = `https://api.whatsapp.com/send?phone=${waFormattedPhone}&text=${encodeURIComponent(`Namo Buddhaya ${item.name}, salam dari DPP WALUBI terkait pesan Anda mengenai "${item.category}". `)}`;

            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl bg-white border transition-all shadow-2xs space-y-3 ${
                  item.status === 'unread' ? 'border-rose-300 ring-2 ring-rose-50' : 'border-gray-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center font-bold text-sm shrink-0">
                      {item.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-sm text-gray-900">{item.name}</h4>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700">
                          {item.category}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-0.5">
                        <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                          <Phone className="w-3 h-3" />
                          <span>{item.phone}</span>
                        </span>
                        {item.email && (
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            <span>{item.email}</span>
                          </span>
                        )}
                        <span>•</span>
                        <span className="text-[11px] text-gray-400">
                          {item.createdAt ? new Date(item.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      item.status === 'unread'
                        ? 'bg-rose-100 text-rose-800 border border-rose-200'
                        : item.status === 'in-progress'
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}>
                      {item.status === 'unread' ? 'Belum Dibaca' : item.status === 'in-progress' ? 'Sedang Diproses' : 'Selesai'}
                    </span>
                  </div>
                </div>

                {/* Destination Badge & Message */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-gray-500 flex items-center gap-1">
                    <span>Tujuan Aspirasi:</span>
                    <span className="font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">{item.target}</span>
                  </div>
                  <p className="text-xs text-gray-800 leading-relaxed bg-gray-50 p-3.5 rounded-xl border border-gray-100 whitespace-pre-wrap">
                    {item.message}
                  </p>
                </div>

                {/* Actions Toolbar */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 text-xs">
                  <div className="flex items-center gap-2">
                    <a
                      href={waReplyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold transition-all shadow-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-current" />
                      <span>Balas via WhatsApp</span>
                    </a>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.status !== 'in-progress' && (
                      <button
                        onClick={() => updateAspirationStatus(item.id, 'in-progress')}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold cursor-pointer transition-colors"
                      >
                        Tandai Diproses
                      </button>
                    )}
                    {item.status !== 'resolved' && (
                      <button
                        onClick={() => updateAspirationStatus(item.id, 'resolved')}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold cursor-pointer transition-colors"
                      >
                        Tandai Selesai
                      </button>
                    )}
                    {item.status !== 'unread' && (
                      <button
                        onClick={() => updateAspirationStatus(item.id, 'unread')}
                        className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold cursor-pointer transition-colors"
                      >
                        Tandai Belum Dibaca
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (confirm('Hapus pesan aspirasi ini?')) {
                          deleteAspiration(item.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Hapus pesan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
