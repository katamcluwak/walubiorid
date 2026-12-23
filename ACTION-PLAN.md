# Prioritized SEO Action Plan — Portal Resmi DPP WALUBI (`walubi.or.id`)

**Generated:** 2026-12-02  
**Companion Report:** [FULL-AUDIT-REPORT.md](./FULL-AUDIT-REPORT.md)

---

## 1. Immediate Blockers (Critical — Fix Immediately)

### 1.1 Eliminate `#/` Hash Routing for Public Crawlable Pages
- **Problem:** `src/App.jsx` (`parseHash` L90–213, `navigate` L278–370) routes all secondary pages through URL fragments (`#/media`, `#/waisak`, `#/majalah`, `#/tentang/profil`, `#/tipitaka`, `#/vihara`, `#/dpd`, `#/majelis`). Search crawlers discard `#` fragments.
- **Action:**
  1. Switch React navigation in `src/App.jsx` to History API (`window.history.pushState` / `popstate` or `react-router-dom` `BrowserRouter`) using clean paths (`/media`, `/waisak`, `/majalah`, `/tentang/profil`, `/tipitaka`, `/vihara`, `/dpd`, `/majelis`, `/berita/:id`).
  2. Keep a backwards-compatible one-time redirect in `App.jsx` on mount for legacy `#/...` links (`window.location.hash` → `history.replaceState` to clean path).
  3. On `server/index.js` (`app.get('*')` L5085), inject route-specific `<title>`, `<meta name="description">`, `<link rel="canonical">`, and Open Graph tags before sending `dist/index.html` (or pre-render key static pages).

### 1.2 Fix SSR Article & Waisak Routes (`server/index.js`)
- **Problem:** `server/index.js:2785-2786` (`/berita/:id`, `/warta/:id`, `/artikel/:id`) and `4909-4910` (`/buku-acara-waisak`) send `<meta http-equiv="refresh" content="0;url=/#/...">` + `window.location.replace("/#/...")` for all requests, causing search renderers to redirect away from clean URLs to fragment URLs.
- **Action:**
  1. Remove `<meta http-equiv="refresh">` and `window.location.replace` redirects once History API routing is active.
  2. Serve the React SPA shell (`dist/index.html`) enriched server-side with the article's `<title>`, `<meta description>`, `<link rel="canonical">`, `og:*` tags, `NewsArticle` JSON-LD, and semantic `<noscript>` / pre-rendered article body HTML.

### 1.3 Fix `/sitemap.xml` Fragment URLs (`server/index.js`)
- **Problem:** `server/index.js:4961-4975` outputs 11 `/#/...` URLs in `staticUrls`.
- **Action:**
  1. Replace every `/#/...` entry in `staticUrls` with clean paths (`/media`, `/waisak`, `/majalah`, `/tentang/profil`, `/tentang/struktur`, `/tentang/ad-art`, `/bakti-sosial`, `/majelis`, `/dpd`, `/agenda`, `/video`).
  2. Remove or adjust the hardcoded `.slice(0, 300)` article cap (`server/index.js:4992`) or add a sitemap index when articles grow beyond 300.

### 1.4 Fix Missing & Conflicting Canonical Tags
- **Problem:** `index.html` lacks `<link rel="canonical">`, and `src/pages/ArticlePage.jsx:79-83` omits `url` when calling `updatePageSEO()`, causing `src/utils/seo.js:19,61` to set canonical to `window.location.href` (`/#/berita/<id>`).
- **Action:**
  1. Add `<link rel="canonical" href="https://walubi.or.id/" />` in `index.html`.
  2. Pass `url: `${window.location.origin}/berita/${article.id}`` explicitly in `ArticlePage.jsx:79-83`.
  3. Update `<link rel="canonical">` cleanly on every route change in `src/App.jsx`.

### 1.5 Add Semantic `<h1>` Headings on Homepage and `TipitakaPage`
- **Problem:** `dist/index.html` and Homepage (`HeroGrid.jsx`, `LatestNewsSlider.jsx`, `LowerSection.jsx`) as well as `TipitakaPage.jsx` have zero `<h1>` elements.
- **Action:**
  1. Add one descriptive `<h1>` in `src/components/HeroGrid.jsx` (e.g., portal hero heading above or within the lead editorial grid).
  2. Promote the main title in `src/pages/TipitakaPage.jsx:1267` from `<h2>` to `<h1>`.

---

## 2. Quick Wins (High Impact, Low Effort — Fix Within 1 Week)

1. **Add Default Open Graph & Twitter Tags + Longer Description to `index.html`**
   - Expand `meta[name="description"]` (`index.html:8`) from 77 chars to ~145–155 chars.
   - Add default `og:type`, `og:site_name`, `og:title`, `og:description`, `og:image`, `og:url`, and `twitter:card` tags in `index.html`.
   - Call `updatePageSEO()` on every route switch in `src/App.jsx:409-460` (and delete unused `src/utils/seoHelper.js`).
2. **Fix `Organization` Logo Dimensions & `SearchAction` Target (`index.html` & `manifest.json`)**
   - Generate proper `192×192` and `512×512` PNG/WebP variants of `walubi-icon.png` (currently `250×250`) so `index.html:34-35` and `public/manifest.json:14,20` match actual image dimensions.
   - Update `WebSite.potentialAction.target` (`index.html:59`) from `https://walubi.or.id/#/search?q={search_term_string}` to `https://walubi.or.id/cari?q={search_term_string}` (paired with clean routing).
3. **Clean Up `robots.txt` (`public/robots.txt` & `server/index.js:4923`)**
   - Remove ineffective `Disallow: /#/admin` (keep `Disallow: /admin` and `Disallow: /api/`).
   - Remove `Allow: /majalah` until `/majalah` serves real indexable content, or ensure `/majalah` is a clean route.
   - Add explicit AI search crawler directives (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`).
4. **Add Explicit `width` and `height` on Splash Logo (`index.html:76`)**
   - Add `width="76" height="76"` (or `96`) to `<img src="/logos/walubi-icon.png" alt="WALUBI" ...>` to eliminate pre-mount layout shift.
5. **Publish `/llms.txt`**
   - Add `public/llms.txt` summarizing DPP WALUBI's authoritative sections (Warta Resmi, Direktori 20 DPD, 14 Majelis Anggota, Direktori Vihara, Tipiṭaka Pāḷi–Indonesia, Waisak Nasional Borobudur).

---

## 3. Strategic Improvements (1 Month+)

1. **Add `NewsArticle` & `BreadcrumbList` JSON-LD Schema**
   - Inject `NewsArticle` (`headline`, `image`, `datePublished`, `author`/`publisher` referencing `#organization`, `mainEntityOfPage`) and `BreadcrumbList` in `server/index.js` `/berita/:id` and client `ArticlePage.jsx`.
2. **Compress Static Media & Eliminate Duplicate Heavy Assets**
   - Convert `public/images/dharma-wheel-gold.png` (1.1 MB), `tabloid-cover.png` (748 KB), `warta-xxv.png` (620 KB), and `sidebar-banner-pahlawan-2026.jpg` (547 KB) to WebP/AVIF (<150 KB each) and remove `public/rusidi.png` duplicate (`rusidi.webp` already exists).
3. **Slim Initial JS/CSS Bundles**
   - Stop bundling `src/data/articlesContentData.js` (`data-articles-content-BBM-iXgL.js`, 983 KB) into client static chunks; fetch full article content on demand from `/api/articles/:id`.
   - Audit `dist/assets/index-D9lLWKdD.js` (512 KB) and `index-BE0AGW-t.css` (332 KB) to defer non-critical homepage sections.
4. **Harden Express CSP (`server/index.js:134-143`)**
   - Replace `'unsafe-inline'` and `'unsafe-eval'` in `script-src` with strict CSP nonces/hashes where feasible.

---

## 4. Verification Follow-Ups (Post-Deploy to `https://walubi.or.id`)

1. Run Google PageSpeed Insights (`python3 ~/.gemini/config/skills/seo/scripts/pagespeed.py https://walubi.or.id --strategy mobile`) to obtain real **LCP, INP, and CLS** scores.
2. Run full live crawl and indexability matrix on production (`crawl_audit.py`, `indexability_matrix.py`, `broken_links.py`, `sitemap_checker.py`, `security_headers.py`).
3. Validate `https://walubi.or.id` and `https://walubi.or.id/berita/<id>` in **Google Rich Results Test** and **Google Search Console** URL Inspection after switching from `#/` routing to clean paths.
