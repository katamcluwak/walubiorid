# Full SEO Audit Report — Portal Resmi DPP WALUBI (`walubi.or.id` / `http://localhost:5000/`)

**Audit Date:** 2026-12-02  
**Audit Scope:** `full-site` (Hybrid code + build + server configuration audit of `/Users/dppwalubi/Documents/WEB-WLB`, targeting `https://walubi.or.id` / running local instance `http://localhost:5000/`).  
**Business Type Detected:** Religious / Non-Profit Organization & Community Media Portal (DPP WALUBI — Perwakilan Umat Buddha Indonesia).  
**Score Confidence:** `Medium-Low` (Codebase, `dist/index.html`, Express server routes, `nginx.conf`, and `public/` assets are `Confirmed`; live external HTTP crawl & Google PageSpeed Insights CWV metrics could not be measured due to local/sandbox network limits — see *Environment Limitations*).

---

## A) Audit Summary

- **Scope:** Full-site technical, on-page, structured data, content/E-E-A-T, image, bundle performance, and AI search readiness (GEO) audit.
- **Overall Rating:** **25 / 100 — Critical** *(directional score across 6 measured categories; live CWV excluded as `Insufficient data`)*.
- **Top 3 Critical Issues:**
  1. **Hash-Based SPA Routing (`#/...`)**: Public pages (`#/media`, `#/waisak`, `#/majalah`, `#/tentang/profil`, `#/tipitaka`, `#/vihara`, `#/dpd`, `#/majelis`) live behind URL fragments (`#`), which search crawlers strip and cannot index as distinct URLs.
  2. **Invalid Fragment URLs in `sitemap.xml` & Unconditional Redirects on SSR Routes**: `server/index.js` emits 11 `/#/...` URLs inside `/sitemap.xml` and serves `<meta http-equiv="refresh">` + `window.location.replace("/#/...")` on `/berita/:id` and `/buku-acara-waisak` for every visitor and bot.
  3. **Canonical Conflicts & Missing Homepage `<h1>`**: `index.html` lacks `<link rel="canonical">`, client `ArticlePage.jsx` overwrites canonical to `#/berita/<id>` (contradicting server `/berita/<id>`), and neither `dist/index.html` nor `HeroGrid.jsx` / `TipitakaPage.jsx` renders an `<h1>`.
- **Top 3 Opportunities:**
  1. **Migrate to Clean History API Paths + Real SSR/Prerendering**: Turning `/berita/:id`, `/media`, `/waisak`, `/dpd`, `/majelis`, `/vihara`, and `/tipitaka` into clean crawlable URLs unlocks indexing for 146+ articles and rich organizational directories.
  2. **Complete Homepage Social/Meta & Schema Coverage**: Adding default Open Graph / Twitter tags to `index.html`, fixing logo dimensions (`512×512`), fixing `SearchAction` target, and adding `NewsArticle` JSON-LD on article routes.
  3. **Asset & Bundle Optimization + `/llms.txt`**: Compressing 4 static images >500 KB to WebP, lazy-loading `articlesContentData` (983 KB chunk) via API, and adding `/llms.txt` + explicit AI crawler rules in `robots.txt`.

---

## Category Scorecard (Chain-of-Thought Derivation)

| Category | Weight | Score | Rating / Status | Key Drivers & Penalties |
|---|---:|---:|---|---|
| Technical SEO | 25% | **0 / 100** | Critical | +4 (Gzip, TLS/HSTS, security headers, cached sitemap); −5 deficits; −50 cap (4 Critical, 1 Warning) |
| Content Quality & E-E-A-T | 20% | **40 / 100** | Poor | +3 (146 articles, Tipiṭaka, DPD/Majelis/Vihara data, `lang="id"`, 86/86 JSX `alt`); −3 deficits; 2 Warnings (−10) |
| On-Page SEO | 15% | **18 / 100** | Critical | +3 (title, dynamic route titles, `updatePageSEO` on articles); −4 deficits; 1 Critical (−15) + 2 Warnings (−10) |
| Schema / Structured Data | 15% | **35 / 100** | Poor | +2 (`Organization` + `WebSite` `@graph`, `sameAs` + `PostalAddress`); −3 deficits; 1 grouped Warning (−5) |
| Performance (CWV) | 10% | **Insufficient data** | Warning (`Low` conf.) | Live LCP/INP/CLS unmeasured locally; static bundle & asset bloat flagged (`index.js` 512 KB, CSS 332 KB) |
| Image Optimization | 10% | **45 / 100** | Poor | +2 (86/86 JSX `<img>` have `alt`, WebP used in parts); −2 deficits (>500 KB PNG/JPGs, missing splash `width`/`height`); 1 Warning (−5) |
| AI Search Readiness (GEO) | 5% | **35 / 100** | Poor | +2 (`Organization` entities, SSR article OG tags); −3 deficits (no `/llms.txt`, no AI bot rules, hash SPA hides body); 1 Warning (−5) |

---

## B) Verified Findings Table

| Area | Severity | Confidence | Finding | Evidence | Fix |
|---|---|---|---|---|---|
| Technical SEO (Architecture) | 🔴 Critical | Confirmed | Hash-based SPA routing (`#/...`) hides secondary pages from search indexing | `src/App.jsx` (`parseHash` L90–213, `navigate` L278–370) uses `#/media`, `#/waisak`, `#/majalah`, `#/tentang/profil`, `#/tipitaka`, `#/vihara`, `#/dpd`, `#/majelis`; `dist/index.html` pre-JS body has 15 words | Migrate public routes to History API paths (`/media`, `/waisak`, etc.) with Express SPA fallback & SSR/prerendered metadata |
| Technical SEO (XML Sitemap) | 🔴 Critical | Confirmed | `sitemap.xml` emits 11 invalid `#/` fragment URLs | `server/index.js:4961-4975` puts `/#/media`, `/#/waisak`, `/#/majalah`, `/#/tentang/*`, `/#/bakti-sosial`, `/#/majelis`, `/#/dpd`, `/#/agenda`, `/#/video` in `<loc>` | Replace all `#/` URLs in `staticUrls` with clean crawlable paths; prepare sitemap index if articles exceed 300 (`L4992`) |
| Technical SEO (SSR & Redirects) | 🔴 Critical | Confirmed | SSR article & Waisak endpoints force meta-refresh and JS redirect to `#/` URLs | `server/index.js:2785-2786` (`/berita/:id`, `/warta/:id`, `/artikel/:id`) and `4909-4910` (`/buku-acara-waisak`) emit `<meta http-equiv="refresh">` + `window.location.replace("/#/...")` unconditionally (unused `isSocialCrawler` at `L2757`) | Serve full indexable content directly on `/berita/:id` and `/buku-acara-waisak` without redirecting crawlers to `#/` fragments |
| Technical SEO (Canonicals) | 🔴 Critical | Confirmed | Homepage lacks `<link rel="canonical">` and `ArticlePage` overwrites canonical to a `#/` URL | `index.html` / `dist/index.html` (`parse_dist.json`: `canonical: null`); `src/pages/ArticlePage.jsx:79-83` omits `url` in `updatePageSEO()`, so `src/utils/seo.js:19,61` writes `window.location.href` (`/#/berita/<id>`), conflicting with `server/index.js:2753` | Add `<link rel="canonical" href="https://walubi.or.id/" />` to `index.html`, pass `canonicalUrl` into `updatePageSEO()`, and sync per clean route |
| On-Page SEO (Headings) | 🔴 Critical | Confirmed | Homepage and `TipitakaPage` lack an `<h1>` heading | `dist/index.html` has `h1: []`; `HeroGrid.jsx:146`, `LatestNewsSlider.jsx:153`, `LowerSection.jsx:71`, and `TipitakaPage.jsx:1267` start at `<h2>` with zero `<h1>` elements | Add one descriptive `<h1>` on Homepage (hero section) and one `<h1>` on `TipitakaPage` |
| On-Page SEO (Social / OG) | ⚠️ Warning | Confirmed | `index.html` lacks default OG/Twitter tags; `App.jsx` only updates `document.title` on routes | `index.html:1-66` has no `og:*` or `twitter:*` tags; `src/App.jsx:409-460` only updates `document.title`; `src/utils/seoHelper.js` is unused dead code | Add default `og:*` & `twitter:*` tags in `index.html`; call `updatePageSEO()` across all routes in `App.jsx`; remove dead `seoHelper.js` |
| On-Page SEO (Metadata) | ⚠️ Warning | Confirmed | Homepage meta description is short (77 chars) and pre-JS HTML has only 15 words | `index.html:8` description is 77 chars; `readability_dist.json` reports `word_count: 15` on `dist/index.html` | Expand homepage meta description to 140–155 chars and render semantic intro/summary content in initial HTML |
| Technical SEO (`robots.txt`) | ⚠️ Warning | Confirmed | `robots.txt` uses ineffective `Disallow: /#/admin`, duplicates file vs Express, and omits AI bots | `public/robots.txt:15` & `server/index.js:4936` include `Disallow: /#/admin` and `Allow: /majalah`; no `GPTBot`/`ClaudeBot`/`PerplexityBot`/`Google-Extended` rules | Replace `Disallow: /#/admin` with clean paths (`/admin`, `/api/`), keep one source of truth, and add explicit AI crawler directives |
| Schema / Structured Data | ⚠️ Warning | Confirmed | Logo dimension mismatch, `#/search` in `SearchAction`, and missing `NewsArticle` JSON-LD | `index.html:34-35` declares `512×512` for `walubi-icon.png` while `public/logos/walubi-icon.png` is `250×250` (`manifest.json:14,20` also lists `192×192`/`512×512`); `index.html:59` targets `#/search?q=...`; `/berita/:id` & `ArticlePage.jsx` emit no `NewsArticle` schema | Generate true `192×192` and `512×512` icons, point `SearchAction` to `/cari?q={search_term_string}`, and inject `NewsArticle` + `BreadcrumbList` JSON-LD on articles |
| Images & Performance | ⚠️ Warning | Confirmed | Static images >500 KB unoptimized and splash `<img>` lacks `width`/`height` | `public/images/dharma-wheel-gold.png` (1.1 MB), `tabloid-cover.png` (748 KB), `warta-xxv.png` (620 KB), `sidebar-banner-pahlawan-2026.jpg` (547 KB), `rusidi.png` (329 KB); `images_dist.json` flags missing dimensions on splash logo | Convert large PNG/JPG files to WebP/AVIF, delete redundant PNGs, and add `width="96" height="96"` on splash logo |
| Performance (Bundles & CSP) | ⚠️ Warning | Confirmed | Large JS/CSS bundles and permissive CSP (`unsafe-inline` / `unsafe-eval`) | `dist/assets/index-D9lLWKdD.js` (512 KB), `index-BE0AGW-t.css` (332 KB), `data-articles-content-BBM-iXgL.js` (983 KB); `server/index.js:136` allows `'unsafe-inline' 'unsafe-eval'` | Fetch article bodies via `/api` rather than bundling 983 KB static JS; review Tailwind purge & tighten CSP nonces |
| AI Search Readiness & E-E-A-T | ⚠️ Warning | Confirmed | Missing `/llms.txt` and zero pre-JS E-E-A-T trust/author links | `/llms.txt` absent in `public/` & `server/index.js`; `eeat_dist.json` scores `0` on `dist/index.html` (`citation_dist.json`: `30` via JSON-LD entities only) | Publish `/llms.txt` summarizing key portal sections/directories and expose author/date/about/contact/privacy links in SSR HTML |
| Technical SEO (Transport & Compression) | ✅ Pass | Confirmed | Gzip compression, TLS 1.2/1.3, HSTS preload, HTTP→HTTPS 301, and cached sitemap active | `server/index.js:128-165, 4943-5016` and `nginx.conf:39, 47-108` | Maintain existing transport, compression, and security headers |

---

## C) Environment Limitations & Unknowns

1. **Private IP & Sandbox Proxy Restrictions**: `Agentic-SEO-Skill` network scripts (`fetch_page.py`, `robots_checker.py`, `sitemap_checker.py`, `security_headers.py`, `social_meta.py`, `llms_txt_checker.py`) blocked `http://localhost:5000/` because `127.0.0.1` is a private/internal IP (`Blocked: URL resolves to private/internal IP`), and outbound sandbox HTTP on port `5000` returned `Port 5000 not allowed for HTTP`. All technical/code evidence was verified directly against `dist/index.html`, `index.html`, `public/`, `src/`, `server/index.js`, and `nginx.conf`.
2. **Core Web Vitals (LCP, INP, CLS)**: Could not run Google PageSpeed Insights (`pagespeed.py`) against `localhost:5000`, and `playwright` is not installed in the Python environment (`ModuleNotFoundError: No module named 'playwright'`). Live rendered LCP/INP/CLS and mobile visual layout remain **Unverified / Unknown** until tested against a public staging/production URL (`https://walubi.or.id`).
3. **External Backlinks & Live Google Indexing**: Live Google Search Console coverage, canonical selection in Google's index, and backlink metrics were not queried.
