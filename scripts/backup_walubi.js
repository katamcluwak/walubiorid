import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const BACKUP_DIR = path.join(ROOT_DIR, 'server/backups');

/**
 * Membuat Cadangan Lengkap Sistem WALUBI (Database JSON, SQL Dump, & Uploads)
 * @returns {Promise<{success: boolean, fileName: string, filePath: string, sizeMB: string, time: string}>}
 */
export async function createFullBackup() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

  const now = new Date();
  const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const archiveName = `walubi-backup-${timestamp}.tar.gz`;
  const archivePath = path.join(BACKUP_DIR, archiveName);

  console.log(`[Backup] Memulai proses backup lengkap portal WALUBI: ${archiveName}`);

  // 1. Perbarui SQL Dump jika script dump ada
  try {
    const dumpScript = path.join(ROOT_DIR, 'scripts/generate_sql_dump.js');
    if (fs.existsSync(dumpScript)) {
      console.log('[Backup] Menghasilkan SQL dump mutakhir...');
      execSync(`node "${dumpScript}"`, { cwd: ROOT_DIR, stdio: 'pipe' });
    }
  } catch (dumpErr) {
    console.warn('[Backup Warning] Gagal generate SQL dump otomatis:', dumpErr.message);
  }

  // 2. Kumpulkan target yang akan dicadangkan
  const targets = [];
  if (fs.existsSync(path.join(ROOT_DIR, 'server/data'))) targets.push('server/data');
  if (fs.existsSync(path.join(ROOT_DIR, 'database/walubi_database.sql'))) targets.push('database/walubi_database.sql');
  if (fs.existsSync(path.join(ROOT_DIR, 'public/uploads'))) targets.push('public/uploads');

  if (targets.length === 0) {
    throw new Error('Tidak ada folder data atau uploads yang ditemukan untuk dicadangkan.');
  }

  // 3. Kompresi via tar czf
  const tarCmd = `tar -czf "${archivePath}" ${targets.map(t => `"${t}"`).join(' ')}`;
  execSync(tarCmd, { cwd: ROOT_DIR, stdio: 'pipe' });

  const stat = fs.statSync(archivePath);
  const sizeMB = (stat.size / (1024 * 1024)).toFixed(2) + ' MB';

  console.log(`[Backup] ✅ Berhasil mencadangkan ke: ${archivePath} (${sizeMB})`);

  // 4. Rotasi Otomatis: Hapus backup yang lebih tua dari 30 hari
  try {
    const files = fs.readdirSync(BACKUP_DIR);
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    for (const file of files) {
      if (file.endsWith('.tar.gz') || file.endsWith('.json')) {
        const filePath = path.join(BACKUP_DIR, file);
        const fstat = fs.statSync(filePath);
        if (fstat.mtimeMs < thirtyDaysAgo) {
          fs.unlinkSync(filePath);
          console.log(`[Backup Retention] Menghapus backup usang (>30 hari): ${file}`);
        }
      }
    }
  } catch (rotErr) {
    console.warn('[Backup Retention Warn]', rotErr.message);
  }

  return {
    success: true,
    fileName: archiveName,
    filePath: archivePath,
    sizeMB,
    time: now.toISOString()
  };
}

// Eksekusi langsung jika dipanggil via node scripts/backup_walubi.js
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createFullBackup()
    .then(res => {
      console.log('Selesai:', res);
      process.exit(0);
    })
    .catch(err => {
      console.error('Gagal:', err);
      process.exit(1);
    });
}
