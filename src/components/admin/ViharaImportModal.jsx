import React, { useState } from 'react';
import {
  X,
  Upload,
  FileSpreadsheet,
  Download,
  AlertCircle,
  CheckCircle2,
  Table,
  Check,
  Building2,
  FileText,
  Plus
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useAdmin } from '../../context/AdminContext';
import { matchesMajelis } from '../../data/viharaDirectoryData';

export default function ViharaImportModal({ isOpen, onClose, onSuccess }) {
  const { importViharas, viharas, isPengurusMajelis: contextIsPengurusMajelis, currentUser } = useAdmin();
  const isPengurusMajelis = contextIsPengurusMajelis ?? (currentUser?.role === 'Pengurus Majelis');
  const userMajelis = isPengurusMajelis ? (currentUser?.majelisCode || currentUser?.majelisName || '') : null;

  const [parsedData, setParsedData] = useState([]);
  const [fileName, setFileName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  // Helper pencocokan header kolom secara fleksibel
  const findVal = (row, ...keys) => {
    for (const k of keys) {
      for (const rowKey of Object.keys(row)) {
        const cleanKey = rowKey.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        const target = k.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (cleanKey === target) {
          return String(row[rowKey] !== undefined && row[rowKey] !== null ? row[rowKey] : '').trim();
        }
      }
    }
    return '';
  };

  // Normalisasi baris data
  const processRawRow = (row, idx) => {
    const name = findVal(row, 'name', 'namavihara', 'nama', 'vihara', 'namarumahibadah');
    if (!name) return null;

    const mandarinName = findVal(row, 'mandarinName', 'namamandarin', 'mandarin', 'hanzi');
    const rawMajelis = findVal(row, 'majelis', 'majelisanggota', 'organisasi');
    const majelis = userMajelis || rawMajelis || 'ZFZ Kasogatan';
    const rawArea = findVal(row, 'areaType', 'wilayah', 'tipewilayah', 'area').toLowerCase();
    const areaType = rawArea.includes('desa') || rawArea.includes('pedesaan') ? 'Pedesaan' : 'Perkotaan';
    const tier = findVal(row, 'tier', 'tingkat', 'tingkatstrata', 'strata', 'type', 'tipe') || 'Vihara';
    const leader = findVal(row, 'leader', 'pimpinan', 'tangzhu', 'ketua', 'pengurus');
    const city = findVal(row, 'city', 'kota', 'kotakabupaten', 'kabupaten');
    const province = findVal(row, 'province', 'provinsi');
    const address = findVal(row, 'address', 'alamat', 'alamatlengkap');
    const phone = findVal(row, 'phone', 'telepon', 'telp', 'notelp');
    const whatsapp = findVal(row, 'whatsapp', 'wa', 'nowa', 'nomorwa');
    const fax = findVal(row, 'fax', 'nomorfax');
    const email = findVal(row, 'email', 'surel');
    const schedule = findVal(row, 'schedule', 'jadwal', 'jadwalkebaktian') || 'Kebaktian Rutin: Setiap Minggu & Hari Uposatha (Cap Go / Ce It)';
    const note = findVal(row, 'note', 'catatan', 'keterangan');
    const lat = findVal(row, 'lat', 'latitude', 'garislintang');
    const lng = findVal(row, 'lng', 'longitude', 'garisbujur', 'long');

    return {
      id: `vih-imp-${Date.now()}-${idx}`,
      no: idx + 1,
      name,
      mandarinName,
      tier,
      type: tier.includes('Cetiya') ? 'Cetiya' : tier.includes('Candi') ? 'Candi' : 'Vihara',
      majelis,
      areaType,
      areaLabel: areaType === 'Pedesaan' ? 'Vihara Pedesaan' : 'Vihara Perkotaan',
      leader,
      city,
      province,
      address,
      phone,
      whatsapp,
      fax,
      email,
      schedule,
      note,
      coordinates: {
        lat: Number(lat) || null,
        lng: Number(lng) || null
      }
    };
  };

  // File Upload Handler (Excel, CSV, atau JSON)
  const handleFileUpload = (e) => {
    setErrorMsg('');
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsProcessing(true);

    const isJson = file.name.toLowerCase().endsWith('.json');

    if (isJson) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const raw = JSON.parse(evt.target.result);
          const list = Array.isArray(raw) ? raw : raw.viharas || raw.data || [];
          if (!list.length) {
            setErrorMsg('Berkas JSON tidak memuat daftar data vihara.');
            setIsProcessing(false);
            return;
          }

          const mapped = list.map((item, idx) => processRawRow(item, idx)).filter(Boolean);
          if (!mapped.length) {
            setErrorMsg('Tidak ditemukan data vihara yang valid pada berkas JSON.');
            setIsProcessing(false);
            return;
          }

          setParsedData(mapped);
          setIsProcessing(false);
        } catch (err) {
          console.error(err);
          setErrorMsg('Format berkas JSON tidak valid: ' + err.message);
          setIsProcessing(false);
        }
      };
      reader.readAsText(file);
    } else {
      // Excel (.xlsx, .xls) atau CSV
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const data = new Uint8Array(evt.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const rawJson = XLSX.utils.sheet_to_json(worksheet);

          if (!rawJson.length) {
            setErrorMsg('Berkas Excel kosong atau tidak memiliki baris data.');
            setIsProcessing(false);
            return;
          }

          const mapped = rawJson.map((row, idx) => processRawRow(row, idx)).filter(Boolean);

          if (!mapped.length) {
            setErrorMsg('Tidak ditemukan kolom "Nama Vihara" atau baris data yang valid pada lembar kerja.');
            setIsProcessing(false);
            return;
          }

          setParsedData(mapped);
          setIsProcessing(false);
        } catch (err) {
          console.error(err);
          setErrorMsg('Gagal membaca berkas Excel. Pastikan format adalah .xlsx, .xls, atau .csv yang valid.');
          setIsProcessing(false);
        }
      };

      reader.onerror = () => {
        setErrorMsg('Terjadi kesalahan saat membaca berkas dari sistem.');
        setIsProcessing(false);
      };

      reader.readAsArrayBuffer(file);
    }

    e.target.value = '';
  };

  // Unduh Template Excel Resmi
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        Nama_Vihara: "Vihara Vajra Bumi Nusantara",
        Nama_Mandarin: "印尼雷藏寺",
        Majelis: "ZFZ Kasogatan",
        Wilayah: "Perkotaan",
        Tingkat_Strata: "Leizangsi (雷藏寺)",
        Pimpinan: "Winarni Harsono",
        Kota_Kabupaten: "Kab. Tangerang",
        Provinsi: "Banten",
        Alamat_Lengkap: "Jl. Vila Permata, Kel. Desa Binong, Kec. Curug, Tangerang",
        Telepon: "6221-5919080",
        WhatsApp: "62215919080",
        Fax: "6221-5919681",
        Email: "vvnbzhenfozong@gmail.com",
        Jadwal_Kebaktian: "Puja Bakti Tantrayana: Setiap Sabtu / Minggu & Ce It / Cap Go",
        Keterangan: "Pusat Pelatihan & Pengurus Pusat",
        Latitude: -6.2485,
        Longitude: 106.5872
      },
      {
        Nama_Vihara: "Vihara Maha Welas Asih",
        Nama_Mandarin: "三寶壟雷藏寺",
        Majelis: "ZFZ Kasogatan",
        Wilayah: "Perkotaan",
        Tingkat_Strata: "Leizangsi (雷藏寺)",
        Pimpinan: "Lekas Pangestu",
        Kota_Kabupaten: "Kota Semarang",
        Provinsi: "Jawa Tengah",
        Alamat_Lengkap: "Jl. Taman Hassannudin No. A 19, Semarang",
        Telepon: "6224-3547602",
        WhatsApp: "",
        Fax: "6224-3561967",
        Email: "khemaputta@telkom.net",
        Jadwal_Kebaktian: "Kebaktian Umum: Setiap Minggu Pukul 09.00 WIB",
        Keterangan: "",
        Latitude: -6.9744,
        Longitude: 110.4079
      },
      {
        Nama_Vihara: "Cetiya Vajra Bumi Murung Pudak",
        Nama_Mandarin: "穆隆布達雷藏寺",
        Majelis: "ZFZ Kasogatan",
        Wilayah: "Pedesaan",
        Tingkat_Strata: "Cetiya (同修會)",
        Pimpinan: "Suryani Wandasari",
        Kota_Kabupaten: "Kab. Tabalong",
        Provinsi: "Kalimantan Selatan",
        Alamat_Lengkap: "Komplek Pertamina No. 12, Murung Pudak, Tabalong",
        Telepon: "08123456789",
        WhatsApp: "08123456789",
        Fax: "",
        Email: "",
        Jadwal_Kebaktian: "Setiap Malam Minggu",
        Keterangan: "Binaan Pedesaan Kalimantan",
        Latitude: -2.1738,
        Longitude: 115.4025
      }
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Direktori Vihara WALUBI");
    XLSX.writeFile(wb, "Template_Direktori_Vihara_WALUBI.xlsx");
  };

  // Unduh Contoh Template JSON
  const handleDownloadJsonTemplate = () => {
    const templateData = [
      {
        name: "Vihara Vajra Bumi Nusantara",
        mandarinName: "印尼雷藏寺",
        majelis: "ZFZ Kasogatan",
        areaType: "Perkotaan",
        tier: "Leizangsi (雷藏寺)",
        leader: "Winarni Harsono",
        city: "Kab. Tangerang",
        province: "Banten",
        address: "Jl. Vila Permata, Kel. Desa Binong, Kec. Curug, Tangerang",
        phone: "6221-5919080",
        whatsapp: "62215919080",
        fax: "6221-5919681",
        email: "vvnbzhenfozong@gmail.com",
        schedule: "Kebaktian Rutin: Setiap Minggu",
        note: ""
      }
    ];

    const blob = new Blob([JSON.stringify(templateData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Template_Direktori_Vihara_WALUBI.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Eksekusi Impor Data
  const handleConfirmImport = (shouldAppend) => {
    if (!parsedData.length) return;

    let finalData = parsedData;
    if (userMajelis) {
      finalData = parsedData.map(v => ({ ...v, majelis: userMajelis }));
    }

    if (userMajelis && !shouldAppend) {
      // Pertahankan vihara milik majelis lain, hanya ganti vihara milik majelis sendiri
      const otherViharas = viharas.filter(v => !matchesMajelis(v.majelis, userMajelis));
      importViharas([...otherViharas, ...finalData], false);
    } else {
      importViharas(finalData, shouldAppend);
    }

    if (onSuccess) {
      onSuccess(parsedData.length, shouldAppend ? 'append' : 'replace');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header Modal */}
        <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-900 to-indigo-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center text-blue-200 border border-white/20">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg">
                Impor Data Rumah Ibadah & Vihara Majelis
              </h3>
              <p className="text-xs text-blue-200">
                Format yang didukung: Excel (.xlsx, .xls), CSV (.csv), dan JSON (.json)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {userMajelis && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-center gap-2.5">
              <Building2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Akses Khusus Majelis {userMajelis}:</strong> Seluruh rumah ibadah yang diimpor akan otomatis ditetapkan ke bawah naungan Majelis {userMajelis}. Data majelis lain akan tetap terlindungi dan aman.
              </span>
            </div>
          )}

          {/* Download Template Bar */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-xs font-bold text-slate-800">
                Gunakan Template Standar untuk Hasil Maksimal
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Template telah memuat kolom standar: Nama Vihara, Majelis, Wilayah, Kota, Alamat, Kontak, dll.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-blue-700 font-bold text-xs border border-slate-300 flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Template Excel (.xlsx)</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadJsonTemplate}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-300 flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
              >
                <FileText className="w-3.5 h-3.5 text-amber-600" />
                <span>Template JSON</span>
              </button>
            </div>
          </div>

          {/* Upload Drop Area */}
          <div className="border-2 border-dashed border-slate-300 rounded-3xl p-6 sm:p-8 text-center hover:border-blue-500 hover:bg-blue-50/20 transition group">
            <input
              type="file"
              id="vihara-file-upload"
              accept=".xlsx, .xls, .csv, .json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <label
              htmlFor="vihara-file-upload"
              className="cursor-pointer flex flex-col items-center justify-center space-y-3"
            >
              <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center group-hover:scale-105 transition shadow-xs">
                <FileSpreadsheet className="w-7 h-7 text-blue-700" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {fileName ? (
                    <span className="text-blue-700 font-bold">{fileName}</span>
                  ) : (
                    'Klik untuk memilih berkas data vihara'
                  )}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Mendukung .xlsx, .xls, .csv, atau .json (Maks. 10MB)
                </p>
              </div>
              <span className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition">
                Pilih Berkas dari Komputer
              </span>
            </label>
          </div>

          {/* Error Notice */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Preview Section */}
          {parsedData.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-slate-900">
                    Pratinjau Data ({parsedData.length} Rumah Ibadah Terdeteksi)
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">
                  Menampilkan 5 baris pertama
                </span>
              </div>

              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2.5">No</th>
                        <th className="px-3 py-2.5">Nama Vihara</th>
                        <th className="px-3 py-2.5">Majelis</th>
                        <th className="px-3 py-2.5">Wilayah</th>
                        <th className="px-3 py-2.5">Kota / Provinsi</th>
                        <th className="px-3 py-2.5">Alamat</th>
                        <th className="px-3 py-2.5">Pimpinan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {parsedData.slice(0, 5).map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="px-3 py-2 text-slate-500 font-semibold">{idx + 1}</td>
                          <td className="px-3 py-2 font-bold text-slate-900">
                            {row.name}
                            {row.mandarinName && (
                              <span className="block text-[10px] text-slate-400 font-normal">
                                {row.mandarinName}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2 text-amber-700 font-bold">{row.majelis}</td>
                          <td className="px-3 py-2">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.areaType === 'Pedesaan' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                              {row.areaType}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-slate-600">{row.city}, {row.province}</td>
                          <td className="px-3 py-2 text-slate-500 max-w-[200px] truncate">{row.address}</td>
                          <td className="px-3 py-2 text-slate-700 font-medium">{row.leader || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-gray-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-500 font-medium text-center sm:text-left">
            Total data aktif saat ini: <strong className="text-slate-800">{viharas.length} rumah ibadah</strong>.
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs transition cursor-pointer"
            >
              Batal
            </button>

            {parsedData.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => handleConfirmImport(true)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  title="Tambahkan data ini ke dalam direktori tanpa menghapus data yang sudah ada"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambahkan ({parsedData.length} Data Baru)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleConfirmImport(false)}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  title={userMajelis ? `Hapus data vihara lama khusus Majelis ${userMajelis} dan ganti dengan data baru ini` : "Hapus seluruh data saat ini dan ganti sepenuhnya dengan data baru ini"}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{userMajelis ? `Ganti Data ${userMajelis} (${parsedData.length})` : `Ganti Seluruh Data (${parsedData.length})`}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
