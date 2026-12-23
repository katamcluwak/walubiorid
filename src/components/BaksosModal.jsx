import React from 'react';
import { X, HeartHandshake, ShieldCheck, Users, MapPin, Activity, Stethoscope } from 'lucide-react';

export default function BaksosModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between gap-4 bg-white sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900">
                Bakti Sosial Kemanusiaan WALUBI
              </h2>
              <p className="text-xs text-gray-500 font-medium">
                Gotong Royong & Kepedulian Sosial Lintas Suku, Agama, dan Ras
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

        {/* Content */}
        <div className="overflow-y-auto p-6 sm:p-8 flex-1 space-y-6 text-sm text-gray-700">
          
          <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 to-red-500/10 border border-amber-200/60 space-y-3">
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">Dedikasi Kemanusiaan</span>
            <h3 className="text-xl font-black text-gray-900">
              Pengabdian Tanpa Sekat Demi Kesejahteraan Rakyat
            </h3>
            <p className="text-gray-600 leading-relaxed font-normal">
              Sejak puluhan tahun, WALUBI melalui Tim Medis Relawan, Majelis-Majelis anggota, dan DPD di seluruh Indonesia konsisten menyelenggarakan pengobatan massal gratis, operasi katarak, operasi bibir sumbing, pembagian kacamata baca, serta bantuan tanggap darurat bencana alam.
            </p>
          </div>

          {/* 3 Main Pillars of Baksos */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-gray-200 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Stethoscope className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Pelayanan Kesehatan</h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                Operasi katarak, cabut gigi, poli umum, pembagian obat-obatan gratis dan kacamata baca bagi puluhan ribu warga.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-gray-200 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Tanggap Darurat Bencana</h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                Penyaluran logistik, pendirian posko dapur umum, dan bantuan recovery bagi korban gempa bumi, banjir, dan erupsi.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-gray-200 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Bantuan Pangan & Sembako</h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                Penyaluran ratusan ribu paket sembako beras, minyak, dan kebutuhan pokok bagi keluarga prasejahtera dan panti asuhan.
              </p>
            </div>
          </div>

          {/* Recent Mission Spotlight */}
          <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
            <h4 className="font-bold text-gray-900 text-sm">Rekam Jejak Kegiatan Terkini:</h4>
            <ul className="space-y-2 text-xs text-gray-600 list-disc pl-4">
              <li><strong>Semarang (Oktober 2026):</strong> Bakti Kesehatan di Pondok Pesantren Putri Bondolan Wetan melayani 1.200 santri & warga sekitar.</li>
              <li><strong>Bandung (September 2026):</strong> Penyaluran 325 kacamata baca dan skrining mata gratis Jambore Kader PKK Kabupaten Bandung.</li>
              <li><strong>Sumba (September 2026):</strong> Moestopo Jelajah Nusantara bersama WALUBI menjangkau 10.151 pasien di pelosok Nusa Tenggara Timur.</li>
              <li><strong>Borobudur (Waisak Nasional):</strong> Pengobatan massal dan operasi katarak gratis bagi lebih dari 5.000 pasien dhuafa setiap tahunnya.</li>
            </ul>
          </div>

        </div>

      </div>
    </div>
  );
}
