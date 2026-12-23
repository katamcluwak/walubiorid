# Desain Fitur Reset Kata Sandi Super Administrator via Autentikasi Email

**Tanggal:** 2026-12-21  
**Cakupan:** Alur lupa kata sandi & reset kata sandi Super Administrator berbasis kode OTP email 6-digit dengan dukungan dual transport (**SMTP Resmi / Gmail App Password** dan **Webhook Google Apps Script**), panel konfigurasi & uji kirim email di CMS Admin, serta pengujian otomatis end-to-end.

---

## 1. Tujuan & Batasan
- Memungkinkan **Super Administrator** mereset kata sandi secara mandiri saat terkunci dari `/admin` menggunakan autentikasi email ke alamat email Super Admin terdaftar (`admin_credentials.admin.email`, default `dppwalubi@gmail.com`).
- Mendukung **kedua jalur pengiriman email**:
  1. **SMTP Resmi / Gmail App Password** (`nodemailer`), dikonfigurasi lewat env (`SMTP_*`) atau panel Pengaturan Email Admin.
  2. **Webhook Google Apps Script** (`MailApp.sendEmail`), mengikuti pola yang sudah ada pada fitur backup `dppwalubi@gmail.com`.
- **Non-Goals:**
  - Tidak membuka reset email publik untuk role non-Super-Admin (`Administrator` staf, `DPD`, `Majelis`, `Kontributor` tetap dikelola lewat panel Super Admin / self-change password saat login).
  - Tidak mengizinkan bypass OTP di produksi (`NODE_ENV === 'production'`): jika belum ada transport email aktif, permintaan gagal aman tanpa membocorkan OTP ke respons HTTP.

---

## 2. Pendekatan yang Dipilih (Approaches)
- **Alternatif 1 — Magic Link Token URL:** Mengirim link reset panjang ke email. *Kurang cocok* karena rentan masalah base URL antara localhost, staging, dan domain produksi di balik reverse proxy.
- **Alternatif 2 — Hanya SMTP atau Hanya Apps Script:** *Ditolak* karena pengguna memilih dukungan **keduanya** agar tetap fleksibel jika port SMTP diblokir hosting atau sebaliknya.
- **Pendekatan Terpilih — OTP 6-Digit + Dual Transport (`auto` / `smtp` / `webhook`):**
  - Pengguna tetap berada di [AdminLoginModal.jsx](file:///Users/dppwalubi/Documents/WEB-WLB/src/components/admin/AdminLoginModal.jsx) (masukkan email → terima OTP 6-digit → masukkan OTP + sandi baru → langsung login).
  - Di backend (`server/emailService.js`), mode `auto` mencoba **SMTP (`nodemailer`)** terlebih dahulu dan otomatis fallback ke **Webhook Google Apps Script** bila diaktifkan (atau sebaliknya memilih salah satu secara eksplisit: `smtp` / `webhook`).

---

## 3. Arsitektur & Komponen

### A. Backend Email Service (`server/emailService.js`)
- **Konfigurasi Tersimpan (`email_config`):**
  - Disimpan di `fileDb` (`email_config`) dan masuk daftar `SYNCED_COLLECTIONS` di [dbRepository.js](file:///Users/dppwalubi/Documents/WEB-WLB/server/dbRepository.js).
  - Field konfigurasi: `mode` (`'auto' | 'smtp' | 'webhook'`), `smtpHost`, `smtpPort`, `smtpSecure`, `smtpUser`, `smtpPassEncrypted` (dienkripsi AES-256-GCM memakai kunci turunan `getJwtSecret()`, tidak pernah dikirim balik dalam bentuk plaintext ke klien), `smtpFrom`, `webhookEnabled`, `webhookUrl`, `webhookSecretEncrypted`, `updatedAt`.
  - Mendukung fallback otomatis ke variabel environment (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `EMAIL_WEBHOOK_URL`, `EMAIL_WEBHOOK_SECRET`).
  - API hanya memaparkan field aman: `hasSmtpPass`, `smtpPassMasked`, `hasWebhookSecret`, `webhookSecretMasked`, serta sumber aktif (`config` / `env` / `unconfigured`).
- **Pengiriman Dual Transport (`sendEmail({ to, subject, text, html, meta })`):**
  - **Jalur SMTP (`nodemailer`):** Mendukung port `465` (SSL/TLS) dan `587` (STARTTLS) serta Gmail App Password.
  - **Jalur Apps Script Webhook:** `POST` JSON `{ action, secret, to, subject, text, html, meta }` dengan validasi HTTP 2xx dan JSON `{ success: true }` jika dikembalikan oleh Web App. Menyediakan template siap-salin `Code.gs` (`MailApp.sendEmail`) untuk akun `dppwalubi@gmail.com`.
  - Pada mode `auto`, jika jalur utama gagal dan jalur kedua terkonfigurasi, sistem otomatis mencoba jalur kedua dan mencatat hasilnya (`providerUsed`).

### B. Alur OTP & Endpoint Reset Super Admin (`server/routes/authRoutes.js`)
1. **`POST /api/auth/superadmin/request-reset`** *(publik, dilindungi `resetRequestLimiter`: maks 5 req/15 menit per IP + cooldown 60 detik per permintaan)*:
   - Menerima `{ email }` (validasi format email).
   - Memverifikasi apakah minimal satu transport pengiriman email (`SMTP` atau `Webhook`) telah terkonfigurasi. Jika belum dikonfigurasi sama sekali, kembalikan `503` dengan panduan menyetel SMTP/Apps Script Webhook di panel atau `.env`.
   - Mencocokkan `email` (case-insensitive) dengan `adminCreds.admin?.email || 'dppwalubi@gmail.com'`.
   - **Anti-Enumerasi:** Jika email tidak cocok, kembalikan respons generik `200 OK` (`"Jika email cocok dengan akun Super Administrator terdaftar, kode OTP verifikasi telah dikirim."`) tanpa mengirim email.
   - Jika email cocok: generate OTP 6-digit kriptografis (`crypto.randomInt(0, 1_000_000)`), simpan **hash OTP** (`hashPassword(otp)`) di koleksi `superadmin_password_resets` (`expiresAt = +10 menit`, `attempts = 0`, `maxAttempts = 5`, `usedAt = null`), batalkan OTP lama yang masih aktif, lalu kirim email OTP lewat `sendEmail()`.
   - Catat ke `activity_logs` (`REQUEST_SUPERADMIN_PASSWORD_RESET`).
2. **`POST /api/auth/superadmin/confirm-reset`** *(publik, dilindungi `loginLimiter`)*:
   - Menerima `{ email, otp, newPassword }`.
   - Validasi OTP 6-digit & kekuatan sandi baru (minimal 8 karakter).
   - Verifikasi email cocok dengan `adminCreds.admin?.email`, OTP aktif belum kedaluwarsa (`<= 10 menit`), belum terpakai, dan `attempts < 5`. Jika OTP salah, increment `attempts` (pada percobaan ke-5 OTP hangus).
   - Jika valid: tandai `usedAt`, perbarui `adminCreds.admin.passwordHash = hashPassword(newPassword)`, naikkan `tokenVersion` (`+1`) untuk mencabut semua sesi lama, catat `passwordUpdatedAt` + `activity_logs` (`RESET_SUPERADMIN_PASSWORD_BY_EMAIL`), dan kembalikan `200 OK`.
3. **Endpoint Pengaturan Email Admin (`requireStrictSuperAdmin`):**
   - `GET /api/admin/email-settings`: membaca config ter-masking, status kesiapan SMTP/Webhook, email Super Admin aktif, serta template Google Apps Script.
   - `PUT /api/admin/email-settings`: memperbarui pengaturan SMTP, Webhook, mode pengiriman, dan/atau email pemulihan Super Admin (`adminCreds.admin.email`).
   - `POST /api/admin/email-settings/test`: mengirim email uji coba ke email tujuan dan melaporkan provider yang berhasil digunakan.

### C. Antarmuka Pengguna (Frontend)
1. **Modal Login (`src/components/admin/AdminLoginModal.jsx` + `src/services/api.js`):**
   - Di tab `Admin`, tambahkan tautan **"Lupa Kata Sandi Super Admin? Reset via Email"**.
   - Membuka form inline 2 tahap:
     - **Tahap 1:** Input Email Super Admin + tombol **Kirim Kode OTP**.
     - **Tahap 2:** Input Kode OTP 6-digit, Kata Sandi Baru, Konfirmasi Kata Sandi Baru, tombol **Kirim Ulang OTP** (timer 60 detik), dan tombol **Verifikasi & Reset Kata Sandi**.
     - Setelah sukses, kembali otomatis ke layar login dengan pesan konfirmasi agar user langsung login dengan sandi baru.
2. **Panel Pengaturan Email & Pemulihan (`src/components/admin/EmailRecoverySettingsPanel.jsx` di `RoleManagerTab.jsx` & pintasan di `SettingsTab.jsx`):**
   - Khusus **Super Administrator**: konfigurasi SMTP (`Host`, `Port`, `SSL/TLS`, `User`, `App Password`, `Sender`), konfigurasi Webhook Google Apps Script (`URL`, `Secret`, status aktif, modal/panel salin script `Code.gs`), pemilih mode pengiriman (`Otomatis: SMTP + Fallback Webhook`, `SMTP Saja`, `Webhook Apps Script Saja`), editor Email Pemulihan Super Admin, dan tombol **Kirim Email Uji Coba**.

---

## 4. Verifikasi & Pengujian
- Unit & integrasi tes baru di `tests/` (menguji alur lengkap dengan mock/stub transport SMTP & HTTP Webhook tanpa jaringan eksternal):
  - Generate OTP, hashing, expiry 10 menit, lockout setelah 5 percobaan salah, reuse prevention, anti-enumerasi email asing, reset sandi + bump `tokenVersion` yang mencabut JWT lama.
  - Fallback mode `auto` dari SMTP gagal ke Apps Script Webhook, serta strict RBAC `403` untuk role non-Super-Admin pada `/api/admin/email-settings*`.
- Verifikasi build (`npm run build`), full test suite (`npm test`), dan inspeksi UI `/admin` di browser.
