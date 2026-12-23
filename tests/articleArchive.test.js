import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCollection, writeCollection, flushCollectionWrites } from '../server/fileDb.js';
import { createApp } from '../server/index.js';
import { signToken } from '../server/jwtHelper.js';
import {
  resolveArticleDateMs,
  getArchiveCutoffDate,
  isArticleEligibleForAutoArchive,
  runArticleAutoArchive,
  archiveSingleArticle,
  restoreArchivedArticle
} from '../server/articleArchiveService.js';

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

test('articleArchiveService: >2-year boundary, Indonesian date fallback, skip pending/rejected/restored', async (t) => {
  const snapshots = [backupCollection('articles'), backupCollection('activity_logs')];
  t.after(async () => {
    await flushCollectionWrites();
    for (const snap of snapshots) {
      restoreCollection(snap);
    }
  });

  const now = new Date('2026-12-21T06:00:00.000Z');
  const cutoff = getArchiveCutoffDate(2, now);
  assert.equal(cutoff.toISOString(), '2024-12-21T06:00:00.000Z');

  const oldPublished = { id: 'a-old', title: 'Old Published', isoDate: '2024-12-20T23:59:59.000Z' };
  const exactBoundary = { id: 'a-exact', title: 'Exact 2Y', isoDate: '2024-12-21T06:00:00.000Z' };
  const recentPublished = { id: 'a-new', title: 'Recent Published', isoDate: '2025-01-10T08:00:00.000Z', status: 'published' };
  const oldIndoDate = { id: 'a-indo', title: 'Old Indo Date', date: '17 Januari 2024', status: 'published' };
  const oldPending = { id: 'a-pend', title: 'Old Pending', isoDate: '2023-05-01T00:00:00.000Z', status: 'pending' };
  const oldRejected = { id: 'a-rej', title: 'Old Rejected', isoDate: '2023-05-01T00:00:00.000Z', status: 'rejected' };
  const restoredExempt = { id: 'a-exempt', title: 'Restored Exempt', isoDate: '2023-01-01T00:00:00.000Z', status: 'published', skipAutoArchive: true };

  assert.ok(resolveArticleDateMs(oldIndoDate) !== null);
  assert.equal(isArticleEligibleForAutoArchive(oldPublished, { years: 2, now }), true);
  assert.equal(isArticleEligibleForAutoArchive(exactBoundary, { years: 2, now }), false);
  assert.equal(isArticleEligibleForAutoArchive(recentPublished, { years: 2, now }), false);
  assert.equal(isArticleEligibleForAutoArchive(oldIndoDate, { years: 2, now }), true);
  assert.equal(isArticleEligibleForAutoArchive(oldPending, { years: 2, now }), false);
  assert.equal(isArticleEligibleForAutoArchive(oldRejected, { years: 2, now }), false);
  assert.equal(isArticleEligibleForAutoArchive(restoredExempt, { years: 2, now }), false);

  writeCollection(
    'articles',
    [oldPublished, exactBoundary, recentPublished, oldIndoDate, oldPending, oldRejected, restoredExempt],
    { skipHooks: true }
  );

  // Dry run reports 2 eligible without mutating
  const dry = await runArticleAutoArchive({ years: 2, now, dryRun: true });
  assert.equal(dry.archivedCount, 2);
  assert.deepEqual(dry.eligibleIds.sort(), ['a-indo', 'a-old']);
  assert.equal(readCollection('articles', [], true).find((a) => a.id === 'a-old').status, undefined);

  // Real run archives only oldPublished and oldIndoDate
  const res = await runArticleAutoArchive({ years: 2, now, actor: 'TestScheduler' });
  assert.equal(res.archivedCount, 2);
  const afterRun = readCollection('articles', [], true);
  assert.equal(afterRun.find((a) => a.id === 'a-old').status, 'archived');
  assert.equal(afterRun.find((a) => a.id === 'a-indo').status, 'archived');
  assert.equal(afterRun.find((a) => a.id === 'a-exact').status, undefined);
  assert.equal(afterRun.find((a) => a.id === 'a-pend').status, 'pending');
  assert.equal(afterRun.find((a) => a.id === 'a-rej').status, 'rejected');
  assert.equal(afterRun.find((a) => a.id === 'a-exempt').status, 'published');

  // Restoring an archived article sets published + skipAutoArchive: true so next auto-archive ignores it
  const restored = await restoreArchivedArticle('a-old', 'admin');
  assert.equal(restored.status, 'published');
  assert.equal(restored.skipAutoArchive, true);

  const secondRun = await runArticleAutoArchive({ years: 2, now, actor: 'TestScheduler' });
  assert.equal(secondRun.archivedCount, 0);

  // Manual single archive works even on restored article
  const manualArchived = await archiveSingleArticle('a-old', 'admin');
  assert.equal(manualArchived.status, 'archived');
  assert.equal(manualArchived.skipAutoArchive, false);
});

test('Articles Option 2 visibility & admin archive endpoints: public hides archived completely, admin manages & restores', async (t) => {
  const snapshots = [backupCollection('articles'), backupCollection('activity_logs')];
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

  writeCollection(
    'articles',
    [
      {
        id: '9001',
        title: 'Berita Lama Arsip Test',
        excerpt: 'Ringkasan lama rahasia arsip',
        category: 'Warta Walubi',
        author: 'admin',
        isoDate: '2023-06-01T00:00:00.000Z',
        status: 'published'
      },
      {
        id: '9002',
        title: 'Berita Baru Aktif Test',
        excerpt: 'Ringkasan berita baru aktif',
        category: 'Warta Walubi',
        author: 'admin',
        isoDate: new Date().toISOString(),
        status: 'published'
      }
    ],
    { skipHooks: true }
  );

  const app = await createApp({ enableSchedulers: false });
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const adminCreds = readCollection('admin_credentials', {}, true);
  const adminToken = signToken({
    username: 'admin',
    role: 'Super Administrator',
    name: 'Test Admin',
    coreKey: 'admin',
    tokenVersion: Number(adminCreds?.admin?.tokenVersion || 1)
  });

  // Preview candidates (authenticated)
  const previewRes = await fetch(`${baseUrl}/api/admin/articles/archive-preview`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(previewRes.status, 200);
  const previewJson = await previewRes.json();
  assert.equal(previewJson.count, 1);
  assert.equal(String(previewJson.candidates[0].id), '9001');

  // Execute batch archive (> 2 years)
  const execRes = await fetch(`${baseUrl}/api/admin/articles/archive-old`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(execRes.status, 200);
  const execJson = await execRes.json();
  assert.equal(execJson.archivedCount, 1);

  // Public GET /api/articles hides archived and exposes hiddenArticleIds
  const pubListRes = await fetch(`${baseUrl}/api/articles`);
  assert.equal(pubListRes.status, 200);
  const pubListJson = await pubListRes.json();
  assert.equal(pubListJson.data.some((a) => String(a.id) === '9001'), false);
  assert.equal(pubListJson.data.some((a) => String(a.id) === '9002'), true);
  assert.ok(Array.isArray(pubListJson.hiddenArticleIds) && pubListJson.hiddenArticleIds.includes('9001'));

  // Public GET /api/articles?status=archived MUST NOT leak archived articles
  const pubStatusRes = await fetch(`${baseUrl}/api/articles?status=archived`);
  assert.equal(pubStatusRes.status, 200);
  const pubStatusJson = await pubStatusRes.json();
  assert.equal(pubStatusJson.data.length, 0);

  // Public GET /api/articles/:id returns 404 for archived
  const pubDetailRes = await fetch(`${baseUrl}/api/articles/9001`);
  assert.equal(pubDetailRes.status, 404);

  // Public SSR /berita/9001 redirects to /media (does not render article HTML)
  const pubSsrRes = await fetch(`${baseUrl}/berita/9001`, { redirect: 'manual' });
  assert.equal(pubSsrRes.status, 302);
  assert.equal(pubSsrRes.headers.get('location'), '/media');

  // Authenticated Admin DOES see archived article in /api/articles and /api/articles/:id
  const adminListRes = await fetch(`${baseUrl}/api/articles`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(adminListRes.status, 200);
  const adminListJson = await adminListRes.json();
  assert.equal(adminListJson.data.find((a) => String(a.id) === '9001')?.status, 'archived');

  const adminDetailRes = await fetch(`${baseUrl}/api/articles/9001`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(adminDetailRes.status, 200);

  // Admin restores 9001 -> public can see it again
  const restoreRes = await fetch(`${baseUrl}/api/admin/articles/9001/restore`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(restoreRes.status, 200);
  const restoredPubRes = await fetch(`${baseUrl}/api/articles/9001`);
  assert.equal(restoredPubRes.status, 200);

  // Admin manually re-archives 9001 -> public sees 404 again
  const manualArchiveRes = await fetch(`${baseUrl}/api/admin/articles/9001/archive`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(manualArchiveRes.status, 200);
  const hiddenAgainRes = await fetch(`${baseUrl}/api/articles/9001`);
  assert.equal(hiddenAgainRes.status, 404);
});
