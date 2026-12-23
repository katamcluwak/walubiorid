# Reset Kata Sandi Super Administrator via Autentikasi Email Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun alur lupa kata sandi & reset kata sandi **Super Administrator** via OTP 6-digit email menggunakan dual transport (**SMTP / Gmail App Password** via `nodemailer` + **Webhook Google Apps Script** `MailApp.sendEmail`), lengkap dengan panel konfigurasi & uji kirim email di CMS Admin serta tes otomatis.

**Architecture:** `server/emailService.js` mengelola penyimpanan konfigurasi terenkripsi (`AES-256-GCM` pada `email_config`) serta pengiriman email dual transport (`auto` / `smtp` / `webhook`) dengan dukungan injeksi transport untuk unit testing. `server/routes/authRoutes.js` menambahkan endpoint publik `POST /api/auth/superadmin/request-reset` & `POST /api/auth/superadmin/confirm-reset` berbasis OTP hash 10 menit + anti-enumerasi + bump `tokenVersion`, serta endpoint admin ketat (`requireStrictSuperAdmin`) `/api/admin/email-settings*`. Di frontend, `AdminLoginModal.jsx` menyediakan alur reset 2 tahap tanpa login, sementara `EmailRecoverySettingsPanel.jsx` (ditampilkan pada `RoleManagerTab.jsx` + pintasan di `SettingsTab.jsx`) mengelola konfigurasi SMTP, Webhook Google Apps Script, email pemulihan, dan tes pengiriman.

**Architecture Diagram:**
```mermaid
graph TD
    subgraph "Frontend UI"
        A["AdminLoginModal.jsx<br/>(Lupa Sandi 2-Tahap)"] -->|"request-reset / confirm-reset"| C["src/services/api.js"]
        B["EmailRecoverySettingsPanel.jsx<br/>(SMTP & Apps Script Config)"] -->|"GET/PUT/test email-settings"| C
    end
    subgraph "Backend Auth & Email"
        C --> D["server/routes/authRoutes.js"]
        D -->|"OTP Hash 10m + tokenVersion"| E["server/fileDb.js<br/>(superadmin_password_resets, admin_credentials)"]
        D --> F["server/emailService.js"]
        F -->|"Mode auto/smtp"| G["SMTP / Gmail App Password<br/>(nodemailer)"]
        F -->|"Mode auto-fallback/webhook"| H["Webhook Google Apps Script<br/>(MailApp.sendEmail)"]
        F <--> I["server/dbRepository.js<br/>(email_config encrypted)"]
    end
```

**Tech Stack:** Node.js ESM, Express, `nodemailer`, Web Crypto / Node `crypto` (`AES-256-GCM`, `scrypt`, `randomInt`, `timingSafeEqual`), React 18, Tailwind CSS v4, `node:test`.

**Spec:** [2026-12-21-superadmin-email-reset-design.md](file:///Users/dppwalubi/Documents/WEB-WLB/docs/superpowers/specs/2026-12-21-superadmin-email-reset-design.md)

## Global Constraints
- Hanya akun inti `admin` (`Super Administrator`, `coreKey: 'admin'`) yang diizinkan memakai alur reset email publik; role lain tetap dikelola via panel Admin.
- Kredensial SMTP (`smtpPass`) dan secret webhook (`webhookSecret`) wajib dienkripsi `AES-256-GCM` sebelum disimpan di `email_config`, dan API tidak boleh mengembalikan plaintext secret/password maupun OTP ke klien.
- OTP wajib 6-digit CSPRNG (`crypto.randomInt`), disimpan ter-hash (`hashPassword`), masa berlaku 10 menit, single-use (`usedAt`), maksimal 5 kali percobaan salah sebelum hangus, cooldown resend 60 detik, dan anti-enumerasi email pada `POST /api/auth/superadmin/request-reset`.
- Reset kata sandi baru minimal 8 karakter, wajib memanggil `tokenVersion + 1` untuk mencabut seluruh sesi lama Super Admin, dan mencatat `activity_logs`.
- Seluruh endpoint `/api/admin/email-settings*` wajib dilindungi `requireStrictSuperAdmin`.

## Review Focus
- Email input bukan milik Super Admin (`unknown@example.com` atau email staf/DPD) harus tetap mengembalikan HTTP `200` generik tanpa mengirim email jika transport sudah siap, sehingga tidak membocorkan validitas email admin.
- Pembaruan pengaturan SMTP atau Webhook tanpa mengisi ulang `smtpPass` / `webhookSecret` wajib mempertahankan secret terenkripsi sebelumnya agar mengedit host/from tidak menghapus password tersimpan.
- Percobaan OTP salah ke-5 kalinya wajib menghanguskan token OTP aktif sehingga percobaan ke-6 dengan OTP yang benar sekalipun tetap ditolak.
- Permintaan ulang OTP dalam < 60 detik harus ditolak cooldown `429`, sedangkan permintaan baru setelah cooldown membatalkan OTP sebelumnya.
- Pengiriman mode `auto` ketika SMTP melempar error dan Webhook Apps Script aktif wajib otomatis fallback ke Webhook dan mengembalikan `providerUsed: 'webhook'`.

---

### Task 1: Backend Dual-Transport Email Service & Dependency (`server/emailService.js`)

**Files:**
- Modify: `server/package.json` (tambahkan `nodemailer`)
- Modify: `server/dbRepository.js:6-29` (tambahkan `'email_config'` ke `SYNCED_COLLECTIONS`)
- Modify: `server/.env.example` (tambahkan contoh variabel `SMTP_*` & `EMAIL_WEBHOOK_*`)
- Create: `server/emailService.js`
- Test: `tests/superAdminEmailReset.test.js`

**Interfaces:**
- Produces in `server/emailService.js`:
  - `getSafeEmailConfig(): object`
  - `saveEmailConfig(input: object): object`
  - `hasConfiguredEmailTransport(config?): boolean`
  - `sendEmail({ to, subject, text, html, meta }, deps?): Promise<{ success: boolean, providerUsed: 'smtp'|'webhook', messageId?: string }>`
  - `getAppsScriptEmailTemplate(): string`
  - `buildSuperAdminOtpEmail({ otp, recipientEmail, expiresMinutes }): { subject: string, text: string, html: string }`

- [ ] **Step 1: Install `nodemailer` in `server/` and add `email_config` to `SYNCED_COLLECTIONS`**
- [ ] **Step 2: Write failing unit tests in `tests/superAdminEmailReset.test.js` for `server/emailService.js`** (encryption round-trip & masking, preserving existing secret when omitted on save, mode `auto` SMTP->Webhook fallback, rejecting when unconfigured)
- [ ] **Step 3: Run `node --test tests/superAdminEmailReset.test.js` to confirm failure**
- [ ] **Step 4: Implement `server/emailService.js` and update `server/.env.example` + `server/dbRepository.js`**
- [ ] **Step 5: Run `node --test tests/superAdminEmailReset.test.js` to verify Task 1 passes**

---

### Task 2: Super Admin Email OTP Reset & Admin Email Settings Endpoints (`server/routes/authRoutes.js`)

**Files:**
- Modify: `server/index.js:89-96,170-177` (tambahkan `resetRequestLimiter` pada `limiters`)
- Modify: `server/routes/authRoutes.js` (import helper `emailService.js` dan tambahkan 5 endpoint: `POST /api/auth/superadmin/request-reset`, `POST /api/auth/superadmin/confirm-reset`, `GET /api/admin/email-settings`, `PUT /api/admin/email-settings`, `POST /api/admin/email-settings/test`)
- Modify: `tests/superAdminEmailReset.test.js` (tambahkan integrasi HTTP test penuh)

**Interfaces:**
- Consumes: `server/emailService.js` (`getSafeEmailConfig`, `saveEmailConfig`, `hasConfiguredEmailTransport`, `sendEmail`, `getAppsScriptEmailTemplate`, `buildSuperAdminOtpEmail`)
- Consumes: `server/securityMiddleware.js` (`requireStrictSuperAdmin`)
- Produces HTTP endpoints:
  - `POST /api/auth/superadmin/request-reset` -> `{ success, message, cooldownSeconds }` (`503` bila transport belum aktif)
  - `POST /api/auth/superadmin/confirm-reset` -> `{ success, message }`
  - `GET /api/admin/email-settings` -> `{ success, data, appsScriptTemplate }`
  - `PUT /api/admin/email-settings` -> `{ success, message, data }`
  - `POST /api/admin/email-settings/test` -> `{ success, message, providerUsed }`

- [ ] **Step 1: Add failing integration tests to `tests/superAdminEmailReset.test.js`** covering:
  - `503` on `/request-reset` when no transport configured
  - Anti-enumeration `200` for non-matching email (without sending email)
  - 60s resend cooldown `429`
  - Lockout after 5 failed OTP attempts + expiry rejection + reuse rejection
  - Full flow: `request-reset` -> `confirm-reset` (min 8 chars) -> old JWT returns `401` on `/api/auth/me` -> login with new password returns `200`
  - Strict `403` RBAC for non-Super-Admin on `/api/admin/email-settings*`, and `PUT` + `POST /test` with injected/stub transport
- [ ] **Step 2: Run `node --test tests/superAdminEmailReset.test.js` to confirm new tests fail**
- [ ] **Step 3: Implement `resetRequestLimiter` in `server/index.js` and the 5 routes in `server/routes/authRoutes.js` (allowing optional `ctx.emailSender` for testability, defaulting to `sendEmail`)**
- [ ] **Step 4: Run `node --test tests/superAdminEmailReset.test.js` and verify all pass**

---

### Task 3: Frontend API Client, Modal Reset di Login, & Panel Konfigurasi Email Admin

**Files:**
- Modify: `src/services/api.js` (tambahkan `requestSuperAdminEmailResetApi`, `confirmSuperAdminEmailResetApi`, `fetchEmailSettingsApi`, `saveEmailSettingsApi`, `testEmailSettingsApi`)
- Modify: `src/components/admin/AdminLoginModal.jsx` (tambahkan tombol `"Lupa Kata Sandi Super Admin? Reset via Email"` & alur reset 2-tahap inline dengan cooldown timer & kontras teks gelap)
- Create: `src/components/admin/EmailRecoverySettingsPanel.jsx` (panel konfigurasi SMTP / Gmail App Password + Webhook Google Apps Script + salin template `Code.gs` + email pemulihan Super Admin + tes kirim email)
- Modify: `src/components/admin/tabs/RoleManagerTab.jsx` (tampilkan `EmailRecoverySettingsPanel` pada tab `reset-all` atau tab khusus pemulihan/reset Super Admin)
- Modify: `src/components/admin/tabs/SettingsTab.jsx` (tambahkan kartu pintas status Pengaturan Email Pemulihan Super Admin menuju panel Pengaturan/Peran)

**Interfaces:**
- `src/services/api.js`:
  - `requestSuperAdminEmailResetApi(email)`
  - `confirmSuperAdminEmailResetApi({ email, otp, newPassword })`
  - `fetchEmailSettingsApi()`
  - `saveEmailSettingsApi(payload)`
  - `testEmailSettingsApi(testEmail)`
- `EmailRecoverySettingsPanel({ showToast })`

- [ ] **Step 1: Add the 5 API helper functions in `src/services/api.js`**
- [ ] **Step 2: Add inline 2-step Super Admin Email OTP Reset UI in `src/components/admin/AdminLoginModal.jsx`**
- [ ] **Step 3: Create `src/components/admin/EmailRecoverySettingsPanel.jsx` and wire it into `RoleManagerTab.jsx` and `SettingsTab.jsx` / `AdminDashboard.jsx`**
- [ ] **Step 4: Verify `node --check`, `npm run build`, `npm test`, `graphify update .`, and inspect the rendered `/admin` UI & reset modal in headless browser**
