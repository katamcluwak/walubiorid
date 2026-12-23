import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { validateBodyFields } from '../server/securityMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

test('validateBodyFields enforces required, type, maxLength, and enum rules', () => {
  const schema = {
    title: { type: 'string', required: true, maxLength: 10 },
    status: { type: 'string', enumValues: ['published', 'pending'] },
    tags: { type: 'array' }
  };

  assert.equal(validateBodyFields(null, schema).valid, false);
  assert.equal(validateBodyFields({ status: 'published' }, schema).valid, false);
  assert.equal(validateBodyFields({ title: 'Too long title string' }, schema).valid, false);
  assert.equal(validateBodyFields({ title: 'Valid', status: 'archived' }, schema).valid, false);
  assert.equal(validateBodyFields({ title: 'Valid', tags: 'not-array' }, schema).valid, false);

  const ok = validateBodyFields({ title: 'Valid', status: 'published', tags: ['#walubi'] }, schema);
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.sanitized, { title: 'Valid', status: 'published', tags: ['#walubi'] });
});

test('ecosystem.config.cjs runs in single-instance fork mode for FileDb consistency', () => {
  const eco = require(path.join(ROOT_DIR, 'ecosystem.config.cjs'));
  const app = eco.apps[0];
  assert.equal(app.instances, 1);
  assert.equal(app.exec_mode, 'fork');
});

test('frontend API client and admin modules do not read localStorage JWT, plaintext passwords, or inject X-Walubi-Admin', () => {
  const apiSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/services/api.js'), 'utf8');
  const uploadSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/utils/fileUploadHelper.js'), 'utf8');
  const dpdMgrSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/components/admin/DpdAccountManager.jsx'), 'utf8');
  const majMgrSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/components/admin/MajelisAccountManager.jsx'), 'utf8');
  const roleTabSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/components/admin/tabs/RoleManagerTab.jsx'), 'utf8');

  assert.equal(apiSrc.includes("localStorage.getItem('walubi_auth_token')"), false);
  assert.equal(apiSrc.includes('X-Walubi-Admin'), false);
  assert.equal(uploadSrc.includes('X-Walubi-Admin'), false);
  assert.equal(dpdMgrSrc.includes("localStorage.getItem('walubi_auth_token')"), false);
  assert.equal(majMgrSrc.includes("localStorage.getItem('walubi_auth_token')"), false);
  assert.equal(dpdMgrSrc.includes('visiblePasswords'), false);
  assert.equal(majMgrSrc.includes('visiblePasswords'), false);
  assert.equal(roleTabSrc.includes('tempPassword'), false);
});

test('CloudflareTurnstile wires server-verified PoW challenge solver', () => {
  const turnstileSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/components/common/CloudflareTurnstile.jsx'), 'utf8');
  assert.equal(turnstileSrc.includes('fetchSecurityChallengeApi'), true);
  assert.equal(turnstileSrc.includes('solveChallengePow'), true);
});

test('POST /api/videos/sync requires auth and GET /api/dpc strips plaintext password for all callers', async (t) => {
  const { createApp } = await import('../server/index.js');
  const { readCollection, writeCollection, flushCollectionWrites } = await import('../server/fileDb.js');
  const { signToken } = await import('../server/jwtHelper.js');

  const dpcPath = path.join(ROOT_DIR, 'server/data/dpc.json');
  const hadDpc = fs.existsSync(dpcPath);
  const rawDpc = hadDpc ? fs.readFileSync(dpcPath, 'utf8') : null;

  let server;
  t.after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await flushCollectionWrites();
    if (hadDpc && rawDpc !== null) {
      fs.writeFileSync(dpcPath, rawDpc, 'utf8');
      readCollection('dpc', null, true);
    }
  });

  writeCollection('dpc', [{ id: 'dpc-test', name: 'DPC Uji', password: 'secret-plaintext-dpc', passwordHash: 'scrypt$abc$def' }], { skipHooks: true });

  const app = await createApp({ enableSchedulers: false });
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  // /api/videos/sync requires POST + auth
  const unauthPost = await fetch(`${baseUrl}/api/videos/sync`, { method: 'POST' });
  assert.equal(unauthPost.status, 401);

  const getSync = await fetch(`${baseUrl}/api/videos/sync`, { method: 'GET' });
  assert.notEqual(getSync.status, 200);

  // /api/dpc never exposes password/passwordHash even to Super Admin
  const adminCreds = readCollection('admin_credentials', {}, true);
  const adminToken = signToken({
    username: 'admin',
    role: 'Super Administrator',
    name: 'Test Admin',
    coreKey: 'admin',
    tokenVersion: Number(adminCreds?.admin?.tokenVersion || 1)
  });
  const dpcRes = await fetch(`${baseUrl}/api/dpc`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(dpcRes.status, 200);
  const dpcJson = await dpcRes.json();
  assert.equal(dpcJson.data[0].password, undefined);
  assert.equal(dpcJson.data[0].passwordHash, undefined);
});
