import React, { useState } from 'react';
import {
  X,
  Upload,
  FileSpreadsheet,
  Download,
  AlertCircle,
  CheckCircle2,
  Table,
  Check
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useAdmin } from '../../context/AdminContext';

export default function DpdImportModal({ isOpen, onClose, onSuccess }) {
  const { importDpdList, dpdList } = useAdmin();

  const [parsedData, setParsedData] = useState([]);
  const [fileName, setFileName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  // Handle XLSX / XLS / CSV file selection
  const handleFileUpload = (e) => {
    setErrorMsg('');
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawJson = XLSX.utils.sheet_to_json(worksheet);

        if (!rawJson.length) {
          setErrorMsg('File Excel kosong atau tidak memiliki baris data.');
          setIsProcessing(false);
          return;
        }

        // Map columns flexibly
        const mapped = rawJson.map((row, idx) => {
          const findVal = (...keys) => {
            for (const k of keys) {
              for (const rowKey of Object.keys(row)) {
                if (rowKey.trim().toLowerCase() === k.toLowerCase()) {
                  return String(row[rowKey] || '').trim();
                }
              }
            }
            return '';
          };

          const province = findVal('provinsi', 'province', 'daerah', 'nama provinsi') || `Provinsi ${idx + 1}`;
          const location = findVal('lokasi', 'kota', 'kabupaten', 'location', 'city') || province;
          const leader = findVal('ketua', 'pimpinan', 'nama ketua', 'leader', 'ketua dpd') || 'Pimpinan DPD';
          const rawIg = findVal('instagram', 'ig', 'akun ig', 'akun instagram', 'sosmed');
          const instagram = rawIg ? (rawIg.startsWith('@') ? rawIg : `@${rawIg}`) : `@walubi.${province.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
          const address = findVal('alamat', 'kantor', 'address', 'sekretariat') || `Kantor DPD WALUBI ${province}`;
          const status = findVal('status', 'keterangan') || 'Aktif';

          return {
            province,
            location,
            leader,
            instagram,
            address,
            status
          };
        });

        setParsedData(mapped);
        setIsProcessing(false);
      } catch (err) {
        console.error(err);
        setErrorMsg('Gagal membaca file Excel. Pastikan format file adalah .xlsx atau .xls yang valid.');
        setIsProcessing(false);
      }
    };

    reader.onerror = () => {
      setErrorMsg('Terjadi kesalahan saat membaca file dari sistem.');
      setIsProcessing(false);
    };

    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  // Download official DPD template
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        Provinsi: "DKI Jakarta",
        Lokasi: "Jakarta Pusat",
        Ketua: "H. Sugiharto, S.E.",
        Instagram: "@walubi.dkijakarta",
        Alamat: "Gedung BERCA Lantai 2, Jl. Abdul Muis No.62 Jakarta Pusat",
        Status: "Aktif"
      },
      {
        Provinsi: "Jawa Barat",
        Lokasi: "Bandung",
        Ketua: "Drs. Hendra Wijaya",
        Instagram: "@walubi.jabar",
        Alamat: "Jl. Asia Afrika No. 120 Bandung, Jawa Barat",
        Status: "Aktif"
      },
      {
        Provinsi: "Jawa Tengah",
        Lokasi: "Semarang",
        Ketua: "Budi Santoso, S.Ag.",
        Instagram: "@walubi.jateng",
        Alamat: "Jl. Pandanaran No. 88 Semarang, Jawa Tengah",
        Status: "Aktif"
      },
      {
        Provinsi: "DI Yogyakarta",
        Lokasi: "Yogyakarta",
        Ketua: "Ir. Joko Sutrisno",
        Instagram: "@walubi.diy",
        Alamat: "Jl. Malioboro No. 45 Yogyakarta",
        Status: "Aktif"
      },
      {
        Provinsi: "Jawa Timur",
        Lokasi: "Surabaya",
        Ketua: "Kusumo Hartono",
        Instagram: "@walubi.jatim",
        Alamat: "Jl. Pemuda No. 70 Surabaya, Jawa Timur",
        Status: "Aktif"
      },
      {
        Provinsi: "Bali",
        Lokasi: "Denpasar",
        Ketua: "I Wayan Suweta",
        Instagram: "@walubi.bali",
        Alamat: "Jl. Teuku Umar No. 15 Denpasar, Bali",
        Status: "Aktif"
      },
      {
        Provinsi: "Sumatera Utara",
        Lokasi: "Medan",
        Ketua: "Hendra Gunawan",
        Instagram: "@walubi.sumut",
        Alamat: "Jl. Asia No. 25 Medan, Sumatera Utara",
        Status: "Aktif"
      }
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Direktori DPD WALUBI");
    XLSX.writeFile(wb, "Template_Direktori_DPD_WALUBI.xlsx");
  };

  const handleConfirmImport = (shouldAppend) => {
    if (!parsedData.length) return;
    importDpdList(parsedData, shouldAppend);
    if (onSuccess) {
      onSuccess(`Berhasil mengimpor ${parsedData.length} data DPD WALUBI!`);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-4 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-900 to-indigo-900 text-white sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight">
                Import Direktori DPD WALUBI dari Excel (.xlsx)
              </h3>
              <p className="text-[11px] text-blue-200">
                Unggah file spreadsheet untuk memperbarui data pengurus DPD di seluruh Indonesia
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-6">
          
          {/* Download Template Banner */}
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h4 className="font-extrabold text-sm text-blue-950 flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-blue-600" />
                <span>Format Kolom Excel Sesuai Standar</span>
              </h4>
              <p className="text-xs text-blue-800">
                Gunakan template resmi dengan kolom: <strong>Provinsi, Lokasi, Ketua, Instagram, Alamat, Status</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors shrink-0 cursor-pointer self-start sm:self-auto"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Template .xlsx</span>
            </button>
          </div>

          {/* File Upload Dropzone */}
          <div className="border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-3xl p-6 sm:p-8 text-center bg-gray-50/50 hover:bg-blue-50/20 transition-all flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-3">
              <Upload className="w-7 h-7" />
            </div>
            <h4 className="font-bold text-sm text-gray-900 mb-1">
              Pilih File Spreadsheet (.xlsx, .xls, .csv)
            </h4>
            <p className="text-xs text-gray-500 mb-4 max-w-sm">
              Klik tombol di bawah atau seret file Excel data DPD Anda ke area ini
            </p>

            <label className="px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer transition-all">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Pilih File Excel</span>
              <input
                type="file"
                accept=".xlsx, .xls, .csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {fileName && (
              <p className="text-xs font-semibold text-emerald-700 mt-3 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>File terpilih: <strong>{fileName}</strong></span>
              </p>
            )}

            {isProcessing && (
              <p className="text-xs text-blue-600 mt-2 animate-pulse">
                Sedang memproses dan memvalidasi file Excel...
              </p>
            )}
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Preview of Parsed Data */}
          {parsedData.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
                  <Table className="w-4 h-4 text-blue-600" />
                  <span>Pratinjau Data yang Terdeteksi ({parsedData.length} DPD)</span>
                </h4>
                <span className="text-[11px] text-gray-400">Menampilkan 5 baris pertama</span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-gray-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-100/80 text-gray-700 font-extrabold border-b border-gray-200 uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3">No</th>
                      <th className="py-2.5 px-3">Provinsi</th>
                      <th className="py-2.5 px-3">Kota / Lokasi</th>
                      <th className="py-2.5 px-3">Ketua DPD</th>
                      <th className="py-2.5 px-3">Instagram</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {parsedData.slice(0, 5).map((row, idx) => (
                      <tr key={`prev-row-${idx}`} className="hover:bg-gray-50">
                        <td className="py-2 px-3 font-mono text-gray-400">{idx + 1}</td>
                        <td className="py-2 px-3 font-bold text-gray-900">{row.province}</td>
                        <td className="py-2 px-3 text-gray-600">{row.location}</td>
                        <td className="py-2 px-3 text-gray-700 font-medium">{row.leader}</td>
                        <td className="py-2 px-3 font-medium text-pink-600">{row.instagram}</td>
                        <td className="py-2 px-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 text-xs font-bold text-gray-600 hover:text-gray-900 cursor-pointer"
          >
            Batal
          </button>

          {parsedData.length > 0 && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => handleConfirmImport(true)}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-900 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                title="Menambahkan data Excel ini ke daftar yang sudah ada"
              >
                + Tambahkan ke Daftar ({dpdList.length} + {parsedData.length})
              </button>

              <button
                type="button"
                onClick={() => handleConfirmImport(false)}
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                title="Mengganti seluruh daftar DPD dengan data file Excel ini"
              >
                Gantikan Seluruh Daftar ({parsedData.length} DPD)
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
