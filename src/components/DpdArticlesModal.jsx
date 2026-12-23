import React from 'react';
import { X, Newspaper, Calendar, ArrowRight, Sparkles, MapPin, ExternalLink } from 'lucide-react';

export default function DpdArticlesModal({
  isOpen,
  onClose,
  dpd,
  articles = [],
  onNavigateArticle,
  onOpenUpload
}) {
  if (!isOpen || !dpd) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-3xl w-full bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
      >
        {/* Header Modal */}
        <div className="bg-gradient-to-r from-[#163a83] via-[#1a4499] to-[#0f2352] text-white p-5 sm:p-6 relative">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-md bg-red-600 text-[10px] font-black uppercase tracking-wider text-white">
              Warta Daerah
            </span>
            <span className="text-xs text-blue-200 font-semibold flex items-center gap-1">
              <MapPin className="w-3 h-3 text-amber-300" />
              <span>{dpd.location}</span>
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Warta & Kegiatan DPD WALUBI {dpd.province}
          </h2>
          <p className="text-xs text-blue-100 mt-1 line-clamp-1">
            Ketua: <strong>{dpd.leader}</strong> • {articles.length} publikasi warta kegiatan terdata
          </p>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {articles.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
                <Newspaper className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-gray-800">
                Belum Ada Warta Khusus untuk {dpd.province}
              </h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                Publikasi kegiatan bakti sosial, waisak, dan konsolidasi kepengurusan DPD {dpd.province} dapat dikirimkan oleh pengurus DPD resmi.
              </p>
              {onOpenUpload && (
                <div className="pt-2">
                  <button
                    onClick={() => {
                      onClose();
                      onOpenUpload(dpd.province);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                  >
                    <span>+ Kirim Warta Kegiatan {dpd.province}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {articles.map((art) => (
                <div
                  key={`dpd-art-${art.id}`}
                  className="p-4 rounded-2xl border border-gray-200 hover:border-red-300 hover:shadow-md transition-all flex flex-col sm:flex-row items-start gap-4 group bg-white"
                >
                  {art.image && (
                    <div className="w-full sm:w-36 h-28 shrink-0 rounded-xl overflow-hidden bg-gray-100 border border-gray-200/80 relative">
                      <img
                        src={art.image}
                        alt={art.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2 text-[10px] text-gray-500 font-semibold">
                      <Calendar className="w-3 h-3 text-red-600" />
                      <span>{art.date || art.isoDate?.slice(0, 10)}</span>
                      <span>•</span>
                      <span className="text-red-700 font-bold bg-red-50 px-1.5 py-0.5 rounded">
                        {art.category || 'Warta DPD'}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-gray-900 group-hover:text-red-600 transition-colors line-clamp-2">
                      {art.title}
                    </h4>

                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                      {art.excerpt}
                    </p>

                    <div className="pt-1">
                      <button
                        onClick={() => {
                          onClose();
                          if (onNavigateArticle) onNavigateArticle(art.slug || art.id);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-black text-red-600 hover:text-red-700 transition-colors cursor-pointer group/btn"
                      >
                        <span>Baca Warta Lengkap</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span>Portal Warta Resmi DPP & DPD WALUBI</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-xs transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
