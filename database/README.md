# Panduan Lengkap Database MySQL DPP WALUBI

Dokumen ini berisi panduan teknis mengenai struktur database MySQL, cara import data, serta integrasi Backend REST API untuk portal **DPP WALUBI (Perwakilan Umat Buddha Indonesia)**.

---

## 1. Ringkasan File Database

| Nama File | Ukuran | Deskripsi |
| :--- | :--- | :--- |
| **`database/majelis_database.sql`** | ~28 KB | **Database Khusus Majelis**: Skema & data lengkap 14 Majelis Agama Buddha, struktur pengurus pusat, direktori vihara binaan, program kerja, dan SQL view reporting. |
| **`database/walubi_database.sql`** | ~1.09 MB | **Full Dump Siap Pakai**: Skema tabel + **140 artikel berita lengkap**, **34 DPD**, **14 Majelis**, kalender agenda, majalah digital, video, pengaturan frontpage, dan data pengguna administrator. |
| **`database/schema.sql`** | ~8 KB | **Skema Saja**: Definisi tabel DDL murni tanpa data isi (cocok untuk instalasi kosong / staging). |
| **`scripts/generate_sql_dump.js`** | ~11 KB | Generator skrip Node.js untuk menghasilkan ulang dump SQL dari `walubiData.js`. |
| **`server/`** | - | Backend REST API (Node.js Express + MySQL2 Connection Pool) untuk koneksi langsung Frontend ke MySQL. |

---

## 2. Struktur Tabel & Skema Relasi

### 1. `users` (Pengguna Administrator & Kontributor)
Menyimpan data pengguna panel CMS dengan sistem hak akses (*Role-Based Access Control*):
* `id` (INT, Primary Key, Auto Increment)
* `username` (VARCHAR 50, Unique): `admin`, `kontributor`
* `password_hash` (VARCHAR 255): Hash password terenkripsi
* `full_name` (VARCHAR 100): Nama lengkap pengguna
* `email` (VARCHAR 100, Unique)
* `role` (ENUM: `'Super Administrator'`, `'Kontributor Berita'`)
* `avatar` (VARCHAR 255): URL foto profil
* `can_publish_directly` (TINYINT): Hak publikasi instan tanpa moderasi
* `can_export_reports` (TINYINT): Hak akses eksklusif laporan berkala (Super Admin)
* `created_at`, `updated_at` (TIMESTAMP)

### 2. `categories` (Kategori Berita)
* `id` (INT, Primary Key, Auto Increment)
* `name` (VARCHAR 100): *Warta Walubi, Warta DPD Walubi, Warta Majelis, Bakti Sosial, Artikel Dharma, Waisak, KCBI, Wacana*
* `slug` (VARCHAR 100, Unique)
* `description` (TEXT)

### 3. `articles` (Berita & Warta - 140 Artikel Lengkap)
Menyimpan seluruh naskah berita, galeri foto, hashtag, dan kutipan dharma:
* `id` (BIGINT, Primary Key)
* `slug` (VARCHAR 255, Index)
* `title` (VARCHAR 350)
* `category_id` (INT, Foreign Key opsional)
* `category_name` (VARCHAR 100, Index)
* `author_name` (VARCHAR 100)
* `excerpt` (TEXT): Ringkasan berita otomatis (*smart excerpt*)
* `content` (LONGTEXT): Isi konten berita lengkap dalam format HTML / paragraf
* `image` (VARCHAR 500): URL foto utama
* `images` (JSON): Daftar array multi-foto untuk kolase galeri otomatis
* `hashtags` (JSON): Array 5 hashtag pintar (misal: `["#Walubi", "#BaktiSosial"]`)
* `quote` (TEXT): Kutipan inspiratif / Dharma yang di-generate otomatis
* `views` (INT): Jumlah tayangan
* `comments_count` (INT)
* `likes` (INT)
* `read_time` (VARCHAR 50): Estimasi waktu baca (misal: `"4 min read"`)
* `status` (ENUM: `'draft'`, `'published'`, `'archived'`)
* `published_date` (VARCHAR 50): Format tanggal Bahasa Indonesia (misal: `"19 Oktober 2026"`)
* `iso_date` (DATETIME, Index): Tanggal ISO untuk pengurutan berita terbaru
* `INDEX idx_search` (FULLTEXT: `title`, `excerpt`)

### 4. `dpd` (Direktori DPD WALUBI se-Indonesia)
Menyimpan alamat dan kontak 34 kantor sekretariat DPD provinsi:
* `id` (INT, Primary Key, Auto Increment)
* `province` (VARCHAR 100, Index): Nama provinsi
* `code` (VARCHAR 20): Kode wilayah DPD
* `chairman` (VARCHAR 150): Nama Ketua DPD
* `secretary` (VARCHAR 150): Nama Sekretaris
* `office_address` (TEXT): Alamat kantor sekretariat
* `phone` (VARCHAR 100): Nomor telepon / WhatsApp
* `email` (VARCHAR 100)
* `google_maps` (VARCHAR 500): Tautan koordinat Google Maps
* `status` (ENUM: `'active'`, `'inactive'`)

### 5. `majelis` & Sub-Tabel (14 Majelis Agama Buddha Anggota WALUBI)
Database Majelis dirancang komprehensif dalam 4 tabel berelasi:
* **`majelis` (Tabel Utama)**:
  * `id` (INT, Primary Key)
  * `code` (VARCHAR 50, Unique): Singkatan resmi (*Majubuthi, Majubumi, Mahabudhi, MUNI, Majabumi TS, Martrisia, Mapanbumi, PBDNSI, ZFZ Kasogatan, Madha Tantri, LKBI, MBMI, MABGI, PALPUNG*)
  * `name` (VARCHAR 255): Nama resmi lengkap majelis
  * `tradition` (VARCHAR 100): Tradisi mazhab (*Theravada, Mahayana, Tantrayana / Vajrayana, Tanah Suci, Tridharma, Maitreya, Nichiren Shoshu, Kasogatan*)
  * `leader` (VARCHAR 150): Pimpinan / Ketua Umum Majelis
  * `secretary` (VARCHAR 150): Sekretaris Jenderal
  * `office_address` (TEXT): Alamat kantor sekretariat nasional
  * `city` (VARCHAR 100): Kota kantor pusat
  * `phone` (VARCHAR 100): Nomor telepon / WhatsApp
  * `email` (VARCHAR 100)
  * `website` (VARCHAR 255)
  * `logo` (VARCHAR 255): URL file lambang majelis
  * `scripture` (VARCHAR 255): Kitab Suci Rujukan Utama (misal: *Tipitaka Pali, Tripitaka Taisho, Sutra Teratai, Kangyur*)
  * `description` (LONGTEXT): Nilai ajaran, tradisi, dan sejarah majelis
  * `founded_year` (INT): Tahun pendirian majelis
  * `vihara_count` (INT): Jumlah vihara / cetiya binaan
  * `membership_status` (ENUM: `'Anggota Penuh'`, `'Anggota Luar Biasa'`, `'Dalam Peninjauan'`)
  * `display_order` (INT): Urutan tampilan 1-14
* **`majelis_officials` (Susunan Pengurus Pusat Majelis)**:
  * `id` (INT, Primary Key), `majelis_id` (FK), `name`, `title` (*YM. Bhikkhu / Suhu / Pandita*), `position` (*Ketua Umum, Sekjen, dll.*), `phone`, `period` (*2022 - 2027*).
* **`majelis_vihara` (Daftar Vihara / Cetiya Binaan)**:
  * `id` (INT, Primary Key), `majelis_id` (FK), `name`, `province`, `city`, `address`, `abbot_leader`, `phone`.
* **`majelis_programs` (Program Kerja & Pembinaan Umat)**:
  * `id` (INT, Primary Key), `majelis_id` (FK), `title`, `category` (*Pendidikan, Sosial, Perayaan*), `schedule_info`, `description`.
* **`v_majelis_summary` (SQL View)**:
  * View otomatis untuk rekapitulasi statistik total vihara dan pengurus per majelis.

### 6. `agendas` (Kalender Kegiatan & Agenda)
* `id` (INT, Primary Key, Auto Increment)
* `title` (VARCHAR 255)
* `day` (VARCHAR 10): Tanggal (misal: `"28"`)
* `month` (VARCHAR 20): Singkatan bulan (misal: `"OKT"`)
* `time`, `location`, `venue`, `description`

### 7. `magazines` (Tabloid & Majalah Digital)
* `id` (INT, Primary Key, Auto Increment)
* `title`, `edition`, `cover`, `pdf_url`, `published_date`

### 8. `videos` (Video Dokumentasi)
* `id` (INT, Primary Key, Auto Increment)
* `title`, `subtitle`, `duration`, `youtube_id`, `video_url`, `thumbnail`, `views`, `likes`, `comments`, `author`

### 9. `frontpage_settings` (Pengaturan Frontpage Live Editor)
Menyimpan teks yang dapat diedit langsung di layar (*Live Customizer*):
* `id` (INT, Primary Key, Auto Increment)
* `setting_key` (VARCHAR 100, Unique): `bannerDocTitle`, `waisakTitle`, `dpdTitle`, dll.
* `setting_value` (TEXT)
* `setting_description` (VARCHAR 255)

### 10. `stats` (Statistik Capaian Organisasi)
* `id`, `stat_key`, `value`, `label`, `description`, `display_order`

### 11. `activity_logs` (Audit Trail & Laporan Website)
Merekam seluruh aktivitas pembuatan berita, login, dan impor Excel untuk pelaporan berkala:
* `id` (BIGINT, Primary Key, Auto Increment)
* `user_id` (INT, Nullable)
* `username` (VARCHAR 50)
* `action` (VARCHAR 100): `LOGIN`, `CREATE_ARTICLE`, `UPDATE_ARTICLE`, `IMPORT_DPD`, dll.
* `entity_type`, `entity_id`, `details`, `ip_address`, `created_at`

---

## 3. Cara Import Database ke MySQL

### Pilihan A: Melalui phpMyAdmin (XAMPP / cPanel / Laragon)
1. Buka browser dan masuk ke **phpMyAdmin** (biasanya di `http://localhost/phpmyadmin` atau melalui cPanel hosting Anda).
2. Buat database baru bernama:
   ```sql
   CREATE DATABASE walubi_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Klik tab **Import** (Impor).
4. Klik tombol **Choose File** (Pilih File) dan pilih file:
   `database/walubi_database.sql`
5. Pastikan Character set disetel ke **utf-8** dan klik tombol **Import** di bagian bawah.
6. Seluruh 11 tabel beserta **140 artikel berita** dan direktori DPD akan langsung siap digunakan!

---

### Pilihan B: Melalui Terminal / Command Line (Linux, Mac, Windows)
Jalankan perintah berikut di terminal:
```bash
# 1. Masuk ke folder proyek
cd /Users/dppwalubi/Documents/WEB-WLB

# 2. Eksekusi file SQL ke MySQL server (sesuaikan username & password Anda)
mysql -u root -p < database/walubi_database.sql
```
*Jika menggunakan XAMPP di macOS/Linux:*
```bash
/Applications/XAMPP/xamppfiles/bin/mysql -u root -p < database/walubi_database.sql
```

---

## 4. Cara Menjalankan Backend REST API (Node.js + MySQL)

1. Masuk ke folder `server`:
   ```bash
   cd /Users/dppwalubi/Documents/WEB-WLB/server
   ```
2. Salin file `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
3. Sesuaikan konfigurasi koneksi MySQL di file `.env`:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=password_mysql_anda
   DB_NAME=walubi_db
   PORT=5000
   ```
4. Install dependensi dan jalankan server API:
   ```bash
   npm install
   npm start
   ```
5. Server REST API akan aktif di `http://localhost:5000` dengan endpoint:
   - `GET /api/articles` (Daftar 140 berita, pencarian & filter)
   - `GET /api/articles/:id` (Detail berita lengkap)
   - `POST /api/articles` (Tambah berita instan baru)
   - `PUT /api/articles/:id` (Perbarui berita)
   - `DELETE /api/articles/:id` (Hapus berita)
   - `GET /api/dpd` (Direktori DPD se-Indonesia)
   - `POST /api/dpd/import` (Impor DPD dari Excel)
   - `GET /api/frontpage` & `PUT /api/frontpage` (Live frontpage settings)
   - `POST /api/auth/login` (Autentikasi admin & kontributor)
   - `GET /api/reports/periodic` (Laporan bulanan & tahunan)

---

## 5. Kredensial Login Default

| Tipe Akun | Username | Password | Hak Akses |
| :--- | :--- | :--- | :--- |
| **Super Administrator** | `admin` | `walubi2026` | Akses Penuh: Kelola Berita, Edit Frontpage Live, Ekspor Laporan Bulanan/Tahunan, Import DPD Excel. |
| **Kontributor Berita** | `kontributor` | `walubi2026` | Posting Berita Instan, Upload Foto, Auto Quote, Hashtag & Estimasi Waktu Baca. |
