# 🇮🇩 PANDUAN DEPLOY PRODUKSI - PORTAL RESMI DPP WALUBI (walubi.or.id)

Paket arsip ini berisi seluruh kode sumber (*source code*), aset multimedia, basis data terpadu, serta hasil kompilasi produksi (*production build `dist/`*) portal resmi Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (DPP WALUBI).

---

## 📁 Struktur Direktori Paket Produksi

```text
├── dist/                   -> Hasil kompilasi statis React Vite (siap saji ke web server)
├── server/                 -> Server backend Express.js (REST API, WebP pipeline, JWT Auth)
│   ├── data/               -> Basis data JSON terpadu (FileDB) & kredensial terenkripsi
│   ├── index.js            -> File utama server backend (port default: 5000)
│   ├── package.json        -> Dependensi backend
│   └── ...
├── database/               -> Skema basis data relasional MySQL (walubi_database.sql)
├── public/                 -> Aset statis publik (logo resmi, ikon, manifest PWA)
│   └── uploads/            -> Berkas fisik foto kegiatan, dokumen rundown PDF, dll.
├── src/                    -> Kode sumber aplikasi frontend React (Vite + Tailwind CSS)
├── scripts/                -> Utilitas sistem (reset password admin, daily backup cron, db dump)
├── .env.example            -> Template variabel lingkungan server produksi
├── package.json            -> Konfigurasi skrip utama & dependensi frontend
└── vite.config.js          -> Konfigurasi bundler Vite
```

---

## 🚀 Opsi 1: Panduan Deploy di VPS / Dedicated Server (Ubuntu / Debian)

### 1. Prasyarat Sistem
* **Node.js**: Versi 18 LTS, 20 LTS, atau 22 LTS
* **NPM**: Versi 9+
* **PM2**: Process manager Node.js (`npm install -g pm2`)
* **Nginx** atau **Apache**: Sebagai reverse proxy & SSL termination

### 2. Ekstraksi & Instalasi Dependensi
```bash
# 1. Ekstrak zip ke direktori web (misal: /var/www/walubi)
mkdir -p /var/www/walubi
unzip walubi-portal-production-bundle.zip -d /var/www/walubi
cd /var/www/walubi

# 2. Salin template lingkungan & sesuaikan konfigurasi
cp .env.example .env
nano .env

# 3. Instal dependensi frontend dan backend
npm install
cd server && npm install && cd ..

# 4. Bangun ulang frontend (opsional, dist/ sudah tersedia)
npm run build
```

### 3. Menjalankan Server dengan PM2 (Auto-Restart 24/7)
```bash
# Jalankan backend API server
pm2 start server/index.js --name "walubi-api"

# Simpan konfigurasi agar otomatis menyala saat server reboot
pm2 save
pm2 startup
```

### 4. Konfigurasi Nginx Reverse Proxy
Buat file konfigurasi `/etc/nginx/sites-available/walubi.or.id`:
```nginx
server {
    server_name walubi.or.id www.walubi.or.id;

    # Frontend Static Distribution
    location / {
        root /var/www/walubi/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Backend REST API Reverse Proxy
    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 50M;
    }

    # Uploads Static Files
    location /uploads/ {
        alias /var/www/walubi/public/uploads/;
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }

    # SEO Dynamic OpenGraph Bot Routing
    location ~* ^/(berita|warta|artikel)/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```
Aktifkan dan pasang SSL gratis:
```bash
sudo ln -s /etc/nginx/sites-available/walubi.or.id /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d walubi.or.id -d www.walubi.or.id
```

---

## 🌐 Opsi 2: Panduan Deploy di cPanel (Node.js Selector)

1. **Upload Berkas**:
   Unggah berkas `walubi-portal-production-bundle.zip` ke cPanel File Manager (di luar `public_html`, misal di direktori `/home/username/walubi-app/`), lalu ekstrak.
2. **Setup Node.js App**:
   Buka menu **Setup Node.js App** di cPanel:
   * **Node.js version**: Pilih versi `18.x` atau `20.x`
   * **Application mode**: `Production`
   * **Application root**: `walubi-app`
   * **Application startup file**: `server/index.js`
   * **Application URL**: `walubi.or.id`
   * Klik **Create**.
3. **Instal NPM Modules**:
   Klik tombol **Run NPM Install** pada antarmuka cPanel.
4. **Hubungkan Database MySQL (Opsional)**:
   Buat basis data MySQL di cPanel, lalu import file `database/walubi_database.sql`. Masukkan nama DB, user, dan password ke file `.env`.
5. **Restart Aplikasi**:
   Klik **Restart** pada aplikasi Node.js cPanel.

---

## ⏰ Otomasi Backup Harian (Cron Job)
Tambahkan baris berikut pada crontab server (`crontab -e`) agar sistem otomatis melakukan backup setiap pukul 02.00 dini hari:
```bash
0 2 * * * cd /var/www/walubi && /usr/bin/node scripts/cron_daily_backup.js >> /var/log/walubi-backup.log 2>&1
```

---

## 🔑 Mengatur Ulang Kata Sandi Admin di Server
Jika sewaktu-waktu lupa kata sandi administrator:
```bash
cd /var/www/walubi
npm run reset-admin-password "KataSandiBaruAnda"
```

---
*Dokumen resmi disiapkan oleh Tim Pengembang Portal DPP WALUBI - 2026.*
