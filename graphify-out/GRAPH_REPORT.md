# Graph Report - WEB-WLB  (2026-12-21)

## Corpus Check
- 289 files · ~1,148,100 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .example 2, .conf 1)

## Summary
- 1448 nodes · 4185 edges · 68 communities (61 shown, 7 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 117 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `01915f71`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CaptchaBox
- googleDrive.js
- ViharaPage.jsx
- AdminLoginModal.jsx
- securityChallenge.js
- emailService.js
- tipitakaRoutes.js
- 2. Struktur Tabel & Skema Relasi
- socialShareService.js
- fetch_all_data.py
- adminTabGuard.js
- server/package.json
- manifest.json
- sw.js
- GEMINI.md
- sanitize_articles_ban_cliches.js
- App.jsx
- api.js
- mediaCleanupHelper.js
- authRoutes.js
- build_full_tipitaka_catalog.cjs
- mediaBackupRoutes.js
- enrich_remaining_articles.js
- walubi-db
- 📘 PANDUAN DEPLOYMENT & GO-LIVE PRODUKSI
- buddhistNewsFetcher.js
- walubiData.js
- TipitakaPage.jsx
- ArticlePreviewModal.jsx
- enrich_authentic_buddhist_articles.js
- TopTicker.jsx
- generateTipitakaCore.js
- ErrorBoundary
- test_fetch_all.js
- WartaDuniaTab.jsx
- WaisakModal.jsx
- QuickArticleModal.jsx
- tipitakaTranslator.js
- index.js
- 🇮🇩 PANDUAN DEPLOY PRODUKSI - PORTAL RESMI DPP WALUBI (walubi.or.id)
- react
- useAdmin
- test_pali_nmt.cjs
- updatePageSEO
- backup_walubi.js
- readCollection
- EmailRecoverySettingsPanel.jsx
- index.js
- ref_fs
- DpdPage.jsx
- scripts
- api.js
- package.json
- api.integration.test.js
- PwaInstallPrompt.jsx
- LiturgyPage.jsx
- ref_url
- 2. Pendekatan yang Dipilih (Approaches & Keputusan)
- ImageUploadInput.jsx
- devDependencies
- baganPdfExport.js
- curatorWaHelper.js
- DhammapadaQuoteWidget.jsx
- update_org_bagan.js
- ArticlePage.jsx
- isAdminSubdomain

## God Nodes (most connected - your core abstractions)
1. `useAdmin()` - 146 edges
2. `react` - 137 edges
3. `lucide-react` - 126 edges
4. `secureFetch()` - 61 edges
5. `AdminProvider()` - 57 edges
6. `AdminDashboard()` - 52 edges
7. `readCollection()` - 49 edges
8. `MainApp()` - 49 edges
9. `writeCollection()` - 37 edges
10. `createAuthRoutes()` - 33 edges

## Surprising Connections (you probably didn't know these)
- `B. Bug Aktif` --references--> `createFullBackup()`  [INFERRED]
  docs/superpowers/specs/2026-12-18-full-remediation-design.md → scripts/backup_walubi.js
- `A. Layanan Pengarsipan Backend (`server/articleArchiveService.js`)` --references--> `runArticleAutoArchive()`  [INFERRED]
  docs/superpowers/specs/2026-12-21-article-auto-archive-design.md → server/articleArchiveService.js
- `A. Backend Email Service (`server/emailService.js`)` --references--> `getJwtSecret()`  [INFERRED]
  docs/superpowers/specs/2026-12-21-superadmin-email-reset-design.md → server/jwtHelper.js
- `1.5 Add Semantic `<h1>` Headings on Homepage and `TipitakaPage`` --references--> `TipitakaPage()`  [INFERRED]
  ACTION-PLAN.md → src/pages/TipitakaPage.jsx
- `1.4 Fix Missing & Conflicting Canonical Tags` --references--> `updatePageSEO()`  [INFERRED]
  ACTION-PLAN.md → src/utils/seo.js

## Import Cycles
- None detected.

## Communities (68 total, 7 thin omitted)

### Community 0 - "CaptchaBox"
Cohesion: 0.13
Nodes (30): BaganPersonaliaEditorModal(), DpdEditorModal(), DpdSettingsModal(), InstagramIcon(), compressImageFile(), OrganizationEditorModal(), WaisakEditorModal(), CaptchaBox() (+22 more)

### Community 1 - "googleDrive.js"
Cohesion: 0.16
Nodes (24): MagazineEditorModal(), MagazinesTab(), WaisakBooksTab(), WaisakBookEditorModal(), failedPdfCoverUrls, PdfCoverImage(), FlipPage, getPdfFetchUrl() (+16 more)

### Community 2 - "ViharaPage.jsx"
Cohesion: 0.27
Nodes (12): ViharasTab(), ViharaImportModal(), ViharaDirectoryModal(), calculateDistanceKm(), getGoogleMapsNavigationUrl(), matchesMajelis(), OFFICIAL_14_MAJELIS, VIHARA_DIRECTORY_DATA (+4 more)

### Community 3 - "AdminLoginModal.jsx"
Cohesion: 0.15
Nodes (19): AdminLoginModal(), AspirationModal(), CloudflareTurnstile, DPD_ACCOUNTS, DPD_DEFAULT_PASSWORD, MAJELIS_ACCESS_RULES, MAJELIS_ACCOUNTS, MAJELIS_DEFAULT_PASSWORD (+11 more)

### Community 4 - "securityChallenge.js"
Cohesion: 0.19
Nodes (12): Task 3: Security Challenge (HMAC + PoW), Strict CSP & Async Gzip Middleware, asyncGzipMiddleware(), buildCspHeader(), securityHeadersMiddleware(), getJwtSecret(), createChallenge(), hasLeadingZeroBits(), pendingChallenges (+4 more)

### Community 5 - "emailService.js"
Cohesion: 0.11
Nodes (28): Global Constraints, Reset Kata Sandi Super Administrator via Autentikasi Email Implementation Plan, Review Focus, Task 1: Backend Dual-Transport Email Service & Dependency (`server/emailService.js`), Task 2: Super Admin Email OTP Reset & Admin Email Settings Endpoints (`server/routes/authRoutes.js`), B. Alur OTP & Endpoint Reset Super Admin (`server/routes/authRoutes.js`), ALLOWED_MODES, buildSuperAdminOtpEmail() (+20 more)

### Community 6 - "tipitakaRoutes.js"
Cohesion: 0.26
Nodes (15): createTipitakaRoutes(), handleTranslateBatch(), handleTranslateSegment(), DEFAULT_SERVER_DIR, DEFAULT_TIPITAKA_SETTINGS, __dirname, __filename, getActor() (+7 more)

### Community 7 - "2. Struktur Tabel & Skema Relasi"
Cohesion: 0.10
Nodes (19): 10. `stats` (Statistik Capaian Organisasi), 11. `activity_logs` (Audit Trail & Laporan Website), 1. Ringkasan File Database, 1. `users` (Pengguna Administrator & Kontributor), 2. `categories` (Kategori Berita), 2. Struktur Tabel & Skema Relasi, 3. `articles` (Berita & Warta - 140 Artikel Lengkap), 3. Cara Import Database ke MySQL (+11 more)

### Community 8 - "socialShareService.js"
Cohesion: 0.23
Nodes (18): broadcastArticleToSocialMedia(), DEFAULT_CONFIG, __dirname, escapeHtml(), __filename, formatSocialPostPayload(), getMaskedSocialShareConfig(), getSocialShareConfig() (+10 more)

### Community 9 - "fetch_all_data.py"
Cohesion: 0.18
Nodes (8): fetch_json(), download_file(), fetch_json(), fetch_url(), clean_html(), strip_tags(), main(), resolve_authentic_image()

### Community 10 - "adminTabGuard.js"
Cohesion: 0.10
Nodes (16): Task 1: Test Harness Setup & Active Bug Fixes, 1. Tujuan & Batasan, 2. Pendekatan yang Dipilih (Approaches), 3. Arsitektur & Komponen, 4. Verifikasi & Pengujian, A. Backend Email Service (`server/emailService.js`), C. Antarmuka Pengguna (Frontend), Desain Fitur Reset Kata Sandi Super Administrator via Autentikasi Email (+8 more)

### Community 11 - "server/package.json"
Cohesion: 0.06
Nodes (38): cors, @google/generative-ai, mysql2, node-fetch, nodemailer, nodemon, sharp, xml2js (+30 more)

### Community 12 - "manifest.json"
Cohesion: 0.18
Nodes (10): background_color, categories, description, display, icons, name, orientation, short_name (+2 more)

### Community 15 - "sanitize_articles_ban_cliches.js"
Cohesion: 0.13
Nodes (13): allArticles, articlesFile, BANNED_LIST, CLEAN_ARTICLES, __dirname, __filename, jsDataFile, news (+5 more)

### Community 16 - "App.jsx"
Cohesion: 0.09
Nodes (35): AdminDashboard, AdminLoginModal, AspirationModal, AspirationPage, BaksosPage, BuddhistLiturgyModal, DpdPage, DpdUserDashboard (+27 more)

### Community 17 - "api.js"
Cohesion: 0.11
Nodes (29): Task 5: Frontend Local Challenge & Turnstile Config Sync, C. Frontend (`src/App.jsx`, `src/pages/SearchPage.jsx`, `src/services/api.js`, `src/context/AdminContext.jsx`, `src/components/admin/`), BackupRestoreView(), SocialShareTab(), changeDpdPasswordApi(), changeMajelisPasswordApi(), createApiArticle(), deleteApiArticle() (+21 more)

### Community 18 - "mediaCleanupHelper.js"
Cohesion: 0.25
Nodes (8): cleanupOrphanedUploads(), DATA_DIR, __dirname, __filename, ROOT_DIR, scanOrphanedUploads(), walkDir(), UPLOADS_DIR

### Community 19 - "authRoutes.js"
Cohesion: 0.14
Nodes (27): ADMIN_USER_ALIASES, CONTRIBUTOR_USER_ALIASES, CORE_STAFF_DEFS, ensureStaffAccountsInitialized(), findStaffOrCoreRecord(), generateStrongRandomPassword(), getAllSanitizedStaffAccounts(), INITIAL_DYNAMIC_STAFF (+19 more)

### Community 20 - "build_full_tipitaka_catalog.cjs"
Cohesion: 0.17
Nodes (10): COLLECTION_METADATA, destPath, fs, path, PITAKA_LIST, POPULAR_RECOMMENDED_TEXTS, STRATA_LIST, TIPITAKA_BOOKS (+2 more)

### Community 21 - "mediaBackupRoutes.js"
Cohesion: 0.13
Nodes (24): getAllSnapshot(), appendGoogleDriveLog(), BACKUP_DIR, DATA_DIR, __dirname, executeGoogleDriveBackup(), __filename, GDRIVE_LOG_PATH (+16 more)

### Community 22 - "enrich_remaining_articles.js"
Cohesion: 0.17
Nodes (11): allArticles, articlesFile, __dirname, __filename, jsDataFile, news, newsFile, newsMap (+3 more)

### Community 24 - "walubi-db"
Cohesion: 0.05
Nodes (36): context, dockerfile, walubi-db, interval, retries, start_period, test, timeout (+28 more)

### Community 25 - "📘 PANDUAN DEPLOYMENT & GO-LIVE PRODUKSI"
Cohesion: 0.06
Nodes (30): 1. Arsitektur Sistem & Spesifikasi, 2.1 Perbarui Sistem Operasi & Pasang Utilitas Dasar, 2.2 Konfigurasi Firewall (UFW), 2.3 Pasang Node.js 20 LTS (NodeSource), 2.4 Pasang PM2 (Process Manager), 2. Persiapan Server VPS, 3.1 Unduh Berkas Proyek ke Direktori Web, 3.2 Pasang Dependency & Build Aplikasi (+22 more)

### Community 26 - "buddhistNewsFetcher.js"
Cohesion: 0.24
Nodes (17): AUTHENTIC_SOURCE_IMAGES, CATEGORY_KEYWORDS, detectCategory(), extractImageUrl(), extractLink(), fetchFullArticleText(), fetchRealOgImage(), fetchRssFeed() (+9 more)

### Community 28 - "walubiData.js"
Cohesion: 0.06
Nodes (48): agendaValues, articleValues, aspirationsPath, dpdValues, escapeSql(), magValues, modulesPath, outPath (+40 more)

### Community 29 - "TipitakaPage.jsx"
Cohesion: 0.16
Nodes (25): TipitakaTab(), TipitakaLiveEditorModal(), QUICK_BUDDHIST_TERMS, TipitakaManualTranslateModal(), COLLECTION_METADATA, PITAKA_LIST, POPULAR_RECOMMENDED_TEXTS, STRATA_LIST (+17 more)

### Community 30 - "ArticlePreviewModal.jsx"
Cohesion: 0.10
Nodes (28): 1. Tujuan & Batasan, 2. Arsitektur & Alur Data, 3. Verifikasi, A. Layanan Pengarsipan Backend (`server/articleArchiveService.js`), Desain Modul Pengarsipan Otomatis Artikel Berita (> 2 Tahun) — Arsip Internal Admin, ArticlePreviewModal(), CuratorWhatsAppModal(), DEFAULT_CURATORS (+20 more)

### Community 31 - "enrich_authentic_buddhist_articles.js"
Cohesion: 0.17
Nodes (11): allArticles, articlesFile, __dirname, ENRICHED_DATA, __filename, jsDataFile, news, newsFile (+3 more)

### Community 32 - "TopTicker.jsx"
Cohesion: 0.26
Nodes (9): INDO_DAYS, INDO_MONTHS, LUNAR_HOKKIEN_MONTHS, LUNAR_HOKKIEN_SHORT, TopTickerCalendar(), getWeatherInfo(), TopTickerWeather(), TopTicker() (+1 more)

### Community 33 - "generateTipitakaCore.js"
Cohesion: 0.32
Nodes (6): __dirname, fetchJson(), __filename, refineIndonesianText(), run(), VAGGAS

### Community 34 - "ErrorBoundary"
Cohesion: 0.22
Nodes (4): App(), ErrorBoundary, isChunkLoadError(), lazyWithRetry()

### Community 35 - "test_fetch_all.js"
Cohesion: 0.29
Nodes (6): __dirname, __filename, newsPath, rawData, rootDir, run()

### Community 36 - "WartaDuniaTab.jsx"
Cohesion: 0.13
Nodes (29): ArticleCard(), formatDateTime(), timeAgo(), Toast(), WartaDuniaTab(), WorldBuddhistNewsCard(), WorldBuddhistNewsModal(), DEFAULT_WORLD_BUDDHIST_NEWS (+21 more)

### Community 37 - "WaisakModal.jsx"
Cohesion: 0.83
Nodes (3): DocCard(), PdfViewer(), WaisakModal()

### Community 38 - "QuickArticleModal.jsx"
Cohesion: 0.18
Nodes (25): Task 6: Frontend Modularization & Bundle Size Optimization, AdminBar(), ArticleEditorModal(), DpdUserDashboard(), InstagramIcon(), QuickArticleModal(), ArticleDatePickerField(), RichTextEditor() (+17 more)

### Community 39 - "tipitakaTranslator.js"
Cohesion: 0.09
Nodes (12): cacheDir, fs, main(), path, __dirname, __filename, PALI_CANONICAL_WORDS, PALI_TERMS_DICT (+4 more)

### Community 40 - "index.js"
Cohesion: 0.11
Nodes (41): Global Constraints, Task 2: Penegakan Visibilitas Publik Opsi 2 & Endpoint Manajemen Arsip (`server/routes/articlesRoutes.js`), B. Penegakan Visibilitas Publik & Endpoint Admin (`server/routes/articlesRoutes.js`), express, BUDDHIST_RSS_SOURCES, RSS_SOURCES_INFO, pool, testConnection() (+33 more)

### Community 41 - "🇮🇩 PANDUAN DEPLOY PRODUKSI - PORTAL RESMI DPP WALUBI (walubi.or.id)"
Cohesion: 0.18
Nodes (10): 1. Prasyarat Sistem, 2. Ekstraksi & Instalasi Dependensi, 3. Menjalankan Server dengan PM2 (Auto-Restart 24/7), 4. Konfigurasi Nginx Reverse Proxy, 🔑 Mengatur Ulang Kata Sandi Admin di Server, 🚀 Opsi 1: Panduan Deploy di VPS / Dedicated Server (Ubuntu / Debian), 🌐 Opsi 2: Panduan Deploy di cPanel (Node.js Selector), ⏰ Otomasi Backup Harian (Cron Job) (+2 more)

### Community 42 - "react"
Cohesion: 0.09
Nodes (35): lucide-react, react, react-dom, AdminDashboard(), AgendaEditorModal(), CredentialRevealModal(), DpdAccountManager(), InstagramIcon() (+27 more)

### Community 43 - "useAdmin"
Cohesion: 0.24
Nodes (12): ActionBanners(), BaksosEditorModal(), ID_NUMBER_FORMATTER, MajelisEditorModal(), BaksosChartsSection(), ScrollReveal(), useAdmin(), BaksosPage() (+4 more)

### Community 45 - "updatePageSEO"
Cohesion: 0.17
Nodes (10): 1.1 Eliminate `#/` Hash Routing for Public Crawlable Pages, 1.2 Fix SSR Article & Waisak Routes (`server/index.js`), 1.3 Fix `/sitemap.xml` Fragment URLs (`server/index.js`), 1.4 Fix Missing & Conflicting Canonical Tags, 1.5 Add Semantic `<h1>` Headings on Homepage and `TipitakaPage`, 1. Immediate Blockers (Critical — Fix Immediately), 2. Quick Wins (High Impact, Low Effort — Fix Within 1 Week), 3. Strategic Improvements (1 Month+) (+2 more)

### Community 46 - "backup_walubi.js"
Cohesion: 0.16
Nodes (12): BACKUP_DIR, createFullBackup(), __dirname, __filename, ROOT_DIR, BACKUP_DIR, __dirname, __filename (+4 more)

### Community 47 - "readCollection"
Cohesion: 0.14
Nodes (24): Pengarsipan Otomatis Artikel Berita (> 2 Tahun) Implementation Plan, Review Focus, Task 1: Layanan Pengarsipan Artikel Backend & Scheduler (`server/articleArchiveService.js`, `server/index.js`), archiveSingleArticle(), DEFAULT_ARCHIVE_YEARS, getArchiveCutoffDate(), ID_MONTHS_MAP, isArticleEligibleForAutoArchive() (+16 more)

### Community 48 - "EmailRecoverySettingsPanel.jsx"
Cohesion: 0.73
Nodes (5): Task 3: Frontend API Client, Modal Reset di Login, & Panel Konfigurasi Email Admin, EmailRecoverySettingsPanel(), fetchEmailSettingsApi(), saveEmailSettingsApi(), testEmailSettingsApi()

### Community 49 - "index.js"
Cohesion: 0.11
Nodes (36): Global Constraints, Portal WALUBI (`WEB-WLB`) Full Remediation Implementation Plan, Review Focus, Task 2: Serialized FileDB Write-Lock & Live MySQL `site_settings` Sync, Task 4: Modularize `server/index.js` into Express Routers (`server/routes/*`), Task 7: Root Repository Cleanup (`archive/`), Knowledge Graph Update & End-to-End Browser Verification, C. Database, Konkurensi & Performa Backend, D. Modularisasi Kode (Backend & Frontend) (+28 more)

### Community 50 - "ref_fs"
Cohesion: 0.22
Nodes (7): fetchChildren(), fs, path, run(), fs, viharas, viharasRaw

### Community 51 - "DpdPage.jsx"
Cohesion: 0.09
Nodes (33): DpdTab(), ID_NUMBER_FORMATTER, AnimatedCounter(), parseStatValue(), EMPTY_DPD_LIST, IndonesiaMap(), InstagramIcon(), DpdArticlesModal() (+25 more)

### Community 52 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, backup, backup:cron, build, check, db:dump, dev, graphify (+7 more)

### Community 53 - "api.js"
Cohesion: 0.09
Nodes (47): Task 3: Pembersihan Publik & Tab Arsip CMS Admin (`App.jsx`, `SearchPage.jsx`, `api.js`, `AdminContext.jsx`, `AdminDashboard.jsx`, `ArticlesTab.jsx`), AdminContext, AdminProvider(), BOILERPLATE_QUOTE_PATTERNS, DEFAULT_ASPIRATIONS, DEFAULT_CLOUDFLARE_SETTINGS, DEFAULT_DPD_BROADCASTS, DEFAULT_MENU_TITLES (+39 more)

### Community 54 - "package.json"
Cohesion: 0.11
Nodes (22): dependencies, dompurify@^3.4.17, html2canvas@^1.4.1, jspdf@^4.2.1, lucide-react@^1.16.0, page-flip@^2.0.7, pdfjs-dist@^6.4.299, react@^18.3.1 (+14 more)

### Community 55 - "api.integration.test.js"
Cohesion: 0.08
Nodes (21): SYNCED_COLLECTIONS, flushCollectionWrites(), DATA_DIR, __dirname, __filename, postLogin(), restoreCollection(), DATA_DIR (+13 more)

### Community 57 - "LiturgyPage.jsx"
Cohesion: 0.28
Nodes (11): RFC-5545, AgendaPage, BuddhistLiturgyModal(), BUDDHIST_HOLY_DAYS, downloadIcsFile(), formatIcsDateTime(), generateFullIcsCalendar(), generateGoogleCalendarUrl() (+3 more)

### Community 58 - "ref_url"
Cohesion: 0.14
Nodes (10): credsFilePath, __dirname, __filename, main(), coreTextsPath, __dirname, existingCode, __filename (+2 more)

### Community 59 - "2. Pendekatan yang Dipilih (Approaches & Keputusan)"
Cohesion: 0.22
Nodes (8): 1. Tujuan & Batasan, 2. Pendekatan yang Dipilih (Approaches & Keputusan), 3. Verifikasi Rencana, A. Keamanan (Proteksi Bot Lokal + CSP Ketat), B. Bug Aktif, Desain Perbaikan Menyeluruh Portal WALUBI (`WEB-WLB`), E. Optimasi Bundle & Kebersihan Repositori, F. Automated Testing & Linting

### Community 61 - "ImageUploadInput.jsx"
Cohesion: 0.54
Nodes (5): LiveFrontpageCustomizer(), SidebarBannerEditorModal(), SidebarBannerWidget(), DEFAULT_FRONTPAGE_SETTINGS, updateFrontpageSettingsApi()

### Community 62 - "devDependencies"
Cohesion: 0.20
Nodes (9): devDependencies, tailwindcss@^4.0.0, @tailwindcss/vite@^4.0.0, vite@^6.0.0, @vitejs/plugin-react@^4.3.4, tailwindcss, @tailwindcss/vite, vite (+1 more)

### Community 63 - "baganPdfExport.js"
Cohesion: 0.38
Nodes (7): exportBaganHierarchyPdf(), createCanvasColorResolver(), hasModernColorFn(), replaceModernColorFunctions(), runWithSanitizedComputedColors(), sanitizeClonedDocumentForHtml2Canvas(), wrapGetComputedStyle()

### Community 65 - "curatorWaHelper.js"
Cohesion: 0.27
Nodes (8): cleanWaNumber(), DEFAULT_CURATOR_RECIPIENTS, DEFAULT_MESSAGE_TEMPLATE, __dirname, __filename, getCuratorWaConfig(), saveCuratorWaConfig(), SECURE_CONFIG_PATH

### Community 66 - "DhammapadaQuoteWidget.jsx"
Cohesion: 0.28
Nodes (4): DhammapadaQuoteWidget, ALL_DHAMMAPADA_VERSES, BUDDHIST_FLAG_THEMES, TIPITAKA_CORE_TEXTS

### Community 67 - "update_org_bagan.js"
Cohesion: 0.25
Nodes (7): content, __dirname, endIndex, __filename, orgPagePath, rootDir, startIndex

### Community 69 - "ArticlePage.jsx"
Cohesion: 0.18
Nodes (13): A) Audit Summary, B) Verified Findings Table, C) Environment Limitations & Unknowns, Category Scorecard (Chain-of-Thought Derivation), Full SEO Audit Report — Portal Resmi DPP WALUBI (`walubi.or.id` / `http://localhost:5000/`), ArticlePage, FacebookIcon(), ShareBar() (+5 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-5545`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 442 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `CaptchaBox`, `googleDrive.js`, `ViharaPage.jsx`, `AdminLoginModal.jsx`, `App.jsx`, `api.js`, `walubiData.js`, `TipitakaPage.jsx`, `ArticlePreviewModal.jsx`, `TopTicker.jsx`, `ErrorBoundary`, `WartaDuniaTab.jsx`, `WaisakModal.jsx`, `QuickArticleModal.jsx`, `useAdmin`, `EmailRecoverySettingsPanel.jsx`, `DpdPage.jsx`, `api.js`, `package.json`, `PwaInstallPrompt.jsx`, `LiturgyPage.jsx`, `ImageUploadInput.jsx`, `DhammapadaQuoteWidget.jsx`, `ArticlePage.jsx`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `secureFetch()` (e.g. with `Task 3: Pembersihan Publik & Tab Arsip CMS Admin (`App.jsx`, `SearchPage.jsx`, `api.js`, `AdminContext.jsx`, `AdminDashboard.jsx`, `ArticlesTab.jsx`)` and `C. Frontend (`src/App.jsx`, `src/pages/SearchPage.jsx`, `src/services/api.js`, `src/context/AdminContext.jsx`, `src/components/admin/`)`) actually correct?**
  _`secureFetch()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5545` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `CaptchaBox` be split into smaller, more focused modules?**
  _Cohesion score 0.12684989429175475 - nodes in this community are weakly interconnected._
- **Why does `useAdmin()` connect `useAdmin` to `CaptchaBox`, `googleDrive.js`, `ViharaPage.jsx`, `AdminLoginModal.jsx`, `App.jsx`, `api.js`, `walubiData.js`, `TipitakaPage.jsx`, `ArticlePreviewModal.jsx`, `TopTicker.jsx`, `WartaDuniaTab.jsx`, `WaisakModal.jsx`, `QuickArticleModal.jsx`, `react`, `index.js`, `DpdPage.jsx`, `api.js`, `LiturgyPage.jsx`, `ImageUploadInput.jsx`, `ArticlePage.jsx`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `emailService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11363636363636363 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `react` to `CaptchaBox`, `googleDrive.js`, `ViharaPage.jsx`, `AdminLoginModal.jsx`, `App.jsx`, `api.js`, `walubiData.js`, `TipitakaPage.jsx`, `ArticlePreviewModal.jsx`, `TopTicker.jsx`, `ErrorBoundary`, `WartaDuniaTab.jsx`, `WaisakModal.jsx`, `QuickArticleModal.jsx`, `useAdmin`, `EmailRecoverySettingsPanel.jsx`, `DpdPage.jsx`, `package.json`, `PwaInstallPrompt.jsx`, `LiturgyPage.jsx`, `ImageUploadInput.jsx`, `DhammapadaQuoteWidget.jsx`, `ArticlePage.jsx`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._