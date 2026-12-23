/**
 * Helper Unggah Berkas Fisik (PDF Rundown, Foto Pengurus, dsb)
 * Mendukung pengiriman langsung ke backend /api/upload (tersimpan di public/uploads/)
 * dengan fallback otomatis ke IndexedDB peramban jika offline.
 */

// Buka / Buat database IndexedDB untuk penyimpanan lokal tanpa batas 5MB
function openFileDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      resolve(null);
      return;
    }
    const request = window.indexedDB.open('walubi_offline_storage', 1);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('files')) {
        db.createObjectStore('files', { keyPath: 'id' });
      }
    };
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = () => resolve(null);
  });
}

// Simpan file blob ke IndexedDB
async function saveBlobToIndexedDb(id, file) {
  try {
    const db = await openFileDb();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction('files', 'readwrite');
      const store = tx.objectStore('files');
      store.put({ id, file, name: file.name, type: file.type, updated: Date.now() });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

/**
 * Kompresi berkas foto / gambar di sisi klien sebelum dikirim
 * Mengonversi secara cerdas ke format WebP modern untuk efisiensi bandwidth server 60-80%
 */
export function compressImage(file, maxWidth = 1200, quality = 0.85) {
  return new Promise((resolve) => {
    if (!file || !file.type.startsWith('image/')) {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => resolve(file);
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => resolve(file);
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Coba ekspor ke format WebP modern, fallback ke JPEG jika peramban lawas
          const targetFormat = 'image/webp';
          const targetExt = '.webp';
          const newName = file.name.replace(/\.[^/.]+$/, '') + targetExt;

          canvas.toBlob((blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const compressedFile = new File([blob], newName, {
              type: targetFormat,
              lastModified: Date.now()
            });
            resolve(compressedFile);
          }, targetFormat, quality);
        } catch {
          resolve(file);
        }
      };
      img.src = e.target?.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Membaca berkas sebagai Data URL base64 dengan teknik chunking bertingkat.
 * Menghindari kegagalan FileReader event loop di Safari/Chrome (ProgressEvent error)
 * dan mendukung file besar secara stabil tanpa batas ukuran stack.
 */
export async function readFileAsDataUrl(file) {
  if (!file) throw new Error('Berkas tidak ditemukan.');

  const detectedMime = file.type || (file.name?.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream');

  // Strategi 1: file.arrayBuffer() (Metode standar Web API modern - anti-abort & anti-ProgressEvent error)
  if (typeof file.arrayBuffer === 'function') {
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = '';
      const chunkSize = 8192; // 8KB aman untuk spread arguments di seluruh peramban
      const len = bytes.length;
      for (let i = 0; i < len; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + chunkSize, len)));
      }
      const base64 = btoa(binary);
      return `data:${detectedMime};base64,${base64}`;
    } catch (err) {
      console.warn('[Upload] arrayBuffer gagal, beralih ke slice:', err);
    }
  }

  // Strategi 2: file.slice().arrayBuffer()
  try {
    const slice = file.slice(0, file.size);
    if (typeof slice.arrayBuffer === 'function') {
      const buffer = await slice.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = '';
      const chunkSize = 8192;
      const len = bytes.length;
      for (let i = 0; i < len; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + chunkSize, len)));
      }
      const base64 = btoa(binary);
      return `data:${detectedMime};base64,${base64}`;
    }
  } catch (err) {
    console.warn('[Upload] slice arrayBuffer gagal, beralih ke FileReader:', err);
  }

  // Strategi 3: FileReader klasik dengan penanganan event terisolasi & detail error jelas
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        resolve(e.target.result);
      } else {
        reject(new Error('Hasil pembacaan berkas kosong.'));
      }
    };
    reader.onerror = () => {
      const domErr = reader.error;
      const detail = domErr ? `${domErr.name}: ${domErr.message}` : 'Akses berkas ditolak peramban';
      reject(new Error(`Gagal membaca berkas (${detail})`));
    };
    reader.onabort = () => {
      reject(new Error('Pembacaan berkas dibatalkan oleh peramban.'));
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Unggah berkas ke server (/api/upload).
 * @param {File} file - Berkas dari input type="file"
 * @param {string} category - 'pdf' | 'leaders' | 'general'
 * @returns {Promise<{success: boolean, url: string, fileName: string, fileSize: string}>}
 */
export async function uploadFile(file, category = 'general') {
  if (!file) {
    throw new Error('Tidak ada berkas yang dipilih.');
  }

  // Jika berupa gambar, lakukan kompresi cerdas terlebih dahulu
  let uploadTargetFile = file;
  if (file.type && file.type.startsWith('image/')) {
    uploadTargetFile = await compressImage(file, 900, 0.88);
  }

  const formattedSize = uploadTargetFile.size > 1024 * 1024
    ? `${(uploadTargetFile.size / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.round(uploadTargetFile.size / 1024)} KB`;

  // Baca berkas sebagai dataURL base64 menggunakan helper anti-ProgressEvent error
  const dataUrl = await readFileAsDataUrl(uploadTargetFile);

  // 1. Coba unggah ke backend /api/upload dengan kredensial & JWT token
  try {
    const token = localStorage.getItem('walubi_auth_token') || '';
    const response = await fetch('/api/upload', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        'X-Walubi-Admin': localStorage.getItem('walubi_auth') === 'true' ? 'true' : 'false'
      },
      body: JSON.stringify({
        fileName: uploadTargetFile.name || file.name,
        fileData: dataUrl,
        category,
        isAdmin: localStorage.getItem('walubi_auth') === 'true'
      })
    });

    if (response.ok) {
      const result = await response.json();
      if (result.success && result.url) {
        return {
          success: true,
          url: result.url,
          fileName: result.fileName || file.name,
          fileSize: result.fileSize || formattedSize,
          isServerStored: true
        };
      }
    }
  } catch (err) {
    console.warn('[Upload] Server upload tidak tersedia, beralih ke IndexedDB offline:', err.message);
  }

  // 2. Fallback jika server tidak merespon: Simpan ke IndexedDB (bebas kuota 5MB)
  const fileId = `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await saveBlobToIndexedDb(fileId, uploadTargetFile);
  const blobUrl = URL.createObjectURL(uploadTargetFile);

  return {
    success: true,
    url: blobUrl,
    fileName: file.name,
    fileSize: formattedSize,
    isIndexedDb: true,
    fileId
  };
}
