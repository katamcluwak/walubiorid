import crypto from 'crypto';
import { readCollection, writeCollection } from './fileDb.js';
import { hashPassword } from './passwordHelper.js';

export const ADMIN_USER_ALIASES = ['admin', 'walubi_admin', 'dppwalubi@gmail.com', 'walubi', 'superadmin'];
export const KCBI_USER_ALIASES = ['kcbi', 'dpp_kcbi', 'admin_kcbi', 'kcbi_pusat', 'pengurus_kcbi', 'sekretariat@kcbi.walubi.or.id'];
export const CONTRIBUTOR_USER_ALIASES = ['kontributor', 'penulis', 'author', 'wartawan', 'kontributor_walubi'];

const CORE_STAFF_DEFS = [
  {
    key: 'admin',
    id: 'usr-1',
    defaultUsername: 'admin',
    defaultName: 'Administrator DPP WALUBI',
    defaultRole: 'Super Administrator',
    defaultScope: 'Pusat (Nasional)',
    defaultEmail: 'dppwalubi@gmail.com',
    createdAt: '2024-01-01T08:00:00.000Z',
    isRoot: true
  },
  {
    key: 'kcbi',
    id: 'usr-kcbi',
    defaultUsername: 'kcbi',
    defaultName: 'DPP KCBI (Keluarga Cendekiawan Buddhis Indonesia)',
    defaultRole: 'Pengurus KCBI',
    defaultScope: 'Badan Otonom / Cendekiawan',
    defaultEmail: 'sekretariat@kcbi.walubi.or.id',
    createdAt: '2026-11-30T10:52:00.000Z',
    isRoot: false
  },
  {
    key: 'kontributor',
    id: 'usr-6',
    defaultUsername: 'kontributor',
    defaultName: 'Kontributor Berita Kebajikan',
    defaultRole: 'Kontributor Berita',
    defaultScope: 'Liputan Daerah',
    defaultEmail: 'kontributor@walubi.or.id',
    createdAt: '2024-06-01T07:45:00.000Z',
    isRoot: false
  }
];

const INITIAL_DYNAMIC_STAFF = [
  {
    id: 'usr-2',
    name: 'Sekretariat Eksekutif DPP',
    username: 'sekretariat',
    email: 'sekretariat@walubi.or.id',
    role: 'Administrator',
    scope: 'Sekretariat Jenderal',
    status: 'active',
    avatar: '',
    createdAt: '2024-02-15T09:00:00.000Z',
    tokenVersion: 1
  },
  {
    id: 'usr-3',
    name: 'Redaksi Warta & Majalah WALUBI',
    username: 'media_walubi',
    email: 'media@walubi.or.id',
    role: 'Tim Media WALUBI',
    scope: 'Biro Humas & Publikasi',
    status: 'active',
    avatar: '',
    createdAt: '2024-03-10T11:30:00.000Z',
    tokenVersion: 1
  }
];

const PASSWORD_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';

/**
 * Menghasilkan kata sandi acak kuat dengan entropi CSPRNG.
 */
export function generateStrongRandomPassword(bodyLength = 10) {
  let out = 'Wlb-';
  for (let i = 0; i < bodyLength; i += 1) {
    out += PASSWORD_CHARS.charAt(crypto.randomInt(0, PASSWORD_CHARS.length));
  }
  return out;
}

/**
 * Memastikan koleksi staff_accounts terinisialisasi aman (hanya passwordHash, tanpa plaintext).
 */
export function ensureStaffAccountsInitialized() {
  const existing = readCollection('staff_accounts', null, true);
  if (Array.isArray(existing)) {
    return existing;
  }
  const seeded = INITIAL_DYNAMIC_STAFF.map((item) => ({
    ...item,
    passwordHash: hashPassword(generateStrongRandomPassword(12)),
    passwordUpdatedAt: new Date().toISOString()
  }));
  writeCollection('staff_accounts', seeded);
  return seeded;
}

export function sanitizeStaffRecord(rec) {
  if (!rec) return null;
  const { passwordHash, password, ...rest } = rec;
  return {
    ...rest,
    status: rest.status || 'active',
    tokenVersion: Number(rest.tokenVersion || 1),
    hasPassword: Boolean(passwordHash)
  };
}

export function sanitizeDpdAccount(rec) {
  if (!rec) return null;
  const { passwordHash, password, ...rest } = rec;
  return {
    ...rest,
    status: rest.status || 'Aktif',
    tokenVersion: Number(rest.tokenVersion || 1),
    hasPassword: Boolean(passwordHash)
  };
}

export function sanitizeMajelisAccount(rec) {
  if (!rec) return null;
  const { passwordHash, password, ...rest } = rec;
  return {
    ...rest,
    status: rest.status || 'Aktif',
    tokenVersion: Number(rest.tokenVersion || 1),
    hasPassword: Boolean(passwordHash)
  };
}

/**
 * Mengembalikan seluruh akun staf (gabungan akun inti admin_credentials + staff_accounts) tanpa hash/plaintext.
 */
export function getAllSanitizedStaffAccounts() {
  const adminCreds = readCollection('admin_credentials', {}, true);
  const dynamicStaff = ensureStaffAccountsInitialized();

  const coreList = CORE_STAFF_DEFS.map((def) => {
    const rec = adminCreds[def.key] || {};
    return sanitizeStaffRecord({
      id: def.id,
      coreKey: def.key,
      username: rec.username || def.defaultUsername,
      name: rec.name || def.defaultName,
      email: rec.email || def.defaultEmail,
      role: rec.role || def.defaultRole,
      scope: rec.scope || def.defaultScope,
      status: rec.status || 'active',
      avatar: rec.avatar || '/logos/walubi-icon.png',
      createdAt: rec.createdAt || def.createdAt,
      lastLogin: rec.lastLogin || null,
      passwordUpdatedAt: rec.passwordUpdatedAt || rec.updatedAt || null,
      tokenVersion: rec.tokenVersion || 1,
      passwordHash: rec.passwordHash,
      isRoot: def.isRoot
    });
  });

  const dynamicList = dynamicStaff.map((s) => sanitizeStaffRecord({ ...s, isRoot: false }));
  return [...coreList, ...dynamicList];
}

/**
 * Mencari record akun inti atau staf untuk kebutuhan autentikasi & verifikasi JWT.
 */
export function findStaffOrCoreRecord(decoded) {
  if (!decoded) return null;
  const uname = String(decoded.username || '').trim().toLowerCase();
  const adminCreds = readCollection('admin_credentials', {}, true);

  if (decoded.coreKey && adminCreds[decoded.coreKey]) {
    return { source: 'core', coreKey: decoded.coreKey, record: adminCreds[decoded.coreKey] };
  }
  if (ADMIN_USER_ALIASES.includes(uname) && adminCreds.admin) {
    return { source: 'core', coreKey: 'admin', record: adminCreds.admin };
  }
  if (KCBI_USER_ALIASES.includes(uname) && adminCreds.kcbi) {
    return { source: 'core', coreKey: 'kcbi', record: adminCreds.kcbi };
  }
  if (CONTRIBUTOR_USER_ALIASES.includes(uname) && adminCreds.kontributor) {
    return { source: 'core', coreKey: 'kontributor', record: adminCreds.kontributor };
  }

  const dynamicStaff = readCollection('staff_accounts', [], true);
  if (Array.isArray(dynamicStaff)) {
    const match = dynamicStaff.find(
      (s) =>
        (decoded.staffId && String(s.id) === String(decoded.staffId)) ||
        (uname && String(s.username || '').toLowerCase() === uname)
    );
    if (match) {
      return { source: 'staff', record: match };
    }
  }

  return null;
}

/**
 * Memverifikasi keabsahan sesi JWT terhadap status aktif & tokenVersion terbaru di server.
 */
export function verifyTokenAgainstAccount(decoded) {
  if (!decoded || !decoded.username) {
    return { valid: false, reason: 'missing_subject' };
  }

  const role = String(decoded.role || '');
  const tokenVer = Number(decoded.tokenVersion ?? 1);

  if (role === 'Pengurus DPD') {
    const dpdMap = readCollection('dpd_accounts', {}, true);
    const list = Object.values(dpdMap || {});
    const acc =
      (decoded.dpdId && dpdMap[decoded.dpdId]) ||
      list.find(
        (d) =>
          (decoded.dpdId && String(d.id) === String(decoded.dpdId)) ||
          String(d.username || '').toLowerCase() === String(decoded.username).toLowerCase()
      );
    if (acc) {
      if (String(acc.status || '').toLowerCase().includes('nonaktif')) {
        return { valid: false, reason: 'inactive' };
      }
      if (Number(acc.tokenVersion || 1) !== tokenVer) {
        return { valid: false, reason: 'revoked' };
      }
    }
    return { valid: true };
  }

  if (role === 'Pengurus Majelis') {
    const majMap = readCollection('majelis_accounts', {}, true);
    const list = Object.values(majMap || {});
    const acc =
      (decoded.majelisId && majMap[decoded.majelisId]) ||
      list.find(
        (m) =>
          (decoded.majelisId && String(m.id) === String(decoded.majelisId)) ||
          String(m.username || '').toLowerCase() === String(decoded.username).toLowerCase()
      );
    if (acc) {
      if (String(acc.status || '').toLowerCase().includes('nonaktif')) {
        return { valid: false, reason: 'inactive' };
      }
      if (Number(acc.tokenVersion || 1) !== tokenVer) {
        return { valid: false, reason: 'revoked' };
      }
    }
    return { valid: true };
  }

  const found = findStaffOrCoreRecord(decoded);
  if (!found) {
    if (decoded.accountType === 'staff' && decoded.staffId) {
      return { valid: false, reason: 'deleted' };
    }
    return { valid: true };
  }

  const { record } = found;
  if (String(record.status || 'active').toLowerCase() === 'inactive' || String(record.status || '').toLowerCase().includes('nonaktif')) {
    return { valid: false, reason: 'inactive' };
  }
  if (Number(record.tokenVersion || 1) !== tokenVer) {
    return { valid: false, reason: 'revoked' };
  }

  return { valid: true };
}
