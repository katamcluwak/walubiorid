# Pengarsipan Otomatis Artikel Berita (> 2 Tahun) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengimplementasikan alur pengarsipan otomatis & manual artikel berusia `> 2 tahun` (`status: 'archived'`) yang disembunyikan total dari publik (Opsi 2) dan dikelola di tab **Diarsipkan** pada CMS Admin (`ArticlesTab.jsx`).

**Architecture:** `server/articleArchiveService.js` menjadi pusat logika penentuan usia artikel (> 2 tahun kalender), eksekusi arsip batch/single, dan pemulihan (`skipAutoArchive: true`). `server/index.js` menjalankan penjadwalan startup & interval 24 jam, sementara `server/routes/articlesRoutes.js` menutup kebocoran `archived` pada endpoint publik dan menyediakan endpoint manajemen arsip admin. Di frontend, `App.jsx`, `SearchPage.jsx`, `api.js`, `AdminContext.jsx`, `AdminDashboard.jsx`, dan `ArticlesTab.jsx` memisahkan tampilan publik dari artikel arsip serta menghadirkan tab **Diarsipkan** dan aksi Arsipkan/Pulihkan.

**Architecture Diagram:**
```mermaid
graph TD
    subgraph "Backend Archive Engine"
        A["server/index.js<br/>(Boot + 24h Scheduler)"] --> B["server/articleArchiveService.js<br/>(2-Year Cutoff & Restore)"]
        B <--> C["server/fileDb.js / MySQL<br/>(articles collection)"]
        D["server/routes/articlesRoutes.js"] -->|"GET public hides archived"| E["Publik / App.jsx / SearchPage.jsx"]
        D -->|"POST /api/admin/articles/archive-old<br/>archive / restore"| B
    end
    subgraph "CMS Admin UI"
        F["AdminContext.jsx & api.js"] --> D
        G["AdminDashboard.jsx & ArticlesTab.jsx<br/>(Tab Diarsipkan + Arsipkan >2 Thn)"] --> F
    end
```

**Tech Stack:** Node.js ESM, Express, FileDB + MySQL (`pool`), React 18, Tailwind CSS v4, `node:test`.

**Spec:** [2026-12-21-article-auto-archive-design.md](file:///Users/dppwalubi/Documents/WEB-WLB/docs/superpowers/specs/2026-12-21-article-auto-archive-design.md)

## Global Constraints
- Hanya artikel dengan status efektif `'published'` (`!a.status || a.status === 'published'`) yang diarsipkan otomatis saat berusia `> 2 tahun` (`isoDate` / `date` / `createdAt < now - 2 tahun`); artikel `'pending'`, `'rejected'`, atau `skipAutoArchive: true` tidak boleh disentuh oleh jadwal otomatis.
- Artikel `'archived'` disembunyikan total dari seluruh tampilan & API publik (`GET /api/articles` tanpa sesi, `GET /api/articles/:id` tanpa sesi -> `404`, SSR `/berita/:id` -> `302 /media`, `App.jsx`, `SearchPage.jsx`, `sitemap.xml`, `sync-all`).
- Pemulihan artikel dari `'archived'` ke `'published'` wajib memberi penanda `skipAutoArchive: true` agar jadwal otomatis tidak langsung mengarsipkannya kembali.
- Semua endpoint manajemen arsip wajib diautentikasi (`requireAdminAuth` / `requireSuperAdmin`) dan dicatat ke `activity_logs`.

## Review Focus
- Artikel yang dipulihkan manual ke `published` (`skipAutoArchive: true`) tidak boleh diarsipkan ulang ketika `runArticleAutoArchive()` berjalan berikutnya.
- Artikel dengan status `pending` atau `rejected` berusia > 2 tahun tidak boleh berubah menjadi `archived`.
- Pengunjung yang tidak login tidak boleh bisa membaca artikel `'archived'` melalui `GET /api/articles/:id`, SSR `/berita/:id`, `GET /api/articles?status=archived`, ataupun `SearchPage.jsx`.
- Pengunjung lama dengan cache `walubi_custom_articles` di `localStorage` harus otomatis terbersihkan artikel arsipnya ketika `fetchApiArticles()` membawa `hiddenArticleIds` dari server.
- Artikel persis berumur 2 tahun (tepat pada tanggal cutoff) tidak diarsipkan; hanya yang ketat lebih tua (`timestamp < cutoff`).

---

### Task 1: Layanan Pengarsipan Artikel Backend & Scheduler (`server/articleArchiveService.js`, `server/index.js`)

**Files:**
- Create: `server/articleArchiveService.js`
- Modify: `server/index.js` (jalankan `runArticleAutoArchive` saat startup scheduler & setiap 24 jam)
- Test: `tests/articleArchive.test.js`

**Interfaces:**
- Produces in `server/articleArchiveService.js`:
  - `resolveArticleDateMs(article): number | null`
  - `getArchiveCutoffDate(years = 2, now = new Date()): Date`
  - `isArticleEligibleForAutoArchive(article, opts): boolean`
  - `runArticleAutoArchive(opts): Promise<{ archivedCount: number, eligibleIds: string[], totalArticles: number, cutoffIso: string }>`
  - `archiveSingleArticle(id, actor): Promise<object | null>`
  - `restoreArchivedArticle(id, actor): Promise<object | null>`

- [ ] **Step 1: Write failing unit tests in `tests/articleArchive.test.js` covering date resolution, strict `< cutoff`, `pending`/`rejected`/`skipAutoArchive` exclusions, batch archiving, and restore `skipAutoArchive: true`**
- [ ] **Step 2: Run `node --test tests/articleArchive.test.js` to confirm failure (RED)**
- [ ] **Step 3: Implement `server/articleArchiveService.js` and wire daily scheduler in `server/index.js`**
- [ ] **Step 4: Run `node --test tests/articleArchive.test.js` to verify Task 1 passes (GREEN)**

---

### Task 2: Penegakan Visibilitas Publik Opsi 2 & Endpoint Manajemen Arsip (`server/routes/articlesRoutes.js`)

**Files:**
- Modify: `server/routes/articlesRoutes.js` (`GET /api/articles`, `GET /api/articles/:id`, SSR `/berita/:id`, plus `GET /api/admin/articles/archive-preview`, `POST /api/admin/articles/archive-old`, `POST /api/admin/articles/:id/archive`, `POST /api/admin/articles/:id/restore`)
- Modify: `tests/articleArchive.test.js` (HTTP integration tests)

**Interfaces:**
- Consumes: `server/articleArchiveService.js`, `server/securityMiddleware.js` (`extractAndVerifyUser`, `requireAdminAuth`, `requireSuperAdmin`)
- Produces HTTP endpoints:
  - `GET /api/admin/articles/archive-preview` -> `{ success, count, cutoffIso, candidates }`
  - `POST /api/admin/articles/archive-old` -> `{ success, archivedCount, message }`
  - `POST /api/admin/articles/:id/archive` -> `{ success, data }`
  - `POST /api/admin/articles/:id/restore` -> `{ success, data }`

- [ ] **Step 1: Add HTTP integration tests to `tests/articleArchive.test.js`** (public `GET /api/articles` omits `archived` & returns `hiddenArticleIds`, `GET /api/articles?status=archived` unauthenticated never leaks `archived`, public `GET /api/articles/:id` returns `404` for archived, SSR `/berita/:id` redirects `302 /media`, authenticated admin sees `archived`, can run `archive-old`, and can `restore` back to `published`)
- [ ] **Step 2: Run `node --test tests/articleArchive.test.js` to confirm failure (RED)**
- [ ] **Step 3: Implement route filtering & admin archive endpoints in `server/routes/articlesRoutes.js`**
- [ ] **Step 4: Run `node --test tests/articleArchive.test.js` to confirm pass (GREEN)**

---

### Task 3: Pembersihan Publik & Tab Arsip CMS Admin (`App.jsx`, `SearchPage.jsx`, `api.js`, `AdminContext.jsx`, `AdminDashboard.jsx`, `ArticlesTab.jsx`)

**Files:**
- Modify: `src/App.jsx:730-733` (`currentArticle` dari `publicArticles` untuk pengunjung)
- Modify: `src/pages/SearchPage.jsx:6-28` (filter `status === 'published' || !a.status`)
- Modify: `src/services/api.js` (pakai `secureFetch` di `fetchApiArticles`, dukung `hiddenArticleIds`, tambah `fetchArchivePreviewApi`, `archiveOldArticlesApi`, `archiveArticleApi`, `restoreArticleApi`)
- Modify: `src/context/AdminContext.jsx` (sinkronkan `hiddenArticleIds` + expose `archiveOldArticles`, `archiveSingleArticle`, `restoreArchivedArticle`)
- Modify: `src/components/admin/AdminDashboard.jsx` (hitung `archivedArticlesCount`, teruskan handler arsip ke `ArticlesTab`)
- Modify: `src/components/admin/tabs/ArticlesTab.jsx` (tab **`Diarsipkan ({archivedArticlesCount})`**, tombol **Arsipkan Berita > 2 Tahun**, aksi per-baris **Arsipkan** & **Pulihkan**)

- [ ] **Step 1: Update `src/App.jsx` and `src/pages/SearchPage.jsx` to strictly exclude non-published / archived articles**
- [ ] **Step 2: Add archive API helpers in `src/services/api.js` and context handlers + `hiddenArticleIds` sync in `src/context/AdminContext.jsx`**
- [ ] **Step 3: Update `src/components/admin/AdminDashboard.jsx` and `src/components/admin/tabs/ArticlesTab.jsx` with `Diarsipkan` tab and archive/restore UI**
- [ ] **Step 4: Run initial archive on live dataset, restart server, build (`npm run build`), run `npm test`, `graphify update .`, and inspect in browser**
