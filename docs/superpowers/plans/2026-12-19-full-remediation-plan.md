# Portal WALUBI (`WEB-WLB`) Full Remediation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Resolve all 6 audit areas across security, active bugs, persistence/performance, backend & frontend modularization, bundle/repository hygiene, and automated testing without disrupting existing local workflows.

**Architecture:** The backend monolith (`server/index.js`) is refactored into an explicit `createApp()`/`startServer()` factory mounting 7 domain Express routers (`server/routes/*`), backed by a write-serialized `fileDb.js` with live async MySQL `site_settings` sync and a local HMAC + SHA-256 Proof-of-Work challenge guard (`server/securityChallenge.js`). On the frontend, `articlesContentData.js` switches to dynamic import loading, `AdminContext.jsx` and giant pages delegate helpers/subcomponents to focused modules, `CloudflareTurnstile.jsx` executes real PoW challenges against the backend, and root clutter is archived cleanly under `archive/`.

**Architecture Diagram:**

```mermaid
graph TD
    subgraph "Frontend (React + Vite)"
        UI[Pages & AdminDashboard] --> Turnstile[CloudflareTurnstile PoW]
        UI --> Loader[articleContentLoader dynamic import]
        UI --> Ctx[AdminContext + adminDefaults + articleHelpers]
    end

    subgraph "Backend (Express Routers)"
        App[server/index.js createApp] --> MW[httpMiddleware async gzip + strict CSP]
        App --> R1[authRoutes + securityChallenge]
        App --> R2[articlesRoutes]
        App --> R3[organizationRoutes]
        App --> R4[wartaDuniaRoutes]
        App --> R5[tipitakaRoutes]
        App --> R6[mediaBackupRoutes]
        App --> R7[systemRoutes]
    end

    subgraph "Persistence & Tests"
        R1 & R2 & R3 & R4 & R5 & R6 & R7 --> FileDB[fileDb.js serialized write queue]
        FileDB --> MySQL[dbRepository.js site_settings live sync]
        Tests[node --test tests/*.test.js] --> App
    end
```

**Tech Stack:** Node.js (ESM, `node:test`, `node:crypto`, `zlib`), Express 4/5, MySQL2, React 18, Vite 6, Tailwind CSS v4.

**Spec:** [2026-12-18-full-remediation-design.md](file:///Users/dppwalubi/Documents/WEB-WLB/docs/superpowers/specs/2026-12-18-full-remediation-design.md)

## Global Constraints

- Preserve backward compatibility with existing JSON collections in `server/data/*.json` and existing public/admin API contracts.
- Never require a live MySQL instance or external `challenges.cloudflare.com` network access for local dev or `npm test`.
- Keep all external AI/LLM integrations disabled (offline lexicon + NMT + manual curation only).
- Never commit secrets (`server/.env`, `secure_config.json`, `admin_credentials.json`, `dpd_accounts.json`, `majelis_accounts.json`); preserve local files on disk when archiving root assets.
- Run `npm test`, `npm run build`, `npm run db:dump`, and `graphify update .` after code changes.

## Review Focus

1. **Stale `walubi_admin_active_tab` in `localStorage` (e.g., `'api-settings'`):** `AdminDashboard` must validate against allowed tabs for the current role and fall back to a valid default tab (`'overview'` or `'articles'`) so `<main>` never renders blank. (Tested in Task 1)
2. **Challenge replay, tampering, or expiration on `/api/auth/login` and `/api/aspirasi`:** Reusing a consumed `challengeId`, mutating `signature`, submitting an invalid `nonce`, or exceeding TTL must fail with HTTP `400`/`403`. (Tested in Task 3 & Task 4)
3. **Concurrent `writeCollection()` race conditions:** Parallel writes to the same collection must serialize cleanly in order without truncated/corrupted JSON. (Tested in Task 2)
4. **Non-numeric or duplicate article IDs during `migrateJsonToMysql()`:** Non-numeric IDs (like `wbn-*`) must not throw SQL type errors or abort the migration transaction. (Tested in Task 2)
5. **PoW computation when `window.crypto.subtle` is absent (plain HTTP LAN preview):** `CloudflareTurnstile.jsx` must provide a pure-JS SHA-256 fallback so local verification never deadlocks on non-HTTPS origins. (Tested in Task 5)

---

### Task 1: Test Harness Setup & Active Bug Fixes

**Files:**
- Modify: [package.json](file:///Users/dppwalubi/Documents/WEB-WLB/package.json)
- Modify: [walubiData.js](file:///Users/dppwalubi/Documents/WEB-WLB/src/data/walubiData.js#L1-L5)
- Modify: [LatestNewsSlider.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/LatestNewsSlider.jsx#L55-L85)
- Create: [adminTabGuard.js](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/admin/adminTabGuard.js)
- Modify: [AdminDashboard.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/admin/AdminDashboard.jsx#L155-L210)
- Test: [bugfixes.test.js](file:///Users/dppwalubi/Documents/WEB-WLB/tests/bugfixes.test.js)

**Interfaces:**
- Consumes: `src/data/dpdLeaderPhotos.js` (`OFFICIAL_DPD_DATA`)
- Produces: `resolveValidAdminTab(savedTab, currentUser) -> string` in `src/components/admin/adminTabGuard.js`; `npm test` and `npm run check` scripts in `package.json`.

- [ ] **Step 1: Write the failing test**

Create `tests/bugfixes.test.js` covering:
- `test('resolveValidAdminTab falls back when savedTab is stale like api-settings')` asserting `resolveValidAdminTab('api-settings', { role: 'Super Administrator' }) === 'articles'` and `resolveValidAdminTab('roles', { role: 'Pengurus DPD' }) === 'overview'`.
- `test('walubiData imports cleanly in Node ESM without ERR_MODULE_NOT_FOUND')` importing `WALUBI_INFO` from `../src/data/walubiData.js`.
- `test('LatestNewsSlider does not pass fetchPriority JSX prop')` reading `src/components/LatestNewsSlider.jsx` and asserting `!/fetchPriority=/.test(src)`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/bugfixes.test.js`
Expected: FAIL (`adminTabGuard.js` missing, `walubiData.js` `ERR_MODULE_NOT_FOUND` on `./dpdLeaderPhotos`, and `LatestNewsSlider.jsx` matches `fetchPriority=`).

- [ ] **Step 3: Implement fixes and package scripts**

1. In `package.json`, add `"test": "node --test tests"` and `"check": "node --check server/index.js && npm test"`.
2. In `src/data/walubiData.js:3`, update `import { OFFICIAL_DPD_DATA } from './dpdLeaderPhotos';` to `'./dpdLeaderPhotos.js'`.
3. Create `src/components/admin/adminTabGuard.js` exporting `resolveValidAdminTab(savedTab, currentUser)` that validates against allowed tab IDs (`['overview','articles','agendas','magazines','waisak-books','organization','majelis','dpd','viharas','liturgy','warta-dunia','tipitaka','videos','waisak','baksos','aspirations','social-share','stats','modules','roles','cloudflare','reports','backup','settings']` filtered by role).
4. In `src/components/admin/AdminDashboard.jsx`, use `resolveValidAdminTab` for initial `activeTab` state and in `useEffect` when `activeTab` becomes invalid, plus render `<OverviewTab>` / `<ArticlesTab>` fallback inside `<main>` if no tab branch matches.
5. In `src/components/LatestNewsSlider.jsx`, remove the non-standard JSX prop `fetchPriority={...}` and instead set `img.setAttribute('fetchpriority', idx === 0 ? 'high' : 'low')` via callback `ref` on the `<img>` element.

- [ ] **Step 4: Run tests and `db:dump` to verify they pass**

Run: `npm test && npm run db:dump`
Expected: PASS on all tests in `tests/bugfixes.test.js` and `npm run db:dump` exits with code `0`.

- [ ] **Step 5: Commit**

```bash
git add package.json src/data/walubiData.js src/components/LatestNewsSlider.jsx src/components/admin/adminTabGuard.js src/components/admin/AdminDashboard.jsx tests/bugfixes.test.js
git commit -m "fix: resolve db:dump ESM import, stale admin tab blank view, and fetchPriority warning"
```

---

### Task 2: Serialized FileDB Write-Lock & Live MySQL `site_settings` Sync

**Files:**
- Modify: [fileDb.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/fileDb.js)
- Modify: [dbRepository.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/dbRepository.js)
- Modify: [db.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/db.js)
- Test: [persistence.test.js](file:///Users/dppwalubi/Documents/WEB-WLB/tests/persistence.test.js)

**Interfaces:**
- Consumes: `server/db.js` (`pool`, `testConnection()`)
- Produces:
  - `server/fileDb.js`: `readCollection(collection, defaultValue, forceFresh)`, `writeCollection(collection, data)` (sync-compatible atomic write + serialized pending-write queue + `flushCollectionWrites(collection)`), `registerWriteHook(hookFn)`
  - `server/dbRepository.js`: `verifyDatabaseConnection()`, `initMysqlSchema()`, `migrateJsonToMysql()`, `syncCollectionToMysql(collection, data)`, `hydrateCollectionsFromMysql()`, `getDatabaseStatus()`, `normalizeArticleIdForMysql(rawId)`
  - `server/db.js`: cached `testConnection({ maxAgeMs = 15000 })` so `/api/health` and `logActivity` do not block on repeated failing TCP dials.

- [ ] **Step 1: Write the failing test**

Create `tests/persistence.test.js` covering:
- `test('writeCollection serializes rapid concurrent writes and leaves valid JSON without orphan tmp files')` writing 20 rapid updates to a temp test collection and awaiting `flushCollectionWrites()`, asserting valid JSON matching the final payload and zero `.tmp` files remaining.
- `test('registerWriteHook receives every written collection and payload in order')`.
- `test('normalizeArticleIdForMysql converts non-numeric IDs like wbn-abc cleanly to deterministic positive 31-bit integers')`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/persistence.test.js`
Expected: FAIL (`flushCollectionWrites`, `registerWriteHook`, and `normalizeArticleIdForMysql` not exported).

- [ ] **Step 3: Implement serialized `fileDb.js` and `dbRepository.js` live sync + cached `testConnection`**

1. In `server/fileDb.js`: keep `writeCollection(collection, data)` synchronous for existing callers (writing atomically via `.tmp` + `renameSync`), track a per-collection promise chain (`writeQueues`) + `flushCollectionWrites(collection?)`, and invoke registered hooks (`registerWriteHook(fn)`) sequentially through that queue.
2. In `server/dbRepository.js`:
   - Export `normalizeArticleIdForMysql(rawId)` returning positive numeric ID if numeric, or deterministic 31-bit positive integer hash for string IDs like `wbn-*`.
   - Expand `SYNCED_COLLECTIONS` (`turnstile_config`, `warta_dunia_settings`, `frontpage_settings`, `dpd_accounts`, `majelis_accounts`, `dpd`, `majelis`, `dpc`, `agendas`, `magazines`, `waisak_books`, `videos`, `aspirations`, `liturgy`, `viharas`, `site_modules`, `menu_titles`, `site_maintenance`, `secure_config`).
   - Add `syncCollectionToMysql(collection, data)` and `hydrateCollectionsFromMysql()`; register `syncCollectionToMysql` with `registerWriteHook` inside `verifyDatabaseConnection()` when MySQL connects.
3. In `server/db.js`, cache the last `testConnection()` result for 15 seconds (`force = false` param) so unreachable MySQL does not stall every `logActivity` or `/api/health` call.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS on `tests/bugfixes.test.js` and `tests/persistence.test.js`.

- [ ] **Step 5: Commit**

```bash
git add server/fileDb.js server/dbRepository.js server/db.js tests/persistence.test.js
git commit -m "feat(db): add serialized fileDb write hooks, safe MySQL ID normalization, and cached connection check"
```

---

### Task 3: Security Challenge (HMAC + PoW), Strict CSP & Async Gzip Middleware

**Files:**
- Create: [securityChallenge.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/securityChallenge.js)
- Create: [httpMiddleware.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/httpMiddleware.js)
- Modify: [jwtHelper.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/jwtHelper.js#L40-L45)
- Test: [securityChallenge.test.js](file:///Users/dppwalubi/Documents/WEB-WLB/tests/securityChallenge.test.js)

**Interfaces:**
- Consumes: `server/jwtHelper.js` (`getJwtSecret()`), `server/fileDb.js` (`readCollection`)
- Produces:
  - `server/securityChallenge.js`: `createChallenge({ purpose = 'login', difficulty = 'normal', ip = '127.0.0.1' })`, `verifyChallenge({ challengeId, nonce, signature, purpose = 'login', ip = '127.0.0.1' }) -> { valid: boolean, error?: string }`, `solvePowForTest(salt, difficultyBits)`
  - `server/httpMiddleware.js`: `buildCspHeader(isProduction: boolean) -> string`, `securityHeadersMiddleware(isProduction)`, `asyncGzipMiddleware()`

- [ ] **Step 1: Write the failing test**

Create `tests/securityChallenge.test.js` covering:
- `test('createChallenge and verifyChallenge succeed once for valid PoW and reject replay')`
- `test('verifyChallenge rejects wrong nonce, tampered signature, and purpose mismatch')`
- `test('verifyChallenge rejects expired challenge')`
- `test('buildCspHeader omits unsafe-eval always and omits unsafe-inline in script-src when production=true')`
- `test('asyncGzipMiddleware compresses payloads > 1024 bytes asynchronously when Accept-Encoding includes gzip')`

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/securityChallenge.test.js`
Expected: FAIL (`Cannot find module '../server/securityChallenge.js'`).

- [ ] **Step 3: Implement `securityChallenge.js` and `httpMiddleware.js`**

1. Export `getJwtSecret()` from `server/jwtHelper.js`.
2. In `server/securityChallenge.js`:
   - `difficulty === 'strict'` sets `difficultyBits = 15`, `'normal'` sets `difficultyBits = 11` (fast in browser & tests, blocks naive replay).
   - Sign `${challengeId}.${salt}.${difficultyBits}.${purpose}.${expiresAt}` with HMAC-SHA256 using `getJwtSecret()`, track pending `challengeId` in an expiring `Map` (TTL 5 minutes, max 5000 entries), verify leading zero bits on `SHA-256("${salt}:${nonce}")`, and delete `challengeId` upon check (single-use).
3. In `server/httpMiddleware.js`:
   - `buildCspHeader(isProduction)` excludes `'unsafe-eval'` always; in production (`isProduction === true`), `script-src 'self'`; in dev, allows `'unsafe-inline'` for Vite HMR.
   - `asyncGzipMiddleware()` uses `zlib.gzip` (async callback/promisified) when `Accept-Encoding` includes `gzip` and payload > 1024 bytes, falling back to uncompressed if already sent or errored.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS on all tests including `tests/securityChallenge.test.js`.

- [ ] **Step 5: Commit**

```bash
git add server/jwtHelper.js server/securityChallenge.js server/httpMiddleware.js tests/securityChallenge.test.js
git commit -m "feat(security): add HMAC+PoW challenge verifier, strict CSP builder, and async gzip middleware"
```

---

### Task 4: Modularize `server/index.js` into Express Routers (`server/routes/*`)

**Files:**
- Create: [authRoutes.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/routes/authRoutes.js)
- Create: [articlesRoutes.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/routes/articlesRoutes.js)
- Create: [organizationRoutes.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/routes/organizationRoutes.js)
- Create: [wartaDuniaRoutes.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/routes/wartaDuniaRoutes.js)
- Create: [tipitakaRoutes.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/routes/tipitakaRoutes.js)
- Create: [mediaBackupRoutes.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/routes/mediaBackupRoutes.js)
- Create: [systemRoutes.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/routes/systemRoutes.js)
- Modify: [index.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/index.js)
- Test: [api.integration.test.js](file:///Users/dppwalubi/Documents/WEB-WLB/tests/api.integration.test.js)

**Interfaces:**
- Consumes: `server/securityChallenge.js`, `server/httpMiddleware.js`, `server/dbRepository.js`, `server/fileDb.js`, `server/securityMiddleware.js`
- Produces:
  - `server/index.js`: `createApp(options?) -> Promise<Express.Application>`, `startServer(port?) -> Promise<http.Server>` (only auto-executes `startServer()` when run directly as main script).
  - Endpoints added in `authRoutes.js`: `GET /api/security/challenge`, `GET /api/turnstile-config`, `GET /api/admin/turnstile-config`, `PUT /api/admin/turnstile-config`; server-side challenge verification in `POST /api/auth/login` (when `turnstile_config.enabled && protectLogin`) and `POST /api/aspirasi` (in `organizationRoutes.js` when `turnstile_config.enabled && protectAspirasi`).

- [ ] **Step 1: Write the failing integration test**

Create `tests/api.integration.test.js` that imports `createApp` from `../server/index.js`, starts an ephemeral HTTP server on port `0`, and verifies:
- `GET /api/health` returns `200` with `status: 'ok'`.
- `GET /api/sitemap.xml` returns `200` XML without `/#/` hash URLs.
- `GET /api/admin/backups` without auth returns `401`.
- `GET /api/security/challenge?purpose=login` returns `{ success: true, data: { challengeId, salt, difficultyBits, signature } }`.
- `POST /api/auth/login` without `challengePayload` returns `400` when `turnstile_config.enabled` & `protectLogin` are true (using an isolated/restored `turnstile_config` or `verifyChallenge`), and succeeds with solved PoW + valid credentials.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/api.integration.test.js`
Expected: FAIL (`createApp` is not exported from `server/index.js`).

- [ ] **Step 3: Extract routers into `server/routes/*` and refactor `server/index.js`**

Move routes cleanly by domain into the 7 router files (`createAuthRoutes(ctx)`, `createArticlesRoutes(ctx)`, `createOrganizationRoutes(ctx)`, `createWartaDuniaRoutes(ctx)`, `createTipitakaRoutes(ctx)`, `createMediaBackupRoutes(ctx)`, `createSystemRoutes(ctx)`), passing shared helpers (`logActivity`, `uploadsDir`, `runNewsSync`, `startScheduler`, `schedulerState`, etc.).
In `server/index.js`, assemble `createApp({ enableSchedulers = false } = {})` and guard `startServer()` behind `if (process.argv[1] && path.resolve(process.argv[1]) === __filename)` so test imports never bind port 5000 or start background intervals.

- [ ] **Step 4: Run tests and syntax check to verify they pass**

Run: `npm run check`
Expected: PASS on `node --check server/index.js` and all tests in `tests/*.test.js`.

- [ ] **Step 5: Commit**

```bash
git add server/index.js server/routes/ tests/api.integration.test.js
git commit -m "refactor(server): split monolithic index.js into domain routers with local challenge enforcement"
```

---

### Task 5: Frontend Local Challenge & Turnstile Config Sync

**Files:**
- Modify: [api.js](file:///Users/dppwalubi/Documents/WEB-WLB/src/services/api.js)
- Modify: [CloudflareTurnstile.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/common/CloudflareTurnstile.jsx)
- Modify: [CloudflareSettingsTab.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/admin/tabs/CloudflareSettingsTab.jsx)
- Modify: [AdminContext.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/context/AdminContext.jsx)
- Modify: [AdminLoginModal.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/admin/AdminLoginModal.jsx)
- Modify: [AspirationModal.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/AspirationModal.jsx)
- Modify: [AspirationPage.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/pages/AspirationPage.jsx)
- Create: [powSolver.js](file:///Users/dppwalubi/Documents/WEB-WLB/src/utils/powSolver.js)
- Test: [powSolver.test.js](file:///Users/dppwalubi/Documents/WEB-WLB/tests/powSolver.test.js)

**Interfaces:**
- Consumes: `GET /api/security/challenge`, `GET /api/turnstile-config`, `GET/PUT /api/admin/turnstile-config`
- Produces:
  - `src/utils/powSolver.js`: `sha256Bytes(text) -> Promise<Uint8Array>` (uses `crypto.subtle` with pure-JS SHA-256 fallback), `solveChallengePow(salt, difficultyBits) -> Promise<number>`
  - `CloudflareTurnstile.jsx`: `onVerify(verified: boolean, challengePayload?: { challengeId, nonce, signature })`, `purpose = 'login' | 'aspirasi'`
  - `api.js`: `fetchSecurityChallengeApi(purpose)`, `fetchPublicTurnstileConfigApi()`, `fetchAdminTurnstileConfigApi()`, `saveAdminTurnstileConfigApi(config)`

- [ ] **Step 1: Write the failing test**

Create `tests/powSolver.test.js` testing:
- `test('solveChallengePow produces a valid nonce accepted by server verifyChallenge')`
- `test('pure-JS SHA-256 fallback produces identical digest to node crypto when crypto.subtle is unavailable')`

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/powSolver.test.js`
Expected: FAIL (`Cannot find module '../src/utils/powSolver.js'`).

- [ ] **Step 3: Implement `powSolver.js`, update `CloudflareTurnstile.jsx`, `CloudflareSettingsTab.jsx`, `api.js`, `AdminContext.jsx`, `AdminLoginModal.jsx`, `AspirationModal.jsx`, and `AspirationPage.jsx`**

1. Build `src/utils/powSolver.js` with Web Crypto + pure-JS SHA-256 fallback.
2. Update `CloudflareTurnstile.jsx` to fetch `/api/security/challenge?purpose=${purpose}` and solve PoW via `solveChallengePow` on user click (or auto-run in `invisible` mode), passing `challengePayload` to `onVerify(true, payload)`.
3. Update `AdminContext.jsx`, `api.js`, `AdminLoginModal.jsx`, `AspirationModal.jsx`, and `AspirationPage.jsx` to pass `challengePayload` on login (`POST /api/auth/login`) and aspiration submission (`POST /api/aspirasi`), and load/save `turnstile_config` from/to backend.
4. Update `CloudflareSettingsTab.jsx` to remove external Cloudflare API `siteKey`/`secretKey` inputs and clearly present local server-verified PoW bot protection synced with `/api/admin/turnstile-config`.

- [ ] **Step 4: Run tests and production build to verify**

Run: `npm test && npm run build`
Expected: PASS on all tests and Vite build succeeds with 0 errors.

- [ ] **Step 5: Commit**

```bash
git add src/utils/powSolver.js src/services/api.js src/components/common/CloudflareTurnstile.jsx src/components/admin/tabs/CloudflareSettingsTab.jsx src/context/AdminContext.jsx src/components/admin/AdminLoginModal.jsx src/components/AspirationModal.jsx src/pages/AspirationPage.jsx tests/powSolver.test.js
git commit -m "feat(security): wire server-verified PoW challenge and backend turnstile_config sync across UI"
```

---

### Task 6: Frontend Modularization & Bundle Size Optimization

**Files:**
- Create: [articleContentLoader.js](file:///Users/dppwalubi/Documents/WEB-WLB/src/utils/articleContentLoader.js)
- Create: [articleHelpers.js](file:///Users/dppwalubi/Documents/WEB-WLB/src/utils/articleHelpers.js)
- Create: [adminDefaults.js](file:///Users/dppwalubi/Documents/WEB-WLB/src/context/adminDefaults.js)
- Create: [TipitakaModals.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/tipitaka/TipitakaModals.jsx)
- Create: [OrganizationSubSections.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/organization/OrganizationSubSections.jsx)
- Modify: [ArticlePage.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/pages/ArticlePage.jsx)
- Modify: [ArticlePreviewModal.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/admin/ArticlePreviewModal.jsx)
- Modify: [AdminDashboard.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/admin/AdminDashboard.jsx)
- Modify: [AdminContext.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/context/AdminContext.jsx)
- Modify: [OrganizationPage.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/pages/OrganizationPage.jsx)
- Modify: [TipitakaPage.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/pages/TipitakaPage.jsx)
- Test: [frontendHelpers.test.js](file:///Users/dppwalubi/Documents/WEB-WLB/tests/frontendHelpers.test.js)

**Interfaces:**
- Consumes: `src/data/articlesContentData.js` (via dynamic `import()`)
- Produces:
  - `src/utils/articleContentLoader.js`: `loadArticleFullContent(id) -> Promise<string>`
  - `src/utils/articleHelpers.js`: `calculateReadTime`, `extractSmartQuote`, `generateSmartExcerpt`, `generate5SmartHashtags`, `parseHashtags`, `isBoilerplateText` (re-exported by `AdminContext.jsx` for compatibility)
  - `src/context/adminDefaults.js`: `DEFAULT_SITE_MODULES`, `DEFAULT_MENU_TITLES`, `DEFAULT_CLOUDFLARE_SETTINGS`, `DEFAULT_ROLE_DEFINITIONS`, `DEFAULT_ASPIRATIONS`, `DEFAULT_DPD_BROADCASTS`, `normalizeSiteModules`

- [ ] **Step 1: Write the failing test**

Create `tests/frontendHelpers.test.js` testing:
- `test('articleHelpers functions calculate read time, excerpt, and 5 hashtags cleanly')`
- `test('loadArticleFullContent resolves article content asynchronously without static import in ArticlePage/AdminDashboard/ArticlePreviewModal')`
- `test('AdminContext.jsx imports extracted adminDefaults and articleHelpers and drops below 3700 lines')`

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/frontendHelpers.test.js`
Expected: FAIL (`articleContentLoader.js` and `articleHelpers.js` do not exist yet).

- [ ] **Step 3: Extract helpers/defaults, switch to dynamic `loadArticleFullContent`, and split page subcomponents**

1. Extract pure article helpers to `src/utils/articleHelpers.js` and default configs to `src/context/adminDefaults.js`; re-export from `src/context/AdminContext.jsx`.
2. Create `src/utils/articleContentLoader.js` with cached dynamic `import('../data/articlesContentData')` and update `ArticlePage.jsx`, `ArticlePreviewModal.jsx`, and `AdminDashboard.jsx` to remove static imports of `articlesContentData`.
3. Extract `OrganizationSubSections.jsx` (e.g., AD/ART, Himne, Sekretariat/Dewan views) from `OrganizationPage.jsx` and `TipitakaModals.jsx` (Search/Dictionary/Bookmark/Glossary modals) from `TipitakaPage.jsx`.

- [ ] **Step 4: Run tests and production build to verify**

Run: `npm test && npm run build`
Expected: PASS on all tests, `npm run build` succeeds, and `data-articles-content` is only loaded dynamically.

- [ ] **Step 5: Commit**

```bash
git add src/ tests/frontendHelpers.test.js
git commit -m "refactor(frontend): modularize AdminContext/pages and lazy-load articlesContentData"
```

---

### Task 7: Root Repository Cleanup (`archive/`), Knowledge Graph Update & End-to-End Browser Verification

**Files:**
- Modify: [.gitignore](file:///Users/dppwalubi/Documents/WEB-WLB/.gitignore)
- Move (untracked): root `*.png`, `*.webp` -> `archive/assets/`, root `*.zip` -> `archive/bundles/`
- Move (`git mv`): `append_remaining_pages.py`, `fetch_all_data.py`, `generate_frontend_data.py` -> `archive/scripts/`

**Interfaces:**
- Produces: Clean workspace root, updated `.gitignore` ignoring `archive/assets/` and `archive/bundles/` while tracking `archive/scripts/`, and updated `graphify-out/`.

- [ ] **Step 1: Update `.gitignore` and archive root files**

1. Add `archive/assets/` and `archive/bundles/` to `.gitignore` (keeping `archive/scripts/` tracked).
2. Create `archive/assets/`, `archive/bundles/`, `archive/scripts/`.
3. Move untracked root `*.png`, `*.webp` to `archive/assets/`, root `*.zip` to `archive/bundles/`, and `git mv` the 3 `.py` scripts to `archive/scripts/`.

- [ ] **Step 2: Run full verification suite**

Run:
- `npm run db:dump`
- `npm run check` (`node --check server/index.js && npm test`)
- `npm run build`
- `graphify update .`
Expected: All commands exit `0` with all tests passing.

- [ ] **Step 3: Restart background servers and verify in live browser preview**

1. Restart `npm run server` and confirm startup logs show zero `ERR_MODULE_NOT_FOUND` on SQL dump backup.
2. Open `http://localhost:3000/` and `http://localhost:3000/admin` in the `browser` subagent:
   - Verify homepage renders with zero `fetchPriority` console warning.
   - Verify local `localStorage` with stale `'api-settings'` tab falls back cleanly instead of showing a blank `<main>`.
   - Verify local PoW verification works on login / aspiration modal.

- [ ] **Step 4: Commit cleanup & graph update**

```bash
git add .gitignore archive/scripts graphify-out
git commit -m "chore: archive root raw assets/scripts and update knowledge graph"
```
