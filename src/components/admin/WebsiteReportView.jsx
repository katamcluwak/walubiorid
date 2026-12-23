import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Printer,
  Calendar,
  BarChart3,
  Download,
  Eye,
  Newspaper,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Lock,
  X,
  MessageCircle
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import ReportWhatsAppModal from './ReportWhatsAppModal';

export default function WebsiteReportView() {
  const { currentUser, articles, agendas, dpdList, siteInfo } = useAdmin();

  // Super Admin security guard
  const isSuperAdmin = currentUser?.role === 'Super Administrator';

  const [reportType, setReportType] = useState('monthly'); // 'monthly' | 'yearly'
  const [selectedMonth, setSelectedMonth] = useState('10'); // '01' to '12'
  const [selectedYear, setSelectedYear] = useState('2026');
  const [isPrintPreview, setIsPrintPreview] = useState(false);
  const [isWaModalOpen, setIsWaModalOpen] = useState(false);

  const monthsList = [
    { value: '01', name: 'Januari' },
    { value: '02', name: 'Februari' },
    { value: '03', name: 'Maret' },
    { value: '04', name: 'April' },
    { value: '05', name: 'Mei' },
    { value: '06', name: 'Juni' },
    { value: '07', name: 'Juli' },
    { value: '08', name: 'Agustus' },
    { value: '09', name: 'September' },
    { value: '10', name: 'Oktober' },
    { value: '11', name: 'November' },
    { value: '12', name: 'Desember' }
  ];

  const currentMonthName = monthsList.find(m => m.value === selectedMonth)?.name || 'Oktober';
  const periodLabel = reportType === 'monthly'
    ? `Bulan ${currentMonthName} ${selectedYear}`
    : `Tahun ${selectedYear}`;

  // Filter articles based on selected period
  const filteredArticles = useMemo(() => {
    return articles.filter((art) => {
      const dateStr = (art.date || art.isoDate || '').toLowerCase();
      if (reportType === 'monthly') {
        const monthMatch = dateStr.includes(currentMonthName.toLowerCase()) || dateStr.includes(`-${selectedMonth}-`);
        const yearMatch = dateStr.includes(selectedYear);
        return monthMatch && yearMatch;
      } else {
        return dateStr.includes(selectedYear);
      }
    });
  }, [articles, reportType, selectedMonth, selectedYear, currentMonthName]);

  // Aggregate metrics
  const totalViews = useMemo(() => {
    const list = filteredArticles.length > 0 ? filteredArticles : articles;
    return list.reduce((acc, curr) => acc + (Number(curr.views) || 120), 0);
  }, [filteredArticles, articles]);

  const categoryStats = useMemo(() => {
    const list = filteredArticles.length > 0 ? filteredArticles : articles;
    const map = {};
    list.forEach(a => {
      const cat = a.category || 'Warta Walubi';
      map[cat] = (map[cat] || 0) + 1;
    });
    return Object.entries(map).map(([category, count]) => ({
      category,
      count,
      percent: Math.round((count / list.length) * 100)
    }));
  }, [filteredArticles, articles]);

  // Export to Excel-ready CSV with UTF-8 BOM
  const handleExportCSV = () => {
    const reportArticles = filteredArticles.length > 0 ? filteredArticles : articles;
    
    let csvContent = '\uFEFF'; // UTF-8 BOM
    csvContent += `LAPORAN RESMI KINERJA & KONTEN WEBSITE DPP WALUBI\n`;
    csvContent += `Periode Pelaporan: ${periodLabel}\n`;
    csvContent += `Waktu Generate: ${new Date().toLocaleString('id-ID')}\n`;
    csvContent += `Otorisator: ${currentUser?.name || 'Super Administrator'} (${currentUser?.role})\n\n`;

    csvContent += `RINGKASAN EKSEKUTIF\n`;
    csvContent += `Total Berita Diterbitkan,${reportArticles.length}\n`;
    csvContent += `Total Pembaca Terakumulasi,${totalViews.toLocaleString('id-ID')}\n`;
    csvContent += `Total Agenda Terjadwal,${agendas.length}\n`;
    csvContent += `Direktori DPD Aktif,${dpdList.length}\n\n`;

    csvContent += `DISTRIBUSI KATEGORI WARTA\n`;
    csvContent += `Kategori,Jumlah Artikel,Persentase\n`;
    categoryStats.forEach(cs => {
      csvContent += `"${cs.category}",${cs.count},${cs.percent}%\n`;
    });
    csvContent += `\n`;

    csvContent += `DAFTAR RINCIAN WARTA BERITA\n`;
    csvContent += `No,Judul Berita,Kategori,Penulis,Tanggal,Jumlah Pembaca,Waktu Baca,Hashtags\n`;
    reportArticles.forEach((art, idx) => {
      const tags = (art.hashtags || []).join(' ');
      const cleanTitle = (art.title || '').replace(/"/g, '""');
      csvContent += `${idx + 1},"${cleanTitle}","${art.category}","${art.author}","${art.date}",${art.views || 0},"${art.readTime || '-'}","${tags}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safePeriod = periodLabel.replace(/\s+/g, '_');
    link.download = `Laporan_Website_WALUBI_${safePeriod}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Trigger Print / PDF View
  const handlePrint = () => {
    window.print();
  };

  if (!isSuperAdmin) {
    return (
      <div className="p-8 bg-white rounded-3xl border border-gray-200 text-center space-y-4 max-w-lg mx-auto my-12">
        <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-black text-gray-900">Akses Terbatas: Hanya untuk Super Administrator</h3>
        <p className="text-xs text-gray-500 leading-relaxed">
          Menu Ekspor Laporan Website secara berkala (bulanan dan tahunan) dikhususkan hanya untuk akun dengan peran <strong>Super Administrator</strong>.
        </p>
      </div>
    );
  }

  const reportArticles = filteredArticles.length > 0 ? filteredArticles : articles;

  return (
    <div className="space-y-6">
      
      {/* 1. Header & Controls */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Hak Akses Khusus: Super Administrator</span>
          </div>
          <h3 className="text-xl font-black text-gray-900">
            Laporan Kinerja & Analisis Konten Website
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Ekspor rekapitulasi data publikasi, sebaran warta, dan statistik pembaca secara berkala (bulanan / tahunan)
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setIsWaModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer hover:shadow-md"
            title="Kirim ringkasan laporan berkala via WhatsApp ke Dewan Redaksi / Pimpinan"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Kirim via WhatsApp</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            title="Download file spreadsheet Excel CSV"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Ekspor ke Excel (.CSV)</span>
          </button>

          <button
            onClick={() => setIsPrintPreview(true)}
            className="px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            title="Buka tampilan cetak resmi / simpan sebagai PDF"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / Unduh PDF</span>
          </button>
        </div>
      </div>

      {/* 2. Period Filter Selector */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Pilih Jenis Periode:</span>
          <div className="inline-flex rounded-xl bg-gray-100 p-1">
            <button
              onClick={() => setReportType('monthly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                reportType === 'monthly' ? 'bg-white text-red-600 shadow-xs' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Laporan Bulanan
            </button>
            <button
              onClick={() => setReportType('yearly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                reportType === 'yearly' ? 'bg-white text-red-600 shadow-xs' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Laporan Tahunan
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {reportType === 'monthly' && (
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3.5 py-2 text-xs font-bold bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden"
            >
              {monthsList.map(m => (
                <option key={m.value} value={m.value}>{m.name}</option>
              ))}
            </select>
          )}

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="px-3.5 py-2 text-xs font-bold bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden font-mono"
          >
            <option value="2026">Tahun 2026</option>
            <option value="2025">Tahun 2025</option>
            <option value="2024">Tahun 2024</option>
          </select>
        </div>
      </div>

      {/* 3. Executive Metrics Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Warta Terbit ({periodLabel})</span>
          <div className="text-3xl font-black text-gray-900">{reportArticles.length}</div>
          <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Publikasi aktif</span>
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Pembaca Terakumulasi</span>
          <div className="text-3xl font-black text-blue-700">{totalViews.toLocaleString('id-ID')}</div>
          <p className="text-[11px] text-gray-500 font-semibold flex items-center gap-1">
            <Eye className="w-3 h-3" />
            <span>Tampilan laman artikel</span>
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Agenda Kegiatan</span>
          <div className="text-3xl font-black text-red-600">{agendas.length}</div>
          <p className="text-[11px] text-gray-500 font-semibold">Tersinkronisasi di portal</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Jaringan DPD Terdata</span>
          <div className="text-3xl font-black text-amber-600">{dpdList.length}</div>
          <p className="text-[11px] text-gray-500 font-semibold">Provinsi se-Indonesia</p>
        </div>
      </div>

      {/* 4. Category Breakdown Matrix */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4 shadow-xs">
        <h4 className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-red-600" />
          <span>Distribusi Kategori Warta ({periodLabel})</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {categoryStats.map((item) => (
            <div key={item.category} className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-gray-800">{item.category}</span>
                <span className="font-extrabold text-red-600">{item.count} Artikel ({item.percent}%)</span>
              </div>
              <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-red-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${item.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Articles Table */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h4 className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-blue-600" />
            <span>Rincian Warta Terbit pada {periodLabel}</span>
          </h4>
          <span className="text-xs text-gray-400 font-mono">Total {reportArticles.length} Warta</span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-gray-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-100/80 text-gray-700 font-extrabold uppercase text-[10px] tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-3 px-3.5">No</th>
                <th className="py-3 px-3.5">Judul Warta</th>
                <th className="py-3 px-3.5">Kategori</th>
                <th className="py-3 px-3.5">Penulis</th>
                <th className="py-3 px-3.5">Tanggal</th>
                <th className="py-3 px-3.5 text-right">Pembaca</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reportArticles.slice(0, 15).map((art, idx) => (
                <tr key={`rep-art-${art.id || idx}`} className="hover:bg-gray-50">
                  <td className="py-2.5 px-3.5 font-mono text-gray-400">{idx + 1}</td>
                  <td className="py-2.5 px-3.5 font-bold text-gray-900 max-w-xs truncate">{art.title}</td>
                  <td className="py-2.5 px-3.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-600">
                      {art.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 text-gray-600">{art.author}</td>
                  <td className="py-2.5 px-3.5 text-gray-500 font-mono text-[11px]">{art.date}</td>
                  <td className="py-2.5 px-3.5 text-right font-mono font-bold text-gray-800">
                    {(art.views || 120).toLocaleString('id-ID')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= PRINT / PDF PREVIEW MODAL ================= */}
      {isPrintPreview && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs overflow-y-auto flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
          <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-4 border border-gray-100 flex flex-col max-h-[94vh]">
            
            {/* Modal Controls (Not Printed) */}
            <div className="print:hidden p-4 bg-gray-900 text-white flex items-center justify-between">
              <span className="font-bold text-xs">Pratinjau Cetak / PDF Laporan Resmi</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsWaModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                  title="Kirim ringkasan laporan ini via WhatsApp"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Kirim WhatsApp</span>
                </button>
                <button
                  onClick={handlePrint}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak / Simpan PDF</span>
                </button>
                <button
                  onClick={() => setIsPrintPreview(false)}
                  className="p-2 rounded-full hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Formal Document Layout */}
            <div className="overflow-y-auto p-8 sm:p-12 space-y-6 text-gray-900 font-sans print:p-0">
              {/* Kop Surat Resmi */}
              <div className="border-b-2 border-gray-900 pb-4 flex items-center gap-5">
                <img src="/logos/walubi-icon.png" alt="WALUBI" className="w-16 h-16 object-contain" />
                <div className="space-y-0.5">
                  <h2 className="text-xl font-black tracking-tight text-[#163a83] uppercase">
                    DEWAN PENGURUS PUSAT PERWAKILAN UMAT BUDDHA INDONESIA (WALUBI)
                  </h2>
                  <p className="text-xs text-gray-600 font-medium">
                    {siteInfo.address} • Telp: {siteInfo.phone} • Email: {siteInfo.email}
                  </p>
                  <p className="text-[11px] text-gray-500 font-mono">
                    Portal Resmi: https://walubi.or.id/ • Dokumen Rahasia / Khusus Super Administrator
                  </p>
                </div>
              </div>

              {/* Document Title */}
              <div className="text-center space-y-1 pt-2">
                <h3 className="text-lg font-black uppercase tracking-wide underline underline-offset-4">
                  LAPORAN KINERJA & PUBLIKASI KONTEN WEBSITE
                </h3>
                <p className="text-xs font-bold text-gray-600">
                  Periode: {periodLabel}
                </p>
              </div>

              {/* Executive Summary Table */}
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-gray-700">I. Ringkasan Eksekutif</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl border border-gray-300">
                    <span className="text-gray-500 block">Total Berita</span>
                    <strong className="text-base text-gray-900">{reportArticles.length} Artikel</strong>
                  </div>
                  <div className="p-3 rounded-xl border border-gray-300">
                    <span className="text-gray-500 block">Total Pembaca</span>
                    <strong className="text-base text-gray-900">{totalViews.toLocaleString('id-ID')} Views</strong>
                  </div>
                  <div className="p-3 rounded-xl border border-gray-300">
                    <span className="text-gray-500 block">Agenda Terjadwal</span>
                    <strong className="text-base text-gray-900">{agendas.length} Acara</strong>
                  </div>
                  <div className="p-3 rounded-xl border border-gray-300">
                    <span className="text-gray-500 block">Jaringan DPD</span>
                    <strong className="text-base text-gray-900">{dpdList.length} Provinsi</strong>
                  </div>
                </div>
              </div>

              {/* Categories Table */}
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-gray-700">II. Distribusi per Kategori</h4>
                <table className="w-full text-left text-xs border border-gray-300">
                  <thead className="bg-gray-100 font-bold border-b border-gray-300">
                    <tr>
                      <th className="p-2 border-r border-gray-300">Kategori</th>
                      <th className="p-2 border-r border-gray-300">Jumlah Publikasi</th>
                      <th className="p-2">Persentase Kontribusi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {categoryStats.map(cs => (
                      <tr key={`print-cat-${cs.category}`}>
                        <td className="p-2 border-r border-gray-200 font-semibold">{cs.category}</td>
                        <td className="p-2 border-r border-gray-200">{cs.count} warta</td>
                        <td className="p-2 font-mono">{cs.percent}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Signature block */}
              <div className="pt-8 border-t border-gray-300 flex justify-between items-end text-xs">
                <div>
                  <p className="text-gray-500 text-[10px]">Dicetak secara otomatis dari Sistem Administrasi CMS WALUBI.</p>
                  <p className="text-gray-500 text-[10px]">Waktu: {new Date().toLocaleString('id-ID')}</p>
                </div>
                <div className="text-center space-y-12">
                  <p className="font-bold">Jakarta, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <div>
                    <p className="font-black text-sm uppercase underline">{currentUser?.name || 'Administrator DPP WALUBI'}</p>
                    <p className="text-[11px] text-gray-600">Super Administrator Portal Resmi</p>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ================= MODAL KIRIM LAPORAN VIA WHATSAPP ================= */}
      <ReportWhatsAppModal
        isOpen={isWaModalOpen}
        onClose={() => setIsWaModalOpen(false)}
        periodLabel={periodLabel}
        reportType={reportType}
        totalArticles={reportArticles.length}
        totalViews={totalViews}
        totalAgendas={agendas.length}
        totalDpd={dpdList.length}
        categoryStats={categoryStats}
        articles={reportArticles}
        currentUser={currentUser}
      />

    </div>
  );
}
