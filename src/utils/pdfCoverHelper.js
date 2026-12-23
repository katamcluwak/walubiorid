import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { parseGoogleDriveUrl } from './googleDrive';
import { uploadFile } from './fileUploadHelper';

if (typeof window !== 'undefined' && pdfjsLib?.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
}

// In-memory cache for extracted covers by pdfUrl
const coverMemoryCache = new Map();
const coverErrorCache = new Map();
const inFlightExtractions = new Map();
const ERROR_CACHE_TTL_MS = 60 * 1000;

/**
 * Mengonversi URL PDF (Google Drive / Direct / Local) ke URL fetch yang bebas CORS
 */
export function resolvePdfFetchUrl(pdfUrl) {
  if (!pdfUrl) return '';
  const clean = String(pdfUrl).trim();
  const drive = parseGoogleDriveUrl(clean);
  if (drive.isGoogleDrive && drive.fileId) {
    return `/api/pdf-proxy?id=${drive.fileId}`;
  }
  if (clean.startsWith('data:') || clean.startsWith('blob:')) {
    return clean;
  }
  if (clean.startsWith('http://') || clean.startsWith('https://')) {
    return `/api/pdf-proxy?url=${encodeURIComponent(clean)}`;
  }
  return clean;
}

/**
 * Mengekstrak Halaman Pertama (Cover) dari Berkas PDF secara Real-Time
 * @param {string} pdfUrl - URL berkas PDF (Google Drive link / direct link / local path)
 * @param {object} options - { maxWidth?: number, quality?: number }
 * @returns {Promise<{success: boolean, coverDataUrl: string, numPages: number, error?: string}>}
 */
export async function extractPdfCover(pdfUrl, { maxWidth = 700, quality = 0.90 } = {}) {
  if (!pdfUrl || typeof window === 'undefined') {
    return { success: false, error: 'URL PDF tidak valid.' };
  }

  const cacheKey = String(pdfUrl).trim();
  if (coverMemoryCache.has(cacheKey)) {
    return coverMemoryCache.get(cacheKey);
  }
  const recentErr = coverErrorCache.get(cacheKey);
  if (recentErr && Date.now() < recentErr.expiresAt) {
    return recentErr.result;
  }
  if (inFlightExtractions.has(cacheKey)) {
    return inFlightExtractions.get(cacheKey);
  }

  const fetchUrl = resolvePdfFetchUrl(pdfUrl);
  if (!fetchUrl) {
    return { success: false, error: 'Gagal memetakan URL PDF.' };
  }

  const taskPromise = (async () => {
  try {
    const loadingTask = pdfjsLib.getDocument({
      url: fetchUrl,
      cMapUrl: 'https://unpkg.com/pdfjs-dist@legacy/cmaps/',
      cMapPacked: true
    });

    const doc = await loadingTask.promise;
    const numPages = doc.numPages || 1;
    const page = await doc.getPage(1);

    const baseViewport = page.getViewport({ scale: 1.0 });
    const scale = Math.max(1.0, Math.min(2.0, maxWidth / baseViewport.width));
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d', { alpha: false });

    // Background putih bersih
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: ctx,
      viewport
    }).promise;

    const coverDataUrl = canvas.toDataURL('image/jpeg', quality);

    // Ekstraksi metadata dan teks lembar awal untuk pengisian otomatis (Auto-Fill Form)
    let pageText = '';
    let metaInfo = {};
    try {
      const meta = await doc.getMetadata();
      metaInfo = meta?.info || {};
    } catch (e) {}

    try {
      const textContent = await page.getTextContent();
      pageText = (textContent?.items || []).map(item => item.str).join(' ');
      if (numPages > 1) {
        const page2 = await doc.getPage(2);
        const textContent2 = await page2.getTextContent();
        pageText += ' ' + (textContent2?.items || []).map(item => item.str).join(' ');
      }
    } catch (e) {}

    // Deteksi Tahun & Buddhist Era (BE)
    // 1. Prioritaskan deteksi Buddhist Era (BE) 25xx (karena BE adalah penanggalan resmi Waisak)
    const beMatch = pageText.match(/\b(25[4-7]\d)\s*(?:BE)?\b/i);
    let detectedBe = beMatch ? beMatch[1] : '';
    let detectedYear = '';

    if (detectedBe) {
      // Jika BE terdeteksi, hitung tahun Masehi: BE - 544 (contoh: 2570 BE -> 2026, 2556 BE -> 2012)
      detectedYear = String(Number(detectedBe) - 544);
    } else {
      // Jika BE tidak ditemukan, cari 4 digit tahun Masehi
      const yearMatch = pageText.match(/\b(19\d{2}|20[0-3]\d)\b/);
      detectedYear = yearMatch ? yearMatch[1] : (metaInfo.CreationDate?.slice(2, 6) || String(new Date().getFullYear()));
      detectedBe = String(Number(detectedYear) + 544);
    }

    // Deteksi Bulan Pelaksanaan
    let detectedMonth = `Mei ${detectedYear}`;
    const monthMatch = pageText.match(/\b(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s*(?:20\d\d)?\b/i);
    if (monthMatch) {
      detectedMonth = monthMatch[0].includes(detectedYear) ? monthMatch[0] : `${monthMatch[1]} ${detectedYear}`;
    }

    // Deteksi Tema Waisak
    let detectedTheme = '';
    const themeMatch = pageText.match(/Tema\s*[:\-]\s*["“]?([^"”\n\r]{15,180})["”]?/i);
    if (themeMatch) {
      detectedTheme = themeMatch[1].trim();
    } else {
      detectedTheme = 'Untuk Hidup Bahagia Sebagai Makhluk dan Manusia, Marilah Kita Meningkatkan Kesadaran yang Diajarkan oleh Sang Buddha';
    }

    // Deteksi Nomor Edisi Majalah jika dokumen Majalah Warta WALUBI
    const edisiMajalahMatch = pageText.match(/Edisi\s*(?:No\.?)?\s*(\d+)/i) || (metaInfo.Title && metaInfo.Title.match(/Edisi\s*(\d+)/i));
    const detectedEdisiNum = edisiMajalahMatch ? edisiMajalahMatch[1] : '';

    const autoFillData = {
      title: `Buku Acara & Panduan Tri Suci Waisak Nasional ${detectedBe} BE / ${detectedYear}`,
      edition: `Waisak ${detectedBe} BE • Candi Agung Borobudur`,
      year: detectedYear,
      be: detectedBe,
      month: detectedMonth,
      location: 'Candi Mendut & Candi Agung Borobudur, Magelang',
      pages: numPages,
      badge: '',
      theme: detectedTheme,
      buttonText: 'Buka Buku Acara',
      magazineTitle: detectedEdisiNum ? `Majalah Warta WALUBI - Edisi ${detectedEdisiNum}` : `Majalah Warta WALUBI`,
      magazineEdition: detectedEdisiNum ? `Edisi ${detectedEdisiNum}` : 'Edisi Khusus'
    };

    const result = {
      success: true,
      coverDataUrl,
      numPages,
      width: canvas.width,
      height: canvas.height,
      autoFillData,
      rawTextSample: pageText.slice(0, 300)
    };

    coverMemoryCache.set(cacheKey, result);

    // Bersihkan task
    try {
      doc.cleanup();
      doc.destroy();
    } catch (e) {}

    return result;
  } catch (err) {
    console.warn('[PDF Cover Extractor Error]', err);
    const errResult = {
      success: false,
      error: err.message || 'Gagal mengekstrak sampul PDF'
    };
    coverErrorCache.set(cacheKey, { result: errResult, expiresAt: Date.now() + ERROR_CACHE_TTL_MS });
    return errResult;
  } finally {
    inFlightExtractions.delete(cacheKey);
  }
  })();

  inFlightExtractions.set(cacheKey, taskPromise);
  return taskPromise;
}

/**
 * Menyimpan data URL sampul ke server sebagai berkas fisik di /uploads/general/
 */
export async function persistExtractedCoverToServer(coverDataUrl, baseName = 'sampul-pdf') {
  if (!coverDataUrl || !coverDataUrl.startsWith('data:image/')) {
    return coverDataUrl;
  }

  try {
    // Ubah dataURL ke berkas Blob
    const arr = coverDataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    const blob = new Blob([u8arr], { type: mime });
    const safeTitle = String(baseName).toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 30);
    const file = new File([blob], `cover_${safeTitle}_${Date.now()}.jpg`, { type: 'image/jpeg' });

    const res = await uploadFile(file, 'general');
    if (res && res.url) {
      return res.url;
    }
  } catch (e) {
    console.warn('Gagal persist sampul ke server, menggunakan data URL:', e);
  }

  return coverDataUrl;
}
