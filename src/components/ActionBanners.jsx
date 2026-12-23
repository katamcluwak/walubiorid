import React from 'react';
import { FileText, HeartHandshake, ChevronRight } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export default function ActionBanners({ onOpenOrgModal, onOpenBaksosModal }) {
  const { frontpageSettings, isModuleEnabled } = useAdmin();

  const showOrg = !isModuleEnabled || isModuleEnabled('organisasi');
  const showBaksos = !isModuleEnabled || isModuleEnabled('baksos');

  if (!showOrg && !showBaksos) return null;

  const docTitle = frontpageSettings?.bannerDocTitle || "Dokumen & Regulasi";
  const docSubtitle = frontpageSettings?.bannerDocSubtitle || "AD/ART, SK Kemenag & Panduan Majelis";
  const baksosTitle = frontpageSettings?.bannerBaksosTitle || "Bakti Sosial Kemanusiaan";
  const baksosSubtitle = frontpageSettings?.bannerBaksosSubtitle || "Gotong Royong & Kepedulian Sosial";

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div className={`grid grid-cols-1 ${showOrg && showBaksos ? 'md:grid-cols-2' : ''} gap-5`}>
        
        {/* Left Card: Dokumen & Regulasi (Warm Light Card) */}
        {showOrg && (
          <div
            onClick={() => onOpenOrgModal('adart')}
            className="group cursor-pointer rounded-2xl bg-[#fff5f2] border border-[#fed7cc] p-5 sm:p-6 flex items-center justify-between shadow-xs hover:shadow-md hover:bg-[#ffede8] transition-all duration-200"
          >
            <div className="flex items-center gap-4">
              <div className="w-13 h-13 rounded-2xl bg-[#fed7cc]/80 flex items-center justify-center shrink-0 text-[#c22020] group-hover:scale-105 transition-transform">
                <FileText className="w-7 h-7 stroke-[1.8]" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-gray-900 group-hover:text-red-700 transition-colors">
                  {docTitle}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 font-medium">
                  {docSubtitle}
                </p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-white/80 group-hover:bg-[#c22020] group-hover:text-white flex items-center justify-center text-gray-400 transition-colors shadow-2xs">
              <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        )}

        {/* Right Card: Bakti Sosial Kemanusiaan (Dark Charcoal Card) */}
        {showBaksos && (
          <div
            onClick={onOpenBaksosModal}
            className="group cursor-pointer rounded-2xl bg-[#1e232e] border border-gray-800 p-5 sm:p-6 flex items-center justify-between shadow-xs hover:shadow-md hover:bg-[#252b38] transition-all duration-200 text-white"
          >
            <div className="flex items-center gap-4">
              <div className="w-13 h-13 rounded-2xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center shrink-0 text-amber-400 group-hover:scale-105 transition-transform">
                <HeartHandshake className="w-7 h-7 stroke-[1.8]" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-white group-hover:text-amber-400 transition-colors">
                  {baksosTitle}
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 font-medium">
                  {baksosSubtitle}
                </p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-white/10 group-hover:bg-amber-400 group-hover:text-gray-950 flex items-center justify-center text-gray-300 transition-colors">
              <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
