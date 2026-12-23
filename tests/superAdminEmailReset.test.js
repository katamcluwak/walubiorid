import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCollection, writeCollection, flushCollectionWrites } from '../server/fileDb.js';
import { createApp } from '../server/index.js';
import { hashPassword } from '../server/passwordHelper.js';
import { signToken } from '../server/jwtHelper.js';
import {
  getSafeEmailConfig,
  saveEmailConfig,
  hasConfiguredEmailTransport,
  sendEmail,
  getAppsScriptEmailTemplate,
  buildSuperAdminOtpEmail
} from '../server/emailService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'server', 'data');

function backupCollection(name) {
  const filePath = path.join(DATA_DIR, `${name}.json`);
  if (fs.existsSync(filePath)) {
    return { name, existed: true, raw: fs.readFileSync(filePath, 'utf8') };
  }
  return { name, existed: false, raw: null };
}

function restoreCollection(snap) {
  const filePath = path.join(DATA_DIR, `${snap.name}.json`);
  if (snap.existed && snap.raw !== null) {
    fs.writeFileSync(filePath, snap.raw, 'utf8');
    readCollection(snap.name, null, true);
  } else if (!snap.existed && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // ignore cleanup error
    }
  }
}

test('Dual-transport emailService: encryption, secret preservation, and SMTP -> Webhook fallback', async (t) => {
  const snapshots = [backupCollection('email_config')];
  t.after(async () => {
    await flushCollectionWrites();
    for (const snap of snapshots) {
      restoreCollection(snap);
    }
  });

  saveEmailConfig({
    mode: 'auto',
    smtpHost: 'smtp.gmail.com',
    smtpPort: 465,
    smtpSecure: true,
    smtpUser: 'dppwalubi@gmail.com',
    smtpPass: 'app-pass-secret-1234',
    smtpFrom: 'Portal WALUBI <dppwalubi@gmail.com>',
    webhookEnabled: true,
    webhookUrl: 'https://script.google.com/macros/s/demo-script-id/exec',
    webhookSecret: 'wh-secret-xyz'
  });

  const safeCfg = getSafeEmailConfig();
  assert.equal(safeCfg.mode, 'auto');
  assert.equal(safeCfg.smtpHost, 'smtp.gmail.com');
  assert.equal(safeCfg.smtpPort, 465);
  assert.equal(safeCfg.smtpSecure, true);
  assert.equal(safeCfg.smtpUser, 'dppwalubi@gmail.com');
  assert.equal(safeCfg.hasSmtpPass, true);
  assert.equal(safeCfg.hasWebhookSecret, true);
  assert.equal(safeCfg.smtpPass, undefined);
  assert.equal(safeCfg.webhookSecret, undefined);
  assert.equal(hasConfiguredEmailTransport(), true);

  // Raw file on disk must not store plaintext secret
  const rawStored = readCollection('email_config', {}, true);
  assert.ok(rawStored.smtpPassEncrypted && !String(rawStored.smtpPassEncrypted).includes('app-pass-secret-1234'));
  assert.ok(rawStored.webhookSecretEncrypted && !String(rawStored.webhookSecretEncrypted).includes('wh-secret-xyz'));

  // Saving host/from without re-entering secrets must preserve existing encrypted secrets
  saveEmailConfig({ smtpHost: 'smtp.walubi.or.id' });
  const afterPartialUpdate = getSafeEmailConfig();
  assert.equal(afterPartialUpdate.smtpHost, 'smtp.walubi.or.id');
  assert.equal(afterPartialUpdate.hasSmtpPass, true);
  assert.equal(afterPartialUpdate.hasWebhookSecret, true);

  // Auto mode falls back to Google Apps Script Webhook when SMTP fails
  let smtpCalled = false;
  let webhookPayload = null;
  const fallbackResult = await sendEmail(
    {
      to: 'dppwalubi@gmail.com',
      ...buildSuperAdminOtpEmail({ otp: '482910', recipientEmail: 'dppwalubi@gmail.com', expiresMinutes: 10 })
    },
    {
      smtpTransportFactory: () => ({
        sendMail: async () => {
          smtpCalled = true;
          throw new Error('SMTP connection refused');
        }
      }),
      fetchImpl: async (_url, opts) => {
        webhookPayload = JSON.parse(opts.body);
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ success: true, id: 'gas-msg-1' })
        };
      }
    }
  );

  assert.equal(smtpCalled, true);
  assert.equal(fallbackResult.success, true);
  assert.equal(fallbackResult.providerUsed, 'webhook');
  assert.equal(webhookPayload.secret, 'wh-secret-xyz');
  assert.equal(webhookPayload.to, 'dppwalubi@gmail.com');
  assert.ok(webhookPayload.text.includes('482910'));
  assert.ok(getAppsScriptEmailTemplate().includes('MailApp.sendEmail'));
});

test('Super Admin email OTP reset API: 503 unconfigured, anti-enumeration, cooldown, lockout, RBAC & tokenVersion revocation', async (t) => {
  const snapshots = [
    backupCollection('email_config'),
    backupCollection('admin_credentials'),
    backupCollection('superadmin_password_resets'),
    backupCollection('activity_logs'),
    backupCollection('turnstile_config')
  ];

  let server;
  t.after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await flushCollectionWrites();
    for (const snap of snapshots) {
      restoreCollection(snap);
    }
  });

  writeCollection('turnstile_config', { enabled: false, protectLogin: false, protectAspirasi: false }, { skipHooks: true });
  writeCollection('email_config', {}, { skipHooks: true });
  writeCollection('superadmin_password_resets', [], { skipHooks: true });

  const initialPass = 'InitialSuper!2026';
  const adminCreds = readCollection('admin_credentials', {}, true);
  writeCollection(
    'admin_credentials',
    {
      ...adminCreds,
      admin: {
        ...(adminCreds.admin || {}),
        username: 'admin',
        role: 'Super Administrator',
        name: 'Administrator DPP WALUBI',
        email: 'dppwalubi@gmail.com',
        status: 'active',
        passwordHash: hashPassword(initialPass),
        tokenVersion: 1
      }
    },
    { skipHooks: true }
  );

  const sentEmails = [];
  const app = await createApp({
    enableSchedulers: false,
    emailSender: async (payload) => {
      sentEmails.push(payload);
      return { success: true, providerUsed: 'smtp', messageId: `mock-${sentEmails.length}` };
    }
  });

  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const superToken = signToken({ username: 'admin', role: 'Super Administrator', name: 'Super Admin', coreKey: 'admin', tokenVersion: 1 });
  const opsToken = signToken({ username: 'sekretariat', role: 'Administrator', name: 'Ops Admin' });

  // 1. Unconfigured transport returns 503 safely
  const unconfRes = await fetch(`${baseUrl}/api/auth/superadmin/request-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dppwalubi@gmail.com' })
  });
  assert.equal(unconfRes.status, 503);

  // 2. Non-SuperAdmin receives 403 on email settings endpoints
  for (const [method, url] of [
    ['GET', `${baseUrl}/api/admin/email-settings`],
    ['PUT', `${baseUrl}/api/admin/email-settings`],
    ['POST', `${baseUrl}/api/admin/email-settings/test`]
  ]) {
    const rbacRes = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${opsToken}` },
      body: method === 'GET' ? undefined : JSON.stringify({})
    });
    assert.equal(rbacRes.status, 403);
  }

  // 3. Strict Super Admin configures email settings & tests sending
  const putRes = await fetch(`${baseUrl}/api/admin/email-settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
    body: JSON.stringify({
      mode: 'auto',
      smtpHost: 'smtp.gmail.com',
      smtpPort: 465,
      smtpSecure: true,
      smtpUser: 'dppwalubi@gmail.com',
      smtpPass: 'my-gmail-app-pass',
      smtpFrom: 'Portal WALUBI <dppwalubi@gmail.com>',
      webhookEnabled: true,
      webhookUrl: 'https://script.google.com/macros/s/test-deploy/exec',
      webhookSecret: 'sec-123',
      superAdminEmail: 'dppwalubi@gmail.com'
    })
  });
  assert.equal(putRes.status, 200);
  const putBody = await putRes.json();
  assert.equal(putBody.data.isConfigured, true);
  assert.equal(putBody.data.hasSmtpPass, true);

  const testMailRes = await fetch(`${baseUrl}/api/admin/email-settings/test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
    body: JSON.stringify({ testEmail: 'dppwalubi@gmail.com' })
  });
  assert.equal(testMailRes.status, 200);
  assert.equal(sentEmails.length, 1);

  // 4. Anti-enumeration: unknown email returns 200 without sending mail
  const enumRes = await fetch(`${baseUrl}/api/auth/superadmin/request-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'unknown@example.com' })
  });
  assert.equal(enumRes.status, 200);
  assert.equal(sentEmails.length, 1);

  // 5. Real Super Admin email receives 6-digit OTP; immediate resend hits 60s cooldown (429)
  const reqOtpRes = await fetch(`${baseUrl}/api/auth/superadmin/request-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dppwalubi@gmail.com' })
  });
  assert.equal(reqOtpRes.status, 200);
  assert.equal(sentEmails.length, 2);
  const otpMatch = sentEmails[1].text.match(/\b(\d{6})\b/);
  assert.ok(otpMatch, 'OTP 6-digit must appear in sent email body');
  const firstOtp = otpMatch[1];

  const cooldownRes = await fetch(`${baseUrl}/api/auth/superadmin/request-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dppwalubi@gmail.com' })
  });
  assert.equal(cooldownRes.status, 429);

  // 6. 5 failed OTP attempts lock out the active OTP even if 6th attempt uses the real OTP
  for (let i = 0; i < 5; i++) {
    const wrongOtp = firstOtp === '000000' ? '111111' : '000000';
    const failRes = await fetch(`${baseUrl}/api/auth/superadmin/confirm-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'dppwalubi@gmail.com', otp: wrongOtp, newPassword: 'NewSuperPass!2026' })
    });
    assert.equal(failRes.status, 400);
  }
  const lockedRes = await fetch(`${baseUrl}/api/auth/superadmin/confirm-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dppwalubi@gmail.com', otp: firstOtp, newPassword: 'NewSuperPass!2026' })
  });
  assert.equal(lockedRes.status, 400);

  // 7. Reset cooldown on record, request a fresh OTP, confirm reset, verify old JWT revoked & new password logs in
  const resets = readCollection('superadmin_password_resets', [], true);
  writeCollection(
    'superadmin_password_resets',
    resets.map((r) => ({ ...r, createdAt: new Date(Date.now() - 120 * 1000).toISOString() })),
    { skipHooks: true }
  );

  const reqOtp2Res = await fetch(`${baseUrl}/api/auth/superadmin/request-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dppwalubi@gmail.com' })
  });
  assert.equal(reqOtp2Res.status, 200);
  assert.equal(sentEmails.length, 3);
  const secondOtp = sentEmails[2].text.match(/\b(\d{6})\b/)[1];

  const confirmRes = await fetch(`${baseUrl}/api/auth/superadmin/confirm-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dppwalubi@gmail.com', otp: secondOtp, newPassword: 'NewSuperPass!2026' })
  });
  assert.equal(confirmRes.status, 200);

  // Reuse of same OTP must fail
  const reuseRes = await fetch(`${baseUrl}/api/auth/superadmin/confirm-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dppwalubi@gmail.com', otp: secondOtp, newPassword: 'AnotherPass!2026' })
  });
  assert.equal(reuseRes.status, 400);

  // Expired OTP must fail
  const afterReuseResets = readCollection('superadmin_password_resets', [], true);
  writeCollection(
    'superadmin_password_resets',
    afterReuseResets.map((r) => ({ ...r, createdAt: new Date(Date.now() - 120 * 1000).toISOString() })),
    { skipHooks: true }
  );
  const reqExpRes = await fetch(`${baseUrl}/api/auth/superadmin/request-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dppwalubi@gmail.com' })
  });
  assert.equal(reqExpRes.status, 200);
  const expOtp = sentEmails[3].text.match(/\b(\d{6})\b/)[1];
  const expList = readCollection('superadmin_password_resets', [], true);
  writeCollection(
    'superadmin_password_resets',
    expList.map((r, i) => (i === 0 ? { ...r, expiresAt: new Date(Date.now() - 1000).toISOString() } : r)),
    { skipHooks: true }
  );
  const expConfirmRes = await fetch(`${baseUrl}/api/auth/superadmin/confirm-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dppwalubi@gmail.com', otp: expOtp, newPassword: 'ExpiredPass!2026' })
  });
  assert.equal(expConfirmRes.status, 400);

  // Old JWT must now be rejected (tokenVersion bumped)
  const oldMeRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${superToken}` }
  });
  assert.equal(oldMeRes.status, 401);

  // Login with new password succeeds
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'NewSuperPass!2026' })
  });
  assert.equal(loginRes.status, 200);
  const loginJson = await loginRes.json();
  assert.equal(loginJson.success, true);
  assert.equal(loginJson.user.role, 'Super Administrator');
});
