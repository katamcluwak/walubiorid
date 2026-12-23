import React, { useEffect } from 'react';
import { ShieldCheck, X, FileText, CheckCircle2 } from 'lucide-react';

export default function PrivacyPolicyModal({ isOpen, onClose }) {
  // Tutup dengan tombol Escape & kunci scroll latar belakang saat modal aktif
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 md:p-6 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-policy-title"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col my-auto max-h-[90vh] sm:max-h-[85vh] overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header - Tetap Diam di Atas (Sticky & Shrink-0) */}
        <div className="sticky top-0 z-20 shrink-0 px-5 py-4 sm:px-6 sm:py-5 bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-950 text-white flex items-center justify-between border-b border-blue-950/40 shadow-sm">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-300 shrink-0 shadow-inner">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-amber-300 block truncate">
                Pernyataan Resmi Regulasi
              </span>
              <h2 id="privacy-policy-title" className="text-base sm:text-lg font-black truncate">
                Kebijakan Privasi & Pelindungan Data (UU PDP)
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
            aria-label="Tutup Kebijakan Privasi"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body (min-h-0 flex-1 memastikan scrolling proporsional) */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-7 space-y-5 text-xs sm:text-sm text-gray-700 leading-relaxed font-normal">
          
          <div className="p-4 rounded-2xl bg-blue-50/90 border border-blue-200/90 flex items-start gap-3 text-blue-950">
            <FileText className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <strong>Kepatuhan UU No. 27 Tahun 2022 (UU PDP):</strong> Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (DPP WALUBI) berkomitmen penuh melindungi hak privasi, integritas, dan keamanan data pribadi seluruh umat, pengurus DPD, dan majelis anggota se-Indonesia.
            </div>
          </div>

          <section className="space-y-2">
            <h3 className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
              <span className="w-1.5 h-4 rounded-full bg-red-600 inline-block"></span>
              <span>1. Data Pribadi yang Kami Kumpulkan</span>
            </h3>
            <p>
              Kami hanya mengumpulkan data pribadi yang diserahkan secara sukarela oleh pengguna portal melalui fitur pelayanan yang tersedia:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-gray-600 text-xs sm:text-xs">
              <li><strong>Formulir Aspirasi & Konsultasi Umat:</strong> Nama lengkap, nomor WhatsApp/telepon aktif, alamat email, kategori pelayanan, serta isi pesan.</li>
              <li><strong>Manajemen Pengurus DPD & Majelis:</strong> Nama pengurus, akun perwakilan daerah, alamat sekretariat, dan kontak pelayanan resmi.</li>
              <li><strong>Data Teknis Otomatis:</strong> Alamat IP terenkripsi, jenis peramban (*browser*), dan waktu akses untuk keperluan integritas keamanan dan mitigasi serangan siber.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
              <span className="w-1.5 h-4 rounded-full bg-red-600 inline-block"></span>
              <span>2. Tujuan Pemrosesan Data Pribadi</span>
            </h3>
            <p>Data pribadi yang dikumpulkan digunakan semata-mata untuk tujuan kelembagaan:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-gray-600 text-xs sm:text-xs">
              <li>Merespons, memproses, dan menindaklanjuti pertanyaan atau permohonan keagamaan umat.</li>
              <li>Menghubungkan umat dengan vihara, cetiya, atau pengurus DPD/Majelis terkait di daerah terdekat.</li>
              <li>Mendistribusikan warta berkala, buletin digital, dan buku panduan resmi Waisak Nasional.</li>
              <li>Memelihara keandalan dan keamanan operasional portal resmi walubi.or.id.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
              <span className="w-1.5 h-4 rounded-full bg-red-600 inline-block"></span>
              <span>3. Kerahasiaan & Keamanan Data</span>
            </h3>
            <p>
              DPP WALUBI <strong>tidak pernah dan tidak akan pernah menjual, menyewakan, atau memperdagangkan</strong> data pribadi umat kepada pihak ketiga komersial mana pun. Seluruh transmisi data pada portal ini dilindungi dengan enkripsi protokol HTTPS standar perbankan serta penyimpanan berkas yang aman.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
              <span className="w-1.5 h-4 rounded-full bg-red-600 inline-block"></span>
              <span>4. Hak-Hak Pemilik Data Pribadi</span>
            </h3>
            <p>Sesuai ketentuan UU Pelindungan Data Pribadi (UU PDP), Anda berhak untuk:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-gray-600 text-xs sm:text-xs">
              <li>Meminta konfirmasi atau salinan data riwayat pesan Anda yang tersimpan di sistem kami.</li>
              <li>Mengajukan koreksi atau pembaruan atas data pribadi yang belum akurat.</li>
              <li>Meminta penghapusan data kontak atau aspirasi Anda dari basis data kami kapan saja.</li>
            </ul>
          </section>

          <section className="space-y-2 p-4 sm:p-5 rounded-2xl bg-gray-50 border border-gray-200">
            <h3 className="text-xs font-bold text-gray-900">Kontak Petugas Pelindungan Data (DPO / Sekretariat):</h3>
            <p className="text-gray-600 text-[11px] sm:text-xs leading-relaxed">
              Dewan Pengurus Pusat WALUBI<br />
              Gedung BERCA Lantai 2, Jl. Abdul Muis No.62 Jakarta Pusat - DKI Jakarta 10160<br />
              Telepon: +62 21 - 3518801 • Surel: <a href="mailto:dpp@walubi.or.id" className="text-blue-600 font-bold hover:underline">dpp@walubi.or.id</a>
            </p>
          </section>

        </div>

        {/* Footer - Tetap Diam di Bawah (Sticky & Shrink-0) */}
        <div className="sticky bottom-0 z-20 shrink-0 px-5 py-3.5 sm:px-6 sm:py-4 bg-gray-50 border-t border-gray-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3 shadow-2xs">
          <span className="text-[10px] sm:text-[11px] text-gray-400 font-medium text-center sm:text-left">
            Berlaku efektif sejak 2026 • Versi Resmi 1.0 (UU PDP No. 27/2022)
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Saya Memahami & Setuju</span>
          </button>
        </div>

      </div>
    </div>
  );
}
