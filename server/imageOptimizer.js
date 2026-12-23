import sharp from 'sharp';
import path from 'path';

/**
 * Konfigurasi dimensi maksimal berdasarkan kategori berkas
 */
const CATEGORY_DIMENSIONS = {
  leaders: { maxWidth: 800, maxHeight: 1200 }, // Pasfoto profil pengurus / 4x6 portrait
  staff: { maxWidth: 800, maxHeight: 1200 },   // Pasfoto staf sekretariat
  avatar: { maxWidth: 600, maxHeight: 600 },    // Avatar profil
  banners: { maxWidth: 1920, maxHeight: 1080 }, // Banner hero lebar
  general: { maxWidth: 1600, maxHeight: 1600 }, // Foto artikel berita, baksos, kegiatan
  vihara: { maxWidth: 1600, maxHeight: 1200 },  // Dokumentasi vihara
  pdf: null // Non-gambar dilewati
};

/**
 * Daftar MIME type gambar yang didukung Sharp
 */
const SUPPORTED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/tiff',
  'image/bmp',
  'image/avif'
]);

/**
 * Mengecek apakah MIME type termasuk gambar yang didukung
 * @param {string} mimeType 
 * @returns {boolean}
 */
export function isImageMime(mimeType) {
  if (!mimeType) return false;
  const cleanMime = String(mimeType).toLowerCase().split(';')[0].trim();
  return SUPPORTED_IMAGE_MIMES.has(cleanMime);
}

/**
 * Mengompresi dan mengonversi buffer gambar ke format WebP modern
 * @param {Buffer} buffer - Buffer gambar asli
 * @param {Object} options - Opsi kompresi
 * @param {string} [options.category='general'] - Kategori foto ('leaders', 'staff', 'general', dll)
 * @param {number} [options.quality=82] - Kualitas WebP (1-100, default: 82)
 * @param {number} [options.maxWidth] - Batas lebar kustom
 * @param {number} [options.maxHeight] - Batas tinggi kustom
 * @returns {Promise<{
 *   buffer: Buffer,
 *   format: string,
 *   mimeType: string,
 *   extension: string,
 *   width: number,
 *   height: number,
 *   originalSize: number,
 *   compressedSize: number,
 *   savingsPercent: number,
 *   isOptimized: boolean
 * }>}
 */
export async function optimizeImage(buffer, options = {}) {
  const {
    category = 'general',
    quality = 82,
    maxWidth: customMaxWidth,
    maxHeight: customMaxHeight
  } = options;

  const originalSize = buffer.length;

  try {
    const image = sharp(buffer);
    const metadata = await image.metadata();

    // Jika berkas bukan gambar valid, kembalikan buffer asli
    if (!metadata.format) {
      return {
        buffer,
        format: 'original',
        mimeType: 'application/octet-stream',
        extension: '',
        width: 0,
        height: 0,
        originalSize,
        compressedSize: originalSize,
        savingsPercent: 0,
        isOptimized: false
      };
    }

    // Tentukan batas dimensi maksimum
    const preset = CATEGORY_DIMENSIONS[category] || CATEGORY_DIMENSIONS.general;
    const maxWidth = customMaxWidth || (preset ? preset.maxWidth : 1600);
    const maxHeight = customMaxHeight || (preset ? preset.maxHeight : 1600);

    // Siapkan pipeline transformasi sharp
    let pipeline = image.rotate(); // Hormati orientasi EXIF kamera secara otomatis

    // Resize jika melebihi batas (fit inside, tanpa membesarkan gambar kecil)
    if (metadata.width > maxWidth || metadata.height > maxHeight) {
      pipeline = pipeline.resize({
        width: maxWidth,
        height: maxHeight,
        fit: 'inside',
        withoutEnlargement: true
      });
    }

    // Konversi ke WebP dengan kompresi berkualitas tinggi
    const optimizedBuffer = await pipeline
      .webp({
        quality,
        effort: 4, // 0-6, 4 adalah sweet spot kecepatan vs rasio kompresi
        smartSubsample: true
      })
      .toBuffer();

    const optimizedMetadata = await sharp(optimizedBuffer).metadata();
    const compressedSize = optimizedBuffer.length;
    const savingsPercent = Math.max(0, Math.round(((originalSize - compressedSize) / originalSize) * 100));

    return {
      buffer: optimizedBuffer,
      format: 'webp',
      mimeType: 'image/webp',
      extension: '.webp',
      width: optimizedMetadata.width || metadata.width,
      height: optimizedMetadata.height || metadata.height,
      originalSize,
      compressedSize,
      savingsPercent,
      isOptimized: true
    };
  } catch (err) {
    console.warn('[ImageOptimizer] Gagal mengompresi gambar, menggunakan buffer asli:', err.message);
    return {
      buffer,
      format: 'original',
      mimeType: 'application/octet-stream',
      extension: '',
      width: 0,
      height: 0,
      originalSize,
      compressedSize: originalSize,
      savingsPercent: 0,
      isOptimized: false,
      error: err.message
    };
  }
}
