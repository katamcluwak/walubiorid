#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createFullBackup } from './backup_walubi.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const BACKUP_DIR = path.join(ROOT_DIR, 'server/backups');
const LOG_FILE = path.join(BACKUP_DIR, 'cron_backup.log');

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}\n`;
  console.log(msg);
  try {
    fs.appendFileSync(LOG_FILE, line, 'utf8');
  } catch {}
}

async function runDailyCron() {
  log('=====================================================');
  log('  DPP WALUBI - Penjadwalan Backup Harian Otomatis');
  log('=====================================================');

  try {
    const backupRes = await createFullBackup();
    log(`✅ Backup lokal sukses: ${backupRes.fileName} (${backupRes.sizeMB} MB)`);

    // Rotasi & Pembersihan Cadangan Lama (> 30 hari)
    if (fs.existsSync(BACKUP_DIR)) {
      const files = fs.readdirSync(BACKUP_DIR);
      const now = Date.now();
      const maxAgeMs = 30 * 24 * 60 * 60 * 1000; // 30 hari
      let removedCount = 0;

      for (const f of files) {
        if (f.startsWith('walubi-backup-') && (f.endsWith('.tar.gz') || f.endsWith('.json'))) {
          const filePath = path.join(BACKUP_DIR, f);
          const stat = fs.statSync(filePath);
          if (now - stat.mtimeMs > maxAgeMs) {
            fs.unlinkSync(filePath);
            removedCount++;
            log(`🧹 Menghapus arsip lama: ${f}`);
          }
        }
      }
      if (removedCount > 0) {
        log(`Pembersihan arsip selesai: ${removedCount} berkas lama telah dirotasi.`);
      }
    }

    log('Proses pencadangan harian selesai secara paripurna.');
  } catch (err) {
    log(`❌ Kesalahan pencadangan harian: ${err.message}`);
    process.exit(1);
  }
}

runDailyCron();
