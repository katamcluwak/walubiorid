import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../server/index.js';
import pool, { testConnection } from '../server/db.js';
import { solvePowForTest } from '../server/securityChallenge.js';
import { hashPassword } from '../server/passwordHelper.js';
import { signToken } from '../server/jwtHelper.js';
import { readCollection, writeCollection, flushCollectionWrites } from '../server/fileDb.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'server', 'data');

function httpGetWithHost(port, reqPath, hostHeader) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: reqPath,
        method: 'GET',
        headers: { Host: hostHeader }
      },
      (res) => {
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
      }
    );
    req.on('error', reject);
    req.end();
  });
}

function backupCollectionState(name) {
  const filePath = path.join(DATA_DIR, `${name}.json`);
  if (fs.existsSync(filePath)) {
    return {
      name,
      existed: true,
      raw: fs.readFileSync(filePath, 'utf8')
    };
  }
  return { name, existed: false, raw: null };
}

function restoreCollectionState(snapshot) {
  const filePath = path.join(DATA_DIR, `${snapshot.name}.json`);
  if (snapshot.existed && snapshot.raw !== null) {
    fs.writeFileSync(filePath, snapshot.raw, 'utf8');
    readCollection(snapshot.name, null, true);
  } else if (!snapshot.existed && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // ignore cleanup error
    }
  }
}

test('API integration suite: health, sitemap, RBAC, security challenge, and auth login enforcement', async (t) => {
  const snapshots = [
    backupCollectionState('turnstile_config'),
    backupCollectionState('dpd_accounts'),
    backupCollectionState('aspirations'),
    backupCollectionState('activity_logs'),
    backupCollectionState('tipitaka_settings')
  ];

  let server;
  t.after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await flushCollectionWrites();
    for (const snap of snapshots) {
      restoreCollectionState(snap);
    }
  });

  const app = await createApp({ enableSchedulers: false });
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  await t.test('GET /api/health returns 200 with status ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.ok(body.timestamp);
  });

  await t.test('GET /api/sitemap.xml returns 200 XML without /#/ hash URLs', async () => {
    const res = await fetch(`${baseUrl}/api/sitemap.xml`);
    assert.equal(res.status, 200);
    const contentType = res.headers.get('content-type') || '';
    assert.match(contentType, /xml/i);
    const xml = await res.text();
    assert.match(xml, /<urlset[\s\S]*<\/urlset>/);
    assert.equal(xml.includes('/#/'), false);
  });

  await t.test('GET /api/admin/backups without auth returns 401', async () => {
    const res = await fetch(`${baseUrl}/api/admin/backups`);
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  await t.test('GET /api/security/challenge?purpose=login returns signed PoW challenge', async () => {
    const res = await fetch(`${baseUrl}/api/security/challenge?purpose=login`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.ok(body.data.challengeId);
    assert.ok(body.data.salt);
    assert.equal(typeof body.data.difficultyBits, 'number');
    assert.ok(body.data.signature);
  });

  await t.test('GET /api/turnstile-config exposes safe public defaults and admin config requires auth', async () => {
    const pubRes = await fetch(`${baseUrl}/api/turnstile-config`);
    assert.equal(pubRes.status, 200);
    const pubBody = await pubRes.json();
    assert.equal(pubBody.success, true);
    assert.equal(typeof pubBody.data.enabled, 'boolean');
    assert.equal(typeof pubBody.data.protectLogin, 'boolean');
    assert.equal(typeof pubBody.data.protectAspirasi, 'boolean');

    const adminGetRes = await fetch(`${baseUrl}/api/admin/turnstile-config`);
    assert.equal(adminGetRes.status, 401);

    const adminCreds = readCollection('admin_credentials', {}, true);
    const adminToken = signToken({
      username: 'admin',
      role: 'Super Administrator',
      name: 'Test Admin',
      coreKey: 'admin',
      tokenVersion: Number(adminCreds?.admin?.tokenVersion || 1)
    });
    const adminPutRes = await fetch(`${baseUrl}/api/admin/turnstile-config`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        enabled: true,
        mode: 'managed',
        difficulty: 'strict',
        protectLogin: true,
        protectAspirasi: false
      })
    });
    assert.equal(adminPutRes.status, 200);
    const putBody = await adminPutRes.json();
    assert.equal(putBody.success, true);
    assert.equal(putBody.data.difficulty, 'strict');
    assert.equal(putBody.data.protectAspirasi, false);

    const strictChallengeRes = await fetch(`${baseUrl}/api/security/challenge?purpose=login`);
    assert.equal(strictChallengeRes.status, 200);
    const strictChallenge = await strictChallengeRes.json();
    assert.equal(strictChallenge.data.difficultyBits, 15);
  });

  await t.test('POST /api/auth/login enforces challenge when enabled+protectLogin and succeeds with solved PoW + valid credentials', async () => {
    writeCollection(
      'turnstile_config',
      {
        enabled: true,
        mode: 'interactive',
        difficulty: 'normal',
        protectLogin: true,
        protectAspirasi: true
      },
      { skipHooks: true }
    );

    const testUsername = '__test_dpd_login';
    const testPass = 'WalubiTestPass!2026';
    const dpdAccounts = readCollection('dpd_accounts', {}, true);
    writeCollection(
      'dpd_accounts',
      {
        ...dpdAccounts,
        [testUsername]: {
          id: 'test-dpd-999',
          username: testUsername,
          province: 'Testing Province',
          email: 'test-dpd@walubi.or.id',
          status: 'Aktif',
          passwordHash: hashPassword(testPass)
        }
      },
      { skipHooks: true }
    );

    // 1. Missing challengePayload -> 400
    const missingChallengeRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: testUsername, password: testPass })
    });
    assert.equal(missingChallengeRes.status, 400);
    const missingBody = await missingChallengeRes.json();
    assert.equal(missingBody.success, false);

    // 2. Fetch challenge & solve PoW -> 200
    const chRes = await fetch(`${baseUrl}/api/security/challenge?purpose=login`);
    assert.equal(chRes.status, 200);
    const { data: challenge } = await chRes.json();
    const nonce = solvePowForTest(challenge.salt, challenge.difficultyBits);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: testUsername,
        password: testPass,
        challengePayload: {
          challengeId: challenge.challengeId,
          nonce,
          signature: challenge.signature
        }
      })
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.equal(loginBody.success, true);
    assert.ok(loginBody.token);
    assert.equal(loginBody.user.username, testUsername);

    // 3. Replay of same challengePayload -> 400
    const replayRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: testUsername,
        password: testPass,
        challengePayload: {
          challengeId: challenge.challengeId,
          nonce,
          signature: challenge.signature
        }
      })
    });
    assert.equal(replayRes.status, 400);
  });

  await t.test('POST /api/aspirasi enforces challenge when enabled+protectAspirasi and accepts solved PoW', async () => {
    writeCollection(
      'turnstile_config',
      {
        enabled: true,
        mode: 'interactive',
        difficulty: 'normal',
        protectLogin: true,
        protectAspirasi: true
      },
      { skipHooks: true }
    );

    const missingRes = await fetch(`${baseUrl}/api/aspirasi`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Umat Uji',
        message: 'Aspirasi uji coba integrasi.'
      })
    });
    assert.equal(missingRes.status, 400);

    const chRes = await fetch(`${baseUrl}/api/security/challenge?purpose=aspirasi`);
    assert.equal(chRes.status, 200);
    const { data: challenge } = await chRes.json();
    const nonce = solvePowForTest(challenge.salt, challenge.difficultyBits);

    const okRes = await fetch(`${baseUrl}/api/aspirasi`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Umat Uji',
        message: 'Aspirasi uji coba integrasi dengan PoW valid.',
        challengePayload: {
          challengeId: challenge.challengeId,
          nonce,
          signature: challenge.signature
        }
      })
    });
    assert.equal(okRes.status, 200);
    const okBody = await okRes.json();
    assert.equal(okBody.success, true);
    assert.ok(okBody.data?.id);
  });

  await t.test('turnstile_config defaults to enabled=false and allows login without challengePayload when disabled', async () => {
    const turnstileFile = path.join(DATA_DIR, 'turnstile_config.json');
    if (fs.existsSync(turnstileFile)) {
      fs.unlinkSync(turnstileFile);
    }

    const defaultCfgRes = await fetch(`${baseUrl}/api/turnstile-config`);
    assert.equal(defaultCfgRes.status, 200);
    const defaultCfg = await defaultCfgRes.json();
    assert.equal(defaultCfg.data.enabled, false);

    const testUsername = '__test_dpd_bypass';
    const testPass = 'WalubiBypass!2026';
    const dpdAccounts = readCollection('dpd_accounts', {}, true);
    writeCollection(
      'dpd_accounts',
      {
        ...dpdAccounts,
        [testUsername]: {
          id: 'test-dpd-998',
          username: testUsername,
          province: 'Bypass Province',
          email: 'bypass-dpd@walubi.or.id',
          status: 'Aktif',
          passwordHash: hashPassword(testPass)
        }
      },
      { skipHooks: true }
    );

    const bypassLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: testUsername, password: testPass })
    });
    assert.equal(bypassLoginRes.status, 200);
    const bypassBody = await bypassLoginRes.json();
    assert.equal(bypassBody.success, true);
    assert.ok(bypassBody.token);
  });

  await t.test('PUT /api/admin/turnstile-config returns 403 for non-superadmin roles', async () => {
    const dpdToken = signToken({ username: 'dpd_jateng', role: 'Pengurus DPD', name: 'DPD Jateng' });
    const dpdRes = await fetch(`${baseUrl}/api/admin/turnstile-config`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${dpdToken}`
      },
      body: JSON.stringify({ enabled: true })
    });
    assert.equal(dpdRes.status, 403);

    const contributorToken = signToken({ username: 'kontributor', role: 'Kontributor Berita', name: 'Kontributor' });
    const contribRes = await fetch(`${baseUrl}/api/admin/turnstile-config`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${contributorToken}`
      },
      body: JSON.stringify({ enabled: true })
    });
    assert.equal(contribRes.status, 403);
  });

  await t.test('smoke tests across articles, organization, wartaDunia, and tipitaka routers', async () => {
    const [articlesRes, wbnRes, dpdRes, majelisRes, tipSettingsRes] = await Promise.all([
      fetch(`${baseUrl}/api/articles`),
      fetch(`${baseUrl}/api/world-buddhist-news`),
      fetch(`${baseUrl}/api/dpd`),
      fetch(`${baseUrl}/api/majelis`),
      fetch(`${baseUrl}/api/tipitaka/settings`)
    ]);

    assert.equal(articlesRes.status, 200);
    const articlesBody = await articlesRes.json();
    assert.equal(articlesBody.success, true);
    assert.equal(Array.isArray(articlesBody.data), true);

    assert.equal(wbnRes.status, 200);
    const wbnBody = await wbnRes.json();
    assert.equal(wbnBody.success, true);
    assert.equal(Array.isArray(wbnBody.data), true);

    assert.equal(dpdRes.status, 200);
    const dpdBody = await dpdRes.json();
    assert.equal(dpdBody.success, true);
    assert.equal(Array.isArray(dpdBody.data), true);

    assert.equal(majelisRes.status, 200);
    const majelisBody = await majelisRes.json();
    assert.equal(majelisBody.success, true);
    assert.equal(Array.isArray(majelisBody.data), true);

    assert.equal(tipSettingsRes.status, 200);
    const tipSettingsBody = await tipSettingsRes.json();
    assert.equal(typeof tipSettingsBody.defaultTheme, 'string');

    const translateRes = await fetch(`${baseUrl}/api/tipitaka/translate-segment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pali: 'dhamma' })
    });
    assert.equal(translateRes.status, 200);
    const translateBody = await translateRes.json();
    assert.equal(translateBody.success, true);
    assert.ok(typeof translateBody.translation === 'string' && translateBody.translation.length > 0);
  });

  await t.test('GET /sitemap.xml caches per Host origin without cross-origin poisoning', async () => {
    const resAlpha = await httpGetWithHost(address.port, '/sitemap.xml', 'alpha.example.test');
    assert.equal(resAlpha.status, 200);
    assert.equal(resAlpha.body.includes('http://alpha.example.test/'), true);
    assert.equal(resAlpha.body.includes('http://beta.example.test/'), false);

    const resBeta = await httpGetWithHost(address.port, '/sitemap.xml', 'beta.example.test');
    assert.equal(resBeta.status, 200);
    assert.equal(resBeta.body.includes('http://beta.example.test/'), true);
    assert.equal(resBeta.body.includes('http://alpha.example.test/'), false);
  });

  await t.test('POST /api/upload accepts JSON bodies > 2MB (bypasses global 2MB limit)', async () => {
    const adminCreds = readCollection('admin_credentials', {}, true);
    const adminToken = signToken({
      username: 'admin',
      role: 'Super Administrator',
      name: 'Upload Admin',
      coreKey: 'admin',
      tokenVersion: Number(adminCreds?.admin?.tokenVersion || 1)
    });
    const largePayload = JSON.stringify({
      fileName: 'oversize-check.txt',
      fileData: 'A'.repeat(2_350_000)
    });
    assert.ok(Buffer.byteLength(largePayload) > 2 * 1024 * 1024);

    const res = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: largePayload
    });
    // Should reach route-level upload validation (400), NOT global express.json 2mb rejection (413)
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  await t.test('PUT /api/admin/tipitaka/settings logs authenticated req.user identity', async () => {
    const curatorToken = signToken({
      id: 77,
      username: 'tipitaka_curator',
      role: 'Super Administrator',
      name: 'Kurator Tipitaka'
    });
    const res = await fetch(`${baseUrl}/api/admin/tipitaka/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${curatorToken}`
      },
      body: JSON.stringify({ defaultTheme: 'sepia' })
    });
    assert.equal(res.status, 200);
    const logs = readCollection('activity_logs', [], true);
    assert.equal(logs[0]?.username, 'Kurator Tipitaka');
  });

  await t.test('GET /api/articles does not double-slice results returned from MySQL LIMIT/OFFSET', async (tSub) => {
    const connMock = tSub.mock.method(pool, 'getConnection', async () => ({ release() {} }));
    const queryMock = tSub.mock.method(pool, 'query', async () => [[
      {
        id: 9001,
        title: 'MySQL Page 2 Item A',
        category_name: 'Warta Walubi',
        author_name: 'Redaksi',
        read_time: '3 min read',
        published_date: '19 Desember 2026',
        images: '["/img/a.jpg"]',
        hashtags: '["#Walubi"]',
        status: 'published'
      },
      {
        id: 9002,
        title: 'MySQL Page 2 Item B',
        category_name: 'Warta Walubi',
        author_name: 'Redaksi',
        read_time: '3 min read',
        published_date: '19 Desember 2026',
        images: '["/img/b.jpg"]',
        hashtags: '["#Walubi"]',
        status: 'published'
      }
    ]]);

    try {
      await testConnection({ force: true });
      const res = await fetch(`${baseUrl}/api/articles?limit=2&offset=2`);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.success, true);
      assert.equal(body.data.length, 2);
      assert.equal(body.data[0].id, 9001);
      assert.equal(body.data[1].id, 9002);
    } finally {
      queryMock.mock.restore();
      connMock.mock.restore();
      await testConnection({ force: true });
    }
  });
});
