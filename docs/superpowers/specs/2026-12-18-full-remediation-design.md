# Desain Perbaikan Menyeluruh Portal WALUBI (`WEB-WLB`)

**Tanggal:** 2026-12-18  
**Cakupan:** Perbaikan keamanan, bug aktif, keandalan database/performa backend, modularisasi kode, optimasi bundle + kebersihan repo, serta penambahan automated test suite.

---

## 1. Tujuan & Batasan
- Memperbaiki seluruh 6 kelompok temuan audit teknis pada portal publik & CMS admin DPP WALUBI tanpa memutus alur kerja lokal yang berjalan saat ini (`npm run dev` + `npm run server` dengan fallback Embedded FileDB JSON saat MySQL tidak aktif).
- Menjaga kompatibilitas mundur terhadap data yang tersimpan di `server/data/*.json` serta perilaku endpoint publik/admin yang sudah ada.
- **Non-Goals:** Tidak mengubah desain visual portal publik, tidak mewajibkan koneksi MySQL aktif untuk menjalankan test atau dev lokal, dan tidak memanggil layanan eksternal `challenges.cloudflare.com`.

---

## 2. Pendekatan yang Dipilih (Approaches & Keputusan)

### A. Keamanan (Proteksi Bot Lokal + CSP Ketat)
- **Alternatif yang dipertimbangkan:**
  1. Integrasi widget Cloudflare Turnstile eksternal (`challenges.cloudflare.com` + `siteverify`). *Ditolak* — user memilih mode verifikasi lokal/internal tanpa ketergantungan eksternal agar tetap berjalan 100% offline/mandiri.
  2. **Verifikasi Tantangan Lokal Server-Verified dengan Proof-of-Work (Dipilih — *keputusan desain*):**
     - Mengganti simulasi `setTimeout` client-side pada `CloudflareTurnstile.jsx` dengan tantangan kriptografis terbitan server (`GET /api/security/challenge` → `{ challengeId, salt, difficultyBits, expiresAt, signature }`).
     - Saat user mencentang widget (`mode: 'interactive'`) atau otomatis (`mode: 'invisible'`), `CloudflareTurnstile.jsx` menghitung nonce Proof-of-Work SHA-256 via Web Crypto API sesuai `difficulty` (`normal` / `strict`) dan mengirimkan `{ challengeId, nonce, signature }` ke `POST /api/auth/login` atau `POST /api/aspirasi`.
     - Server memverifikasi signature HMAC, masa berlaku, hash PoW, dan menandai `challengeId` sebagai *single-use* (anti-replay) sebelum memproses login/aspirasi (bila fitur aktif pada `turnstile_config`).
     - `CloudflareSettingsTab.jsx` disinkronkan penuh ke backend (`GET/PUT /api/admin/turnstile-config`, `GET /api/turnstile-config` publik) untuk mengontrol `enabled`, `mode`, `difficulty`, `protectLogin`, dan `protectAspirasi`; field legacy `siteKey`/`secretKey` eksternal diganti dengan status mesin verifikasi lokal terintegrasi.
- **CSP (`Content-Security-Policy`) di `server/index.js`:**
  - Menghapus `'unsafe-eval'` dari `script-src` di seluruh mode, dan di produksi (`NODE_ENV === 'production'`) menghapus `'unsafe-inline'` dari `script-src` (aman karena `index.html` dan SSR hanya menggunakan `<script type="application/ld+json">` dan `<script type="module">`, tanpa inline JS eksekutabel; Vite dev tetap diizinkan saat non-produksi agar HMR berjalan).

### B. Bug Aktif
1. **`db:dump` / Auto-Backup SQL (`src/data/walubiData.js`):** Ubah import `'./dpdLeaderPhotos'` → `'./dpdLeaderPhotos.js'` agar ESM resolver Node.js (`scripts/generate_sql_dump.js`) berhasil dijalankan oleh `npm run db:dump` dan `createFullBackup()`.
2. **Blank `<main>` di `/admin` (`src/components/admin/AdminDashboard.jsx`):** Validasi nilai `walubi_admin_active_tab` dari `localStorage` terhadap daftar ID tab valid sesuai role user (default ke `'overview'`/`'articles'` jika tidak valid), dan tambahkan fallback render di `<main>` jika `activeTab` tidak cocok dengan cabang mana pun.
3. **Warning React `fetchPriority` (`src/components/LatestNewsSlider.jsx`):** Ganti prop JSX `fetchPriority` yang memicu peringatan React 18 DOM dengan `ref`/atribut DOM aman atau hapus atribut non-standar tersebut agar konsol bersih.

### C. Database, Konkurensi & Performa Backend
- **Serialisasi Write & Keamanan FileDB (`server/fileDb.js`):** Tambahkan mekanisme antrean/lock per-koleksi untuk operasi penulisan (`writeCollection` / `updateCollection`) agar penulisan bersamaan tidak menimpa data secara parsial, tetap menggunakan atomic rename `.tmp`, serta hook *on-write* untuk sinkronisasi latar belakang.
- **Sinkronisasi MySQL Live & Migrasi (`server/dbRepository.js` — *keputusan desain*):**
  - **Migrasi 1-Klik (`migrateJsonToMysql`):** Perluas `collectionsToSettings` untuk menyertakan seluruh koleksi non-artikel (`turnstile_config`, `warta_dunia_settings`, `frontpage_settings`, `dpd_accounts`, `majelis_accounts`, `dpd`, `majelis`, `dpc`, `agendas`, `magazines`, `waisak_books`, `videos`, `aspirations`, `liturgy`, `viharas`) ke tabel `site_settings`, sekaligus memperbaiki penanganan ID artikel non-numerik agar migrasi ulang tidak gagal.
  - **Runtime Sync & Startup Hydration:** Saat MySQL aktif (`isMysqlConnected === true`), startup server melakukan hidrasi `site_settings` dari MySQL ke cache/FileDB lokal jika tabel sudah terisi, dan setiap `writeCollection()` memicu upsert asinkron ke `site_settings` (`ON DUPLICATE KEY UPDATE`) sehingga FileDB dan MySQL tetap konsisten tanpa memblokir respons HTTP.
- **Gzip Asinkron (`server/index.js`):** Ganti `zlib.gzipSync(...)` pada middleware kompresi dengan `zlib.gzip(...)` asinkron agar main thread/event loop Node.js tidak terblokir saat payload besar.

### D. Modularisasi Kode (Backend & Frontend)
- **Backend (`server/index.js` → `server/routes/*`):** Pecah 4.730 baris `server/index.js` menjadi modul router Express yang terfokus, menggunakan shared helper/state:
  - `server/routes/authRoutes.js` (login/logout/me, RBAC password change, local bot challenge + turnstile config)
  - `server/routes/articlesRoutes.js` (articles CRUD, bulk delete, SSR `/berita/:id`)
  - `server/routes/organizationRoutes.js` (dpd, dpc, majelis, liturgy, viharas, aspirasi, frontpage, site-modules, menu-titles, maintenance)
  - `server/routes/wartaDuniaRoutes.js` (world buddhist news, scheduler, rss sources, retranslate)
  - `server/routes/tipitakaRoutes.js` (tipitaka sutta/children, settings, cache, admin section CRUD, offline/NMT translate)
  - `server/routes/mediaBackupRoutes.js` (upload, magazines, waisak-books, pdf-proxy, videos, backups, gdrive, media cleanup, curator WA, social-share)
  - `server/routes/systemRoutes.js` (health, sync/all, db status/migrate, weather, captcha, robots.txt, sitemap.xml, buku-acara-waisak, SPA fallback)
  - `server/index.js` mengekspor `app` (tanpa auto-listen saat diimpor di test suite, atau menyediakan `createApp()` / `startServer()`).
- **Frontend:**
  - Ekstrak data & helper murni dari `src/context/AdminContext.jsx` ke modul terpisah (mis. `src/context/adminDefaults.js` dan `src/utils/articleHelpers.js`) serta pecah bagian internal `OrganizationPage.jsx` & `TipitakaPage.jsx` ke sub-komponen agar ukuran per berkas lebih terkelola tanpa mematahkan `useAdmin()` API.

### E. Optimasi Bundle & Kebersihan Repositori
- **Dynamic Import `articlesContentData.js`:** Buat loader asinkron (`src/utils/articleContentLoader.js`) yang memanggil `import('../data/articlesContentData')` secara dinamis di `ArticlePage.jsx`, `AdminDashboard.jsx`, dan `ArticlePreviewModal.jsx`, sehingga chunk ~1 MB `data-articles-content` tidak dimuat pada halaman beranda awal.
- **Arsip File Mentah di Root (*keputusan desain*):**
  - Pindahkan foto mentah untracked (`*.png`, `*.webp`) dan arsip `*.zip` di root ke `archive/assets/` dan `archive/bundles/` (tetap di-ignore lewat `archive/assets/`, `archive/bundles/` di `.gitignore`).
  - Pindahkan 3 skrip `.py` yang terlacak Git (`append_remaining_pages.py`, `fetch_all_data.py`, `generate_frontend_data.py`) ke `archive/scripts/` menggunakan `git mv` agar tetap rapi sekaligus tidak hilang dari riwayat Git (`!archive/scripts/` di `.gitignore`). (Tidak memindahkan file di `public/`, `src/`, atau `server/`.)

### F. Automated Testing & Linting
- Tambahkan test suite menggunakan runner bawaan Node (`node --test`) di folder `tests/` serta skrip `"test": "node --test tests/*.test.js"` dan `"check": "node --check server/index.js && npm test"` di `package.json`:
  - Unit tests: `passwordHelper`, `securityMiddleware` (rate limiter, upload validation, RBAC), `fileDb` (read/write atomik & lock), `tipitakaTranslator` (kamus offline, tanpa LLM eksternal).
  - Integration tests (supertest-free via `http` server lokal ephemeral port): `/api/health`, `/api/sitemap.xml`, `/api/security/challenge`, proteksi `/api/auth/login` (challenge wajib saat aktif + login valid/invalid), proteksi endpoint admin tanpa token (`401`).

---

## 3. Verifikasi Rencana
- `npm run db:dump` keluar dengan kode `0` tanpa `ERR_MODULE_NOT_FOUND`.
- `npm test` seluruh test lulus.
- `npm run build` sukses dengan `data-articles-content` tetap terpisah (tidak dimuat di entry chunk) dan peringatan konsol bersih.
- Verifikasi di preview browser (`http://localhost:3000/` & `http://localhost:3000/admin`): tantangan keamanan lokal aktif saat login, `<main>` di `/admin` tidak pernah blank meski `localStorage` berisi tab usang, dan tidak ada warning `fetchPriority`.
- `graphify update .` dijalankan setelah modifikasi kode.
