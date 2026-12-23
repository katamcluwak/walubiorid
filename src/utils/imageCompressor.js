/**
 * imageCompressor.js
 * Utility untuk kompresi gambar di sisi klien (browser) menggunakan HTML5 Canvas.
 * Mengubah foto resolusi tinggi dari HP/kamera menjadi WebP/JPEG ringan (~150-400KB)
 * tanpa mengurangi ketajaman visual saat ditampilkan di web.
 */

export async function compressImage(file, options = {}) {
  const {
    maxWidth = 1600,
    maxHeight = 1200,
    quality = 0.82,
    mimeType = 'image/webp'
  } = options;

  if (!file || !(file instanceof Blob)) {
    throw new Error('File tidak valid');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Hitung rasio dimensi maksimal
        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context tidak tersedia'));
          return;
        }

        // Render gambar ke canvas
        ctx.drawImage(img, 0, 0, width, height);

        // Ekspor ke data URL WebP (fallback ke JPEG jika browser lama)
        let dataUrl = canvas.toDataURL(mimeType, quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        // Hitung perkiraan ukuran
        const head = 'data:image/webp;base64,';
        const sizeInBytes = Math.round(((dataUrl.length - head.length) * 3) / 4);

        resolve({
          dataUrl,
          width,
          height,
          originalSize: file.size,
          compressedSize: sizeInBytes,
          fileName: file.name
        });
      };

      img.onerror = () => reject(new Error('Gagal memproses file gambar'));
      img.src = event.target.result;
    };

    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

export function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
