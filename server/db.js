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

// Uji koneksi awal
export async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Berhasil terhubung ke database MySQL:', process.env.DB_NAME || 'walubi_db');
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Gagal terhubung ke database MySQL:', error.message);
    console.warn('💡 Pastikan MySQL server telah berjalan dan file database/walubi_database.sql telah di-import.');
    return false;
  }
}

export default pool;
