/**
 * Utility untuk Menghasilkan Dokumen PDF Resmi
 * Direktori Rumah Ibadah & Vihara 14 Majelis Anggota DPP WALUBI
 */

export async function generateViharaDirectoryPdf({
  viharas = [],
  majelisFilter = 'Semua',
  areaFilter = 'Semua',
  searchQuery = '',
  modeTitle = 'Direktori Resmi',
  isAdmin = false
}) {
  if (!Array.isArray(viharas) || viharas.length === 0) {
    throw new Error('Tidak ada data rumah ibadah atau vihara yang dapat diekspor ke PDF.');
  }

  // Dynamic import jsPDF
  const jspdfModule = await import('jspdf');
  const jsPDF = jspdfModule.jsPDF || jspdfModule.default?.jsPDF || jspdfModule.default;
  if (!jsPDF) {
    throw new Error('Gagal memuat modul PDF generator (jsPDF).');
  }

  // Inisialisasi dokumen A4 Landscape (297 x 210 mm)
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 297 mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 210 mm
  const marginLeft = 12;
  const marginRight = 12;
  const contentWidth = pageWidth - marginLeft - marginRight; // 273 mm
  const marginBottom = 14;

  // Definisi kolom tabel (Total: 273 mm)
  const columns = [
    { id: 'no', title: 'NO', width: 10, align: 'center' },
    { id: 'name', title: 'NAMA RUMAH IBADAH & STRATA', width: 66, align: 'left' },
    { id: 'majelis', title: 'MAJELIS ANGGOTA', width: 40, align: 'left' },
    { id: 'location', title: 'KOTA & PROVINSI', width: 44, align: 'left' },
    { id: 'address', title: 'ALAMAT LENGKAP', width: 65, align: 'left' },
    { id: 'contact', title: 'PIMPINAN & KONTAK', width: 48, align: 'left' },
  ];

  const now = new Date();
  const dateFormatted = now.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const timeFormatted = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });

  // Filter teks untuk judul
  const filterMajelisLabel = majelisFilter === 'Semua' ? '14 Majelis Anggota' : `Majelis ${majelisFilter}`;
  const filterAreaLabel = areaFilter === 'Semua' ? 'Semua Wilayah' : `Wilayah ${areaFilter}`;

  // Helper untuk membersihkan teks dari karakter CJK yang tidak didukung font standar Helvetica
  const cleanLatinText = (str) => {
    if (!str) return '';
    // Buang karakter CJK Unicode range agar tidak menjadi tanda tanya di PDF
    return String(str).replace(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff66-\uff9f]/g, '').trim();
  };

  // Fungsi menggambar Header Halaman
  const drawPageHeader = (pageNumber) => {
    if (pageNumber === 1) {
      // 1. Aksen strip emas di puncak dokumen
      doc.setFillColor(217, 119, 6); // amber-600
      doc.rect(marginLeft, 8, contentWidth, 2, 'F');

      // 2. Banner Utama Biru Navy DPP WALUBI
      doc.setFillColor(30, 58, 138); // blue-900 (#1E3A8A)
      doc.rect(marginLeft, 10, contentWidth, 21, 'F');

      // Judul Organisasi
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('DEWAN PENGURUS PUSAT PERWAKILAN UMAT BUDDHA INDONESIA (DPP WALUBI)', marginLeft + 5, 16.5);

      // Subjudul Dokumen
      doc.setTextColor(253, 224, 71); // yellow-300
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(`DIREKTORI RESMI RUMAH IBADAH, VIHARA & CANDI (${filterMajelisLabel.toUpperCase()})`, marginLeft + 5, 22.5);

      // Alamat Sekretariat & Kontak
      doc.setTextColor(219, 234, 254); // blue-100
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text(
        'Gedung BERCA Lantai 2, Jl. Abdul Muis No.62 Jakarta Pusat - DKI Jakarta 10160 • Telp: +62 21 3518 801 • Email: dppwalubi@gmail.com / dpp@walubi.or.id',
        marginLeft + 5,
        27.5
      );

      // 3. Bar Metadata & Filter Ringkasan
      doc.setFillColor(241, 245, 249); // slate-100
      doc.rect(marginLeft, 31, contentWidth, 8, 'F');
      doc.setDrawColor(203, 213, 225); // slate-300
      doc.setLineWidth(0.2);
      doc.rect(marginLeft, 31, contentWidth, 8, 'S');

      doc.setTextColor(15, 23, 42); // slate-900
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      const metaLeft = `Kategori: ${filterMajelisLabel} • ${filterAreaLabel}${searchQuery ? ` • Kata Kunci: "${searchQuery}"` : ''} • Total Terdata: ${viharas.length} Rumah Ibadah`;
      doc.text(metaLeft, marginLeft + 4, 36.2);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(71, 85, 105);
      doc.text(`Waktu Ekspor: ${dateFormatted}, ${timeFormatted} WIB`, marginLeft + contentWidth - 4, 36.2, { align: 'right' });

      return 41; // Y start untuk tabel halaman 1
    } else {
      // Header Ringkas untuk Halaman 2 dan seterusnya
      doc.setFillColor(217, 119, 6);
      doc.rect(marginLeft, 8, contentWidth, 1.5, 'F');

      doc.setFillColor(30, 58, 138);
      doc.rect(marginLeft, 9.5, contentWidth, 8.5, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('DPP WALUBI — DIREKTORI RESMI RUMAH IBADAH & VIHARA MAJELIS (LANJUTAN)', marginLeft + 4, 15);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(253, 224, 71);
      doc.text(`Dokumen Resmi • ${filterMajelisLabel} • Halaman ${pageNumber}`, marginLeft + contentWidth - 4, 15, { align: 'right' });

      return 20; // Y start untuk tabel halaman lanjutan
    }
  };

  // Fungsi menggambar Header Baris Tabel
  const drawTableHeader = (startY) => {
    doc.setFillColor(37, 99, 235); // blue-600
    doc.rect(marginLeft, startY, contentWidth, 7.5, 'F');
    doc.setDrawColor(29, 78, 216); // blue-700
    doc.setLineWidth(0.3);

    let curX = marginLeft;
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);

    columns.forEach((col) => {
      const textX = col.align === 'center' ? curX + col.width / 2 : curX + 2.5;
      doc.text(col.title, textX, startY + 5, { align: col.align });
      curX += col.width;
    });

    return startY + 7.5;
  };

  let pageNumber = 1;
  let currentY = drawPageHeader(pageNumber);
  currentY = drawTableHeader(currentY);

  // Render Baris per Baris
  viharas.forEach((vihara, index) => {
    // 1. Col 2: Nama & Tipe/Strata
    const rawName = vihara.name || 'Vihara';
    const cleanName = cleanLatinText(rawName) || rawName;
    const nameLines = doc.splitTextToSize(cleanName, columns[1].width - 5);

    const tierClean = cleanLatinText(vihara.tier || vihara.type || 'Vihara');
    const areaBadge = `[${vihara.areaType || 'Perkotaan'}] ${tierClean}`;
    const areaLines = doc.splitTextToSize(areaBadge, columns[1].width - 5);

    // 2. Col 3: Majelis
    const majelisStr = vihara.majelis || 'ZFZ Kasogatan';
    const majelisLines = doc.splitTextToSize(cleanLatinText(majelisStr) || majelisStr, columns[2].width - 5);

    // 3. Col 4: Lokasi Kota & Provinsi
    const locLines = [];
    if (vihara.city) locLines.push(...doc.splitTextToSize(vihara.city, columns[3].width - 5));
    if (vihara.province) locLines.push(...doc.splitTextToSize(`Prov. ${vihara.province}`, columns[3].width - 5));
    if (locLines.length === 0) locLines.push('-');

    // 4. Col 5: Alamat Lengkap
    const addressStr = vihara.address || '-';
    const addressLines = doc.splitTextToSize(cleanLatinText(addressStr) || addressStr, columns[4].width - 5);

    // 5. Col 6: Pimpinan & Kontak
    const contactLines = [];
    if (vihara.leader) {
      contactLines.push(...doc.splitTextToSize(`Pimpinan: ${vihara.leader}`, columns[5].width - 5));
    }
    // Nomor telepon, fax, dan email HANYA disertakan jika pengguna adalah Admin
    if (isAdmin) {
      if (vihara.phone) {
        contactLines.push(...doc.splitTextToSize(`Telp: ${vihara.phone}`, columns[5].width - 5));
      }
      if (vihara.fax) {
        contactLines.push(...doc.splitTextToSize(`Fax: ${vihara.fax}`, columns[5].width - 5));
      }
      if (vihara.email) {
        contactLines.push(...doc.splitTextToSize(`Email: ${vihara.email}`, columns[5].width - 5));
      }
    }
    if (contactLines.length === 0) contactLines.push('-');

    // Hitung tinggi baris berdasarkan baris teks terbanyak
    const col2LineCount = nameLines.length + areaLines.length;
    const maxLineCount = Math.max(
      col2LineCount,
      majelisLines.length,
      locLines.length,
      addressLines.length,
      contactLines.length
    );

    const rowHeight = Math.max(8.5, maxLineCount * 3.3 + 3.2);

    // Periksa apakah baris muat di halaman saat ini
    if (currentY + rowHeight > pageHeight - marginBottom) {
      doc.addPage();
      pageNumber++;
      currentY = drawPageHeader(pageNumber);
      currentY = drawTableHeader(currentY);
    }

    // Latar belakang baris bergantian (Zebra stripe)
    const isEven = index % 2 === 0;
    if (isEven) {
      doc.setFillColor(255, 255, 255);
    } else {
      doc.setFillColor(248, 250, 252); // slate-50
    }
    doc.rect(marginLeft, currentY, contentWidth, rowHeight, 'F');

    // Garis batas bawah baris
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.setLineWidth(0.2);
    doc.line(marginLeft, currentY + rowHeight, marginLeft + contentWidth, currentY + rowHeight);

    let curX = marginLeft;

    // Kolom 1: No
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(String(index + 1), curX + columns[0].width / 2, currentY + 4.5, { align: 'center' });
    curX += columns[0].width;

    // Kolom 2: Nama Vihara & Strata
    let textY = currentY + 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(15, 23, 42); // slate-900
    nameLines.forEach((line) => {
      doc.text(line, curX + 2.5, textY);
      textY += 3.2;
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(30, 58, 138); // blue-900
    areaLines.forEach((line) => {
      doc.text(line, curX + 2.5, textY);
      textY += 3;
    });
    curX += columns[1].width;

    // Kolom 3: Majelis
    textY = currentY + 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(180, 83, 9); // amber-700
    majelisLines.forEach((line) => {
      doc.text(line, curX + 2.5, textY);
      textY += 3.2;
    });
    curX += columns[2].width;

    // Kolom 4: Lokasi Kota & Provinsi
    textY = currentY + 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(30, 41, 59);
    locLines.forEach((line, i) => {
      if (i > 0) {
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
      }
      doc.text(line, curX + 2.5, textY);
      textY += 3.2;
    });
    curX += columns[3].width;

    // Kolom 5: Alamat Lengkap
    textY = currentY + 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(51, 65, 85);
    addressLines.forEach((line) => {
      doc.text(line, curX + 2.5, textY);
      textY += 3.1;
    });
    curX += columns[4].width;

    // Kolom 6: Pimpinan & Kontak
    textY = currentY + 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(71, 85, 105);
    contactLines.forEach((line) => {
      doc.text(line, curX + 2.5, textY);
      textY += 3.1;
    });

    currentY += rowHeight;
  });

  // Footer di setiap halaman
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    // Garis pembatas footer
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.line(marginLeft, pageHeight - 9, marginLeft + contentWidth, pageHeight - 9);

    // Info Dokumen Resmi
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Dokumen Resmi Sekretariat DPP WALUBI • Website: https://walubi.or.id • Arsip & Basis Data Terpadu Rumah Ibadah Umat Buddha Indonesia',
      marginLeft,
      pageHeight - 5
    );

    // Penomoran Halaman
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text(`Halaman ${i} dari ${totalPages}`, marginLeft + contentWidth, pageHeight - 5, { align: 'right' });
  }

  // Nama file ekspor yang bersih dan representatif
  const safeMajelis = (majelisFilter || 'Semua').replace(/[^a-zA-Z0-9]/g, '_');
  const safeArea = (areaFilter || 'Semua').replace(/[^a-zA-Z0-9]/g, '_');
  const yyyymmdd = now.toISOString().slice(0, 10);
  const filename = `Direktori_Vihara_WALUBI_${safeMajelis}_${safeArea}_${yyyymmdd}.pdf`;

  // Simpan file
  doc.save(filename);

  return {
    filename,
    totalPages,
    totalCount: viharas.length
  };
}

/**
 * Ekspor Direktori Rumah Ibadah & Vihara ke Format Spreadsheet Excel (.xlsx)
 */
export async function exportViharaDirectoryExcel({
  viharas = [],
  majelisFilter = 'Semua',
  areaFilter = 'Semua',
  islandFilter = 'Semua'
} = {}) {
  if (!Array.isArray(viharas) || viharas.length === 0) {
    throw new Error('Tidak ada data rumah ibadah atau vihara yang dapat diekspor.');
  }

  // Dynamic import XLSX untuk menghemat ukuran bundle
  const XLSX = await import('xlsx');

  // Format data baris demi baris
  const rows = viharas.map((v, idx) => ({
    'No': idx + 1,
    'Nama Rumah Ibadah / Vihara': v.name || '',
    'Nama Mandarin': v.mandarinName || '',
    'Strata / Klasifikasi': v.tier || v.type || 'Vihara',
    'Majelis Anggota WALUBI': v.majelis || '',
    'Tipe Wilayah': v.areaType || 'Perkotaan',
    'Provinsi': v.province || '',
    'Kota / Kabupaten': v.city || '',
    'Alamat Lengkap': v.address || '',
    'Pimpinan / Kontak': v.leader || '',
    'No. Telepon / WhatsApp': v.phone || v.whatsapp || '',
    'Email': v.email || '',
    'Jadwal Puja Bakti': v.schedule || ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Set lebar kolom otomatis agar rapi saat dibuka di Microsoft Excel
  worksheet['!cols'] = [
    { wch: 6 },  // No
    { wch: 36 }, // Nama
    { wch: 20 }, // Nama Mandarin
    { wch: 22 }, // Strata
    { wch: 24 }, // Majelis
    { wch: 16 }, // Tipe Wilayah
    { wch: 22 }, // Provinsi
    { wch: 24 }, // Kota
    { wch: 60 }, // Alamat
    { wch: 28 }, // Pimpinan
    { wch: 22 }, // Telepon
    { wch: 30 }, // Email
    { wch: 45 }  // Jadwal
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Direktori Vihara WALUBI');

  const safeMajelis = (majelisFilter || 'Semua').replace(/[^a-zA-Z0-9]/g, '_');
  const safeArea = (areaFilter || 'Semua').replace(/[^a-zA-Z0-9]/g, '_');
  const safeIsland = (islandFilter || 'Semua').replace(/[^a-zA-Z0-9]/g, '_');
  const yyyymmdd = new Date().toISOString().slice(0, 10);
  const fileName = `Direktori_Vihara_WALUBI_${safeMajelis}_${safeArea}_${safeIsland}_${yyyymmdd}.xlsx`;

  XLSX.writeFile(workbook, fileName);
  return { success: true, count: rows.length, fileName };
}

