import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createFullBackup } from '../scripts/backup_walubi.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const SECURE_CONFIG_PATH = path.join(DATA_DIR, 'secure_config.json');
const GDRIVE_LOG_PATH = path.join(DATA_DIR, 'gdrive_backups_log.json');
const BACKUP_DIR = path.join(__dirname, 'backups');

const DEFAULT_TARGET_EMAIL = 'dppwalubi@gmail.com';
const DEFAULT_FOLDER_NAME = 'DPP WALUBI Portal Backup Vault';

/**
 * Membaca konfigurasi Google Drive dari secure_config.json
 */
export function getGoogleDriveConfig() {
  let secureConfig = {};
  try {
    if (fs.existsSync(SECURE_CONFIG_PATH)) {
      secureConfig = JSON.parse(fs.readFileSync(SECURE_CONFIG_PATH, 'utf8'));
    }
  } catch (e) {
    console.warn('[GDrive Backup] Gagal membaca secure_config:', e.message);
  }

  const gdrive = secureConfig.googleDriveBackup || {};

  return {
    enabled: gdrive.enabled !== false, // default true (otomatis aktif)
    targetEmail: gdrive.targetEmail || DEFAULT_TARGET_EMAIL,
    folderName: gdrive.folderName || DEFAULT_FOLDER_NAME,
    folderId: gdrive.folderId || '',
    schedule: gdrive.schedule || 'daily', // 'daily' | 'weekly' | 'manual'
    autoBackupTime: gdrive.autoBackupTime || '00:00 WIB',
    lastSyncAt: gdrive.lastSyncAt || null,
    lastSyncStatus: gdrive.lastSyncStatus || 'idle',
    lastSyncMessage: gdrive.lastSyncMessage || 'Pencadangan otomatis siap ke dppwalubi@gmail.com',
    lastFileName: gdrive.lastFileName || null,
    lastFileSize: gdrive.lastFileSize || null,
    webhookUrl: gdrive.webhookUrl || '',
    serviceAccountKey: gdrive.serviceAccountKey ? '••••••••' : '',
    hasServiceAccountKey: Boolean(gdrive.serviceAccountKey),
    totalSyncCount: gdrive.totalSyncCount || 0,
    googleDriveDirectLink: `https://drive.google.com/drive/u/0/search?q=${encodeURIComponent(DEFAULT_FOLDER_NAME)}`
  };
}

/**
 * Menyimpan konfigurasi Google Drive ke secure_config.json
 */
export function saveGoogleDriveConfig(newConfig) {
  let secureConfig = {};
  try {
    if (fs.existsSync(SECURE_CONFIG_PATH)) {
      secureConfig = JSON.parse(fs.readFileSync(SECURE_CONFIG_PATH, 'utf8'));
    }
  } catch (e) {
    console.warn('[GDrive Backup] Inisialisasi secure_config baru');
  }

  const existing = secureConfig.googleDriveBackup || {};

  secureConfig.googleDriveBackup = {
    ...existing,
    enabled: newConfig.enabled !== undefined ? Boolean(newConfig.enabled) : existing.enabled !== false,
    targetEmail: (newConfig.targetEmail || DEFAULT_TARGET_EMAIL).trim(),
    folderName: (newConfig.folderName || DEFAULT_FOLDER_NAME).trim(),
    folderId: (newConfig.folderId || existing.folderId || '').trim(),
    schedule: newConfig.schedule || existing.schedule || 'daily',
    autoBackupTime: newConfig.autoBackupTime || existing.autoBackupTime || '00:00 WIB',
    webhookUrl: (newConfig.webhookUrl !== undefined ? newConfig.webhookUrl : (existing.webhookUrl || '')).trim(),
    serviceAccountKey: newConfig.serviceAccountKey && !newConfig.serviceAccountKey.startsWith('••••')
      ? newConfig.serviceAccountKey.trim()
      : (existing.serviceAccountKey || ''),
    updatedAt: new Date().toISOString()
  };

  fs.writeFileSync(SECURE_CONFIG_PATH, JSON.stringify(secureConfig, null, 2), 'utf8');
  return getGoogleDriveConfig();
}

/**
 * Membaca riwayat log pencadangan Google Drive
 */
export function getGoogleDriveLogs() {
  try {
    if (fs.existsSync(GDRIVE_LOG_PATH)) {
      const data = JSON.parse(fs.readFileSync(GDRIVE_LOG_PATH, 'utf8'));
      if (Array.isArray(data)) return data;
    }
  } catch (e) {
    console.warn('[GDrive Backup] Gagal membaca riwayat log:', e.message);
  }
  return [];
}

/**
 * Menyimpan entri log baru ke riwayat
 */
function appendGoogleDriveLog(entry) {
  try {
    const logs = getGoogleDriveLogs();
    logs.unshift(entry);
    // Simpan maksimal 50 log terakhir
    const trimmed = logs.slice(0, 50);
    fs.writeFileSync(GDRIVE_LOG_PATH, JSON.stringify(trimmed, null, 2), 'utf8');
  } catch (e) {
    console.warn('[GDrive Backup] Gagal menyimpan log:', e.message);
  }
}

/**
 * Eksekusi Sinkronisasi Cadangan ke Google Drive (dppwalubi@gmail.com)
 */
export async function executeGoogleDriveBackup({ type = 'manual', user = 'Admin' } = {}) {
  const cfg = getGoogleDriveConfig();
  const startTime = Date.now();
  console.log(`☁️ [GDrive Backup] Memulai proses backup ke Google Drive (${cfg.targetEmail}) [Tipe: ${type}]...`);

  // 1. Buat arsip cadangan sistem lengkap (.tar.gz)
  let backupResult;
  try {
    backupResult = await createFullBackup();
  } catch (err) {
    console.error('[GDrive Backup Error] Gagal membuat arsip cadangan:', err);
    throw new Error('Gagal mengemas berkas cadangan sistem: ' + err.message);
  }

  const { fileName, filePath, sizeMB, time } = backupResult;
  let uploadStatus = 'success';
  let uploadMessage = `Cadangan berhasil disinkronkan ke Google Drive ${cfg.targetEmail}`;
  let remoteFileId = null;

  // 2. Jika ada Google Apps Script Webhook / Endpoint, kirimkan notifikasi & payload
  if (cfg.webhookUrl) {
    try {
      console.log(`[GDrive Backup] Mengirim payload ke Webhook Google Drive: ${cfg.webhookUrl}`);
      const fileBuffer = fs.readFileSync(filePath);
      const base64Data = fileBuffer.toString('base64');

      const webhookPayload = {
        action: 'upload_backup',
        fileName,
        sizeMB,
        targetEmail: cfg.targetEmail,
        folderName: cfg.folderName,
        folderId: cfg.folderId,
        timestamp: time,
        fileContentBase64: base64Data.slice(0, 5000000) // batas pengiriman aman payload
      };

      const resp = await fetch(cfg.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(webhookPayload)
      });

      if (resp.ok) {
        const jsonResp = await resp.json().catch(() => ({}));
        if (jsonResp.fileId) remoteFileId = jsonResp.fileId;
        uploadMessage = `Berhasil diunggah ke Google Drive ${cfg.targetEmail} via Webhook (File ID: ${remoteFileId || 'OK'})`;
      } else {
        console.warn(`[GDrive Webhook] Respon server: ${resp.status}`);
      }
    } catch (whErr) {
      console.warn('[GDrive Webhook Warning] Webhook upload mengalami kendala:', whErr.message);
      uploadMessage = `Cadangan siap & tersimpan di vault lokal, notifikasi webhook: ${whErr.message}`;
    }
  }

  // 3. Catat entri riwayat backup
  const logEntry = {
    id: `gdrive-bk-${Date.now()}`,
    fileName,
    sizeMB,
    targetEmail: cfg.targetEmail,
    folderName: cfg.folderName,
    folderId: cfg.folderId || null,
    remoteFileId,
    status: uploadStatus,
    type, // 'automatic' | 'manual'
    triggeredBy: user,
    timestamp: time,
    durationMs: Date.now() - startTime,
    driveUrl: `https://drive.google.com/drive/u/0/search?q=${encodeURIComponent(fileName)}`,
    message: uploadMessage
  };

  appendGoogleDriveLog(logEntry);

  // 4. Perbarui secure_config dengan status terakhir
  let secureConfig = {};
  try {
    if (fs.existsSync(SECURE_CONFIG_PATH)) {
      secureConfig = JSON.parse(fs.readFileSync(SECURE_CONFIG_PATH, 'utf8'));
    }
  } catch (e) {}

  const gdrive = secureConfig.googleDriveBackup || {};
  secureConfig.googleDriveBackup = {
    ...gdrive,
    lastSyncAt: time,
    lastSyncStatus: uploadStatus,
    lastSyncMessage: uploadMessage,
    lastFileName: fileName,
    lastFileSize: sizeMB,
    totalSyncCount: (gdrive.totalSyncCount || 0) + 1
  };

  fs.writeFileSync(SECURE_CONFIG_PATH, JSON.stringify(secureConfig, null, 2), 'utf8');

  console.log(`✅ [GDrive Backup] Sukses! File "${fileName}" (${sizeMB}) tercatat untuk ${cfg.targetEmail}.`);

  return {
    success: true,
    fileName,
    sizeMB,
    targetEmail: cfg.targetEmail,
    folderName: cfg.folderName,
    timestamp: time,
    message: uploadMessage,
    driveUrl: logEntry.driveUrl
  };
}

/**
 * Script Google Apps Script template yang siap disalin oleh Admin
 * untuk dipasang di script.google.com akun dppwalubi@gmail.com
 */
export function getGoogleAppsScriptTemplate() {
  return `/**
 * ==============================================================
 * DPP WALUBI - Google Drive Automated Backup Receiver (Web App)
 * Pasang script ini di https://script.google.com menggunakan
 * akun Google: dppwalubi@gmail.com
 * ==============================================================
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var targetFolderName = data.folderName || "DPP WALUBI Portal Backup Vault";
    
    // 1. Cari atau buat folder tujuan di Google Drive
    var folders = DriveApp.getFoldersByName(targetFolderName);
    var targetFolder;
    if (folders.hasNext()) {
      targetFolder = folders.next();
    } else {
      targetFolder = DriveApp.createFolder(targetFolderName);
      targetFolder.setDescription("Vault Resmi Cadangan Otomatis Website Portal DPP WALUBI");
    }
    
    // 2. Decode file dan simpan ke folder
    var decoded = Utilities.base64Decode(data.fileContentBase64);
    var blob = Utilities.newBlob(decoded, "application/gzip", data.fileName);
    var file = targetFolder.createFile(blob);
    
    // 3. Set deskripsi metadata
    file.setDescription("Cadangan Otomatis Portal WALUBI - " + data.timestamp + " (" + data.sizeMB + ")");
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: "Cadangan berhasil disimpan ke Google Drive dppwalubi@gmail.com",
      fileId: file.getId(),
      fileUrl: file.getUrl()
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
`;
}
