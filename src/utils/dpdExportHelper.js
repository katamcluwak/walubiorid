/**
 * dpdExportHelper.js
 * Utility untuk Menghasilkan Dokumen PDF & Excel Resmi Direktori DPD WALUBI se-Indonesia
 */

// Ekspor ke format spreadsheet Excel (.xlsx)
export async function exportDpdDirectoryExcel(dpdList = []) {
  if (!Array.isArray(dpdList) || dpdList.length === 0) {
    throw new Error('Tidak ada data DPD yang dapat diekspor.');
  }

  // Dynamic import XLSX untuk menghemat bundle size
  const XLSX = await import('xlsx');

  // Format data baris demi baris
  const rows = dpdList.map((dpd, idx) => ({
    'No': idx + 1,
    'Provinsi': dpd.province || '',
    'Lokasi / Ibu Kota': dpd.location || '',
    'Ketua DPD': dpd.leader || '',
    'Alamat Sekretariat': dpd.address || '',
    'Instagram / Kontak': dpd.instagram || '',
    'Status Pelayanan': dpd.status || 'Aktif'
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Set lebar kolom otomatis agar rapi saat dibuka di Microsoft Excel
  worksheet['!cols'] = [
    { wch: 6 },  // No
    { wch: 24 }, // Provinsi
    { wch: 18 }, // Lokasi
    { wch: 32 }, // Ketua DPD
    { wch: 55 }, // Alamat
    { wch: 22 }, // Instagram
    { wch: 26 }  // Status
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Direktori DPD WALUBI');

  const fileName = `Direktori_DPD_WALUBI_se_Indonesia_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, fileName);
  return { success: true, count: rows.length, fileName };
}

// Ekspor ke format dokumen cetak resmi PDF (.pdf)
export async function exportDpdDirectoryPdf(dpdList = [], { regionTitle = 'Seluruh Indonesia' } = {}) {
  if (!Array.isArray(dpdList) || dpdList.length === 0) {
    throw new Error('Tidak ada data DPD yang dapat diekspor ke PDF.');
  }

  // Dynamic import jsPDF
  const jspdfModule = await import('jspdf');
  const jsPDF = jspdfModule.jsPDF || jspdfModule.default?.jsPDF || jspdfModule.default;
  if (!jsPDF) {
    throw new Error('Gagal memuat modul PDF generator.');
  }

  // Dokumen A4 Landscape (297 x 210 mm)
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 297 mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 210 mm
  const marginLeft = 14;
  const marginRight = 14;
  const contentWidth = pageWidth - marginLeft - marginRight; // 269 mm
  const marginBottom = 14;

  const now = new Date();
  const dateFormatted = now.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  // Kolom Tabel (Total: 269 mm)
  const columns = [
    { title: 'NO', width: 10, align: 'center' },
    { title: 'PROVINSI & WILAYAH', width: 44, align: 'left' },
    { title: 'KETUA DPD', width: 46, align: 'left' },
    { title: 'ALAMAT LENGKAP SEKRETARIAT', width: 95, align: 'left' },
    { title: 'KONTAK / MEDSOS', width: 38, align: 'left' },
    { title: 'STATUS', width: 36, align: 'center' }
  ];

  let currentY = 16;
  let pageNumber = 1;

  const drawHeader = () => {
    // Top border accent strip
    doc.setFillColor(185, 28, 28); // Red-700
    doc.rect(0, 0, pageWidth, 4, 'F');
    doc.setFillColor(217, 119, 6); // Amber-600
    doc.rect(0, 4, pageWidth, 1.5, 'F');

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(22, 58, 131); // Navy blue
    doc.text('DEWAN PENGURUS PUSAT PERWAKILAN UMAT BUDDHA INDONESIA (DPP WALUBI)', marginLeft, 14);

    doc.setFontSize(10.5);
    doc.setTextColor(185, 28, 28); // Red
    doc.text('DIREKTORI RESMI DEWAN PENGURUS DAERAH (DPD) SE-INDONESIA', marginLeft, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Wilayah: ${regionTitle} • Total Kepengurusan: ${dpdList.length} DPD • Tanggal Cetak: ${dateFormatted}`, marginLeft, 25);

    // Garis horizontal pembatas
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(marginLeft, 28, marginLeft + contentWidth, 28);

    // Table Header Background
    currentY = 32;
    doc.setFillColor(248, 250, 252);
    doc.rect(marginLeft, currentY, contentWidth, 7, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.rect(marginLeft, currentY, contentWidth, 7, 'S');

    // Table Header Text
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(30, 41, 59);

    let colX = marginLeft;
    columns.forEach((col) => {
      const textX = col.align === 'center' ? colX + col.width / 2 : colX + 2;
      doc.text(col.title, textX, currentY + 4.8, { align: col.align });
      colX += col.width;
    });

    currentY += 7;
  };

  const drawFooter = () => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);

    doc.text('Sekretariat Jenderal DPP WALUBI • Gedung BERCA Lt. 2, Jl. Abdul Muis No. 62, Jakarta Pusat • www.walubi.or.id', marginLeft, pageHeight - 7);
    doc.text(`Halaman ${pageNumber}`, pageWidth - marginRight, pageHeight - 7, { align: 'right' });
  };

  // Halaman Pertama
  drawHeader();

  // Render Baris-Baris Data DPD
  dpdList.forEach((dpd, index) => {
    // Estimasi tinggi baris berdasarkan teks alamat
    const addressLines = doc.splitTextToSize(dpd.address || '-', columns[3].width - 4);
    const leaderLines = doc.splitTextToSize(dpd.leader || '-', columns[2].width - 4);
    const provLines = doc.splitTextToSize(`${dpd.province}\n(${dpd.location})`, columns[1].width - 4);

    const maxLineCount = Math.max(addressLines.length, leaderLines.length, provLines.length, 1);
    const rowHeight = Math.max(8.5, maxLineCount * 3.8 + 2.5);

    // Cek apakah muat di halaman ini
    if (currentY + rowHeight > pageHeight - marginBottom) {
      drawFooter();
      doc.addPage();
      pageNumber++;
      drawHeader();
    }

    // Background zebra row
    if (index % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(marginLeft, currentY, contentWidth, rowHeight, 'F');
    }

    // Garis border baris
    doc.setDrawColor(241, 245, 249);
    doc.setLineWidth(0.2);
    doc.rect(marginLeft, currentY, contentWidth, rowHeight, 'S');

    // Render Data Tiap Kolom
    let colX = marginLeft;

    // 1. No
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(String(index + 1), colX + columns[0].width / 2, currentY + 5, { align: 'center' });
    colX += columns[0].width;

    // 2. Provinsi & Lokasi
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(dpd.province || '', colX + 2, currentY + 4.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(185, 28, 28);
    doc.text(dpd.location || '', colX + 2, currentY + 7.8);
    colX += columns[1].width;

    // 3. Ketua DPD
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(30, 41, 59);
    doc.text(leaderLines, colX + 2, currentY + 4.2);
    colX += columns[2].width;

    // 4. Alamat Lengkap Sekretariat
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text(addressLines, colX + 2, currentY + 4.2);
    colX += columns[3].width;

    // 5. Kontak / Instagram
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(219, 39, 119); // Pink
    doc.text(dpd.instagram || '-', colX + 2, currentY + 4.5);
    colX += columns[4].width;

    // 6. Status
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(4, 120, 87); // Emerald
    doc.text(dpd.status || 'Aktif', colX + columns[5].width / 2, currentY + 4.5, { align: 'center' });

    currentY += rowHeight;
  });

  drawFooter();

  const fileName = `Buku_Direktori_DPD_WALUBI_${dateFormatted.replace(/\s+/g, '_')}.pdf`;
  doc.save(fileName);
  return { success: true, count: dpdList.length, fileName };
}
