# Graph Report - WEB-WLB  (2026-11-12)

## Corpus Check
- 201 files · ~1,370,141 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 8, .conf 1, .example 1)

## Summary
- 863 nodes · 2224 edges · 39 communities (34 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c5ba7253`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AdminContext.jsx
- AdminContext.jsx
- index.js
- defaultSiteContent.js
- walubiData.js
- package.json
- buddhistNewsFetcher.js
- 2. Struktur Tabel & Skema Relasi
- BuddhistLiturgyModal.jsx
- fetch_all_data.py
- react
- server/package.json
- manifest.json
- sw.js
- GEMINI.md
- sanitize_articles_ban_cliches.js
- App.jsx
- mediaCleanupHelper.js
- uploadFile
- index.js
- enrich_authentic_buddhist_articles.js
- ref_url
- enrich_remaining_articles.js
- walubi-db
- 📘 PANDUAN DEPLOYMENT & GO-LIVE PRODUKSI
- test_fetch_all.js
- update_org_bagan.js
- ref_fs
- parseGoogleDriveUrl
- ref_path
- generateTipitakaCore.js
- TipitakaPage.jsx
- BaksosChartsSection.jsx
- ref_path
- OrganizationPage.jsx
- ScrollReveal.jsx
- isAdminSubdomain

## God Nodes (most connected - your core abstractions)
1. `useAdmin()` - 121 edges
2. `react` - 112 edges
3. `lucide-react` - 104 edges
4. `MainApp()` - 43 edges
5. `AdminDashboard()` - 42 edges
6. `secureFetch()` - 34 edges
7. `WartaDuniaTab()` - 28 edges
8. `AdminProvider()` - 27 edges
9. `uploadFile()` - 24 edges
10. `CaptchaBox()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `run()` --calls--> `fetchFullArticleText()`  [EXTRACTED]
  scripts/test_fetch_all.js → server/buddhistNewsFetcher.js
- `MaintenancePage()` --calls--> `useAdmin()`  [EXTRACTED]
  src/pages/MaintenancePage.jsx → src/context/AdminContext.jsx
- `MainApp()` --calls--> `MajelisLogos()`  [EXTRACTED]
  src/App.jsx → src/components/MajelisLogos.jsx
- `runNewsSync()` --calls--> `fetchAndTranslateBuddhistNews()`  [EXTRACTED]
  server/index.js → server/buddhistNewsFetcher.js
- `MainApp()` --calls--> `ErrorBoundary`  [EXTRACTED]
  src/App.jsx → src/components/common/ErrorBoundary.jsx

## Import Cycles
- None detected.

## Communities (39 total, 5 thin omitted)

### Community 0 - "AdminContext.jsx"
Cohesion: 0.05
Nodes (56): lucide-react, AdminBar(), AdminDashboard(), AdminLoginModal(), AgendaEditorModal(), ArticleEditorModal(), BackupRestoreView(), DpdAccountManager() (+48 more)

### Community 1 - "AdminContext.jsx"
Cohesion: 0.06
Nodes (75): ArticlePreviewModal(), ArticlesTab(), TipitakaTab(), ArticleCard(), formatDateTime(), timeAgo(), Toast(), WartaDuniaTab() (+67 more)

### Community 2 - "index.js"
Cohesion: 0.14
Nodes (24): testConnection(), getArticles(), getDatabaseStatus(), initMysqlSchema(), migrateJsonToMysql(), saveArticles(), verifyDatabaseConnection(), cache (+16 more)

### Community 3 - "defaultSiteContent.js"
Cohesion: 0.24
Nodes (7): VideoPage, LowerSection(), DEFAULT_BAKSOS_CONTENT, DEFAULT_VIDEOS_LIST, YOUTUBE_WALUBI_CHANNEL_URL, YOUTUBE_WALUBI_VIDEOS, VideoPage()

### Community 4 - "walubiData.js"
Cohesion: 0.07
Nodes (34): agendaValues, articleValues, aspirationsPath, dpdValues, escapeSql(), magValues, modulesPath, outPath (+26 more)

### Community 5 - "package.json"
Cohesion: 0.06
Nodes (44): dependencies, dompurify@^3.4.17, html2canvas@^1.4.1, jspdf@^4.2.1, lucide-react@^1.16.0, page-flip@^2.0.7, pdfjs-dist@^6.4.299, react@^18.3.1 (+36 more)

### Community 6 - "buddhistNewsFetcher.js"
Cohesion: 0.20
Nodes (20): AUTHENTIC_SOURCE_IMAGES, BUDDHIST_RSS_SOURCES, CATEGORY_KEYWORDS, detectCategory(), extractImageUrl(), extractLink(), fetchAndTranslateBuddhistNews(), fetchFullArticleText() (+12 more)

### Community 7 - "2. Struktur Tabel & Skema Relasi"
Cohesion: 0.10
Nodes (19): 10. `stats` (Statistik Capaian Organisasi), 11. `activity_logs` (Audit Trail & Laporan Website), 1. Ringkasan File Database, 1. `users` (Pengguna Administrator & Kontributor), 2. `categories` (Kategori Berita), 2. Struktur Tabel & Skema Relasi, 3. `articles` (Berita & Warta - 140 Artikel Lengkap), 3. Cara Import Database ke MySQL (+11 more)

### Community 8 - "BuddhistLiturgyModal.jsx"
Cohesion: 0.26
Nodes (11): RFC-5545, AgendaPage, BuddhistLiturgyModal, BuddhistLiturgyModal(), BUDDHIST_HOLY_DAYS, downloadIcsFile(), formatIcsDateTime(), generateFullIcsCalendar() (+3 more)

### Community 9 - "fetch_all_data.py"
Cohesion: 0.18
Nodes (8): fetch_json(), download_file(), fetch_json(), fetch_url(), clean_html(), strip_tags(), main(), resolve_authentic_image()

### Community 10 - "react"
Cohesion: 0.08
Nodes (21): react, LiveFrontpageCustomizer(), FacebookRoundIcon(), InstagramRoundIcon(), SocialMediaEditorModal(), YoutubeRoundIcon(), SettingsTab(), ErrorBoundary (+13 more)

### Community 11 - "server/package.json"
Cohesion: 0.09
Nodes (28): cors, dotenv, express, @google/generative-ai, mysql2, node-fetch, nodemon, xml2js (+20 more)

### Community 12 - "manifest.json"
Cohesion: 0.18
Nodes (10): background_color, categories, description, display, icons, name, orientation, short_name (+2 more)

### Community 15 - "sanitize_articles_ban_cliches.js"
Cohesion: 0.13
Nodes (13): allArticles, articlesFile, BANNED_LIST, CLEAN_ARTICLES, __dirname, __filename, jsDataFile, news (+5 more)

### Community 16 - "App.jsx"
Cohesion: 0.11
Nodes (25): AdminDashboard, AdminLoginModal, App(), ArticlePage, AspirationModal, BaksosPage, DpdPage, DpdUserDashboard (+17 more)

### Community 17 - "mediaCleanupHelper.js"
Cohesion: 0.25
Nodes (8): cleanupOrphanedUploads(), DATA_DIR, __dirname, __filename, ROOT_DIR, scanOrphanedUploads(), walkDir(), UPLOADS_DIR

### Community 18 - "uploadFile"
Cohesion: 0.11
Nodes (28): DpdEditorModal(), DpdSettingsModal(), InstagramIcon(), DpdTab(), WaisakEditorModal(), AnimatedCounter(), parseStatValue(), IndonesiaMap() (+20 more)

### Community 19 - "index.js"
Cohesion: 0.07
Nodes (34): app, aspirasiLimiter, backupsDir, BOILERPLATE_QUOTE_PATTERNS, captchaStore, DEFAULT_TIPITAKA_SETTINGS, __dirname, distPath (+26 more)

### Community 20 - "enrich_authentic_buddhist_articles.js"
Cohesion: 0.17
Nodes (11): allArticles, articlesFile, __dirname, ENRICHED_DATA, __filename, jsDataFile, news, newsFile (+3 more)

### Community 21 - "ref_url"
Cohesion: 0.29
Nodes (5): BACKUP_DIR, createFullBackup(), __dirname, __filename, ROOT_DIR

### Community 22 - "enrich_remaining_articles.js"
Cohesion: 0.17
Nodes (11): allArticles, articlesFile, __dirname, __filename, jsDataFile, news, newsFile, newsMap (+3 more)

### Community 24 - "walubi-db"
Cohesion: 0.05
Nodes (36): context, dockerfile, walubi-db, interval, retries, start_period, test, timeout (+28 more)

### Community 25 - "📘 PANDUAN DEPLOYMENT & GO-LIVE PRODUKSI"
Cohesion: 0.06
Nodes (30): 1. Arsitektur Sistem & Spesifikasi, 2.1 Perbarui Sistem Operasi & Pasang Utilitas Dasar, 2.2 Konfigurasi Firewall (UFW), 2.3 Pasang Node.js 20 LTS (NodeSource), 2.4 Pasang PM2 (Process Manager), 2. Persiapan Server VPS, 3.1 Unduh Berkas Proyek ke Direktori Web, 3.2 Pasang Dependency & Build Aplikasi (+22 more)

### Community 26 - "test_fetch_all.js"
Cohesion: 0.29
Nodes (6): __dirname, __filename, newsPath, rawData, rootDir, run()

### Community 28 - "update_org_bagan.js"
Cohesion: 0.25
Nodes (7): content, __dirname, endIndex, __filename, orgPagePath, rootDir, startIndex

### Community 29 - "ref_fs"
Cohesion: 0.40
Nodes (3): fs, viharas, viharasRaw

### Community 30 - "parseGoogleDriveUrl"
Cohesion: 0.15
Nodes (27): pdfjs-dist, MagazineEditorModal(), MagazinesTab(), WaisakBooksTab(), WaisakBookEditorModal(), PdfCoverImage(), FlipPage, getPdfFetchUrl() (+19 more)

### Community 31 - "ref_path"
Cohesion: 0.25
Nodes (6): coreTextsPath, __dirname, existingCode, __filename, jsonMatch, tipitakaCore

### Community 32 - "generateTipitakaCore.js"
Cohesion: 0.32
Nodes (6): __dirname, fetchJson(), __filename, refineIndonesianText(), run(), VAGGAS

### Community 33 - "TipitakaPage.jsx"
Cohesion: 0.36
Nodes (6): PITAKA_LIST, POPULAR_RECOMMENDED_TEXTS, TIPITAKA_BOOKS, TIPITAKA_CORE_TEXTS, TipitakaPage(), fetchTipitakaSettingsApi()

### Community 34 - "BaksosChartsSection.jsx"
Cohesion: 0.31
Nodes (9): BaksosEditorModal(), BaksosChartsSection(), BAKSOS_CATEGORIES_DATA, BAKSOS_HIGHLIGHT_MISSIONS, BAKSOS_MAP_REGIONS, BAKSOS_RADAR_DATA, BAKSOS_SUMMARY_METRICS, BAKSOS_YEARLY_DATA (+1 more)

### Community 35 - "ref_path"
Cohesion: 0.22
Nodes (4): __dirname, __filename, LOCAL_UPLOADS_DIR, storageAdapter

### Community 36 - "OrganizationPage.jsx"
Cohesion: 0.24
Nodes (6): OrganizationPage, OrganizationModal(), DEFAULT_ORGANIZATION_CONTENT, getLeaderInitials(), getMajelisBadgeClass(), LeaderPhoto()

### Community 37 - "ScrollReveal.jsx"
Cohesion: 0.32
Nodes (5): NewsArchivePage, SearchPage, ScrollReveal(), NewsArchivePage(), SearchPage()

## Knowledge Gaps
- **1 isolated node(s):** `RFC-5545`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 258 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `AdminContext.jsx`, `AdminContext.jsx`, `BaksosChartsSection.jsx`, `defaultSiteContent.js`, `OrganizationPage.jsx`, `package.json`, `walubiData.js`, `ScrollReveal.jsx`, `BuddhistLiturgyModal.jsx`, `TipitakaPage.jsx`, `App.jsx`, `uploadFile`, `parseGoogleDriveUrl`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **What connects `RFC-5545` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `AdminContext.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05307950727883538 - nodes in this community are weakly interconnected._
- **Why does `useAdmin()` connect `parseGoogleDriveUrl` to `AdminContext.jsx`, `AdminContext.jsx`, `BaksosChartsSection.jsx`, `defaultSiteContent.js`, `OrganizationPage.jsx`, `package.json`, `walubiData.js`, `ScrollReveal.jsx`, `BuddhistLiturgyModal.jsx`, `react`, `App.jsx`, `uploadFile`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `AdminContext.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06154198123999085 - nodes in this community are weakly interconnected._
- **Why does `initFileDb()` connect `index.js` to `index.js`, `AdminContext.jsx`, `defaultSiteContent.js`, `walubiData.js`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `index.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13538461538461538 - nodes in this community are weakly interconnected._