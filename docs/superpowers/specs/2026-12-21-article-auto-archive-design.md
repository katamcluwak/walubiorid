# Desain Modul Pengarsipan Otomatis Artikel Berita (> 2 Tahun) — Arsip Internal Admin

**Tanggal:** 2026-12-21  
**Pilihan Visibilitas:** **Opsi 2 — Arsip Internal Saja (Disembunyikan Total dari Publik)**  
**Cakupan:** Modul pengarsipan otomatis & manual untuk artikel berusia lebih dari 2 tahun (`status: 'archived'`), penutupan seluruh kebocoran artikel `archived` di rute publik & pencarian frontend/backend, serta tab khusus **Diarsipkan** + kontrol pulihkan di CMS Admin (`ArticlesTab.jsx`).

---

## 1. Tujuan & Batasan
- Memindahkan artikel berita terbit (`published` atau tanpa `status`) yang berusia **lebih dari 2 tahun** (`tanggalArtikel < now - 2 tahun`) ke status `'archived'` secara otomatis maupun manual.
- **Visibilitas Ketat (Opsi 2):** Artikel berstatus `'archived'` **disembunyikan total dari seluruh tampilan dan endpoint publik** (Beranda, Berita Terbaru, Halaman `/berita`, Pencarian `/cari`, URL langsung `/berita/:id`, `GET /api/articles` tanpa sesi, `GET /api/articles/:id`, SSR `/berita/:id`, `GET /api/sync-all`, serta `sitemap.xml`).
- Artikel arsip tetap utuh tersimpan untuk **CMS Admin / Editor terautentikasi** pada tab **Diarsipkan** di [ArticlesTab.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/admin/tabs/ArticlesTab.jsx), lengkap dengan fitur pratinjau, pulihkan ke terbit, dan hapus.
- **Anti-konflik pemulihan manual:** Artikel yang dipulihkan secara manual oleh Admin dari arsip ke `published` diberi penanda `skipAutoArchive: true` agar penjadwal otomatis tidak langsung mengarsipkan ulang artikel tersebut (tetap bisa diarsipkan manual kapan saja).

---

## 2. Arsitektur & Alur Data

### A. Layanan Pengarsipan Backend (`server/articleArchiveService.js`)
- **`resolveArticleDateMs(article)`**:
  - Memprioritaskan `article.isoDate`, lalu fallback parsing tanggal Indonesia `article.date` (mis. `17 Januari 2024`), lalu `article.createdAt`.
- **`isOlderThanArchiveThreshold(article, { years = 2, now = new Date() })`**:
  - Menghitung batas kalender `cutoff = new Date(now); cutoff.setFullYear(cutoff.getFullYear() - years)`.
  - Mengembalikan `true` bila tanggal valid dan `< cutoff.getTime()`.
- **`runArticleAutoArchive({ years = 2, actor = 'AutoArchiveScheduler', dryRun = false, now = new Date() })`**:
  - Memfilter artikel dengan status efektif `'published'` (`!a.status || a.status === 'published'`), `!a.skipAutoArchive`, dan lolos batas `> 2 tahun`.
  - Jika `dryRun === true`, hanya mengembalikan ringkasan kandidat (`eligibleCount`, daftar `id/title/date`).
  - Jika `dryRun === false` dan ada kandidat: mengubah `status: 'archived'`, mencatat `archivedAt`, `archivedBy`, `archivedReason: 'over_2_years'`, menulis `writeCollection('articles', updated)`, melakukan sinkronisasi status ke MySQL (jika terhubung), dan mencatat `activity_logs` (`AUTO_ARCHIVE_ARTICLES`).
- **Jadwal Otomatis (`server/index.js`):**
  - Menjalankan `runArticleAutoArchive()` secara otomatis saat startup aplikasi (`enableSchedulers: true` atau inisialisasi modul) serta berkala setiap **24 jam** (`setInterval(...).unref()`).

### B. Penegakan Visibilitas Publik & Endpoint Admin (`server/routes/articlesRoutes.js`)
1. **Proteksi Rute Publik (Opsi 2):**
   - `GET /api/articles`:
     - Jika **tidak terautentikasi** (`!extractAndVerifyUser(req)`): selalu membatasi hanya artikel `published` (`(a.status || 'published') === 'published'`), menyaring MySQL maupun FileDB, serta menyertakan daftar `hiddenArticleIds` ringan (hanya ID non-published) agar cache `localStorage` pengunjung lama ikut terbersihkan tanpa membocorkan konten arsip.
     - Jika **terautentikasi CMS**: dapat membaca semua status termasuk `'archived'`.
   - `GET /api/articles/:id` & SSR `GET ['/berita/:id', '/warta/:id', '/artikel/:id', '/share/berita/:id']`:
     - Jika artikel berstatus bukan `'published'` (termasuk `'archived'`, `'pending'`, `'rejected'`) dan `!extractAndVerifyUser(req)`: kembalikan `404` pada JSON API dan `302 /media` pada SSR HTML.
2. **Endpoint Manajemen Arsip (`requireAdminAuth` / `requireSuperAdmin`):**
   - `GET /api/admin/articles/archive-preview`: mengembalikan jumlah & daftar ringkas artikel `published` yang memenuhi syarat `> 2 tahun`.
   - `POST /api/admin/articles/archive-old`: mengeksekusi pengarsipan massal artikel `> 2 tahun` (`requireSuperAdmin` / `isAdminRole`).
   - `POST /api/admin/articles/:id/archive` & `POST /api/admin/articles/:id/restore`: mengarsipkan satu artikel secara manual atau memulihkan artikel `'archived'` kembali ke `'published'` (dengan `skipAutoArchive: true`).

### C. Frontend (`src/App.jsx`, `src/pages/SearchPage.jsx`, `src/services/api.js`, `src/context/AdminContext.jsx`, `src/components/admin/`)
1. **Pembersihan Tampilan Publik:**
   - [App.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/App.jsx#L730-L733): `currentArticle` untuk halaman `/berita/:id` mengambil dari `publicArticles` (bukan `articles` mentah) jika belum login sebagai pengelola CMS.
   - [SearchPage.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/pages/SearchPage.jsx#L6-L28): menyaring `articles` hanya yang `a.status === 'published' || !a.status` sehingga artikel arsip tidak muncul di hasil pencarian publik.
   - [api.js](file:///Users/dppwalubi/Documents/WEB-WLB/src/services/api.js#L60) & [AdminContext.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/context/AdminContext.jsx#L2456): `fetchApiArticles()` menyertakan kredensial sesi (`secureFetch`) untuk CMS, serta menyinkronkan `archived` / `hiddenArticleIds` ke state `articles` agar cache `localStorage` pengunjung ikut bersih saat artikel diarsipkan.
2. **Antarmuka CMS Admin ([ArticlesTab.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/admin/tabs/ArticlesTab.jsx) & [AdminDashboard.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/admin/AdminDashboard.jsx)):**
   - Tambah filter status baru: **`Diarsipkan ({archivedArticlesCount})`** (ikon `Archive`), lengkap dengan badge status `Diarsipkan (> 2 Thn)` di tabel.
   - Tambah banner/tombol aksi Admin: **"Arsipkan Berita > 2 Tahun"** (menampilkan jumlah kandidat yang siap diarsipkan + konfirmasi eksekusi) serta tombol per-baris **"Arsipkan"** (pada berita terbit) dan **"Pulihkan ke Terbit"** (pada berita diarsipkan).

---

## 3. Verifikasi
- Unit & integrasi tes (`tests/articleArchive.test.js`): uji batas tanggal 2 tahun, leap year, fallback tanggal Indonesia, `skipAutoArchive` setelah restore manual, penjadwal/eksekusi massal, dan penegakan Opsi 2 (publik `404` & `GET /api/articles` tidak mengembalikan artikel `archived`, sedangkan Admin terautentikasi bisa membaca & memulihkannya).
- Verifikasi data nyata: jalankan pengarsipan awal sehingga 41 artikel `> 2 tahun` masuk ke tab `Diarsipkan`, pastikan `npm run build` + `npm test` lulus, dan verifikasi di `/admin` (`ArticlesTab`) + halaman publik `/berita` bahwa artikel arsip tersembunyi dari publik namun rapi di tab `Diarsipkan`.
