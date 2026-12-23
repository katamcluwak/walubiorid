import crypto from 'crypto';
import { readCollection, writeCollection } from './fileDb.js';
import { getJwtSecret } from './jwtHelper.js';

const ENC_PREFIX = 'enc:v1:';
const ALLOWED_MODES = new Set(['auto', 'smtp', 'webhook']);

function deriveAesKey() {
  return crypto
    .createHash('sha256')
    .update(`${getJwtSecret()}:walubi-email-config-aes-key`)
    .digest();
}

function encryptSecret(plainText) {
  const val = typeof plainText === 'string' ? plainText.trim() : '';
  if (!val) return '';
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', deriveAesKey(), iv);
  const encrypted = Buffer.concat([cipher.update(val, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${ENC_PREFIX}${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

function decryptSecret(storedVal) {
  if (!storedVal || typeof storedVal !== 'string' || !storedVal.startsWith(ENC_PREFIX)) {
    return '';
  }
  const rest = storedVal.slice(ENC_PREFIX.length);
  const parts = rest.split(':');
  if (parts.length !== 3) return '';
  try {
    const [ivHex, tagHex, dataHex] = parts;
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      deriveAesKey(),
      Buffer.from(ivHex, 'hex')
    );
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final()
    ]);
    return decrypted.toString('utf8');
  } catch {
    return '';
  }
}

function maskSecret(val) {
  return val ? '••••••••••••' : '';
}

function isMaskedPlaceholder(val) {
  return typeof val === 'string' && /^[•*]+$/.test(val.trim());
}

function normalizeHttpUrl(rawUrl) {
  const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!trimmed) return '';
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Format URL Webhook Apps Script tidak valid.');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('URL Webhook wajib menggunakan protokol https:// atau http://.');
  }
  return trimmed;
}

function resolveEffectiveEmailConfig() {
  const raw = readCollection('email_config', {}, true);
  const stored = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};

  const mode = ALLOWED_MODES.has(stored.mode) ? stored.mode : 'auto';
  const envPort = Number(process.env.SMTP_PORT || 0);
  const rawPort = stored.smtpPort !== undefined ? Number(stored.smtpPort) : (envPort || 465);
  const smtpPort = Number.isInteger(rawPort) && rawPort >= 1 && rawPort <= 65535 ? rawPort : 465;

  const envSecure = process.env.SMTP_SECURE !== undefined
    ? String(process.env.SMTP_SECURE).trim().toLowerCase() === 'true'
    : undefined;
  const smtpSecure = stored.smtpSecure !== undefined
    ? Boolean(stored.smtpSecure)
    : (envSecure !== undefined ? envSecure : smtpPort === 465);

  const smtpHost = (stored.smtpHost !== undefined ? String(stored.smtpHost) : (process.env.SMTP_HOST || '')).trim();
  const smtpUser = (stored.smtpUser !== undefined ? String(stored.smtpUser) : (process.env.SMTP_USER || '')).trim();
  const smtpPass = decryptSecret(stored.smtpPassEncrypted) || (process.env.SMTP_PASS || '').trim();
  const smtpFrom = (
    stored.smtpFrom !== undefined
      ? String(stored.smtpFrom)
      : (process.env.SMTP_FROM || (smtpUser ? `Portal Resmi DPP WALUBI <${smtpUser}>` : 'Portal Resmi DPP WALUBI <dppwalubi@gmail.com>'))
  ).trim();

  const webhookUrl = (stored.webhookUrl !== undefined ? String(stored.webhookUrl) : (process.env.EMAIL_WEBHOOK_URL || '')).trim();
  const webhookSecret = decryptSecret(stored.webhookSecretEncrypted) || (process.env.EMAIL_WEBHOOK_SECRET || '').trim();
  const webhookEnabled = stored.webhookEnabled !== undefined
    ? Boolean(stored.webhookEnabled)
    : Boolean(webhookUrl);

  const smtpConfigured = Boolean(smtpHost && smtpUser && smtpPass);
  const webhookConfigured = Boolean(webhookEnabled && webhookUrl);

  return {
    mode,
    smtpHost,
    smtpPort,
    smtpSecure,
    smtpUser,
    smtpPass,
    smtpFrom,
    webhookEnabled,
    webhookUrl,
    webhookSecret,
    smtpConfigured,
    webhookConfigured,
    updatedAt: stored.updatedAt || null
  };
}

/**
 * Memeriksa apakah minimal satu jalur transport email sesuai mode telah terkonfigurasi siap kirim.
 */
export function hasConfiguredEmailTransport(cfg = null) {
  const effective = cfg || resolveEffectiveEmailConfig();
  if (effective.mode === 'smtp') return effective.smtpConfigured;
  if (effective.mode === 'webhook') return effective.webhookConfigured;
  return effective.smtpConfigured || effective.webhookConfigured;
}

/**
 * Mengembalikan konfigurasi pengirim email yang aman untuk panel Admin (tanpa plaintext secret).
 */
export function getSafeEmailConfig() {
  const cfg = resolveEffectiveEmailConfig();
  return {
    mode: cfg.mode,
    smtpHost: cfg.smtpHost,
    smtpPort: cfg.smtpPort,
    smtpSecure: cfg.smtpSecure,
    smtpUser: cfg.smtpUser,
    hasSmtpPass: Boolean(cfg.smtpPass),
    smtpPassMasked: maskSecret(cfg.smtpPass),
    smtpFrom: cfg.smtpFrom,
    webhookEnabled: cfg.webhookEnabled,
    webhookUrl: cfg.webhookUrl,
    hasWebhookSecret: Boolean(cfg.webhookSecret),
    webhookSecretMasked: maskSecret(cfg.webhookSecret),
    smtpConfigured: cfg.smtpConfigured,
    webhookConfigured: cfg.webhookConfigured,
    isConfigured: hasConfiguredEmailTransport(cfg),
    updatedAt: cfg.updatedAt
  };
}

/**
 * Menyimpan konfigurasi SMTP & Webhook Google Apps Script dengan enkripsi AES-256-GCM untuk kredensial.
 */
export function saveEmailConfig(input = {}) {
  const raw = readCollection('email_config', {}, true);
  const current = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};

  const nextMode = input.mode !== undefined
    ? (ALLOWED_MODES.has(input.mode) ? input.mode : 'auto')
    : (ALLOWED_MODES.has(current.mode) ? current.mode : 'auto');

  const nextPortRaw = input.smtpPort !== undefined ? Number(input.smtpPort) : (current.smtpPort ?? 465);
  const nextPort = Number.isInteger(nextPortRaw) && nextPortRaw >= 1 && nextPortRaw <= 65535 ? nextPortRaw : 465;

  let nextSmtpPassEncrypted = current.smtpPassEncrypted || '';
  if (input.clearSmtpPass === true) {
    nextSmtpPassEncrypted = '';
  } else if (typeof input.smtpPass === 'string' && input.smtpPass.trim() && !isMaskedPlaceholder(input.smtpPass)) {
    nextSmtpPassEncrypted = encryptSecret(input.smtpPass);
  }

  let nextWebhookSecretEncrypted = current.webhookSecretEncrypted || '';
  if (input.clearWebhookSecret === true) {
    nextWebhookSecretEncrypted = '';
  } else if (typeof input.webhookSecret === 'string' && input.webhookSecret.trim() && !isMaskedPlaceholder(input.webhookSecret)) {
    nextWebhookSecretEncrypted = encryptSecret(input.webhookSecret);
  }

  const nextWebhookUrl = input.webhookUrl !== undefined
    ? normalizeHttpUrl(input.webhookUrl)
    : (current.webhookUrl || '');

  const nextStored = {
    mode: nextMode,
    smtpHost: input.smtpHost !== undefined ? String(input.smtpHost).trim() : (current.smtpHost || ''),
    smtpPort: nextPort,
    smtpSecure: input.smtpSecure !== undefined ? Boolean(input.smtpSecure) : (current.smtpSecure !== undefined ? Boolean(current.smtpSecure) : nextPort === 465),
    smtpUser: input.smtpUser !== undefined ? String(input.smtpUser).trim() : (current.smtpUser || ''),
    smtpPassEncrypted: nextSmtpPassEncrypted,
    smtpFrom: input.smtpFrom !== undefined ? String(input.smtpFrom).trim() : (current.smtpFrom || ''),
    webhookEnabled: input.webhookEnabled !== undefined ? Boolean(input.webhookEnabled) : Boolean(current.webhookEnabled),
    webhookUrl: nextWebhookUrl,
    webhookSecretEncrypted: nextWebhookSecretEncrypted,
    updatedAt: new Date().toISOString()
  };

  writeCollection('email_config', nextStored);
  return getSafeEmailConfig();
}

async function defaultSmtpTransportFactory(cfg) {
  const mod = await import('nodemailer');
  const nodemailer = mod.default || mod;
  return nodemailer.createTransport({
    host: cfg.smtpHost,
    port: cfg.smtpPort,
    secure: cfg.smtpSecure,
    auth: {
      user: cfg.smtpUser,
      pass: cfg.smtpPass
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });
}

async function sendViaSmtp(cfg, payload, smtpTransportFactory) {
  const factory = smtpTransportFactory || defaultSmtpTransportFactory;
  const transporter = await factory(cfg);
  const info = await transporter.sendMail({
    from: cfg.smtpFrom || cfg.smtpUser,
    to: payload.to,
    subject: payload.subject,
    text: payload.text,
    html: payload.html
  });
  return {
    success: true,
    providerUsed: 'smtp',
    messageId: info?.messageId || `smtp-${Date.now()}`
  };
}

async function sendViaWebhook(cfg, payload, fetchImpl = fetch) {
  const response = await fetchImpl(cfg.webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: payload.meta?.action || 'send_email',
      secret: cfg.webhookSecret || '',
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
      meta: payload.meta || {}
    }),
    signal: AbortSignal.timeout(12000)
  });

  const rawText = await response.text();
  let parsed = null;
  try {
    parsed = rawText ? JSON.parse(rawText) : null;
  } catch {
    parsed = null;
  }

  if (!response.ok || (parsed && parsed.success === false)) {
    throw new Error(parsed?.error || `Webhook Apps Script mengembalikan HTTP ${response.status}`);
  }

  return {
    success: true,
    providerUsed: 'webhook',
    messageId: parsed?.id || parsed?.messageId || `webhook-${Date.now()}`
  };
}

/**
 * Mengirim email melalui jalur aktif (SMTP dan/atau Webhook Apps Script).
 */
export async function sendEmail(payload, deps = {}) {
  const cfg = resolveEffectiveEmailConfig();
  const attempts = [];

  if (cfg.mode === 'smtp') {
    if (cfg.smtpConfigured) attempts.push('smtp');
  } else if (cfg.mode === 'webhook') {
    if (cfg.webhookConfigured) attempts.push('webhook');
  } else {
    if (cfg.smtpConfigured) attempts.push('smtp');
    if (cfg.webhookConfigured) attempts.push('webhook');
  }

  if (attempts.length === 0) {
    throw new Error('Konfigurasi pengirim email (SMTP atau Webhook Apps Script) belum aktif.');
  }

  const errors = [];
  for (const provider of attempts) {
    try {
      if (provider === 'smtp') {
        return await sendViaSmtp(cfg, payload, deps.smtpTransportFactory);
      }
      return await sendViaWebhook(cfg, payload, deps.fetchImpl);
    } catch (err) {
      errors.push(`${provider.toUpperCase()}: ${err?.message || 'Gagal mengirim email'}`);
    }
  }

  throw new Error(`Pengiriman email gagal (${errors.join(' | ')}).`);
}

/**
 * Menyusun konten email kode OTP 6-digit untuk reset kata sandi Super Administrator.
 */
export function buildSuperAdminOtpEmail({ otp, recipientEmail, expiresMinutes = 10 }) {
  const subject = `[WALUBI] Kode OTP Reset Kata Sandi Super Administrator (${otp})`;
  const text = [
    'Namo Buddhaya,',
    '',
    'Anda menerima email ini karena ada permintaan reset kata sandi Super Administrator Portal DPP WALUBI.',
    `Email akun: ${recipientEmail}`,
    `Kode OTP Anda: ${otp}`,
    `Masa berlaku: ${expiresMinutes} menit (sekali pakai).`,
    '',
    'Jika Anda tidak pernah meminta reset kata sandi ini, abaikan email ini dan segera periksa keamanan panel admin.',
    '',
    'Sekretariat Digital DPP WALUBI'
  ].join('\n');

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:16px;background:#ffffff;color:#111827;">
      <div style="border-bottom:2px solid #dc2626;padding-bottom:12px;margin-bottom:20px;">
        <h2 style="margin:0;color:#163a83;font-size:18px;">Portal Resmi DPP WALUBI</h2>
        <p style="margin:4px 0 0;color:#6b7280;font-size:12px;">Verifikasi Reset Kata Sandi Super Administrator</p>
      </div>
      <p style="font-size:14px;line-height:1.6;">Namo Buddhaya,</p>
      <p style="font-size:14px;line-height:1.6;">
        Gunakan kode OTP berikut untuk menyelesaikan reset kata sandi akun <strong>Super Administrator</strong> (<code>${recipientEmail}</code>):
      </p>
      <div style="margin:20px 0;padding:16px;border-radius:12px;background:#f8fafc;border:1px dashed #cbd5e1;text-align:center;">
        <span style="font-family:monospace;font-size:32px;font-weight:900;letter-spacing:8px;color:#b91c1c;">${otp}</span>
      </div>
      <p style="font-size:13px;color:#4b5563;line-height:1.6;">
        Kode ini berlaku selama <strong>${expiresMinutes} menit</strong> dan hanya dapat dipakai satu kali. Demi keamanan, seluruh sesi login Super Admin sebelumnya akan otomatis dicabut setelah kata sandi baru disimpan.
      </p>
      <p style="font-size:12px;color:#9ca3af;margin-top:20px;border-top:1px solid #f3f4f6;padding-top:12px;">
        Jika Anda tidak merasa mengajukan permintaan ini, abaikan email ini.
      </p>
    </div>
  `.trim();

  return {
    subject,
    text,
    html,
    meta: { action: 'superadmin_password_reset_otp' }
  };
}

/**
 * Mengembalikan template script Google Apps Script (Code.gs) siap salin untuk akun dppwalubi@gmail.com.
 */
export function getAppsScriptEmailTemplate() {
  return `/**
 * Google Apps Script - Mailer Resmi Reset Super Admin WALUBI
 * Pasang di https://script.google.com menggunakan akun dppwalubi@gmail.com
 * Deploy sebagai Web App -> Execute as: Me -> Who has access: Anyone
 */
const SHARED_SECRET = 'GANTI_DENGAN_SECRET_WEBHOOK_ANDA';

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    if (SHARED_SECRET && payload.secret !== SHARED_SECRET) {
      return ContentService
        .createTextOutput(JSON.stringify({ success: false, error: 'Unauthorized secret' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (!payload.to || !payload.subject) {
      return ContentService
        .createTextOutput(JSON.stringify({ success: false, error: 'Parameter to & subject wajib diisi' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    MailApp.sendEmail({
      to: payload.to,
      subject: payload.subject,
      body: payload.text || '',
      htmlBody: payload.html || undefined,
      name: 'Portal Resmi DPP WALUBI'
    });

    return ContentService
      .createTextOutput(JSON.stringify({ success: true, id: 'gas-' + Date.now() }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;
}
