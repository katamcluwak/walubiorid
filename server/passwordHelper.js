import crypto from 'crypto';

/**
 * Node.js Native Scrypt Password Hashing & Timing-Safe Verification
 * Aman terhadap timing attack & brute-force tanpa dependensi eksternal C++
 */

/**
 * Hash kata sandi dengan salt kriptografis acak
 * @param {string} password 
 * @returns {string} format: scrypt$<salt>$<hash>
 */
export function hashPassword(password) {
  if (!password || typeof password !== 'string') return '';
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
}

/**
 * Verifikasi kata sandi dengan perlindungan timing attack
 * Mendukung format scrypt$salt$hash serta fallback transisi aman untuk akun awal
 * @param {string} password - Input kata sandi dari formulir login
 * @param {string} storedHash - Hash yang tersimpan di basis data / file
 * @returns {boolean}
 */
export function verifyPassword(password, storedHash) {
  if (!password || !storedHash || typeof storedHash !== 'string') return false;

  // Wajib format hash scrypt standar (nonaktifkan fallback plaintext)
  if (!storedHash.startsWith('scrypt$')) {
    return false;
  }

  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, originalHash] = parts;
  if (!salt || !originalHash) return false;

  try {
    const derivedKey = crypto.scryptSync(password, salt, 64);
    const keyBuffer = Buffer.from(derivedKey.toString('hex'), 'utf8');
    const origBuffer = Buffer.from(originalHash, 'utf8');
    if (keyBuffer.length !== origBuffer.length) return false;
    return crypto.timingSafeEqual(keyBuffer, origBuffer);
  } catch {
    return false;
  }
}
