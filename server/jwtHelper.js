import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Mengambil atau menginisialisasi JWT Secret berkekuatan tinggi secara persisten
 * Mencegah pemalsuan token (token forgery) dan tidak bergantung pada hardcoded secret
 */
function getOrGenerateJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 16) {
    return process.env.JWT_SECRET.trim();
  }

  // Ambil dari secure_config.json agar sesi login tetap valid saat server restart
  const secureConfigPath = path.join(__dirname, 'data/secure_config.json');
  try {
    if (fs.existsSync(secureConfigPath)) {
      const content = JSON.parse(fs.readFileSync(secureConfigPath, 'utf8'));
      if (content.jwtSecret && typeof content.jwtSecret === 'string' && content.jwtSecret.length >= 32) {
        return content.jwtSecret;
      }
      // Inisialisasi rahasia acak 64-karakter dengan entropi tinggi
      const newSecret = crypto.randomBytes(32).toString('hex');
      content.jwtSecret = newSecret;
      content.jwtSecretGeneratedAt = new Date().toISOString();
      fs.writeFileSync(secureConfigPath, JSON.stringify(content, null, 2), 'utf8');
      console.log('🔒 [SECURITY] Kunci rahasia JWT unik berhasil dibuat dan diamankan.');
      return newSecret;
    }
  } catch (err) {
    console.warn('⚠️ Gagal mengakses secure_config.json untuk jwtSecret:', err.message);
  }

  // Fallback acak runtime
  return crypto.randomBytes(32).toString('hex');
}

const JWT_SECRET = getOrGenerateJwtSecret();

/**
 * Mengembalikan JWT secret aktif untuk penandatanganan HMAC internal.
 */
export function getJwtSecret() {
  return JWT_SECRET;
}

/**
 * Standard HS256 JWT Generator
 */
export function signToken(payload, expiresInSeconds = 7 * 24 * 3600) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds
  };

  const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
  const encodedPayload = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');

  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

/**
 * Standard HS256 JWT Verifier
 */
export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, signature] = parts;
  const expectedSignature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expectedSignature, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return null; // Expired
    }
    return payload;
  } catch {
    return null;
  }
}

/**
 * Helper to parse cookies from HTTP Request Header
 */
export function parseCookies(req) {
  const list = {};
  const rc = req.headers?.cookie;
  if (rc) {
    rc.split(';').forEach((cookie) => {
      const parts = cookie.split('=');
      const name = parts.shift().trim();
      const val = decodeURIComponent(parts.join('='));
      if (name) list[name] = val;
    });
  }
  return list;
}

/**
 * Set HTTP-Only, Secure, SameSite Cookie Header for Express
 */
export function setAuthCookie(res, token, maxAgeSeconds = 7 * 24 * 3600) {
  const isProd = process.env.NODE_ENV === 'production';
  const cookieString = [
    `walubi_auth_token=${token}`,
    `Path=/`,
    `HttpOnly`,
    `SameSite=Strict`,
    `Max-Age=${maxAgeSeconds}`,
    isProd ? 'Secure' : ''
  ].filter(Boolean).join('; ');

  res.setHeader('Set-Cookie', cookieString);
}

/**
 * Clear Auth Cookie on Logout
 */
export function clearAuthCookie(res) {
  const isProd = process.env.NODE_ENV === 'production';
  const cookieString = [
    `walubi_auth_token=`,
    `Path=/`,
    `HttpOnly`,
    `SameSite=Strict`,
    `Expires=Thu, 01 Jan 1970 00:00:00 GMT`,
    isProd ? 'Secure' : ''
  ].filter(Boolean).join('; ');

  res.setHeader('Set-Cookie', cookieString);
}
