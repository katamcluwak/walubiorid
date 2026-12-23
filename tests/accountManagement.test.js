import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../server/index.js';
import { solvePowForTest } from '../server/securityChallenge.js';
import { hashPassword } from '../server/passwordHelper.js';
import { signToken } from '../server/jwtHelper.js';
import { readCollection, writeCollection, flushCollectionWrites } from '../server/fileDb.js';

async function postLogin(baseUrl, username, password) {
  const chRes = await fetch(`${baseUrl}/api/security/challenge?purpose=login`);
  const { data: challenge } = await chRes.json();
  const nonce = solvePowForTest(challenge.salt, challenge.difficultyBits);
  return fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username,
      password,
      challengePayload: {
        challengeId: challenge.challengeId,
        nonce,
        signature: challenge.signature
      }
    })
  });
}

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

test('Unified account management, strict Super Admin RBAC, tokenVersion revocation, impersonation & mass reset', async (t) => {
  const snapshots = [
    backupCollection('admin_credentials'),
    backupCollection('staff_accounts'),
    backupCollection('dpd_accounts'),
    backupCollection('majelis_accounts'),
    backupCollection('turnstile_config'),
    backupCollection('activity_logs'),
    backupCollection('role_permissions')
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

  const superAdminPass = 'SuperAdminTest!2026';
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
        passwordHash: hashPassword(superAdminPass),
        tokenVersion: 1
      }
    },
    { skipHooks: true }
  );

  const app = await createApp({ enableSchedulers: false });
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const superToken = signToken({ username: 'admin', role: 'Super Administrator', name: 'Super Admin', coreKey: 'admin', tokenVersion: 1 });
  const opsAdminToken = signToken({ username: 'sekretariat', role: 'Administrator', name: 'Ops Admin' });
  const dpdToken = signToken({ username: 'dpd_sumut', role: 'Pengurus DPD', name: 'DPD Sumut', dpdId: 'sumut' });

  await t.test('Non-SuperAdmin roles receive 403 on strict Super Admin account endpoints', async () => {
    for (const tok of [opsAdminToken, dpdToken]) {
      const staffRes = await fetch(`${baseUrl}/api/admin/staff-accounts`, { headers: { Authorization: `Bearer ${tok}` } });
      assert.equal(staffRes.status, 403);

      const dpdRes = await fetch(`${baseUrl}/api/admin/dpd-accounts`, { headers: { Authorization: `Bearer ${tok}` } });
      assert.equal(dpdRes.status, 403);

      const majRes = await fetch(`${baseUrl}/api/admin/majelis-accounts`, { headers: { Authorization: `Bearer ${tok}` } });
      assert.equal(majRes.status, 403);

      const resetRes = await fetch(`${baseUrl}/api/admin/reset-all-accounts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tok}` },
        body: JSON.stringify({ confirmationText: 'RESET AKUN WALUBI', currentPassword: superAdminPass })
      });
      assert.equal(resetRes.status, 403);
    }
  });

  await t.test('Staff account creation, login, self-password change & tokenVersion revocation work end-to-end', async () => {
    const createRes = await fetch(`${baseUrl}/api/admin/staff-accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
      body: JSON.stringify({
        name: 'Editor Uji Coba',
        username: 'editor_test',
        email: 'editor@walubi.or.id',
        role: 'Tim Media WALUBI',
        scope: 'Redaksi Pusat'
      })
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.success, true);
    assert.ok(created.temporaryPassword);
    assert.equal(created.data.passwordHash, undefined);
    assert.equal(created.data.password, undefined);

    // Login with generated temporary password
    const loginRes = await postLogin(baseUrl, 'editor_test', created.temporaryPassword);
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.equal(loginBody.user.role, 'Tim Media WALUBI');
    const oldToken = loginBody.token;

    // Self-service password change bumps tokenVersion and invalidates oldToken
    const badChangeRes = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${oldToken}` },
      body: JSON.stringify({ currentPassword: 'WrongPassword!', newPassword: 'NewStaffPass!2026' })
    });
    assert.equal(badChangeRes.status, 400);

    const changeRes = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${oldToken}` },
      body: JSON.stringify({ currentPassword: created.temporaryPassword, newPassword: 'NewStaffPass!2026' })
    });
    assert.equal(changeRes.status, 200);

    // Old JWT must now be rejected (401) because tokenVersion increased
    const staleMeRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${oldToken}` }
    });
    assert.equal(staleMeRes.status, 401);

    // Deactivating account blocks login (403)
    const deactivateRes = await fetch(`${baseUrl}/api/admin/staff-accounts/${created.data.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
      body: JSON.stringify({ status: 'inactive' })
    });
    assert.equal(deactivateRes.status, 200);

    const blockedLoginRes = await postLogin(baseUrl, 'editor_test', 'NewStaffPass!2026');
    assert.equal(blockedLoginRes.status, 403);
  });

  await t.test('Super Admin impersonation and mass reset rotate credentials & revoke prior tokens cleanly', async () => {
    const impRes = await fetch(`${baseUrl}/api/admin/impersonate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
      body: JSON.stringify({ targetType: 'dpd', targetId: 'sumut' })
    });
    assert.equal(impRes.status, 200);
    const impBody = await impRes.json();
    assert.equal(impBody.user.role, 'Pengurus DPD');
    assert.equal(impBody.user.impersonatedBy, 'admin');
    const preResetDpdToken = impBody.token;

    // Mass reset DPD scope requires exact confirmation & current super admin password
    const badConfirmRes = await fetch(`${baseUrl}/api/admin/reset-all-accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
      body: JSON.stringify({
        scope: 'dpd',
        passwordMode: 'random',
        currentPassword: superAdminPass,
        confirmationText: 'SALAH'
      })
    });
    assert.equal(badConfirmRes.status, 400);

    const massRes = await fetch(`${baseUrl}/api/admin/reset-all-accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
      body: JSON.stringify({
        scope: 'dpd',
        passwordMode: 'random',
        currentPassword: superAdminPass,
        confirmationText: 'RESET AKUN WALUBI'
      })
    });
    assert.equal(massRes.status, 200);
    const massBody = await massRes.json();
    assert.equal(massBody.success, true);
    assert.ok(massBody.totalReset >= 20);
    const sumutEntry = massBody.accounts.find((a) => a.username === 'dpd_sumut');
    assert.ok(sumutEntry && sumutEntry.newPassword.length >= 10);

    // Pre-reset DPD token must be rejected due to bumped tokenVersion
    const revokedMe = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${preResetDpdToken}` }
    });
    assert.equal(revokedMe.status, 401);

    // New reset password logs in cleanly
    const postResetLogin = await postLogin(baseUrl, 'dpd_sumut', sumutEntry.newPassword);
    assert.equal(postResetLogin.status, 200);
  });
});
