import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

test('resolveValidAdminTab falls back when savedTab is stale like api-settings', async () => {
  const { resolveValidAdminTab } = await import('../src/components/admin/adminTabGuard.js');
  assert.equal(resolveValidAdminTab('api-settings', { role: 'Super Administrator' }), 'articles');
  assert.equal(resolveValidAdminTab('roles', { role: 'Pengurus DPD' }), 'overview');
  assert.equal(resolveValidAdminTab('reports', { role: 'Administrator' }), 'articles');
  assert.equal(resolveValidAdminTab('reports', { role: 'Super Administrator' }), 'reports');
  assert.equal(resolveValidAdminTab('video', { role: 'Super Administrator' }), 'video');
  assert.equal(resolveValidAdminTab('dpd-accounts', { role: 'Super Administrator' }), 'dpd-accounts');
  assert.equal(resolveValidAdminTab('majelis-accounts', { role: 'Super Administrator' }), 'majelis-accounts');
  assert.equal(resolveValidAdminTab('overview', { role: 'Pengurus KCBI' }), 'articles');
  assert.equal(resolveValidAdminTab('viharas', { role: 'Pengurus Majelis' }), 'viharas');
  assert.equal(resolveValidAdminTab('roles', { role: 'Pengurus Majelis' }), 'overview');
  assert.equal(resolveValidAdminTab('aspirations', { role: 'Pengurus DPD' }), 'aspirations');
  assert.equal(resolveValidAdminTab('roles', { role: 'Administrator' }), 'articles');
  assert.equal(resolveValidAdminTab('dpd-accounts', { role: 'Administrator' }), 'articles');
  assert.equal(resolveValidAdminTab('majelis-accounts', { role: 'Administrator' }), 'articles');
  assert.equal(resolveValidAdminTab('backup', { role: 'Administrator' }), 'articles');
  assert.equal(resolveValidAdminTab('cloudflare', { role: 'Administrator' }), 'articles');
  assert.equal(resolveValidAdminTab('settings', { role: 'Kontributor Berita' }), 'articles');
  assert.equal(resolveValidAdminTab('dpd-accounts', { role: 'Tim Media WALUBI' }), 'articles');
  assert.equal(resolveValidAdminTab('video', { role: 'Tim Media WALUBI' }), 'video');
});

test('AdminDashboard computes effectiveTab once and uses it in main tab rendering', () => {
  const src = fs.readFileSync(path.join(ROOT_DIR, 'src/components/admin/AdminDashboard.jsx'), 'utf8');
  assert.match(src, /const effectiveTab = resolveValidAdminTab\(activeTab, currentUser\);/);
  const mainMatch = src.match(/<main[\s\S]*?<\/main>/);
  assert.ok(mainMatch, 'AdminDashboard should contain <main>...</main>');
  const mainSrc = mainMatch[0];
  assert.equal(/resolveValidAdminTab\(/.test(mainSrc), false, '<main> should not call resolveValidAdminTab directly');
  assert.equal(/activeTab ===/.test(mainSrc), false, '<main> should switch on effectiveTab instead of activeTab');
  assert.match(mainSrc, /\{effectiveTab === 'overview' && \(/);
  assert.match(mainSrc, /\{effectiveTab === 'articles' && \(/);
});

test('walubiData imports cleanly in Node ESM without ERR_MODULE_NOT_FOUND', async () => {
  const { WALUBI_INFO } = await import('../src/data/walubiData.js');
  assert.ok(WALUBI_INFO && typeof WALUBI_INFO.name === 'string');
});

test('LatestNewsSlider does not pass fetchPriority JSX prop', () => {
  const src = fs.readFileSync(path.join(ROOT_DIR, 'src/components/LatestNewsSlider.jsx'), 'utf8');
  assert.equal(/fetchPriority=/.test(src), false);
});
