import {
  runWithSanitizedComputedColors,
  sanitizeClonedDocumentForHtml2Canvas
} from './html2canvasColorSanitizer';

const DEFAULT_PDF_FILENAME = 'Hierarki_Bagan_Struktur_Organisasi_DPP_WALUBI_2025-2030.pdf';

/**
 * Exports a DOM organizational chart container into a crisp single- or multi-page A4 PDF.
 */
export async function exportBaganHierarchyPdf(element, filename = DEFAULT_PDF_FILENAME) {
  if (!element) {
    throw new Error('Elemen bagan tidak ditemukan.');
  }

  const [{ default: html2canvas }, jspdfModule] = await Promise.all([
    import('html2canvas'),
    import('jspdf')
  ]);
  const jsPDF = jspdfModule.jsPDF || jspdfModule.default?.jsPDF || jspdfModule.default;
  if (!jsPDF) {
    throw new Error('Gagal memuat modul PDF generator (jsPDF).');
  }

  // Wait briefly for any image decoding inside the org chart before capture
  const imgs = Array.from(element.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) =>
      img.complete ? Promise.resolve() : new Promise((res) => {
        img.addEventListener('load', res, { once: true });
        img.addEventListener('error', res, { once: true });
      })
    )
  );

  // Cap scale for very tall expanded diagrams so canvas size stays safe across browsers
  const estimatedHeight = Math.max(element.scrollHeight, element.offsetHeight, 600);
  const captureScale = estimatedHeight > 3200 ? 1.5 : 2;

  const canvas = await runWithSanitizedComputedColors((resolveColor) =>
    html2canvas(element, {
      scale: captureScale,
      useCORS: true,
      allowTaint: false,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: Math.max(element.scrollWidth, 1280),
      ignoreElements: (node) => node.classList?.contains('no-print'),
      onclone: (clonedDoc) => {
        sanitizeClonedDocumentForHtml2Canvas(clonedDoc, resolveColor);
      }
    })
  );

  const isPortraitContent = canvas.height > canvas.width * 1.05;
  const pdf = new jsPDF({
    orientation: isPortraitContent ? 'portrait' : 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const printableWidth = pageWidth - margin * 2;
  const printableHeight = pageHeight - margin * 2;

  const fullWidthMm = printableWidth;
  const fullHeightMm = (canvas.height / canvas.width) * fullWidthMm;

  // Fit on 1 page if height fits within 15% of single A4 page height; otherwise paginate cleanly
  if (fullHeightMm <= printableHeight * 1.15) {
    const scaleDown = fullHeightMm > printableHeight ? printableHeight / fullHeightMm : 1;
    const finalW = fullWidthMm * scaleDown;
    const finalH = fullHeightMm * scaleDown;
    const posX = margin + (printableWidth - finalW) / 2;
    const posY = margin + (printableHeight - finalH) / 2;
    const imgData = canvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', posX, posY, finalW, finalH, undefined, 'FAST');
  } else {
    const pxPerMm = canvas.width / printableWidth;
    const sliceMaxPx = Math.floor(printableHeight * pxPerMm);
    let offsetY = 0;
    let pageIdx = 0;

    while (offsetY < canvas.height) {
      const sliceHeightPx = Math.min(sliceMaxPx, canvas.height - offsetY);
      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = sliceHeightPx;

      const sliceCtx = sliceCanvas.getContext('2d');
      sliceCtx.fillStyle = '#ffffff';
      sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      sliceCtx.drawImage(
        canvas,
        0,
        offsetY,
        canvas.width,
        sliceHeightPx,
        0,
        0,
        canvas.width,
        sliceHeightPx
      );

      if (pageIdx > 0) pdf.addPage();
      const sliceHeightMm = (sliceHeightPx / canvas.width) * printableWidth;
      pdf.addImage(
        sliceCanvas.toDataURL('image/png'),
        'PNG',
        margin,
        margin,
        printableWidth,
        sliceHeightMm,
        undefined,
        'FAST'
      );

      offsetY += sliceHeightPx;
      pageIdx += 1;
    }
  }

  pdf.save(filename);
}
