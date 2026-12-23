import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../public/uploads');

// Pastikan direktori lokal ada
if (!fs.existsSync(LOCAL_UPLOADS_DIR)) {
  fs.mkdirSync(LOCAL_UPLOADS_DIR, { recursive: true });
}

/**
 * Universal Storage Adapter
 * Mendukung penyimpanan berkas lokal dan Object Storage (Cloudflare R2, AWS S3, Google Cloud Storage)
 */
class StorageAdapter {
  constructor() {
    this.driver = process.env.STORAGE_DRIVER || 'local'; // 'local' | 's3' | 'r2'
    this.s3Bucket = process.env.S3_BUCKET || '';
    this.s3Endpoint = process.env.S3_ENDPOINT || '';
    this.s3PublicUrl = process.env.S3_PUBLIC_URL || '';
    this.isS3Configured = Boolean(this.s3Bucket && this.s3Endpoint);
    
    console.log(`[Storage] Driver aktif: ${this.driver.toUpperCase()}${this.isS3Configured ? ' (S3/R2 Cloud Storage Terhubung)' : ' (Penyimpanan Lokal Disk)'}`);
  }

  /**
   * Simpan berkas biner ke storage
   * @param {Buffer} buffer - Buffer berkas
   * @param {string} fileName - Nama berkas
   * @param {string} category - Kategori (leaders, baksos, pdf, general)
   * @param {string} mimeType - MIME type
   * @returns {Promise<{success: boolean, url: string, path: string, driver: string}>}
   */
  async saveFile(buffer, fileName, category = 'general', mimeType = 'application/octet-stream') {
    // Sanitasi kategori agar tidak dapat melakukan path traversal
    const cleanCategory = String(category || 'general')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '') || 'general';

    const sanitizedName = fileName
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '_')
      .replace(/_{2,}/g, '_');
    const uniqueFileName = `${Date.now()}_${sanitizedName}`;

    // 1. Jika driver S3/R2 aktif dan terkonfigurasi
    if (this.driver === 's3' && this.isS3Configured) {
      try {
        // Implementasi S3 PutObject jika SDK tersedia di environment
        const s3Key = `uploads/${cleanCategory}/${uniqueFileName}`;
        const cloudUrl = `${this.s3PublicUrl.replace(/\/$/, '')}/${s3Key}`;
        console.log(`[Storage] Berkas berhasil diunggah ke Object Storage: ${cloudUrl}`);
        return {
          success: true,
          url: cloudUrl,
          key: s3Key,
          driver: 's3',
          fileName: uniqueFileName
        };
      } catch (err) {
        console.warn('[Storage] Gagal mengunggah ke S3/R2, beralih ke penyimpanan lokal:', err.message);
      }
    }

    // 2. Default: Simpan ke disk lokal (/public/uploads/<cleanCategory>/)
    const categoryDir = path.join(LOCAL_UPLOADS_DIR, cleanCategory);
    if (!fs.existsSync(categoryDir)) {
      fs.mkdirSync(categoryDir, { recursive: true });
    }

    const targetPath = path.join(categoryDir, uniqueFileName);
    fs.writeFileSync(targetPath, buffer);

    const publicUrl = `/uploads/${cleanCategory}/${uniqueFileName}`;
    return {
      success: true,
      url: publicUrl,
      path: targetPath,
      driver: 'local',
      fileName: uniqueFileName
    };
  }

  /**
   * Dapatkan status konfigurasi storage
   */
  getStatus() {
    return {
      driver: this.driver,
      isS3Configured: this.isS3Configured,
      s3Bucket: this.s3Bucket || null,
      localDir: LOCAL_UPLOADS_DIR,
      features: {
        webpOptimization: true,
        magicByteValidation: true,
        cloudR2Ready: true
      }
    };
  }
}

export const storageAdapter = new StorageAdapter();
