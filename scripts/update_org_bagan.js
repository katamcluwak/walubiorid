import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const orgPagePath = path.join(rootDir, 'src/pages/OrganizationPage.jsx');
let content = fs.readFileSync(orgPagePath, 'utf8');

const targetStart = `{/* Tree Diagram Container */}`;
const targetEnd = `{/* ============================================================== */}\n            {/* VIEW MODE 2: TAMPILAN KARTU LENGKAP (CARD VIEW)               */}`;

const startIndex = content.indexOf(targetStart);
const endIndex = content.indexOf(targetEnd);

if (startIndex === -1 || endIndex === -1) {
  console.error('Target not found!', { startIndex, endIndex });
  process.exit(1);
}

const replacement = `{/* Tree Diagram Container */}
                <div className="overflow-x-auto p-4 sm:p-8 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/40 rounded-3xl border border-gray-200 shadow-xs">
                  <div className="min-w-[880px] xl:min-w-[1040px] max-w-7xl mx-auto flex flex-col items-center space-y-6">

                    {/* Official Diagram Header Banner */}
                    <div className="text-center space-y-1 pb-1">
                      <h3 className="text-xl sm:text-2xl font-black text-blue-900 tracking-wide uppercase">
                        STRUKTUR ORGANISASI DPP WALUBI
                      </h3>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                        MASA BAKTI 2025-2030 <span className="font-normal text-gray-300">|</span> Berdasarkan AD/ART dan Profil DPP WALUBI
                      </p>
                    </div>

                    {/* ======================================================== */}
                    {/* BAGIAN 1: PERANGKAT ORGANISASI WALUBI (4 KOTAK HORIZONTAL) */}
                    {/* ======================================================== */}
                    <div className="w-full space-y-2">
                      <div className="text-center">
                        <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-blue-900">
                          PERANGKAT ORGANISASI WALUBI
                        </h4>
                        <p className="text-[11px] text-gray-500 font-medium">
                          Unsur pembinaan, pertimbangan, kehormatan, dan pengawasan — bukan garis komando pelaksana
                        </p>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                        {/* 1. Vidyaka Sabha (Gold/Amber) */}
                        <div className="p-4 bg-white rounded-2xl border-2 border-amber-400 text-center shadow-2xs hover:border-amber-500 transition-all">
                          <span className="text-[11px] font-black uppercase tracking-wider text-amber-600 block">
                            VIDYAKA SABHA
                          </span>
                          <div className="font-extrabold text-gray-900 text-sm sm:text-base mt-1">
                            {vidyakaSabhaList.length || 20} tokoh rohaniwan
                          </div>
                          <span className="text-[10px] text-gray-500 block mt-0.5">
                            Dewan Sangha dan Rohaniwan
                          </span>
                        </div>

                        {/* 2. Dewan Kehormatan (Purple) */}
                        <div className="p-4 bg-white rounded-2xl border-2 border-purple-400 text-center shadow-2xs hover:border-purple-500 transition-all">
                          <span className="text-[11px] font-black uppercase tracking-wider text-purple-600 block">
                            DEWAN KEHORMATAN
                          </span>
                          <div className="font-extrabold text-gray-900 text-sm sm:text-base mt-1">
                            {kehormatanList.length || 8} tokoh luhur
                          </div>
                          <span className="text-[10px] text-gray-500 block mt-0.5">
                            Pandangan dan nasihat Dharma Negara
                          </span>
                        </div>

                        {/* 3. Dewan Pengawas (Sky Blue) */}
                        <div className="p-4 bg-white rounded-2xl border-2 border-sky-400 text-center shadow-2xs hover:border-sky-500 transition-all">
                          <span className="text-[11px] font-black uppercase tracking-wider text-sky-600 block">
                            DEWAN PENGAWAS
                          </span>
                          <div className="font-extrabold text-gray-900 text-sm sm:text-base mt-1">
                            {pengawasList.length || 5} tokoh pengawas
                          </div>
                          <span className="text-[10px] text-gray-500 block mt-0.5">
                            Pengawasan dan nasihat kepada pengurus
                          </span>
                        </div>

                        {/* 4. Dewan Penyantun (Rose/Pink) */}
                        <div className="p-4 bg-white rounded-2xl border-2 border-rose-400 text-center shadow-2xs hover:border-rose-500 transition-all">
                          <span className="text-[11px] font-black uppercase tracking-wider text-rose-600 block">
                            DEWAN PENYANTUN
                          </span>
                          <div className="font-extrabold text-gray-900 text-sm sm:text-base mt-1">
                            {penyantunList.length || 14} Ketua Umum DPP
                          </div>
                          <span className="text-[10px] text-gray-500 block mt-0.5">
                            Dukungan dan pertimbangan strategis
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Connector Line 1 */}
                    <div className="w-0.5 h-6 bg-rose-300"></div>

                    {/* ======================================================== */}
                    {/* BAGIAN 2: DEWAN PENGURUS PUSAT (DPP) WALUBI               */}
                    {/* ======================================================== */}
                    <div className="w-full space-y-3">
                      <div className="text-center">
                        <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-red-600">
                          DEWAN PENGURUS PUSAT (DPP) WALUBI
                        </h4>
                        <p className="text-[11px] text-gray-500 font-medium">
                          Unsur pimpinan dan pelaksana organisasi
                        </p>
                      </div>

                      {/* Ketua Umum (Solid Red Box) */}
                      <div className="w-full max-w-2xl mx-auto p-4 sm:p-5 rounded-2xl bg-[#d91d24] text-white text-center shadow-md space-y-1">
                        <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-white/90 block">
                          KETUA UMUM
                        </span>
                        <h4 className="font-black text-lg sm:text-2xl text-white tracking-tight">
                          {ketum.name || 'Dr. (H.C.) Dra. S. Hartati Murdaya'}
                        </h4>
                      </div>

                      {/* Connector Line between Ketum and Waketum */}
                      <div className="w-0.5 h-4 bg-red-400 mx-auto"></div>

                      {/* Wakil Ketua Umum (Solid Blue Box) */}
                      <div className="w-full max-w-xl mx-auto p-3 sm:p-4 rounded-2xl bg-[#2563eb] text-white text-center shadow-md space-y-1">
                        <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-white/90 block">
                          WAKIL KETUA UMUM
                        </span>
                        <h4 className="font-bold text-sm sm:text-base text-white tracking-tight">
                          {waketum.name || 'Karuna Murdaya, B.Sc., M.C.P.'}
                        </h4>
                      </div>
                    </div>

                    {/* Connector Line from Waketum down to 3 Main Pillars */}
                    <div className="w-0.5 h-6 bg-blue-400 mx-auto"></div>

                    {/* ======================================================== */}
                    {/* 3 PILAR PELAKSANA: PELAKSANA HARIAN | SEKJEN | BENDUM    */}
                    {/* ======================================================== */}
                    <div className="w-full relative">
                      {/* Horizontal tree branch connecting Pillar 1, 2, and 3 */}
                      <div className="hidden lg:block absolute top-0 left-[16.6%] right-[16.6%] h-0.5 bg-blue-300"></div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 w-full pt-2 items-stretch">

                        {/* ────────────────────────────────────────────────────── */}
                        {/* PILAR 1 (KIRI, col-span-3): PELAKSANA HARIAN           */}
                        {/* ────────────────────────────────────────────────────── */}
                        <div className="lg:col-span-3 flex flex-col">
                          <div className="w-0.5 h-3 bg-blue-300 mx-auto -mt-2 mb-0 hidden lg:block"></div>
                          <div className="bg-white rounded-2xl border-2 border-amber-300 p-4 sm:p-5 text-center shadow-2xs flex flex-col justify-between h-full space-y-4 hover:border-amber-400 transition-all">
                            <div>
                              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider inline-block mx-auto border border-amber-200">
                                PELAKSANA HARIAN
                              </span>
                              <h4 className="font-black text-xs sm:text-sm text-gray-900 mt-4 leading-snug">
                                {pelaksanaHarian.name || 'Bhikkhu Srivisarn Mitngam Mahathera'}
                              </h4>
                            </div>

                            <div className="pt-3 border-t border-amber-100 space-y-1">
                              <span className="text-emerald-700 text-[10px] font-black uppercase tracking-wider block">
                                WAKIL PELAKSANA HARIAN
                              </span>
                              <h5 className="font-black text-xs text-gray-900 leading-snug">
                                {wakilPelaksanaHarian.name || 'Jeanne Widjaja'}
                              </h5>
                              <p className="text-[10px] text-gray-500 font-medium">
                                Koordinasi kerja lintas bidang
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* ────────────────────────────────────────────────────── */}
                        {/* PILAR 2 (TENGAH, col-span-6): SEKRETARIS JENDERAL      */}
                        {/* ────────────────────────────────────────────────────── */}
                        <div className="lg:col-span-6 flex flex-col">
                          <div className="w-0.5 h-3 bg-blue-300 mx-auto -mt-2 mb-0 hidden lg:block"></div>
                          <div className="bg-white rounded-2xl border-2 border-blue-300 p-4 sm:p-5 text-center shadow-2xs h-full flex flex-col justify-between hover:border-blue-400 transition-all">
                            <div>
                              <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-[10px] font-black uppercase tracking-wider inline-block mx-auto border border-blue-200">
                                SEKRETARIS JENDERAL
                              </span>
                              <h4 className="font-black text-xs sm:text-sm text-gray-900 mt-2.5 mb-2 leading-snug">
                                {sekjen.name || 'YM. Bhikkhu Kamsai Sumano Mahathera'}
                              </h4>
                            </div>

                            <div className="border-b border-blue-100 my-2"></div>

                            <div>
                              <span className="text-blue-700 text-[10px] font-black uppercase tracking-wider block mb-3">
                                WAKIL SEKRETARIS JENDERAL
                              </span>

                              {/* 2 Sub-Kolom Daftar Wasekjen dengan Bullet Biru Sesuai Bagan */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-2 text-left">
                                {/* Sub-Kolom 1 (Kiri 7 Nama) */}
                                <div className="space-y-1.5">
                                  {wasekjenCol1.map((w, idx) => (
                                    <div key={\`w-col1-\${idx}\`} className="flex items-start gap-1.5 text-[10px] sm:text-[11px] leading-snug">
                                      <span className="text-blue-600 font-black shrink-0">•</span>
                                      <div>
                                        <span className="font-bold text-gray-900">{w.name}</span>
                                        <span className="text-gray-500 font-normal"> — {w.majelis}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                {/* Sub-Kolom 2 (Kanan 7 Nama) */}
                                <div className="space-y-1.5">
                                  {wasekjenCol2.map((w, idx) => (
                                    <div key={\`w-col2-\${idx}\`} className="flex items-start gap-1.5 text-[10px] sm:text-[11px] leading-snug">
                                      <span className="text-blue-600 font-black shrink-0">•</span>
                                      <div>
                                        <span className="font-bold text-gray-900">{w.name}</span>
                                        <span className="text-gray-500 font-normal"> — {w.majelis}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* ────────────────────────────────────────────────────── */}
                        {/* PILAR 3 (KANAN, col-span-3): BENDAHARA UMUM            */}
                        {/* ────────────────────────────────────────────────────── */}
                        <div className="lg:col-span-3 flex flex-col">
                          <div className="w-0.5 h-3 bg-blue-300 mx-auto -mt-2 mb-0 hidden lg:block"></div>
                          <div className="bg-white rounded-2xl border-2 border-emerald-300 p-4 sm:p-5 text-center shadow-2xs flex flex-col justify-between h-full space-y-4 hover:border-emerald-400 transition-all">
                            <div>
                              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase tracking-wider inline-block mx-auto border border-emerald-200">
                                BENDAHARA UMUM
                              </span>
                              <h4 className="font-black text-xs sm:text-sm text-gray-900 mt-2.5 leading-snug">
                                {bendum.name || 'Kenneth Suhadi Purnama, S.E., M.M.'}
                              </h4>
                              <span className="text-[10px] font-bold text-gray-700 block mt-0.5">
                                (MAJUBUTHI)
                              </span>
                            </div>

                            <div className="pt-3 border-t border-emerald-100 space-y-1.5">
                              <span className="text-emerald-700 text-[10px] font-black uppercase tracking-wider block">
                                WAKIL BENDAHARA UMUM
                              </span>
                              <div className="space-y-1">
                                <div className="font-bold text-[11px] text-gray-900 leading-tight">
                                  Basli Kho, S.E. (PALPUNG)
                                </div>
                                <div className="font-bold text-[11px] text-gray-900 leading-tight">
                                  Mellyana Handoko (PALPUNG)
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Connector Line down to 12 Koordinator Bidang */}
                    <div className="w-0.5 h-6 bg-emerald-400 mx-auto my-1"></div>

                    {/* ======================================================== */}
                    {/* BAGIAN 3: KOORDINATOR BIDANG DPP WALUBI (4x3 GRID)      */}
                    {/* ======================================================== */}
                    <div className="w-full space-y-3 pt-1">
                      <div className="text-center">
                        <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-emerald-700">
                          KOORDINATOR BIDANG DPP WALUBI
                        </h4>
                        <p className="text-[11px] text-gray-500 font-medium">
                          12 bidang sebagai unsur pelaksana program kerja DPP — tidak berada di bawah Bendahara Umum
                        </p>
                      </div>

                      {/* 12 Bidang dalam Kisi 4 Kolom x 3 Baris Sesuai Bagan Resmi */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 w-full">
                        {bidangList.map((b) => {
                          const isOpen = Boolean(expandedBranches[b.id]);
                          const displayTitle = BIDANG_OFFICIAL_TITLES[b.number] || b.shortName || b.title;
                          return (
                            <div
                              key={b.id}
                              className={\`rounded-xl border transition-all \${
                                isOpen
                                  ? 'bg-emerald-50/50 border-emerald-500 shadow-sm ring-1 ring-emerald-400'
                                  : 'bg-white border-emerald-300 hover:border-emerald-500 shadow-2xs hover:shadow-xs'
                              }\`}
                            >
                              <div
                                onClick={() => toggleBranch(b.id)}
                                className="p-2.5 sm:p-3 flex items-center justify-between cursor-pointer select-none gap-2 min-h-[56px]"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="text-[10px] sm:text-[11px] font-black text-emerald-700 uppercase shrink-0">
                                    BIDANG {b.number}
                                  </span>
                                  <span className="text-[10px] sm:text-[11px] font-medium text-gray-800 leading-tight line-clamp-2" title={displayTitle}>
                                    {displayTitle}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  className="p-1 rounded bg-gray-50 text-gray-400 hover:bg-emerald-100 hover:text-emerald-700 transition-colors shrink-0"
                                  aria-label={\`Toggle Bidang \${b.number}\`}
                                >
                                  {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                </button>
                              </div>

                              {/* Expanded Branch: Personil Anggota Bidang */}
                              {isOpen && (
                                <div className="px-3 pb-3 pt-1 border-t border-emerald-100 space-y-1.5 animate-in fade-in duration-200">
                                  <div className="flex items-center justify-between text-[10px] text-gray-500 font-semibold mb-1">
                                    <span>{b.members?.length || 0} Personil</span>
                                    <span className="italic truncate pl-2">{b.title}</span>
                                  </div>
                                  <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
                                    {b.members?.map((m, mi) => (
                                      <div
                                        key={mi}
                                        className="p-1.5 rounded-lg bg-white border border-gray-100 flex items-center justify-between text-xs"
                                      >
                                        <div className="truncate pr-2">
                                          <span className="text-[10px] text-gray-400 font-bold mr-1">#{m.no || mi + 1}</span>
                                          <span className="font-bold text-gray-900 text-[11px]">{m.name}</span>
                                        </div>
                                        <span className={\`text-[9px] font-bold px-1.5 py-0.2 rounded-full border shrink-0 \${getMajelisBadgeClass(m.majelis)}\`}>
                                          {m.majelis}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}\n\n            `;

content = content.slice(0, startIndex) + replacement + content.slice(endIndex);
fs.writeFileSync(orgPagePath, content, 'utf8');
console.log('Successfully updated Bagan Struktur Organisasi in OrganizationPage.jsx!');
