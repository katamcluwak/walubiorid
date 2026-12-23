import crypto from 'crypto';
import { getJwtSecret } from './jwtHelper.js';

const DEFAULT_TTL_MS = 5 * 60 * 1000;
const MAX_PENDING_CHALLENGES = 5000;
const CLEANUP_INTERVAL_MS = 60 * 1000;

const pendingChallenges = new Map();

function purgeExpiredChallenges(now = Date.now()) {
  for (const [id, record] of pendingChallenges.entries()) {
    if (now > record.expiresAt) {
      pendingChallenges.delete(id);
    }
  }
}

setInterval(() => {
  purgeExpiredChallenges();
}, CLEANUP_INTERVAL_MS).unref();

function signChallengePayload(challengeId, salt, difficultyBits, purpose, expiresAt) {
  const payload = `${challengeId}.${salt}.${difficultyBits}.${purpose}.${expiresAt}`;
  return crypto
    .createHmac('sha256', getJwtSecret())
    .update(payload)
    .digest('hex');
}

/**
 * Memeriksa apakah hash SHA-256 memiliki setidaknya `difficultyBits` bit nol di awal.
 */
function hasLeadingZeroBits(hashBuffer, difficultyBits) {
  const fullBytes = Math.floor(difficultyBits / 8);
  for (let i = 0; i < fullBytes; i += 1) {
    if (hashBuffer[i] !== 0) return false;
  }

  const remainingBits = difficultyBits % 8;
  if (remainingBits > 0) {
    const shifted = hashBuffer[fullBytes] >> (8 - remainingBits);
    if (shifted !== 0) return false;
  }

  return true;
}

/**
 * Membuat tantangan keamanan HMAC + Proof-of-Work sekali pakai.
 */
export function createChallenge({
  purpose = 'login',
  difficulty = 'normal',
  ip = '127.0.0.1',
  ttlMs = DEFAULT_TTL_MS
} = {}) {
  const now = Date.now();
  const safeTtlMs = typeof ttlMs === 'number' && Number.isFinite(ttlMs) ? ttlMs : DEFAULT_TTL_MS;

  if (pendingChallenges.size >= MAX_PENDING_CHALLENGES) {
    purgeExpiredChallenges(now);
    while (pendingChallenges.size >= MAX_PENDING_CHALLENGES) {
      const oldestKey = pendingChallenges.keys().next().value;
      if (!oldestKey) break;
      pendingChallenges.delete(oldestKey);
    }
  }

  const challengeId = crypto.randomBytes(16).toString('hex');
  const salt = crypto.randomBytes(16).toString('hex');
  const difficultyBits = difficulty === 'strict' ? 15 : 11;
  const expiresAt = now + safeTtlMs;
  const signature = signChallengePayload(challengeId, salt, difficultyBits, purpose, expiresAt);

  pendingChallenges.set(challengeId, {
    salt,
    difficultyBits,
    purpose,
    expiresAt,
    ip
  });

  return {
    challengeId,
    salt,
    difficultyBits,
    purpose,
    expiresAt,
    signature
  };
}

/**
 * Memverifikasi tantangan HMAC + Proof-of-Work dan langsung menghapusnya (single-use).
 */
export function verifyChallenge({
  challengeId,
  nonce,
  signature,
  purpose = 'login',
  ip = '127.0.0.1'
} = {}) {
  if (!challengeId || typeof challengeId !== 'string') {
    return { valid: false, error: 'Challenge ID tidak valid.' };
  }

  const record = pendingChallenges.get(challengeId);
  if (!record) {
    return { valid: false, error: 'Tantangan keamanan tidak ditemukan atau sudah digunakan.' };
  }

  // Hapus segera saat pemeriksaan untuk mencegah replay maupun brute-force nonce.
  pendingChallenges.delete(challengeId);

  if (
    (typeof nonce !== 'string' && (typeof nonce !== 'number' || !Number.isFinite(nonce))) ||
    String(nonce).length === 0 ||
    String(nonce).length > 64
  ) {
    return { valid: false, error: 'Nonce Proof-of-Work tidak valid.' };
  }

  if (!signature || typeof signature !== 'string') {
    return { valid: false, error: 'Tanda tangan tantangan keamanan tidak valid.' };
  }

  if (Date.now() > record.expiresAt) {
    return { valid: false, error: 'Tantangan keamanan telah kedaluwarsa. Silakan muat ulang.' };
  }

  if (record.purpose !== purpose) {
    return { valid: false, error: 'Tujuan tantangan keamanan tidak sesuai.' };
  }

  if (record.ip !== ip) {
    return { valid: false, error: 'Alamat IP tantangan keamanan tidak sesuai.' };
  }

  const expectedSignature = signChallengePayload(
    challengeId,
    record.salt,
    record.difficultyBits,
    purpose,
    record.expiresAt
  );

  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expectedSignature, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, error: 'Tanda tangan tantangan keamanan tidak valid.' };
  }

  const preimage = `${record.salt}:${String(nonce)}`;
  const digest = crypto.createHash('sha256').update(preimage, 'utf8').digest();
  if (!hasLeadingZeroBits(digest, record.difficultyBits)) {
    return { valid: false, error: 'Verifikasi Proof-of-Work gagal.' };
  }

  return { valid: true };
}

/**
 * Helper deterministik untuk menyelesaikan Proof-of-Work pada pengujian otomatis.
 */
export function solvePowForTest(salt, difficultyBits) {
  if (!Number.isInteger(difficultyBits) || difficultyBits < 0 || difficultyBits > 256) {
    throw new RangeError('difficultyBits harus berupa bilangan bulat antara 0 dan 256.');
  }
  let nonce = 0;
  while (true) {
    const digest = crypto.createHash('sha256').update(`${salt}:${nonce}`, 'utf8').digest();
    if (hasLeadingZeroBits(digest, difficultyBits)) {
      return String(nonce);
    }
    nonce += 1;
  }
}
