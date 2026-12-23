import crypto from 'crypto';
import express from 'express';
import { readCollection, writeCollection } from '../fileDb.js';
import { signToken, verifyToken, setAuthCookie, clearAuthCookie, parseCookies } from '../jwtHelper.js';
import { hashPassword, verifyPassword } from '../passwordHelper.js';
import {
  requireAdminAuth,
  requireSuperAdmin,
  requireStrictSuperAdmin,
  isAdminRole
} from '../securityMiddleware.js';
import { createChallenge, verifyChallenge } from '../securityChallenge.js';
import {
  getSafeEmailConfig,
  saveEmailConfig,
  hasConfiguredEmailTransport,
  sendEmail,
  getAppsScriptEmailTemplate,
  buildSuperAdminOtpEmail
} from '../emailService.js';
import {
  ADMIN_USER_ALIASES,
  KCBI_USER_ALIASES,
  CONTRIBUTOR_USER_ALIASES,
  ensureStaffAccountsInitialized,
  generateStrongRandomPassword,
  getAllSanitizedStaffAccounts,
  sanitizeStaffRecord,
  sanitizeDpdAccount,
  sanitizeMajelisAccount,
  findStaffOrCoreRecord,
  verifyTokenAgainstAccount
} from '../accountUtils.js';

export const DEFAULT_TURNSTILE_CONFIG = {
  enabled: false,
  mode: 'interactive',
  difficulty: 'normal',
  protectLogin: true,
  protectAspirasi: true
};

/**
 * Mengambil konfigurasi perlindungan bot lokal dengan field publik yang aman.
 */
export function getSafeTurnstileConfig() {
  const raw = readCollection('turnstile_config', {});
  const cfg = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    enabled: cfg.enabled !== undefined ? Boolean(cfg.enabled) : DEFAULT_TURNSTILE_CONFIG.enabled,
    mode: ['interactive', 'managed', 'invisible'].includes(cfg.mode)
      ? cfg.mode
      : DEFAULT_TURNSTILE_CONFIG.mode,
    difficulty: cfg.difficulty === 'strict' ? 'strict' : DEFAULT_TURNSTILE_CONFIG.difficulty,
    protectLogin: cfg.protectLogin !== undefined ? Boolean(cfg.protectLogin) : DEFAULT_TURNSTILE_CONFIG.protectLogin,
    protectAspirasi: cfg.protectAspirasi !== undefined ? Boolean(cfg.protectAspirasi) : DEFAULT_TURNSTILE_CONFIG.protectAspirasi
  };
}

/**
 * Memverifikasi tantangan PoW lokal bila perlindungan aktif untuk tujuan terkait.
 */
export function enforceTurnstileChallenge(req, purpose, getClientIp) {
  const cfg = getSafeTurnstileConfig();
  const isProtected =
    cfg.enabled &&
    (purpose === 'login' ? cfg.protectLogin : purpose === 'aspirasi' ? cfg.protectAspirasi : false);

  if (!isProtected) {
    return { ok: true };
  }

  const challengePayload = req.body?.challengePayload;
  if (!challengePayload || typeof challengePayload !== 'object') {
    return {
      ok: false,
      status: 400,
      error: 'Verifikasi tantangan keamanan wajib diselesaikan sebelum melanjutkan.'
    };
  }

  const ip = getClientIp(req);
  const verification = verifyChallenge({
    challengeId: challengePayload.challengeId,
    nonce: challengePayload.nonce,
    signature: challengePayload.signature,
    purpose,
    ip
  });

  if (!verification.valid) {
    return {
      ok: false,
      status: 400,
      error: verification.error || 'Verifikasi tantangan keamanan gagal.'
    };
  }

  return { ok: true };
}

function buildDpdUserSessionPayload(acc) {
  return {
    username: acc.username,
    name: `DPD WALUBI ${acc.province}`,
    role: 'Pengurus DPD',
    email: acc.email,
    avatar: '/logos/walubi-icon.png',
    dpdId: acc.id,
    dpdProvince: acc.province,
    location: acc.location,
    leader: acc.leader,
    instagram: acc.instagram,
    officeAddress: acc.address,
    status: acc.status,
    canPublishDirectly: true,
    canExportReports: false,
    loginTime: new Date().toISOString()
  };
}

function buildMajelisUserSessionPayload(m) {
  return {
    username: m.username,
    name: m.name,
    role: 'Pengurus Majelis',
    email: m.email,
    avatar: m.logo || '/logos/walubi-icon.png',
    majelisId: m.id,
    majelisCode: m.code,
    majelisName: m.name,
    tradition: m.tradition,
    instagram: m.instagram,
    leader: m.leader,
    secretary: m.secretary,
    address: m.address,
    phone: m.phone,
    status: m.status,
    rules: {
      canPublishNews: m.canPublishNews !== false,
      canEditProfile: m.canEditProfile !== false,
      canManageAspirations: m.canManageAspirations !== false,
      canAccessGlobalAdmin: false
    },
    canPublishDirectly: true,
    canExportReports: false,
    loginTime: new Date().toISOString()
  };
}

/**
 * Membuat router autentikasi, pengelolaan akun pusat/DPD/Majelis, RBAC, dan revokasi sesi.
 */
export function createAuthRoutes(ctx) {
  const router = express.Router();
  const { logActivity, getClientIp, limiters } = ctx;

  // Inisialisasi staff_accounts aman di latar belakang saat router dipasang
  ensureStaffAccountsInitialized();

  // -------------------------------------------------------------
  // LOCAL SECURITY CHALLENGE & TURNSTILE CONFIG
  // -------------------------------------------------------------
  router.get('/api/security/challenge', (req, res) => {
    const rawPurpose = String(req.query?.purpose || 'login').trim().toLowerCase();
    const purpose = rawPurpose === 'aspirasi' ? 'aspirasi' : 'login';
    const cfg = getSafeTurnstileConfig();
    const ip = getClientIp(req);
    const challenge = createChallenge({
      purpose,
      difficulty: cfg.difficulty,
      ip
    });

    res.json({
      success: true,
      data: challenge
    });
  });

  router.get('/api/turnstile-config', (req, res) => {
    res.json({
      success: true,
      data: getSafeTurnstileConfig()
    });
  });

  router.get('/api/admin/turnstile-config', requireAdminAuth, (req, res) => {
    res.json({
      success: true,
      data: getSafeTurnstileConfig()
    });
  });

  router.put('/api/admin/turnstile-config', requireStrictSuperAdmin, async (req, res) => {
    const body = req.body || {};
    const current = getSafeTurnstileConfig();
    const updated = {
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : current.enabled,
      mode: ['interactive', 'managed', 'invisible'].includes(body.mode) ? body.mode : current.mode,
      difficulty: body.difficulty === 'strict' ? 'strict' : (body.difficulty === 'normal' ? 'normal' : current.difficulty),
      protectLogin: body.protectLogin !== undefined ? Boolean(body.protectLogin) : current.protectLogin,
      protectAspirasi: body.protectAspirasi !== undefined ? Boolean(body.protectAspirasi) : current.protectAspirasi,
      updatedAt: new Date().toISOString()
    };

    writeCollection('turnstile_config', updated);
    await logActivity(
      req.user?.id || 1,
      req.user?.username || 'Admin',
      'UPDATE_TURNSTILE_CONFIG',
      'SETTINGS',
      'SECURITY_CHALLENGE',
      `Memperbarui proteksi tantangan keamanan lokal (enabled=${updated.enabled}, difficulty=${updated.difficulty})`,
      req
    );

    res.json({
      success: true,
      message: 'Konfigurasi perlindungan tantangan keamanan lokal berhasil disimpan.',
      data: getSafeTurnstileConfig()
    });
  });

  // -------------------------------------------------------------
  // SECURE AUTHENTICATION (RBAC with Scrypt Hash + tokenVersion)
  // -------------------------------------------------------------
  router.post('/api/auth/login', limiters.loginLimiter, async (req, res) => {
    const challengeCheck = enforceTurnstileChallenge(req, 'login', getClientIp);
    if (!challengeCheck.ok) {
      return res.status(challengeCheck.status).json({
        success: false,
        error: challengeCheck.error
      });
    }

    const { username, password } = req.body || {};
    const u = (username || '').trim().toLowerCase();
    const p = (password || '').trim();

    if (!u || !p) {
      return res.status(400).json({
        success: false,
        error: 'Nama pengguna dan kata sandi wajib diisi.'
      });
    }

    // 1. Periksa Akun Inti (Super Administrator, KCBI, Kontributor)
    const adminCreds = readCollection('admin_credentials', {}, true);

    if (ADMIN_USER_ALIASES.includes(u)) {
      const adminRecord = adminCreds['admin'] || {};
      const isMatch = Boolean(adminRecord.passwordHash) && verifyPassword(p, adminRecord.passwordHash);
      if (isMatch) {
        const tokenVersion = Number(adminRecord.tokenVersion || 1);
        const now = new Date().toISOString();
        adminCreds['admin'] = { ...adminRecord, lastLogin: now, tokenVersion };
        writeCollection('admin_credentials', adminCreds);

        const user = {
          username: 'admin',
          name: adminRecord.name || 'Administrator DPP WALUBI',
          role: 'Super Administrator',
          email: adminRecord.email || 'dppwalubi@gmail.com',
          avatar: adminRecord.avatar || '/logos/walubi-icon.png',
          canPublishDirectly: true,
          canExportReports: true,
          loginTime: now
        };
        const token = signToken({
          username: 'admin',
          role: user.role,
          name: user.name,
          coreKey: 'admin',
          tokenVersion
        });
        setAuthCookie(res, token);
        await logActivity(1, u, 'LOGIN', 'USER', '1', 'Login Super Administrator terverifikasi', req);
        return res.json({ success: true, user, token });
      }
    }

    const kcbiRec = adminCreds['kcbi'];
    if (
      KCBI_USER_ALIASES.includes(u) ||
      (kcbiRec && (kcbiRec.username?.toLowerCase() === u || kcbiRec.email?.toLowerCase() === u))
    ) {
      const kcbiRecord = kcbiRec || {};
      if (String(kcbiRecord.status || 'active').toLowerCase() === 'inactive') {
        return res.status(403).json({ success: false, error: 'Akun KCBI ini sedang dinonaktifkan oleh Super Administrator.' });
      }
      const isMatch = Boolean(kcbiRecord.passwordHash) && verifyPassword(p, kcbiRecord.passwordHash);
      if (isMatch) {
        const tokenVersion = Number(kcbiRecord.tokenVersion || 1);
        const now = new Date().toISOString();
        adminCreds['kcbi'] = { ...kcbiRecord, lastLogin: now, tokenVersion };
        writeCollection('admin_credentials', adminCreds);

        const user = {
          username: 'kcbi',
          name: kcbiRecord.name || 'DPP KCBI (Keluarga Cendekiawan Buddhis Indonesia)',
          role: kcbiRecord.role || 'Pengurus KCBI',
          email: kcbiRecord.email || 'sekretariat@kcbi.walubi.or.id',
          avatar: kcbiRecord.avatar || '/logos/walubi-icon.png',
          organization: 'Keluarga Cendekiawan Buddhis Indonesia (KCBI)',
          canPublishDirectly: true,
          canExportReports: false,
          loginTime: now
        };
        const token = signToken({
          username: 'kcbi',
          role: user.role,
          name: user.name,
          organization: user.organization,
          coreKey: 'kcbi',
          tokenVersion
        });
        setAuthCookie(res, token);
        await logActivity(10, 'kcbi', 'LOGIN', 'USER', 'kcbi', 'Login Akun DPP KCBI terverifikasi', req);
        return res.json({ success: true, user, token });
      }
    }

    if (
      CONTRIBUTOR_USER_ALIASES.includes(u) ||
      (adminCreds['kontributor'] &&
        (adminCreds['kontributor'].username?.toLowerCase() === u ||
          adminCreds['kontributor'].email?.toLowerCase() === u))
    ) {
      const contRecord = adminCreds['kontributor'] || {};
      if (String(contRecord.status || 'active').toLowerCase() === 'inactive') {
        return res.status(403).json({ success: false, error: 'Akun Kontributor ini sedang dinonaktifkan oleh Super Administrator.' });
      }
      const isMatch = Boolean(contRecord.passwordHash) && verifyPassword(p, contRecord.passwordHash);
      if (isMatch) {
        const tokenVersion = Number(contRecord.tokenVersion || 1);
        const now = new Date().toISOString();
        adminCreds['kontributor'] = { ...contRecord, lastLogin: now, tokenVersion };
        writeCollection('admin_credentials', adminCreds);

        const user = {
          username: 'kontributor',
          name: contRecord.name || 'Kontributor Berita WALUBI',
          role: contRecord.role || 'Kontributor Berita',
          email: contRecord.email || 'kontributor@walubi.or.id',
          avatar: contRecord.avatar || '/logos/walubi-icon.png',
          canPublishDirectly: false,
          canExportReports: false,
          loginTime: now
        };
        const token = signToken({
          username: 'kontributor',
          role: user.role,
          name: user.name,
          coreKey: 'kontributor',
          tokenVersion
        });
        setAuthCookie(res, token);
        await logActivity(2, u, 'LOGIN', 'USER', '2', 'Login Kontributor Berita terverifikasi', req);
        return res.json({ success: true, user, token });
      }
    }

    // 1c. Periksa Akun Staf Terdaftar (staff_accounts)
    const staffList = ensureStaffAccountsInitialized();
    const matchedStaffIdx = staffList.findIndex(
      (s) =>
        (s.username && s.username.toLowerCase() === u) ||
        (s.email && s.email.toLowerCase() === u)
    );
    if (matchedStaffIdx >= 0) {
      const staff = staffList[matchedStaffIdx];
      if (String(staff.status || 'active').toLowerCase() === 'inactive') {
        return res.status(403).json({ success: false, error: 'Akun staf ini dinonaktifkan oleh Super Administrator.' });
      }
      const isMatch = Boolean(staff.passwordHash) && verifyPassword(p, staff.passwordHash);
      if (isMatch) {
        const tokenVersion = Number(staff.tokenVersion || 1);
        const now = new Date().toISOString();
        staffList[matchedStaffIdx] = { ...staff, lastLogin: now, tokenVersion };
        writeCollection('staff_accounts', staffList);

        const user = {
          id: staff.id,
          username: staff.username,
          name: staff.name,
          role: staff.role || 'Administrator',
          email: staff.email || '',
          scope: staff.scope || 'Pusat (Nasional)',
          avatar: staff.avatar || '/logos/walubi-icon.png',
          canPublishDirectly: staff.role !== 'Kontributor Berita',
          canExportReports: staff.role === 'Super Administrator',
          loginTime: now
        };
        const token = signToken({
          staffId: staff.id,
          accountType: 'staff',
          username: staff.username,
          role: user.role,
          name: user.name,
          tokenVersion
        });
        setAuthCookie(res, token);
        await logActivity(staff.id, staff.username, 'LOGIN', 'STAFF_USER', String(staff.id), `Login Staf (${user.role}) terverifikasi`, req);
        return res.json({ success: true, user, token });
      }
    }

    // 2. Periksa Akun DPD WALUBI
    const dpdMap = readCollection('dpd_accounts', {}, true);
    const matchedDpdKey = Object.keys(dpdMap).find((k) => {
      const acc = dpdMap[k];
      return (
        (acc.username && acc.username.toLowerCase() === u) ||
        (acc.email && acc.email.toLowerCase() === u) ||
        `dpd_${acc.id}`.toLowerCase() === u ||
        (acc.id && acc.id.toLowerCase() === u) ||
        (acc.province && acc.province.toLowerCase() === u.replace(/^dpd\s*/i, '').trim().toLowerCase())
      );
    });

    if (matchedDpdKey) {
      const acc = dpdMap[matchedDpdKey];
      if (acc.status && acc.status.toLowerCase().includes('nonaktif')) {
        return res.status(403).json({ success: false, error: 'Akun DPD ini dinonaktifkan oleh Administrator.' });
      }
      const isMatch = Boolean(acc.passwordHash) && verifyPassword(p, acc.passwordHash);
      if (isMatch) {
        const tokenVersion = Number(acc.tokenVersion || 1);
        const now = new Date().toISOString();
        dpdMap[matchedDpdKey] = { ...acc, lastLogin: now, tokenVersion };
        writeCollection('dpd_accounts', dpdMap);

        const user = buildDpdUserSessionPayload(acc);
        const token = signToken({
          username: acc.username,
          role: user.role,
          name: user.name,
          dpdId: acc.id,
          dpdProvince: acc.province,
          tokenVersion
        });
        setAuthCookie(res, token);
        await logActivity(3, acc.username, 'LOGIN', 'USER', acc.id, `Login Pengurus DPD ${acc.province} berhasil`, req);
        return res.json({ success: true, user, token });
      }
    }

    // 3. Periksa Akun 14 Majelis Anggota WALUBI
    const majelisMap = readCollection('majelis_accounts', {}, true);
    const matchedMajelisKey = Object.keys(majelisMap).find((k) => {
      const m = majelisMap[k];
      const cleanCode = (m.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const cleanUsername = (m.username || '').toLowerCase();
      const cleanEmail = (m.email || '').toLowerCase();
      const cleanName = (m.name || '').toLowerCase();
      return (
        cleanUsername === u ||
        cleanEmail === u ||
        cleanCode === u.replace(/^majelis_?/i, '') ||
        `majelis_${cleanCode}` === u ||
        cleanName === u ||
        (m.instagram && m.instagram.toLowerCase().replace('@', '') === u)
      );
    });

    if (matchedMajelisKey) {
      const m = majelisMap[matchedMajelisKey];
      if (m.status && m.status.toLowerCase().includes('nonaktif')) {
        return res.status(403).json({ success: false, error: 'Akun Majelis ini dinonaktifkan oleh Administrator.' });
      }
      const isMatch = Boolean(m.passwordHash) && verifyPassword(p, m.passwordHash);
      if (isMatch) {
        const tokenVersion = Number(m.tokenVersion || 1);
        const now = new Date().toISOString();
        majelisMap[matchedMajelisKey] = { ...m, lastLogin: now, tokenVersion };
        writeCollection('majelis_accounts', majelisMap);

        const user = buildMajelisUserSessionPayload(m);
        const token = signToken({
          username: m.username,
          role: user.role,
          name: user.name,
          majelisId: m.id,
          majelisCode: m.code,
          tokenVersion
        });
        setAuthCookie(res, token);
        await logActivity(4, m.username, 'LOGIN', 'USER', m.id, `Login Pengurus Majelis ${m.name} berhasil`, req);
        return res.json({ success: true, user, token });
      }
    }

    return res.status(401).json({
      success: false,
      error: 'Nama pengguna atau kata sandi tidak valid. Silakan periksa kembali.'
    });
  });

  router.post('/api/auth/logout', (req, res) => {
    clearAuthCookie(res);
    res.json({ success: true, message: 'Sesi berhasil diakhiri.' });
  });

  router.get('/api/auth/me', (req, res) => {
    const cookies = parseCookies(req);
    let token = cookies['walubi_auth_token'];
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.substring(7).trim();
    }
    if (!token) {
      return res.status(401).json({ authenticated: false, error: 'Belum login' });
    }
    const decoded = verifyToken(token);
    if (!decoded) {
      clearAuthCookie(res);
      return res.status(401).json({ authenticated: false, error: 'Sesi kedaluwarsa' });
    }
    const sessionCheck = verifyTokenAgainstAccount(decoded);
    if (!sessionCheck.valid) {
      clearAuthCookie(res);
      return res.status(401).json({ authenticated: false, error: 'Sesi telah dicabut atau akun tidak aktif' });
    }
    res.json({ authenticated: true, user: decoded });
  });

  // -------------------------------------------------------------
  // SELF-SERVICE CHANGE PASSWORD (ALL AUTHENTICATED ROLES)
  // -------------------------------------------------------------
  router.post('/api/auth/change-password', requireAdminAuth, async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || typeof currentPassword !== 'string') {
      return res.status(400).json({ success: false, error: 'Kata sandi saat ini wajib diisi.' });
    }
    if (!newPassword || typeof newPassword !== 'string' || newPassword.trim().length < 6) {
      return res.status(400).json({ success: false, error: 'Kata sandi baru minimal 6 karakter.' });
    }

    const nextPass = newPassword.trim();
    const role = req.user?.role;
    const now = new Date().toISOString();

    if (role === 'Pengurus DPD') {
      const dpdMap = readCollection('dpd_accounts', {}, true);
      const key = Object.keys(dpdMap).find(
        (k) =>
          (req.user.dpdId && String(dpdMap[k].id) === String(req.user.dpdId)) ||
          String(dpdMap[k].username || '').toLowerCase() === String(req.user.username || '').toLowerCase()
      );
      if (!key || !verifyPassword(currentPassword, dpdMap[key].passwordHash)) {
        return res.status(400).json({ success: false, error: 'Kata sandi saat ini tidak cocok.' });
      }
      const nextVersion = Number(dpdMap[key].tokenVersion || 1) + 1;
      const updatedRec = { ...dpdMap[key], passwordHash: hashPassword(nextPass), tokenVersion: nextVersion, passwordUpdatedAt: now, updatedAt: now };
      delete updatedRec.password;
      dpdMap[key] = updatedRec;
      writeCollection('dpd_accounts', dpdMap);

      const newToken = signToken({
        username: updatedRec.username,
        role,
        name: req.user.name,
        dpdId: updatedRec.id,
        dpdProvince: updatedRec.province,
        tokenVersion: nextVersion
      });
      setAuthCookie(res, newToken);
      await logActivity(req.user.dpdId || 3, updatedRec.username, 'CHANGE_OWN_PASSWORD', 'USER', String(updatedRec.id), 'Pengurus DPD memperbarui kata sandi akun sendiri', req);
      return res.json({ success: true, message: 'Kata sandi berhasil diperbarui. Sesi perangkat lain telah dicabut.' });
    }

    if (role === 'Pengurus Majelis') {
      const majMap = readCollection('majelis_accounts', {}, true);
      const key = Object.keys(majMap).find(
        (k) =>
          (req.user.majelisId && String(majMap[k].id) === String(req.user.majelisId)) ||
          String(majMap[k].username || '').toLowerCase() === String(req.user.username || '').toLowerCase()
      );
      if (!key || !verifyPassword(currentPassword, majMap[key].passwordHash)) {
        return res.status(400).json({ success: false, error: 'Kata sandi saat ini tidak cocok.' });
      }
      const nextVersion = Number(majMap[key].tokenVersion || 1) + 1;
      const updatedRec = { ...majMap[key], passwordHash: hashPassword(nextPass), tokenVersion: nextVersion, passwordUpdatedAt: now, updatedAt: now };
      delete updatedRec.password;
      majMap[key] = updatedRec;
      writeCollection('majelis_accounts', majMap);

      const newToken = signToken({
        username: updatedRec.username,
        role,
        name: req.user.name,
        majelisId: updatedRec.id,
        majelisCode: updatedRec.code,
        tokenVersion: nextVersion
      });
      setAuthCookie(res, newToken);
      await logActivity(req.user.majelisId || 4, updatedRec.username, 'CHANGE_OWN_PASSWORD', 'USER', String(updatedRec.id), 'Pengurus Majelis memperbarui kata sandi akun sendiri', req);
      return res.json({ success: true, message: 'Kata sandi berhasil diperbarui. Sesi perangkat lain telah dicabut.' });
    }

    const found = findStaffOrCoreRecord(req.user);
    if (!found || !verifyPassword(currentPassword, found.record.passwordHash)) {
      return res.status(400).json({ success: false, error: 'Kata sandi saat ini tidak cocok.' });
    }

    if (found.source === 'core') {
      const adminCreds = readCollection('admin_credentials', {}, true);
      const nextVersion = Number(found.record.tokenVersion || 1) + 1;
      adminCreds[found.coreKey] = {
        ...found.record,
        passwordHash: hashPassword(nextPass),
        tokenVersion: nextVersion,
        passwordUpdatedAt: now,
        updatedAt: now
      };
      writeCollection('admin_credentials', adminCreds);

      const newToken = signToken({
        username: req.user.username,
        role: req.user.role,
        name: req.user.name,
        coreKey: found.coreKey,
        ...(req.user.organization ? { organization: req.user.organization } : {}),
        tokenVersion: nextVersion
      });
      setAuthCookie(res, newToken);
      await logActivity(1, req.user.username, 'CHANGE_OWN_PASSWORD', 'USER', found.coreKey, `Akun ${req.user.role} memperbarui kata sandi`, req);
      return res.json({ success: true, message: 'Kata sandi berhasil diperbarui. Semua sesi lama otomatis dicabut.' });
    }

    const staffList = ensureStaffAccountsInitialized();
    const idx = staffList.findIndex((s) => String(s.id) === String(found.record.id));
    if (idx === -1) {
      return res.status(404).json({ success: false, error: 'Akun staf tidak ditemukan.' });
    }
    const nextVersion = Number(staffList[idx].tokenVersion || 1) + 1;
    staffList[idx] = {
      ...staffList[idx],
      passwordHash: hashPassword(nextPass),
      tokenVersion: nextVersion,
      passwordUpdatedAt: now,
      updatedAt: now
    };
    writeCollection('staff_accounts', staffList);

    const newToken = signToken({
      staffId: staffList[idx].id,
      accountType: 'staff',
      username: staffList[idx].username,
      role: staffList[idx].role,
      name: staffList[idx].name,
      tokenVersion: nextVersion
    });
    setAuthCookie(res, newToken);
    await logActivity(staffList[idx].id, staffList[idx].username, 'CHANGE_OWN_PASSWORD', 'STAFF_USER', String(staffList[idx].id), 'Staf memperbarui kata sandi akun sendiri', req);
    return res.json({ success: true, message: 'Kata sandi berhasil diperbarui. Sesi lama telah dicabut.' });
  });

  // -------------------------------------------------------------
  // SUPER ADMIN: ROLE PERMISSIONS & STAFF ACCOUNTS MANAGEMENT
  // -------------------------------------------------------------
  router.get('/api/admin/role-permissions', requireAdminAuth, (req, res) => {
    const perms = readCollection('role_permissions', null, true);
    res.json({ success: true, data: perms });
  });

  router.put('/api/admin/role-permissions', requireStrictSuperAdmin, async (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ success: false, error: 'Format matriks izin peran tidak valid.' });
    }
    writeCollection('role_permissions', body);
    await logActivity(1, req.user.username, 'UPDATE_ROLE_PERMISSIONS', 'RBAC', 'MATRIX', 'Memperbarui matriks hak akses RBAC per modul', req);
    res.json({ success: true, message: 'Matriks hak akses berhasil disimpan ke server.', data: body });
  });

  router.get('/api/admin/staff-accounts', requireStrictSuperAdmin, (req, res) => {
    const list = getAllSanitizedStaffAccounts();
    res.json({ success: true, count: list.length, data: list });
  });

  router.post('/api/admin/staff-accounts', requireStrictSuperAdmin, async (req, res) => {
    const { name, username, email, role, scope, password } = req.body || {};
    const cleanUsername = String(username || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    if (!name || !String(name).trim() || !cleanUsername) {
      return res.status(400).json({ success: false, error: 'Nama lengkap dan username wajib diisi.' });
    }
    if (
      ADMIN_USER_ALIASES.includes(cleanUsername) ||
      KCBI_USER_ALIASES.includes(cleanUsername) ||
      CONTRIBUTOR_USER_ALIASES.includes(cleanUsername)
    ) {
      return res.status(409).json({ success: false, error: `Username "${cleanUsername}" dicadangkan untuk akun inti sistem.` });
    }
    if (role === 'Super Administrator') {
      return res.status(403).json({ success: false, error: 'Tidak diperbolehkan membuat akun root Super Administrator tambahan dari API.' });
    }

    const staffList = ensureStaffAccountsInitialized();
    if (staffList.some((s) => String(s.username || '').toLowerCase() === cleanUsername)) {
      return res.status(409).json({ success: false, error: `Username "${cleanUsername}" sudah terdaftar.` });
    }

    const initialPassword =
      password && String(password).trim().length >= 6
        ? String(password).trim()
        : generateStrongRandomPassword(10);
    const now = new Date().toISOString();
    const newStaff = {
      id: `usr-${Date.now()}`,
      name: String(name).trim(),
      username: cleanUsername,
      email: String(email || '').trim(),
      role: String(role || 'Kontributor Berita'),
      scope: String(scope || 'Pusat (Nasional)').trim(),
      status: 'active',
      avatar: '',
      passwordHash: hashPassword(initialPassword),
      tokenVersion: 1,
      createdAt: now,
      passwordUpdatedAt: now,
      lastLogin: null
    };

    const nextList = [newStaff, ...staffList];
    writeCollection('staff_accounts', nextList);
    await logActivity(1, req.user.username, 'CREATE_STAFF_ACCOUNT', 'STAFF_USER', newStaff.id, `Mendaftarkan akun staf @${newStaff.username} (${newStaff.role})`, req);

    res.status(201).json({
      success: true,
      message: `Akun staf "${newStaff.name}" berhasil dibuat.`,
      data: sanitizeStaffRecord(newStaff),
      temporaryPassword: initialPassword
    });
  });

  router.put('/api/admin/staff-accounts/:id', requireStrictSuperAdmin, async (req, res) => {
    const { id } = req.params;
    const { name, email, role, scope, status } = req.body || {};
    const now = new Date().toISOString();

    // Cek akun inti
    const coreKeyMap = { 'usr-1': 'admin', 'usr-kcbi': 'kcbi', 'usr-6': 'kontributor' };
    const coreKey = coreKeyMap[id];
    if (coreKey) {
      const adminCreds = readCollection('admin_credentials', {}, true);
      const rec = adminCreds[coreKey] || {};
      if (coreKey === 'admin') {
        if (status && status !== 'active') {
          return res.status(400).json({ success: false, error: 'Akun Super Administrator utama tidak dapat dinonaktifkan.' });
        }
        if (role && role !== 'Super Administrator') {
          return res.status(400).json({ success: false, error: 'Peran Super Administrator utama tidak dapat diturunkan.' });
        }
      }
      const statusChangedToInactive = status === 'inactive' && rec.status !== 'inactive';
      const roleChanged = Boolean(role && role !== rec.role);
      const nextVersion = Number(rec.tokenVersion || 1) + (statusChangedToInactive || roleChanged ? 1 : 0);

      adminCreds[coreKey] = {
        ...rec,
        ...(name !== undefined ? { name: String(name).trim() } : {}),
        ...(email !== undefined ? { email: String(email).trim() } : {}),
        ...(scope !== undefined ? { scope: String(scope).trim() } : {}),
        ...(role !== undefined && coreKey !== 'admin' ? { role } : {}),
        ...(status !== undefined && coreKey !== 'admin' ? { status: status === 'inactive' ? 'inactive' : 'active' } : {}),
        tokenVersion: nextVersion,
        updatedAt: now
      };
      writeCollection('admin_credentials', adminCreds);
      await logActivity(1, req.user.username, 'UPDATE_STAFF_ACCOUNT', 'USER', coreKey, `Memperbarui akun inti ${coreKey}`, req);
      const updated = getAllSanitizedStaffAccounts().find((a) => a.id === id);
      return res.json({ success: true, data: updated });
    }

    const staffList = ensureStaffAccountsInitialized();
    const idx = staffList.findIndex((s) => String(s.id) === String(id));
    if (idx === -1) {
      return res.status(404).json({ success: false, error: 'Akun staf tidak ditemukan.' });
    }

    const prev = staffList[idx];
    if (role === 'Super Administrator') {
      return res.status(403).json({ success: false, error: 'Peran Super Administrator tidak dapat ditetapkan ke akun staf.' });
    }
    const statusChangedToInactive = status === 'inactive' && prev.status !== 'inactive';
    const roleChanged = Boolean(role && role !== prev.role);
    const nextVersion = Number(prev.tokenVersion || 1) + (statusChangedToInactive || roleChanged ? 1 : 0);

    staffList[idx] = {
      ...prev,
      ...(name !== undefined ? { name: String(name).trim() } : {}),
      ...(email !== undefined ? { email: String(email).trim() } : {}),
      ...(role !== undefined ? { role } : {}),
      ...(scope !== undefined ? { scope: String(scope).trim() } : {}),
      ...(status !== undefined ? { status: status === 'inactive' ? 'inactive' : 'active' } : {}),
      tokenVersion: nextVersion,
      updatedAt: now
    };
    writeCollection('staff_accounts', staffList);
    await logActivity(1, req.user.username, 'UPDATE_STAFF_ACCOUNT', 'STAFF_USER', String(id), `Memperbarui akun staf @${staffList[idx].username}`, req);

    res.json({ success: true, data: sanitizeStaffRecord({ ...staffList[idx], isRoot: false }) });
  });

  router.post('/api/admin/staff-accounts/:id/reset-password', requireStrictSuperAdmin, async (req, res) => {
    const { id } = req.params;
    const rawPwd = req.body?.newPassword;
    if (rawPwd !== undefined && rawPwd !== '' && String(rawPwd).trim().length < 6) {
      return res.status(400).json({ success: false, error: 'Kata sandi baru minimal 6 karakter.' });
    }
    const nextPassword = rawPwd && String(rawPwd).trim().length >= 6
      ? String(rawPwd).trim()
      : generateStrongRandomPassword(10);
    const now = new Date().toISOString();

    const coreKeyMap = { 'usr-1': 'admin', 'usr-kcbi': 'kcbi', 'usr-6': 'kontributor' };
    const coreKey = coreKeyMap[id];
    if (coreKey) {
      const adminCreds = readCollection('admin_credentials', {}, true);
      const rec = adminCreds[coreKey] || {};
      const nextVersion = Number(rec.tokenVersion || 1) + 1;
      adminCreds[coreKey] = {
        ...rec,
        passwordHash: hashPassword(nextPassword),
        tokenVersion: nextVersion,
        passwordUpdatedAt: now,
        updatedAt: now
      };
      writeCollection('admin_credentials', adminCreds);

      // Jika Super Admin me-reset password dirinya sendiri, perbarui cookie sesi aktifnya
      if (coreKey === 'admin') {
        const refreshed = signToken({
          username: 'admin',
          role: 'Super Administrator',
          name: rec.name || req.user.name,
          coreKey: 'admin',
          tokenVersion: nextVersion
        });
        setAuthCookie(res, refreshed);
      }

      await logActivity(1, req.user.username, 'RESET_STAFF_PASSWORD', 'USER', coreKey, `Super Admin me-reset kata sandi akun ${coreKey}`, req);
      return res.json({
        success: true,
        message: 'Kata sandi berhasil diperbarui dan sesi lama dicabut.',
        temporaryPassword: nextPassword,
        data: getAllSanitizedStaffAccounts().find((a) => a.id === id)
      });
    }

    const staffList = ensureStaffAccountsInitialized();
    const idx = staffList.findIndex((s) => String(s.id) === String(id));
    if (idx === -1) {
      return res.status(404).json({ success: false, error: 'Akun staf tidak ditemukan.' });
    }

    const nextVersion = Number(staffList[idx].tokenVersion || 1) + 1;
    staffList[idx] = {
      ...staffList[idx],
      passwordHash: hashPassword(nextPassword),
      tokenVersion: nextVersion,
      passwordUpdatedAt: now,
      updatedAt: now
    };
    writeCollection('staff_accounts', staffList);
    await logActivity(1, req.user.username, 'RESET_STAFF_PASSWORD', 'STAFF_USER', String(id), `Super Admin me-reset kata sandi @${staffList[idx].username}`, req);

    res.json({
      success: true,
      message: 'Kata sandi akun staf berhasil di-reset dan sesi lama dicabut.',
      temporaryPassword: nextPassword,
      data: sanitizeStaffRecord({ ...staffList[idx], isRoot: false })
    });
  });

  router.delete('/api/admin/staff-accounts/:id', requireStrictSuperAdmin, async (req, res) => {
    const { id } = req.params;
    if (id === 'usr-1' || id === 'usr-kcbi' || id === 'usr-6') {
      return res.status(400).json({ success: false, error: 'Akun inti sistem (Super Admin / KCBI / Kontributor) tidak dapat dihapus; gunakan status Nonaktif bila diperlukan.' });
    }

    const staffList = ensureStaffAccountsInitialized();
    const target = staffList.find((s) => String(s.id) === String(id));
    if (!target) {
      return res.status(404).json({ success: false, error: 'Akun staf tidak ditemukan.' });
    }

    const nextList = staffList.filter((s) => String(s.id) !== String(id));
    writeCollection('staff_accounts', nextList);
    await logActivity(1, req.user.username, 'DELETE_STAFF_ACCOUNT', 'STAFF_USER', String(id), `Menghapus akun staf @${target.username}`, req);
    res.json({ success: true, message: `Akun staf "${target.name}" berhasil dihapus.` });
  });

  // -------------------------------------------------------------
  // SUPER ADMIN: DPD ACCOUNTS FULL CRUD & PASSWORD RESET
  // -------------------------------------------------------------
  router.get('/api/admin/dpd-accounts', requireStrictSuperAdmin, (req, res) => {
    const accountsMap = readCollection('dpd_accounts', {}, true);
    const list = Object.values(accountsMap || {}).map(sanitizeDpdAccount);
    res.json({ success: true, count: list.length, data: list });
  });

  router.post('/api/admin/dpd-accounts', requireStrictSuperAdmin, async (req, res) => {
    const body = req.body || {};
    const province = String(body.province || '').trim();
    const rawUsername = String(body.username || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    if (!province || !rawUsername) {
      return res.status(400).json({ success: false, error: 'Nama provinsi dan username DPD wajib diisi.' });
    }

    const accounts = readCollection('dpd_accounts', {}, true);
    const id = String(body.id || province.toLowerCase().replace(/[^a-z0-9]/g, '')).trim();
    const initialPassword =
      body.password && String(body.password).trim().length >= 6
        ? String(body.password).trim()
        : generateStrongRandomPassword(10);
    const now = new Date().toISOString();

    const record = {
      ...(accounts[id] || {}),
      id,
      province,
      location: String(body.location || 'Ibukota Provinsi').trim(),
      leader: String(body.leader || 'Pimpinan DPD').trim(),
      address: String(body.address || '').trim(),
      instagram: String(body.instagram || `@walubi.${id}`).trim(),
      username: rawUsername,
      email: String(body.email || `dpd.${id}@walubi.or.id`).trim(),
      status: body.status || 'Aktif',
      passwordHash: accounts[id]?.passwordHash && !body.password ? accounts[id].passwordHash : hashPassword(initialPassword),
      tokenVersion: Number(accounts[id]?.tokenVersion || 1),
      passwordUpdatedAt: now,
      updatedAt: now
    };
    delete record.password;
    accounts[id] = record;
    writeCollection('dpd_accounts', accounts);

    await logActivity(1, req.user.username, 'UPSERT_DPD_ACCOUNT', 'DPD_ACCOUNT', id, `Menyimpan akun DPD ${province} (@${rawUsername})`, req);
    res.status(201).json({
      success: true,
      data: sanitizeDpdAccount(record),
      ...(body.password || !accounts[id]?.passwordHash ? { temporaryPassword: initialPassword } : {})
    });
  });

  router.put('/api/admin/dpd-accounts/:id', requireStrictSuperAdmin, async (req, res) => {
    const { id } = req.params;
    const body = req.body || {};
    const accounts = readCollection('dpd_accounts', {}, true);
    const key = Object.keys(accounts).find((k) => k === id || String(accounts[k].id) === String(id));
    if (!key) {
      return res.status(404).json({ success: false, error: 'Akun DPD tidak ditemukan.' });
    }

    const prev = accounts[key];
    const nextStatus = body.status !== undefined ? body.status : prev.status;
    const becomingInactive = String(nextStatus || '').toLowerCase().includes('nonaktif') && !String(prev.status || '').toLowerCase().includes('nonaktif');
    const usernameChanged = body.username && body.username.trim().toLowerCase() !== String(prev.username || '').toLowerCase();
    const nextVersion = Number(prev.tokenVersion || 1) + (becomingInactive || usernameChanged ? 1 : 0);

    const updated = {
      ...prev,
      ...(body.province !== undefined ? { province: String(body.province).trim() } : {}),
      ...(body.location !== undefined ? { location: String(body.location).trim() } : {}),
      ...(body.leader !== undefined ? { leader: String(body.leader).trim() } : {}),
      ...(body.address !== undefined ? { address: String(body.address).trim() } : {}),
      ...(body.instagram !== undefined ? { instagram: String(body.instagram).trim() } : {}),
      ...(body.email !== undefined ? { email: String(body.email).trim() } : {}),
      ...(body.username !== undefined ? { username: String(body.username).trim().toLowerCase() } : {}),
      status: nextStatus,
      tokenVersion: nextVersion,
      updatedAt: new Date().toISOString()
    };
    delete updated.password;
    accounts[key] = updated;
    writeCollection('dpd_accounts', accounts);

    await logActivity(1, req.user.username, 'UPDATE_DPD_ACCOUNT', 'DPD_ACCOUNT', key, `Memperbarui akun DPD ${updated.province}`, req);
    res.json({ success: true, data: sanitizeDpdAccount(updated) });
  });

  router.delete('/api/admin/dpd-accounts/:id', requireStrictSuperAdmin, async (req, res) => {
    const { id } = req.params;
    const accounts = readCollection('dpd_accounts', {}, true);
    const key = Object.keys(accounts).find((k) => k === id || String(accounts[k].id) === String(id));
    if (!key) {
      return res.status(404).json({ success: false, error: 'Akun DPD tidak ditemukan.' });
    }
    const deletedName = accounts[key].province || key;
    delete accounts[key];
    writeCollection('dpd_accounts', accounts);
    await logActivity(1, req.user.username, 'DELETE_DPD_ACCOUNT', 'DPD_ACCOUNT', key, `Menghapus akun DPD ${deletedName}`, req);
    res.json({ success: true, message: `Akun DPD ${deletedName} berhasil dihapus.` });
  });

  // -------------------------------------------------------------
  // SUPER ADMIN: MAJELIS ACCOUNTS FULL CRUD & PASSWORD RESET
  // -------------------------------------------------------------
  router.get('/api/admin/majelis-accounts', requireStrictSuperAdmin, (req, res) => {
    const accountsMap = readCollection('majelis_accounts', {}, true);
    const list = Object.values(accountsMap || {}).map(sanitizeMajelisAccount);
    res.json({ success: true, count: list.length, data: list });
  });

  router.post('/api/admin/majelis-accounts', requireStrictSuperAdmin, async (req, res) => {
    const body = req.body || {};
    const code = String(body.code || '').trim();
    const name = String(body.name || '').trim();
    const rawUsername = String(body.username || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    if (!code || !name || !rawUsername) {
      return res.status(400).json({ success: false, error: 'Singkatan, nama resmi, dan username Majelis wajib diisi.' });
    }

    const accounts = readCollection('majelis_accounts', {}, true);
    const id = String(body.id || code.toLowerCase().replace(/[^a-z0-9]/g, '')).trim();
    const initialPassword =
      body.password && String(body.password).trim().length >= 6
        ? String(body.password).trim()
        : generateStrongRandomPassword(10);
    const now = new Date().toISOString();

    const record = {
      ...(accounts[id] || {}),
      id,
      code,
      name,
      tradition: String(body.tradition || 'Theravada').trim(),
      logo: body.logo || accounts[id]?.logo || '/logos/walubi-icon.png',
      leader: String(body.leader || 'Pimpinan Majelis').trim(),
      secretary: String(body.secretary || '').trim(),
      phone: String(body.phone || '').trim(),
      address: String(body.address || '').trim(),
      instagram: String(body.instagram || `@${id}`).trim(),
      username: rawUsername,
      email: String(body.email || `sekretariat@${id}.walubi.or.id`).trim(),
      status: body.status || 'Aktif',
      canPublishNews: body.canPublishNews !== false,
      canEditProfile: body.canEditProfile !== false,
      canManageAspirations: body.canManageAspirations !== false,
      passwordHash: accounts[id]?.passwordHash && !body.password ? accounts[id].passwordHash : hashPassword(initialPassword),
      tokenVersion: Number(accounts[id]?.tokenVersion || 1),
      passwordUpdatedAt: now,
      updatedAt: now
    };
    delete record.password;
    accounts[id] = record;
    writeCollection('majelis_accounts', accounts);

    await logActivity(1, req.user.username, 'UPSERT_MAJELIS_ACCOUNT', 'MAJELIS_ACCOUNT', id, `Menyimpan akun Majelis ${code} (@${rawUsername})`, req);
    res.status(201).json({
      success: true,
      data: sanitizeMajelisAccount(record),
      temporaryPassword: initialPassword
    });
  });

  router.put('/api/admin/majelis-accounts/:id', requireStrictSuperAdmin, async (req, res) => {
    const { id } = req.params;
    const body = req.body || {};
    const accounts = readCollection('majelis_accounts', {}, true);
    const key = Object.keys(accounts).find((k) => k === id || String(accounts[k].id) === String(id));
    if (!key) {
      return res.status(404).json({ success: false, error: 'Akun Majelis tidak ditemukan.' });
    }

    const prev = accounts[key];
    const nextStatus = body.status !== undefined ? body.status : prev.status;
    const becomingInactive = String(nextStatus || '').toLowerCase().includes('nonaktif') && !String(prev.status || '').toLowerCase().includes('nonaktif');
    const usernameChanged = body.username && body.username.trim().toLowerCase() !== String(prev.username || '').toLowerCase();
    const nextVersion = Number(prev.tokenVersion || 1) + (becomingInactive || usernameChanged ? 1 : 0);

    const updated = {
      ...prev,
      ...(body.code !== undefined ? { code: String(body.code).trim() } : {}),
      ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
      ...(body.tradition !== undefined ? { tradition: String(body.tradition).trim() } : {}),
      ...(body.leader !== undefined ? { leader: String(body.leader).trim() } : {}),
      ...(body.secretary !== undefined ? { secretary: String(body.secretary).trim() } : {}),
      ...(body.email !== undefined ? { email: String(body.email).trim() } : {}),
      ...(body.phone !== undefined ? { phone: String(body.phone).trim() } : {}),
      ...(body.address !== undefined ? { address: String(body.address).trim() } : {}),
      ...(body.instagram !== undefined ? { instagram: String(body.instagram).trim() } : {}),
      ...(body.username !== undefined ? { username: String(body.username).trim().toLowerCase() } : {}),
      ...(body.canPublishNews !== undefined ? { canPublishNews: Boolean(body.canPublishNews) } : {}),
      ...(body.canEditProfile !== undefined ? { canEditProfile: Boolean(body.canEditProfile) } : {}),
      ...(body.canManageAspirations !== undefined ? { canManageAspirations: Boolean(body.canManageAspirations) } : {}),
      status: nextStatus,
      tokenVersion: nextVersion,
      updatedAt: new Date().toISOString()
    };
    delete updated.password;
    accounts[key] = updated;
    writeCollection('majelis_accounts', accounts);

    await logActivity(1, req.user.username, 'UPDATE_MAJELIS_ACCOUNT', 'MAJELIS_ACCOUNT', key, `Memperbarui akun Majelis ${updated.code}`, req);
    res.json({ success: true, data: sanitizeMajelisAccount(updated) });
  });

  router.delete('/api/admin/majelis-accounts/:id', requireStrictSuperAdmin, async (req, res) => {
    const { id } = req.params;
    const accounts = readCollection('majelis_accounts', {}, true);
    const key = Object.keys(accounts).find((k) => k === id || String(accounts[k].id) === String(id));
    if (!key) {
      return res.status(404).json({ success: false, error: 'Akun Majelis tidak ditemukan.' });
    }
    const deletedCode = accounts[key].code || key;
    delete accounts[key];
    writeCollection('majelis_accounts', accounts);
    await logActivity(1, req.user.username, 'DELETE_MAJELIS_ACCOUNT', 'MAJELIS_ACCOUNT', key, `Menghapus akun Majelis ${deletedCode}`, req);
    res.json({ success: true, message: `Akun Majelis ${deletedCode} berhasil dihapus.` });
  });

  // -------------------------------------------------------------
  // PASSWORD CHANGE (DPD & MAJELIS - Scrypt Hashed + Anti-IDOR + tokenVersion)
  // -------------------------------------------------------------
  router.post('/api/dpd/change-password', requireAdminAuth, async (req, res) => {
    const { dpdId, currentPassword, newPassword } = req.body || {};
    const targetId = String(dpdId || '').trim();
    const isSelfDpd = req.user?.role === 'Pengurus DPD' && (
      String(req.user.dpdId || '') === targetId ||
      String(req.user.username || '').toLowerCase() === `dpd_${targetId}`.toLowerCase()
    );
    if (!isAdminRole(req.user) && !isSelfDpd) {
      return res.status(403).json({ success: false, error: 'Akses ditolak. Anda hanya dapat mengubah kata sandi akun DPD Anda sendiri.' });
    }

    const accounts = readCollection('dpd_accounts', {}, true);
    const existing = accounts[targetId];

    // Pengurus DPD wajib memverifikasi sandi saat ini
    if (!isAdminRole(req.user)) {
      if (!existing || !currentPassword || !verifyPassword(currentPassword, existing.passwordHash)) {
        return res.status(400).json({ success: false, error: 'Kata sandi saat ini tidak cocok.' });
      }
    }

    const nextPass =
      newPassword && String(newPassword).trim().length >= 6
        ? String(newPassword).trim()
        : isAdminRole(req.user) && !newPassword
        ? generateStrongRandomPassword(10)
        : '';

    if (!targetId || !nextPass || nextPass.length < 6) {
      return res.status(400).json({ success: false, error: 'Kata sandi baru minimal 6 karakter.' });
    }

    const nextVersion = Number(existing?.tokenVersion || 1) + 1;
    const now = new Date().toISOString();
    const updatedRec = {
      ...(existing || { id: targetId }),
      passwordHash: hashPassword(nextPass),
      tokenVersion: nextVersion,
      passwordUpdatedAt: now,
      updatedAt: now
    };
    delete updatedRec.password;
    accounts[targetId] = updatedRec;
    writeCollection('dpd_accounts', accounts);

    if (isSelfDpd) {
      const refreshed = signToken({
        username: updatedRec.username || req.user.username,
        role: 'Pengurus DPD',
        name: req.user.name,
        dpdId: updatedRec.id || targetId,
        dpdProvince: updatedRec.province || req.user.dpdProvince,
        tokenVersion: nextVersion
      });
      setAuthCookie(res, refreshed);
    }

    await logActivity(req.user?.id || 1, req.user?.username || 'Admin', 'RESET_DPD_PASSWORD', 'DPD_ACCOUNT', targetId, `Memperbarui kata sandi DPD ${targetId}`, req);
    res.json({
      success: true,
      message: 'Kata sandi DPD berhasil diperbarui dengan enkripsi scrypt dan sesi lama dicabut.',
      ...(isAdminRole(req.user) ? { temporaryPassword: nextPass } : {})
    });
  });

  router.post('/api/majelis/change-password', requireAdminAuth, async (req, res) => {
    const { majelisId, currentPassword, newPassword } = req.body || {};
    const targetId = String(majelisId || '').trim();
    const isSelfMajelis = req.user?.role === 'Pengurus Majelis' && (
      String(req.user.majelisId || '') === targetId ||
      String(req.user.username || '').toLowerCase() === targetId.toLowerCase()
    );
    if (!isAdminRole(req.user) && !isSelfMajelis) {
      return res.status(403).json({ success: false, error: 'Akses ditolak. Anda hanya dapat mengubah kata sandi akun Majelis Anda sendiri.' });
    }

    const accounts = readCollection('majelis_accounts', {}, true);
    const existing = accounts[targetId];

    if (!isAdminRole(req.user)) {
      if (!existing || !currentPassword || !verifyPassword(currentPassword, existing.passwordHash)) {
        return res.status(400).json({ success: false, error: 'Kata sandi saat ini tidak cocok.' });
      }
    }

    const nextPass =
      newPassword && String(newPassword).trim().length >= 6
        ? String(newPassword).trim()
        : isAdminRole(req.user) && !newPassword
        ? generateStrongRandomPassword(10)
        : '';

    if (!targetId || !nextPass || nextPass.length < 6) {
      return res.status(400).json({ success: false, error: 'Kata sandi baru minimal 6 karakter.' });
    }

    const nextVersion = Number(existing?.tokenVersion || 1) + 1;
    const now = new Date().toISOString();
    const updatedRec = {
      ...(existing || { id: targetId }),
      passwordHash: hashPassword(nextPass),
      tokenVersion: nextVersion,
      passwordUpdatedAt: now,
      updatedAt: now
    };
    delete updatedRec.password;
    accounts[targetId] = updatedRec;
    writeCollection('majelis_accounts', accounts);

    if (isSelfMajelis) {
      const refreshed = signToken({
        username: updatedRec.username || req.user.username,
        role: 'Pengurus Majelis',
        name: req.user.name,
        majelisId: updatedRec.id || targetId,
        majelisCode: updatedRec.code || req.user.majelisCode,
        tokenVersion: nextVersion
      });
      setAuthCookie(res, refreshed);
    }

    await logActivity(req.user?.id || 1, req.user?.username || 'Admin', 'RESET_MAJELIS_PASSWORD', 'MAJELIS_ACCOUNT', targetId, `Memperbarui kata sandi Majelis ${targetId}`, req);
    res.json({
      success: true,
      message: 'Kata sandi akun Majelis berhasil diperbarui dengan enkripsi scrypt dan sesi lama dicabut.',
      ...(isAdminRole(req.user) ? { temporaryPassword: nextPass } : {})
    });
  });

  // -------------------------------------------------------------
  // SUPER ADMIN: IMPERSONATE / SWITCH SESSION WITHOUT PLAINTEXT PASSWORD
  // -------------------------------------------------------------
  router.post('/api/admin/impersonate', requireStrictSuperAdmin, async (req, res) => {
    const { targetType, targetId } = req.body || {};
    const id = String(targetId || '').trim();
    if (!id || !['dpd', 'majelis'].includes(targetType)) {
      return res.status(400).json({ success: false, error: 'Parameter targetType (dpd/majelis) dan targetId wajib valid.' });
    }

    if (targetType === 'dpd') {
      const dpdMap = readCollection('dpd_accounts', {}, true);
      const key = Object.keys(dpdMap).find((k) => k === id || String(dpdMap[k].id) === id);
      const acc = key ? dpdMap[key] : null;
      if (!acc) {
        return res.status(404).json({ success: false, error: 'Akun DPD tujuan tidak ditemukan.' });
      }
      if (String(acc.status || '').toLowerCase().includes('nonaktif')) {
        return res.status(400).json({ success: false, error: 'Tidak dapat beralih ke akun DPD yang sedang Nonaktif.' });
      }
      const user = { ...buildDpdUserSessionPayload(acc), impersonatedBy: req.user.username };
      const token = signToken({
        username: acc.username,
        role: user.role,
        name: user.name,
        dpdId: acc.id,
        dpdProvince: acc.province,
        tokenVersion: Number(acc.tokenVersion || 1),
        impersonatedBy: req.user.username
      });
      setAuthCookie(res, token);
      await logActivity(1, req.user.username, 'IMPERSONATE_ACCOUNT', 'DPD_ACCOUNT', acc.id, `Super Admin beralih sesi ke DPD ${acc.province}`, req);
      return res.json({ success: true, user, token });
    }

    const majMap = readCollection('majelis_accounts', {}, true);
    const key = Object.keys(majMap).find((k) => k === id || String(majMap[k].id) === id);
    const m = key ? majMap[key] : null;
    if (!m) {
      return res.status(404).json({ success: false, error: 'Akun Majelis tujuan tidak ditemukan.' });
    }
    if (String(m.status || '').toLowerCase().includes('nonaktif')) {
      return res.status(400).json({ success: false, error: 'Tidak dapat beralih ke akun Majelis yang sedang Nonaktif.' });
    }
    const user = { ...buildMajelisUserSessionPayload(m), impersonatedBy: req.user.username };
    const token = signToken({
      username: m.username,
      role: user.role,
      name: user.name,
      majelisId: m.id,
      majelisCode: m.code,
      tokenVersion: Number(m.tokenVersion || 1),
      impersonatedBy: req.user.username
    });
    setAuthCookie(res, token);
    await logActivity(1, req.user.username, 'IMPERSONATE_ACCOUNT', 'MAJELIS_ACCOUNT', m.id, `Super Admin beralih sesi ke Majelis ${m.code}`, req);
    return res.json({ success: true, user, token });
  });

  // -------------------------------------------------------------
  // SUPER ADMIN: MASS RESET ALL MANAGED ACCOUNTS
  // -------------------------------------------------------------
  router.post('/api/admin/reset-all-accounts', requireStrictSuperAdmin, async (req, res) => {
    const {
      currentPassword,
      confirmationText,
      scope = 'all',
      passwordMode = 'random',
      customPassword = '',
      includeSuperAdmin = false
    } = req.body || {};

    if (String(confirmationText || '').trim() !== 'RESET AKUN WALUBI') {
      return res.status(400).json({
        success: false,
        error: 'Konfirmasi wajib diketik persis: RESET AKUN WALUBI'
      });
    }

    const adminCreds = readCollection('admin_credentials', {}, true);
    const rootAdmin = adminCreds.admin || {};
    if (!currentPassword || !verifyPassword(currentPassword, rootAdmin.passwordHash)) {
      return res.status(403).json({
        success: false,
        error: 'Kata sandi Super Administrator saat ini tidak valid.'
      });
    }

    if (passwordMode === 'custom' && String(customPassword || '').trim().length < 8) {
      return res.status(400).json({
        success: false,
        error: 'Kata sandi kustom seragam minimal 8 karakter demi keamanan.'
      });
    }

    const validScope = ['all', 'staff', 'dpd', 'majelis'].includes(scope) ? scope : 'all';
    const nextPwdForAccount = () =>
      passwordMode === 'custom' ? String(customPassword).trim() : generateStrongRandomPassword(10);
    const now = new Date().toISOString();
    const manifest = [];

    // 1. Reset Akun Inti & Staf
    if (validScope === 'all' || validScope === 'staff') {
      if (includeSuperAdmin && adminCreds.admin) {
        const pwd = nextPwdForAccount();
        const nextVersion = Number(adminCreds.admin.tokenVersion || 1) + 1;
        adminCreds.admin = {
          ...adminCreds.admin,
          passwordHash: hashPassword(pwd),
          tokenVersion: nextVersion,
          passwordUpdatedAt: now,
          updatedAt: now
        };
        manifest.push({
          category: 'Super Administrator',
          id: 'usr-1',
          name: adminCreds.admin.name || 'Administrator DPP WALUBI',
          username: 'admin',
          role: 'Super Administrator',
          newPassword: pwd
        });

        // Segarkan cookie Super Admin aktif agar dapat melihat/mengunduh daftar hasil reset sebelum keluar
        const refreshed = signToken({
          username: 'admin',
          role: 'Super Administrator',
          name: adminCreds.admin.name || req.user.name,
          coreKey: 'admin',
          tokenVersion: nextVersion
        });
        setAuthCookie(res, refreshed);
      }

      if (adminCreds.kcbi) {
        const pwd = nextPwdForAccount();
        adminCreds.kcbi = {
          ...adminCreds.kcbi,
          passwordHash: hashPassword(pwd),
          tokenVersion: Number(adminCreds.kcbi.tokenVersion || 1) + 1,
          passwordUpdatedAt: now,
          updatedAt: now
        };
        manifest.push({
          category: 'Staf / Badan Otonom',
          id: 'usr-kcbi',
          name: adminCreds.kcbi.name || 'DPP KCBI',
          username: adminCreds.kcbi.username || 'kcbi',
          role: adminCreds.kcbi.role || 'Pengurus KCBI',
          newPassword: pwd
        });
      }

      if (adminCreds.kontributor) {
        const pwd = nextPwdForAccount();
        adminCreds.kontributor = {
          ...adminCreds.kontributor,
          passwordHash: hashPassword(pwd),
          tokenVersion: Number(adminCreds.kontributor.tokenVersion || 1) + 1,
          passwordUpdatedAt: now,
          updatedAt: now
        };
        manifest.push({
          category: 'Staf / Kontributor',
          id: 'usr-6',
          name: adminCreds.kontributor.name || 'Kontributor Berita',
          username: adminCreds.kontributor.username || 'kontributor',
          role: adminCreds.kontributor.role || 'Kontributor Berita',
          newPassword: pwd
        });
      }
      writeCollection('admin_credentials', adminCreds);

      const staffList = ensureStaffAccountsInitialized();
      const nextStaffList = staffList.map((s) => {
        const pwd = nextPwdForAccount();
        manifest.push({
          category: 'Staf Pusat / CMS',
          id: s.id,
          name: s.name,
          username: s.username,
          role: s.role,
          newPassword: pwd
        });
        return {
          ...s,
          passwordHash: hashPassword(pwd),
          tokenVersion: Number(s.tokenVersion || 1) + 1,
          passwordUpdatedAt: now,
          updatedAt: now
        };
      });
      writeCollection('staff_accounts', nextStaffList);
    }

    // 2. Reset Seluruh Akun DPD
    if (validScope === 'all' || validScope === 'dpd') {
      const dpdMap = readCollection('dpd_accounts', {}, true);
      const nextDpdMap = {};
      for (const [k, acc] of Object.entries(dpdMap || {})) {
        const pwd = nextPwdForAccount();
        const cleaned = {
          ...acc,
          passwordHash: hashPassword(pwd),
          tokenVersion: Number(acc.tokenVersion || 1) + 1,
          passwordUpdatedAt: now,
          updatedAt: now
        };
        delete cleaned.password;
        nextDpdMap[k] = cleaned;
        manifest.push({
          category: 'Pengurus DPD Provinsi',
          id: acc.id || k,
          name: `DPD ${acc.province || k}`,
          username: acc.username,
          role: 'Pengurus DPD',
          newPassword: pwd
        });
      }
      writeCollection('dpd_accounts', nextDpdMap);
    }

    // 3. Reset Seluruh Akun Majelis
    if (validScope === 'all' || validScope === 'majelis') {
      const majMap = readCollection('majelis_accounts', {}, true);
      const nextMajMap = {};
      for (const [k, acc] of Object.entries(majMap || {})) {
        const pwd = nextPwdForAccount();
        const cleaned = {
          ...acc,
          passwordHash: hashPassword(pwd),
          tokenVersion: Number(acc.tokenVersion || 1) + 1,
          passwordUpdatedAt: now,
          updatedAt: now
        };
        delete cleaned.password;
        nextMajMap[k] = cleaned;
        manifest.push({
          category: 'Pengurus Majelis Anggota',
          id: acc.id || k,
          name: `${acc.code || k} — ${acc.name || ''}`.trim(),
          username: acc.username,
          role: 'Pengurus Majelis',
          newPassword: pwd
        });
      }
      writeCollection('majelis_accounts', nextMajMap);
    }

    await logActivity(
      1,
      req.user.username,
      'RESET_ALL_ACCOUNTS',
      'SECURITY',
      validScope.toUpperCase(),
      `Super Admin melakukan reset massal kredensial (scope=${validScope}, total=${manifest.length}, includeSuperAdmin=${Boolean(includeSuperAdmin)})`,
      req
    );

    return res.json({
      success: true,
      message: `Reset massal berhasil dijalankan pada ${manifest.length} akun. Seluruh sesi lama telah dicabut.`,
      scope: validScope,
      totalReset: manifest.length,
      generatedAt: now,
      accounts: manifest
    });
  });

  // -------------------------------------------------------------
  // RESET KATA SANDI SUPER ADMIN VIA EMAIL OTP & PENGATURAN EMAIL
  // -------------------------------------------------------------
  const OTP_TTL_MS = 10 * 60 * 1000;
  const OTP_COOLDOWN_MS = 60 * 1000;
  const OTP_MAX_ATTEMPTS = 5;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const getResetEmailSender = () => (typeof ctx.emailSender === 'function' ? ctx.emailSender : sendEmail);

  router.post('/api/auth/superadmin/request-reset', limiters.resetRequestLimiter || limiters.loginLimiter, async (req, res) => {
    const rawEmail = String(req.body?.email || '').trim().toLowerCase();
    if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
      return res.status(400).json({ success: false, error: 'Alamat email resmi yang valid wajib diisi.' });
    }

    if (!hasConfiguredEmailTransport()) {
      return res.status(503).json({
        success: false,
        code: 'EMAIL_NOT_CONFIGURED',
        error: 'Layanan email (SMTP atau Webhook Apps Script) belum dikonfigurasi. Silakan atur melalui menu Pengaturan Email Admin atau server/.env.'
      });
    }

    const adminCreds = readCollection('admin_credentials', {}, true);
    const adminRec = adminCreds.admin || {};
    const registeredEmail = String(adminRec.email || 'dppwalubi@gmail.com').trim().toLowerCase();

    if (rawEmail !== registeredEmail) {
      return res.json({
        success: true,
        message: 'Jika email cocok dengan akun Super Administrator terdaftar, kode OTP 6-digit telah dikirimkan.',
        cooldownSeconds: 60
      });
    }

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const resets = readCollection('superadmin_password_resets', [], true);
    const resetList = Array.isArray(resets) ? resets : [];

    const activeRecent = resetList.find(
      (r) =>
        r.email === registeredEmail &&
        !r.usedAt &&
        !r.invalidatedAt &&
        Number(r.attempts || 0) < Number(r.maxAttempts || OTP_MAX_ATTEMPTS) &&
        nowMs - Date.parse(r.createdAt || 0) < OTP_COOLDOWN_MS
    );
    if (activeRecent) {
      const waitSeconds = Math.max(1, Math.ceil((OTP_COOLDOWN_MS - (nowMs - Date.parse(activeRecent.createdAt || 0))) / 1000));
      res.setHeader('Retry-After', String(waitSeconds));
      return res.status(429).json({
        success: false,
        retryAfterSeconds: waitSeconds,
        error: `Mohon tunggu ${waitSeconds} detik sebelum meminta kode OTP baru.`
      });
    }

    const otp = crypto.randomInt(0, 1000000).toString().padStart(6, '0');
    const resetId = crypto.randomUUID();
    const nextResets = resetList
      .filter((r) => nowMs - Date.parse(r.createdAt || 0) < 24 * 60 * 60 * 1000)
      .map((r) => (r.email === registeredEmail && !r.usedAt && !r.invalidatedAt ? { ...r, invalidatedAt: nowIso } : r));

    const newRecord = {
      id: resetId,
      email: registeredEmail,
      otpHash: hashPassword(otp),
      attempts: 0,
      maxAttempts: OTP_MAX_ATTEMPTS,
      createdAt: nowIso,
      expiresAt: new Date(nowMs + OTP_TTL_MS).toISOString(),
      usedAt: null,
      ip: getClientIp(req)
    };
    nextResets.unshift(newRecord);
    writeCollection('superadmin_password_resets', nextResets);

    try {
      const emailPayload = buildSuperAdminOtpEmail({
        otp,
        recipientEmail: registeredEmail,
        expiresMinutes: 10
      });
      await getResetEmailSender()({ to: registeredEmail, ...emailPayload });
    } catch (err) {
      const rollback = readCollection('superadmin_password_resets', [], true);
      if (Array.isArray(rollback)) {
        writeCollection(
          'superadmin_password_resets',
          rollback.filter((r) => r.id !== resetId)
        );
      }
      return res.status(502).json({
        success: false,
        error: err?.message || 'Gagal mengirim email OTP verifikasi ke server email.'
      });
    }

    await logActivity(1, 'admin', 'REQUEST_SUPERADMIN_PASSWORD_RESET', 'SECURITY', 'admin', `Kode OTP reset kata sandi dikirim ke ${registeredEmail}`, req);
    return res.json({
      success: true,
      message: 'Kode OTP 6-digit telah dikirim ke email Super Administrator terdaftar (berlaku 10 menit).',
      cooldownSeconds: 60
    });
  });

  router.post('/api/auth/superadmin/confirm-reset', limiters.loginLimiter, async (req, res) => {
    const rawEmail = String(req.body?.email || '').trim().toLowerCase();
    const cleanOtp = String(req.body?.otp || '').trim();
    const nextPass = typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';

    if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
      return res.status(400).json({ success: false, error: 'Alamat email resmi yang valid wajib diisi.' });
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({ success: false, error: 'Kode OTP wajib terdiri dari 6 digit angka.' });
    }
    if (nextPass.length < 8) {
      return res.status(400).json({ success: false, error: 'Kata sandi baru Super Administrator minimal 8 karakter.' });
    }

    const adminCreds = readCollection('admin_credentials', {}, true);
    const adminRec = adminCreds.admin || {};
    const registeredEmail = String(adminRec.email || 'dppwalubi@gmail.com').trim().toLowerCase();
    if (rawEmail !== registeredEmail) {
      return res.status(400).json({ success: false, error: 'Kode OTP atau email tidak valid atau telah kedaluwarsa.' });
    }

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const resets = readCollection('superadmin_password_resets', [], true);
    const resetList = Array.isArray(resets) ? resets : [];
    const idx = resetList.findIndex(
      (r) =>
        r.email === registeredEmail &&
        !r.usedAt &&
        !r.invalidatedAt &&
        Date.parse(r.expiresAt || 0) > nowMs &&
        Number(r.attempts || 0) < Number(r.maxAttempts || OTP_MAX_ATTEMPTS)
    );

    if (idx === -1) {
      return res.status(400).json({
        success: false,
        error: 'Kode OTP tidak valid, telah kedaluwarsa, atau melebihi batas percobaan. Silakan minta kode baru.'
      });
    }

    const target = resetList[idx];
    if (!verifyPassword(cleanOtp, target.otpHash)) {
      const nextAttempts = Number(target.attempts || 0) + 1;
      const maxAttempts = Number(target.maxAttempts || OTP_MAX_ATTEMPTS);
      resetList[idx] = {
        ...target,
        attempts: nextAttempts,
        ...(nextAttempts >= maxAttempts ? { invalidatedAt: nowIso } : {})
      };
      writeCollection('superadmin_password_resets', resetList);
      return res.status(400).json({
        success: false,
        error:
          nextAttempts >= maxAttempts
            ? 'Kode OTP diblokir karena melebihi batas 5 kali percobaan salah. Silakan minta kode baru.'
            : `Kode OTP tidak cocok. Sisa percobaan: ${maxAttempts - nextAttempts}.`
      });
    }

    resetList[idx] = { ...target, usedAt: nowIso };
    writeCollection('superadmin_password_resets', resetList);

    const nextVersion = Number(adminRec.tokenVersion || 1) + 1;
    adminCreds.admin = {
      username: 'admin',
      role: 'Super Administrator',
      name: adminRec.name || 'Administrator DPP WALUBI',
      email: registeredEmail,
      avatar: adminRec.avatar || '/logos/walubi-icon.png',
      canPublishDirectly: true,
      canExportReports: true,
      ...adminRec,
      status: 'active',
      passwordHash: hashPassword(nextPass),
      tokenVersion: nextVersion,
      passwordUpdatedAt: nowIso,
      updatedAt: nowIso
    };
    delete adminCreds.admin.password;
    writeCollection('admin_credentials', adminCreds);

    await logActivity(1, 'admin', 'RESET_SUPERADMIN_PASSWORD_BY_EMAIL', 'SECURITY', 'admin', `Kata sandi Super Admin berhasil direset via OTP email (${registeredEmail})`, req);
    return res.json({
      success: true,
      message: 'Kata sandi Super Administrator berhasil direset melalui verifikasi email. Semua sesi lama otomatis dicabut.'
    });
  });

  router.get('/api/admin/email-settings', requireStrictSuperAdmin, (req, res) => {
    const adminCreds = readCollection('admin_credentials', {}, true);
    const superAdminEmail = String(adminCreds.admin?.email || 'dppwalubi@gmail.com').trim();
    return res.json({
      success: true,
      data: {
        ...getSafeEmailConfig(),
        superAdminEmail
      },
      appsScriptTemplate: getAppsScriptEmailTemplate()
    });
  });

  router.put('/api/admin/email-settings', requireStrictSuperAdmin, async (req, res) => {
    try {
      const body = req.body || {};
      const adminCreds = readCollection('admin_credentials', {}, true);
      let superAdminEmail = String(adminCreds.admin?.email || 'dppwalubi@gmail.com').trim();

      if (body.superAdminEmail !== undefined && String(body.superAdminEmail).trim() !== '') {
        const candidate = String(body.superAdminEmail).trim().toLowerCase();
        if (!EMAIL_REGEX.test(candidate)) {
          return res.status(400).json({ success: false, error: 'Format Email Pemulihan Super Admin tidak valid.' });
        }
        adminCreds.admin = {
          ...(adminCreds.admin || { username: 'admin', role: 'Super Administrator', name: 'Administrator DPP WALUBI' }),
          email: candidate,
          updatedAt: new Date().toISOString()
        };
        writeCollection('admin_credentials', adminCreds);
        superAdminEmail = candidate;
      }

      const saved = saveEmailConfig(body);
      await logActivity(
        1,
        req.user.username,
        'UPDATE_EMAIL_SETTINGS',
        'SETTINGS',
        'EMAIL_CONFIG',
        `Memperbarui konfigurasi email pemulihan Super Admin (mode=${saved.mode}, smtp=${saved.smtpConfigured}, webhook=${saved.webhookConfigured})`,
        req
      );

      return res.json({
        success: true,
        message: 'Pengaturan email pemulihan & transport SMTP/Apps Script berhasil disimpan.',
        data: {
          ...saved,
          superAdminEmail
        }
      });
    } catch (err) {
      return res.status(400).json({ success: false, error: err?.message || 'Gagal menyimpan pengaturan email.' });
    }
  });

  router.post('/api/admin/email-settings/test', requireStrictSuperAdmin, async (req, res) => {
    try {
      const adminCreds = readCollection('admin_credentials', {}, true);
      const defaultEmail = String(adminCreds.admin?.email || 'dppwalubi@gmail.com').trim();
      const targetEmail = String(req.body?.testEmail || defaultEmail).trim().toLowerCase();

      if (!targetEmail || !EMAIL_REGEX.test(targetEmail)) {
        return res.status(400).json({ success: false, error: 'Alamat email tujuan uji coba tidak valid.' });
      }

      const result = await getResetEmailSender()({
        to: targetEmail,
        subject: '[WALUBI] Uji Coba Pengiriman Email Pemulihan Super Admin',
        text: `Halo Administrator WALUBI,\n\nEmail ini menandakan konfigurasi pengirim email pemulihan Super Administrator telah aktif dan berfungsi dengan baik.\nWaktu uji: ${new Date().toISOString()}`,
        html: `<div style="font-family:Arial,sans-serif;padding:20px;border:1px solid #e5e7eb;border-radius:12px;"><h3 style="color:#163a83;margin-top:0;">Uji Coba Email Pemulihan WALUBI Berhasil</h3><p>Konfigurasi SMTP / Webhook Google Apps Script aktif untuk akun pemulihan <strong>${targetEmail}</strong>.</p><p style="font-size:12px;color:#6b7280;">Waktu server: ${new Date().toISOString()}</p></div>`,
        meta: { action: 'test_email_settings' }
      });

      await logActivity(1, req.user.username, 'TEST_EMAIL_SETTINGS', 'SETTINGS', 'EMAIL_CONFIG', `Uji kirim email berhasil ke ${targetEmail} via ${result.providerUsed}`, req);
      return res.json({
        success: true,
        message: `Email uji coba berhasil dikirim ke ${targetEmail} melalui jalur ${String(result.providerUsed || '').toUpperCase()}.`,
        providerUsed: result.providerUsed
      });
    } catch (err) {
      return res.status(502).json({
        success: false,
        error: err?.message || 'Gagal mengirim email uji coba. Periksa kembali pengaturan SMTP atau Webhook Apps Script.'
      });
    }
  });

  return router;
}
