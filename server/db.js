import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Buat pool koneksi MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'walubi_db',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

const DEFAULT_CONNECTION_CACHE_MS = 15000;
let cachedConnectionResult = null;
let cachedConnectionAt = 0;
let inFlightConnectionCheck = null;
let checkSeq = 0;
let latestAppliedSeq = 0;

// Uji koneksi awal (dengan cache 15 detik agar gagal dial berulang tidak memblokir /api/health & logActivity)
export async function testConnection(optionsOrForce = false) {
  let force = false;
  let maxAgeMs = DEFAULT_CONNECTION_CACHE_MS;

  if (typeof optionsOrForce === 'boolean') {
    force = optionsOrForce;
  } else if (optionsOrForce && typeof optionsOrForce === 'object') {
    force = Boolean(optionsOrForce.force);
    if (typeof optionsOrForce.maxAgeMs === 'number' && Number.isFinite(optionsOrForce.maxAgeMs)) {
      maxAgeMs = Math.max(0, optionsOrForce.maxAgeMs);
    }
  }

  const now = Date.now();
  if (!force && cachedConnectionResult !== null && now - cachedConnectionAt < maxAgeMs) {
    return cachedConnectionResult;
  }

  if (inFlightConnectionCheck && !force) {
    return inFlightConnectionCheck;
  }

  const mySeq = ++checkSeq;
  const checkPromise = (async () => {
    try {
      const connection = await pool.getConnection();
      connection.release();
      if (mySeq > latestAppliedSeq) {
        if (cachedConnectionResult !== true) {
          console.log('✅ Berhasil terhubung ke database MySQL:', process.env.DB_NAME || 'walubi_db');
        }
        cachedConnectionResult = true;
        cachedConnectionAt = Date.now();
        latestAppliedSeq = mySeq;
      }
      return true;
    } catch (error) {
      if (mySeq > latestAppliedSeq) {
        if (cachedConnectionResult !== false) {
          console.error('❌ Gagal terhubung ke database MySQL:', error.message);
          console.warn('💡 Pastikan MySQL server telah berjalan dan file database/walubi_database.sql telah di-import.');
        }
        cachedConnectionResult = false;
        cachedConnectionAt = Date.now();
        latestAppliedSeq = mySeq;
      }
      return false;
    } finally {
      if (inFlightConnectionCheck === checkPromise) {
        inFlightConnectionCheck = null;
      }
    }
  })();

  inFlightConnectionCheck = checkPromise;
  return checkPromise;
}

export default pool;
