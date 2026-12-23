#!/usr/bin/env node
import readline from 'readline';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { hashPassword } from '../server/passwordHelper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const credsFilePath = path.resolve(__dirname, '../server/data/admin_credentials.json');

async function main() {
  console.log('====================================================');
  console.log('  DPP WALUBI - Utilitas Reset Kata Sandi Admin (CLI)');
  console.log('====================================================\n');

  let newPassword = process.argv[2];
  let targetUser = (process.argv[3] || 'admin').toLowerCase();

  if (!newPassword) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    newPassword = await new Promise((resolve) => {
      rl.question(`Masukkan kata sandi baru untuk akun "${targetUser}": `, (answer) => {
        rl.close();
        resolve((answer || '').trim());
      });
    });
  }

  if (!newPassword || newPassword.length < 6) {
    console.error('❌ Gagal: Kata sandi minimal harus 6 karakter.');
    process.exit(1);
  }

  let creds = {};
  if (fs.existsSync(credsFilePath)) {
    try {
      creds = JSON.parse(fs.readFileSync(credsFilePath, 'utf8'));
    } catch {
      creds = {};
    }
  }

  const hashedPassword = hashPassword(newPassword);

  if (targetUser === 'kcbi') {
    creds['kcbi'] = {
      ...(creds['kcbi'] || {}),
      name: 'DPP KCBI (Keluarga Cendekiawan Buddhis Indonesia)',
      role: 'Administrator',
      email: 'sekretariat@kcbi.walubi.or.id',
      organization: 'Keluarga Cendekiawan Buddhis Indonesia',
      passwordHash: hashedPassword,
      updatedAt: new Date().toISOString()
    };
  } else {
    creds[targetUser] = {
      ...(creds[targetUser] || {}),
      name: creds[targetUser]?.name || 'Administrator DPP WALUBI',
      role: creds[targetUser]?.role || 'Super Administrator',
      email: creds[targetUser]?.email || 'dppwalubi@gmail.com',
      passwordHash: hashedPassword,
      updatedAt: new Date().toISOString()
    };
  }

  fs.writeFileSync(credsFilePath, JSON.stringify(creds, null, 2), 'utf8');

  console.log('✅ BERHASIL!');
  console.log(`Kata sandi untuk pengguna "${targetUser}" berhasil diperbarui dengan hash Scrypt yang aman.`);
  console.log(`Anda sekarang dapat login ke Panel Admin menggunakan username "${targetUser}" dan kata sandi baru tersebut.\n`);
}

main().catch((err) => {
  console.error('Terjadi kesalahan:', err.message);
  process.exit(1);
});
