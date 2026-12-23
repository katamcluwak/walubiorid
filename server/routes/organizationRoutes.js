import express from 'express';
import { readCollection, writeCollection } from '../fileDb.js';
import { extractAndVerifyUser, requireAdminAuth, requireSuperAdmin } from '../securityMiddleware.js';
import { enforceTurnstileChallenge } from './authRoutes.js';

function matchesMajelisServer(itemMajelis, filterCode) {
  if (!filterCode || filterCode === 'Semua') return true;
  if (!itemMajelis) return false;
  const im = String(itemMajelis).toLowerCase().trim();
  const fc = String(filterCode).toLowerCase().trim();
  if (im === fc) return true;
  if (im.includes(fc) || fc.includes(im)) return true;
  return false;
}

function requireObjectBody(body, requiredAnyKeys = []) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Payload JSON harus berupa objek yang valid.' };
  }
  if (requiredAnyKeys.length > 0) {
    const hasOne = requiredAnyKeys.some((k) => {
      const val = body[k];
      return val !== undefined && val !== null && String(val).trim() !== '';
    });
    if (!hasOne) {
      return { valid: false, error: `Kolom wajib (${requiredAnyKeys.join(' / ')}) tidak boleh kosong.` };
    }
  }
  return { valid: true };
}

/**
 * Membuat router organisasi (DPD, DPC, Majelis, Vihara, Liturgi, Agenda, Aspirasi, Frontpage, Modul/Menu/Maintenance).
 */
export function createOrganizationRoutes(ctx) {
  const router = express.Router();
  const { logActivity, getClientIp, limiters } = ctx;

  // -------------------------------------------------------------
  // DIREKTORI DPD WALUBI
  // -------------------------------------------------------------
  router.get('/api/dpd', async (req, res) => {
    try {
      const dpds = readCollection('dpd', []);
      res.json({ success: true, count: dpds.length, data: dpds });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  router.post('/api/dpd', requireSuperAdmin, async (req, res) => {
    try {
      const bodyCheck = requireObjectBody(req.body, ['province', 'code']);
      if (!bodyCheck.valid) {
        return res.status(400).json({ success: false, error: bodyCheck.error });
      }
      const newDpd = req.body;
      const dpds = readCollection('dpd', []);
      const idx = dpds.findIndex(d => d.province === newDpd.province || d.code === newDpd.code);
      if (idx >= 0) {
        dpds[idx] = { ...dpds[idx], ...newDpd };
      } else {
        dpds.push(newDpd);
      }
      writeCollection('dpd', dpds);
      res.json({ success: true, message: 'Data DPD berhasil disimpan' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  router.post('/api/dpd/import', requireSuperAdmin, async (req, res) => {
    try {
      const { items = [], mode = 'replace' } = req.body;
      if (!items.length) {
        return res.status(400).json({ success: false, error: 'Daftar DPD kosong' });
      }

      const dpds = mode === 'replace' ? [] : readCollection('dpd', []);
      items.forEach(item => {
        const existingIdx = dpds.findIndex(d => d.province === item.province || d.code === item.code);
        if (existingIdx >= 0) {
          dpds[existingIdx] = { ...dpds[existingIdx], ...item };
        } else {
          dpds.push(item);
        }
      });

      writeCollection('dpd', dpds);
      await logActivity(1, 'Admin', 'IMPORT_DPD', 'DPD', String(items.length), `Mengimpor ${items.length} DPD`);
      res.json({ success: true, message: `Berhasil mengimpor ${items.length} data DPD` });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  router.delete('/api/dpd/:id', requireSuperAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      let dpds = readCollection('dpd', []);
      dpds = dpds.filter((d, i) => String(d.id || i) !== String(id) && String(d.province || '') !== String(id));
      writeCollection('dpd', dpds);
      await logActivity(1, 'Admin', 'DELETE_DPD', 'DPD', String(id), `Menghapus data DPD: ${id}`);
      res.json({ success: true, message: 'Data DPD berhasil dihapus' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // -------------------------------------------------------------
  // DPC KOTA & KABUPATEN (Dewan Pengurus Cabang)
  // -------------------------------------------------------------
  router.get('/api/dpc', (req, res) => {
    try {
      const dpcList = readCollection('dpc', []);
      // Selalu verifikasi terhadap status aktif & tokenVersion via extractAndVerifyUser,
      // serta jangan pernah mengembalikan password plaintext dalam respons GET.
      extractAndVerifyUser(req);
      const sanitizedList = (Array.isArray(dpcList) ? dpcList : []).map(item => {
        if (!item || typeof item !== 'object') return item;
        const { password, passwordHash, ...safeItem } = item;
        return safeItem;
      });

      res.json({ success: true, count: sanitizedList.length, data: sanitizedList });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  router.post('/api/dpc', requireSuperAdmin, (req, res) => {
    try {
      const item = req.body;
      const dpcList = readCollection('dpc', []);
      const id = item.id || `dpc-${Date.now()}`;
      const payload = { ...item, id };
      const existingIdx = dpcList.findIndex(d => String(d.id) === String(id));
      if (existingIdx >= 0) {
        dpcList[existingIdx] = { ...dpcList[existingIdx], ...payload };
      } else {
        dpcList.unshift(payload);
      }
      writeCollection('dpc', dpcList);
      res.json({ success: true, message: 'Data DPC Kota berhasil disimpan', data: payload });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  router.delete('/api/dpc/:id', requireSuperAdmin, (req, res) => {
    try {
      const { id } = req.params;
      let dpcList = readCollection('dpc', []);
      dpcList = dpcList.filter(d => String(d.id) !== String(id));
      writeCollection('dpc', dpcList);
      res.json({ success: true, message: 'Data DPC Kota berhasil dihapus' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // -------------------------------------------------------------
  // MAJELIS ANGGOTA (14 MAJELIS)
  // -------------------------------------------------------------
  router.get('/api/majelis', async (req, res) => {
    try {
      const majelis = readCollection('majelis', []);
      res.json({ success: true, count: majelis.length, data: majelis });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  router.put('/api/majelis/:id', requireSuperAdmin, async (req, res) => {
    try {
      const bodyCheck = requireObjectBody(req.body);
      if (!bodyCheck.valid) {
        return res.status(400).json({ success: false, error: bodyCheck.error });
      }
      const { id } = req.params;
      const updates = req.body;
      const list = readCollection('majelis', []);
      const idx = list.findIndex(m => String(m.id) === String(id) || m.code === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, error: 'Majelis tidak ditemukan' });
      }
      list[idx] = { ...list[idx], ...updates };
      writeCollection('majelis', list);
      res.json({ success: true, message: 'Data majelis berhasil diperbarui', data: list[idx] });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  router.delete('/api/majelis/:id', requireSuperAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      let list = readCollection('majelis', []);
      list = list.filter(m => String(m.id) !== String(id) && String(m.code || '') !== String(id));
      writeCollection('majelis', list);
      await logActivity(1, 'Admin', 'DELETE_MAJELIS', 'MAJELIS', String(id), `Menghapus data Majelis: ${id}`);
      res.json({ success: true, message: 'Data Majelis berhasil dihapus' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // -------------------------------------------------------------
  // SITE MODULES, MENU TITLES & MAINTENANCE MODE
  // -------------------------------------------------------------
  router.get('/api/site-modules', (req, res) => {
    const modules = readCollection('site_modules', {});
    res.json({ success: true, data: modules });
  });

  router.put('/api/site-modules', requireSuperAdmin, (req, res) => {
    const bodyCheck = requireObjectBody(req.body);
    if (!bodyCheck.valid) {
      return res.status(400).json({ success: false, error: bodyCheck.error });
    }
    const updates = req.body;
    const current = readCollection('site_modules', {});
    const merged = { ...current, ...updates };
    writeCollection('site_modules', merged);
    logActivity(1, 'Admin', 'UPDATE_SITE_MODULES', 'SETTINGS', 'MODULES', 'Mengubah konfigurasi On/Off modul');
    res.json({ success: true, message: 'Status modul berhasil disimpan', data: merged });
  });

  router.get('/api/menu-titles', (req, res) => {
    const titles = readCollection('menu_titles', {});
    res.json({ success: true, data: titles });
  });

  router.put('/api/menu-titles', requireSuperAdmin, (req, res) => {
    const bodyCheck = requireObjectBody(req.body);
    if (!bodyCheck.valid) {
      return res.status(400).json({ success: false, error: bodyCheck.error });
    }
    const updates = req.body;
    const current = readCollection('menu_titles', {});
    const merged = { ...current, ...updates };
    writeCollection('menu_titles', merged);
    logActivity(1, 'Admin', 'UPDATE_MENU_TITLES', 'SETTINGS', 'MENUS', 'Mengubah judul label menu navigasi');
    res.json({ success: true, message: 'Judul menu berhasil disimpan', data: merged });
  });

  router.get('/api/maintenance', (req, res) => {
    const maintenance = readCollection('site_maintenance', {
      enabled: false,
      title: 'Website Sedang Dalam Pemeliharaan Berkala',
      subtitle: 'Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (DPP WALUBI)',
      message: 'Mohon maaf atas ketidaknyamanan Anda. Portal Resmi DPP WALUBI saat ini sedang melakukan pemeliharaan sistem rutin, peningkatan performa, dan pembaruan data untuk kenyamanan serta pelayanan umat yang lebih baik. Kami akan segera kembali online.',
      estimatedEndTime: 'Segera Kembali',
      contactEmail: 'dppwalubi@walubi.or.id',
      contactPhone: '(021) 659-7777 / 0812-1111-2222',
      allowAdminBypass: true
    });
    res.json({ success: true, data: maintenance });
  });

  router.put('/api/maintenance', requireSuperAdmin, (req, res) => {
    const bodyCheck = requireObjectBody(req.body);
    if (!bodyCheck.valid) {
      return res.status(400).json({ success: false, error: bodyCheck.error });
    }
    const updates = req.body;
    const current = readCollection('site_maintenance', {});
    const merged = { ...current, ...updates };
    writeCollection('site_maintenance', merged);
    logActivity(1, 'Admin', 'UPDATE_MAINTENANCE_MODE', 'SETTINGS', 'MAINTENANCE', `Mengubah status maintenance: ${merged.enabled ? 'AKTIF' : 'NONAKTIF'}`);
    res.json({ success: true, message: 'Status pemeliharaan website berhasil disimpan', data: merged });
  });

  // -------------------------------------------------------------
  // AGENDAS
  // -------------------------------------------------------------
  router.get('/api/agendas', (req, res) => {
    const data = readCollection('agendas', []);
    res.json({ success: true, data });
  });

  router.post('/api/agendas', requireAdminAuth, (req, res) => {
    const bodyCheck = requireObjectBody(req.body, ['title']);
    if (!bodyCheck.valid) {
      return res.status(400).json({ success: false, error: bodyCheck.error });
    }
    const item = { ...req.body };
    const list = readCollection('agendas', []);
    item.id = item.id || Date.now();
    list.unshift(item);
    writeCollection('agendas', list);
    res.json({ success: true, message: 'Agenda berhasil ditambahkan', data: item });
  });

  router.delete('/api/agendas/:id', requireAdminAuth, (req, res) => {
    const { id } = req.params;
    let list = readCollection('agendas', []);
    list = list.filter(a => String(a.id) !== String(id));
    writeCollection('agendas', list);
    logActivity(1, 'Admin', 'DELETE_AGENDA', 'AGENDA', String(id), `Menghapus agenda ID: ${id}`);
    res.json({ success: true, message: 'Agenda berhasil dihapus' });
  });

  // -------------------------------------------------------------
  // KALENDER LITURGIS BUDDHIS
  // -------------------------------------------------------------
  router.get('/api/liturgy', (req, res) => {
    const data = readCollection('buddhist_liturgy', []);
    res.json({ success: true, data });
  });

  router.post('/api/liturgy', requireAdminAuth, (req, res) => {
    const bodyCheck = requireObjectBody(req.body, ['title', 'name']);
    if (!bodyCheck.valid) {
      return res.status(400).json({ success: false, error: bodyCheck.error });
    }
    const item = { ...req.body };
    const list = readCollection('buddhist_liturgy', []);
    item.id = item.id || `liturgy-${Date.now()}`;
    const existingIdx = list.findIndex(e => String(e.id) === String(item.id));
    if (existingIdx >= 0) {
      list[existingIdx] = { ...list[existingIdx], ...item };
    } else {
      list.unshift(item);
    }
    writeCollection('buddhist_liturgy', list);
    res.json({ success: true, message: 'Jadwal liturgis berhasil disimpan', data: item });
  });

  router.delete('/api/liturgy/:id', requireAdminAuth, (req, res) => {
    const { id } = req.params;
    let list = readCollection('buddhist_liturgy', []);
    list = list.filter(e => String(e.id) !== String(id));
    writeCollection('buddhist_liturgy', list);
    res.json({ success: true, message: 'Jadwal liturgis berhasil dihapus' });
  });

  // -------------------------------------------------------------
  // DIREKTORI RUMAH IBADAH & VIHARA
  // -------------------------------------------------------------
  router.get('/api/viharas', (req, res) => {
    const data = readCollection('vihara_directory', []);
    res.json({ success: true, data });
  });

  router.post('/api/viharas', requireAdminAuth, (req, res) => {
    const bodyCheck = requireObjectBody(req.body, ['name']);
    if (!bodyCheck.valid) {
      return res.status(400).json({ success: false, error: bodyCheck.error });
    }
    const item = { ...req.body };
    const list = readCollection('vihara_directory', []);
    const isMajelis = req.user && req.user.role === 'Pengurus Majelis';
    const userMajelis = isMajelis ? (req.user.majelisCode || req.user.majelisName) : null;

    if (userMajelis) {
      item.majelis = userMajelis;
    }

    item.id = item.id || `vih-${Date.now()}`;
    const existingIdx = list.findIndex(v => String(v.id) === String(item.id));
    if (existingIdx >= 0) {
      if (userMajelis && !matchesMajelisServer(list[existingIdx].majelis, userMajelis)) {
        return res.status(403).json({
          success: false,
          error: `Akses ditolak: Anda hanya berwenang mengubah data vihara naungan Majelis ${userMajelis}.`
        });
      }
      list[existingIdx] = { ...list[existingIdx], ...item };
    } else {
      list.unshift(item);
    }
    writeCollection('vihara_directory', list);
    res.json({ success: true, message: 'Data vihara berhasil disimpan', data: item });
  });

  router.delete('/api/viharas/:id', requireAdminAuth, (req, res) => {
    const { id } = req.params;
    let list = readCollection('vihara_directory', []);
    const isMajelis = req.user && req.user.role === 'Pengurus Majelis';
    const userMajelis = isMajelis ? (req.user.majelisCode || req.user.majelisName) : null;

    const existing = list.find(v => String(v.id) === String(id));
    if (existing && userMajelis && !matchesMajelisServer(existing.majelis, userMajelis)) {
      return res.status(403).json({
        success: false,
        error: `Akses ditolak: Anda hanya berwenang menghapus vihara naungan Majelis ${userMajelis}.`
      });
    }

    list = list.filter(v => String(v.id) !== String(id));
    writeCollection('vihara_directory', list);
    res.json({ success: true, message: 'Data vihara berhasil dihapus' });
  });

  router.delete('/api/viharas', requireAdminAuth, (req, res) => {
    const isMajelis = req.user && req.user.role === 'Pengurus Majelis';
    const userMajelis = isMajelis ? (req.user.majelisCode || req.user.majelisName) : null;

    if (userMajelis) {
      let list = readCollection('vihara_directory', []);
      list = list.filter(v => !matchesMajelisServer(v.majelis, userMajelis));
      writeCollection('vihara_directory', list);
      return res.json({ success: true, message: `Seluruh data vihara naungan Majelis ${userMajelis} berhasil dikosongkan.` });
    }

    writeCollection('vihara_directory', []);
    res.json({ success: true, message: 'Seluruh data vihara berhasil dikosongkan' });
  });

  // -------------------------------------------------------------
  // FRONTPAGE LIVE CUSTOMIZER
  // -------------------------------------------------------------
  router.get('/api/frontpage', (req, res) => {
    const data = readCollection('frontpage_settings', {});
    res.json({ success: true, data });
  });

  router.put('/api/frontpage', requireSuperAdmin, (req, res) => {
    const bodyCheck = requireObjectBody(req.body);
    if (!bodyCheck.valid) {
      return res.status(400).json({ success: false, error: bodyCheck.error });
    }
    const updates = req.body;
    const current = readCollection('frontpage_settings', {});
    const merged = { ...current, ...updates };
    writeCollection('frontpage_settings', merged);
    logActivity(1, 'Admin', 'UPDATE_FRONTPAGE', 'SETTINGS', 'FRONTPAGE', 'Memperbarui tampilan beranda');
    res.json({ success: true, message: 'Pengaturan beranda berhasil disimpan', data: merged });
  });

  // -------------------------------------------------------------
  // ASPIRASI & LAYANAN UMAT
  // -------------------------------------------------------------
  router.get('/api/aspirasi', requireAdminAuth, (req, res) => {
    const list = readCollection('aspirations', []);
    res.json({ success: true, data: list });
  });

  router.post('/api/aspirasi', limiters.aspirasiLimiter, (req, res) => {
    try {
      const { name, phone, email, target, category, message, hp_website } = req.body || {};

      // Security check: Drop automated spam bot if honeypot trap is filled
      if (hp_website && hp_website.trim() !== '') {
        return res.status(400).json({ success: false, error: 'Bot spam prevented by server security.' });
      }

      const challengeCheck = enforceTurnstileChallenge(req, 'aspirasi', getClientIp);
      if (!challengeCheck.ok) {
        return res.status(challengeCheck.status).json({
          success: false,
          error: challengeCheck.error
        });
      }

      if (!message || typeof message !== 'string' || message.trim().length === 0) {
        return res.status(400).json({ success: false, error: 'Pesan atau aspirasi wajib diisi.' });
      }
      if (message.length > 2000) {
        return res.status(400).json({ success: false, error: 'Pesan terlalu panjang (maksimal 2.000 karakter).' });
      }

      const newAspiration = {
        id: `asp-${Date.now()}`,
        name: String(name || '').trim().slice(0, 100),
        phone: String(phone || '').trim().slice(0, 30),
        email: String(email || '').trim().slice(0, 100),
        target: String(target || 'DPP WALUBI Pusat').trim().slice(0, 100),
        category: String(category || 'Pelayanan Umat & Keagamaan').trim().slice(0, 100),
        message: String(message).trim().slice(0, 2000),
        status: 'unread',
        createdAt: new Date().toISOString()
      };

      const list = readCollection('aspirations', []);
      list.unshift(newAspiration);
      writeCollection('aspirations', list);

      res.json({ success: true, data: newAspiration });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.put('/api/aspirasi/:id/status', requireAdminAuth, (req, res) => {
    const bodyCheck = requireObjectBody(req.body, ['status']);
    if (!bodyCheck.valid) {
      return res.status(400).json({ success: false, error: bodyCheck.error });
    }
    const { id } = req.params;
    const { status } = req.body;
    const list = readCollection('aspirations', []);
    const item = list.find(a => String(a.id) === String(id));
    if (item) {
      item.status = status;
      writeCollection('aspirations', list);
      return res.json({ success: true, message: 'Status aspirasi diperbarui', data: item });
    }
    res.status(404).json({ success: false, error: 'Aspirasi tidak ditemukan' });
  });

  return router;
}
