import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { translateTextNMT } from '../buddhistNewsFetcher.js';
import {
  translatePaliSegment,
  translatePaliSegmentDetailed,
  translatePaliTitle,
  refineTipitakaIndonesian
} from '../tipitakaTranslator.js';
import { requireAdminAuth } from '../securityMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_SERVER_DIR = path.resolve(__dirname, '..');

const DEFAULT_TIPITAKA_SETTINGS = {
  defaultDisplayMode: 'interlinear',
  defaultFontSize: 'base',
  defaultTheme: 'sepia',
  announcementEnabled: true,
  announcementText: 'Selamat membaca Kitab Suci Tipiṭaka Pāḷi (Chaṭṭha Saṅgāyana) dwi-bahasa resmi DPP WALUBI.',
  engine: 'Google Neural Machine Translation (NMT)',
  paliGlossaryEnabled: true,
  autoPrecachePopular: true,
  lastUpdated: new Date().toISOString()
};

function getActor(req) {
  const actor = req.user || req.adminUser || {};
  return {
    id: actor.id || 1,
    name: actor.name || actor.username || 'Admin'
  };
}

function normalizeOfflineTipitakaEngine(engine) {
  if (engine === 'google-nmt' || engine === 'nmt') return 'google-nmt';
  if (engine === 'dictionary') return 'dictionary';
  return 'offline-lexicon';
}

/**
 * Membuat router Kitab Suci Tipiṭaka, disk caching, revisi admin, dan penerjemah offline/NMT.
 */
export function createTipitakaRoutes(ctx) {
  const router = express.Router();
  const { logActivity, limiters, serverDir = DEFAULT_SERVER_DIR } = ctx;

  const TIPITAKA_CACHE_DIR = path.resolve(serverDir, 'cache', 'tipitaka');
  if (!fs.existsSync(TIPITAKA_CACHE_DIR)) {
    fs.mkdirSync(TIPITAKA_CACHE_DIR, { recursive: true });
  }

  const TIPITAKA_CUSTOM_DIR = path.resolve(serverDir, 'data', 'tipitaka_custom_revisions');
  if (!fs.existsSync(TIPITAKA_CUSTOM_DIR)) {
    fs.mkdirSync(TIPITAKA_CUSTOM_DIR, { recursive: true });
  }

  const TIPITAKA_TREE_CACHE_DIR = path.resolve(serverDir, 'cache', 'tipitaka_tree');
  if (!fs.existsSync(TIPITAKA_TREE_CACHE_DIR)) {
    try { fs.mkdirSync(TIPITAKA_TREE_CACHE_DIR, { recursive: true }); } catch {}
  }

  const TIPITAKA_SETTINGS_FILE = path.join(serverDir, 'data', 'tipitaka_settings.json');

  function getTipitakaSettings() {
    if (fs.existsSync(TIPITAKA_SETTINGS_FILE)) {
      try {
        return { ...DEFAULT_TIPITAKA_SETTINGS, ...JSON.parse(fs.readFileSync(TIPITAKA_SETTINGS_FILE, 'utf-8')) };
      } catch {}
    }
    return DEFAULT_TIPITAKA_SETTINGS;
  }

  // -------------------------------------------------------------
  // TIPITAKA ON-DEMAND SUTTA PROXY & LOCAL DISK CACHING
  // -------------------------------------------------------------
  router.get('/api/tipitaka/sutta/:uid', async (req, res) => {
    const { uid } = req.params;
    const safeUid = String(uid || '').toLowerCase().replace(/[^a-z0-9.-]/g, '');

    if (!safeUid) {
      return res.status(400).json({ error: 'Parameter UID sutta diperlukan' });
    }

    // 0. Cek revisi manual atau postingan kustom resmi dari Administrator
    const customFile = path.join(TIPITAKA_CUSTOM_DIR, `${safeUid}.json`);
    if (fs.existsSync(customFile)) {
      try {
        const customData = JSON.parse(fs.readFileSync(customFile, 'utf-8'));
        return res.json(customData);
      } catch (e) {
        console.warn('Gagal membaca custom revision tipitaka:', e.message);
      }
    }

    // 0.5. Cek naskah dasar resmi
    const coreTextsFile = path.resolve(serverDir, 'data', 'tipitaka_core_texts.json');
    if (fs.existsSync(coreTextsFile)) {
      try {
        const coreMap = JSON.parse(fs.readFileSync(coreTextsFile, 'utf-8'));
        if (coreMap[safeUid]) {
          return res.json(coreMap[safeUid]);
        }
      } catch {}
    }

    const cacheFile = path.join(TIPITAKA_CACHE_DIR, `${safeUid}.json`);

    // 1. Cek ketersediaan di cache lokal disk
    if (fs.existsSync(cacheFile)) {
      try {
        const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
        const segs = cached?.segments || [];
        const untranslatedCount = segs.filter(s => !s.indo || s.indo.trim().toLowerCase() === s.pali.trim().toLowerCase()).length;
        if (segs.length > 0 && (untranslatedCount / segs.length) <= 0.2) {
          return res.json(cached);
        }
        console.log(`[Tipitaka] Cache untuk ${safeUid} terdeteksi belum terjemah (${untranslatedCount}/${segs.length}), memproses re-translasi...`);
      } catch (e) {
        console.warn('Gagal membaca cache lokal tipitaka:', e.message);
      }
    }

    // 1.5. Teks dari tipitaka.app
    const isTipitakaApp =
      safeUid.startsWith('ap-') ||
      safeUid.startsWith('sp-') ||
      safeUid.startsWith('vp-') ||
      safeUid.startsWith('dn-') ||
      safeUid.startsWith('mn-') ||
      safeUid.startsWith('sn-') ||
      safeUid.startsWith('an-') ||
      safeUid.startsWith('kn-') ||
      safeUid.startsWith('dhp-') ||
      safeUid.startsWith('atta-') ||
      safeUid.startsWith('tika-') ||
      safeUid.startsWith('tika2-') ||
      safeUid.startsWith('anya-') ||
      ['dn', 'mn', 'sn', 'an', 'kn', 'dhp', 'vp', 'sp', 'ap'].includes(safeUid);

    if (isTipitakaApp) {
      try {
        const appKey = safeUid.startsWith('sp-') ? safeUid.slice(3) : safeUid;
        let paras = [];
        let titlePali = appKey;

        try {
          const [apiTextRes, apiNodeRes] = await Promise.all([
            fetch(`https://tipitaka.app/api/text?key=${encodeURIComponent(appKey)}`, {
              headers: { 'User-Agent': 'WALUBI-Portal/2.0 (DPP WALUBI Indonesia; dppwalubi@gmail.com)' }
            }),
            fetch(`https://tipitaka.app/api/node?key=${encodeURIComponent(appKey)}`, {
              headers: { 'User-Agent': 'WALUBI-Portal/2.0 (DPP WALUBI Indonesia; dppwalubi@gmail.com)' }
            })
          ]);

          if (apiNodeRes.ok) {
            const nodeData = await apiNodeRes.json();
            if (nodeData?.title) titlePali = nodeData.title;
          }

          if (apiTextRes.ok) {
            const textData = await apiTextRes.json();
            if (Array.isArray(textData?.paras) && textData.paras.length > 0) {
              paras = textData.paras;
            }
          }

          let currentKey = appKey;
          let drillDepth = 0;
          while (paras.length === 0 && drillDepth < 4) {
            drillDepth++;
            const childRes = await fetch(`https://tipitaka.app/api/children?key=${encodeURIComponent(currentKey)}`);
            if (!childRes.ok) break;
            const childData = await childRes.json();
            if (!Array.isArray(childData) || childData.length === 0) break;
            currentKey = childData[0].key;
            if (childData[0].title && (!titlePali || titlePali === appKey)) {
              titlePali = childData[0].title;
            }
            const subTextRes = await fetch(`https://tipitaka.app/api/text?key=${encodeURIComponent(currentKey)}`);
            if (subTextRes.ok) {
              const subText = await subTextRes.json();
              if (Array.isArray(subText?.paras) && subText.paras.length > 0) {
                paras = subText.paras;
                break;
              }
            }
          }
        } catch (apiErr) {
          console.warn(`Tipitaka API fallback ke HTML SSR untuk ${appKey}:`, apiErr.message);
        }

        if (paras.length === 0) {
          const appUrl = `https://tipitaka.app/latn/${appKey}`;
          const appRes = await fetch(appUrl, {
            headers: {
              'User-Agent': 'WALUBI-Portal/2.0 (DPP WALUBI Indonesia; dppwalubi@gmail.com)'
            }
          });

          if (!appRes.ok) {
            return res.status(appRes.status).json({
              error: `Materi Tipitaka tidak ditemukan di tipitaka.app (HTTP ${appRes.status})`
            });
          }

          const html = await appRes.text();
          const ssrMarker = 'id="ssr-data">';
          const startIdx = html.indexOf(ssrMarker);
          const endIdx = startIdx !== -1 ? html.indexOf('</' + 'script>', startIdx + ssrMarker.length) : -1;
          if (startIdx === -1 || endIdx === -1) {
            return res.status(502).json({ error: 'Format data tipitaka.app tidak dikenali' });
          }

          const parsed = JSON.parse(html.slice(startIdx + ssrMarker.length, endIdx));
          const tKey = 'text|' + JSON.stringify({ key: appKey });
          const textObj = parsed[tKey];
          paras = textObj?.paras || [];
          if (!titlePali || titlePali === appKey) {
            titlePali = parsed['node|' + JSON.stringify({ key: appKey })]?.title || appKey;
          }
        }

        let sectionCategory = 'Tipiṭaka Pāḷi';
        if (appKey.startsWith('vp-')) sectionCategory = 'Vinayapiṭaka';
        else if (appKey.startsWith('ap-')) sectionCategory = 'Abhidhammapiṭaka';
        else if (appKey.startsWith('atta-sn')) sectionCategory = 'Saṃyuttanikāya (Aṭṭhakathā)';
        else if (appKey.startsWith('atta-dn')) sectionCategory = 'Dīghanikāya (Aṭṭhakathā)';
        else if (appKey.startsWith('atta-mn')) sectionCategory = 'Majjhimanikāya (Aṭṭhakathā)';
        else if (appKey.startsWith('atta-an')) sectionCategory = 'Aṅguttaranikāya (Aṭṭhakathā)';
        else if (appKey.startsWith('atta-kn')) sectionCategory = 'Khuddakanikāya (Aṭṭhakathā)';
        else if (appKey.startsWith('atta-vp')) sectionCategory = 'Vinayapiṭaka (Aṭṭhakathā)';
        else if (appKey.startsWith('atta-ap')) sectionCategory = 'Abhidhammapiṭaka (Aṭṭhakathā)';
        else if (appKey.startsWith('atta-')) sectionCategory = 'Kitab Komentar (Aṭṭhakathā)';
        else if (appKey.startsWith('tika-') || appKey.startsWith('tika2-')) sectionCategory = 'Kitab Sub-Komentar (Ṭīkā)';
        else if (appKey.startsWith('anya-visuddhimagga') || appKey.startsWith('anya-vism')) sectionCategory = 'Visuddhimagga (Kitab Suci Jalan Pemurnian)';
        else if (appKey.startsWith('anya-')) sectionCategory = 'Teks Pasca-Kanonika & Klasik (Añña)';
        else if (appKey.startsWith('dn-')) sectionCategory = 'Dīgha Nikāya (Suttapiṭaka)';
        else if (appKey.startsWith('mn-')) sectionCategory = 'Majjhima Nikāya (Suttapiṭaka)';
        else if (appKey.startsWith('sn-')) sectionCategory = 'Saṁyutta Nikāya (Suttapiṭaka)';
        else if (appKey.startsWith('an-')) sectionCategory = 'Aṅguttara Nikāya (Suttapiṭaka)';
        else if (appKey.startsWith('kn-')) sectionCategory = 'Khuddaka Nikāya (Suttapiṭaka)';

        const cleanParas = paras
          .map(x => ({
            id: `${safeUid}:${x.i}`,
            pali: (x.t || '').replace(/\|[A-Z0-9.]+\|/g, '').replace(/\{[^}]+\}/g, '').replace(/\*\*/g, '').trim()
          }))
          .filter(x => x.pali && !x.pali.startsWith('Namo tassa') && !x.pali.startsWith('Abhidhammapiṭake') && !x.pali.startsWith('Suttapiṭake') && !x.pali.startsWith('Vinayapiṭake'));

        const limitedEntries = cleanParas.slice(0, 80);
        const batchSize = 10;
        const finalSegments = [];

        for (let i = 0; i < limitedEntries.length; i += batchSize) {
          const batch = limitedEntries.slice(i, i + batchSize);
          const batchResults = await Promise.all(
            batch.map(async (item, idx) => {
              let idTrans = '';
              try {
                idTrans = await translatePaliSegment(item.pali, titlePali || sectionCategory);
              } catch {
                idTrans = translatePaliTitle(item.pali);
              }
              return {
                id: item.id,
                verseNumber: i + idx + 1,
                citation: `${appKey.toUpperCase()} [${item.id}]`,
                pali: item.pali,
                indo: idTrans || 'Terjemahan bahasa Indonesia sedang diproses.'
              };
            })
          );
          finalSegments.push(...batchResults);
        }

        const translatedTitle = translatePaliTitle(titlePali);
        const resultPayload = {
          uid: safeUid,
          titlePali,
          titleId: `${translatedTitle} - ${sectionCategory}`,
          totalSegments: cleanParas.length,
          cachedAt: new Date().toISOString(),
          segments: finalSegments
        };

        try {
          fs.writeFileSync(cacheFile, JSON.stringify(resultPayload, null, 2), 'utf-8');
        } catch (saveErr) {
          console.warn('Gagal menyimpan cache tipitaka:', saveErr.message);
        }

        return res.json(resultPayload);
      } catch (err) {
        console.error('Error fetching Tipitaka from tipitaka.app:', err);
        return res.status(500).json({ error: 'Gagal memproses Tipitaka: ' + err.message });
      }
    }

    // 2. SuttaCentral Bilara API
    try {
      const upstreamUrl = `https://suttacentral.net/api/bilarasuttas/${encodeURIComponent(safeUid)}/sujato`;
      const upstreamRes = await fetch(upstreamUrl, {
        headers: {
          'User-Agent': 'WALUBI-Portal/2.0 (DPP WALUBI Indonesia; dppwalubi@gmail.com)'
        }
      });

      if (!upstreamRes.ok) {
        return res.status(upstreamRes.status).json({
          error: `Sutta tidak ditemukan di repositori SuttaCentral (HTTP ${upstreamRes.status})`
        });
      }

      const data = await upstreamRes.json();
      const rootText = data.root_text || {};
      const transText = data.translation_text || {};

      const segmentsMap = {};

      for (const [key, text] of Object.entries(rootText)) {
        if (key.includes(':0.')) continue;
        segmentsMap[key] = {
          id: key,
          pali: (text || '').trim(),
          en: (transText[key] || '').trim()
        };
      }

      const titlePali = rootText[`${safeUid}:0.2`] || safeUid;
      const titleEn = transText[`${safeUid}:0.2`] || '';

      let titleId = titlePali;
      if (titleEn) {
        try {
          titleId = await translateTextNMT(titleEn);
        } catch {
          titleId = titleEn;
        }
      }

      const segmentEntries = Object.entries(segmentsMap);
      const finalSegments = [];
      const limitedEntries = segmentEntries.slice(0, 80);
      const batchSize = 10;

      for (let i = 0; i < limitedEntries.length; i += batchSize) {
        const batch = limitedEntries.slice(i, i + batchSize);
        const batchResults = await Promise.all(
          batch.map(async ([segId, val], idx) => {
            let idTrans = '';
            if (val.en) {
              try {
                const rawId = await translateTextNMT(val.en);
                idTrans = refineTipitakaIndonesian(rawId);
              } catch {
                idTrans = val.en;
              }
            } else if (val.pali) {
              try {
                idTrans = await translatePaliSegment(val.pali, titlePali);
              } catch {
                idTrans = translatePaliTitle(val.pali);
              }
            }
            return {
              id: segId,
              verseNumber: i + idx + 1,
              citation: `${safeUid.toUpperCase()} [${segId}]`,
              pali: val.pali,
              indo: idTrans || 'Terjemahan bahasa Indonesia sedang diproses.'
            };
          })
        );
        finalSegments.push(...batchResults);
      }

      const resultPayload = {
        uid: safeUid,
        titlePali,
        titleId,
        totalSegments: segmentEntries.length,
        cachedAt: new Date().toISOString(),
        segments: finalSegments
      };

      try {
        fs.writeFileSync(cacheFile, JSON.stringify(resultPayload, null, 2), 'utf-8');
      } catch (saveErr) {
        console.warn('Gagal menyimpan cache tipitaka:', saveErr.message);
      }

      return res.json(resultPayload);
    } catch (err) {
      console.error('Error fetching on-demand Tipitaka sutta:', err);
      return res.status(500).json({ error: 'Gagal memproses sutta: ' + err.message });
    }
  });

  // Endpoint Publik: Mengambil daftar sub-bab / child nodes dari tipitaka.app dengan cache lokal
  router.get('/api/tipitaka/children/:key?', async (req, res) => {
    const reqKey = req.params.key || '';
    const safeKey = reqKey.replace(/[^a-zA-Z0-9_-]/g, '_');
    const cacheFile = path.join(TIPITAKA_TREE_CACHE_DIR, `${safeKey || 'root'}.json`);

    if (fs.existsSync(cacheFile)) {
      try {
        const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
        return res.json(cached);
      } catch {}
    }

    try {
      const apiRes = await fetch(`https://tipitaka.app/api/children?key=${encodeURIComponent(reqKey)}`, {
        headers: { 'User-Agent': 'WALUBI-Portal/2.0 (DPP WALUBI Indonesia; dppwalubi@gmail.com)' }
      });
      if (!apiRes.ok) {
        return res.status(apiRes.status).json({ error: `HTTP ${apiRes.status} dari tipitaka.app` });
      }
      const data = await apiRes.json();
      try {
        fs.writeFileSync(cacheFile, JSON.stringify(data, null, 2), 'utf-8');
      } catch {}
      return res.json(data);
    } catch (err) {
      return res.status(500).json({ error: 'Gagal mengambil child tipitaka: ' + err.message });
    }
  });

  // Endpoint Publik: Membaca pengaturan tampilan pembaca Tipitaka
  router.get('/api/tipitaka/settings', (req, res) => {
    res.json(getTipitakaSettings());
  });

  // Endpoint Admin: Statistik performa & disk cache Tipitaka
  router.get('/api/admin/tipitaka/stats', requireAdminAuth, (req, res) => {
    try {
      let files = [];
      if (fs.existsSync(TIPITAKA_CACHE_DIR)) {
        files = fs.readdirSync(TIPITAKA_CACHE_DIR).filter(f => f.endsWith('.json'));
      }
      let totalCacheSizeBytes = 0;
      files.forEach(f => {
        try {
          const stat = fs.statSync(path.join(TIPITAKA_CACHE_DIR, f));
          totalCacheSizeBytes += stat.size;
        } catch {}
      });

      res.json({
        success: true,
        settings: getTipitakaSettings(),
        totalCachedFiles: files.length,
        totalCacheSizeBytes,
        cachedFiles: files.map(f => f.replace(/\.json$/, '')),
        engineStatus: 'Google Neural Machine Translation (NMT) Active',
        glossaryStatus: 'Pāḷi-Buddhist Standard Glossary Active ("Niat" -> "Pikiran")',
        sourceUrl: 'https://tipitaka.app/latn',
        canonCoverage: {
          vinaya: '5 Kitab Monastik Lengkap (Pārājika, Pācittiya, Mahāvagga, Cullavagga, Parivāra)',
          sutta: '5 Nikāya Lengkap (DN 34 Sutta, MN 152 Sutta, SN 56 Saṁyutta, AN 11 Nipāta, KN 20 Kitab)',
          abhidhamma: '7 Kitab Realitas Tertinggi Paramattha (Dhammasaṅgaṇī, Vibhaṅga, Dhātukathā, Puggalapaññatti, Kathāvatthu, Yamaka, Paṭṭhāna)',
          atthakatha: 'Saṃyuttanikāya (Aṭṭhakathā) - Sāratthappakāsinī Lengkap 5 Vagga & 58 Saṁyutta (Sagāthā, Nidāna, Khandha, Saḷāyatana, Mahāvagga)'
        }
      });
    } catch (err) {
      res.status(500).json({ error: 'Gagal mengambil statistik Tipitaka: ' + err.message });
    }
  });

  // Endpoint Admin: Memperbarui preferensi pengaturan Tipitaka (dengan allowlist)
  const ALLOWED_TIPITAKA_SETTING_KEYS = [
    'defaultDisplayMode',
    'defaultFontSize',
    'defaultTheme',
    'announcementEnabled',
    'announcementText',
    'engine',
    'paliGlossaryEnabled',
    'autoPrecachePopular'
  ];

  router.put('/api/admin/tipitaka/settings', requireAdminAuth, (req, res) => {
    try {
      const current = getTipitakaSettings();
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const allowedUpdates = {};
      for (const key of ALLOWED_TIPITAKA_SETTING_KEYS) {
        if (Object.prototype.hasOwnProperty.call(body, key) && body[key] !== undefined) {
          allowedUpdates[key] = body[key];
        }
      }
      const updated = {
        ...current,
        ...allowedUpdates,
        lastUpdated: new Date().toISOString()
      };
      fs.writeFileSync(TIPITAKA_SETTINGS_FILE, JSON.stringify(updated, null, 2), 'utf-8');
      const actor = getActor(req);
      logActivity(actor.id, actor.name, 'UPDATE_TIPITAKA_SETTINGS', 'TIPITAKA', 'settings', 'Memperbarui pengaturan modul Kitab Suci Tipitaka');
      res.json({ success: true, settings: updated, message: 'Pengaturan modul Tipiṭaka berhasil diperbarui.' });
    } catch (err) {
      res.status(500).json({ error: 'Gagal menyimpan pengaturan Tipitaka: ' + err.message });
    }
  });

  // Endpoint Admin: Membersihkan cache disk lokal Tipitaka
  router.post('/api/admin/tipitaka/clear-cache', requireAdminAuth, (req, res) => {
    try {
      let deletedCount = 0;
      if (fs.existsSync(TIPITAKA_CACHE_DIR)) {
        const files = fs.readdirSync(TIPITAKA_CACHE_DIR).filter(f => f.endsWith('.json'));
        files.forEach(f => {
          try {
            fs.unlinkSync(path.join(TIPITAKA_CACHE_DIR, f));
            deletedCount++;
          } catch {}
        });
      }
      const actor = getActor(req);
      logActivity(actor.id, actor.name, 'CLEAR_TIPITAKA_CACHE', 'TIPITAKA', 'all', `Membersihkan ${deletedCount} berkas cache Tipitaka`);
      res.json({ success: true, message: `Berhasil membersihkan ${deletedCount} berkas cache Tipiṭaka.` });
    } catch (err) {
      res.status(500).json({ error: 'Gagal membersihkan cache Tipitaka: ' + err.message });
    }
  });

  // 1. Ambil data bab/naskah lengkap untuk di-edit di editor admin
  router.get('/api/admin/tipitaka/section/:uid', requireAdminAuth, async (req, res) => {
    const { uid } = req.params;
    const safeUid = String(uid || '').toLowerCase().replace(/[^a-z0-9.-]/g, '');

    if (!safeUid) {
      return res.status(400).json({ error: 'Parameter UID diperlukan' });
    }

    try {
      const customFile = path.join(TIPITAKA_CUSTOM_DIR, `${safeUid}.json`);
      const cacheFile = path.join(TIPITAKA_CACHE_DIR, `${safeUid}.json`);

      if (fs.existsSync(customFile)) {
        const data = JSON.parse(fs.readFileSync(customFile, 'utf-8'));
        return res.json({ success: true, isCustomRevision: true, data });
      }

      if (fs.existsSync(cacheFile)) {
        const data = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
        return res.json({ success: true, isCustomRevision: false, data });
      }

      const host = req.get('host');
      const internalUrl = host
        ? `${req.protocol}://${host}/api/tipitaka/sutta/${safeUid}`
        : `http://localhost:${process.env.PORT || 5000}/api/tipitaka/sutta/${safeUid}`;
      const internalRes = await fetch(internalUrl);
      if (internalRes.ok) {
        const data = await internalRes.json();
        return res.json({ success: true, isCustomRevision: false, data });
      }

      return res.status(404).json({ error: `Naskah dengan UID ${safeUid} tidak ditemukan.` });
    } catch (err) {
      res.status(500).json({ error: 'Gagal memuat naskah Tipiṭaka: ' + err.message });
    }
  });

  // 2. Simpan dan Publikasikan Revisi Naskah Tipiṭaka
  router.put('/api/admin/tipitaka/section/:uid', requireAdminAuth, (req, res) => {
    const { uid } = req.params;
    const safeUid = String(uid || '').toLowerCase().replace(/[^a-z0-9.-]/g, '');

    if (!safeUid) {
      return res.status(400).json({ error: 'Parameter UID diperlukan' });
    }

    const { titlePali, titleId, segments, sectionCategory } = req.body;

    if (!Array.isArray(segments)) {
      return res.status(400).json({ error: 'Data segments harus berupa array bait/segmen' });
    }

    try {
      const sanitizedSegments = segments.map((s, idx) => ({
        id: s.id || `${safeUid}:${idx + 1}`,
        verseNumber: Number(s.verseNumber || idx + 1),
        citation: s.citation || `${safeUid.toUpperCase()} [${s.id || idx + 1}]`,
        pali: (s.pali || '').trim(),
        indo: refineTipitakaIndonesian((s.indo || '').trim())
      }));

      const actor = getActor(req);
      const payload = {
        uid: safeUid,
        titlePali: (titlePali || safeUid).trim(),
        titleId: (titleId || `Kitab ${titlePali || safeUid}`).trim(),
        sectionCategory: sectionCategory || 'Tipiṭaka Pāḷi',
        totalSegments: sanitizedSegments.length,
        cachedAt: new Date().toISOString(),
        isCustomRevision: true,
        lastRevisedAt: new Date().toISOString(),
        lastRevisedBy: (req.user || req.adminUser)?.name || (req.user || req.adminUser)?.username || 'Administrator DPP WALUBI',
        segments: sanitizedSegments
      };

      const customFile = path.join(TIPITAKA_CUSTOM_DIR, `${safeUid}.json`);
      fs.writeFileSync(customFile, JSON.stringify(payload, null, 2), 'utf-8');

      const cacheFile = path.join(TIPITAKA_CACHE_DIR, `${safeUid}.json`);
      fs.writeFileSync(cacheFile, JSON.stringify(payload, null, 2), 'utf-8');

      logActivity(
        actor.id,
        actor.name,
        'REVISE_TIPITAKA_SECTION',
        'TIPITAKA',
        safeUid,
        `Merevisi naskah & terjemahan bab "${payload.titlePali}" (${safeUid}) sebanyak ${payload.totalSegments} bait`
      );

      res.json({
        success: true,
        message: `Revisi naskah "${payload.titlePali}" berhasil disimpan dan dipublikasikan secara langsung!`,
        data: payload
      });
    } catch (err) {
      res.status(500).json({ error: 'Gagal menyimpan revisi Tipiṭaka: ' + err.message });
    }
  });

  // 3. Buat / Posting Bab / Bagian Naskah Baru ke dalam Modul Tipiṭaka
  router.post('/api/admin/tipitaka/section', requireAdminAuth, (req, res) => {
    const { uid, titlePali, titleId, sectionCategory, segments } = req.body;
    const safeUid = String(uid || '').toLowerCase().replace(/[^a-z0-9.-]/g, '');

    if (!safeUid) {
      return res.status(400).json({ error: 'UID naskah unik diperlukan (misal: ap-dhs-custom-1)' });
    }

    const customFile = path.join(TIPITAKA_CUSTOM_DIR, `${safeUid}.json`);
    if (fs.existsSync(customFile)) {
      return res.status(409).json({ error: `Naskah dengan UID "${safeUid}" sudah ada di sistem.` });
    }

    try {
      const rawSegments = Array.isArray(segments) && segments.length > 0 ? segments : [
        { id: `${safeUid}:1`, verseNumber: 1, pali: 'Namo tassa bhagavato arahato sammāsambuddhassa.', indo: 'Terpujilah Sang Bhagavā, Yang Maha Suci, Yang Telah Mencapai Penerangan Sempurna.' }
      ];

      const sanitizedSegments = rawSegments.map((s, idx) => ({
        id: s.id || `${safeUid}:${idx + 1}`,
        verseNumber: idx + 1,
        citation: s.citation || `${safeUid.toUpperCase()} [${s.id || idx + 1}]`,
        pali: (s.pali || '').trim(),
        indo: refineTipitakaIndonesian((s.indo || '').trim())
      }));

      const actor = getActor(req);
      const payload = {
        uid: safeUid,
        titlePali: (titlePali || safeUid).trim(),
        titleId: (titleId || `Kitab ${titlePali || safeUid}`).trim(),
        sectionCategory: sectionCategory || 'Tipiṭaka Pāḷi (Naskah Khusus)',
        totalSegments: sanitizedSegments.length,
        cachedAt: new Date().toISOString(),
        isCustomRevision: true,
        createdAt: new Date().toISOString(),
        createdBy: (req.user || req.adminUser)?.name || (req.user || req.adminUser)?.username || 'Administrator DPP WALUBI',
        segments: sanitizedSegments
      };

      fs.writeFileSync(customFile, JSON.stringify(payload, null, 2), 'utf-8');
      const cacheFile = path.join(TIPITAKA_CACHE_DIR, `${safeUid}.json`);
      fs.writeFileSync(cacheFile, JSON.stringify(payload, null, 2), 'utf-8');

      logActivity(
        actor.id,
        actor.name,
        'POST_TIPITAKA_SECTION',
        'TIPITAKA',
        safeUid,
        `Memposting naskah/bab baru "${payload.titlePali}" (${safeUid}) ke dalam Tipiṭaka`
      );

      res.json({
        success: true,
        message: `Naskah baru "${payload.titlePali}" berhasil diposting ke dalam modul Tipiṭaka!`,
        data: payload
      });
    } catch (err) {
      res.status(500).json({ error: 'Gagal memposting naskah baru: ' + err.message });
    }
  });

  // 4. Reset Naskah ke Versi Asli Chaṭṭha Saṅgāyana (Hapus Revisi Kustom)
  router.delete('/api/admin/tipitaka/section/:uid', requireAdminAuth, (req, res) => {
    const { uid } = req.params;
    const safeUid = String(uid || '').toLowerCase().replace(/[^a-z0-9.-]/g, '');

    try {
      const customFile = path.join(TIPITAKA_CUSTOM_DIR, `${safeUid}.json`);
      const cacheFile = path.join(TIPITAKA_CACHE_DIR, `${safeUid}.json`);

      let removed = false;
      if (fs.existsSync(customFile)) {
        fs.unlinkSync(customFile);
        removed = true;
      }
      if (fs.existsSync(cacheFile)) {
        fs.unlinkSync(cacheFile);
        removed = true;
      }

      const actor = getActor(req);
      logActivity(
        actor.id,
        actor.name,
        'RESET_TIPITAKA_SECTION',
        'TIPITAKA',
        safeUid,
        `Mereset naskah "${safeUid}" ke versi kanon standar asli`
      );

      res.json({
        success: true,
        message: removed
          ? `Naskah "${safeUid}" berhasil di-reset ke versi kanon standar tipitaka.app.`
          : `Tidak ditemukan revisi kustom untuk "${safeUid}".`
      });
    } catch (err) {
      res.status(500).json({ error: 'Gagal mereset naskah: ' + err.message });
    }
  });

  // ── TERJEMAHAN TIPIṬAKA OFFLINE / NMT (TANPA AI EKSTERNAL) ──
  async function handleTranslateSegment(req, res, fallbackEngine) {
    const { pali, context, engine } = req.body;
    if (!pali || !String(pali).trim()) {
      return res.status(400).json({ error: 'Teks Pāḷi diperlukan untuk diterjemahkan' });
    }

    try {
      const activeEngine = normalizeOfflineTipitakaEngine(engine);
      let result;
      try {
        result = await translatePaliSegmentDetailed(String(pali).trim(), context || 'Tipiṭaka', {
          engine: activeEngine,
          bypassCache: false
        });
      } catch (apiErr) {
        console.warn('[Translate Segment Fallback]:', apiErr.message);
        result = await translatePaliSegmentDetailed(String(pali).trim(), context || 'Tipiṭaka', {
          engine: fallbackEngine,
          bypassCache: false
        });
      }

      res.json({
        success: true,
        pali: String(pali).trim(),
        translation: refineTipitakaIndonesian(result.translation),
        engineUsed: result.engine
      });
    } catch (err) {
      res.status(500).json({ error: 'Gagal menerjemahkan teks: ' + err.message });
    }
  }

  async function handleTranslateBatch(req, res, includeStringFallback) {
    const { items, context, engine } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Daftar item bait Pāḷi diperlukan (array)' });
    }

    try {
      const activeEngine = normalizeOfflineTipitakaEngine(engine);
      const batchItems = items.slice(0, 50);

      const translations = await Promise.all(
        batchItems.map(async (item) => {
          const pText = includeStringFallback && typeof item === 'string' ? item : item.pali;
          try {
            let resSeg;
            try {
              resSeg = await translatePaliSegmentDetailed(pText, context || 'Tipiṭaka', {
                engine: activeEngine
              });
            } catch (innerErr) {
              if (!includeStringFallback) throw innerErr;
              resSeg = await translatePaliSegmentDetailed(pText, context || 'Tipiṭaka', {
                engine: 'offline-lexicon'
              });
            }
            return {
              id: item.id || undefined,
              translation: refineTipitakaIndonesian(resSeg.translation),
              engineUsed: resSeg.engine
            };
          } catch {
            return {
              id: item.id || undefined,
              translation: translatePaliTitle(pText),
              engineUsed: 'fallback'
            };
          }
        })
      );

      res.json({
        success: true,
        translations,
        count: translations.length,
        engineUsed: activeEngine
      });
    } catch (err) {
      res.status(500).json({ error: 'Gagal menerjemahkan batch: ' + err.message });
    }
  }

  router.post('/api/admin/tipitaka/translate-segment', requireAdminAuth, (req, res) =>
    handleTranslateSegment(req, res, 'nmt')
  );

  router.post('/api/admin/tipitaka/translate-batch', requireAdminAuth, (req, res) =>
    handleTranslateBatch(req, res, false)
  );

  router.post('/api/tipitaka/translate-segment', limiters.tipitakaAiLimiter, (req, res) =>
    handleTranslateSegment(req, res, 'offline-lexicon')
  );

  router.post('/api/tipitaka/translate-batch', limiters.tipitakaAiLimiter, (req, res) =>
    handleTranslateBatch(req, res, true)
  );

  return router;
}
