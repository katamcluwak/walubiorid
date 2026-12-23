import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const UPLOADS_DIR = path.join(ROOT_DIR, 'public/uploads');
const DATA_DIR = path.join(ROOT_DIR, 'server/data');

/**
 * Memindai berkas di public/uploads yang tidak lagi dirujuk di database koleksi mana pun
 */
export function scanOrphanedUploads() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    return { totalFiles: 0, orphanedCount: 0, orphanedFiles: [], totalOrphanedBytes: 0, totalOrphanedSize: '0 KB' };
  }

  // 1. Kumpulkan seluruh isi teks database sebagai haystack pencarian referensi
  let allDatabaseContent = '';
  if (fs.existsSync(DATA_DIR)) {
    const jsonFiles = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));
    for (const jf of jsonFiles) {
      try {
        allDatabaseContent += ' ' + fs.readFileSync(path.join(DATA_DIR, jf), 'utf8');
      } catch (e) {}
    }
  }

  // Tambahkan juga pemeriksaan file walubiData.js jika ada
  const walubiDataPath = path.join(ROOT_DIR, 'src/data/walubiData.js');
  if (fs.existsSync(walubiDataPath)) {
    try {
      allDatabaseContent += ' ' + fs.readFileSync(walubiDataPath, 'utf8');
    } catch (e) {}
  }

  // 2. Telusuri seluruh berkas fisik di public/uploads
  const allPhysicalFiles = [];
  function walkDir(currentDir) {
    const list = fs.readdirSync(currentDir);
    for (const item of list) {
      if (item === '.DS_Store' || item === '.gitkeep') continue;
      const fullPath = path.join(currentDir, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        walkDir(fullPath);
      } else {
        const relativeToUploads = path.relative(UPLOADS_DIR, fullPath).replace(/\\/g, '/');
        allPhysicalFiles.push({
          fullPath,
          fileName: item,
          relativePath: `/uploads/${relativeToUploads}`,
          sizeBytes: stat.size,
          mtime: stat.mtime
        });
      }
    }
  }

  walkDir(UPLOADS_DIR);

  // 3. Tentukan berkas yatim (tidak tercantum di database)
  const orphaned = [];
  let totalOrphanedBytes = 0;

  for (const file of allPhysicalFiles) {
    // Abaikan poster default bawaan
    if (file.fileName.includes('sidebar-banner-pahlawan-2026')) continue;

    // Cek apakah nama berkas atau path lengkap muncul di haystack
    const isReferenced =
      allDatabaseContent.includes(file.fileName) ||
      allDatabaseContent.includes(file.relativePath);

    if (!isReferenced) {
      orphaned.push({
        fileName: file.fileName,
        relativePath: file.relativePath,
        sizeBytes: file.sizeBytes,
        sizeFormatted: file.sizeBytes > 1024 * 1024
          ? (file.sizeBytes / (1024 * 1024)).toFixed(1) + ' MB'
          : Math.round(file.sizeBytes / 1024) + ' KB',
        lastModified: file.mtime
      });
      totalOrphanedBytes += file.sizeBytes;
    }
  }

  const totalOrphanedSize = totalOrphanedBytes > 1024 * 1024
    ? (totalOrphanedBytes / (1024 * 1024)).toFixed(2) + ' MB'
    : Math.round(totalOrphanedBytes / 1024) + ' KB';

  return {
    totalScanned: allPhysicalFiles.length,
    orphanedCount: orphaned.length,
    orphanedFiles: orphaned,
    totalOrphanedBytes,
    totalOrphanedSize
  };
}

/**
 * Menghapus berkas yatim yang dipilih
 */
export function cleanupOrphanedUploads(targetRelativePaths = []) {
  const scan = scanOrphanedUploads();
  const orphanedMap = new Map(scan.orphanedFiles.map(f => [f.relativePath, f]));

  const pathsToDelete = Array.isArray(targetRelativePaths) && targetRelativePaths.length > 0
    ? targetRelativePaths.filter(p => orphanedMap.has(p))
    : scan.orphanedFiles.map(f => f.relativePath);

  let deletedCount = 0;
  let freedBytes = 0;
  const deletedFiles = [];

  for (const relPath of pathsToDelete) {
    try {
      const cleanRel = relPath.replace(/^\/uploads\//, '');
      const fullPath = path.join(UPLOADS_DIR, cleanRel);
      if (fs.existsSync(fullPath)) {
        const stat = fs.statSync(fullPath);
        fs.unlinkSync(fullPath);
        deletedCount++;
        freedBytes += stat.size;
        deletedFiles.push(relPath);
      }
    } catch (err) {
      console.warn(`Gagal menghapus berkas ${relPath}:`, err.message);
    }
  }

  const freedSize = freedBytes > 1024 * 1024
    ? (freedBytes / (1024 * 1024)).toFixed(2) + ' MB'
    : Math.round(freedBytes / 1024) + ' KB';

  return {
    success: true,
    deletedCount,
    freedBytes,
    freedSize,
    deletedFiles
  };
}
