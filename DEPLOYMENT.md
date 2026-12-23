# 📘 PANDUAN DEPLOYMENT & GO-LIVE PRODUKSI
## Portal Resmi DPP WALUBI (Perwakilan Umat Buddha Indonesia)
**Domain Produksi:** `https://walubi.or.id` • **Versi:** 1.0.0 (Production-Ready)

---

## 📑 DAFTAR ISI
1. [Arsitektur Sistem & Spesifikasi](#1-arsitektur-sistem--spesifikasi)
2. [Persiapan Server VPS (Ubuntu 22.04 / 24.04 LTS)](#2-persiapan-server-vps)
3. [Metode A: Deployment PM2 + Nginx + Certbot SSL (Direkomendasikan)](#3-metode-a-deployment-pm2--nginx--certbot-ssl)
4. [Metode B: Deployment Kontainer Docker & Docker Compose](#4-metode-b-deployment-kontainer-docker--docker-compose)
5. [Konfigurasi Basis Data MySQL](#5-konfigurasi-basis-data-mysql)
6. [Otomatisasi Backup & Pemulihan (Disaster Recovery)](#6-otomatisasi-backup--pemulihan)
7. [Checklist Go-Live & Audit Keamanan Akhir](#7-checklist-go-live--audit-keamanan-akhir)

---

## 1. Arsitektur Sistem & Spesifikasi

Portal DPP WALUBI dirancang dengan arsitektur modern berkinerja tinggi:
- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, PDF Viewer & Reader Flipbook.
- **Backend:** Node.js Express (ESM), REST API, Rate Limiting, Scrypt Password Hashing, JWT Secure Cookies.
- **Dual-Engine Persistence:**
  - *Embedded High-Speed JSON DB* (Fail-safe, zero external dependency).
  - *MySQL 8.0+ Enterprise Relational DB* (18 tabel relasional lengkap terindeks).
- **Web Server & Reverse Proxy:** Nginx dengan Gzip Compression, HTTP/2, dan Let's Encrypt TLSv1.3 SSL.
- **Otomatisasi Bawaan:** Dynamic XML Sitemap generator, robots.txt, auto-snapshot backup harian (rotasi 30 hari), dan crawler meta-tag OpenGraph (WhatsApp, Facebook, Twitter).

### Spesifikasi Server yang Direkomendasikan
| Komponen | Spesifikasi Minimum | Rekomendasi Produksi |
| :--- | :--- | :--- |
| **CPU** | 1 Core vCPU | 2 - 4 Core vCPU |
| **RAM** | 1 GB (dengan swap 2GB) | 2 GB - 4 GB |
| **Penyimpanan** | 20 GB SSD | 40 - 80 GB NVMe SSD |
| **Sistem Operasi** | Ubuntu 22.04 LTS | Ubuntu 22.04 / 24.04 LTS |
| **Node.js** | v18 LTS | v20 LTS / v22 LTS |
| **MySQL** | MySQL 5.7+ / MariaDB 10.3+ | MySQL 8.0+ |

---

## 2. Persiapan Server VPS

Hubungkan ke server VPS via SSH sebagai `root` atau pengguna `sudo`:

```bash
ssh user@ip-server-anda
```

### 2.1 Perbarui Sistem Operasi & Pasang Utilitas Dasar
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl wget git build-essential ufw nginx certbot python3-certbot-nginx
```

### 2.2 Konfigurasi Firewall (UFW)
```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

### 2.3 Pasang Node.js 20 LTS (NodeSource)
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v # Pastikan v20.x terpasang
npm -v
```

### 2.4 Pasang PM2 (Process Manager)
```bash
sudo npm install -g pm2
```

---

## 3. Metode A: Deployment PM2 + Nginx + Certbot SSL

*Metode ini memberikan performa terbaik dengan konsumsi memori terendah dan kemudahan pemeliharaan.*

### 3.1 Unduh Berkas Proyek ke Direktori Web
```bash
sudo mkdir -p /var/www/walubi-portal
sudo chown -R $USER:$USER /var/www/walubi-portal
cd /var/www/walubi-portal

# Salin seluruh berkas proyek Anda ke folder ini (atau git clone):
# git clone <repository-url> .
```

### 3.2 Pasang Dependency & Build Aplikasi
```bash
# 1. Pasang dependency frontend
npm install

# 2. Pasang dependency backend server
cd server && npm install && cd ..

# 3. Build frontend SPA untuk produksi (menghasilkan folder /dist)
npm run build
```

### 3.3 Konfigurasi File Environment Server (`server/.env`)
Buat file `server/.env`:
```bash
nano server/.env
```
Isi konfigurasi berikut:
```env
PORT=5000
NODE_ENV=production

# Kunci Rahasia JWT (Wajib ganti dengan string acak yang kuat!)
JWT_SECRET=GantiDenganStringSangatRahasiaDanAcak64KarakterWALUBI2026

# Konfigurasi Database MySQL (Opsional jika menggunakan MySQL lokal/remote)
DB_HOST=localhost
DB_PORT=3306
DB_USER=walubi_user
DB_PASSWORD=PasswordDatabaseAman_2026
DB_NAME=walubi_db

# API Key Google Gemini (untuk kurasi dan terjemahan berita warta Buddha dunia)
GEMINI_API_KEY=AIzaSy...
```

### 3.4 Jalankan Backend Menggunakan PM2
```bash
cd /var/www/walubi-portal

# Jalankan server
pm2 start server/index.js --name "walubi-backend"

# Simpan state PM2 agar otomatis jalan setelah server reboot
pm2 save
sudo pm2 startup systemd -u $USER --hp /home/$USER
```

Periksa status proses:
```bash
pm2 status
pm2 logs walubi-backend
```

### 3.5 Konfigurasi Nginx
Salin template `nginx.conf` ke konfigurasi sites Nginx:
```bash
sudo cp /var/www/walubi-portal/nginx.conf /etc/nginx/sites-available/walubi.or.id
sudo ln -s /etc/nginx/sites-available/walubi.or.id /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
```

Uji sintaks Nginx dan muat ulang:
```bash
sudo nginx -t
sudo systemctl reload nginx
```

### 3.6 Pasang Sertifikat SSL Otomatis (Let's Encrypt)
Pastikan DNS domain `walubi.or.id` dan `www.walubi.or.id` sudah mengarah ke IP VPS Anda:
```bash
sudo certbot --nginx -d walubi.or.id -d www.walubi.or.id
```
Pilih opsi **Redirect HTTP to HTTPS** jika diminta. Certbot akan memperbarui sertifikat secara otomatis setiap 90 hari.

---

## 4. Metode B: Deployment Kontainer Docker & Docker Compose

*Metode ini sangat cocok jika server Anda menggunakan lingkungan Docker terisolasi.*

### 4.1 Pasang Docker & Docker Compose di VPS
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

### 4.2 Jalankan Proyek dengan 1 Perintah
Masuk ke direktori proyek dan jalankan:
```bash
cd /var/www/walubi-portal
docker compose up -d --build
```

### 4.3 Cek Status Kontainer
```bash
docker compose ps
docker compose logs -f walubi-app
```
Kontainer `walubi-portal-app` akan aktif di port `5000` dan otomatis terkoneksi ke kontainer basis data `walubi-mysql`.

---

## 5. Konfigurasi Basis Data MySQL

Jika Anda memilih mengoperasikan database MySQL mandiri di VPS:

### 5.1 Pasang MySQL Server
```bash
sudo apt install -y mysql-server
sudo mysql_secure_installation
```

### 5.2 Buat Basis Data & Akun Pengguna
Masuk ke terminal MySQL:
```bash
sudo mysql -u root -p
```
Jalankan query:
```sql
CREATE DATABASE walubi_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'walubi_user'@'localhost' IDENTIFIED BY 'PasswordDatabaseAman_2026';
GRANT ALL PRIVILEGES ON walubi_db.* TO 'walubi_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 5.3 Import Skema & Data Lengkap
Import berkas dump SQL yang telah digenerasikan:
```bash
mysql -u walubi_user -p walubi_db < /var/www/walubi-portal/database/walubi_database.sql
```
*Tabel yang diinisialisasi meliputi: `users`, `articles`, `dpd`, `majelis`, `agendas`, `magazines`, `videos`, `frontpage_settings`, `stats`, `activity_logs`, `waisak_books`, `aspirations`, `vihara_directory`, dan `site_modules`.*

---

## 6. Otomatisasi Backup & Pemulihan

### 6.1 Backup JSON Snapshot Harian
Backend server WALUBI secara otomatis mencadangkan snapshot data JSON setiap 6 jam ke:
`/var/www/walubi-portal/server/backups/walubi-backup-YYYY-MM-DD.json`
Sistem otomatis merotasi dan menyimpan 30 file snapshot harian terakhir.

### 6.2 Backup MySQL Rutin Menggunakan Cron Job
Tambahkan cronjob untuk backup harian MySQL:
```bash
sudo crontab -e
```
Tambahkan baris berikut (dijalankan setiap hari pukul 02:00 pagi):
```bash
0 2 * * * mysqldump -u walubi_user -p'PasswordDatabaseAman_2026' walubi_db | gzip > /var/backups/walubi_db_$(date +\%Y\%m\%d).sql.gz
```

### 6.3 Prosedur Pemulihan (Restore)
Untuk memulihkan data dari backup SQL:
```bash
gunzip < /var/backups/walubi_db_YYYYMMDD.sql.gz | mysql -u walubi_user -p walubi_db
```

---

## 7. Checklist Go-Live & Audit Keamanan Akhir

Sebelum mempublikasikan portal ke publik:

- [x] **SSL & HTTPS:** Pastikan gembok hijau aktif di browser (`https://walubi.or.id`).
- [x] **Ganti Password Admin:** Masuk ke Dashboard Admin `/admin` dan ubah kata sandi default awal.
- [x] **Amankan `JWT_SECRET`:** Pastikan `JWT_SECRET` di `.env` bernilai unik dan tidak menggunakan kata sandi default repository.
- [x] **Uji OpenGraph Crawler:** Kirim tautan berita ke WhatsApp dan pastikan kartu thumbnail, judul, dan deskripsi muncul rapi.
- [x] **Periksa `sitemap.xml` & `robots.txt`:** Buka `https://walubi.or.id/sitemap.xml` dan daftarkan ke Google Search Console.
- [x] **Uji Fitur Cetak Bagan:** Buka halaman struktur organisasi dan pastikan tombol Cetak & Download PDF Bagan Hierarki berfungsi normal.
- [x] **Uji Modul Waisak:** Pastikan Buku Acara Waisak dapat dibuka dan dibaca via flipbook reader atau diunduh PDF-nya.
- [x] **Verifikasi Form Aspirasi:** Pastikan pengiriman pesan dari halaman publik tersimpan dengan baik di database.

---
*Dokumen ini disusun untuk Tim IT & Pengurus DPP WALUBI untuk memastikan proses go-live berjalan dengan aman, stabil, dan profesional.*
